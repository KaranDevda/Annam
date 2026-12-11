# Annam

**Eat or skip. Waste less.** A campus food-waste reduction platform that helps hostel mess kitchens prepare the right quantity of food by collecting meal intentions from students. Built for the Embarko Student Challenge (`#DeployWithEmbarko`).

> "Our mess cooks without knowing how many of us will actually eat, and the extra food gets thrown away."

Annam is **not** a delivery, ordering or marketplace app.

## Pages

- `/` – the one-page site, restyled in the DIURNE style from Scrolltide: a WebGL travertine table with a brass sundial that casts real shadows, a sky that changes with the meal (breakfast dawn, lunch noon, snacks golden hour, dinner dusk), a split-flap board showing that meal's real eat/skip headcount, and a tapped dish that lifts toward you. Below it: set-your-table planner, kitchen recommendations, dish reel, 3D menu book, impact and kitchen log. Content, state (`annam_v2`) and every button/form are unchanged.
- `/app/` – the full Annam app with the immersive 3D intro
- `/restaurant/` – a separate fictional restaurant demo (style study, not part of Annam)

Both Annam pages share the same browser storage key (`annam_v2`).

## What it does

**Students**
- See today's mess menu with a food photo per meal and the live participation count
- Tap **I'll eat / I'll skip** (changeable until the response deadline), with optional skip reasons
- Plan the whole week (horizontal day selector on phones)
- Rate dishes and leave feedback
- See their own contribution, clearly labelled as *potential* savings

**Kitchen staff** (Kitchen Control Center)
- Confirmed eaters, skipped meals, pending responses and recommended plates per meal
- Recommended plates = confirmed eaters + expected walk-ins from pending responses + a configurable safety buffer, with the arithmetic shown
- One-tap **Copy kitchen report** for the mess WhatsApp group
- Log plates prepared and leftovers after service

**Impact**
- *Verified* figures come only from kitchen logs (prepared and leftover plates, and the kitchen did not run out)
- Food value and CO2e are always labelled as estimates, with every assumption listed
- Weekly and monthly charts, community participation and recent activity
- Shareable impact card (PNG)

## Data integrity

Other students' counts, the sample kitchen logs and the community figures are **sample data** and are labelled as such. They can be switched off in Profile. Nothing is presented as verified unless a kitchen log supports it.

## Responsive

Designed per screen size: phones get a compact top bar and a four-tab bottom navigation; tablets get a two-column layout; laptops and desktops (1024px and up) get a left sidebar. Tested at 320x568, 375x667, 390x844, 430x932, 768x1024, 1024x768, 1280x800, 1440x900, 1920x1080 and phone landscape.

## Immersive 3D intro

The site opens on a scroll-driven story (hero, the choice, the problem, your answer, the smart kitchen, the impact, enter the app) rendered with real WebGL in Three.js (r149, inlined). The scene is built procedurally in code: a lathe-turned ceramic plate, rice grains, paneer, roti, dal bowl, tomatoes, cucumber, peas, chilli, leaves, a fork and a spoon, plus instanced "student" discs (one disc is about five students). Camera, separation, waste, token ring, composition and wreath are driven by scroll progress, and the plate reacts to the cursor.

- The "I'll eat / I'll skip" and kitchen panels in the story use the **real app state** (the same `tally()` and `verified()` as the app). A tap there saves to your plan.
- A **Skip to app** button is always visible. The app also opens directly with `#app`.
- Small 3D bands sit at the top of Impact (all sizes) and Today (tablet and up).
- Performance: capped pixel ratio with automatic reduction when frames are slow, fewer instances and smaller shadow maps on phones and low-core devices, rendering pauses when the scene is off-screen or the tab is hidden.
- **Reduced motion**: no scroll smoothing, count-ups, floating or reveal animations.
- **No WebGL**: the page falls back to a static food photo and the same scroll story, fully usable.
- Honest limits: models are procedural (no GLB assets), and the soft blur is cheap bokeh sprites, not true depth of field.

## Tech

One self-contained `index.html` (about 1 MB: Three.js is about 600 KB, plus the four embedded photos). No framework or build step. Lucide icons are inlined as SVG. The only external request is the Fraunces and Inter web fonts, which fall back to Georgia and the system font. Data is stored in the browser (`localStorage`).

## Multi-user sync

Right now each device keeps its own data, so students and the kitchen on different phones do not see each other's responses. Real live headcounts need a shared database (for example Supabase or Firebase): replace `load()` / `save()` in the script with calls to the backend and subscribe to response changes.

## Home page tech (`/`)

`index.html` + `js/diurne.js` + `vendor/` (Three.js r149, GSAP + ScrollTrigger, Lenis, all local, no CDN). The original vanilla script still owns all state and logic; `js/diurne.js` only renders the hero in WebGL, drives the split-flap board from the real `tally()`, and adds GSAP reveals and Lenis smooth scrolling (off on touch devices and with reduced motion). Without WebGL the original 2D rotating table is used. Fonts: Fraunces and Inter (Google Fonts, with system fallbacks).

## Section flow (`js/flow.js`)

Presentation only, no app logic: numbered chapters, wave joins between sections, a "what's next" bridge at the end of each chapter, a chapter rail and scroll progress line, and a footer with the full Annam wordmark.

## Run it

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Customise

Edit the config block at the top of the `<script>`: `MAKER`, `MENU` (timings, dishes, sample response counts), `HOSTEL`, and the estimate assumptions `KG`, `COST`, `CO2`, `SHOW`, `PREV_PREP`, `CUTOFF`.

## Photo credits

Photographs from Wikimedia Commons, cropped and compressed:

- Breakfast: "Indian vegetarian breakfast plate with idli, sambar, poha, sprout salad, and milk tea" by Dev Jadiya, CC BY-SA 4.0
- Lunch: "Indian vegetarian thali meal on a disposable partitioned plate" by Dev Jadiya, CC BY-SA 4.0
- Snacks: "Samosa with cutting chai - 1" by Sarkar Sayantan, CC BY-SA 4.0
- Dinner: "Butter Naan With Paneer Butter Masala" by K.Sreeram Wiki, CC0

## Maker

**Karan Devda**, B.Tech CSE (AI & ML), Shri Vaishnav Vidyapeeth Vishwavidyalaya
[LinkedIn](https://www.linkedin.com/in/karandevda/) · [GitHub](https://github.com/KaranDevda)
