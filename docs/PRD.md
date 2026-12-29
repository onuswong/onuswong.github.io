# PRD: High-Craft 3D Interactive Portfolio & Resume — Onus Wong

## 1. Project Vision
Build a high-craft, interactive 3D miniature coastal city-to-hilltop island portfolio and resume web application for **Onus Wong (Applied AI & Python Developer)**, paired with an instant **Classic View (2D Recruiter Mode)** and **One-Click Printable ATS Resume**.

- **3D Visual Aesthetic:** Stylized tilt-shift / isometric miniature diorama inspired by Hong Kong's iconic coastal-to-peak geography (Victoria Harbour waterfront, Central financial skyline, coastal double-decker tram, harbour ferry, heritage corner tenement, lush terraced mountain peak with bowl-roof observatory).
- **UI & Copy Rule:** Universal and neutral (no HK-specific street/place branding or local slang in UI labels or flavor text; factual resume data in Section 5 remains verbatim). No ice cream van or street market stall.

---

## 2. Core UX & Recruiter Safeguards

### A. Preloader & WebGL / Mobile Escape Hatch
- Implement a sleek Preloader displaying real scene initialization progress (`0% – 100%`) tied to actual Three.js Canvas/scene mount readiness (no artificial long sleep timers).
- Include an immediately clickable **"Skip to Classic View"** button directly on the preloader.
- If WebGL fails, or on constrained viewports, offer a clean 1-click fallback to `Classic View` so recruiters never bounce.

### B. Dual-Mode Experience (Top-Center Segmented Switch)
Use an explicit segmented toggle (not a generic sun/moon icon) switching both **lighting/atmosphere** and **all zone content**:
1. **`☀️ 09:00 Work` (Default):** Crisp morning daylight, bright coastal sky gradient, clean architectural directional shadows, high-contrast professional resume UI.
2. **`🌇 18:30 After Work`:** Magic Hour dusk gradient (warm terracotta horizon fading to deep twilight indigo with subtle stars), low-angle golden sunlight, emissive glowing windows across skyline & hillside, subtle warm string lights on the observatory, gentle bloom, warm personal-life UI.

### C. Bilingual Toggle (`EN | 繁`)
- Clean `EN | 繁` pill toggle in the top-right HUD.
- Default language: **English (`EN`)** for international recruiters and ATS compatibility.
- Switching updates all UI chrome, segmented toggle labels, landmark floating badges, bottom dock, drawer content, and Classic View cleanly (provide natural Traditional Chinese translations in `src/data/portfolioData.ts` alongside the English data).

### D. Classic View & Printable ATS PDF Resume (Top-Right HUD)
- **`Classic View` Toggle:** Switches smoothly into a clean, scannable, recruiter-friendly full 2D portfolio layout (respecting the current language and Work/After-Work mode, with Work Mode accessible in 1 click).
- **`ATS PDF` Button:** Opens a clean, single-column, print-ready **English** resume modal generated directly from `09:00 Work` structured data in `portfolioData.ts` (`@media print` optimized with clean margins, zero 3D canvas artifacts, and 1-click Print / Save as PDF).

### E. 3-Way Synchronized Navigation & Camera Rig
- `OrbitControls` with smooth damping (`enableDamping`), constrained zoom (`minDistance={13}`, `maxDistance={34}`), and locked polar angle (`minPolarAngle={Math.PI / 6.5}`, `maxPolarAngle={Math.PI / 2.25}`) to prevent clipping under the ocean plane.
- Users can select any of the 5 zones via:
  1. Clicking the 3D landmark directly (pointer cursor + subtle hover highlight).
  2. Clicking its floating 3D-to-2D pill badge (`<Html>` from `@react-three/drei`, positioned with clear vertical offsets to avoid overlap).
  3. Clicking its icon in the bottom floating glassmorphic navigation dock.
- Selection smoothly lerps camera position and look-at target toward the zone's focus offset and opens a non-blocking responsive **Side Drawer (desktop)** / **Bottom Sheet (mobile)** closable via `Esc`, backdrop click, or `X`. Clicking "Overview" resets camera to the default hero framing.

---

## 3. Spatial Coordinate Map & 5 Interactive Landmarks
Island footprint: Sculpted coastal cross-section island (~26 × 22 units) sitting in a calm shimmering harbour plane (`y = -0.35`), rising smoothly from waterfront promenade (`y = 0`) on the front/north edge to terraced mid-levels (`y = 1.2`) and a lush green mountain peak (`y = 4.8`) at the back/south.

