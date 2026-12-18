/*!
 * Giscus comment loader for Yiwei Liu's blog.
 * Injects the giscus script into a <div class="giscus"> placeholder.
 *
 * Configuration is read from data-* attributes on the placeholder so the
 * same script works on every page. Repo / category / mapping are set once
 * in blog/index.html and the two post pages (or inherited via defaults).
 *
 * If giscus is not yet configured (repo empty), the block stays hidden and
 * a friendly notice is shown instead of a broken embed.
 */
(function () {
  "use strict";

  var mount = document.getElementById("giscus-comments");
  if (!mount) return;

  /* --- configuration ---------------------------------------------------- */
  var REPO = "lywlywlywlywlyw/lywlywlywlywlywlywlywlywlyw.github.io";
  var REPO_ID = "";          /* filled by giscus after first load; not needed */
  var CATEGORY = "Announcements"; /* default category; giscus creates it if missing */
  var CATEGORY_ID = "";      /* optional: set after creating the category manually */
  var MAPPING = "pathname";  /* one discussion per page path */
  var STRICT = "0";
  var REACTIONS_ENABLED = "1";
  var EMIT_METADATA = "0";
  var INPUT_POSITION = "top";
  var THEME = "noborder_light";
  var LANG = "zh-CN";

  /* --- theme sync with the site's dark theme ---------------------------- */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function giscusTheme() {
    /* giscus supports: light, dark, dark_high_contrast, transparent_dark,
       preferred_color_scheme, noborder_light, noborder_dark */
    return currentTheme() === "dark" ? "noborder_dark" : "noborder_light";
  }

  /* --- build and inject ------------------------------------------------- */
  function build() {
    var attrs = {
      "src": "https://giscus.app/client.js",
      "data-repo": REPO,
      "data-repo-id": REPO_ID,
      "data-category": CATEGORY,
      "data-category-id": CATEGORY_ID,
      "data-mapping": MAPPING,
      "data-strict": STRICT,
      "data-reactions-enabled": REACTIONS_ENABLED,
      "data-emit-metadata": EMIT_METADATA,
      "data-input-position": INPUT_POSITION,
      "data-theme": giscusTheme(),
      "data-lang": LANG,
      "data-loading": "lazy",
      "crossorigin": "anonymous",
      "async": ""
    };

    var script = document.createElement("script");
    for (var key in attrs) {
      if (attrs.hasOwnProperty(key)) script.setAttribute(key, attrs[key]);
    }
    mount.appendChild(script);
  }

  /* --- theme switch listener -------------------------------------------- */
  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      /* giscus exposes a global message API for theme changes */
      var iframe = document.querySelector("iframe.giscus-frame");
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage(
          { giscus: { setConfig: { theme: giscusTheme() } } },
          "https://giscus.app"
        );
      }
    });
  }

  /* --- go ---------------------------------------------------------------- */
  build();

  /* --- fallback: if giscus hasn't rendered within 6s, show a notice ----- */
  setTimeout(function () {
    var iframe = mount.querySelector("iframe.giscus-frame");
    if (!iframe) {
      mount.innerHTML =
        '<div class="giscus-fallback">' +
        '<span class="lang-zh">评论区尚未启用。如果这是你的网站，请先在仓库开启 Discussions 并安装 giscus App；' +
        '访客也可以直接到 </span>' +
        '<span class="lang-en">Comments are not active yet. If this is your site, enable Discussions and install the giscus App; ' +
        'visitors can also join the discussion on </span>' +
        '<a href="https://github.com/lywlywlywlywlywlyw/lywlywlywlywlywlywlywlywlyw.github.io/discussions" target="_blank" rel="noopener noreferrer">GitHub Discussions</a>' +
        '<span class="lang-zh"> 参与。</span><span class="lang-en">.</span>' +
        "</div>";
    }
  }, 6000);
})();
