"use client";

import { skills } from "@/app/data/portfolio";
import { useShowSkill, useTypingSound } from "@/app/components/keyboard-world";

export default function SkillButtons() {
  const showSkill = useShowSkill();
  const { soundEnabled, setSoundEnabled } = useTypingSound();

  return (
    <>
      <div className="sound-toggle-row">
        <button type="button" className="sound-toggle" aria-pressed={soundEnabled} onClick={() => setSoundEnabled(!soundEnabled)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
            {soundEnabled ? <><path d="M16 9a5 5 0 0 1 0 6" /><path d="M18.5 6.5a9 9 0 0 1 0 11" /></> : <path d="m17 9 5 6m0-6-5 6" />}
          </svg>
          Suara ketikan <span>{soundEnabled ? "ON" : "OFF"}</span>
        </button>
      </div>
      <ul className="skill-access-list" aria-label="Browse technologies">
        {skills.map((skill) => (
          <li key={skill.id}>
            <button type="button" onClick={() => showSkill(skill)} aria-label={`Highlight ${skill.name} on the keyboard`}>
              <span>{skill.mark}</span>{skill.name}<kbd>{skill.hotkey.toUpperCase()}</kbd>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
