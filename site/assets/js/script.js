/*!
 * Yiwei Liu 鈥?personal website 路 cyberpunk theme
 * Vanilla JS only: language toggle, fixed-header scroll state, reveal animation, print.
 * Theme is always dark (the cyberpunk base); no theme switch needed.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;

  var langToggle = document.getElementById("lang-toggle");
  var header = document.querySelector(".site-header");
  var printButtons = Array.prototype.slice.call(document.querySelectorAll("[data-print]"));

  var titleZh = body.getAttribute("data-title-zh");
  var titleEn = body.getAttribute("data-title-en");

  /* Mark each language block so screen readers use the right pronunciation. */
  Array.prototype.forEach.call(document.querySelectorAll(".lang-zh"), function (el) {
    el.setAttribute("lang", "zh-CN");
  });
  Array.prototype.forEach.call(document.querySelectorAll(".lang-en"), function (el) {
    el.setAttribute("lang", "en");
  });

  function currentLang() {
    return root.getAttribute("data-lang") === "en" ? "en" : "zh";
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      /* localStorage can be disabled; the site still works for this visit. */
    }
  }

  function updateTitle() {
    if (!titleZh || !titleEn) return;
    document.title = currentLang() === "zh" ? titleZh : titleEn;
  }

  function updateUi() {
    var lang = currentLang();

    if (langToggle) {
      langToggle.textContent = lang === "zh" ? "EN" : "涓枃";
      langToggle.setAttribute("aria-label", lang === "zh" ? "鍒囨崲涓鸿嫳鏂? : "Switch to Chinese");
      langToggle.title = lang === "zh" ? "Switch to English" : "鍒囨崲鍒颁腑鏂?;
    }

    updateTitle();
  }

  function applyLang(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    save("lang", lang);
    updateUi();
  }

  if (langToggle) {
    langToggle.addEventListener("click", function () {
      applyLang(currentLang() === "zh" ? "en" : "zh");
    });
  }

  printButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      window.print();
    });
  });

  /* Fixed header deepens once the page scrolls past the hero top. */
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();

  /* Keep multiple open tabs in sync. */
  window.addEventListener("storage", function (event) {
    if (event.key === "lang" && (event.newValue === "zh" || event.newValue === "en")) {
      applyLang(event.newValue);
    }
  });

  /* Reveal only elements that are below the fold, and only after JS is ready.
     If JS fails, everything stays visible. */
  function initReveal() {
    var reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    var elements = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!elements.length) return;

    var viewport = window.innerHeight || 800;
    var observer = new IntersectionObserver(
      function (entries, instance) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          instance.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );

    elements.forEach(function (element) {
      if (element.getBoundingClientRect().top > viewport * 0.92) {
        element.classList.add("reveal-pending");
        observer.observe(element);
      }
    });
  }

  /* Footer year. */
  Array.prototype.forEach.call(document.querySelectorAll("[data-current-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* Persist the effective language (also captures ?lang= URLs). */
  var params = new URLSearchParams(window.location.search);
  var langParam = params.get("lang");
  if (langParam === "zh" || langParam === "en") {
    save("lang", langParam);
    root.setAttribute("data-lang", langParam);
    root.setAttribute("lang", langParam === "zh" ? "zh-CN" : "en");
  }

  updateUi();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReveal);
  } else {
    initReveal();
  }
})();
