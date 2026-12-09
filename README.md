# Annam 🍛

**Eat or skip. Waste less.** A mobile-first web app that tells a hostel mess how many students will actually eat, so the kitchen cooks what is needed and less food is thrown away.

> "Our mess cooks without knowing how many of us will actually eat, and the extra food gets thrown away."

Built for the Embarko Student Challenge (`#DeployWithEmbarko`).

## Features

- **Today's menu** for breakfast, lunch, snacks and dinner, with a "NOW" badge on the current meal
- **One-tap "I'll eat / I'll skip"** per meal with a live headcount ring
- **Meals saved counter** that counts up with confetti, sparkles and a vibration on supported phones
- **Kitchen view** with animated bars showing how many plates to cook per meal
- **Thumbs up / down** rating for every dish
- **About the maker** screen

## Tech

One self-contained `index.html`: inline CSS and JavaScript, no frameworks, no build step, no external assets. All visuals (the thali, food icons, rings) are drawn with SVG, CSS and canvas. Data is stored in the browser (`localStorage`). Works at 360px wide, respects `prefers-reduced-motion`, about 43 KB.

## Run it

```bash
git clone https://github.com/KaranDevda/Annam.git
cd Annam
python3 -m http.server 8000   # then open http://localhost:8000
```

Or just open `index.html` in a browser.

## Customise

Edit the config block at the top of the `<script>` in `index.html`:

| Constant | Purpose |
| --- | --- |
| `MAKER` | name, course, college, sentence and profile links |
| `MENU` | meals, timings, dishes and baseline headcounts |
| `SAMPLE_SAVED`, `GOAL`, `HOSTEL` | demo counter, weekly goal and hostel size for the rings |
| `KG_PER_PLATE` | assumption behind the "kg food (est.)" stat |

## Note on data

The menu, starting counter, headcount baselines and 0.35 kg per plate are **sample values** for the demo, not measured results.

## Maker

**Karan Devda**, B.Tech CSE (AI & ML), Shri Vaishnav Vidyapeeth Vishwavidyalaya
[LinkedIn](https://www.linkedin.com/in/karandevda/) · [GitHub](https://github.com/KaranDevda)