| # | Zone ID | Target Coordinates `[x, y, z]` | Camera Focus Offset | 3D Architectural Landmark (Procedural High-Craft) | ☀️ 09:00 Work Label | 🌇 18:30 After Work Label |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `about` | `[0, 0, 9.0]` (Ferry gently bobbing at `[4.5, -0.25, 11.2]`) | `[0, 4.5, 17.5]` | **Waterfront Pier, Clock Tower & Sailing Ferry:** Stone pier deck, detailed brick-and-granite clock tower with spire, animated harbour ferry with gentle bobbing motion. | `About & Contact` | `Off Duty` |
| **2** | `timeline` | `[-7.5, 0.15, 4.5]` | `[-13.5, 5.0, 11.5]` | **Coastal Double-Decker Tram on Curved Rail:** Curved recessed tracks along the waterfront promenade with a detailed classic double-decker tram gliding smoothly along a `CatmullRomCurve3` loop. | `Timeline` | `Mindful Living` |
| **3** | `projects` | `[6.8, 0, 2.2]` | `[14.5, 7.0, 10.5]` | **Modern Financial Skyline:** Iconic geometric prism skyscraper (diagonal structural bracing), tapered stepped tower, and a slowly rotating waterfront observation wheel with gondolas. | `Projects` | `Hobbies` |
| **4** | `skills` | `[-5.8, 1.0, -3.2]` | `[-13.0, 5.5, 3.5]` | **Heritage Corner Tenement Building:** Verandah colonnade, recessed balconies, louvered shutters, rooftop details, plus a **small sculpted sitting ginger cat** resting peacefully on a terrace (*no street market stall*). | `Skills` | `Home Lab & Gear` |
| **5** | `certs` | `[1.2, 4.5, -6.5]` | `[6.5, 9.5, 2.0]` | **Lush Mountain Peak & Bowl-Roof Observatory:** Terraced stylized low-poly trees (`InstancedMesh`), hillside incline tram track, curved bowl-roof lookout pavilion, rooftop telescope, and warm glowing string lights in `18:30` mode. | `Certs & Labs` | `Gallery & Ideas` |

---

## 4. Phased Implementation Plan (Execute Sequentially)

- **Phase 1 — Foundation, Data Layer & Recruiter Safety:**
  - Scaffold Vite + React + TypeScript + Tailwind + R3F project.
  - Author complete bilingual `src/data/portfolioData.ts` using Section 5 verbatim.
  - Build HUD (`☀️ 09:00 Work` / `🌇 18:30 After Work` segmented switch, `EN | 繁` toggle, `Classic View` toggle, `ATS PDF` modal, bottom navigation dock), full `Classic View`, Printable ATS Modal, and Preloader with "Skip to Classic View".
  - Build sculpted island terrain, animated shimmering water plane, Day/Sunset lighting rig, constrained `OrbitControls`, `CameraRig`, and clean placeholder bounding volumes at exact coordinates to verify zero overlap and smooth 3-way navigation.
  - **Stop and verify build.**

- **Phase 2 — Architectural Landmarks (Zones 1, 2, 3):**
  - Replace placeholders for Waterfront Pier + Clock Tower + Sailing Ferry, Coastal Double-Decker Tram + Curved Rail, and Modern Financial Skyline + Observation Wheel with high-craft procedural architectural miniatures (`InstancedMesh` for windows/details).
  - Wire emissive window/lantern materials to transition seamlessly between `09:00` and `18:30`.
  - **Stop and verify build.**

- **Phase 3 — Architectural Landmarks (Zones 4, 5) & Detail Drawer:**
  - Build Heritage Corner Tenement Building (with sitting ginger cat) and Lush Mountain Peak + Bowl-Roof Observatory (with incline tram, telescope, instanced trees, and sunset string lights).
  - Polish Side Drawer / Mobile Bottom Sheet UI with KPI cards, official logo slots (`/public/assets/logos/*.png` + monogram fallback), gallery slots (`/public/assets/gallery/*.jpg` + graceful placeholders), and Copy Email toast.
  - **Stop and verify build.**

