/* Annam · story layer (GSAP). Curved loop, rotating words, 5-step cycle, ready board, gallery,
   dish ribbons + menu book as one sideways-scroll flow, dish rating.
   Shares globals with the main script (S, MENU, D, save, note, openMod, N, drawBook ...). */
(() => {
  "use strict";
  const g = window.gsap, ST = window.ScrollTrigger;
  if (g && ST) g.registerPlugin(ST);
  const el = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const reduce = RM;

  /* ───────── curved loop (after the hero) ───────── */
  (function curved() {
    const sec = el("curve"), tp = el("cvt"), m = el("cvm"), path = el("cvp"); if (!sec || !tp) return;
    const unitTxt = "Eat or skip ✦ Waste less ✦ Cook to the count ✦ Honest numbers ✦ ";
    const build = () => {
      m.textContent = unitTxt; const u = m.getComputedTextLength() || 1200, len = path.getTotalLength();
      const k = Math.ceil(len / u) + 2; tp.textContent = "";
      for (let i = 0; i < k; i++) unitTxt.split("✦").forEach((p, j, a) => {
        const t = document.createElementNS(NS, "tspan"); t.textContent = p + (j < a.length - 1 ? "✦" : ""); if (j < a.length - 1) { t.textContent = p; tp.appendChild(t); const s = document.createElementNS(NS, "tspan"); s.setAttribute("class", "s"); s.textContent = "✦"; tp.appendChild(s); return; } tp.appendChild(t);
      });
      return u;
    };
    let u = build(), pos = 0, dir = 1, vel = 0, drag = false, lx = 0, vis = true, lastY = scrollY;
    document.fonts && document.fonts.ready.then(() => { u = build(); });
    new IntersectionObserver(e => vis = e[0].isIntersecting).observe(sec);
    sec.addEventListener("pointerdown", e => { drag = true; lx = e.clientX; });
    addEventListener("pointerup", () => drag = false);
    sec.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; pos -= dx; dir = dx > 0 ? -1 : 1; });
    const tick = () => {
      if (!vis || reduce) return;
      const sv = scrollY - lastY; lastY = scrollY; vel += (Math.min(Math.abs(sv), 60) * .12 - vel) * .1;
      if (sv) dir = sv > 0 ? 1 : -1;
      if (!drag) pos += dir * (.7 + vel);
      pos = ((pos % u) + u) % u; tp.setAttribute("startOffset", (-pos).toFixed(1));
    };
    g ? g.ticker.add(tick) : (function f() { tick(); requestAnimationFrame(f); })();
  })();

  /* ───────── rotating words ───────── */
  (function rotating() {
    const r = el("rot"); if (!r || reduce || !g) return;
    const words = ["count", "cook", "serve", "log", "repeat"]; let i = 0;
    r.innerHTML = '<span class="ln"></span>'; const ln = r.firstChild; ln.textContent = words[0];
    g.delayedCall(2, function loop() {
      g.to(ln, { yPercent: -110, opacity: 0, duration: .35, ease: "power2.in", onComplete() { i = (i + 1) % words.length; ln.textContent = words[i]; g.fromTo(ln, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: "back.out(1.6)" }); } });
      g.delayedCall(2, loop);
    });
  })();

  /* ───────── five steps ───────── */
  (function steps() {
    const ol = el("stp5"); if (!ol) return; const li = [...ol.children];
    const set = i => { li.forEach((s, j) => s.classList.toggle("on", j === i)); ol.style.setProperty("--sp", (i / (li.length - 1) * 100) + "%"); };
    set(0);
    if (g && ST && !reduce) ST.create({ trigger: ol, start: "top 70%", end: "bottom 45%", onUpdate: s => set(Math.min(li.length - 1, Math.floor(s.progress * li.length))) });
    li.forEach((s, i) => s.addEventListener("pointerenter", () => set(i)));
  })();

  /* ───────── ready board (step 4) ───────── */
  const hhmm = t => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  function readyBoard() {
    const box = el("rdyRows"); if (!box) return; S.ready = S.ready || {};
    const day = TODAY(), now = new Date(), nh = now.getHours() + now.getMinutes() / 60;
    box.innerHTML = MENU.map(m => {
      const ts = S.ready[day + m.id];
      const st = ts ? `<span class="stt ok">Ready at ${hhmm(ts)}</span>` : nh < m.start ? `<span class="stt">Scheduled</span>` : `<span class="stt">Cooking · not marked ready</span>`;
      return `<div class="rw${ts ? " rdyok" : ""}"><b>${esc(m.name)}</b><span class="tm">Planned ${fmt(m.start)} – ${fmt(m.end)}</span>${st}<button type="button" class="btn ${ts ? "w" : "y"}" data-r="${m.id}" aria-label="${ts ? "Undo ready for " : "Mark ready: "}${esc(m.name)}">${ts ? "Undo" : "Mark ready"}</button></div>`;
    }).join("");
  }
  const rb = el("rdyRows");
  if (rb) {
    rb.addEventListener("click", e => {
      const b = e.target.closest("[data-r]"); if (!b) return; const m = mealById(b.dataset.r), k = TODAY() + m.id; S.ready = S.ready || {};
      if (S.ready[k]) { delete S.ready[k]; note(m.name + " ready mark undone"); } else { S.ready[k] = Date.now(); note(m.name + " marked ready at " + hhmm(S.ready[k])); }
      save(); readyBoard(); try { refresh(); } catch (_) {}
    });
    readyBoard(); setInterval(readyBoard, 60000);
  }

  /* ───────── gallery (preview → all, with a skip) ───────── */
  (function gallery() {
    const grid = el("galGrid"), tog = el("galTog"), box = el("gal"); if (!grid) return;
    const cap = {}; D.forEach(d => cap[d.kind] = [d.name, MENU.find(x => x.id === d.m).name]);
    const kinds = ["poha", "idli", "dalt", "samosa", "pbm", "chai", "roti", "jeera", "sprouts", "aloogobi", "naan", "jamun", "salad", "chutney", "rice", "tea"];
    const items = kinds.filter(k => cap[k]).map(k => ({ src: "img/gallery/" + k + ".webp", t: cap[k][0], s: cap[k][1] }));
    [["b", "Breakfast"], ["l", "Lunch"], ["s", "Snacks"], ["d", "Dinner"]].forEach(([id, n]) => items.splice(id === "b" ? 2 : id === "l" ? 6 : id === "s" ? 9 : 12, 0, { src: IMG[id], t: n + " at the mess", s: "From the mess" }));
    grid.innerHTML = items.map((x, i) => `<figure class="gi ${i < 7 ? "g" + (i + 1) : "x"}" tabindex="0" role="button" aria-label="Open photo: ${esc(x.t)}"><img src="${x.src}" alt="${esc(x.t)}" loading="lazy" decoding="async"><figcaption>${esc(x.t)}<small>${esc(x.s)}</small></figcaption></figure>`).join("");
    const lb = document.createElement("div"); lb.className = "gal-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo");
    lb.innerHTML = '<button type="button" aria-label="Close photo">✕</button><div><img alt=""><p></p></div>'; document.body.appendChild(lb);
    const close = () => { lb.classList.remove("on"); window.__lenis && window.__lenis.start(); };
    const open = f => { lb.querySelector("img").src = f.querySelector("img").src; lb.querySelector("img").alt = f.querySelector("img").alt; lb.querySelector("p").textContent = f.querySelector("img").alt; lb.classList.add("on"); window.__lenis && window.__lenis.stop(); lb.querySelector("button").focus(); };
    lb.onclick = e => { if (e.target === lb || e.target.tagName === "BUTTON") close(); };
    addEventListener("keydown", e => { if (e.key === "Escape" && lb.classList.contains("on")) close(); });
    grid.addEventListener("click", e => { const f = e.target.closest(".gi"); if (f) open(f); });
    grid.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("gi")) { e.preventDefault(); open(e.target); } });
    tog.addEventListener("click", () => {
      const on = !box.classList.contains("open"); box.classList.toggle("open", on); tog.setAttribute("aria-expanded", on); tog.textContent = on ? "Show fewer photos" : "View all photos";
      if (on && g && !reduce) g.from(grid.querySelectorAll(".gi.x"), { opacity: 0, y: 40, scale: .94, duration: .6, stagger: .04, ease: "power3.out", clearProps: "all" });
      ST && ST.refresh();
    });
  })();

  /* ───────── chapter 04: dish ribbons → menu book, one sideways flow ───────── */
  (function flow() {
    const flow4 = el("flow4"), track = flow4 && flow4.querySelector(".f4track"), rbox = el("ribbons"); if (!flow4 || !rbox) return;
    const list = el("rbl"), bar = el("f4p"), dishes = el("dishes");
    const ID = k => D.find(d => d.id === k);
    const ids = new Map(); D.forEach(d => ids.set(d.id, d));
    const rows = MENU.map((m, mi) => {
      const ds = D.filter(d => d.m === m.id);
      const w = document.createElement("div"); w.className = "rbw"; w.innerHTML = `<span class="lb">${esc(m.name)} · ${fmt(m.start)}</span><svg role="presentation" aria-hidden="true"><path fill="none"></path><text xml:space="preserve"><textPath></textPath></text></svg>`;
      rbox.appendChild(w);
      return { m, ds, w, svg: w.querySelector("svg"), path: w.querySelector("path"), tp: w.querySelector("textPath"), dir: mi % 2 ? -1 : 1, u: 1000 };
    });
    list.innerHTML = D.map(d => `<li><button type="button" data-d="${d.id}">${esc(d.name)}: ${esc(d.ing.slice(0, 3).join(", "))}</button></li>`).join("");
    list.addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b) openMod(ids.get(b.dataset.d)); });
    const preview = d => { el("rbi").src = "img/food/" + d.kind + ".webp"; el("rbn").textContent = d.name; el("rbm").textContent = mealById(d.m).name; };
    preview(D[0]);
    const idn = d => d.ing.slice(0, 3).join(" · ");
    function layout() {
      rows.forEach((r, i) => {
        const h = r.w.clientHeight || 100, W = r.w.clientWidth * 150 / h, sc = 150 / h; r.W = W;
        r.svg.setAttribute("viewBox", `0 0 ${W.toFixed(0)} 150`); r.svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
        r.svg.style.width = "100%"; r.svg.style.left = "0"; r.svg.style.transform = "none";
        const up = i % 2 ? 1 : -1; let d = "M-300,78"; for (let x = -300, s = 0; x < W + 600; x += 360, s++) d += ` Q${x + 180},${78 + up * (s % 2 ? -1 : 1) * 62} ${x + 360},78`.replace(/Q(\S+),(\S+)/, (a, b, c) => `Q${b},${c}`);
        r.path.setAttribute("d", d); const pid = "rbp" + i; r.path.id = pid; r.tp.setAttribute("href", "#" + pid);
        const unit = r.ds.map(x => `<tspan class="rn" data-d="${x.id}" role="presentation">${esc(x.name)}</tspan><tspan class="ri" dx="14"> ${esc(idn(x))} </tspan><tspan class="rsep" dx="12">✦</tspan><tspan dx="22"> </tspan>`).join("");
        r.tp.innerHTML = unit; const probe = r.tp.getComputedTextLength() || 1500; r.u = probe;
        const reps = Math.ceil((W + 900) / probe) + 1; r.tp.innerHTML = unit.repeat(reps);
      });
    }
    layout(); document.fonts && document.fonts.ready.then(() => { layout(); ST && ST.refresh(); });
    rbox.addEventListener("click", e => { const t = e.target.closest(".rn"); if (t) openMod(ids.get(t.dataset.d)); });
    rbox.addEventListener("pointerover", e => { const t = e.target.closest(".rn"); if (t) preview(ids.get(t.dataset.d)); });
    let prog = 0, vis = false;
    const tick = t => {
      if (!vis) return;
      rows.forEach((r, i) => {
        const drift = reduce ? 0 : t * 22, p = ((drift + prog * r.u * 1.4) % r.u + r.u) % r.u;
        const off = r.dir > 0 ? -p : p - r.u; r.tp.setAttribute("startOffset", off.toFixed(1));
      });
    };
    g && g.ticker.add(time => tick(time));

    /* sideways pin: A ribbons → B slide → C book */
    const A = .30, B = .42; let st = null;
    const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
    const ease = x => x * x * (3 - 2 * x);
    function apply(p) {
      prog = p; const sl = ease(seg(p, A, B));
      track.style.transform = `translate3d(${(-sl * innerWidth).toFixed(1)}px,0,0)`;
      bar.style.width = (p * 100).toFixed(1) + "%";
      window.__force = seg(p, B, 1) * N;
    }
    window.sizeBook = function () {
      const vw = innerWidth, vh = innerHeight, m = mob(); let pw;
      if (m) { pw = Math.min(vw * .9, vh * .46); PH = Math.min(pw * 1.42, vh * .62); pw = Math.min(pw, PH / 1.3); } else { PH = Math.min(vh * .64, 560); pw = Math.min(vw * .4, PH * .88); }
      PW = pw; const s = bw.style; s.setProperty("--pw", pw + "px"); s.setProperty("--ph", PH + "px"); s.setProperty("--vw", (m ? pw : pw * 2) + "px"); view.style.overflow = m ? "hidden" : "visible"; bw.style.height = "";
      if (st) { bTop = st.start + (st.end - st.start) * B; bSpan = (st.end - st.start) * (1 - B); }
      bLast = -1;
    };
    window.measureReel = function () { dishes.style.height = ""; };
    window.reelLoop = function () {};
    window.bookLoop = function () {
      requestAnimationFrame(window.bookLoop); bTarget = window.__force != null ? window.__force : 0;
      bp += (bTarget - bp) * (RM ? 1 : .12); if (Math.abs(bTarget - bp) < .002) bp = bTarget; if (bp !== bLast) { bLast = bp; drawBook(); }
    };
    dishes.style.height = "";
    if (g && ST) {
      st = ST.create({
        trigger: flow4, start: "top top", end: () => "+=" + Math.round(innerHeight * (mob() ? 2.2 : 2.6) + innerWidth * .9 + innerHeight * N * .7), pin: true, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: s => apply(s.progress), onRefresh: s => { apply(s.progress); window.sizeBook(); vis = true; },
        onToggle: s => vis = s.isActive || true
      });
      new IntersectionObserver(e => vis = e[0].isIntersecting, { rootMargin: "200px" }).observe(flow4);
      addEventListener("resize", () => { layout(); });
      window.sizeBook(); apply(st.progress); ST.refresh();
      /* anchors into the pinned flow: #dishes and #menu are positions in the scroll, not in the page */
      document.addEventListener("click", e => {
        const a = e.target.closest('a[href="#dishes"],a[href="#menu"],a[href="#flow4"]'); if (!a) return;
        e.preventDefault(); e.stopImmediatePropagation(); const h = a.getAttribute("href");
        const y = h === "#menu" ? st.start + (st.end - st.start) * (B + .02) : st.start + 1;
        window.__lenis ? window.__lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
        history.replaceState(null, "", h);
      }, true);
    }
  })();

  /* ───────── peek rating in the dish popup ───────── */
  (function rating() {
    const mes = el("mes"); if (!mes || typeof openMod !== "function") return;
    const wrap = document.createElement("div"); wrap.className = "pk"; wrap.setAttribute("role", "group"); wrap.setAttribute("aria-label", "Rate this dish");
    wrap.innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="${n} of 5">★</button>`).join("") + '<span aria-live="polite"></span>';
    mes.parentNode.insertBefore(wrap, mes);
    const words = ["", "Not for me", "Fine", "Good", "Really good", "Love it"], lab = wrap.querySelector("span"), bs = [...wrap.querySelectorAll("button")];
    const paint = n => { bs.forEach((b, i) => b.classList.toggle("on", i < n)); lab.textContent = words[n] || ""; lab.classList.toggle("v", !!n); };
    const orig = openMod;
    window.openMod = function (d) { orig(d); S.rate = S.rate || {}; paint(S.rate[d.id] || 0); };
    wrap.addEventListener("pointerover", e => { const b = e.target.closest("button"); if (b) { bs.forEach((x, i) => x.classList.toggle("on", i < +b.dataset.n)); lab.textContent = words[b.dataset.n]; } });
    wrap.addEventListener("pointerleave", () => paint((S.rate || {})[mdish && mdish.id] || 0));
    wrap.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || !mdish) return; S.rate = S.rate || {}; S.rate[mdish.id] = +b.dataset.n; save(); paint(+b.dataset.n); if (g) g.fromTo(b, { scale: 1.5 }, { scale: 1, duration: .4, ease: "back.out(3)" }); });
  })();
})();
