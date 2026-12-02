"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { skills, type Skill } from "@/app/data/portfolio";

const ActiveSkillContext = createContext<Skill | null>(null);
type KeyboardInteraction = { isPressed: boolean; showSkill: (skill: Skill) => void };
const KeyboardInteractionContext = createContext<KeyboardInteraction>({ isPressed: false, showSkill: () => {} });
type SoundInteraction = { soundEnabled: boolean; setSoundEnabled: (enabled: boolean) => void };
const SoundInteractionContext = createContext<SoundInteraction>({ soundEnabled: false, setSoundEnabled: () => {} });
export const useActiveSkill = () => useContext(ActiveSkillContext);
export const useKeyboardPress = () => useContext(KeyboardInteractionContext).isPressed;
export const useShowSkill = () => useContext(KeyboardInteractionContext).showSkill;
export const useTypingSound = () => useContext(SoundInteractionContext);

type Props = { children: ReactNode; buddy?: ReactNode };
type KeyRecord = { skill: Skill; pivot: THREE.Group; body: THREE.Mesh; material: THREE.MeshStandardMaterial; hovered: boolean; pressed: boolean };
type Pose = { x: number; y: number; scale: number; rx: number; ry: number; rz: number };

function makeMarkTexture(skill: Skill) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return null;

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `800 ${skill.mark.length > 2 ? 62 : 92}px Arial, sans-serif`;
  context.shadowColor = "rgba(0, 0, 0, .45)";
  context.shadowBlur = 12;
  context.fillStyle = "#fff";
  context.fillText(skill.mark, 128, 128, 220);
  context.shadowBlur = 0;
  context.font = "700 25px Arial, sans-serif";
  context.textAlign = "right";
  context.fillStyle = "rgba(255,255,255,.72)";
  context.fillText(skill.hotkey.toUpperCase(), 235, 238);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function readPose(scrollY: number, anchors: number[], width: number, skillsTarget: Pose): Pose {
  const compact = window.innerWidth < 720;
  const poses: Pose[] = [
    { x: width * 0.27, y: 0.1, scale: compact ? 0.48 : 0.68, rx: 0.44, ry: -0.45, rz: 0.035 },
    skillsTarget,
    compact
      ? { x: width * 0.27, y: 2.7, scale: 0.4, rx: 0.44, ry: 0.4, rz: 0.035 }
      : { x: width * 0.24, y: 1.45, scale: 0.57, rx: 0.44, ry: 0.4, rz: 0.035 },
    compact
      ? { x: width * 0.27, y: 0.3, scale: 0.34, rx: 0.44, ry: -0.55, rz: 0.035 }
      : { x: width * 0.22, y: 0.1, scale: 0.46, rx: 0.44, ry: -0.55, rz: 0.035 },
    compact
      ? { x: width * 0.27, y: 0.2, scale: 0.38, rx: 0.44, ry: -0.55, rz: 0.035 }
      : { x: -width * 0.25, y: 0.05, scale: 0.52, rx: 0.44, ry: -0.55, rz: 0.035 },
  ];
  let index = 0;
  while (index < anchors.length - 1 && scrollY >= anchors[index + 1]) index++;
  if (index === anchors.length - 1) return poses[index];
  const span = Math.max(1, anchors[index + 1] - anchors[index]);
  const raw = THREE.MathUtils.clamp((scrollY - anchors[index]) / span, 0, 1);
  const t = raw * raw * (3 - 2 * raw);
  const from = poses[index];
  const to = poses[index + 1];
  return {
    x: THREE.MathUtils.lerp(from.x, to.x, t),
    y: THREE.MathUtils.lerp(from.y, to.y, t),
    scale: THREE.MathUtils.lerp(from.scale, to.scale, t),
    rx: THREE.MathUtils.lerp(from.rx, to.rx, t),
    ry: THREE.MathUtils.lerp(from.ry, to.ry, t),
    rz: THREE.MathUtils.lerp(from.rz, to.rz, t),
  };
}

