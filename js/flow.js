/* Annam · section flow. Presentation only: numbers the chapters, joins sections with waves,
   adds a "what's next" bridge, a chapter rail and a scroll progress line. Never touches app state. */
(() => {
  "use strict";
  const CH = [
    ["top", "The table"], ["own", "Your day"], ["steps", "Five steps"], ["kitchen", "The kitchen"], ["dine", "The mess"], ["dishes", "Every dish"],
    ["menu", "Menu book"], ["offers", "Why Annam"], ["fire", "Guess & Count"], ["nights", "The rhythm"], ["impact", "Impact"]
  ];
  const el = id => document.getElementById(id);
  const pad2 = n => String(n).padStart(2, "0");

  /* chapter numbers on each eyebrow */
  CH.forEach(([id], i) => {
    if (!i) return;
    const s = el(id), e = s && s.querySelector(".eyebrow");
    if (e && !e.querySelector(".ch")) { const c = document.createElement("span"); c.className = "ch"; c.textContent = pad2(i); c.setAttribute("aria-hidden", "true"); e.prepend(c); }
  });

  /* waves: previous chapter's colour flows into the next */
  const WAVE = '<svg viewBox="0 0 1440 56" preserveAspectRatio="none" focusable="false"><path fill="currentColor" d="M0 0H1440V24C1200 58 960 -6 720 26S240 58 0 16Z"/></svg>';
  [...CH.slice(1).map(c => c[0]).filter(i => i !== "dishes"), "end"].forEach(id => {
    const s = el(id); if (!s || s.querySelector(":scope>.wv")) return;
    if (getComputedStyle(s).position === "static") s.style.position = "relative";
    const w = document.createElement("div"); w.className = "wv"; w.setAttribute("aria-hidden", "true"); w.innerHTML = WAVE; s.prepend(w);
  });

  /* bridges: one line of story and a way to the next chapter */
  const BR = {
    own: ["Answers are only step one. Here is the whole day.", "Five steps", "steps"],
    steps: ["Step three is where the kitchen takes over.", "The kitchen", "kitchen"],
    kitchen: ["The kitchen cooks four meals a day, each to its own count.", "Meet the mess", "dine"],
    offers: ["Now the numbers behind the plates.", "Guess & count", "fire"],
    fire: ["Every meal also has its own rhythm.", "The rhythm", "nights"],
    nights: ["And the numbers that prove it, honestly.", "Impact", "impact"]
  };
  Object.entries(BR).forEach(([id, [line, label, to]]) => {
    const s = el(id); if (!s) return;
    const d = document.createElement("div"); d.className = "nx";
    const PL = { own: ["poha", "idli"], steps: ["roti", "dalt", "samosa"], kitchen: ["rice", "aloogobi"], offers: ["chai", "jamun"], fire: ["pbm", "naan", "salad"], nights: ["sprouts", "tea"] }[id] || [];
    d.innerHTML = '<div class="pl" aria-hidden="true">' + PL.map(k => '<img src="img/food/' + k + '.webp" alt="" loading="lazy">').join("") + '</div><p></p><a href="#' + to + '"></a>'; d.querySelector('p').textContent = line; d.lastChild.textContent = label;
    s.appendChild(d);
  });

  /* chapter rail + progress */
  const rail = document.createElement("nav"); rail.className = "rail"; rail.setAttribute("aria-label", "Chapters");
  rail.innerHTML = CH.map(([id, n], i) => '<a href="#' + id + '" aria-label="' + pad2(i + 1) + ' ' + n + '"><span>' + pad2(i + 1) + ' · ' + n + '</span></a>').join("");
  document.body.appendChild(rail);
  const dots = [...rail.children], prog = document.createElement("div"); prog.className = "prog"; prog.setAttribute("aria-hidden", "true"); document.body.appendChild(prog);
  let tick = false;
  function upd() {
    tick = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
    let on = 0; CH.forEach(([id], i) => { const s = el(id); if (s && s.getBoundingClientRect().top < innerHeight * .45) on = i; });
    dots.forEach((d, i) => d.classList.toggle("on", i === on));
  }
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener("resize", upd); upd();
})();
