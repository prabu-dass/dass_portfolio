/* Prabu Dass portfolio. Plain JavaScript, no libraries.
   Header, menu, 3D head, car display looks, tabs, viewer, copy button. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Header: hides on the way down, returns on the way up ---------- */
  const bar = $(".bar");
  const nav = $(".nav");
  const menuBtn = $(".menu-btn");
  if (bar) {
    let last = scrollY, waiting = false;
    addEventListener("scroll", () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        const y = scrollY;
        if (y > last + 6 && y > 300 && !document.body.classList.contains("menu-open")) bar.classList.add("is-away");
        else if (y < last - 6 || y < 300) bar.classList.remove("is-away");
        last = y;
        waiting = false;
      });
    }, { passive: true });
    bar.addEventListener("focusin", () => bar.classList.remove("is-away"));
  }
  if (nav && menuBtn) {
    const set = (open) => {
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Menu");
    };
    menuBtn.addEventListener("click", () => set(!nav.classList.contains("is-open")));
    $(".scrim")?.addEventListener("click", () => set(false));
    $$("a", nav).forEach((a) => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { set(false); menuBtn.focus(); } });
    matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) set(false); });
  }

  /* ---------- Faster first paint ----------
     site.css skips the sections below the fold. Once the page is up they are laid out one by one
     in quiet moments, so the scrollbar and the #links are exact. */
  const late = $$("main > :nth-child(n + 3), .hire, .foot");
  const layOut = (el) => { el.style.contentVisibility = "visible"; };
  addEventListener("load", () => setTimeout(() => document.documentElement.classList.add("is-up"), 400));
  if (location.hash) late.forEach(layOut);
  else addEventListener("load", () => {
    const later = window.requestIdleCallback || ((f) => setTimeout(f, 40));
    const next = () => { const el = late.shift(); if (el) { layOut(el); later(next, { timeout: 400 }); } };
    later(next);
  });
  document.addEventListener("click", (e) => { if (e.target.closest?.('a[href*="#"]')) late.forEach(layOut); }, true);

  /* ---------- 3D head ----------
     Each part of the face is its own layer with a depth set in CSS, so turning the whole
     head is one transform per frame. The loop runs only while the head is turning. */
  const headBox = $("[data-head]");
  if (headBox) {
    const rig = $(".head-rig", headBox);
    const pupils = $$(".pupil", headBox);
    const now = { x: 0, y: 0 }, to = { x: 0, y: 0 };
    let raf = 0, t0 = 0, seen = true, lastInput = 0;
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    const draw = (t) => {
      const dt = Math.min(0.05, (t - t0) / 1000 || 0.016);
      t0 = t;
      const k = 1 - Math.exp(-dt * 7);
      now.x += (to.x - now.x) * k;
      now.y += (to.y - now.y) * k;
      rig.style.transform = `rotateY(${(now.x * 16).toFixed(2)}deg) rotateX(${(-now.y * 10).toFixed(2)}deg) rotateZ(${(now.x * 2).toFixed(2)}deg)`;
      for (const p of pupils) p.style.transform = `translate(${(now.x * 17).toFixed(1)}%, ${(now.y * 13).toFixed(1)}%)`;
      raf = seen && Math.abs(to.x - now.x) + Math.abs(to.y - now.y) > 0.002 ? requestAnimationFrame(draw) : 0;
    };
    const look = (x, y) => {
      to.x = clamp(x);
      to.y = clamp(y);
      if (!raf && seen) { t0 = performance.now(); raf = requestAnimationFrame(draw); }
    };
    const lookAt = (cx, cy) => {
      const r = headBox.getBoundingClientRect();
      look((cx - r.left - r.width / 2) / (innerWidth * 0.45), (cy - r.top - r.height * 0.45) / (innerHeight * 0.5));
    };
    const lookAtEl = (el) => { const r = el.getBoundingClientRect(); lookAt(r.left + r.width / 2, r.top + r.height * 0.35); };
    addEventListener("pointermove", (e) => { lastInput = Date.now(); if (seen) lookAt(e.clientX, e.clientY); }, { passive: true });
    addEventListener("touchmove", (e) => { lastInput = Date.now(); const t = e.touches[0]; if (t && seen) lookAt(t.clientX, t.clientY); }, { passive: true });
    const things = $$(".thing");
    things.forEach((el) => el.addEventListener("focus", () => { lastInput = Date.now(); lookAtEl(el); }));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(headBox);
    if (!calm) {
      // When nobody is moving, a cursor visits each project on the desk. The head looks along,
      // the project lifts, and after the last one the eyes come back to the visitor.
      const tour = $(".tour"), tag = $("span", tour), hero = $(".hero");
      const near = (el) => things.forEach((t) => t.classList.toggle("is-near", t === el));
      const rest = () => { tour.classList.remove("is-on"); near(null); };
      ["pointermove", "touchstart"].forEach((n) => addEventListener(n, rest, { passive: true }));
      let i = 0;
      setInterval(() => {
        if (!seen || document.hidden || Date.now() - lastInput < 3500) return;
        const stop = things[i++ % (things.length + 1)];
        if (!stop) { rest(); look(0, 0); return; }
        const r = $(".thing-obj", stop).getBoundingClientRect(), h = hero.getBoundingClientRect();
        tag.textContent = $("b", stop).textContent;
        const x = Math.min(r.left - h.left + r.width * 0.56, h.width - tour.offsetWidth - 8);
        const y = r.top - h.top + r.height * 0.6;
        if (!tour.classList.contains("is-on")) {
          // it was hidden: start just beside the project, not from the corner of the page
          tour.style.transition = "none";
          tour.style.transform = `translate(${Math.round(x + 70)}px, ${Math.round(y - 50)}px)`;
          tour.getBoundingClientRect();
          tour.style.transition = "";
        }
        tour.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        tour.classList.add("is-on");
        near(stop);
        lookAtEl(stop);
      }, 2400);
    }
  }

  /* ---------- Gentle tilt on the Log2Base2 screens (mouse only) ---------- */
  if (mouse && !calm) $$("[data-tilt]").forEach((el) => {
    const inner = $(".show-in", el);
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      inner.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(1)}deg`);
      inner.style.setProperty("--rx", `${((0.5 - (e.clientY - r.top) / r.height) * 8).toFixed(1)}deg`);
    });
    el.addEventListener("pointerleave", () => { inner.style.setProperty("--ry", "0deg"); inner.style.setProperty("--rx", "0deg"); });
  });

  /* ---------- Car display: swap the look, the light in the cabin and the screen ---------- */
  const CAR = "assets/img/cases/car/";
  const wideSet = [480, 960, 1920], normalSet = [640, 1280];
  const setScreen = (img, name, alt) => {
    const set = name.startsWith("glass") ? wideSet : normalSet;
    img.srcset = set.map((w) => `${CAR}${name}-${w}.webp ${w}w`).join(", ");
    img.src = `${CAR}${name}-${set[1]}.webp`;
    img.width = set[set.length - 1];
    img.height = 720;
    if (alt) img.alt = alt;
  };
  $$("[data-cockpit]").forEach((box) => {
    const drive = $("[data-drive]", box), cabin = $("[data-cabin]", box), small = $("source", cabin.parentElement), screen = $("[data-screen]", box), disp = $(".disp", box);
    const lookBtns = $$("button[data-look]", box), screenBtns = $$("button[data-part]", box), note = $("[data-note]", box);
    const state = { look: box.dataset.look, part: "home" };
    const LOOK = { dusk: "sand", day: "blue", night: "glass" };
    const apply = () => {
      const b = lookBtns.find((x) => x.dataset.look === state.look);
      const glass = state.look === "night";
      box.dataset.look = state.look;
      lookBtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (glass) state.part = screenBtns.length && !["dark", "light"].includes(state.part) ? "dark" : state.part;
      else if (["dark", "light"].includes(state.part)) state.part = "home";
      screenBtns.forEach((x) => {
        x.hidden = (x.dataset.for || "all") !== (glass ? "glass" : "all");
        x.setAttribute("aria-pressed", String(x.dataset.part === state.part));
      });
      const name = screenBtns.length ? `${LOOK[state.look]}-${state.part}` : b.dataset.home;
      const label = screenBtns.find((x) => x.dataset.part === state.part)?.textContent.trim() || "Home";
      disp.classList.toggle("is-wide", glass);
      setScreen(screen, name, `${label} screen in the ${b.textContent.trim()} look, on the car's centre display`);
      cabin.srcset = `${CAR}cabin-${state.look}-1200.webp 1200w, ${CAR}cabin-${state.look}-2000.webp 2000w`;
      cabin.src = `${CAR}cabin-${state.look}-2000.webp`;
      if (drive) drive.src = `assets/img/motion/drive-${state.look}.svg`;
      if (small) small.srcset = `${CAR}cabin-${state.look}-tall-900.webp`;
      if (note) { note.dataset.image = `${CAR}${name}-${glass ? 1920 : 1280}.webp`; note.dataset.title = `${b.textContent.trim()}: ${label}`; }
    };
    lookBtns.forEach((b) => b.addEventListener("click", () => { state.look = b.dataset.look; apply(); }));
    screenBtns.forEach((b) => b.addEventListener("click", () => { state.part = b.dataset.part; apply(); }));
  });

  /* ---------- Viewer for videos and large images ---------- */
  const viewer = $(".viewer");
  if (viewer) {
    const stage = $(".viewer-stage", viewer), title = $("p", viewer), closeBtn = $("button", viewer);
    let from = null;
    const empty = () => {
      $$("video", stage).forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); });
      stage.replaceChildren();
      stage.className = "viewer-stage";
    };
    const light = matchMedia("(max-width: 800px)").matches || navigator.connection?.saveData;
    const show = (btn) => {
      from = btn;
      empty();
      const d = btn.dataset;
      title.textContent = d.title || "";
      let el;
      if (d.image) {
        el = new Image();
        el.src = d.image;
        el.alt = d.title || "";
        if (d.long !== undefined) stage.classList.add("is-long");
      } else if (d.youtube) {
        el = document.createElement("iframe");
        el.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(d.youtube)}?autoplay=1&rel=0`;
        el.title = d.title || "Video";
        el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        el.allowFullscreen = true;
      } else {
        el = document.createElement("video");
        el.controls = true;
        el.playsInline = true;
        el.preload = "metadata";
        if (d.poster) el.poster = d.poster;
        el.src = (light && d.small) || d.video;
        if (d.portrait !== undefined) stage.classList.add("is-tall");
      }
      stage.append(el);
      viewer.showModal();
      document.body.style.overflow = "hidden";
      el.play?.().catch(() => { /* sound may be blocked until the visitor presses play */ });
    };
    const done = () => {
      if (!from) return;
      empty();
      document.body.style.overflow = "";
      const b = from;
      from = null;
      b.focus({ preventScroll: true });
    };
    const close = () => { if (viewer.open) viewer.close(); done(); };
    closeBtn.addEventListener("click", close);
    // Escape: clean up at once, because the browser's own close event can arrive late
    viewer.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && viewer.open) { e.preventDefault(); close(); } });
    viewer.addEventListener("close", () => { if (!viewer.open) done(); });
    viewer.addEventListener("click", (e) => { if (e.target === viewer) close(); });
    $$("[data-video], [data-youtube], [data-image]").forEach((b) => b.addEventListener("click", () => show(b)));
  }

  /* ---------- Quiet background film on the video page (large screens, good connections) ---------- */
  const ambient = $("video[data-ambient]");
  if (ambient && !calm && !navigator.connection?.saveData && matchMedia("(min-width: 860px)").matches) {
    addEventListener("load", () => setTimeout(() => { ambient.src = ambient.dataset.src; ambient.play().catch(() => {}); }, 600));
  }

  /* ---------- Logo animations: short silent films that run only while they are on the screen ---------- */
  const loops = $$("video[data-loop]");
  if (loops.length && !calm && !navigator.connection?.saveData) {
    const io = new IntersectionObserver((list) => list.forEach(({ target: v, isIntersecting }) => {
      if (!isIntersecting) { v.pause(); return; }
      if (!v.src) v.src = v.dataset.loop;
      v.play().catch(() => { /* the still picture stays */ });
    }), { rootMargin: "100px" });
    loops.forEach((v) => io.observe(v));
  }

  /* ---------- Copy the email address ---------- */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = b.dataset.copy; }
    setTimeout(() => { b.textContent = label; }, 2200);
  }));

  /* ---------- Open a folded project when a link points at it ---------- */
  const openFromHash = () => {
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.tagName === "DETAILS" && !el.open) { el.open = true; el.scrollIntoView(); }
  };
  addEventListener("hashchange", openFromHash);
  openFromHash();

  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
