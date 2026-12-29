// Site interactions and motion. Motion (motion.dev) is the animation engine,
// loaded as a pinned ES module so the site needs no bundler.
// Interactive controls (menu, filters, galleries) run immediately; Motion loads
// in parallel and only adds animation, so a slow or blocked CDN breaks nothing.
const MOTION_URL = "https://cdn.jsdelivr.net/npm/motion@15.0.3/+esm";

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let M = null; // Motion module once loaded
const motionOn = () => M !== null && root.classList.contains("motion-ok") && !reduceMotion;

// Shared motion tokens: one easing and a small set of durations.
const EASE = [0.22, 1, 0.36, 1];
const DUR = { fast: 0.25, base: 0.6, slow: 0.9 };

/* ------------------------------------------------------------------ */
/* Footer year                                                         */
/* ------------------------------------------------------------------ */
const yearEl = document.getElementById("currentYear");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* ------------------------------------------------------------------ */
/* Navigation: active section and mobile menu                          */
/* ------------------------------------------------------------------ */
const navLinks = Array.from(document.querySelectorAll("#nav-links .nav-link"));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (sections.length) {
  const setActive = (id) => {
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${id}`) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => observer.observe(s));
}

const menuToggle = document.getElementById("menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");

function setMenu(open) {
  if (!menuToggle || !mobileMenu) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuToggle.querySelector(".menu-open")?.classList.toggle("hidden", open);
  menuToggle.querySelector(".menu-close")?.classList.toggle("hidden", !open);
  if (open) {
    mobileMenu.classList.remove("hidden");
    if (motionOn()) {
      M.animate(mobileMenu, { opacity: [0, 1], y: [-8, 0] }, { duration: DUR.fast, ease: EASE });
      M.animate(mobileMenu.querySelectorAll("li"), { opacity: [0, 1], x: [-8, 0] }, { duration: DUR.fast, delay: M.stagger(0.03) });
    }
  } else {
    mobileMenu.classList.add("hidden");
  }
}

menuToggle?.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
mobileMenu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});
window.matchMedia("(min-width: 1024px)").addEventListener("change", (e) => e.matches && setMenu(false));

/* ------------------------------------------------------------------ */
/* Pointer spotlight on panels (CSS variables only, no layout work)    */
/* ------------------------------------------------------------------ */
if (window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".spotlight").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

/* ------------------------------------------------------------------ */
/* Project galleries: previous / next controls and position counter    */
/* ------------------------------------------------------------------ */
document.querySelectorAll(".gallery-wrap").forEach((wrap) => {
  const track = wrap.querySelector(".gallery");
  const items = track ? Array.from(track.children) : [];
  if (!track || items.length < 2) return;

  const controls = document.createElement("div");
  controls.className = "absolute bottom-3 right-3 flex items-center gap-2";
  controls.innerHTML = `
    <span class="label rounded bg-ink/80 px-2 py-1 text-xs text-darktext backdrop-blur" aria-hidden="true"><span data-pos>1</span> / ${items.length}</span>
    <button type="button" class="gallery-btn" data-dir="-1" aria-label="Previous image">
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </button>
    <button type="button" class="gallery-btn" data-dir="1" aria-label="Next image">
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </button>`;
  wrap.appendChild(controls);

  const pos = controls.querySelector("[data-pos]");
  const prev = controls.querySelector('[data-dir="-1"]');
  const next = controls.querySelector('[data-dir="1"]');

  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const update = () => {
    const i = index();
    pos.textContent = String(i + 1);
    prev.disabled = i <= 0;
    next.disabled = i >= items.length - 1;
  };

  controls.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-dir]");
    if (!btn) return;
    const target = Math.min(items.length - 1, Math.max(0, index() + Number(btn.dataset.dir)));
    track.scrollTo({ left: target * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
  });

  let ticking = false;
  track.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    },
    { passive: true }
  );

  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      (e.key === "ArrowRight" ? next : prev).click();
    }
  });

  update();
});

/* ------------------------------------------------------------------ */
/* Project filters                                                     */
/* ------------------------------------------------------------------ */
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const projects = Array.from(document.querySelectorAll("#project-grid .project"));
const filterStatus = document.getElementById("filter-status");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

    const shown = [];
    projects.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.hidden = !match;
      if (match) shown.push(card);
    });

    if (motionOn() && shown.length) {
      M.animate(shown, { opacity: [0, 1], y: [12, 0], scale: [0.98, 1] }, { duration: 0.4, delay: M.stagger(0.05), ease: EASE });
    }
    if (filterStatus) {
      filterStatus.textContent = `Showing ${shown.length} project${shown.length === 1 ? "" : "s"}${filter === "all" ? "" : ` in ${btn.textContent.trim()}`}.`;
    }
  });
});

/* ------------------------------------------------------------------ */
/* Hero matrix field (kept from the original site, calmer and cheaper) */
/* ------------------------------------------------------------------ */
const canvas = document.getElementById("matrix-canvas");
if (canvas && !reduceMotion && canvas.offsetParent !== null) {
  const ctx = canvas.getContext("2d");
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-/~{}[]|".split("");
  const fontSize = 13;
  let drops = [];
  let running = false;
  let last = 0;
  let frame = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drops = Array.from({ length: Math.ceil(canvas.clientWidth / fontSize) }, () => Math.random() * -40);
  };

  const draw = (t) => {
    if (!running) return;
    frame = requestAnimationFrame(draw);
    if (t - last < 60) return; // about 16 fps is plenty for this effect
    last = t;
    ctx.fillStyle = "rgba(14, 19, 29, 0.12)";
    ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.fillStyle = "#00DCFF";
    ctx.font = `${fontSize}px "Share Tech Mono", monospace`;
    for (let i = 0; i < drops.length; i++) {
      ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > canvas.clientHeight && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  };

  const start = () => {
    if (running) return;
    running = true;
    frame = requestAnimationFrame(draw);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(frame);
  };

  resize();
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  // Run only while the hero is on screen and the tab is visible.
  new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? start() : stop()));
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (canvas.getBoundingClientRect().bottom > 0) start();
  });
}

/* ------------------------------------------------------------------ */
/* Load Motion, then add animation                                      */
/* ------------------------------------------------------------------ */
import(MOTION_URL)
  .then((mod) => {
    M = mod;
    window.__motionReady = true;
    initMotion();
  })
  .catch(() => {
    // No animation engine: make sure nothing stays hidden.
    root.classList.remove("motion-ok");
    document.querySelectorAll("[data-reveal]").forEach((el) => (el.style.opacity = "1"));
    const tp = document.querySelector(".timeline-progress");
    if (tp) tp.style.transform = "none";
  });

function initMotion() {
  const motionOk = motionOn();

  /* ------------------------------------------------------------------ */
  /* Hero entrance                                                       */
  /* ------------------------------------------------------------------ */
  // Only when Motion arrives early; a late entrance would hide text the
  // visitor is already reading.
  if (motionOk && performance.now() < 1200 && window.scrollY < 40) {
    M.animate(".hero-item", { opacity: [0, 1], y: [18, 0] }, { duration: DUR.base, delay: M.stagger(0.08), ease: EASE });
    M.animate(".hero-portrait", { opacity: [0, 1], scale: [0.96, 1] }, { duration: DUR.slow, delay: 0.15, ease: EASE });
  }

  /* ------------------------------------------------------------------ */
  /* Scroll-triggered reveals                                            */
  /* ------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll("[data-reveal]");

  if (motionOk) {
    M.inView(
      revealTargets,
      (el) => {
        if (el.hasAttribute("data-stagger")) {
          // Container stays in place; its children enter in sequence.
          el.style.opacity = "1";
          const children = Array.from(el.children).filter((c) => !c.hidden);
          M.animate(children, { opacity: [0, 1], y: [24, 0] }, { duration: DUR.base, delay: M.stagger(0.06), ease: EASE });
        } else {
          M.animate(el, { opacity: [0, 1], y: [24, 0] }, { duration: DUR.base, ease: EASE });
        }
      },
      { margin: "0px 0px -10% 0px" }
    );
  } else {
    revealTargets.forEach((el) => (el.style.opacity = "1"));
  }

  /* ------------------------------------------------------------------ */
  /* Scroll-linked: progress bar, header elevation, timeline line        */
  /* ------------------------------------------------------------------ */
  const progressBar = document.getElementById("scroll-progress");
  const header = document.getElementById("site-header");

  if (progressBar) {
    M.scroll(M.animate(progressBar, { scaleX: [0, 1] }, { ease: "linear" }));
  }

  if (header) {
    let elevated = false;
    M.scroll((_, info) => {
      const next = info.y.current > 8;
      if (next !== elevated) {
        elevated = next;
        header.classList.toggle("shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]", elevated);
      }
    });
  }

  const timeline = document.getElementById("timeline");
  const timelineProgress = timeline?.querySelector(".timeline-progress");
  if (timeline && timelineProgress) {
    if (motionOk) {
      M.scroll(M.animate(timelineProgress, { scaleY: [0, 1] }, { ease: "linear" }), {
        target: timeline,
        offset: ["start 75%", "end 60%"],
      });
    } else {
      timelineProgress.style.transform = "none";
    }
  }

  /* ------------------------------------------------------------------ */
  /* Micro-interactions: disclosure content and product card hover       */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll("details.more").forEach((d) => {
    d.addEventListener("toggle", () => {
      const body = d.querySelector(":scope > :not(summary)");
      if (d.open && body && motionOn()) {
        M.animate(body, { opacity: [0, 1], y: [-6, 0] }, { duration: DUR.fast, ease: EASE });
      }
    });
  });

  // hover() ignores emulated hover on touch screens.
  if (motionOk) {
    M.hover(".product", (card) => {
      M.animate(card, { y: -3 }, { duration: DUR.fast, ease: EASE });
      return () => M.animate(card, { y: 0 }, { duration: 0.18, ease: EASE });
    });
  }
}

