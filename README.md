<p align="center">
  <img src="docs/media/banner.webp" width="100%" alt="Annam banner: Eat or skip. Waste less.">
</p>

# Annam

<p>
  <img src="https://img.shields.io/badge/JavaScript-vanilla-d9a520?style=flat-square&logo=javascript&logoColor=white" alt="JavaScript vanilla">
  <img src="https://img.shields.io/badge/Three.js-r149-111111?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js r149">
  <img src="https://img.shields.io/badge/Build_step-none-0f3b2c?style=flat-square" alt="Build step none">
</p>

**Eat or skip. Waste less.** A campus food-waste reduction platform that helps hostel mess kitchens prepare the right quantity of food by collecting meal intentions from students. Built for the Embarko Student Challenge (`#DeployWithEmbarko`).

> "Our mess cooks without knowing how many of us will actually eat, and the extra food gets thrown away."

Annam is **not** a delivery, ordering or marketplace app.

## See it

**[Open the live site](https://karandevda.github.io/Annam/)** · [Open the app](https://karandevda.github.io/Annam/app/)

<table>
  <tr>
    <td width="50%"><img src="docs/media/home.webp" width="100%" alt="Annam home page: a round stone table with eight dishes and a sundial"><br><b>Home page</b><br>A 3D table that follows the meal of the day.</td>
    <td width="50%"><img src="docs/media/app.webp" width="100%" alt="The Annam app on a laptop, showing today's meals"><br><b>The app</b><br>Today's meals, the weekly menu, the kitchen view and impact.</td>
  </tr>
</table>

<p align="center"><img src="docs/media/phone.webp" width="260" alt="The Annam app on a phone"></p>

The counts shown are sample data.

## How it works

```mermaid
flowchart LR
    subgraph STUDENTS["Students, on their phones"]
        CHOICE["Tap I'll eat or I'll skip<br/>changeable until the cutoff"]
        EXTRA["Skip reason, week plan,<br/>dish ratings and feedback"]
    end
    subgraph BROWSER["In the browser, no backend yet"]
        STORE["localStorage<br/>key annam_v2"]
        SAMPLE["Sample counts and logs<br/>labelled, can be switched off"]
        TALLY["Tally per meal<br/>eat, skip, pending"]
    end
    subgraph KITCHEN["Kitchen Control Center"]
        REC["Recommended plates<br/>eaters + expected walk-ins + buffer"]
        REPORT["Copy kitchen report"]
        LOG["Kitchen log<br/>plates cooked and left over"]
    end
    subgraph IMPACT["Impact"]
        VERIFIED["Verified savings<br/>only from kitchen logs"]
        EST["Food value and CO2e<br/>labelled estimates"]
        CARD["Charts and<br/>shareable impact card"]
    end
    CHOICE --> STORE
    EXTRA --> STORE
    STORE --> TALLY
    SAMPLE -.-> TALLY
    TALLY -->|"headcount"| REC
    REC --> REPORT
    REPORT -->|"cook to the count"| LOG
    LOG --> VERIFIED
    LOG --> EST
    VERIFIED --> CARD
    EST --> CARD

    classDef student fill:#dcfce7,stroke:#15803d,stroke-width:1px,color:#052e16
    classDef browser fill:#e0f2fe,stroke:#0284c7,stroke-width:1px,color:#082f49
    classDef sample fill:#f1f5f9,stroke:#64748b,stroke-width:1px,color:#0f172a,stroke-dasharray: 5 3
    classDef kitchen fill:#fef3c7,stroke:#d97706,stroke-width:1px,color:#451a03
    classDef impact fill:#fce7f3,stroke:#db2777,stroke-width:1px,color:#500724
    class CHOICE,EXTRA student
    class STORE,TALLY browser
    class SAMPLE sample
    class REC,REPORT,LOG kitchen
    class VERIFIED,EST,CARD impact
```

Recommended plates = confirmed eaters + the share of pending students expected to turn up anyway (`SHOW`, 30 % by default) + a safety buffer (a percentage of confirmed eaters, set in the kitchen view). The arithmetic is shown next to the number.

## Pages

- `/` – the one-page story site. It opens on a WebGL hero (`js/diurne.js`): a travertine table with a brass sundial that casts real shadows, a sky that changes with the meal (breakfast dawn, lunch noon, snacks golden hour, dinner dusk), a split-flap board showing that meal's real eat/skip headcount, and a tapped dish that lifts toward you. Below it, numbered chapters: your day (set your own table), five steps, the kitchen (recommended plates and a "food is ready" board), the mess, photos from the mess, every dish, the menu book, why Annam, guess vs count, the rhythm of a day, and impact. Navy, gold and cream theme.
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

## Immersive 3D intro (`/app/`)

The app opens on a scroll-driven story (hero, the choice, the problem, your answer, the smart kitchen, the impact, enter the app) rendered with real WebGL in Three.js (r149, inlined). The scene is built procedurally in code: a lathe-turned ceramic plate, rice grains, paneer, roti, dal bowl, tomatoes, cucumber, peas, chilli, leaves, a fork and a spoon, plus instanced "student" discs (one disc is about five students). Camera, separation, waste, token ring, composition and wreath are driven by scroll progress, and the plate reacts to the cursor.

- The "I'll eat / I'll skip" and kitchen panels in the story use the **real app state** (the same `tally()` and `verified()` as the app). A tap there saves to your plan.
- A **Skip to app** button is always visible. The app also opens directly with `#app`.
- Small 3D bands sit at the top of Impact (all sizes) and Today (tablet and up).
- Performance: capped pixel ratio with automatic reduction when frames are slow, fewer instances and smaller shadow maps on phones and low-core devices, rendering pauses when the scene is off-screen or the tab is hidden.
- **Reduced motion**: no scroll smoothing, count-ups, floating or reveal animations.
- **No WebGL**: the page falls back to a static food photo and the same scroll story, fully usable.
- Honest limits: models are procedural (no GLB assets), and the soft blur is cheap bokeh sprites, not true depth of field.

## Tech

| | |
|---|---|
| Language | HTML, CSS and vanilla JavaScript; no framework, no build step |
| 3D and motion | Three.js r149, GSAP + ScrollTrigger, Lenis (all local, no CDN) |
| Data | browser `localStorage` (`annam_v2`); no backend yet |
| Icons and fonts | Lucide icons inlined as SVG; Fraunces and Inter web fonts (Georgia and system fallbacks); the bundled Denora display font on the home page |
| Photos | WebP and embedded JPEG photos from Wikimedia Commons, credited below and on the page |

**App (`/app/`):** one self-contained `app/index.html` (about 1 MB: Three.js is about 600 KB, plus the four embedded photos). The only external request is the Fraunces and Inter web fonts.

**Home page (`/`):** `index.html` + `js/diurne.js` + `js/story.js` + `js/flow.js` + `vendor/`. The original vanilla script in `index.html` owns the state and logic; the three add-on scripts share its globals:
- `js/diurne.js` (presentation only) renders the hero in WebGL, drives the split-flap board from the real `tally()`, and adds GSAP reveals and Lenis smooth scrolling (off on touch devices and with reduced motion). Without WebGL the original 2D rotating table is used.
- `js/story.js` adds the story layer: a curved text loop, rotating words, the five-step cycle, the "food is ready" board, a sideways photo reel, the dish ribbon and menu book as one sideways flow, and a quick rating in the dish popup. The ready board and the rating save through the main script's `save()`.
- `js/flow.js` (presentation only) numbers the chapters, joins sections with waves, reveals cards on scroll, and adds a chapter rail and a scroll progress line.

## Repository layout

```
Annam/
├── index.html        home page (story site)
├── js/               diurne.js, story.js, flow.js
├── vendor/           three.min.js, gsap.min.js, ScrollTrigger.min.js, lenis.min.js
├── fonts/            Denora display font
├── img/food/         dish photos (WebP)
├── img/gallery/      gallery photos (WebP)
├── app/index.html    the full app, self-contained
└── restaurant/       Masala Tide, a fictional restaurant demo with its own README
```

## Run it

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

The app is at http://localhost:8000/app/ and the restaurant demo at http://localhost:8000/restaurant/.

## Customise

Edit the config block at the top of the `<script>` in `app/index.html` (the home page has the same block in `index.html`): `MAKER`, `MENU` (timings, dishes, sample response counts), `HOSTEL`, and the estimate assumptions `KG`, `COST`, `CO2`, `SHOW`, `PREV_PREP`, `CUTOFF`.

## Status

- **Works today:** the full student, kitchen and impact flow runs in one browser, on phones, tablets and desktops.
- **Multi-user sync is not built.** Each device keeps its own data, so students and the kitchen on different phones do not see each other's responses. Real live headcounts need a shared database (for example Supabase or Firebase): replace `load()` / `save()` in the script with calls to the backend and subscribe to response changes.
- **Sample data:** other students' counts, sample kitchen logs and community figures are demo data, labelled as such.
- **No automated tests** yet.

## Photo credits

Photographs from Wikimedia Commons, cropped and compressed:

- Breakfast: "Indian vegetarian breakfast plate with idli, sambar, poha, sprout salad, and milk tea" by Dev Jadiya, CC BY-SA 4.0
- Lunch: "Indian vegetarian thali meal on a disposable partitioned plate" by Dev Jadiya, CC BY-SA 4.0
- Snacks: "Samosa with cutting chai - 1" by Sarkar Sayantan, CC BY-SA 4.0
- Dinner: "Butter Naan With Paneer Butter Masala" by K.Sreeram Wiki, CC0

The dish photos on the home page (`img/food/`, `img/gallery/`) are also from Wikimedia Commons; each one is credited with its licence on the page.

## Maker

**Karan Devda**, B.Tech CSE (AI & ML), Shri Vaishnav Vidyapeeth Vishwavidyalaya
[LinkedIn](https://www.linkedin.com/in/karandevda/) · [GitHub](https://github.com/KaranDevda)
