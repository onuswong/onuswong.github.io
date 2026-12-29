# Workspace Rules — 3D Interactive Portfolio

## 1. Tech Stack & Code Discipline (Non-Negotiable)
- Stack: Vite + React 18 + TypeScript + Tailwind CSS + Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`) + `framer-motion` + `lucide-react`.
- Keep modules cleanly decoupled:
  - Single Source of Truth for ALL resume, after-work, and bilingual (`en` / `zh-HK`) content: `src/data/portfolioData.ts`.
  - Both the 3D Detail Drawer, the 2D `Classic View`, and the Printable ATS Resume modal MUST read exclusively from `src/data/portfolioData.ts`. Never hardcode copy inside 3D or UI components.
- Modularize 3D components under `src/components/scene/` (one file per landmark or system). Never dump all 3D meshes into a single monolithic file.

## 2. Procedural 3D Fidelity & Performance Guardrails
- **Zero External 3D Assets:** NEVER load external `.glb`, `.gltf`, HDRI, or texture URLs. Build all architecture, terrain, vehicles, and water procedurally in Three.js.
- **High-Craft Architectural Standard (No Lazy Primitives):** Do not use bare untextured boxes/cylinders as finished buildings. Use layered facades, extruded/beveled geometry, mullions, cornices, recessed windows, subtle PBR roughness/metalness variation, and soft shadows.
- **60fps Performance Budget:** Use `InstancedMesh` or merged geometries for repeated elements (windows, terraced trees, railings, balcony columns). Limit dynamic shadow casters to hero landmarks; keep post-processing lightweight (subtle bloom enabled only in `18:30 After Work` mode).
- **Camera Safety:** Always clamp `OrbitControls` distance and polar angle so users can never clip below the sea plane or lose sight of the island.

## 3. Strict Branding, Privacy & Asset Fallbacks
- **Visuals vs. Copy Rule:** 3D visuals follow Hong Kong's coastal city-to-hilltop architectural aesthetic, but ALL UI chrome, navigation labels, landmark titles, and flavor copy MUST stay universal/neutral (NO "Apliu Street", NO "Minibus Plates", NO "Hong Kong Island" branding in UI). Keep factual resume entries (employers, universities, locations) exact as written in `docs/PRD.md`.
- **Forbidden Elements:** Never add an ice cream van or street market stall.
- **No Fake University Logos:** Load official logos strictly from `/public/assets/logos/{polyu,hkust,hkcc}.png`. If missing/404, gracefully fall back to a clean minimal typographic monogram badge (`PolyU`, `HKUST`, `HKCC`). Never draw fake SVG university emblems.
- **Gallery Slots:** Load photos from `/public/assets/gallery/{milkyway,sado,cat}.jpg` with clean styled placeholder cards if missing.
- **Anti-Scraper Contact:** Assemble email dynamically in JS (`onuswph97` + `@` + `gmail.com`) and pair with a 1-click Copy Email button + toast.

## 4. Phased Delivery & Verification Gate
- Read `docs/PRD.md` before planning or coding any feature.
- Work strictly phase-by-phase (Phase 1 -> Phase 2 -> Phase 3 -> Phase 4). Do NOT skip ahead or implement all landmarks in one massive batch.
- Before finishing any phase, run `npm run build` (and TypeScript typecheck `npx tsc --noEmit`) to verify zero build/type errors, then stop and summarize what was built for review.