export default function KeyboardWorld({ children, buddy }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const buddyRef = useRef<HTMLDivElement>(null);
  const armSvgRef = useRef<SVGSVGElement>(null);
  const armOutlineRef = useRef<SVGPathElement>(null);
  const armFillRef = useRef<SVGPathElement>(null);
  const armPawRef = useRef<SVGGElement>(null);
  const activeSkillRef = useRef<HTMLElement>(null);
  const stickerRef = useRef<HTMLDivElement>(null);
  const selectedSkillId = useRef<string | null>(null);
  const dismissTimer = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(false);
  const [activeSkill, setActiveSkill] = useState<Skill | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const showSkill = (skill: Skill, pressed = false) => {
    if (dismissTimer.current !== null) window.clearTimeout(dismissTimer.current);
    selectedSkillId.current = skill.id;
    setActiveSkill(skill);
    setIsPressed(pressed);
    if (!pressed) {
      dismissTimer.current = window.setTimeout(() => {
        selectedSkillId.current = null;
        setActiveSkill(null);
        dismissTimer.current = null;
      }, 1600);
    }
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: window.innerWidth > 720, powerPreference: "low-power" });
    } catch (error) {
      console.error("Three.js could not create a WebGL renderer:", error);
      const timer = window.setTimeout(() => {
        setWebglError(true);
        setProgress(100);
        setReady(true);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const keyboard = new THREE.Group();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const skillsSlot = document.getElementById("skills-keyboard-slot");
    const keys: KeyRecord[] = [];
    const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let contextLost = false;
    let animationFrame = 0;
    let buildFrame = 0;
    let hovered: KeyRecord | null = null;
    let armHoldUntil = 0;
    let armProgress = 0;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x050508, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "keyboard-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      console.error("Three.js lost its WebGL context.");
      setWebglError(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    camera.position.set(0, 0, 16);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xe8edff, 0x1b1422, 1.5));
    const keyLight = new THREE.DirectionalLight(0xffefde, 3.3);
    keyLight.position.set(-4, 7, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);
    const glowLight = new THREE.PointLight(0x6c66ff, 24, 18);
    glowLight.position.set(5, 2, 5);
    scene.add(glowLight);

    const boardGeometry = new RoundedBoxGeometry(5.32, 5.32, 0.3, 5, 0.12);
    const boardMaterial = new THREE.MeshStandardMaterial({ color: "#171920", roughness: 0.3, metalness: 0.55 });
    const board = new THREE.Mesh(boardGeometry, boardMaterial);
    board.position.z = -0.16;
    board.receiveShadow = true;
    keyboard.add(board);
    resources.add(boardGeometry);
    resources.add(boardMaterial);

    const portraitFrameGeometry = new THREE.PlaneGeometry(3.48, 5.02);
    const portraitFrameMaterial = new THREE.MeshBasicMaterial({ color: "#101116", side: THREE.DoubleSide });
    const portraitFrame = new THREE.Mesh(portraitFrameGeometry, portraitFrameMaterial);
    portraitFrame.position.z = -0.326;
    portraitFrame.rotation.y = Math.PI;
    keyboard.add(portraitFrame);
    resources.add(portraitFrameGeometry);
    resources.add(portraitFrameMaterial);

    const portraitTexture = new THREE.TextureLoader().load("/foto-profile.png");
    portraitTexture.colorSpace = THREE.SRGBColorSpace;
    const portraitGeometry = new THREE.PlaneGeometry(2.66, 4.8);
    const portraitMaterial = new THREE.MeshBasicMaterial({ map: portraitTexture, side: THREE.DoubleSide });
    const portrait = new THREE.Mesh(portraitGeometry, portraitMaterial);
    portrait.position.z = -0.34;
    portrait.rotation.y = Math.PI;
    keyboard.add(portrait);
    resources.add(portraitTexture);
    resources.add(portraitGeometry);
    resources.add(portraitMaterial);

    const shadowGeometry = new THREE.PlaneGeometry(12, 12);
    const shadowMaterial = new THREE.ShadowMaterial({ opacity: 0.28 });
    const shadowPlane = new THREE.Mesh(shadowGeometry, shadowMaterial);
    shadowPlane.position.z = -0.34;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);
    resources.add(shadowGeometry);
    resources.add(shadowMaterial);

    const starsGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 24;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      starPositions[i * 3 + 2] = -2 - Math.random() * 6;
    }
    starsGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starsMaterial = new THREE.PointsMaterial({ color: 0xd1d4ff, size: 0.025, transparent: true, opacity: 0.56 });
    scene.add(new THREE.Points(starsGeometry, starsMaterial));
    resources.add(starsGeometry);
    resources.add(starsMaterial);

    const capGeometry = new RoundedBoxGeometry(0.94, 0.82, 0.34, 5, 0.09);
    resources.add(capGeometry);

    const releaseKey = (key: KeyRecord) => {
      key.pressed = false;
      armHoldUntil = performance.now() + 400;
      setIsPressed(false);
      if (dismissTimer.current !== null) window.clearTimeout(dismissTimer.current);
      dismissTimer.current = window.setTimeout(() => {
        selectedSkillId.current = null;
        setActiveSkill((current) => current?.id === key.skill.id ? null : current);
        dismissTimer.current = null;
      }, 1100);
    };

    const playKeyClick = () => {
      const audio = audioContextRef.current;
      if (!soundEnabledRef.current || !audio || audio.state !== "running") return;
      const now = audio.currentTime;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(1250, now);
      oscillator.frequency.exponentialRampToValueAtTime(560, now + 0.025);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.04);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    };

    const addKey = (skill: Skill, index: number) => {
      const material = new THREE.MeshStandardMaterial({
        color: skill.color,
        roughness: 0.22,
        metalness: 0.08,
        emissive: skill.color,
        emissiveIntensity: 0.04,
      });
      const pivot = new THREE.Group();
      const row = Math.floor(index / 5);
      const column = index % 5;
      pivot.position.set((column - 2) * 1.04, (2 - row) * 1.04, 0.08);
      const body = new THREE.Mesh(capGeometry, material);
      body.castShadow = true;
      body.receiveShadow = true;
      pivot.add(body);
      body.userData.skillId = skill.id;
      const texture = makeMarkTexture(skill);
      if (texture) {
        const markMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, depthWrite: false });
        const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), markMaterial);
        mark.position.z = 0.177;
        pivot.add(mark);
        resources.add(texture);
        resources.add(mark.geometry);
        resources.add(markMaterial);
      }
      keyboard.add(pivot);
      resources.add(material);
      keys.push({ skill, pivot, body, material, hovered: false, pressed: false });
      if ((index + 1) % 5 === 0 || index + 1 === skills.length) setProgress(Math.round(((index + 1) / skills.length) * 100));
    };

    const render = () => renderer.render(scene, camera);
    const anchors = [0, 0, 0, 0, 0];
    let viewWidth = 1;
    const updateLayout = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      armSvgRef.current?.setAttribute("viewBox", `0 0 ${width} ${height}`);
      viewWidth = (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * camera.aspect;
      ["home", "skills", "projects", "certifications", "contact"].forEach((id, index) => {
        const section = document.getElementById(id);
        anchors[index] = index === 0 || !section ? 0 : section.getBoundingClientRect().top + window.scrollY - height * 0.34;
      });
      render();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (stickerRef.current) stickerRef.current.style.transform = `translate3d(${event.clientX + 13}px, ${event.clientY + 13}px, 0)`;
      const canvas = renderer.domElement;
      const bounds = canvas.getBoundingClientRect();
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(keys.map((key) => key.body))[0];
      const next = hit ? keys.find((key) => key.skill.id === hit.object.userData.skillId) ?? null : null;
      if (hovered !== next) {
        if (hovered) hovered.hovered = false;
        hovered = next;
        if (hovered) hovered.hovered = true;
      }
    };
    let pointerKey: KeyRecord | null = null;
    const onPointerDown = (event: PointerEvent) => {
      if ((event.target as HTMLElement).closest?.("a, button, input, textarea, select")) return;
      onPointerMove(event);
      if (!hovered) return;
      pointerKey = hovered;
      pointerKey.pressed = true;
      playKeyClick();
      showSkill(pointerKey.skill, true);
    };
    const onPointerUp = () => {
      if (pointerKey) releaseKey(pointerKey);
      pointerKey = null;
    };
    const keyByHotkey = new Map(skills.map((skill) => [skill.hotkey.toLowerCase(), skill.id]));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || /input|textarea|select/i.test((event.target as HTMLElement)?.tagName ?? "")) return;
      if (typeof event.key !== "string") return;
      const skillId = keyByHotkey.get(event.key.toLowerCase());
      const key = keys.find((item) => item.skill.id === skillId);
      if (!key) return;
      key.pressed = true;
      playKeyClick();
      showSkill(key.skill, true);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (typeof event.key !== "string") return;
      const skillId = keyByHotkey.get(event.key.toLowerCase());
      const key = keys.find((item) => item.skill.id === skillId);
      if (key?.pressed) releaseKey(key);
    };

    const clock = new THREE.Clock();
    const buddyPosition = new THREE.Vector3();
    const buddyLeft = new THREE.Vector3();
    const buddyRight = new THREE.Vector3();
    const selectedKeyPosition = new THREE.Vector3();
    const animate = () => {
      if (disposed || contextLost) return;
      const delta = Math.min(clock.getDelta(), 0.04);
      const width = viewWidth;
      const slotBounds = skillsSlot?.getBoundingClientRect();
      const worldHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const skillsTarget: Pose = slotBounds ? {
        x: ((slotBounds.left + slotBounds.width / 2) / window.innerWidth - 0.5) * width,
        y: (0.5 - (slotBounds.top + slotBounds.height / 2) / window.innerHeight) * worldHeight,
        scale: Math.min(slotBounds.width, slotBounds.height) / window.innerWidth * width / 5.32,
        rx: 0.44,
        ry: -0.32,
        rz: 0.035,
      } : { x: 0, y: 0, scale: 0.5, rx: 0.44, ry: -0.32, rz: 0.035 };
      const target = readPose(window.scrollY, anchors, width, skillsTarget);
      const ease = reducedMotion.matches ? 1 : 1 - Math.exp(-delta * 7.5);
      keyboard.position.x = THREE.MathUtils.lerp(keyboard.position.x, target.x, ease);
      keyboard.position.y = THREE.MathUtils.lerp(keyboard.position.y, target.y, ease);
      keyboard.scale.setScalar(THREE.MathUtils.lerp(keyboard.scale.x, target.scale, ease));
      keyboard.rotation.x = THREE.MathUtils.lerp(keyboard.rotation.x, target.rx, ease);
      const flipEnd = Math.max(1, anchors[1]);
      const flipProgress = THREE.MathUtils.clamp(window.scrollY / flipEnd, 0, 1);
      const easedFlip = flipProgress * flipProgress * (3 - 2 * flipProgress);
      const flipAngle = (1 - easedFlip) * Math.PI;
      keyboard.rotation.y = THREE.MathUtils.lerp(keyboard.rotation.y, target.ry + flipAngle, ease);
      keyboard.rotation.z = THREE.MathUtils.lerp(keyboard.rotation.z, target.rz, ease);
      keyboard.updateMatrixWorld(true);
      for (const key of keys) {
        const selected = selectedSkillId.current === key.skill.id;
        const offset = key.pressed ? -0.075 : key.hovered ? 0.11 : 0;
        key.pivot.position.z = THREE.MathUtils.lerp(key.pivot.position.z, 0.08 + offset, 1 - Math.exp(-delta * 18));
        key.material.emissiveIntensity = THREE.MathUtils.lerp(key.material.emissiveIntensity, key.pressed ? 0.34 : key.hovered ? 0.2 : selected ? 0.18 : 0.04, 1 - Math.exp(-delta * 14));
      }
      if (buddyRef.current) {
        buddyPosition.set(0, 2.7, 0.42);
        buddyLeft.set(-1, 2.7, 0.42);
        buddyRight.set(1, 2.7, 0.42);
        keyboard.localToWorld(buddyPosition).project(camera);
        keyboard.localToWorld(buddyLeft).project(camera);
        keyboard.localToWorld(buddyRight).project(camera);
        const x = (buddyPosition.x + 1) * window.innerWidth / 2;
        const y = (1 - buddyPosition.y) * window.innerHeight / 2;
        const buddyWidth = Math.hypot((buddyRight.x - buddyLeft.x) * window.innerWidth / 2, (buddyRight.y - buddyLeft.y) * window.innerHeight / 2);
        buddyRef.current.style.width = `${buddyWidth}px`;
        buddyRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -88%)`;
        buddyRef.current.style.visibility = "visible";
      }
      const selectedKey = selectedSkillId.current ? keys.find((key) => key.skill.id === selectedSkillId.current) : null;
      if (selectedKey) {
        selectedKeyPosition.set(0, 0, 0.24);
        selectedKey.pivot.localToWorld(selectedKeyPosition).project(camera);
        const keyX = (selectedKeyPosition.x + 1) * window.innerWidth / 2;
        const keyY = (1 - selectedKeyPosition.y) * window.innerHeight / 2;
        const tooltip = activeSkillRef.current;
        if (tooltip) {
          const bounds = tooltip.getBoundingClientRect();
          const left = THREE.MathUtils.clamp(keyX + 14, 16, Math.max(16, window.innerWidth - bounds.width - 16));
          const top = THREE.MathUtils.clamp(keyY - bounds.height - 14, 84, Math.max(84, window.innerHeight - bounds.height - 16));
          tooltip.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        }

        const shouldReach = selectedKey.pressed || performance.now() < armHoldUntil;
        armProgress = THREE.MathUtils.lerp(armProgress, shouldReach ? 1 : 0, reducedMotion.matches ? 1 : 1 - Math.exp(-delta * 16));
        if (armProgress > 0.015 && buddyRef.current && armSvgRef.current && armOutlineRef.current && armFillRef.current && armPawRef.current) {
          const buddyWidth = Number.parseFloat(buddyRef.current.style.width);
          const buddyHeight = buddyWidth * 190 / 260;
          const shoulderX = (buddyPosition.x + 1) * window.innerWidth / 2 + buddyWidth * (160 / 260 - 0.5);
          const shoulderY = (1 - buddyPosition.y) * window.innerHeight / 2 - buddyHeight * 0.88 + buddyHeight * 0.68;
          const endX = shoulderX + (keyX - shoulderX) * armProgress;
          const endY = shoulderY + (keyY - shoulderY) * armProgress;
          const bendX = (shoulderX + endX) / 2;
          const bendY = Math.min(shoulderY, endY) - Math.abs(endX - shoulderX) * 0.12;
          const path = `M ${shoulderX} ${shoulderY} Q ${bendX} ${bendY} ${endX} ${endY}`;
          const strokeWidth = Math.max(8, buddyWidth * 0.18);
          armOutlineRef.current.setAttribute("d", path);
          armOutlineRef.current.setAttribute("stroke-width", String(strokeWidth));
          armFillRef.current.setAttribute("d", path);
          armFillRef.current.setAttribute("stroke-width", String(strokeWidth * 0.66));
          armPawRef.current.setAttribute("transform", `translate(${endX} ${endY})`);
          armPawRef.current.querySelector("circle")?.setAttribute("r", String(strokeWidth * 0.68));
          armSvgRef.current.style.visibility = "visible";
        } else if (armProgress <= 0.015 && armSvgRef.current) {
          armSvgRef.current.style.visibility = "hidden";
        }
      }
      renderer.render(scene, camera);
      animationFrame = requestAnimationFrame(animate);
    };

    const onContextRestored = () => {
      if (disposed) return;
      contextLost = false;
      setWebglError(false);
      animationFrame = requestAnimationFrame(animate);
    };
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    keyboard.rotation.set(0.44, -0.45, 0.035);
    scene.add(keyboard);
    updateLayout();
    window.addEventListener("resize", updateLayout);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    let keyIndex = 0;
    const buildNextKey = () => {
      if (disposed) return;
      addKey(skills[keyIndex], keyIndex);
      keyIndex++;
      if (keyIndex < skills.length) buildFrame = requestAnimationFrame(buildNextKey);
      else {
        setReady(true);
        animationFrame = requestAnimationFrame(animate);
      }
    };
    buildFrame = requestAnimationFrame(buildNextKey);

    return () => {
      disposed = true;
      if (dismissTimer.current !== null) window.clearTimeout(dismissTimer.current);
      cancelAnimationFrame(animationFrame);
      cancelAnimationFrame(buildFrame);
      window.removeEventListener("resize", updateLayout);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      resources.forEach((resource) => resource.dispose());
      void audioContextRef.current?.close();
      audioContextRef.current = null;
      renderer.dispose();
      renderer.domElement.remove();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
    };
  }, []);

  const changeSoundEnabled = (enabled: boolean) => {
    setSoundEnabled(enabled);
    soundEnabledRef.current = enabled;
    if (!enabled) return;
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    const audio = audioContextRef.current ?? new AudioContextClass();
    audioContextRef.current = audio;
    void audio.resume();
  };

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".reveal-on-scroll");
    document.documentElement.classList.add("motion-ready");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return () => document.documentElement.classList.remove("motion-ready");
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -4% 0px" });
    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("motion-ready");
    };
  }, []);

  return (
    <ActiveSkillContext.Provider value={activeSkill}>
      <KeyboardInteractionContext.Provider value={{ isPressed, showSkill: (skill) => showSkill(skill) }}>
      <SoundInteractionContext.Provider value={{ soundEnabled, setSoundEnabled: changeSoundEnabled }}>
      <div className="keyboard-world" aria-hidden="true">
        <div ref={hostRef} className="keyboard-world-host" />
        <div ref={buddyRef} className="keyboard-buddy-anchor">{buddy}</div>
      </div>
      <svg ref={armSvgRef} className="keyboard-arm-overlay" aria-hidden="true">
        <path ref={armOutlineRef} className="keyboard-arm-outline" />
        <path ref={armFillRef} className="keyboard-arm-fill" />
        <g ref={armPawRef} className="keyboard-arm-paw">
          <circle r="12" fill="#f0ebe2" stroke="#21232a" strokeWidth="4" />
          <ellipse cx="0" cy="2" rx="4" ry="3" fill="#f19a72" />
          <circle cx="-5" cy="-4" r="2" fill="#f19a72" />
          <circle cy="-6" r="2" fill="#f19a72" />
          <circle cx="5" cy="-4" r="2" fill="#f19a72" />
        </g>
      </svg>
      <div ref={stickerRef} className="cursor-sticker" aria-hidden="true" />
      {activeSkill && (
        <aside ref={activeSkillRef} className="active-skill" aria-live="polite">
          <span className="active-skill-kicker">SHORTCUT {activeSkill.hotkey.toUpperCase()}</span>
          <h2>{activeSkill.name}</h2>
        </aside>
      )}
      {!ready && (
        <div className="preloader" role="status" aria-label={`Memuat keyboard 3D ${progress}%`}>
          <div className="preloader-mark" aria-hidden="true" />
          <p>Portofolio</p>
          <div className="preloader-track"><span style={{ width: `${progress}%` }} /></div>
          <small>{String(progress).padStart(2, "0")} / 100</small>
        </div>
      )}
      {webglError && (
        <div className="keyboard-fallback" aria-hidden="true">
          <div className="keyboard-fallback-grid">
            {skills.map((skill) => <span key={skill.id} style={{ backgroundColor: skill.color }}>{skill.mark}</span>)}
          </div>
          <p>WebGL unavailable · showing a static keyboard</p>
        </div>
      )}
      {children}
      </SoundInteractionContext.Provider>
      </KeyboardInteractionContext.Provider>
    </ActiveSkillContext.Provider>
  );
}
