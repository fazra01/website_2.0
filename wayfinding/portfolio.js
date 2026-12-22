;(() => {
  const script = document.currentScript;
  if (!script || !script.src || window.__fadiFixedHomeLink) return;
  window.__fadiFixedHomeLink = true;

  const root = new URL("../", script.src);
  const home = new URL("https://fazra01.github.io/website_2.0/index.html");
  const cleanPath = path => path.replace(/\/+$/, "") || "/";
  const isHome = () =>
    location.origin === home.origin &&
    [cleanPath(root.pathname), cleanPath(home.pathname)].includes(cleanPath(location.pathname));

  // The same font sequence, sizes and colors used for the homepage name.
  const frames = [
    ["cormorant.ttf", "en", 1, "none", "normal"],
    ["amiri.ttf", "ar", 1.18, "none", "normal"],
    ["bebas-neue.ttf", "en", 1.12, "uppercase", ".03em"],
    ["reem-kufi.ttf", "ar", 1.06, "none", "normal"],
    ["caveat.ttf", "en", 1.38, "none", "normal"],
    ["nastaliq.ttf", "ar", 1.1, "none", "normal"],
    ["dm-mono.ttf", "en", 1, "none", "normal"],
    ["dejavu-mono.ttf", "ar", 1.02, "none", "normal"],
    ["playfair.ttf", "en", 1, "none", "normal"],
    ["scheherazade-bold.ttf", "ar", 1.28, "none", "normal"],
    ["barlow-condensed-bold.ttf", "en", 1.1, "none", ".02em"],
    ["kufi.ttf", "ar", 1.02, "none", "normal"],
    ["fraunces.ttf", "en", 1, "none", "normal"],
    ["arabic-sans.ttf", "ar", 1.1, "none", "normal"],
    ["lora-italic.ttf", "en", 1, "none", "normal"],
    ["amiri-bold.ttf", "ar", 1.18, "none", "normal"],
    ["space-grotesk.ttf", "en", 1, "none", "normal"],
    ["dejavu-sans.ttf", "ar", 1.08, "none", "normal"],
    ["bodoni.ttf", "en", 1, "none", "normal"],
    ["naskh-bold.ttf", "ar", 1.22, "none", "normal"],
    ["montserrat-bold.ttf", "en", 0.96, "none", "normal"],
    ["scheherazade.ttf", "ar", 1.28, "none", "normal"],
    ["dm-sans.ttf", "en", 1, "none", "normal"],
    ["naskh.ttf", "ar", 1.22, "none", "normal"],
  ];
  const colors = ["#19366a", "#9a4433", "#366264", "#01135c", "#677d5b"];
  const frameMs = 250;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fontLoads = [];

  function loadFont(i) {
    if (fontLoads[i]) return fontLoads[i];
    if (!window.FontFace || !document.fonts) return Promise.resolve(false);
    try {
      const url = new URL("fonts/name-motion/" + frames[i][0], root).href;
      const face = new FontFace("FadiLinkMotion" + i, 'url("' + url + '")');
      fontLoads[i] = face.load().then(loaded => {
        document.fonts.add(loaded);
        return true;
      }).catch(() => false);
    } catch {
      fontLoads[i] = Promise.resolve(false);
    }
    return fontLoads[i];
  }

  function init() {
    // This fixed link and its styles live outside Swup's changing content.
    const style = document.createElement("style");
    style.textContent = `
      #fadi-site-home-link {
        all: initial !important;
        position: fixed !important;
        top: max(36px, env(safe-area-inset-top, 0px)) !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        z-index: 10000 !important;
        display: grid !important;
        place-items: center !important;
        box-sizing: border-box !important;
        width: clamp(140px, 18vw, 240px) !important;
        height: 38px !important;
        font-family: Georgia, "Times New Roman", serif !important;
        font-size: clamp(22px, 2.2vw, 36px) !important;
        font-weight: 400 !important;
        line-height: 1.1 !important;
        color: #111 !important;
        text-decoration: none !important;
        cursor: pointer !important;
        overflow: visible !important;
      }
      #fadi-site-home-link[hidden] { display: none !important; }
      #fadi-site-home-link:focus-visible {
        outline: 1px solid currentColor !important;
        outline-offset: 2px !important;
      }
      #fadi-site-home-link > span {
        all: unset !important;
        grid-area: 1 / 1 !important;
        white-space: nowrap !important;
        text-decoration: none !important;
        pointer-events: none !important;
        text-shadow: none !important;
      }
      #fadi-site-home-link > .fadi-link-base { opacity: 1 !important; }
      #fadi-site-home-link > .fadi-link-frame {
        opacity: 0 !important;
        font-family: var(--fadi-link-font, Georgia, serif) !important;
        font-size: var(--fadi-link-size, 1em) !important;
        color: var(--fadi-link-color, #111) !important;
        letter-spacing: var(--fadi-link-spacing, normal) !important;
        text-transform: var(--fadi-link-case, none) !important;
        line-height: 1.35 !important;
      }
      #fadi-site-home-link > .fadi-link-frame[lang="ar"] {
        direction: rtl !important;
        line-height: 1.5 !important;
      }
      #fadi-site-home-link.is-playing > .fadi-link-base { opacity: 0 !important; }
      #fadi-site-home-link.is-playing > .fadi-link-frame { opacity: 1 !important; }
      #fadi-site-home-link.is-returning > .fadi-link-base {
        opacity: 1 !important;
        transition: opacity .42s ease !important;
      }
      #fadi-site-home-link.is-returning > .fadi-link-frame {
        opacity: 0 !important;
        transition: opacity .42s ease !important;
      }
    `;
    const link = document.createElement("a");
    link.id = "fadi-site-home-link";
    link.href = home.href;
    link.hidden = true;
    link.setAttribute("aria-label", "Fadi Azra, home");

    const base = document.createElement("span");
    base.className = "fadi-link-base";
    base.textContent = "Fadi Azra";
    base.setAttribute("aria-hidden", "true");
    const frame = document.createElement("span");
    frame.className = "fadi-link-frame";
    frame.setAttribute("aria-hidden", "true");
    link.append(base, frame);
    document.body.append(style, link);

    let hovering = false;
    let keyboardFocus = false;
    let running = false;
    let generation = 0;
    let timer = null;
    let last = 0;

    function setFrame(i) {
      const [, lang, size, casing, spacing] = frames[i];
      frame.textContent = lang === "ar" ? "فادي عذرا" : "Fadi Azra";
      frame.lang = lang;
      frame.dir = lang === "ar" ? "rtl" : "ltr";
      const fallback = lang === "ar" ? "Arial, sans-serif" : "Georgia, serif";
      frame.style.setProperty("--fadi-link-font", '"FadiLinkMotion' + i + '", ' + fallback);
      frame.style.setProperty("--fadi-link-size", size + "em");
      frame.style.setProperty("--fadi-link-case", casing);
      frame.style.setProperty("--fadi-link-spacing", spacing);
      frame.style.setProperty("--fadi-link-color", colors[i % colors.length]);
    }

    async function showFrame(i, run) {
      await loadFont(i);
      if (!running || run !== generation) return;
      last = i;
      setFrame(i);
      link.classList.add("is-playing");
      const next = (i + 1) % frames.length;
      loadFont(next);
      timer = setTimeout(() => showFrame(next, run), frameMs);
    }

    function start() {
      if (running || reducedMotion.matches || link.hidden) return;
      running = true;
      const run = ++generation;
      clearTimeout(timer);
      link.classList.remove("is-returning");
      showFrame(0, run);
    }

    function stop(immediate = false) {
      if (!running && !immediate) return;
      running = false;
      ++generation;
      clearTimeout(timer);
      if (immediate || !link.classList.contains("is-playing")) {
        link.classList.remove("is-playing", "is-returning");
        return;
      }
      // Hold the site typeface briefly, then fade back to the resting name.
      frame.textContent = "Fadi Azra";
      frame.lang = "en";
      frame.dir = "ltr";
      frame.style.setProperty("--fadi-link-font", 'Georgia, "Times New Roman", serif');
      frame.style.setProperty("--fadi-link-size", "1em");
      frame.style.setProperty("--fadi-link-case", "none");
      frame.style.setProperty("--fadi-link-spacing", "normal");
      frame.style.setProperty("--fadi-link-color", colors[(last + 1) % colors.length]);
      timer = setTimeout(() => {
        link.classList.add("is-returning");
        timer = setTimeout(() => link.classList.remove("is-playing", "is-returning"), 450);
      }, 230);
    }

    link.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return;
      hovering = true;
      start();
    });
    link.addEventListener("pointerleave", () => {
      hovering = false;
      if (!keyboardFocus) stop();
    });
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) {
        keyboardFocus = true;
        start();
      }
    });
    link.addEventListener("blur", () => {
      keyboardFocus = false;
      if (!hovering) stop();
    });
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) stop(true);
      else if (hovering || keyboardFocus) start();
    });

    function sync() {
      const hide = isHome();
      if (link.hidden === hide) return;
      link.hidden = hide;
      if (hide) {
        hovering = false;
        keyboardFocus = false;
        stop(true);
      }
    }

    // Swup replaces the contents of #swup. Watch only that container's children.
    let watched = null;
    let queued = false;
    const contentObserver = new MutationObserver(() => {
      sync();
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => { queued = false; sync(); });
      }
    });
    function watchPage() {
      const next = document.getElementById("swup");
      if (next !== watched) {
        contentObserver.disconnect();
        watched = next;
        if (watched) contentObserver.observe(watched, { childList: true });
      }
      sync();
    }
    const bodyObserver = new MutationObserver(watchPage);
    bodyObserver.observe(document.body, { childList: true });
    window.addEventListener("popstate", sync);
    window.addEventListener("pageshow", sync);
    watchPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
