# Aditia — Developer Portfolio

One-page developer portfolio built with Next.js, React, TypeScript, Tailwind CSS, and a persistent Three.js keyboard scene. The keyboard flips to the supplied portrait at the top of Home, and the Skills section can enable short keyboard sounds.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js. Create a static export with `npm run build`; the exported site is written to `out/`.

Other project checks:

```bash
npm run lint
npm run build
```

## Edit the content

Update `app/data/portfolio.ts` to change the profile name, role, introduction, contact email, keyboard technologies and key shortcuts, sample projects, and social URLs. The included projects are examples. Demo, GitHub, and social links are intentionally inactive until real URLs are added.

Keyboard layout, cat reach, sound, and scroll flip are in `app/components/keyboard-world.tsx`. Replace `public/foto-profile.png` to change the portrait and `public/logo-aditia.jpeg` to change the site logo. The projects carousel, contact form, and typing cat live in `app/components/`.
