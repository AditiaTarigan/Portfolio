# Interactive Keyboard Portfolio Design

## Intent

Keep the existing personal portfolio and make the 5×5 keyboard the main interactive element: it responds to pointer, touch, and physical keys; the cat reaches for pressed keys; the keyboard can play an optional click sound; and its back shows Aditia's photo on Home.

## Goals

- Preserve the current Next.js, React, and Three.js app and its 25-key layout.
- On Home, show the photo on the back of the keyboard. Scrolling down flips back to the keyboard; scrolling up restores the photo. The flip follows scroll progress and can repeat in either direction.
- On a key press, depress that key, animate the cat's paw toward it, show a sparkly-eye expression, and display the technology tooltip.
- Add an optional typing sound toggle in Skills, off by default.
- Keep the site responsive and respect reduced-motion preferences.
- Deliver the work in the five stages requested and document how to run the app.

## Non-goals

- No new About section is needed; Projects remains because it already exists and is optional in the requested outline.
- Skip the optional photo mosaic effect on individual keycaps.
- Do not add a new animation or audio dependency.

## Approaches

1. **Keep the Three.js keyboard (selected by the user).** Rotate its existing group around the Y axis, place the supplied portrait on the reverse, and use the existing key state for the cat and sound. This preserves the current 3D keys and input handling.
2. **Rebuild the keyboard in CSS 3D.** This follows the suggested `rotateY` and `backface-visibility` approach directly, but requires porting the 25 keys, hit detection, and their current animations out of Three.js.

The user selected approach 1 to keep the existing Three.js scene.

## Design calls

- Keep the existing page flow: Home → Skills → Projects → Contact.
- Use the supplied photo as a centered portrait panel on the keyboard's reverse, keeping its full portrait proportions within the square board.
- Drive the flip from scroll progress between the Home and Skills sections, using smooth interpolation so it is reversible.
- Keep the SVG cat. Project the active Three.js key position to the cat overlay so its reaching paw targets the pressed key. The existing typing state controls the paw motion and eye expression.
- Generate a short click with Web Audio only after the user enables sound; do not fetch an audio file or play sound before the toggle.
- Retain the existing reduced-motion behavior and make the CSS paw/eye animation settle without motion when requested.

## Stages

1. Refine key press and release feedback on the existing keyboard.
2. Animate the cat's reaching paw and eye expression; keep the technology tooltip beside the selected key.
3. Add the Skills sound toggle and short Web Audio click.
4. Add the scroll-driven keyboard/photo flip.
5. Check responsive layout, retain reduced-motion support, and update run instructions.

## Remaining implementation calls

- Choose exact photo-panel framing and paw path after comparing against the supplied references.
- Reuse the existing section anchors and adapt them for the reversible flip range.
- Keep animation state in the existing `KeyboardWorld` flow; avoid new packages.
