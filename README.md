# Tisha Dharani — Portfolio

Personal portfolio with an interactive 3D desk scene (React + Three.js), skills grid, project case studies, and a contact form. Light and dark themes.

## Run locally

```bash
npm install
npm run dev
```

## Edit content

Everything personal — name, links, skills, projects, About text — lives in [`src/data.ts`](src/data.ts).

## Deploy

Pushing to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Stack

React 18 · TypeScript · Vite · Three.js (@react-three/fiber, drei) · simple-icons