- **Phase 4 — Atmosphere, Motion & Polish:**
  - Add subtle micro-animations (tram glide, observation wheel rotation, ferry bobbing, water shimmer, dusk stars & selective sunset bloom).
  - Verify responsive mobile layout, `@media print` PDF output, keyboard `Esc` closing, and production `npm run build` bundle cleanliness.

---

## 5. Structured Resume & Personal Data (Single Source of Truth)

### Profile (Shared)
- **Name:** `Onus Wong`
- **Title:** `Applied AI & Python Developer`
- **Tagline:** `Bridging enterprise automation, computer vision, and self-hosted AI pipelines.`
- **Location & Availability:** `Hong Kong · Immediately Available (Full-time / Hybrid)`
- **Email:** `onuswph97` + `@` + `gmail.com` (assemble dynamically in JS)
- **GitHub:** `https://github.com/onuswong`
- **LinkedIn:** `https://hk.linkedin.com/in/onus-wong-pui-him-a8a30b1b0`

---

### ☀️ 09:00 Work Mode Content

#### 1. About & Contact (Waterfront Pier)
- **Bio:** Python and Applied AI Developer with an MSc in Information Technology (Visual Computing, PolyU) and 4+ years of hands-on enterprise delivery across Hong Kong, Taiwan, Mainland China, and Japan. I specialize in turning operational bottlenecks into deployed systems—spanning Python RPA for legacy Oracle ERP, edge IoT automation, YOLO/OCR computer vision pipelines, and self-hosted RAG applications. Currently open to full-time AI Application Developer and Python Software Engineer opportunities.
- **3 KPI Cards:**
  - `4+ Yrs` — Enterprise & Applied AI Delivery
  - `80+ hrs/mo` — Manual Work Reclaimed via Python RPA
  - `4 Regions` — Greater China Scope (HK, TW, CN, JP)

#### 2. Timeline — Experience & Education (Coastal Tram)
- **Work Experience:**
  1. **Application Programmer (Enterprise Automation & Regional IT)** — *Omron Hong Kong Limited* (`June 2022 – August 2026`)
     - Architected Python and Selenium RPA pipelines integrated with Oracle ERP across four regional business units (HK, TW, CN, JP), automating **500+ monthly** finance and supply-chain transactions and reclaiming **80+ manual man-hours per month**.
     - Engineered an on-premise "AI Receptionist" and automated visitor escort system integrating facial recognition, RFID/IR sensors, Arduino controllers, and an MQTT broker to support **lean HR operations**.
     - Executed office network relocation, server virtualization upgrades, and fixed-price vendor contract negotiations to maintain infrastructure continuity through **major organizational restructuring**.
     - Authored the Greater China IT transition roadmap and operational documentation for the incoming General Manager, transferring Tier-1 workflows to 10 Tier-2 engineers with **100% service continuity**.
  2. **Co-founder & Technical Lead (HKSTP Ideation Venture)** — *Naton Lab Limited* (`September 2023 – July 2025`) — *[Badge: Concurrent Venture]*
     - Secured competitive admission into the HKSTP Ideation Programme with seed funding to validate and commercialize B2B computer vision products alongside full-time work and MSc studies.
     - Developed an automated architectural blueprint and invoice parsing engine using YOLO and multi-language Tesseract OCR, converting complex CAD drawings into structured signage schedules for commercial design clients.
     - Partnered with PolyU medical researchers to productize a hand-hygiene compliance computer vision model, building Python inference pipelines converting desktop TensorFlow outputs into lightweight JSON payloads for real-time iPad web rendering.
  3. **Solution Consultant** — *DTSL Hong Kong* (`January 2021 – January 2022`)
     - Delivered interactive hardware and robotics prototypes using microcontroller circuits, 3D CAD modeling, laser cutting, and 3D printing for institutional client demonstrations.
     - Translated engineering concepts into deployable VR and STEM learning curricula adopted across multiple local primary and secondary schools.

- **Education (Use Official Logo Slots under `/public/assets/logos/`):**
  1. **MSc in Information Technology (Visual Computing)** — *The Hong Kong Polytechnic University (PolyU)* (`2023 – 2026`) — Logo: `polyu.png` (Fallback: `PolyU`)
     - *Highlights:* Custom PyTorch CNN (99.25% test accuracy on MNIST) and fine-tuned ResNet18 (93.63% test accuracy on Fashion-MNIST).
  2. **BEng in Chemical & Environmental Engineering** — *The Hong Kong University of Science and Technology (HKUST)* (`2017 – 2020`) — Logo: `hkust.png` (Fallback: `HKUST`)
     - *Highlights:* HKIE Best Final Year Project Award (2020) — Real-time Microplastics Detection; HKUST President's Cup Silver Award (2020).
  3. **Higher Diploma in Mechanical Engineering** — *Hong Kong Community College (PolyU HKCC)* (`2015 – 2017`) — Logo: `hkcc.png` (Fallback: `HKCC`)

