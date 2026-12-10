# Masala Tide (demo restaurant site)

A one-page premium restaurant website in the style of the case study at github.com/alagappan567/restaurant-premium. Original code, art and copy; the restaurant, menu, prices, offers and hours are fictional sample content. One self-contained `index.html` (HTML, CSS, vanilla JS, no build step, about 380 KB).

Sections: rotating dinner table hero (drag, arrows, auto-turn), "Set your own table" pre-order with a live ticket, kitchen and combo cards, expanding dining strips, pinned cocktail reel (vertical scroll becomes horizontal), offers slider, a 3D menu book whose pages turn as you scroll, fire and steam wipe, bar-night cards, and a booking card with a live ticket.

Edit the data arrays at the top of the script (`DISHES`, `DRINKS`, `CHAPS`, `COMBOS`, `OFFERS`, `NIGHTS`, `HOURS`) to change content.

Notes
- The booking form is a demo: it validates and shows a "Requested" stamp but sends nothing. A real site needs a backend.
- Dish and drink art is drawn procedurally in SVG. Photos are four Wikimedia Commons images, credited in the footer (CC BY-SA 4.0 / CC0).
- Respects `prefers-reduced-motion`. Tested at 320, 375, 390, 768, 1024, 1440 and 1920 px wide.

Run: `python3 -m http.server 8000` in the parent folder, then open `/restaurant/`.
