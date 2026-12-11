/* Annam · DIURNE-style cinematic layer.
   Loaded AFTER the main script, so it shares its globals (HERO, cur, rot, goTo, show, mealOf, tally, fmt, openMod …).
   It never changes the app state or logic: it only renders the hero in WebGL (table, sundial, sky, lift),
   adds a split-flap board fed by the real tally(), and adds Lenis + GSAP scroll polish.
   If WebGL is missing, the original 2D rotating table stays in place. */
(() => {
  "use strict";
  const hero = $("#top"), stage = $("#stage");
  const D2R = Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t;

  /* ───────────────────────── split-flap board ───────────────────────── */
  const W = 18, CH = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:·–&/'";
  const flap = $("#flap"), rows = [...flap.querySelectorAll(".r")];
  rows.forEach(r => { r.innerHTML = '<i class="fc"> </i>'.repeat(W); });
  const tiles = rows.map(r => [...r.children]);
  function flapSet(ri, str) {
    str = String(str).toUpperCase().slice(0, W).padEnd(W, " ");
    tiles[ri].forEach((t, i) => {
      const c = str[i];
      if (t._c === c) return;
      t._c = c;
      const steps = RM ? 0 : 3 + ((i * 7) % 4);
      let n = 0;
      const run = () => {
        t.textContent = n < steps ? CH[(Math.random() * CH.length) | 0] : c;
        t.classList.remove("f"); void t.offsetWidth; t.classList.add("f");
        if (n++ < steps) setTimeout(run, 55);
      };
      setTimeout(run, RM ? 0 : i * 22 + ri * 140);
    });
  }
  function updateFlap() {
    const m = mealOf(HERO[cur]), t = tally(m);
    flapSet(0, m.name);
    flapSet(1, fmt(m.start) + " – " + fmt(m.end));
    flapSet(2, t.eat + " EAT · " + t.skip + " SKIP");
    flap.setAttribute("aria-label", m.name + ", " + fmt(m.start) + " to " + fmt(m.end) + ". " + t.eat + " eating, " + t.skip + " skipping.");
  }
  flap.setAttribute("role", "img");
  updateFlap(); setInterval(updateFlap, 300);

  /* ───────────────────────── WebGL hero ───────────────────────── */
  const THREE_ = window.THREE;
  let gl = null;
  try {
    const probe = document.createElement("canvas");
    if (THREE_ && (probe.getContext("webgl2") || probe.getContext("webgl"))) gl = true;
  } catch (e) { gl = null; }

  const SKY = {
    b: { az: -62, el: 30, top: "#37497f", bot: "#f2a26a", sun: "#ffc79a", si: 1.5, hs: "#ffd6b8", hg: "#6b5448", hi: .55, night: 0 },
    l: { az: 14, el: 48, top: "#2a68ad", bot: "#aad3ee", sun: "#fff3d8", si: 1.1, hs: "#c4dcf5", hg: "#8a7a5e", hi: .5, night: 0 },
    s: { az: 58, el: 27, top: "#4f3a6d", bot: "#f3a257", sun: "#ffb56a", si: 1.55, hs: "#ffd29c", hg: "#6a5240", hi: .5, night: 0 },
    d: { az: -38, el: 36, top: "#0d1027", bot: "#3b3562", sun: "#a9b8ff", si: .85, hs: "#7384c8", hg: "#2c2c46", hi: .5, night: 1 }
  };
  const skyOf = () => SKY[mealOf(HERO[cur]).id];

  /* The sun / moon disc and sky live in CSS so they also work as a fallback colour. */
  const sunEl = $("#sun");
  const col = h => new THREE_.Color(h);

  if (gl) initGL();
  function initGL() {
    let R3;
    try { R3 = new THREE_.WebGLRenderer({ antialias: !mob(), alpha: true, powerPreference: "high-performance" }); }
    catch (e) { return; }
    const cv = R3.domElement;
    cv.className = "gl"; cv.setAttribute("aria-hidden", "true");
    stage.appendChild(cv);
    hero.classList.add("gl");
    R3.outputEncoding = THREE_.sRGBEncoding;
    R3.shadowMap.enabled = true; R3.shadowMap.type = THREE_.PCFSoftShadowMap;
    R3.setClearColor(0x000000, 0);
    let dprMax = Math.min(devicePixelRatio || 1, mob() ? 1.5 : 2);
    const scene = new THREE_.Scene();
    const cam = new THREE_.PerspectiveCamera(32, 1, .5, 120);
    const aniso = R3.capabilities.getMaxAnisotropy();

    /* lights */
    const sun = new THREE_.DirectionalLight(0xffffff, 1.6);
    sun.castShadow = true;
    const sm = mob() || (navigator.hardwareConcurrency || 8) <= 4 ? 1024 : 2048;
    sun.shadow.mapSize.set(sm, sm);
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 2, far: 50 });
    sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 4;
    scene.add(sun, sun.target);
    const hemi = new THREE_.HemisphereLight(0xffffff, 0x886644, .7); scene.add(hemi);

    /* travertine */
    function travertine() {
      const c = document.createElement("canvas"); c.width = c.height = 1024;
      const g = c.getContext("2d"); g.fillStyle = "#e7dac0"; g.fillRect(0, 0, 1024, 1024);
      let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 380; i++) {
        const y = r() * 1024, h = .6 + r() * 7;
        g.fillStyle = `rgba(${150 + r() * 50 | 0},${118 + r() * 40 | 0},${78 + r() * 34 | 0},${.04 + r() * .13})`;
        g.fillRect(0, y, 1024, h);
      }
      for (let i = 0; i < 90; i++) {
        const y = r() * 1024; g.fillStyle = `rgba(255,248,230,${.08 + r() * .16})`; g.fillRect(0, y, 1024, .8 + r() * 2);
      }
      for (let i = 0; i < 620; i++) {
        const x = r() * 1024, y = r() * 1024, w = 2 + r() * 10, h = .8 + r() * 2.2;
        g.fillStyle = `rgba(112,84,52,${.18 + r() * .3})`; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 6.3); g.fill();
      }
      const t = new THREE_.CanvasTexture(c); t.encoding = THREE_.sRGBEncoding; t.anisotropy = aniso; return t;
    }
    const tTex = travertine();
    const TR = 3.55;
    const tableMat = new THREE_.MeshStandardMaterial({ map: tTex, roughness: .88, metalness: 0 });
    const sideMat = new THREE_.MeshStandardMaterial({ color: 0xcdbd9c, roughness: .9 });
    const table = new THREE_.Mesh(new THREE_.CylinderGeometry(TR, TR - .08, .42, 96), [sideMat, tableMat, sideMat]);
    table.position.y = -.21; table.receiveShadow = true; table.castShadow = true; scene.add(table);

    const brass = new THREE_.MeshPhongMaterial({ color: 0xc79a45, specular: 0xfff0c0, shininess: 90 });
    const brassDark = new THREE_.MeshPhongMaterial({ color: 0x8c6a2c, specular: 0xd8b878, shininess: 40 });
    const inlay = new THREE_.Mesh(new THREE_.TorusGeometry(TR - .22, .018, 8, 160), brass);
    inlay.rotation.x = Math.PI / 2; inlay.position.y = .004; scene.add(inlay);

    /* floor shadow so the table sits in the scene */
    const gc = document.createElement("canvas"); gc.width = gc.height = 256;
    const gg = gc.getContext("2d"), gr = gg.createRadialGradient(128, 128, 20, 128, 128, 128);
    gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(.55, "rgba(0,0,0,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    gg.fillStyle = gr; gg.fillRect(0, 0, 256, 256);
    const floor = new THREE_.Mesh(new THREE_.PlaneGeometry(15, 15), new THREE_.MeshBasicMaterial({ map: new THREE_.CanvasTexture(gc), transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -3.2; scene.add(floor);

    /* sundial (fixed, does not turn with the ring) */
    const dial = new THREE_.Group(); scene.add(dial);
    const DR = 1.12;
    const dplate = new THREE_.Mesh(new THREE_.CylinderGeometry(DR, DR + .04, .07, 64), new THREE_.MeshStandardMaterial({ color: 0xd3c3a2, roughness: .8 }));
    dplate.position.y = .035; dplate.receiveShadow = true; dplate.castShadow = true; dial.add(dplate);
    const dring = new THREE_.Mesh(new THREE_.TorusGeometry(DR - .06, .02, 8, 96), brass); dring.rotation.x = Math.PI / 2; dring.position.y = .075; dial.add(dring);
    const dring2 = new THREE_.Mesh(new THREE_.TorusGeometry(DR * .6, .01, 8, 80), brassDark); dring2.rotation.x = Math.PI / 2; dring2.position.y = .074; dial.add(dring2);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, big = i % 6 === 0;
      const tk = new THREE_.Mesh(new THREE_.BoxGeometry(.018, .012, big ? .16 : .08), brass);
      tk.position.set(Math.sin(a) * (DR - .2), .08, Math.cos(a) * (DR - .2)); tk.rotation.y = a; dial.add(tk);
    }
    const shape = new THREE_.Shape(); shape.moveTo(-.5, 0); shape.lineTo(.5, 0); shape.lineTo(-.5, .95); shape.lineTo(-.5, 0);
    const bg = new THREE_.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: false }); bg.translate(0, 0, -.025);
    const blade = new THREE_.Mesh(bg, brass); blade.rotation.y = Math.PI / 2; blade.position.y = .07; blade.castShadow = true; dial.add(blade);
    const tip = new THREE_.Mesh(new THREE_.SphereGeometry(.05, 16, 12), brass); tip.position.set(-.0, 1.02, 0); tip.position.z = .5; tip.castShadow = true; dial.add(tip);
    const hub = new THREE_.Mesh(new THREE_.CylinderGeometry(.09, .11, .06, 24), brass); hub.position.y = .1; hub.castShadow = true; dial.add(hub);
    /* four meal markers where each meal's shadow lands */
    const mark = {};
    Object.keys(SKY).forEach(k => {
      const a = SKY[k].az * D2R, mk = new THREE_.Mesh(new THREE_.SphereGeometry(.045, 12, 8), brass);
      mk.position.set(-Math.sin(a) * (DR - .38), .1, Math.cos(a) * (DR - .38)); mk.scale.y = .4; dial.add(mk); mark[k] = mk;
    });

    /* active-slot ring */
    const RR = 2.3, PR = .64;
    const slot = new THREE_.Mesh(new THREE_.TorusGeometry(PR + .16, .014, 8, 80), brass);
    slot.rotation.x = Math.PI / 2; slot.position.set(0, .005, RR); scene.add(slot);

    /* dishes: ceramic rim + the same procedural dish art the 2D site uses, as a texture */
    function artTexture(kind, onload) {
      const img = new Image();
      img.onload = () => { const t = new THREE_.Texture(img); t.encoding = THREE_.sRGBEncoding; t.anisotropy = aniso; t.needsUpdate = true; onload(t); };
      img.src = "img/food/" + kind + ".webp";
    }
    const rimGeo = new THREE_.CylinderGeometry(PR, PR * .9, .09, 48);
    const rimMat = new THREE_.MeshStandardMaterial({ color: 0xf4ecdc, roughness: .45 });
    const faceGeo = new THREE_.CircleGeometry(PR / .92, 64); faceGeo.rotateX(-Math.PI / 2);
    const NH_ = HERO.length, dishes = HERO.map((d, i) => {
      const g = new THREE_.Group();
      const rim = new THREE_.Mesh(rimGeo, rimMat); rim.position.y = .045; rim.castShadow = true; rim.receiveShadow = true; rim.userData.i = i; g.add(rim);
      const fm = new THREE_.MeshStandardMaterial({ color: 0xf2e8d4, roughness: .6, transparent: true });
      const face = new THREE_.Mesh(faceGeo, fm); face.position.y = .092; face.userData.i = i; g.add(face);
      artTexture(d.kind, t => { fm.map = t; fm.color.set(0xffffff); fm.needsUpdate = true; });
      scene.add(g); return g;
    });
    const pickables = dishes.flatMap(g => g.children);

    /* sky state (lerped) */
    const S0 = skyOf();
    const E = { az: S0.az, el: S0.el, top: col(S0.top), bot: col(S0.bot), sun: col(S0.sun), si: S0.si, hs: col(S0.hs), hg: col(S0.hg), hi: S0.hi, night: S0.night };
    const tmpC = new THREE_.Color();
    const hx = c => "#" + c.getHexString();
    let lastSky = "";

    function applySky() {
      const dir = new THREE_.Vector3(Math.sin(E.az * D2R) * Math.cos(E.el * D2R), Math.sin(E.el * D2R), -Math.cos(E.az * D2R) * Math.cos(E.el * D2R));
      sun.position.copy(dir.multiplyScalar(20)); sun.color.copy(E.sun); sun.intensity = E.si;
      hemi.color.copy(E.hs); hemi.groundColor.copy(E.hg); hemi.intensity = E.hi;
      const key = [hx(E.top), hx(E.bot), E.az.toFixed(1), E.el.toFixed(1), E.night.toFixed(2)].join();
      if (key === lastSky) return; lastSky = key;
      hero.style.setProperty("--s1", hx(E.top)); hero.style.setProperty("--s2", hx(E.bot));
      sunEl.style.setProperty("--sx", (50 + E.az * .62).toFixed(2) + "%");
      sunEl.style.setProperty("--sy", (84 - E.el * 1.05).toFixed(2) + "%");
      sunEl.style.setProperty("--sc", hx(E.sun)); sunEl.style.setProperty("--night", E.night.toFixed(2));
    }

    /* sizing / camera */
    let CW = 1, CH_ = 1, baseDist = 16, elev = 36, scrollP = 0, mobMode = false;
    function resize() {
      CW = hero.clientWidth; CH_ = hero.clientHeight; mobMode = CW <= 900;
      R3.setPixelRatio(dprMax); R3.setSize(CW, CH_, false);
      const asp = CW / CH_; cam.fov = mobMode ? 36 : 32; cam.aspect = asp;
      const th = Math.tan(cam.fov * D2R / 2);
      const ext = TR * 2 + .5;
      if (mobMode) {
        const small = CH_ < 700;
        baseDist = Math.max(ext / (.96 * 2 * th * asp), small ? 17 : 14);
        cam.setViewOffset(CW, CH_, 0, -CH_ * (small ? .3 : .25), CW, CH_);
      } else {
        const cx = CW < 1000 ? .76 : .715;
        baseDist = Math.max(ext / (.54 * 2 * th * asp), (ext * .72) / (.8 * 2 * th));
        cam.setViewOffset(CW, CH_, -CW * (cx - .5), CH_ * .0, CW, CH_);
      }
      cam.updateProjectionMatrix();
    }

    /* interaction: drag to turn, tap to pick/lift */
    const ray = new THREE_.Raycaster(), ndc = new THREE_.Vector2();
    let drag = null, vis = rot, lifted = 0;
    const intro = { v: RM ? 1 : 0 };
    function pick(e) {
      const r = cv.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      const h = ray.intersectObjects(pickables, false)[0]; return h ? h.object.userData.i : -1;
    }
    cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, r0: rot, moved: false, id: e.pointerId }; });
    addEventListener("pointermove", e => {
      if (!drag) { if (e.target === cv) cv.style.cursor = pick(e) >= 0 ? "pointer" : "grab"; return; }
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.hypot(dx, e.clientY - drag.y) < 8) return;
      if (!drag.moved) { drag.moved = true; cv.style.cursor = "grabbing"; try { cv.setPointerCapture(drag.id); } catch (_) { } }
      rot = drag.r0 - dx * (mobMode ? .3 : .22);
      const c = ((Math.round(rot / 45) % NH_) + NH_) % NH_;
      if (c !== cur) { cur = c; show(); }
    });
    addEventListener("pointerup", e => {
      if (!drag) return; const d = drag; drag = null; cv.style.cursor = "grab";
      if (d.moved) { rot = Math.round(rot / 45) * 45; cur = ((Math.round(rot / 45) % NH_) + NH_) % NH_; show(); auto(); return; }
      if (e.target !== cv) return;
      const i = pick(e); if (i < 0) return;
      if (i === cur) openMod(HERO[i]); else goTo(i);
    });
    addEventListener("pointercancel", () => { drag = null; });

    /* render loop */
    let visible = true, last = performance.now(), slow = 0, frames = 0;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { last = performance.now(); loop(); } }, { threshold: 0 }).observe(hero);
    const ease = x => 1 - Math.pow(1 - x, 3);
    let running = false;
    function loop() {
      if (running) return; running = true;
      const tick = now => {
        if (!visible || document.hidden) { running = false; if (document.hidden) { addEventListener("visibilitychange", () => { if (!document.hidden && visible) loop(); }, { once: true }); } return; }
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        /* adaptive quality */
        frames++; if (dt > .034) slow++; else if (slow > 0 && frames % 30 === 0) slow--;
        if (slow > 40 && dprMax > 1) { dprMax = 1; slow = 0; resize(); }
        /* sky follow */
        const T = skyOf(), k = RM ? 1 : 1 - Math.exp(-dt * 2.4);
        E.az = lerp(E.az, T.az, k); E.el = lerp(E.el, T.el, k);
        E.top.lerp(tmpC.set(T.top), k); E.bot.lerp(tmpC.set(T.bot), k); E.sun.lerp(tmpC.set(T.sun), k);
        E.hs.lerp(tmpC.set(T.hs), k); E.hg.lerp(tmpC.set(T.hg), k);
        E.si = lerp(E.si, T.si, k); E.hi = lerp(E.hi, T.hi, k); E.night = lerp(E.night, T.night, k);
        applySky();
        /* ring */
        const rk = RM ? 1 : 1 - Math.exp(-dt * (drag && drag.moved ? 24 : 5.5));
        vis = lerp(vis, rot, rk);
        const open = $("#mod").classList.contains("on");
        lifted = lerp(lifted, open ? 1 : 0, RM ? 1 : 1 - Math.exp(-dt * 5));
        const iv = intro.v;
        dishes.forEach((g, i) => {
          let dd = ((i * 45 - vis) % 360 + 540) % 360 - 180;        /* signed degrees from the front slot */
          const th = dd * D2R, a = Math.max(0, 1 - Math.abs(dd) / 40);
          const L = i === cur ? lifted : 0;
          const drop = (1 - ease(Math.min(1, Math.max(0, iv * 1.7 - i * .11)))) * 4;
          g.position.set(Math.sin(th) * RR, a * .1 + drop + L * 1.5, Math.cos(th) * RR + L * 1.1);
          const sc = 1 + a * .16 + L * .55; g.scale.setScalar(sc);
          g.rotation.x = L * .85;
        });
        /* camera: scroll leans the view from table to top-down clock */
        const e = (elev + scrollP * 38) * D2R, dist = baseDist * (1 - scrollP * .18);
        cam.position.set(0, Math.sin(e) * dist, Math.cos(e) * dist + .2); cam.lookAt(0, .1, .2);
        cv.style.transform = scrollP ? `translateY(${(-scrollP * 9).toFixed(2)}vh)` : "";
        R3.render(scene, cam);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    resize(); applySky();
    let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(resize, 120); });
    loop();
    window.__diurne = { gl: true, screenOf: i => { const v = dishes[i].position.clone().project(cam), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, intro, get lifted() { return lifted; }, setScroll: v => { scrollP = v; } };

    /* GSAP intro + scroll lean */
    if (window.gsap && !RM) {
      gsap.to(intro, { v: 1, duration: 2.4, ease: "none", delay: .15 });
      gsap.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: 1.2, delay: .05 });
    } else intro.v = 1;
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.create({ trigger: hero, start: "top top", end: "bottom top", scrub: true, onUpdate: s => { scrollP = s.progress; } });
    } else addEventListener("scroll", () => { scrollP = Math.min(1, scrollY / innerHeight); }, { passive: true });
  }

  /* ───────────────────────── GSAP polish + Lenis ───────────────────────── */
  if (window.gsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    if (!RM) {
      gsap.from(".hero .txt > *", { y: 34, opacity: 0, duration: 1.1, ease: "power3.out", stagger: .09, delay: .25, clearProps: "transform,opacity" });
      gsap.from(".nav", { y: -40, opacity: 0, duration: 1, ease: "power3.out", delay: .1, clearProps: "transform,opacity" });
      if (window.ScrollTrigger) {
        $$(".h, .kit h2, .reel .hd h2, .bt .h").forEach(el => gsap.from(el, { y: 46, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, clearProps: "transform,opacity" }));
        const ki = $("#kimg"); if (ki) { gsap.set(ki, { scale: 1.18 }); gsap.fromTo(ki, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: ".kit .hd", start: "top bottom", end: "bottom top", scrub: true } }); }
        $$(".cb,.row,.kc").forEach(el => gsap.from(el, { y: 30, opacity: 0, duration: .9, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 94%", once: true }, clearProps: "transform,opacity" }));
      }
    }
  }
  if (window.Lenis && !RM && !matchMedia("(pointer:coarse)").matches) {
    const lenis = new Lenis({ lerp: .09, wheelMultiplier: .95, smoothWheel: true });
    window.__lenis = lenis;
    if (window.gsap && window.ScrollTrigger) { lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const f = t => { lenis.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute("href") === "#") return;
      const t = document.querySelector(a.getAttribute("href")); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 }); history.replaceState(null, "", a.getAttribute("href"));
    });
    const lock = () => { const on = $("#mod").classList.contains("on") || $("#dw").classList.contains("on"); on ? lenis.stop() : lenis.start(); };
    new MutationObserver(lock).observe($("#mod"), { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(lock).observe($("#dw"), { attributes: true, attributeFilter: ["class"] });
  }
})();