#### 3. Projects (Modern Skyline)
1. **AI Career Matcher** — *Self-Hosted Multilingual RAG & Job Evaluation Pipeline*
   - **KPI:** `100% Local Privacy · Automated GitHub Actions CI (7/7 Pytest Passing)`
   - **Summary:** Containerized AI pipeline ingesting English and Traditional Chinese job descriptions, scoring candidate-role fit via semantic vector search, and automating job tracking.
   - **Stack:** `Python, FastAPI, Qdrant, PostgreSQL, Redis, Dify, n8n, Ollama (bge-m3, qwen2.5:7b), Docker, Pytest`
   - **Link:** `https://github.com/onuswong/ai-career-matcher`
2. **CAD Blueprint & Invoice OCR Engine (Naton Lab)** — *Automated Architectural Drawing & Document Parser*
   - **KPI:** `HKSTP Ideation Funded · Multi-Language CAD Extraction`
   - **Summary:** Local computer vision pipeline pairing YOLO object detection with multi-language Tesseract OCR to transform dense CAD drawings and invoices into structured signage schedules.
   - **Stack:** `Python, YOLO, Tesseract OCR, OpenCV, Pandas`
   - **Status Badge:** `🔒 Enterprise Confidential`
3. **On-Premise "AI Receptionist" & Edge IoT System (Omron)** — *Automated Visitor Recognition & Welcome Robot Dispatch*
   - **KPI:** `Supported Lean HR Operations · Fully On-Premise`
   - **Summary:** End-to-end automated front-desk edge system combining facial recognition, RFID/IR sensors, custom 3D-printed enclosures, and a NAS-hosted MQTT broker to alert hosts and dispatch a welcome robot.
   - **Stack:** `Python, Facial Recognition, MQTT, Raspberry Pi, Arduino, RFID/IR Sensors, Synology NAS`
   - **Status Badge:** `🔒 Enterprise Confidential`
4. **Healthcare Hand-Hygiene CV Pipeline (Naton Lab × PolyU)** — *Real-Time TensorFlow-to-JSON Edge Inference*
   - **KPI:** `Low-Latency iPad Web Rendering · University-Industry Commercialization`
   - **Summary:** Python inference pipeline converting heavy desktop TensorFlow outputs into lightweight JSON streams for smooth real-time visualization on clinical iPad web apps.
   - **Stack:** `Python, TensorFlow, Computer Vision, JSON Pipeline, Web Integration`
   - **Status Badge:** `🧪 University-Industry Research`

#### 4. Skills (Heritage Tenement)
- **AI, LLM & RAG:** `Local LLMs (Ollama: qwen2.5, bge-m3), RAG Pipelines, Dify, Prompt Engineering, Vector Search (Qdrant), RAG Evaluation` — *Proof: Open-sourced containerized AI Career Matcher with automated CI tests.*
- **Backend, Automation & Computer Vision:** `Python (FastAPI, Pandas, Selenium, Pytest), Computer Vision (YOLO, PyTorch, TensorFlow, Tesseract OCR), n8n, Microsoft Power Automate, JavaScript / Vue.js` — *Proof: Automated Greater China Oracle ERP workflows at Omron and shipped commercial YOLO/OCR & TensorFlow pipelines at Naton Lab.*
- **Infrastructure, Edge IoT & DevOps:** `Docker & Docker Compose, Git & GitHub Actions CI, Linux / WSL, Synology NAS, MQTT, Raspberry Pi / Arduino, Windows Server & Active Directory` — *Proof: Self-host multi-container AI ecosystems on Synology DS723+ and managed multi-region enterprise IT & edge IoT.*
- **Data & Databases:** `PostgreSQL (SQL), Qdrant (Vector DB), Redis, Pydantic / Structured JSON` — *Proof: Designed vector indexing, caching, and relational metadata persistence for local AI services.*

