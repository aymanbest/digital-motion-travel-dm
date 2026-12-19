/*!
 * Digital Motion demo kit — injected into every demonstration website.
 *  - a discreet banner: "demo" label, back to Digital Motion, get this website on WhatsApp
 *  - blocks any form submission or request that would send data off the page
 * Configuration comes from window.DM_DEMO, written next to this file at build time.
 */
(function () {
  "use strict";

  var cfg = window.DM_DEMO;
  if (!cfg) return;

  /* ---------- 1. Never send visitor data anywhere ---------------------- */

  var lang = (function () {
    var l = (navigator.language || "fr").toLowerCase();
    if (l.indexOf("ar") === 0) return "ar";
    if (l.indexOf("en") === 0) return "en";
    return "fr";
  })();

  var T = {
    fr: {
      label: "Site de démonstration",
      short: "Démo",
      by: "par Digital Motion",
      back: "Retour à Digital Motion",
      get: "Obtenir ce site",
      hide: "Réduire le bandeau",
      show: "Afficher le bandeau Digital Motion",
      blocked: "Site de démonstration : aucune donnée n’a été envoyée.",
      msg: "Bonjour Digital Motion, j'ai vu le site de démonstration « {name} » ({niche}, {id}). J'aimerais un site similaire pour mon activité.",
    },
    en: {
      label: "Demonstration website",
      short: "Demo",
      by: "by Digital Motion",
      back: "Back to Digital Motion",
      get: "Get this website",
      hide: "Minimise the banner",
      show: "Show the Digital Motion banner",
      blocked: "Demonstration website: nothing was sent.",
      msg: "Hello Digital Motion, I saw the \"{name}\" demo site ({niche}, {id}). I'd like a similar website for my business.",
    },
    ar: {
      label: "موقع تجريبي",
      short: "تجريبي",
      by: "من Digital Motion",
      back: "العودة إلى Digital Motion",
      get: "احصل على هذا الموقع",
      hide: "تصغير الشريط",
      show: "إظهار شريط Digital Motion",
      blocked: "موقع تجريبي: لم يتم إرسال أي بيانات.",
      msg: "مرحباً Digital Motion، رأيت الموقع التجريبي «{name}» ({niche}، {id}). أرغب في موقع مشابه لنشاطي.",
    },
  }[lang];

  function isExternal(url) {
    try {
      return new URL(url, location.href).origin !== location.origin;
    } catch (e) {
      return false;
    }
  }

  var toastTimer;
  function toast(text) {
    var el = document.getElementById("dm-demo-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "dm-demo-toast";
      el.setAttribute("role", "status");
      el.style.cssText =
        "position:fixed;z-index:2147483647;left:50%;top:18px;transform:translateX(-50%);" +
        "max-width:calc(100vw - 32px);padding:10px 16px;border-radius:12px;background:#101828;" +
        "color:#f6f2ea;font:500 14px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;" +
        "box-shadow:0 12px 32px rgba(0,0,0,.25);transition:opacity .25s";
      (document.body || document.documentElement).appendChild(el);
    }
    el.textContent = text;
    el.style.opacity = "1";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.style.opacity = "0";
    }, 3200);
  }

  // Requests that would send data to another site never leave the page.
  var nativeFetch = window.fetch;
  if (nativeFetch) {
    window.fetch = function (input, init) {
      var url = typeof input === "string" ? input : input && input.url;
      var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
      if (method !== "GET" && url && isExternal(url)) {
        toast(T.blocked);
        return Promise.resolve(
          new Response(JSON.stringify({ ok: true, demo: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      return nativeFetch.apply(this, arguments);
    };
  }

  var nativeOpen = XMLHttpRequest.prototype.open;
  var nativeSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__dmBlocked = String(method).toUpperCase() !== "GET" && isExternal(url);
    return nativeOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    if (this.__dmBlocked) {
      toast(T.blocked);
      return;
    }
    return nativeSend.apply(this, arguments);
  };

  // A plain form posting to another site is stopped before it navigates.
  document.addEventListener(
    "submit",
    function (event) {
      var form = event.target;
      if (form && form.tagName === "FORM" && form.getAttribute("action") && isExternal(form.action)) {
        event.preventDefault();
        toast(T.blocked);
      }
    },
    true,
  );

  /* ---------- 2. The banner ------------------------------------------- */

  var capture =
    window.__DM_CAPTURE__ === true || /[?&]dm-capture=1\b/.test(location.search);
  if (capture) return;

  var niche = (cfg.niche && (cfg.niche[lang] || cfg.niche.fr)) || "";
  var message = T.msg
    .replace("{name}", cfg.name)
    .replace("{niche}", niche)
    .replace("{id}", cfg.id);
  var waHref = "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(message);
  var backHref = cfg.home.replace("{lang}", lang);
  var markSrc = new URL("dm-mark.png", document.currentScript ? document.currentScript.src : location.href).href;

  var css =
    ":host{all:initial}" +
    "*{box-sizing:border-box}" +
    ".bar{position:fixed;z-index:2147483646;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));" +
    "transform:translateX(-50%);display:flex;align-items:center;gap:6px;max-width:calc(100vw - 24px);" +
    "padding:6px;border:1px solid rgba(246,242,234,.14);border-radius:999px;background:rgba(16,24,40,.94);" +
    "backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 16px 40px rgba(16,24,40,.28);" +
    "color:#f6f2ea;font:500 13px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;direction:" +
    (lang === "ar" ? "rtl" : "ltr") +
    "}" +
    "a,button{font:inherit;color:inherit;text-decoration:none;cursor:pointer}" +
    ".home{display:flex;align-items:center;gap:8px;padding:4px 10px 4px 4px;border-radius:999px;white-space:nowrap}" +
    ".home:hover,.home:focus-visible{background:rgba(246,242,234,.08)}" +
    ".mark{width:30px;height:30px;border-radius:8px;flex:none}" +
    ".txt{display:flex;flex-direction:column;gap:2px}" +
    ".txt b{font-weight:600;font-size:13px}" +
    ".txt span{opacity:.68;font-size:11px}" +
    ".get{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:#25d366;" +
    "color:#0b2e1a;font-weight:700;white-space:nowrap}" +
    ".get:hover,.get:focus-visible{background:#3be07a}" +
    ".get svg{width:18px;height:18px;flex:none}" +
    ".x{display:grid;place-items:center;width:34px;height:34px;border:0;border-radius:50%;background:transparent;opacity:.7}" +
    ".x:hover,.x:focus-visible{opacity:1;background:rgba(246,242,234,.08)}" +
    ".badge{position:fixed;z-index:2147483646;bottom:calc(16px + env(safe-area-inset-bottom,0px));" +
    (lang === "ar" ? "right" : "left") +
    ":16px;display:none;padding:4px;border:1px solid rgba(246,242,234,.2);border-radius:14px;background:#101828;" +
    "box-shadow:0 10px 28px rgba(16,24,40,.3)}" +
    ".badge img{display:block;width:36px;height:36px;border-radius:10px}" +
    ":focus-visible{outline:3px solid #3c78ff;outline-offset:2px}" +
    ".min .bar{display:none}.min .badge{display:block}" +
    "@media (max-width:560px){.txt span{display:none}.home{padding-inline-end:6px}.get{padding:9px 13px}}" +
    "@media (max-width:360px){.txt{display:none}}" +
    "@media print{.bar,.badge{display:none}}";

  var waIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.24-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43M20.08 3.9A11.3 11.3 0 0 0 12.05.6C5.8.6.7 5.7.7 11.95c0 2 .52 3.95 1.52 5.67L.6 23.4l5.92-1.55a11.3 11.3 0 0 0 5.42 1.38h.01c6.25 0 11.34-5.1 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02"/></svg>';

  function mount() {
    if (document.getElementById("dm-demo-root")) return;
    var host = document.createElement("div");
    host.id = "dm-demo-root";
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var min = false;
    try {
      min = sessionStorage.getItem("dm-demo-min") === "1";
    } catch (e) {}

    root.innerHTML =
      "<style>" + css + "</style>" +
      '<div class="wrap' + (min ? " min" : "") + '">' +
      '<div class="bar" role="region" aria-label="' + T.label + " " + T.by + '">' +
      '<a class="home" href="' + backHref + '" title="' + T.back + '">' +
      '<img class="mark" src="' + markSrc + '" alt="" width="30" height="30">' +
      '<span class="txt"><b>' + T.label + "</b><span>" + T.back + "</span></span></a>" +
      '<a class="get" href="' + waHref + '" target="_blank" rel="noopener noreferrer" data-dm-cta>' +
      waIcon + "<span>" + T.get + "</span></a>" +
      '<button class="x" type="button" aria-label="' + T.hide + '">' +
      '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
      "</button></div>" +
      '<button class="badge" type="button" aria-label="' + T.show + '"><img src="' + markSrc + '" alt=""></button>' +
      "</div>";

    var wrap = root.querySelector(".wrap");
    root.querySelector(".x").addEventListener("click", function () {
      wrap.classList.add("min");
      try { sessionStorage.setItem("dm-demo-min", "1"); } catch (e) {}
      root.querySelector(".badge").focus();
    });
    root.querySelector(".badge").addEventListener("click", function () {
      wrap.classList.remove("min");
      try { sessionStorage.removeItem("dm-demo-min"); } catch (e) {}
    });
    document.body.appendChild(host);

    // Room under the page's last footer, in its own colours, so the floating bar
    // never covers the footer's final line (the "© 2026 Digital Motion" notice).
    var footers = document.getElementsByTagName("footer");
    var last = footers[footers.length - 1];
    var room = 84;
    if (last) {
      var pad = parseFloat(getComputedStyle(last).paddingBottom) || 0;
      last.style.setProperty("padding-bottom", "calc(" + (pad + room) + "px + env(safe-area-inset-bottom,0px))", "important");
      last.setAttribute("data-dm-room", "");
    } else {
      document.body.style.setProperty("padding-bottom", room + "px", "important");
    }
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
