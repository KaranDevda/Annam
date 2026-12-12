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

  /* ───────── five steps: one line, one screen ───────── */
  (function steps() {
    const box = el("path5"), svg = el("p5s"), base = el("p5b"), fill = el("p5f"), ol = el("stp5"), sec = el("steps"); if (!box) return;
    const li = [...ol.children], F = [.07, .285, .5, .715, .93]; let len = 1, prog = 0;
    function layout() {
      const w = box.clientWidth, h = box.clientHeight, vert = innerWidth <= 760; let d;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const xs = [.1, .3, .5, .7, .9]; let pts;
      if (vert) { const L = 34, R = 62; pts = [0, 1, 2, 3, 4].map(i => [i % 2 ? R : L, h * (.06 + i * .22)]); d = `M${L},0`; let px = L, py = 0; pts.forEach(([x, y]) => { d += ` C${px},${py + (y - py) / 2} ${x},${py + (y - py) / 2} ${x},${y}`; px = x; py = y; }); d += ` L${px},${h}`; }
      else { pts = xs.map((f, i) => [w * f, h * (i % 2 ? .74 : .26)]); d = `M0,${h / 2}`; let px = 0, py = h / 2; pts.forEach(([x, y]) => { const m = (x - px) / 2; d += ` C${px + m},${py} ${x - m},${y} ${x},${y}`; px = x; py = y; }); d += ` C${px + (w - px) / 2},${py} ${px + (w - px) / 2},${h / 2} ${w},${h / 2}`; }
      base.setAttribute("d", d); fill.setAttribute("d", d); len = fill.getTotalLength(); fill.style.strokeDasharray = len;
      const smp = []; for (let k = 0; k <= 600; k++) smp.push(fill.getPointAtLength(len * k / 600));
      li.forEach((n, i) => { const [x, y] = pts[i]; let bk = 0, bd = 1e9; smp.forEach((q, k) => { const dd = (q.x - x) ** 2 + (q.y - y) ** 2; if (dd < bd) { bd = dd; bk = k; } }); n.dataset.f = bk / 600; n.style.left = x + "px"; n.style.top = y + "px"; n.classList.toggle("up", !vert && i % 2 === 0); n.classList.toggle("dn", !vert && i % 2 === 1); });
      draw(prog);
    }
    function draw(p) { prog = p; fill.style.strokeDashoffset = len * (1 - p); li.forEach(n => n.classList.toggle("on", p >= +n.dataset.f - .01)); }
    layout(); addEventListener("resize", layout); document.fonts && document.fonts.ready.then(layout);
    if (g && ST && !reduce) {
      ST.create({ trigger: sec, start: "top top", end: () => "+=" + (innerWidth <= 760 ? innerHeight * 1.2 : innerHeight * 2.2), pin: innerWidth > 760, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: s => draw(Math.min(1, s.progress * 1.04)) });
    } else draw(1);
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

  /* ───────── gallery: sideways reel of photo cards ───────── */
  (function gallery() {
    const sec = el("gallery"), track = el("grt"); if (!sec || !track) return;
    const order = ["b", "l", "s", "d"], ds = D.slice().sort((a, b) => order.indexOf(a.m) - order.indexOf(b.m));
    track.innerHTML = ds.map((d, i) => { const m = mealById(d.m); return `<article class="gc" tabindex="0" role="button" aria-label="Open photo: ${esc(d.name)}" data-i="${i}"><span class="no">${String(i + 1).padStart(2, "0")}</span><img src="img/gallery/${d.kind}.webp" alt="${esc(d.name)}" loading="lazy" decoding="async"><h3>${esc(d.name)}</h3><p>${esc(d.d)}</p><small>${esc(m.name)} · ${fmt(m.start)}</small></article>`; }).join("");
    const lb = document.createElement("div"); lb.className = "gal-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo");
    lb.innerHTML = '<button type="button" aria-label="Close photo">✕</button><div><img alt=""><p></p></div>'; document.body.appendChild(lb);
    const close = () => { lb.classList.remove("on"); window.__lenis && window.__lenis.start(); };
    const open = c => { const im = c.querySelector("img"); lb.querySelector("img").src = im.src; lb.querySelector("img").alt = im.alt; lb.querySelector("p").textContent = im.alt; lb.classList.add("on"); window.__lenis && window.__lenis.stop(); lb.querySelector("button").focus(); };
    lb.onclick = e => { if (e.target === lb || e.target.tagName === "BUTTON") close(); };
    addEventListener("keydown", e => { if (e.key === "Escape" && lb.classList.contains("on")) close(); });
    track.addEventListener("click", e => { const c = e.target.closest(".gc"); if (c) open(c); });
    track.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("gc")) { e.preventDefault(); open(e.target); } });
    const bar = el("grp"), num = el("grn"), cards = [...track.children];
    const dist = () => Math.max(1, track.scrollWidth - innerWidth + 8);
    if (g && ST) ST.create({ trigger: sec, start: "top top", end: () => "+=" + Math.round(dist()), pin: true, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: s => { track.style.transform = `translate3d(${(-s.progress * dist()).toFixed(1)}px,0,0)`; bar.style.width = (s.progress * 100).toFixed(1) + "%"; num.textContent = String(Math.min(cards.length, Math.round(s.progress * (cards.length - 1)) + 1)).padStart(2, "0") + " / " + cards.length; } });
    document.fonts && document.fonts.ready.then(() => ST && ST.refresh());
  })();

  /* ───────── chapter 04: one ribbon, sideways ───────── */
  (function flow() {
    const flow4 = el("flow4"), track = el("rbt"), list = el("rbi"); if (!flow4 || !track) return;
    const svg = el("rbs"), pb = el("rbB"), pf = el("rbF"), bar = el("f4p"), dishes = el("dishes");
    window.measureReel = function () { dishes.style.height = ""; }; window.reelLoop = function () {}; dishes.style.height = "";
    const order = ["b", "l", "s", "d"], ds = D.slice().sort((a, b) => order.indexOf(a.m) - order.indexOf(b.m));
    list.innerHTML = ds.map(d => `<li data-d="${d.id}"><button type="button" class="rbd"><img src="img/food/${d.kind}.webp" alt="" width="300" height="300" loading="lazy" decoding="async"><b>${esc(d.name)}</b><small>${esc(mealById(d.m).name)}</small></button></li>`).join("") + `<li class="end"><a class="rb-end" href="#menu">Menu book ↓</a></li>`;
    const lis = [...list.children]; let dist = 0, len = 1, cx = [];
    function layout() {
      const m = mob(), stage = track.parentElement, H = stage.clientHeight, vw = innerWidth;
      const ps = Math.max(86, Math.min(m ? 120 : 170, (H - 90) * (m ? .5 : .46))); track.style.setProperty("--ps", ps + "px");
      const X = ps * (m ? 1.75 : 1.9), A = Math.max(20, (H - ps - 70) / 2), mid = H * .5 - 14, x0 = vw * (m ? .22 : .16);
      const pts = ds.map((d, i) => [x0 + i * X, mid + (i % 2 ? A : -A)]); const last = pts[pts.length - 1], endX = last[0] + X * 1.1;
      let dd = `M0,${mid} C${x0 * .5},${mid} ${x0 * .5},${pts[0][1]} ${pts[0][0]},${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], h = (c - a) / 2; dd += ` C${a + h},${b} ${c - h},${e} ${c},${e}`; }
      dd += ` C${last[0] + X * .5},${last[1]} ${endX - X * .4},${mid} ${endX},${mid}`;
      const W = endX + vw * .18; track.style.width = W + "px"; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H);
      pb.setAttribute("d", dd); pf.setAttribute("d", dd); len = pf.getTotalLength(); pf.style.strokeDasharray = len;
      cx = pts.map(p => p[0]); cx.push(endX);
      lis.forEach((li, i) => { const p = i < pts.length ? pts[i] : [endX, mid]; li.style.left = p[0] + "px"; li.style.top = p[1] + "px"; });
      dist = Math.max(1, W - vw); return dist;
    }
    layout();
    function apply(p) {
      const x = -p * dist; track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      pf.style.strokeDashoffset = len * (1 - Math.min(1, (p * dist + innerWidth * .5) / (dist + innerWidth * .5 - innerWidth * .18)));
      bar.style.width = (p * 100).toFixed(1) + "%";
      const c = p * dist + innerWidth * .5; lis.forEach((li, i) => li.classList.toggle("on", Math.abs(cx[i] - c) < 110 && i < ds.length));
    }
    list.addEventListener("click", e => { const li = e.target.closest("li[data-d]"); if (li && e.target.closest("button")) openMod(D.find(d => d.id === li.dataset.d)); });
    if (g && ST) {
      const st = ST.create({ trigger: flow4, start: "top top", end: () => "+=" + Math.round(layout()), pin: true, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: s => apply(s.progress), onRefresh: s => apply(s.progress) });
      ST.addEventListener("refresh", () => { try { sizeBook(); } catch (_) {} });
      document.fonts && document.fonts.ready.then(() => ST.refresh()); addEventListener("load", () => ST.refresh());
      apply(st.progress);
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
