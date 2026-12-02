# Interactive Keyboard Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete the existing interactive keyboard portfolio with a reaching cat, optional key sounds, and a scroll-driven photo reverse.

**Architecture:** Keep the existing Next.js and Three.js scene, its 25 keys, pointer and physical-key input, and the existing cat overlay. Add small pieces to the current `KeyboardWorld` flow: projected key coordinates for the cat arm and tooltip, an opt-in Web Audio click, and a portrait plane on the back of the same keyboard group.

**Tech Stack:** Next.js 16, React 19, Three.js, SVG, CSS, Web Audio API.

**Spec:** `docs/superpowers/specs/2026-11-27-keyboard-portfolio-design.md`

## Global Constraints

- Preserve the current Next.js, React, and Three.js app and its 25-key layout.
- On Home, show the photo on the back of the keyboard. Scrolling down flips back to the keyboard; scrolling up restores the photo. The flip follows scroll progress and can repeat in either direction.
- On a key press, depress that key, animate the cat's paw toward it, show a sparkly-eye expression, and display the technology tooltip.
- Add an optional typing sound toggle in Skills, off by default.
- Keep the site responsive and respect reduced-motion preferences.
- Do not add a new animation or audio dependency.

## Review Focus

- **Press sources:** physical key, mouse, and touch should all select the matching key and animate the cat; check each in the browser preview.
- **Text inputs:** typing in contact form fields must not trigger keyboard key selection or sound; type representative letters into each field.
- **Sound permission:** sound remains silent on first load and plays only after enabling; toggle it off again and press keys.
- **Scroll direction:** Home shows the portrait, scrolling down settles on the keyboard, and scrolling up restores the portrait; check repeated reversals.
- **Small screens and reduced motion:** the keyboard, tooltip, toggle, and portrait remain visible at phone width, and the cat animation respects the OS motion preference.

---

### Task 1: Confirm the Existing Keyboard Stage

**Files:**
- Inspect: `app/components/keyboard-world.tsx`
- Inspect: `app/globals.css`

**Interfaces:**
- Consumes: the existing `skills` list, `KeyRecord` state, `onKeyDown`/`onKeyUp`, and pointer handlers in `KeyboardWorld`.
- Produces: the unchanged 5×5 Three.js keyboard and its depressed-key feedback as the baseline for the new work.

- [x] Open the browser preview and confirm the 25 colored keys, labels, hover, and press/release feedback.
- [x] Keep this stage unchanged if it already matches the approved design; make only a focused correction if the preview exposes a visible mismatch.

### Task 2: Reach the Selected Key with the Cat

**Files:**
- Modify: `app/components/keyboard-world.tsx`
- Modify: `app/components/bongo-cat.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `activeSkill`, `selectedSkillId`, key pivots, and the existing screen projection of the keyboard buddy.
- Produces: projected target coordinates for an SVG arm and the active-skill tooltip; normal and sparkly eye states in `BongoCat`.

- [x] Add refs for the arm and active-skill tooltip in `KeyboardWorld` and project the selected key's world position to viewport pixels each animation frame.
- [x] Draw the extended paw above the keyboard canvas toward the projected key; hide the reach when no key is pressed.
- [x] Switch between closed smiling eyes and sparkly eyes from the existing pressed state; return to normal on key release.
- [x] Position the existing technology name next to the pressed key and clamp it inside the viewport.
- [x] In the preview, press keys at opposite corners by mouse and physical keyboard; confirm the paw/tooltip follow both targets and return when released.

### Task 3: Add Opt-in Typing Sound

**Files:**
- Modify: `app/components/keyboard-world.tsx`
- Modify: `app/components/skill-buttons.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: the existing press events and `SkillButtons` section.
- Produces: a sound context with `soundEnabled: boolean`, `setSoundEnabled(enabled: boolean): void`, and a short Web Audio key click; a toggle button in Skills with an accessible pressed state.

- [x] Add sound state defaulting to `false`; keep the effect listener connected to the current state without rebuilding the Three.js scene.
- [x] Generate a brief click only on a pressed key when sound is enabled; create/resume audio in response to the toggle gesture.
- [x] Add the Skills toggle with distinct on/off icons and `aria-pressed`.
- [ ] In the preview, confirm initial silence, sound on press after enabling, and silence after disabling. (Toggle starts OFF and switches ON in the preview; audible output was not independently checked.)

### Task 4: Flip the Keyboard to the Portrait

**Files:**
- Create: `public/foto-almet.jpg` (copy of the user-supplied `E:\Sertifikat\Foto_almet.jpg`)
- Modify: `app/components/keyboard-world.tsx`

**Interfaces:**
- Consumes: the existing `keyboard` group, scroll anchors, and renderer resource cleanup.
- Produces: a portrait panel attached to the keyboard's rear and a reversible scroll progress value that rotates the same group around Y.

- [x] Load the supplied portrait as a Three.js texture and place it in a centered, full-proportion panel on the rear of the board.
- [x] Map scroll progress from the top of Home through the Home-to-Skills transition to `rotation.y`, with the photo facing forward at the top and the keycaps facing forward after scrolling down.
- [x] Add the texture and rear panel resources to the existing disposal path.
- [x] In the preview, scroll down, up, and down again; confirm the same keyboard flips smoothly and the complete portrait stays uncropped.

### Task 5: Responsiveness and Run Instructions

**Files:**
- Modify: `app/globals.css`
- Modify: `README.md`

**Interfaces:**
- Consumes: the completed keyboard, cat, sound, and flip UI.
- Produces: responsive controls/layout and clear local run instructions.

- [x] Adjust layout and hit areas at desktop and phone widths without changing the 5×5 key layout.
- [x] Preserve the existing `prefers-reduced-motion` behavior for the cat and flip transition.
- [x] Update `README.md` with the existing install, development, lint, and build commands.
- [ ] Review at a full desktop width and narrow phone width, then check reduced motion and contact-form typing. (A 580 px compact preview was reviewed; the remaining manual checks were not run.)
