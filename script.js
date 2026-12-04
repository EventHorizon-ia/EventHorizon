(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const introOverlay = document.getElementById("intro-overlay");
  const introCanvas = document.getElementById("intro-canvas");
  const skipIntroBtn = document.getElementById("skip-intro");
  const replayIntroBtn = document.getElementById("replay-intro");

  let introController = null;
  let fallbackTimer = null;
  let watchdogTimer = null;

  function markIntroSeen() {
    try {
      window.sessionStorage.setItem("eh_intro_seen", "1");
    } catch (_err) {
      // Ignore storage restrictions
    }
  }

  function finishIntro() {
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    if (watchdogTimer) {
      clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
    if (introController) {
      introController.dispose();
      introController = null;
    }

    markIntroSeen();
    root.classList.remove("intro-active");
    root.classList.add("intro-done");

    if (introOverlay) {
      introOverlay.classList.add("is-complete");
      introOverlay.setAttribute("aria-hidden", "true");
    }
  }

  function runFallbackIntro() {
    if (!introOverlay) {
      finishIntro();
      return;
    }
    introOverlay.classList.add("is-fallback");
    setTimeout(() => introOverlay.classList.add("show-brand"), 1800);
    setTimeout(() => introOverlay.classList.add("show-slogan"), 2300);
    fallbackTimer = setTimeout(finishIntro, 3800);
  }

  async function launchIntro() {
    if (!introOverlay || !introCanvas || reduceMotion.matches) {
      finishIntro();
      return;
    }

    root.classList.remove("intro-skipped", "intro-done");
    root.classList.add("intro-active");
    introOverlay.classList.remove("is-complete", "is-fallback", "show-brand", "show-slogan");
    introOverlay.removeAttribute("aria-hidden");

    // Safety guard so visitors are never trapped if loading stalls
    watchdogTimer = setTimeout(finishIntro, 12000);

    try {
      const { startIntro3D } = await import("./js/intro3d.js");
      if (!root.classList.contains("intro-active")) return;

      introController = startIntro3D(introCanvas, {
        onShowBrand: () => {
          if (introOverlay) introOverlay.classList.add("show-brand");
        },
        onShowSlogan: () => {
          if (introOverlay) introOverlay.classList.add("show-slogan");
        },
        onComplete: finishIntro,
        onError: () => {
          runFallbackIntro();
        }
      });
    } catch (_err) {
      runFallbackIntro();
    }
  }

  if (root.classList.contains("intro-active")) {
    launchIntro();
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener("click", finishIntro);
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener("click", () => {
      if (reduceMotion.matches) return;
      window.scrollTo({ top: 0, behavior: "instant" });
      launchIntro();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && root.classList.contains("intro-active")) {
      finishIntro();
    }
  });

  // =========================================================================
  // Mobile Navigation
  // =========================================================================

  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primary-nav");

  if (menuToggle && primaryNav) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      primaryNav.classList.remove("is-open");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      primaryNav.classList.toggle("is-open", !isOpen);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (
        primaryNav.classList.contains("is-open") &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.matchMedia("(min-width: 769px)").addEventListener("change", closeMenu);
  }

  // =========================================================================
  // Interactive Approach Steps
  // =========================================================================

  const approachSteps = Array.from(document.querySelectorAll(".approach-step"));
  const progressBar = document.getElementById("approach-progress-bar");

  function selectApproachStep(index) {
    if (!approachSteps.length) return;
    approachSteps.forEach((step, idx) => {
      const active = idx === index;
      step.classList.toggle("is-active", active);
      const btn = step.querySelector(".step-trigger");
      if (btn) btn.setAttribute("aria-expanded", String(active));
    });
    if (progressBar) {
      const pct = ((index + 1) / approachSteps.length) * 100;
      progressBar.style.width = `${pct}%`;
    }
  }

  approachSteps.forEach((step, idx) => {
    const btn = step.querySelector(".step-trigger");
    if (!btn) return;
    btn.addEventListener("click", () => selectApproachStep(idx));
  });

  // =========================================================================
  // Scroll-Triggered Section Reveals
  // =========================================================================

  let revealObserver = null;
  const revealTargets = Array.from(document.querySelectorAll(".reveal"));

  function setupReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      root.classList.remove("motion-ready");
      revealTargets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    root.classList.add("motion-ready");
    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -4% 0px" }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  setupReveals();
  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", () => {
      if (reduceMotion.matches && root.classList.contains("intro-active")) {
        finishIntro();
      }
      setupReveals();
    });
  }

  // =========================================================================
  // Footer Year
  // =========================================================================

  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
