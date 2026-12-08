/* ==================================================
   DHABALESWARA MANDIRA: site interactions
   One entry point. Every observer/listener is registered once; continuous
   work (cursor glow, counters) runs on requestAnimationFrame only while needed.
================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  // live value: the OS setting or the "Reduce motion" switch in the Help centre
  let reduceMotion = motionQuery.matches || root.getAttribute("data-motion") === "reduce";
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  // English text behind an element even while the page is shown in Odia (i18n.js),
  // so lookups by ritual / festival name keep working in both languages.
  const enText = (node) => (node ? (window.templeLang?.en(node) ?? node.textContent) : "");
  // a string in the language currently shown
  const inLang = (text) => window.templeLang?.t(text) ?? text;

  /* -----------------------------------------------
     Toast (also used by site-api.js)
  ----------------------------------------------- */
  const toastEl = $("#toast");
  let toastTimer = 0;
  function toast(message, type = "info") {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.dataset.type = type;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 4200);
  }
  window.templeToast = toast;

  /* -----------------------------------------------
     1. Preloader: hide on load, with a hard cap so it can never get stuck
  ----------------------------------------------- */
  const preloader = $("#preloader");
  let preloaderDone = false;
  function hidePreloader() {
    if (preloaderDone || !preloader) return;
    preloaderDone = true;
    preloader.classList.add("is-hidden");
    root.classList.add("is-loaded");
    setTimeout(() => preloader.remove(), 900);
  }
  window.addEventListener("load", () => setTimeout(hidePreloader, reduceMotion ? 0 : 350), { once: true });
  setTimeout(hidePreloader, 2500);

  /* -----------------------------------------------
     2. Theme
  ----------------------------------------------- */
  const themeToggle = $("#themeToggle");
  const themeIcon = $("#themeIcon");
  const themeMeta = $('meta[name="theme-color"]');

  function applyTheme(theme, persist) {
    const t = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", t);
    const next = t === "dark" ? "light" : "dark";
    themeIcon?.setAttribute("icon", t === "dark" ? "lucide:sun" : "lucide:moon");
    themeToggle?.setAttribute("aria-label", `Switch to ${next} theme`);
    themeToggle?.setAttribute("title", `Switch to ${next} theme`);
    themeMeta?.setAttribute("content", t === "dark" ? "#0b0806" : "#fbf5ea");
    if (persist) {
      try { localStorage.setItem("dhabaleswara-theme", t); } catch (e) { /* storage unavailable */ }
    }
  }
  applyTheme(root.getAttribute("data-theme"), false);

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    if (document.startViewTransition && !reduceMotion) {
      document.startViewTransition(() => applyTheme(next, true));
    } else {
      applyTheme(next, true);
    }
  });

  /* -----------------------------------------------
     3. Scroll-driven chrome: header state, progress bar, back-to-top ring
        (single passive listener, coalesced into one rAF per frame)
  ----------------------------------------------- */
  const header = $(".site-header");
  const progressBar = $("#scrollProgress");
  const toTop = $("#toTop");
  const toTopRing = $("#toTopRing");
  const RING_LEN = 2 * Math.PI * 21;
  if (toTopRing) toTopRing.style.strokeDasharray = `${RING_LEN}`;

  var navReady = false; // hoisted: section 4 flips it once nav targets exist
  let scrollQueued = false;
  function onScrollFrame() {
    scrollQueued = false;
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, y / max);
    header?.classList.toggle("is-scrolled", y > 24);
    if (progressBar) progressBar.style.transform = `scaleX(${p})`;
    toTop?.classList.toggle("is-visible", y > window.innerHeight * 0.8);
    if (toTopRing) toTopRing.style.strokeDashoffset = `${RING_LEN * (1 - p)}`;
    if (navReady) updateActiveFromScroll(); // set up in section 4
  }
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });
  onScrollFrame();

  $$("[data-to-top]").forEach((el) =>
    el.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    })
  );

  /* -----------------------------------------------
     4. Active navigation + sliding indicator
  ----------------------------------------------- */
  const nav = $(".desktop-nav");
  const navLinks = $$(".desktop-nav .nav-link");
  const indicator = $(".nav-indicator");

  function moveIndicator(link) {
    if (!indicator || !nav || !link) return;
    const navBox = nav.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    indicator.style.width = `${box.width}px`;
    indicator.style.transform = `translateX(${box.left - navBox.left}px)`;
    indicator.style.opacity = "1";
  }

  function setActive(id) {
    let activeLink = null;
    navLinks.forEach((link) => {
      const on = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", on);
      if (on) { link.setAttribute("aria-current", "location"); activeLink = link; }
      else link.removeAttribute("aria-current");
    });
    if (activeLink) moveIndicator(activeLink);
  }

  const navTargets = navLinks
    .map((l) => document.getElementById(l.getAttribute("href").slice(1)))
    .filter(Boolean);

  // The last nav target whose top has passed 40% of the viewport is active.
  // (Computed on the shared scroll frame, so sections without a nav link, like #legend,
  //  correctly keep the previous link active instead of leaving a stale one.)
  let activeId = "";
  function updateActiveFromScroll() {
    const line = window.innerHeight * 0.4;
    let id = navTargets.length ? navTargets[0].id : "";
    for (const s of navTargets) {
      if (s.getBoundingClientRect().top <= line) id = s.id;
    }
    if (id !== activeId) { activeId = id; setActive(id); }
  }
  navReady = true;
  updateActiveFromScroll();
  window.addEventListener("resize", () => moveIndicator($(".desktop-nav .nav-link.active")), { passive: true });
  // fonts change link widths: re-measure once they are ready
  document.fonts?.ready.then(() => moveIndicator($(".desktop-nav .nav-link.active")));

  /* -----------------------------------------------
     5. Mobile navigation (full-screen overlay)
  ----------------------------------------------- */
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");

  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    mobileNav.hidden = !open;
    // allow the [hidden] removal to apply before animating in
    requestAnimationFrame(() => mobileNav.classList.toggle("is-open", open));
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    document.body.classList.toggle("no-scroll", open);
    if (open) mobileNav.querySelector("a")?.focus({ preventScroll: true });
  }
  const menuIsOpen = () => menuToggle?.getAttribute("aria-expanded") === "true";

  menuToggle?.addEventListener("click", () => setMenu(!menuIsOpen()));
  mobileNav?.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 1080 && menuIsOpen()) setMenu(false); }, { passive: true });

  /* -----------------------------------------------
     6. Single Escape handler for every overlay
  ----------------------------------------------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuIsOpen()) {
      setMenu(false);
      menuToggle?.focus();
    }
    // <dialog> elements handle Escape natively.
  });

  /* -----------------------------------------------
     7. Scroll reveal (staggered within each parent)
  ----------------------------------------------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    root.classList.add("js-reveal-ready");
    revealEls.forEach((el) => {
      const siblings = Array.from(el.parentElement.children).filter((c) => c.hasAttribute("data-reveal"));
      el.style.setProperty("--reveal-delay", `${Math.min(siblings.indexOf(el), 6) * 90}ms`);
    });
    const revealIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => revealIO.observe(el));
  }

  // Festival cards may be re-rendered from the API: reveal them with their own observer.
  function revealFestivalCards() {
    const cards = $$(".festival-card");
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    cards.forEach((c, i) => {
      c.style.setProperty("--reveal-delay", `${(i % 3) * 90}ms`);
      c.classList.add("festival-pending");
    });
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("festival-pending");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    cards.forEach((c) => io.observe(c));
  }
  revealFestivalCards();
  document.addEventListener("temple:festivals-updated", revealFestivalCards);

  /* -----------------------------------------------
     8. Animated counters (run once when visible)
  ----------------------------------------------- */
  const counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window && !reduceMotion) {
    const countIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        const el = entry.target;
        const target = Number(el.dataset.count) || 0;
        const duration = 1600;
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - k, 4);
          el.textContent = String(Math.round(target * eased));
          if (k < 1) requestAnimationFrame(step); // stops itself at 100%
        };
        el.textContent = "0";
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => countIO.observe(c));
  }

  /* -----------------------------------------------
     9. 3D tilt, spotlight, magnetic buttons, cursor glow (desktop only)
  ----------------------------------------------- */
  if (finePointer && !reduceMotion) {
    $$(".tilt, .spotlight").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        if (card.classList.contains("tilt")) {
          card.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
          card.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
        }
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });

    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });

    // Cursor glow: the rAF loop runs only while the glow is catching up, then sleeps.
    const glow = $("#cursorGlow");
    if (glow) {
      const g = { x: -500, y: -500, tx: -500, ty: -500 };
      let glowRunning = false;
      const tick = () => {
        g.x += (g.tx - g.x) * 0.18;
        g.y += (g.ty - g.y) * 0.18;
        glow.style.transform = `translate3d(${g.x}px, ${g.y}px, 0)`;
        if (Math.abs(g.tx - g.x) > 0.5 || Math.abs(g.ty - g.y) > 0.5) requestAnimationFrame(tick);
        else glowRunning = false;
      };
      window.addEventListener("pointermove", (e) => {
        g.tx = e.clientX;
        g.ty = e.clientY;
        glow.classList.add("is-active");
        if (!glowRunning) { glowRunning = true; requestAnimationFrame(tick); }
      }, { passive: true });
      document.addEventListener("pointerleave", () => glow.classList.remove("is-active"));
    }
  }

  /* -----------------------------------------------
     10. Parallax photos (one rAF-coalesced scroll handler, only while visible)
  ----------------------------------------------- */
  const parallaxEls = $$(".parallax");
  if (parallaxEls.length && !reduceMotion && "IntersectionObserver" in window) {
    const visible = new Set();
    let queued = false;
    const update = () => {
      queued = false;
      const vh = window.innerHeight;
      visible.forEach((el) => {
        const r = el.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - vh / 2) * Number(el.dataset.depth || 0.08);
        el.style.setProperty("--parallax", `${offset.toFixed(1)}px`);
      });
    };
    const pio = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      update();
    });
    parallaxEls.forEach((el) => pio.observe(el));
    window.addEventListener("scroll", () => {
      if (!queued && visible.size) { queued = true; requestAnimationFrame(update); }
    }, { passive: true });
  }

  /* -----------------------------------------------
     11. Legend storytelling (sticky stage follows the active step)
  ----------------------------------------------- */
  const stage = $("#legendStage");
  const caption = $("#legendCaption");
  const steps = $$(".legend-step");
  if (stage && steps.length && "IntersectionObserver" in window) {
    const legendIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const step = entry.target.dataset.step;
        stage.dataset.step = step;
        steps.forEach((s) => s.classList.toggle("is-active", s === entry.target));
        if (caption) caption.textContent = entry.target.dataset.caption || "";
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => legendIO.observe(s));
    steps[0].classList.add("is-active");
  }

  /* -----------------------------------------------
     12. Live ritual status (IST) + 24-hour dial
  ----------------------------------------------- */
  const IST_FMT = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false,
  });

  function nowIST() {
    const parts = IST_FMT.formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour").value) % 24;
    const m = Number(parts.find((p) => p.type === "minute").value);
    return h * 60 + m;
  }

  function parseClock(str) {
    const m = /(\d{1,2})[:.](\d{2})\s*(AM|PM)?/i.exec(str);
    if (!m) return null;
    return { h: Number(m[1]), min: Number(m[2]), mer: m[3] ? m[3].toUpperCase() : null };
  }
  const toMinutes = (c, mer) => (c.h % 12) * 60 + c.min + (mer === "PM" ? 720 : 0);

  // "04:30–05:00 AM", "11:30 AM–12:00 PM", "01:00–04:00 PM", or 24h "16:00-18:00"
  function parseRange(label) {
    const bits = String(label).split(/\s*[–—-]\s*/);
    if (bits.length !== 2) return null;
    const a = parseClock(bits[0]);
    const b = parseClock(bits[1]);
    if (!a || !b) return null;
    if (!a.mer && !b.mer) {
      return { start: a.h * 60 + a.min, end: b.h * 60 + b.min };
    }
    const end = toMinutes(b, b.mer);
    let start = toMinutes(a, a.mer || b.mer);
    if (!a.mer && start > end) start = toMinutes(a, b.mer === "PM" ? "AM" : "PM"); // e.g. "11:00–01:00 PM"
    return { start, end };
  }

  function fmt12(mins) {
    const m = ((mins % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, "0");
    return `${h % 12 || 12}:${mm} ${h < 12 ? "AM" : "PM"}`;
  }
  function fmtIn(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h ? `${h}h ${m}m` : `${m} min`;
  }

  function readRituals() {
    return $$(".rituals-table tbody tr").map((tr) => {
      const label = enText(tr.querySelector(".time-label"));
      const name = enText(tr.querySelector("strong"));
      const status = tr.querySelector(".status");
      const access = status?.classList.contains("status-closed") ? "closed"
        : status?.classList.contains("status-restricted") ? "clergy" : "public";
      const range = parseRange(label);
      return range ? { tr, name, access, ...range } : null;
    }).filter(Boolean).sort((a, b) => a.start - b.start);
  }

  const dial = $("#ritualDial");
  const dialTime = $("#dialTime");
  const SVG_NS = "http://www.w3.org/2000/svg";
  const C = 160, R = 128;

  function polar(mins, r) {
    const a = (mins / 1440) * Math.PI * 2 - Math.PI / 2;
    return [C + r * Math.cos(a), C + r * Math.sin(a)];
  }
  function arcPath(start, end, r) {
    const span = ((end - start) + 1440) % 1440 || 1440;
    const [x1, y1] = polar(start, r);
    const [x2, y2] = polar(start + span, r);
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${span > 720 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }
  function svg(tag, attrs, parent) {
    const n = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    parent?.appendChild(n);
    return n;
  }

  let rituals = [];
  let dialHand = null;

  function buildDial() {
    if (!dial) return;
    dial.textContent = "";
    svg("circle", { cx: C, cy: C, r: R, class: "dial-track" }, dial);
    for (let h = 0; h < 24; h++) {
      const [x1, y1] = polar(h * 60, R + 16);
      const [x2, y2] = polar(h * 60, R + (h % 6 === 0 ? 24 : 20));
      svg("line", { x1, y1, x2, y2, class: h % 6 === 0 ? "dial-tick major" : "dial-tick" }, dial);
    }
    [["12 AM", 0], ["6 AM", 360], ["12 PM", 720], ["6 PM", 1080]].forEach(([t, m]) => {
      const [x, y] = polar(m, R + 38);
      svg("text", { x, y, class: "dial-label-text", "text-anchor": "middle", "dominant-baseline": "middle" }, dial).textContent = t;
    });
    rituals.forEach((r) => {
      const p = svg("path", { d: arcPath(r.start, r.end, R), class: `dial-arc ${r.access}` }, dial);
      svg("title", {}, p).textContent = `${r.name}: ${fmt12(r.start)}–${fmt12(r.end)}`;
      r.arc = p;
    });
    dialHand = svg("g", { class: "dial-hand" }, dial);
    svg("line", { x1: C, y1: C, x2: C, y2: C - R + 8 }, dialHand);
    svg("circle", { cx: C, cy: C - R, r: 7, class: "dial-hand-dot" }, dialHand);
  }

  const liveTitle = $("#liveStatusTitle");
  const liveSub = $("#liveStatusSub");
  const liveBox = $("#liveStatus");
  const headerStatus = $("#headerStatus");

  function updateStatus() {
    if (!rituals.length) return;
    const now = nowIST();
    if (dialTime) dialTime.textContent = fmt12(now).replace(" ", " ");
    if (dialHand) dialHand.setAttribute("transform", `rotate(${(now / 1440) * 360} ${C} ${C})`);

    const current = rituals.find((r) => now >= r.start && now < r.end);
    const upcoming = rituals.find((r) => r.start > now);
    const first = rituals[0];
    const last = rituals[rituals.length - 1];

    rituals.forEach((r) => {
      const on = r === current;
      r.tr.classList.toggle("is-now", on);
      r.tr.classList.toggle("is-past", now >= r.end);
      r.arc?.classList.toggle("is-now", on);
      if (on) r.tr.style.setProperty("--progress", `${((now - r.start) / (r.end - r.start)) * 100}%`);
    });

    let state, title, sub, short;
    if (current && current.access === "closed") {
      state = "closed";
      title = `Doors closed · ${current.name}`;
      sub = `Reopens at ${fmt12(current.end)} IST`;
      short = "Closed now";
    } else if (current) {
      state = "live";
      title = `Now: ${current.name}`;
      sub = `Until ${fmt12(current.end)} IST · ${current.access === "public" ? "Public allowed" : "Clergy only"}`;
      short = `Now: ${current.name}`;
    } else if (now < first.start || now >= last.end) {
      state = "closed";
      title = "Temple closed for the night";
      sub = `${first.name} at ${fmt12(first.start)} IST`;
      short = "Closed now";
    } else {
      state = "open";
      title = "Temple is open";
      sub = upcoming ? `Next: ${upcoming.name} in ${fmtIn(upcoming.start - now)}` : "Darshan in progress";
      short = "Open now";
    }
    if (liveTitle) liveTitle.textContent = title;
    if (liveSub) liveSub.textContent = sub;
    if (liveBox) liveBox.dataset.state = state;
    if (headerStatus) headerStatus.textContent = short;
    header?.setAttribute("data-temple-state", state);
  }

  function refreshRituals() {
    rituals = readRituals();
    buildDial();
    updateStatus();
  }
  refreshRituals();
  document.addEventListener("temple:rituals-updated", refreshRituals);

  // One timer, aligned to the next minute boundary, then every minute.
  setTimeout(() => {
    updateStatus();
    setInterval(updateStatus, 60_000);
  }, (60 - new Date().getSeconds()) * 1000 + 50);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) updateStatus(); });

  /* -----------------------------------------------
     13. Dialogs: helpdesk + lightbox (native <dialog>: focus trap, Esc, top layer)
  ----------------------------------------------- */
  const helpdesk = $("#helpdeskModal");

  function openDialog(d) {
    if (!d || d.open) return;
    d.showModal();
    document.body.classList.add("no-scroll");
  }
  $$("dialog").forEach((d) => {
    d.addEventListener("close", () => {
      if (!$$("dialog").some((x) => x.open)) document.body.classList.remove("no-scroll");
    });
    // click on the backdrop (the dialog element itself, outside its content) closes it
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  });

  $$("[data-open-helpdesk]").forEach((b) => b.addEventListener("click", () => openDialog(helpdesk)));

  document.addEventListener("click", (e) => {
    const closer = e.target.closest("[data-close-modal]");
    if (!closer) return;
    const d = closer.closest("dialog");
    if (!d) return;
    const href = closer.getAttribute("href");
    d.close();
    if (href && href.startsWith("#")) {
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  });

  // Lightbox: the photo zooms out of the card you tapped, slides between photos,
  // and shrinks back into its card when closed (FLIP animation with the Web Animations API).
  const lightbox = $("#lightbox");
  const lbImg = $("#lightboxImg");
  const lbVideo = $("#lightboxVideo");
  const lbYt = $("#lightboxYt");
  const lbStage = $("#lightboxStage") || lbImg; // the element that zooms / slides
  const lbCap = $("#lightboxCaption");
  const lbItems = $$("[data-lightbox]");
  const EASE = "cubic-bezier(.16, 1, .3, 1)";
  let lbIndex = 0;
  let lbOpenedFrom = -1;
  let lbBusy = false;

  const thumbOf = (i) => lbItems[i]?.querySelector("img") || lbItems[i];
  // stop whatever video is showing (local file or YouTube)
  function stopLightboxMedia() {
    if (lbVideo && lbVideo.getAttribute("src")) { lbVideo.pause(); lbVideo.removeAttribute("src"); lbVideo.load(); }
    if (lbYt) lbYt.replaceChildren();
  }
  // start the current video once the zoom animation has finished
  function playLightboxMedia() {
    const item = lbItems[lbIndex];
    if (item?.dataset.type === "video") lbVideo.play().catch(() => {});
    if (item?.dataset.type === "youtube" && !lbYt.firstChild) {
      const f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(item.dataset.src) + "?autoplay=1&rel=0";
      f.title = item.dataset.caption || "YouTube video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      lbYt.append(f);
    }
  }
  function setLightboxContent(i) {
    stopLightboxMedia();
    lbIndex = (i + lbItems.length) % lbItems.length;
    const item = lbItems[lbIndex];
    const type = item.dataset.type || "image";
    lbCap.textContent = item.dataset.caption || "";
    lbCap.dataset.count = `${lbIndex + 1} / ${lbItems.length}`;
    lbImg.hidden = type !== "image";
    if (lbVideo) lbVideo.hidden = type !== "video";
    if (lbYt) {
      lbYt.hidden = type !== "youtube";
      // YouTube shows its thumbnail until the player is attached after the zoom
      lbYt.style.backgroundImage = type === "youtube" ? `url("${item.querySelector("img")?.src || ""}")` : "";
    }
    if (type === "video") {
      lbVideo.poster = item.dataset.poster || "";
      lbVideo.src = item.dataset.src;
      // wait for the real size so the zoom lands in the right place
      return new Promise((done) => {
        lbVideo.addEventListener("loadedmetadata", done, { once: true });
        setTimeout(done, 1500);
      });
    }
    if (type === "youtube") return Promise.resolve();
    lbImg.src = item.dataset.src;
    lbImg.alt = item.querySelector("img")?.alt || "";
    return lbImg.decode ? lbImg.decode().catch(() => {}) : Promise.resolve();
  }
  // transform that maps the big image's box onto the thumbnail's box
  function flipFrom(thumb) {
    const to = lbStage.getBoundingClientRect();
    const from = thumb.getBoundingClientRect();
    if (!to.width || !from.width) return null;
    return `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${from.top + from.height / 2 - (to.top + to.height / 2)}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  }
  const visibleOnScreen = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };

  async function openLightbox(i) {
    if (!lbItems.length || lbBusy) return;
    lbBusy = true;
    await setLightboxContent(i);
    lbOpenedFrom = lbIndex;
    lightbox.classList.remove("is-closing");
    openDialog(lightbox);
    if (!reduceMotion) {
      const start = flipFrom(thumbOf(lbIndex));
      const anims = [];
      if (start) {
        anims.push(lbStage.animate(
          [{ transform: start, borderRadius: "28px", filter: "brightness(.85)" }, { transform: "none", borderRadius: "20px", filter: "none" }],
          { duration: 720, easing: EASE }
        ));
      }
      anims.push(lbCap.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 320, easing: EASE, fill: "backwards" }));
      $$(".lightbox .icon-button").forEach((btn, k) =>
        btn.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 380 + k * 60, easing: EASE, fill: "backwards" }));
      await Promise.all(anims.map((x) => x.finished.catch(() => {})));
    }
    lbBusy = false;
    playLightboxMedia();
  }

  async function stepLightbox(dir) {
    if (lbBusy || !lightbox?.open) return;
    lbBusy = true;
    if (!reduceMotion) {
      await lbStage.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${-dir * 90}px) scale(.94) rotateY(${dir * 12}deg)`, opacity: 0 }],
        { duration: 240, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    }
    await setLightboxContent(lbIndex + dir);
    lbStage.getAnimations().forEach((x) => x.cancel());
    if (!reduceMotion) {
      lbCap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      await lbStage.animate([{ transform: `translateX(${dir * 90}px) scale(.94) rotateY(${-dir * 12}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 480, easing: EASE }).finished.catch(() => {});
    }
    lbBusy = false;
    playLightboxMedia();
  }

  async function closeLightbox() {
    if (!lightbox?.open || lightbox.classList.contains("is-closing")) return;
    lightbox.classList.add("is-closing"); // fades the backdrop + buttons in CSS
    if (!reduceMotion) {
      const thumb = thumbOf(lbIndex);
      const end = lbIndex === lbOpenedFrom && visibleOnScreen(thumb) ? flipFrom(thumb) : null;
      const frames = end
        ? [{ transform: "none", opacity: 1 }, { transform: end, opacity: 1, borderRadius: "28px" }]
        : [{ transform: "none", opacity: 1 }, { transform: "scale(.85)", opacity: 0 }];
      lbCap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
      await lbStage.animate(frames, { duration: end ? 520 : 320, easing: end ? EASE : "ease-in", fill: "forwards" }).finished.catch(() => {});
    }
    stopLightboxMedia();
    lightbox.close();
    lightbox.classList.remove("is-closing");
    lbStage.getAnimations().forEach((x) => x.cancel());
    lbCap.getAnimations().forEach((x) => x.cancel());
    lbBusy = false;
  }

  lbItems.forEach((item, i) => item.addEventListener("click", () => openLightbox(i)));
  $("#lightboxPrev")?.addEventListener("click", () => stepLightbox(-1));
  $("#lightboxNext")?.addEventListener("click", () => stepLightbox(1));
  lightbox?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });
  // Escape and backdrop/close-button clicks use the animated close
  lightbox?.addEventListener("cancel", (e) => { e.preventDefault(); closeLightbox(); });
  lightbox?.addEventListener("click", (e) => {
    if (swiped) { swiped = false; e.stopImmediatePropagation(); return; }
    if (e.target === lightbox || e.target.closest("[data-close-modal]")) {
      e.stopImmediatePropagation();
      closeLightbox();
    }
  }, true);
  // swipe left / right on touch screens
  let swipeX = null;
  let swiped = false;
  lightbox?.addEventListener("pointerdown", (e) => { swipeX = e.target.closest("video, .lightbox-yt") ? null : e.clientX; });
  lightbox?.addEventListener("pointerup", (e) => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 50) { swiped = true; stepLightbox(dx < 0 ? 1 : -1); }
  });

  /* -----------------------------------------------
     14. Enquiry form helpers (submission lives in site-api.js)
  ----------------------------------------------- */
  const form = $("#contactForm");
  const subject = $("#fSubject");
  const message = $("#fMessage");
  const charCount = $("#charCount");

  // "Ask about festivals" style links pre-select the enquiry type
  $$("[data-subject]").forEach((link) =>
    link.addEventListener("click", () => {
      if (!subject) return;
      subject.value = link.dataset.subject;
      subject.dispatchEvent(new Event("change"));
      setTimeout(() => $("#fName")?.focus({ preventScroll: true }), reduceMotion ? 0 : 700);
    })
  );

  // floating labels for every <select> in any enquiry form
  $$(".field select").forEach((sel) => sel.addEventListener("change", () => sel.classList.toggle("has-value", !!sel.value)));

  if (message && charCount) {
    const max = Number(message.getAttribute("maxlength")) || 2000;
    const upd = () => { charCount.textContent = `${message.value.length} / ${max}`; };
    message.addEventListener("input", upd);
    form?.addEventListener("reset", () => setTimeout(() => { upd(); subject?.classList.remove("has-value"); }));
    upd();
  }

  // Mark fields as touched so invalid styles only appear after interaction
  $$("form[data-enquiry-form]").forEach((f) => f.addEventListener("focusout", (e) => {
    if (e.target.matches("input, select, textarea")) e.target.classList.add("touched");
  }));

  /* -----------------------------------------------
     15. Hero photo slideshow (real temple photo first)
  ----------------------------------------------- */
  const slides = $$(".hero-slide");
  const dots = $$(".hero-dot");
  const heroEl = $("#home");
  const heroCaption = $("#heroCaption");
  const heroSub = $("#heroSub");
  let slideIndex = 0;
  let slideTimer = 0;
  let heroOnScreen = true;
  const SLIDE_MS = 7000;

  function showSlide(i) {
    if (!slides.length) return;
    slideIndex = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === slideIndex));
    dots.forEach((d, k) => {
      d.classList.toggle("is-active", k === slideIndex);
      d.setAttribute("aria-selected", String(k === slideIndex));
    });
    const s = slides[slideIndex];
    if (heroCaption) heroCaption.textContent = s.dataset.caption || "";
    if (heroSub) heroSub.textContent = s.dataset.sub || "";
    heroEl?.style.setProperty("--slide-ms", `${SLIDE_MS}ms`);
    scheduleSlide();
  }
  function scheduleSlide() {
    clearTimeout(slideTimer);
    // only auto-advance while the hero is visible and the tab is active
    if (reduceMotion || !heroOnScreen || document.hidden) return;
    // the temple photograph (slide 0) stays longer so visitors recognise the shrine
    slideTimer = setTimeout(() => showSlide(slideIndex + 1), slideIndex === 0 ? SLIDE_MS + 5000 : SLIDE_MS);
  }
  dots.forEach((d, k) => d.addEventListener("click", () => showSlide(k)));
  if (heroEl && "IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      heroOnScreen = entries[0].isIntersecting;
      scheduleSlide();
    }).observe(heroEl);
  }
  document.addEventListener("visibilitychange", scheduleSlide);
  scheduleSlide();

  /* -----------------------------------------------
     16. Ritual & festival detail dialog (content from data.js)
  ----------------------------------------------- */
  const DATA = window.TEMPLE_DATA;
  const detail = $("#detailModal");
  const dHero = $("#detailHero");
  const dKicker = $("#detailKicker");
  const dTitle = $("#detailTitle");
  const dMeta = $("#detailMeta");
  const dBody = $("#detailBody");
  const dActions = $("#detailActions");

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function fillDetail({ kicker, title, meta, image, lead, sections = [], tips = [], timeline = [], offerings = [], chant, video, actions = [] }) {
    dHero.textContent = "";
    dHero.hidden = !image && !video;
    if (video) {
      const v = el("video");
      v.controls = true; v.playsInline = true; v.preload = "none";
      if (image) v.poster = image;
      const src = el("source"); src.src = video; src.type = "video/mp4";
      v.appendChild(src);
      dHero.appendChild(v);
    } else if (image) {
      const img = el("img"); img.src = image; img.alt = ""; dHero.appendChild(img);
    }
    dKicker.textContent = kicker || "";
    dTitle.textContent = title || "";
    dMeta.textContent = meta || "";
    dBody.textContent = "";
    if (lead) dBody.appendChild(el("p", "detail-lead", lead));
    if (sections.length) {
      const grid = el("div", "detail-sections");
      sections.forEach(([h, t]) => {
        const card = el("div", "detail-section");
        card.appendChild(el("h3", null, h));
        card.appendChild(el("p", null, t));
        grid.appendChild(card);
      });
      dBody.appendChild(grid);
    }
    if (timeline.length) {
      const ol = el("ol", "detail-timeline");
      timeline.forEach(([time, h, t, img]) => {
        const li = el("li");
        if (img) { const im = el("img"); im.src = img; im.alt = ""; im.loading = "lazy"; li.appendChild(im); }
        const box = el("div");
        box.appendChild(el("span", "night-time", time));
        box.appendChild(el("h3", null, h));
        box.appendChild(el("p", null, t));
        li.appendChild(box);
        ol.appendChild(li);
      });
      dBody.appendChild(ol);
    }
    if (offerings.length) {
      dBody.appendChild(el("h3", "detail-subhead", "Sacred offerings"));
      const grid = el("div", "detail-sections");
      offerings.forEach(([h, sub, t]) => {
        const card = el("div", "detail-section");
        card.appendChild(el("h3", null, h));
        card.appendChild(el("small", null, sub));
        card.appendChild(el("p", null, t));
        grid.appendChild(card);
      });
      dBody.appendChild(grid);
    }
    if (chant) dBody.appendChild(el("blockquote", "big-quote small", chant));
    if (tips.length) {
      dBody.appendChild(el("h3", "detail-subhead", "Before you visit"));
      const ul = el("ul", "detail-tips");
      tips.forEach((t) => ul.appendChild(el("li", null, t)));
      dBody.appendChild(ul);
    }
    dActions.textContent = "";
    actions.forEach((a) => dActions.appendChild(a));
    openDialog(detail);
    detail.scrollTop = 0;
  }

  function actionButton(label, icon, cls, onClick) {
    const b = el("button", `button ${cls}`);
    b.type = "button";
    b.appendChild(document.createTextNode(label + " "));
    const ic = document.createElement("iconify-icon");
    ic.setAttribute("icon", icon);
    b.appendChild(ic);
    b.addEventListener("click", onClick);
    return b;
  }

  function goToEnquiry(subjectValue) {
    detail.close();
    if (subject && subjectValue) {
      subject.value = subjectValue;
      subject.dispatchEvent(new Event("change"));
    }
    $("#contact")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  // Calendar file for the next occurrence of a ritual (IST = UTC+05:30)
  function downloadIcs(name, startMin, endMin) {
    const now = new Date();
    const istNow = new Date(now.getTime() + 330 * 60000);
    let y = istNow.getUTCFullYear(), mo = istNow.getUTCMonth(), d = istNow.getUTCDate();
    if (nowIST() >= startMin) d += 1; // already started today: use tomorrow
    const toUtc = (mins) => new Date(Date.UTC(y, mo, d, 0, mins - 330));
    const stamp = (dt) => dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dhabaleswara Mandira//Rituals//EN", "BEGIN:VEVENT",
      `UID:${Date.now()}@dhabaleswara`, `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(toUtc(startMin))}`, `DTEND:${stamp(toUtc(endMin > startMin ? endMin : startMin + 30))}`,
      `SUMMARY:${name} · Baba Dhabaleswara Mandira`,
      "LOCATION:Baba Dhabaleswara Mandira\\, Gurujanga\\, Khordha\\, Odisha",
      "GEO:20.196109;85.620378",
      "DESCRIPTION:Timings may vary on festival days. Please confirm with the temple office.",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = el("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = `${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Calendar reminder downloaded", "success");
  }

  function openRitual(tr) {
    const name = enText(tr.querySelector("strong")) || "Ritual";
    const label = enText(tr.querySelector(".time-label"));
    const access = enText(tr.querySelector(".status"));
    const info = DATA?.findRitual(name) || {};
    const range = parseRange(label);
    const actions = [];
    if (range && !/closed/i.test(access)) {
      actions.push(actionButton("Add to calendar", "lucide:calendar-plus", "button-glass", () => downloadIcs(info.title || name, range.start, range.end)));
    }
    actions.push(actionButton("Enquire", "lucide:arrow-right", "button-gold", () => goToEnquiry("Daily Rituals")));
    fillDetail({
      kicker: info.kicker || "Daily Ritual",
      title: info.title || name,
      meta: `${label} IST · ${access}`,
      image: info.image, video: info.video, lead: info.lead || tr.querySelector("small")?.textContent,
      sections: info.sections, tips: info.tips, actions,
    });
  }

  function openFestival(name) {
    const f = DATA?.findFestival(name);
    if (!f) return;
    fillDetail({
      kicker: f.kicker, title: f.name, meta: f.season, image: f.image, lead: f.lead,
      sections: f.sections, timeline: f.timeline, offerings: f.offerings, chant: f.chant,
      actions: [actionButton("Ask about visiting", "lucide:arrow-right", "button-gold", () => goToEnquiry("Festival Information"))],
    });
  }

  // Add a "Details" button to each ritual row (re-run when rows come from the API)
  function decorateRituals() {
    $$(".rituals-table tbody tr").forEach((tr) => {
      const cell = tr.children[1];
      if (!cell || cell.querySelector(".ritual-more")) return;
      const b = el("button", "ritual-more");
      b.type = "button";
      b.innerHTML = '<iconify-icon icon="lucide:book-open"></iconify-icon> Details';
      b.setAttribute("aria-label", `Details: ${enText(tr.querySelector("strong")) || "ritual"}`);
      cell.appendChild(b);
    });
  }
  $(".rituals-table")?.addEventListener("click", (e) => {
    const b = e.target.closest(".ritual-more");
    if (b) openRitual(b.closest("tr"));
  });
  decorateRituals();
  document.addEventListener("temple:rituals-updated", decorateRituals);

  // Festival cards get "Read more" when details exist (works for API-rendered cards too)
  function decorateFestivals() {
    $$(".festival-card").forEach((card) => {
      const name = enText(card.querySelector("h3"));
      if (card.querySelector(".festival-more") || !DATA?.findFestival(name)) return;
      const b = el("button", "festival-more");
      b.type = "button";
      b.innerHTML = 'Read more <iconify-icon icon="lucide:arrow-up-right"></iconify-icon>';
      b.setAttribute("aria-label", `Read more about ${name}`);
      card.appendChild(b);
    });
  }
  document.addEventListener("click", (e) => {
    const more = e.target.closest(".festival-more");
    if (more) return openFestival(enText(more.closest(".festival-card").querySelector("h3")));
    const direct = e.target.closest("[data-festival]");
    if (direct) openFestival(direct.dataset.festival);
  });
  decorateFestivals();
  document.addEventListener("temple:festivals-updated", decorateFestivals);

  /* -----------------------------------------------
     17. Architecture explorer hotspots
  ----------------------------------------------- */
  const hotspots = $$(".hotspot");
  const exTitle = $("#explorerTitle");
  const exText = $("#explorerText");
  hotspots.forEach((h) => h.addEventListener("click", () => {
    hotspots.forEach((x) => x.classList.toggle("is-active", x === h));
    if (exTitle) exTitle.textContent = h.dataset.title;
    if (exText) exText.textContent = h.dataset.text;
    $("#explorerPanel")?.classList.remove("flash");
    void $("#explorerPanel")?.offsetWidth; // restart the highlight animation
    $("#explorerPanel")?.classList.add("flash");
  }));

  /* -----------------------------------------------
     18. 3D photo carousel (drag / swipe / buttons / gentle autoplay while visible)
  ----------------------------------------------- */
  const carousel = $("#carousel");
  const ring = $("#carouselRing");
  if (carousel && ring) {
    const items = $$(".carousel-item", ring);
    const step = 360 / items.length;
    let angle = 0;
    let target = 0;
    let dragging = false;
    let moved = 0;
    let startX = 0;
    let startAngle = 0;
    let visible = false;
    let hover = false;
    let raf = 0;

    const layout = () => {
      const w = Math.min(carousel.clientWidth, 1200);
      const itemW = Math.max(180, Math.min(300, w * 0.26));
      const radius = Math.round(itemW / 2 / Math.tan(Math.PI / items.length)) + 40;
      carousel.style.setProperty("--item-w", `${itemW}px`);
      items.forEach((it, i) => { it.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`; });
      ring.style.setProperty("--radius", `${radius}px`);
    };

    const frontIndex = () => ((Math.round(-angle / step) % items.length) + items.length) % items.length;

    const tick = () => {
      raf = 0;
      if (!dragging && visible && !hover && !reduceMotion) target -= 0.04; // slow autoplay
      angle += (target - angle) * 0.08;
      ring.style.transform = `translateZ(calc(var(--radius) * -1)) rotateY(${angle}deg)`;
      const f = frontIndex();
      items.forEach((it, i) => it.classList.toggle("is-front", i === f));
      // keep animating only while something is moving or autoplay is active
      if (visible && (Math.abs(target - angle) > 0.01 || (!hover && !reduceMotion) || dragging)) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const snap = (dir) => { target = Math.round(target / step) * step + dir * step; kick(); };
    $("#carouselPrev")?.addEventListener("click", () => snap(1));
    $("#carouselNext")?.addEventListener("click", () => snap(-1));

    carousel.addEventListener("pointerdown", (e) => {
      dragging = true; moved = 0; startX = e.clientX; startAngle = target;
      kick();
    });
    carousel.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      // capture only once it is really a drag: capturing on pointerdown would retarget
      // the click to the carousel and a simple tap could never open the photo
      if (moved > 6 && !carousel.hasPointerCapture?.(e.pointerId)) carousel.setPointerCapture?.(e.pointerId);
      target = startAngle + dx * 0.25;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (moved > 6) target = Math.round(target / step) * step;
      kick();
    };
    carousel.addEventListener("pointerup", endDrag);
    carousel.addEventListener("pointercancel", endDrag);
    // a drag must not open the lightbox
    ring.addEventListener("click", (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
    carousel.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    carousel.addEventListener("pointerleave", () => { hover = false; kick(); });
    carousel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") snap(1);
      if (e.key === "ArrowRight") snap(-1);
    });

    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) kick();
    }).observe(carousel);
    window.addEventListener("resize", layout, { passive: true });
    layout();
    tick();
  }

  /* -----------------------------------------------
     19. Shivaratri timeline: glowing line grows with scroll
  ----------------------------------------------- */
  const timeline = $("#nightTimeline");
  if (timeline && "IntersectionObserver" in window) {
    let tlVisible = false;
    let tlQueued = false;
    const updateTl = () => {
      tlQueued = false;
      const r = timeline.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      timeline.style.setProperty("--line", p.toFixed(3));
    };
    new IntersectionObserver((entries) => { tlVisible = entries[0].isIntersecting; if (tlVisible) updateTl(); }).observe(timeline);
    window.addEventListener("scroll", () => {
      if (tlVisible && !tlQueued) { tlQueued = true; requestAnimationFrame(updateTl); }
    }, { passive: true });
  }

  /* -----------------------------------------------
     20. Ring the bell (synthesised with Web Audio) & light a diya
  ----------------------------------------------- */
  let audioCtx = null;
  function ringBell() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t0 = audioCtx.currentTime;
      const master = audioCtx.createGain();
      master.gain.value = 0.32;
      master.connect(audioCtx.destination);
      // inharmonic partials of a brass temple bell, each with its own decay
      [[523, 1, 3.6], [1046, 0.45, 2.6], [1322, 0.35, 2.2], [1612, 0.25, 1.6], [2196, 0.18, 1.2], [3006, 0.1, 0.8]].forEach(([f, g, d]) => {
        const o = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(g, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(gain).connect(master);
        o.start(t0);
        o.stop(t0 + d + 0.05);
      });
    } catch (e) { /* audio unavailable: animation still plays */ }
  }

  const bell = $("#bellButton");
  bell?.addEventListener("click", () => {
    ringBell();
    bell.classList.remove("ringing");
    void bell.offsetWidth;
    bell.classList.add("ringing");
  });
  bell?.addEventListener("animationend", (e) => { if (e.animationName === "bellSwing") bell.classList.remove("ringing"); });

  const diya = $("#diyaButton");
  const diyaLabel = $("#diyaLabel");
  const diyaCount = $("#diyaCount");
  const readLit = () => { try { return Number(localStorage.getItem("dhabaleswara-diyas")) || 0; } catch (e) { return 0; } };
  const showCount = (n) => {
    if (diyaCount) diyaCount.textContent = n ? `You have lit ${n} ${n === 1 ? "diya" : "diyas"} for Baba Dhabaleswara.` : "";
  };
  showCount(readLit());
  diya?.addEventListener("click", () => {
    const lit = !diya.classList.contains("is-lit");
    diya.classList.toggle("is-lit", lit);
    diya.setAttribute("aria-pressed", String(lit));
    if (diyaLabel) diyaLabel.textContent = lit ? "Diya lit · Har Har Mahadev" : "Light a diya";
    if (lit) {
      const n = readLit() + 1;
      try { localStorage.setItem("dhabaleswara-diyas", String(n)); } catch (e) { /* storage unavailable */ }
      showCount(n);
      toast("Your diya is lit. Har Har Mahadev 🙏", "success");
    }
  });

  /* -----------------------------------------------
     21. Share
  ----------------------------------------------- */
  $("#shareButton")?.addEventListener("click", async () => {
    const data = { title: document.title, text: "Baba Dhabaleswara Mandira, Gurujanga, Khordha", url: location.href.split("#")[0] };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast("Link copied to clipboard", "success"); }
    } catch (e) { /* share cancelled */ }
  });

  /* -----------------------------------------------
     22. Misc
  ----------------------------------------------- */
  // Logo is hot-linked from the old site: show an Om mark if it fails to load
  $$("img.brand-logo").forEach((img) => {
    const fallback = () => {
      const span = document.createElement("span");
      span.className = "brand-logo brand-logo-fallback";
      span.setAttribute("aria-hidden", "true");
      span.textContent = "ॐ";
      img.replaceWith(span);
    };
    if (img.complete && img.naturalWidth === 0) fallback();
    else img.addEventListener("error", fallback, { once: true });
  });

  const year = $("#currentYear");
  if (year) year.textContent = String(new Date().getFullYear());

  $$('a[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
  /* -----------------------------------------------
     24. Seva request: date limits + live slot availability (IST)
  ----------------------------------------------- */
  const sevaForm = $("#sevaForm");
  const sevaDate = $("#sDate");
  const slotsBox = $("#sevaSlots");
  const slotSummary = $("#slotSummary");
  const IST_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
  const istDate = (offsetDays = 0) => IST_DATE.format(new Date(Date.now() + offsetDays * 86400000));
  const BASE_SLOTS = [[360, 420], [420, 480], [570, 630], [630, 690], [960, 1020], [1020, 1080], [1185, 1245]];
  // sevas performed with a temple ritual get that ritual's own slot; evening-only sevas start after 4 PM
  const SEVA_RULES = {
    "Rudra Abhisheka": { ritual: "rudra" },
    "Deepa Seva": { ritual: "sandhya", after: 960 },
  };

  function renderSlots() {
    if (!slotsBox || !sevaForm) return;
    const seva = sevaForm.querySelector('input[name="seva"]:checked')?.value || "";
    const rule = SEVA_RULES[seva] || {};
    const date = sevaDate?.value;
    const previous = sevaForm.querySelector('input[name="slot"]:checked')?.value;
    slotsBox.textContent = "";
    if (!date) {
      slotsBox.innerHTML = '<p class="slots-empty">Pick a date to see open slots.</p>';
      if (slotSummary) slotSummary.textContent = "Pick a date to see open slots";
      return;
    }
    const list = BASE_SLOTS.filter(([a]) => !rule.after || a >= rule.after).map(([start, end]) => ({ start, end, tag: "" }));
    const ritual = rule.ritual && rituals.find((r) => r.name.toLowerCase().includes(rule.ritual));
    if (ritual) list.unshift({ start: ritual.start, end: ritual.end, tag: `With ${ritual.name}`, withRitual: true });

    const today = date === istDate();
    const now = nowIST();
    let open = 0;
    list.forEach((slot) => {
      let reason = "";
      if (date < istDate()) reason = "Date has passed";
      else if (today && slot.start <= now + 60) reason = "Too soon today";
      else if (!slot.withRitual) {
        const clash = rituals.find((r) => slot.start < r.end && slot.end > r.start);
        if (clash) reason = clash.access === "closed" ? "Temple closed" : `During ${clash.name}`;
      }
      const label = `${fmt12(slot.start)} – ${fmt12(slot.end)}`;
      const wrap = document.createElement("label");
      wrap.className = "slot";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "slot";
      input.required = true;
      input.value = slot.tag ? `${label} (${slot.tag})` : label;
      input.disabled = !!reason;
      if (!reason && input.value === previous) input.checked = true;
      const span = document.createElement("span");
      span.textContent = label;
      const small = document.createElement("small");
      small.textContent = reason || slot.tag || "Available";
      span.appendChild(small);
      wrap.append(input, span);
      slotsBox.appendChild(wrap);
      if (!reason) open++;
    });
    const nice = new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    if (slotSummary) slotSummary.textContent = `${open} of ${list.length} slots open on ${nice}`;
    if (!open) {
      const p = document.createElement("p");
      p.className = "slots-empty";
      p.textContent = "No open slots on this date. Please choose another day, or call the helpdesk for festival-day sevas.";
      slotsBox.appendChild(p);
    }
  }

  if (sevaForm && sevaDate) {
    sevaDate.min = istDate();
    sevaDate.max = istDate(90);
    sevaDate.value = istDate(1);
    sevaForm.addEventListener("change", (e) => {
      if (e.target.name === "seva" || e.target === sevaDate) renderSlots();
    });
    sevaForm.addEventListener("reset", () => setTimeout(() => { sevaDate.value = istDate(1); renderSlots(); }));
    document.addEventListener("temple:rituals-updated", renderSlots);
    renderSlots();
  }
  $$("[data-seva]").forEach((link) => link.addEventListener("click", () => {
    const radio = sevaForm?.querySelector(`input[name="seva"][value="${CSS.escape(link.dataset.seva)}"]`);
    if (radio) { radio.checked = true; renderSlots(); }
  }));

  /* -----------------------------------------------
     25. FAQ: search with highlighting + topic filter
  ----------------------------------------------- */
  const faqSearch = $("#faqSearch");
  const faqItems = $$(".faq-item").map((item) => {
    const summary = item.querySelector("summary");
    const answer = item.querySelector("p");
    const textNode = [...summary.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    const q = document.createElement("span");
    q.textContent = textNode ? textNode.textContent.trim() : "";
    if (textNode) textNode.replaceWith(q);
    return { item, q, answer, qText: q.textContent, aText: answer.textContent, cat: item.dataset.cat };
  });
  let faqCat = "all";
  const escapeHtml = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function highlight(text, terms) {
    if (!terms.length) return escapeHtml(text);
    const re = new RegExp(`(${terms.map(escapeRe).join("|")})`, "gi");
    return text.split(re).map((part, i) => (i % 2 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part))).join("");
  }
  function filterFaq() {
    const raw = (faqSearch?.value || "").trim();
    const terms = raw.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
    let shown = 0;
    faqItems.forEach((f) => {
      const qText = inLang(f.qText);
      const aText = inLang(f.aText);
      const hay = `${qText} ${aText}`.toLowerCase();
      const ok = (faqCat === "all" || f.cat === faqCat) && terms.every((t) => hay.includes(t));
      f.item.hidden = !ok;
      f.q.innerHTML = highlight(qText, terms);
      f.answer.innerHTML = highlight(aText, terms);
      if (ok) shown++;
    });
    if (terms.length && shown <= 3) faqItems.forEach((f) => { if (!f.item.hidden) f.item.open = true; });
    const count = $("#faqCount");
    if (count) count.textContent = terms.length || faqCat !== "all" ? `${shown} result${shown === 1 ? "" : "s"}` : `${faqItems.length} questions`;
    const empty = $("#faqEmpty");
    if (empty) empty.hidden = shown > 0;
    const term = $("#faqEmptyTerm");
    if (term) term.textContent = raw ? `"${raw}"` : "this topic";
  }
  let faqTimer = 0;
  faqSearch?.addEventListener("input", () => { clearTimeout(faqTimer); faqTimer = setTimeout(filterFaq, 120); });
  $$("[data-faq-cat]").forEach((chip) => chip.addEventListener("click", () => {
    faqCat = chip.dataset.faqCat;
    $$("[data-faq-cat]").forEach((c) => {
      c.classList.toggle("is-active", c === chip);
      c.setAttribute("aria-pressed", String(c === chip));
    });
    filterFaq();
  }));
  if (faqItems.length) filterFaq();
  document.addEventListener("temple:lang", () => { if (faqItems.length) filterFaq(); });

  // send an unanswered question straight to the enquiry form
  function prefillEnquiry(question) {
    const sel = $("#fSubject");
    if (sel) { sel.value = "Other"; sel.dispatchEvent(new Event("change")); }
    if (message && question) { message.value = question; message.dispatchEvent(new Event("input")); }
    $("#contact")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    setTimeout(() => $("#fName")?.focus({ preventScroll: true }), reduceMotion ? 0 : 700);
  }
  $("#faqAskOffice")?.addEventListener("click", (e) => {
    e.preventDefault();
    prefillEnquiry(faqSearch?.value.trim() ? `Question: ${faqSearch.value.trim()}` : "");
  });

  /* -----------------------------------------------
     26. Support channel availability (helpdesk hours 6 AM – 9 PM IST)
  ----------------------------------------------- */
  function updateAvailability() {
    const now = nowIST();
    $$("[data-support-hours]").forEach((card) => {
      const badge = card.querySelector("[data-availability]");
      const m = /^(\d+)-(\d+)$/.exec(card.dataset.supportHours);
      if (!badge || !m) return;
      const open = Number(m[1]) * 60, close = Number(m[2]) * 60;
      const isOpen = now >= open && now < close;
      badge.classList.toggle("is-open", isOpen);
      badge.classList.toggle("is-closed", !isOpen);
      badge.textContent = isOpen ? `Available now · until ${fmt12(close)}` : `Closed · opens ${fmt12(open)} IST`;
    });
  }
  updateAvailability();
  setInterval(updateAvailability, 60_000);

  /* -----------------------------------------------
     27. Accessibility preferences (remembered; applied before paint in <head>)
  ----------------------------------------------- */
  const A11Y_KEY = "dhabaleswara-a11y";
  let a11y = {};
  try { a11y = JSON.parse(localStorage.getItem(A11Y_KEY) || "{}") || {}; } catch (e) { a11y = {}; }
  function applyA11y(save) {
    const set = (attr, val) => (val ? root.setAttribute(attr, val) : root.removeAttribute(attr));
    set("data-text-size", a11y.size || "");
    set("data-contrast", a11y.contrast ? "high" : "");
    set("data-motion", a11y.motion ? "reduce" : "");
    set("data-links", a11y.links ? "underline" : "");
    reduceMotion = motionQuery.matches || !!a11y.motion;
    $$("[data-a11y-size]").forEach((b) => b.setAttribute("aria-pressed", String((a11y.size || "") === b.dataset.a11ySize)));
    $$("[data-a11y-toggle]").forEach((c) => { c.checked = !!a11y[c.dataset.a11yToggle]; });
    if (save) {
      try { localStorage.setItem(A11Y_KEY, JSON.stringify(a11y)); } catch (e) { /* storage blocked */ }
    }
  }
  $$("[data-a11y-size]").forEach((b) => b.addEventListener("click", () => { a11y.size = b.dataset.a11ySize || undefined; applyA11y(true); }));
  $$("[data-a11y-toggle]").forEach((c) => c.addEventListener("change", () => {
    a11y[c.dataset.a11yToggle] = c.checked || undefined;
    applyA11y(true);
    if (c.dataset.a11yToggle === "motion") toast(c.checked ? "Motion and effects reduced" : "Motion restored. Reload to restart the 3D effects", "info");
  }));
  $("#a11yReset")?.addEventListener("click", () => { a11y = {}; applyA11y(true); toast("Accessibility settings reset", "info"); });
  applyA11y(false);

  /* -----------------------------------------------
     28. Seva Sahayak: temple assistant (rule-based, uses this page's own data)
  ----------------------------------------------- */
  const chatFab = $("#chatFab");
  const chatPanel = $("#chatPanel");
  const chatLog = $("#chatLog");
  const chatForm = $("#chatForm");
  const chatInput = $("#chatInput");
  const chatSugg = $("#chatSuggestions");
  const DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=20.196109,85.620378";
  const WHATSAPP = "https://wa.me/919337287145?text=Namaskar%2C%20I%20have%20a%20question%20about%20Baba%20Dhabaleswara%20Mandira.";
  const SUGGESTIONS = ["Is the temple open now?", "Ritual timings", "Book a seva", "How to reach", "Festivals", "Talk to a person"];
  let chatStarted = false;

  function goTo(sel) {
    return () => {
      setChat(false);
      $(sel)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    };
  }
  function addMsg(text, who = "bot", actions = []) {
    const m = document.createElement("div");
    m.className = `msg ${who}`;
    m.textContent = text;
    if (actions.length) {
      const row = document.createElement("div");
      row.className = "msg-actions";
      actions.forEach((a) => {
        let el;
        if (a.href) {
          el = document.createElement("a");
          el.href = a.href;
          if (/^https?:/.test(a.href)) { el.target = "_blank"; el.rel = "noopener noreferrer"; }
        } else {
          el = document.createElement("button");
          el.type = "button";
          el.addEventListener("click", a.run);
        }
        el.textContent = a.label;
        row.appendChild(el);
      });
      m.appendChild(row);
    }
    chatLog.appendChild(m);
    chatLog.scrollTop = chatLog.scrollHeight;
    return m;
  }
  function contactActions(question) {
    return [
      { label: "Call", href: "tel:+916755123456" },
      { label: "WhatsApp", href: WHATSAPP },
      { label: "Send to temple office", run: () => { setChat(false); prefillEnquiry(question ? `Question: ${question}` : ""); } },
    ];
  }
  const STOP = new Set("the a an is are was of to in on at for and or what when where how can i my me do does is it this that you your with about there any".split(" "));

  function answer(q) {
    const t = q.toLowerCase();
    const data = window.TEMPLE_DATA || {};
    const status = `${$("#liveStatusTitle")?.textContent || ""}. ${$("#liveStatusSub")?.textContent || ""}`.trim();

    if (/^(hi|hello|hey|namaskar|namaste|jai|har har|om)\b/.test(t)) {
      return ["Namaskar! Har Har Mahadev. Ask me about timings, rituals, sevas, festivals, directions or how to reach the temple office.", []];
    }
    if (/thank|dhanyabad|dhanyavad/.test(t)) return ["You are most welcome. May Baba Dhabaleswara bless you!", []];

    const fest = (data.festivals || []).find((f) => f.match.some((m) => t.includes(m)));
    if (fest) {
      return [`${fest.name} (${fest.season})\n${fest.lead || ""}`, [
        { label: "Read more", run: () => { setChat(false); openFestival(fest.name); } },
        { label: "All festivals", run: goTo("#festivals") },
      ]];
    }
    const ritual = rituals.find((r) => {
      const info = data.findRitual ? data.findRitual(r.name) : null;
      return (info && info.match.some((m) => t.includes(m))) || t.includes(r.name.toLowerCase());
    });
    if (ritual) {
      const access = ritual.access === "public" ? "Devotees can attend." : ritual.access === "closed" ? "The temple doors are closed during this time." : "This ritual is performed by the clergy only.";
      return [`${ritual.name} is from ${fmt12(ritual.start)} to ${fmt12(ritual.end)} IST. ${access}`, [
        { label: "Ritual details", run: () => { setChat(false); openRitual(ritual.tr); } },
        { label: "Full schedule", run: goTo("#rituals") },
      ]];
    }
    if (/festival|parba|utsav|celebrat|calendar/.test(t)) {
      const list = (data.festivals || []).map((f) => `• ${f.name}: ${f.season}`).join("\n");
      return [`The temple celebrates "Bāra Māsare Tera Parba", thirteen festivals in twelve months, including:\n${list}`, [{ label: "Festival calendar", run: goTo("#festivals") }]];
    }
    if (/seva|pooja|puja|abhishek|book|archana|deepa|annadan|offering|bilwa|bel/.test(t)) {
      return ["You can request Rudra Abhisheka, Archana, Bilwa Patra, Deepa Seva, Annadana or a festival seva. Pick a date and an open time slot, and the temple office will confirm with a reference number.", [
        { label: "Request a seva", run: goTo("#seva") },
      ]];
    }
    if (/donat|contribut|dakshina|give money/.test(t)) {
      return ["Thank you for supporting the temple. Donations are accepted on the official temple website, or in person at the temple counter.", [
        { label: "Official website", href: "https://www.dhabaleswarmandira.com/" },
      ]];
    }
    if (/reach|direction|location|where|map|address|route|bus|train|rail|airport|station|distance|far|parking|park/.test(t)) {
      return ["The temple is in Gurujanga, near Khordha town, Odisha.\n• Rail: Khordha Road Jn (Jatni), about 10 km\n• Air: Bhubaneswar airport, about 30 km\n• Road: Khordha is on NH-16; autos run from the bus stand.", [
        { label: "Get directions", href: DIRECTIONS },
        { label: "How to reach", run: goTo("#visit") },
      ]];
    }
    if (/nearby|near by|around|other temple|lingaraj|chilika|barunei|atri|sightseeing/.test(t)) {
      return ["Nearby places worth visiting: Maa Barunei Temple and Hill (≈ 4 km), Lingaraj Temple in Bhubaneswar (≈ 30 km), Atri Hot Spring (≈ 35 km) and Chilika Lake (≈ 75 km).", [{ label: "Nearby places", run: goTo("#nearby") }]];
    }
    if (/legend|history|story|patala|white lord|dhabal|old is|built/.test(t)) {
      return ["Baba Dhabaleswara, the White Lord, is worshipped here as a rare Patala Phita Shivalinga, one that rose from the earth itself, with over two centuries of devotion around it.", [{ label: "Read the legend", run: goTo("#legend") }]];
    }
    if (/open|close|closed|timing|time|hour|darshan|today|now|schedule|when/.test(t)) {
      const list = rituals.filter((r) => r.access !== "closed").map((r) => `• ${fmt12(r.start)}  ${r.name}${r.access === "clergy" ? " (clergy only)" : ""}`).join("\n");
      return [`${status}\n\nToday's rituals (IST):\n${list}\n\nDoors are closed for Pahada, 1:00–4:00 PM.`, [{ label: "View schedule", run: goTo("#rituals") }]];
    }
    if (/contact|phone|call|number|whatsapp|email|mail|human|person|talk|office|complain|support|staff/.test(t)) {
      const now = nowIST();
      const open = now >= 360 && now < 1260;
      return [`The temple helpdesk is ${open ? "available now" : "closed now (opens at 6:00 AM IST)"}.\nPhone: +91 6755 123456\nWhatsApp: +91 93372 87145\nEmail: support@dhabaleswaramandir.in`, contactActions("")];
    }

    // fall back to the FAQ on this page
    const words = t.split(/[^a-z]+/).filter((w) => w.length > 2 && !STOP.has(w));
    let best = null, bestScore = 0;
    faqItems.forEach((f) => {
      const hay = `${f.qText} ${f.qText} ${f.aText}`.toLowerCase();
      const score = words.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0);
      if (score > bestScore) { best = f; bestScore = score; }
    });
    if (best && (bestScore >= 2 || (bestScore >= 1 && words.length <= 2))) {
      return [`${best.qText}\n${best.aText}`, [{ label: "Open in FAQ", run: () => {
        setChat(false);
        best.item.hidden = false;
        best.item.open = true;
        best.item.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      } }]];
    }
    return ["I am not sure about that yet. The temple office will be happy to help you:", contactActions(q)];
  }

  function ask(q) {
    const text = q.trim();
    if (!text) return;
    addMsg(text, "user");
    const typing = document.createElement("div");
    typing.className = "msg bot typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    chatLog.appendChild(typing);
    chatLog.scrollTop = chatLog.scrollHeight;
    setTimeout(() => {
      typing.remove();
      const [reply, actions] = answer(text);
      addMsg(reply, "bot", actions);
    }, reduceMotion ? 50 : 550);
  }

  function setChat(open) {
    if (!chatPanel || !chatFab) return;
    chatPanel.hidden = !open;
    document.body.classList.toggle("chat-open", open);
    chatFab.setAttribute("aria-expanded", String(open));
    chatFab.setAttribute("aria-label", open ? "Close the temple assistant" : "Open the temple assistant");
    if (open) {
      $("#chatBadge")?.setAttribute("hidden", "");
      if (!chatStarted) {
        chatStarted = true;
        const status = `${$("#liveStatusTitle")?.textContent || ""} (${$("#liveStatusSub")?.textContent || ""})`;
        addMsg(`Namaskar! I am Seva Sahayak, the temple assistant.\n${status}\nHow can I help you today?`);
        SUGGESTIONS.forEach((s) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = s;
          b.addEventListener("click", () => ask(s));
          chatSugg.appendChild(b);
        });
      }
      setTimeout(() => chatInput?.focus(), 50);
    }
  }
  chatFab?.addEventListener("click", () => setChat(chatPanel.hidden));
  $("#chatClose")?.addEventListener("click", () => { setChat(false); chatFab?.focus(); });
  chatPanel?.addEventListener("keydown", (e) => { if (e.key === "Escape") { setChat(false); chatFab?.focus(); } });
  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    ask(chatInput.value);
    chatInput.value = "";
  });
  $$("[data-open-chat]").forEach((b) => b.addEventListener("click", () => {
    setChat(true);
    if (b.hasAttribute("data-chat-ask") && faqSearch?.value.trim()) ask(faqSearch.value);
  }));

  /* -----------------------------------------------
     29. Works offline + installable (service worker, install prompt, connection toasts)
  ----------------------------------------------- */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { /* optional */ }));
  }
  let installEvent = null;
  const installBtn = $("#installApp");
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvent = e;
    if (installBtn) installBtn.hidden = false;
  });
  installBtn?.addEventListener("click", async () => {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice.catch(() => null);
    installEvent = null;
    installBtn.hidden = true;
  });
  /* -----------------------------------------------
     30. Copy-to-clipboard buttons (email address etc.)
  ----------------------------------------------- */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      toast(`Copied ${b.dataset.copy}`, "success");
    } catch (e) {
      toast(b.dataset.copy, "info"); // clipboard blocked: at least show it
    }
  }));

  window.addEventListener("offline", () => toast("You are offline. Saved timings and pages are still available.", "info"));
  window.addEventListener("online", () => toast("Back online", "success"));
})();

