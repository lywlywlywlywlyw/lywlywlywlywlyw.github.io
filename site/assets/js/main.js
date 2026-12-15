/*!
 * Yiwei Liu — personal website
 * Vanilla JS only: language / theme / style switches, reveal animation, print.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;
  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var langToggle = document.getElementById("lang-toggle");
  var themeToggle = document.getElementById("theme-toggle");
  var themeColor = document.getElementById("theme-color");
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

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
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

  function updateThemeColor() {
    if (!themeColor) return;
    var dark = currentTheme() === "dark";
    var color = dark ? "#121514" : "#fbfbf8";
    themeColor.setAttribute("content", color);
  }

  function updateUi() {
    var lang = currentLang();
    var dark = currentTheme() === "dark";

    if (langToggle) {
      langToggle.textContent = lang === "zh" ? "EN" : "中文";
      langToggle.setAttribute("aria-label", lang === "zh" ? "切换为英文" : "Switch to Chinese");
      langToggle.title = lang === "zh" ? "Switch to English" : "切换到中文";
    }

    if (themeToggle) {
      var themeLabel;
      var themeAria;
      if (lang === "zh") {
        themeLabel = dark ? "浅色" : "深色";
        themeAria = dark ? "切换为浅色模式" : "切换为深色模式";
      } else {
        themeLabel = dark ? "Light" : "Dark";
        themeAria = dark ? "Switch to light mode" : "Switch to dark mode";
      }
      themeToggle.textContent = themeLabel;
      themeToggle.setAttribute("aria-label", themeAria);
      themeToggle.title = themeAria;
    }

    updateTitle();
    updateThemeColor();
  }

  function applyLang(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    save("lang", lang);
    updateUi();
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    save("theme", theme);
    updateUi();
  }

  if (langToggle) {
    langToggle.addEventListener("click", function () {
      applyLang(currentLang() === "zh" ? "en" : "zh");
    });
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }

  printButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      window.print();
    });
  });

  /* Keep multiple open tabs in sync. */
  window.addEventListener("storage", function (event) {
    if (event.key === "lang" && (event.newValue === "zh" || event.newValue === "en")) {
      applyLang(event.newValue);
    }
    if (event.key === "theme" && (event.newValue === "light" || event.newValue === "dark")) {
      applyTheme(event.newValue);
    }
  });

  /* Reveal only elements that are below the fold, and only after JS is ready.
     If JS fails, everything stays visible. */
  function initReveal() {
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

  /* Persist the effective values (also captures ?lang=, ?theme= URLs). */
  save("lang", currentLang());
  save("theme", currentTheme());
  updateUi();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReveal);
  } else {
    initReveal();
  }
})();
