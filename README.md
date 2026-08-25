<p align="center">
  <img src="public/logo.png" width="92" height="92" alt="Otostudio logo" />
</p>

<h1 align="center">Otostudio</h1>

<p align="center">
  <strong>A local-first studio for ATEN and ProAV control-panel design.</strong><br />
  Draw buttons, labels, and icons on a real-pixel canvas — then export PNG, SVG, or ZIP for the panel.
</p>

<p align="center">
  <a href="#deploy-on-vercel"><img src="https://img.shields.io/badge/Deploy-Vercel-black?style=flat-square" alt="Vercel" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/License-MIT-e85d04?style=flat-square" alt="MIT License" />
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#deploy-on-vercel">Deploy on Vercel</a> ·
  <a href="#export">Export</a>
</p>

---

Otostudio is a browser editor for people who build **touch control surfaces** — conference rooms, PTZ cameras, video walls, mixers, KVM, projectors. Layouts are authored at real device pixels (ATEN 10″ / 7″, iPad, custom), with **normal** and **pressed** states, so what you draw is what the panel can load.

There is **no account and no backend**. Projects live in this browser (same idea as draw.io). Hosting the app on Vercel only serves the static editor; each visitor’s designs stay on their own machine.

## Features

| | |
| --- | --- |
| **Pixel canvas** | Drag, snap, align, and nudge controls on a charcoal or paper panel. Undo / redo, layers, and multi-page layouts. |
| **Control library** | Ready presets for conference rooms, PTZ, TV, matrix, audio, KVM, and projectors — plus icon-only buttons (power on/off, transport, volume). |
| **States** | Edit **normal** and **pressed** looks. Quick styles and design tokens keep a whole panel consistent. |
| **iPad preview** | Lock the layout to iPad landscape or portrait (1366×1024 / 1024×1366) and place controls in real device pixels. Map to ATEN 10″ (1280×800) or 7″ (1024×600) when you are ready. |
| **Icons & type** | Search Iconify for panel icons. Browse a large Google Fonts catalog with live previews and apply faces to labels and buttons. |
| **Assets** | Upload, drag-and-drop, or paste images. They belong to the project — no stock-photo search, no third-party image API. |
| **Export** | PNG, JPG, SVG, per-control ZIP (normal + pressed), or a portable `.otostudio.json` file. |

## Quick start

**Requirements:** Node.js 20 or newer, npm.

```bash
git clone https://github.com/yahyaemre/otostudio.git
cd otostudio
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Local editor with hot reload |
| `npm run build` | Production bundle in `dist/` (what Vercel runs) |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

No `.env` file is required. An optional Google Fonts API key can extend the catalog; without it Otostudio uses the bundled list and still loads faces from the public Google Fonts CSS API.

## How it works

```
┌─────────────┐     autosave      ┌─────────────────────┐
│  Editor UI  │ ───────────────►  │  This browser only  │
│  (React)    │                   │  localStorage / IDB │
└─────────────┘                   └─────────────────────┘
        │                                    │
        │  File → Export / Import            │  never leaves the device
        ▼                                    ▼
   PNG · SVG · ZIP · .otostudio.json     no server database
```

- **New / Open / Import** from the home screen.
- Work is saved automatically in the origin that hosts the app (localhost vs your Vercel URL are different stores).
- Download a project file whenever you want a backup or to move a design to another computer.
- Clearing site data for that origin deletes local projects. Export first if they matter.

This is intentional: a Vercel deploy is a **static website**, not a multi-user cloud. Two people opening the same URL do not see each other’s panels.

## Deploy on Vercel

Otostudio is a Vite SPA. Vercel can import this GitHub repo and ship it with zero extra config (`vercel.json` is already in the tree).

1. Push this repository to GitHub (already done if you cloned **otostudio**).
2. In [Vercel](https://vercel.com/new): **Add New → Project** and select the repo.
3. Leave the defaults:
   - **Framework:** Vite  
   - **Build command:** `npm run build`  
   - **Output directory:** `dist`  
   - **Install command:** `npm install`
4. Do **not** add environment secrets. Nothing in Otostudio needs a private API key to run.
5. Deploy. You get a URL such as `https://otostudio.vercel.app`.

After deploy, open the URL, create a project, and confirm it survives a refresh (data is stored in **that** origin’s browser). For a custom domain, attach it in the Vercel project settings — no code change required.

CLI alternative:

```bash
npx vercel
```

Follow the prompts, then `npx vercel --prod` for production.

## Export

From **Export** in the toolbar you can write:

- **Page image** — PNG or JPG of the current canvas, optional transparency on PNG  
- **SVG** — vector page or selection  
- **ZIP** — `buttons/normal`, `buttons/pressed`, plus `project.json`  
- **Project JSON** — round-trip file you can **Import** later  

Names are slugified so they are safe as filenames.

## Stack

React 19, TypeScript, Vite 8, Tailwind CSS 4, Zustand, Fabric.js 7, Iconify, JSZip. All UI chrome is local; Iconify and Google Fonts are requested from the public CDNs when you search icons or apply a web font.

## Project layout

```
src/
  components/   editor, canvas, iPad preview, project list
  data/         device profiles, fonts, tokens, presets
  lib/          canvas engine, storage, export, fonts, icons
  store/        project, editor, and UI state
  hooks/        autosave, keyboard, copy/paste
public/         logo and favicon
```

Device families live in `src/data/device-profiles.ts` (and optional JSON next to `schema.json`). Add a profile there to extend the library.

## Contributing

Issues and pull requests are welcome. Keep the editor local-first: no user accounts, no remote database, and no secrets in the client bundle.

```bash
npm run lint
npm run build
```

## License

[MIT](LICENSE) — use it, fork it, ship panels with it.