#### 5. Certs & Labs (Hilltop Observatory)
- **Certifications & Honors:**
  - `Google AI Fundamentals` — Google / Coursera (`Dec 2026 · Credential ID: AZPPWQ1C31W2`)
  - `Google AI Professional Certificate (In Progress)` — Google / Coursera (`Expected Jan 2027`)
  - `Best Final Year Project (FYP) Award` — HKIE (`2020`)
  - `President's Cup Silver Award` — HKUST (`2020`)
- **Current Research Focus:**
  - Enterprise RAG Architecture: Pre-retrieval RBAC permission filtering, Hybrid Search (BM25 + Dense + Reranking), and automated RAG regression evaluation.
  - Agentic Development & Backend Rigor: Model Context Protocol (MCP) integrations, production SQL/database patterns, and automated testing.
  - Side Lab Concept: Bouldering Biomechanics & Physio Vision — exploring MediaPipe pose tracking paired with a medical RAG advisor.

---

### 🌇 18:30 After Work Mode Content

#### 1. Off Duty (Waterfront Pier)
- **Bio:** When the IDE closes, I trade screens for chalk bags, quiet tea rituals, cat companionship, and clear night skies. I'm a morning person who loves kicking off the day with four focused Pomodoro sessions at a quiet café—and spending the evening slowing down, practicing stillness, and unpacking how systems and human nature work beneath the surface.
- **Coffee / Matcha Chat Prompt:** Always up for a coffee or matcha chat about applied AI engineering, self-hosting home labs, bouldering, cats, Japanese Sadō, or chasing clear skies for astrophotography.

#### 2. Mindful Living (Coastal Tram)
- **🐱 Cat Person:** Dedicated cat lover who appreciates the quiet independence, curiosity, and grounding presence that cats bring to everyday life—the ultimate desk-side debugging companions.
- **🍵 Japanese Sadō (Tea Ceremony — 和敬清寂):** Deeply drawn to Japanese tea ceremony. The discipline of every deliberate movement, seasonal awareness, and *Ichigo Ichie* (一期一會) mirrors how I approach craft in engineering: patience, respect for details, and presence.
- **🪷 Buddhist Practice & Philosophy:** Practicing Buddhist grounded in mindfulness, equanimity, and observing cause-and-effect clearly—helping me stay calm during high-pressure production incidents and navigate life with clarity and compassion.

#### 3. Hobbies (Modern Skyline)
- **🧗 Indoor Bouldering:** Reading a tricky route feels a lot like debugging production code: break down the crux, test new beta, fail fast, and refine body mechanics until it clicks.
- **🌌 Night-Sky Astrophotography:** Chasing dark skies to capture star trails and the Milky Way—sitting right at the intersection of patience, optics, and computational post-processing.
- **🎵 Cantopop & Systems-Thinking Reads:** Unwinding by recording Cantopop covers (like Ivana Wong's *生命之花*) and diving into books on first-principles logic, decision-making, and human psychology (*The Underlying Logic*, *Thinking, Fast and Slow*).

#### 4. Home Lab & Gear (Heritage Tenement)
- **Home Lab:** Synology DS723+ NAS (dual 400GB NVMe SSDs in RAID 1) hosting Dockerized n8n, Qdrant, PostgreSQL, and Redis—paired with a Windows RTX 4070 / i9-14900HX workstation for local Ollama LLM inference, a MacBook for café coding, and an Obsidian vault for knowledge management.
- **Everyday Gear & Rituals:** Fujifilm X-T5 + XF 18mm f/1.4 (astrophotography), Japanese matcha/Sadō tea ware, MacBook for morning Pomodoro coding sessions, climbing shoes & chalk bag, and a shelf of psychology and Buddhist/systems-thinking books.

#### 5. Gallery & Ideas (Hilltop Observatory)
- **Description:** Where optics meet stillness—showcasing night-sky photography, quiet tea & cat moments, and weekend lab ideas like computer-vision bouldering posture analysis.
- **3 Photo Slots** (load from `/public/assets/gallery/` with graceful placeholder cards):
  1. `milkyway.jpg` — *Milky Way & Star Trails — Shot on Fujifilm X-T5 (XF 18mm f/1.4)*
  2. `sado.jpg` — *Japanese Sadō Ritual — Matcha Whisking & Stillness (和敬清寂)*
  3. `cat.jpg` — *Feline Companion — Quiet Moments Off the Clock*