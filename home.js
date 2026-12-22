/* Homepage navigation and bilingual name motion. */
window.initHomePage = function () {
  const stage = document.getElementById("stage");
  if (!stage) return function () {};

  const preview = stage.querySelector("#preview");
  const cards = Array.from(stage.querySelectorAll(".preview-card"));
  const rows = Array.from(stage.querySelectorAll(".project-row"));
  const identity = stage.querySelector("#identityButton");
  const video = stage.querySelector("#lampVideo");
  const events = new AbortController();
  const listen = (element, type, handler, options = {}) => {
    if (element) element.addEventListener(type, handler, { ...options, signal: events.signal });
  };

  let cascadeTimer = null;
  let cascadeFrame = null;
  let destroyed = false;

  function setNameContrast(mode = "dark") {
    identity.classList.toggle("name-light", mode === "light");
    identity.classList.toggle("name-dark", mode !== "light");
  }

  function clearPreview() {
    preview.classList.remove("show");
    cards.forEach(card => card.classList.remove("active"));
    stage.querySelectorAll(".project.is-paired").forEach(el => el.classList.remove("is-paired"));
    if (video) {
      video.pause();
      if (video.readyState > 0) video.currentTime = 0;
    }
    setNameContrast();
  }

  function showPreview(key) {
    let active = null;
    cards.forEach(card => {
      const match = card.dataset.preview === key;
      card.classList.toggle("active", match);
      if (match) active = card;
    });
    preview.classList.toggle("show", Boolean(active));
    setNameContrast(active ? active.dataset.nameColor : "dark");
    if (key === "cad" && video) {
      if (video.readyState > 0) video.currentTime = 0;
      const playing = video.play();
      if (playing) playing.catch(() => {});
    } else if (video) {
      video.pause();
    }
  }

  function cancelCascade() {
    clearTimeout(cascadeTimer);
    if (cascadeFrame !== null) cancelAnimationFrame(cascadeFrame);
    cascadeFrame = null;
  }

  function prepareCascade(fromTop) {
    const order = fromTop ? rows : rows.slice().reverse();
    order.forEach((row, i) => {
      row.style.setProperty("--cascade-delay", (i * 70) + "ms");
      row.style.setProperty("--cascade-offset", fromTop ? "-10px" : "10px");
    });
  }

  function openProjects(fromTop) {
    cancelCascade();
    stage.classList.remove("collapsing");
    prepareCascade(fromTop);
    cascadeFrame = requestAnimationFrame(() => {
      cascadeFrame = null;
      if (!destroyed) {
        stage.classList.add("revealed");
        arrows.refresh();
      }
    });
  }

  function closeProjects(fromTop) {
    cancelCascade();
    prepareCascade(fromTop);
    clearPreview();
    stage.classList.add("collapsing");
    stage.classList.remove("revealed");
    arrows.refresh();
    cascadeTimer = setTimeout(() => {
      stage.classList.remove("collapsing");
      arrows.refresh();
    }, 700);
  }

  function resetMenus() {
    cancelCascade();
    clearPreview();
    stage.classList.remove("revealed", "collapsing", "info-mode", "info-en", "info-ar", "lang-ar");
    stage.classList.add("lang-en");
    identity.setAttribute("aria-expanded", "false");
    arrows.reset();
  }

  const arrows = createHomeAxisArrows(stage, identity);
  const motion = createHomeNameMotion(stage, identity, resetMenus, arrows.refresh);

  stage.querySelectorAll(".axis-label").forEach(label => {
    listen(label, "click", event => {
      event.stopPropagation();
      const fromTop = label.closest(".axis-row").classList.contains("top");
      if (stage.classList.contains("info-mode")) {
        clearPreview();
        stage.classList.remove("info-mode", "info-en", "info-ar");
        identity.setAttribute("aria-expanded", "false");
        openProjects(fromTop);
      } else if (stage.classList.contains("revealed")) {
        closeProjects(fromTop);
      } else {
        openProjects(fromTop);
      }
    });
  });

  function handlePointerMove(event) {
    if (motion.isBusy() || event.pointerType === "touch") return;
    if (stage.classList.contains("info-mode")) {
      const y = event.clientY / window.innerHeight;
      if (y < .45) {
        stage.classList.add("info-en");
        stage.classList.remove("info-ar");
      } else if (y > .55) {
        stage.classList.add("info-ar");
        stage.classList.remove("info-en");
      }
      return;
    }
    const x = event.clientX / window.innerWidth;
    if (x < .45) {
      stage.classList.add("lang-en");
      stage.classList.remove("lang-ar");
    } else if (x > .55) {
      stage.classList.add("lang-ar");
      stage.classList.remove("lang-en");
    }
  }
  listen(window, "pointermove", handlePointerMove, { passive: true });

  const destinations = {
    memory: "paintings.html",
    adam: "adam.html",
    tazewell: "tazewell.html",
    cad: "moroccan-lamp.html"
  };

  rows.forEach(row => {
    const key = row.dataset.project;
    const buttons = Array.from(row.querySelectorAll(".project"));
    function enter() {
      if (!stage.classList.contains("revealed") || stage.classList.contains("info-mode")) return;
      buttons.forEach(button => button.classList.add("is-paired"));
      showPreview(key);
    }
    function leave() {
      clearPreview();
    }
    buttons.forEach(button => {
      listen(button, "mouseenter", enter);
      listen(button, "mouseleave", leave);
      listen(button, "focus", enter);
      listen(button, "blur", leave);
      listen(button, "click", event => {
        event.stopPropagation();
        if (!stage.classList.contains("revealed") || stage.classList.contains("info-mode")) return;
        const destination = destinations[key];
        if (!destination) {
          console.log("Open project:", key);
          return;
        }
        if (window.swup && typeof window.swup.navigate === "function") {
          window.swup.navigate(destination);
        } else {
          window.location.href = destination;
        }
      });
    });
  });

  listen(identity, "click", event => {
    event.stopPropagation();
    arrows.reset();
    if (!stage.classList.contains("info-mode")) {
      const arabic = stage.classList.contains("lang-ar");
      cancelCascade();
      clearPreview();
      stage.classList.remove("revealed", "collapsing", "info-en", "info-ar");
      stage.classList.add("info-mode", arabic ? "info-ar" : "info-en");
      identity.setAttribute("aria-expanded", "true");
    } else {
      const arabic = stage.classList.contains("info-ar");
      clearPreview();
      stage.classList.remove("info-mode", "info-en", "info-ar", "lang-en", "lang-ar");
      stage.classList.add(arabic ? "lang-ar" : "lang-en");
      identity.setAttribute("aria-expanded", "false");
    }
  });

  stage.querySelectorAll(".info-link").forEach(link => {
    const enter = () => {
      if (stage.classList.contains("info-mode")) showPreview(link.dataset.info);
    };
    listen(link, "mouseenter", enter);
    listen(link, "focus", enter);
    listen(link, "mouseleave", clearPreview);
    listen(link, "blur", clearPreview);
  });

  setNameContrast();
  return function cleanupHomePage() {
    if (destroyed) return;
    destroyed = true;
    events.abort();
    cancelCascade();
    motion.destroy();
    arrows.destroy();
    if (video) video.pause();
  };
};

/* The translation line uses the original CSS. The line to the name follows
   the same hover, stretch, retract and cleanup sequence. */
function createHomeAxisArrows(stage, identity) {
  const ns = "http://www.w3.org/2000/svg";
  const events = new AbortController();
  const items = [];
  let refreshFrame = null;
  let destroyed = false;

  function listen(element, type, handler, options = {}) {
    element.addEventListener(type, handler, { ...options, signal: events.signal });
  }

  function makeSvg() {
    let n = 0;
    let id;
    do { id = "home-name-arrow-mask-" + (++n); }
    while (document.getElementById(id));
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "name-connection");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML =
      '<defs><mask id="' + id + '" x="0" y="0" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" style="mask-type:luminance">' +
        '<rect class="name-mask-background" x="0" y="0" fill="white"/>' +
        '<g class="name-mask-holes" fill="black"></g>' +
      '</mask></defs>' +
      '<g mask="url(#' + id + ')"><g class="name-connection-route">' +
        '<g class="name-connection-stretch">' +
          '<line class="name-connection-line" x1="0" y1="0" x2="0" y2="0"/>' +
          '<path class="name-connection-head" d=""/>' +
        '</g>' +
      '</g></g>';
    stage.appendChild(svg);
    return svg;
  }

  function rectUnion(rects) {
    return {
      left: Math.min(...rects.map(r => r.left)),
      right: Math.max(...rects.map(r => r.right)),
      top: Math.min(...rects.map(r => r.top)),
      bottom: Math.max(...rects.map(r => r.bottom))
    };
  }

  function visibleRect(element) {
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return null;
    const r = element.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  }

  function update(item) {
    if (!item.label || destroyed) return;
    const root = item.svg.getBoundingClientRect();
    const label = item.label.getBoundingClientRect();
    if (!root.width || !root.height || !label.width || !label.height) return;

    item.svg.setAttribute("viewBox", "0 0 " + root.width + " " + root.height);
    item.mask.setAttribute("width", String(root.width));
    item.mask.setAttribute("height", String(root.height));
    item.background.setAttribute("width", String(root.width));
    item.background.setAttribute("height", String(root.height));

    const nameRects = [identity.getBoundingClientRect()];
    identity.querySelectorAll(".identity-motion-frame.is-visible").forEach(el => {
      const r = visibleRect(el);
      if (r) nameRects.push(r);
    });
    const name = rectUnion(nameRects);
    const cx = (name.left + name.right) / 2;
    const cy = (name.top + name.bottom) / 2;
    const rtl = item.label.classList.contains("ar");
    const sx = rtl ? label.left - 18 : label.right + 18;
    const sy = (label.top + label.bottom) / 2;
    const dx = sx - cx;
    const dy = sy - cy;

    // Stop just outside the name's bounding box, with the tip facing it.
    const tx = dx ? ((name.right - name.left) / 2 + 14) / Math.abs(dx) : Infinity;
    const ty = dy ? ((name.bottom - name.top) / 2 + 14) / Math.abs(dy) : Infinity;
    const t = Math.min(tx, ty);
    if (!Number.isFinite(t) || t >= 1) {
      item.route.setAttribute("visibility", "hidden");
      return;
    }
    item.route.removeAttribute("visibility");
    const ex = cx + dx * t;
    const ey = cy + dy * t;
    const length = Math.hypot(ex - sx, ey - sy);
    const angle = Math.atan2(ey - sy, ex - sx) * 180 / Math.PI;
    item.route.setAttribute("transform",
      "translate(" + (sx - root.left) + " " + (sy - root.top) + ") rotate(" + angle + ")");
    item.line.setAttribute("x2", String(length));
    item.head.setAttribute("d",
      "M " + (length - 5) + " -5 L " + length + " 0 L " + (length - 5) + " 5");

    // Knock out the line behind labels and the name, including moving text.
    const cutouts = Array.from(stage.querySelectorAll(
      ".axis-label, .project, .identity-button, .identity-motion-frame.is-visible, .info-link, .name-motion-control"
    )).map(el => ({ el, rect: visibleRect(el) })).filter(item => item.rect);
    const holes = cutouts.map(({ el, rect: r }) => {
      const pad = el.classList.contains("project") ? 14 : 7;
      const hole = document.createElementNS(ns, "rect");
      hole.setAttribute("x", String(r.left - root.left - pad));
      hole.setAttribute("y", String(r.top - root.top - pad));
      hole.setAttribute("width", String(r.width + pad * 2));
      hole.setAttribute("height", String(r.height + pad * 2));
      return hole;
    });
    item.holes.replaceChildren(...holes);
  }

  function refresh() {
    if (destroyed || refreshFrame !== null || !items.some(item => item.label)) return;
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = null;
      items.forEach(update);
    });
  }

  function resetItem(item) {
    clearTimeout(item.hideTimer);
    if (item.showFrame !== null) cancelAnimationFrame(item.showFrame);
    item.showFrame = null;
    item.hideTimer = null;
    item.label = null;
    item.row.classList.remove("show-line", "hiding", "hide-to-right", "hide-to-left", "dir-right", "dir-left");
    item.svg.classList.remove("is-visible", "is-drawn", "is-hiding");
  }

  stage.querySelectorAll(".axis-row").forEach(row => {
    const svg = makeSvg();
    const item = {
      row, svg, label: null, showFrame: null, hideTimer: null,
      mask: svg.querySelector("mask"),
      background: svg.querySelector(".name-mask-background"),
      holes: svg.querySelector(".name-mask-holes"),
      route: svg.querySelector(".name-connection-route"),
      line: svg.querySelector(".name-connection-line"),
      head: svg.querySelector(".name-connection-head")
    };
    items.push(item);

    function show(label, direction) {
      clearTimeout(item.hideTimer);
      if (item.showFrame !== null) cancelAnimationFrame(item.showFrame);
      item.label = label;
      row.classList.remove("show-line", "hiding", "hide-to-right", "hide-to-left", "dir-right", "dir-left");
      row.classList.toggle("dir-right", direction === "right");
      row.classList.toggle("dir-left", direction === "left");
      svg.classList.remove("is-drawn", "is-hiding");
      svg.classList.add("is-visible");
      update(item);
      item.showFrame = requestAnimationFrame(() => {
        item.showFrame = null;
        row.classList.add("show-line");
        svg.classList.add("is-drawn");
      });
    }

    function hide() {
      clearTimeout(item.hideTimer);
      if (item.showFrame !== null) cancelAnimationFrame(item.showFrame);
      item.showFrame = null;
      row.classList.add("hiding");
      row.classList.add(row.classList.contains("dir-right") ? "hide-to-right" : "hide-to-left");
      row.classList.remove("show-line");
      svg.classList.add("is-hiding");
      svg.classList.remove("is-drawn");
      item.hideTimer = setTimeout(() => resetItem(item), 800);
    }

    ["en", "ar"].forEach(side => {
      const label = row.querySelector(".axis-label." + side);
      const direction = side === "en" ? "right" : "left";
      listen(label, "mouseenter", () => show(label, direction));
      listen(label, "mouseleave", hide);
      listen(label, "focus", () => {
        if (label.matches(":focus-visible")) show(label, direction);
      });
      listen(label, "blur", hide);
    });
  });

  listen(window, "resize", refresh, { passive: true });
  listen(window, "scroll", refresh, { passive: true });

  return {
    refresh,
    reset() {
      if (refreshFrame !== null) cancelAnimationFrame(refreshFrame);
      refreshFrame = null;
      items.forEach(resetItem);
    },
    destroy() {
      destroyed = true;
      events.abort();
      if (refreshFrame !== null) cancelAnimationFrame(refreshFrame);
      items.forEach(item => {
        resetItem(item);
        item.svg.remove();
      });
    }
  };
}

/* The font sequence cuts directly between frames. The final accent
   crossfades into the original site font when clicked. */
function createHomeNameMotion(stage, identity, onReplay, onLayoutChange) {
  const frames = Array.from(identity.querySelectorAll(".identity-motion-frame:not(.identity-motion-final)"));
  const finalFrame = identity.querySelector(".identity-motion-final");
  const control = stage.querySelector("#nameMotionControl");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const listen = (element, type, handler, options = {}) => {
    element.addEventListener(type, handler, { ...options, signal: events.signal });
  };

  // English and Arabic alternate. Optional fields set size, case and spacing.
  const fonts = [
    ["Motion Cormorant", "en"], ["Motion Amiri", "ar", 1.18],
    ["Motion Bebas", "en", 1.12, "uppercase", ".03em"], ["Motion Reem Kufi", "ar", 1.06],
    ["Motion Caveat", "en", 1.38], ["Motion Nastaliq", "ar", 1.10],
    ["Motion Mono", "en"], ["Motion DejaVu Mono", "ar", 1.02],
    ["Motion Playfair", "en"], ["Motion Scheherazade Bold", "ar", 1.28],
    ["Motion Barlow Condensed", "en", 1.10, "none", ".02em"], ["Motion Kufi", "ar", 1.02],
    ["Motion Fraunces", "en"], ["Motion Arabic Sans", "ar", 1.10],
    ["Motion Lora Italic", "en"], ["Motion Amiri Bold", "ar", 1.18],
    ["Motion Space Grotesk", "en"], ["Motion DejaVu Sans", "ar", 1.08],
    ["Motion Bodoni", "en"], ["Motion Naskh Bold", "ar", 1.22],
    ["Motion Montserrat Bold", "en", .96], ["Motion Scheherazade", "ar", 1.28],
    ["Motion Sans", "en"], ["Motion Naskh", "ar", 1.22]
  ];
  const colors = ["#19366a", "#9a4433", "#366264", "#01135c", "#677d5b"];
  let state = "loading";
  let index = 0;
  let current = 0;
  let timer = null;
  let frameRequest = null;
  let generation = 0;
  let fontLoads = null;
  let destroyed = false;

  function cancelSequence() {
    clearTimeout(timer);
    timer = null;
    if (frameRequest !== null) cancelAnimationFrame(frameRequest);
    frameRequest = null;
  }

  function setLanguage(lang) {
    stage.classList.remove("lang-en", "lang-ar");
    stage.classList.add(lang === "ar" ? "lang-ar" : "lang-en");
    if (stage.classList.contains("info-mode")) {
      stage.classList.remove("info-en", "info-ar");
      stage.classList.add(lang === "ar" ? "info-ar" : "info-en");
    }
  }

  function fill(slot, position) {
    const entry = fonts[position % fonts.length];
    const lang = entry[1];
    slot.textContent = lang === "ar" ? "فادي عذرا" : "Fadi Azra";
    slot.dataset.script = lang;
    slot.style.fontFamily = '"' + entry[0] + '", ' + (lang === "ar" ? "Arial, sans-serif" : "Georgia, serif");
    slot.style.fontSize = (entry[2] || 1) + "em";
    slot.style.textTransform = entry[3] || "none";
    slot.style.letterSpacing = entry[4] || "normal";
    slot.style.color = colors[position % colors.length];
  }

  function nextFrame() {
    if (destroyed || state !== "playing") return;
    const next = current === 0 ? 1 : 0;
    const nextIndex = (index + 1) % fonts.length;
    const myGeneration = generation;
    // Keep the current name visible until the next font is ready.
    (fontLoads ? fontLoads[nextIndex] : Promise.resolve()).then(() => {
      if (destroyed || state !== "playing" || generation !== myGeneration) return;
      fill(frames[next], nextIndex);
      frameRequest = requestAnimationFrame(() => {
        frameRequest = null;
        if (state !== "playing" || destroyed || generation !== myGeneration) return;
        index = nextIndex;
        frames[next].classList.add("is-visible");
        frames[current].classList.remove("is-visible");
        current = next;
        onLayoutChange();
        timer = setTimeout(nextFrame, 420);
      });
    });
  }

  function finish() {
    cancelSequence();
    state = "settled";
    stage.classList.remove("name-motion-on", "name-motion-ending", "name-motion-settling");
    frames.forEach(frame => frame.classList.remove("is-visible"));
    finalFrame.classList.remove("is-visible");
    control.textContent = "Replay motion";
    onLayoutChange();
  }

  function settle(lang) {
    if (state === "settled" || state === "settling") return;
    generation++;
    cancelSequence();
    setLanguage(lang);
    if (state === "loading") {
      finish();
      return;
    }
    const wasPlaying = state === "playing";
    state = "settling";
    control.textContent = "Settling…";

    function fadeToSiteName() {
      stage.classList.add("name-motion-settling");
      stage.classList.remove("name-motion-on", "name-motion-ending");
      onLayoutChange();
      timer = setTimeout(finish, 450);
    }

    if (!wasPlaying) {
      fadeToSiteName();
      return;
    }

    // Only the ending crossfades. The looping sequence uses hard cuts.
    stage.classList.add("name-motion-ending");
    const siteName = identity.querySelector(".identity-name." + lang);
    finalFrame.textContent = lang === "ar" ? "فادي عذرا" : "Fadi Azra";
    finalFrame.dataset.script = lang;
    finalFrame.style.fontFamily = getComputedStyle(siteName).fontFamily;
    finalFrame.style.fontSize = "1em";
    finalFrame.style.color = colors[(index + 1) % colors.length];
    frameRequest = requestAnimationFrame(() => {
      frameRequest = null;
      if (destroyed || state !== "settling") return;
      finalFrame.classList.add("is-visible");
      frames.forEach(frame => frame.classList.remove("is-visible"));
      onLayoutChange();
      timer = setTimeout(fadeToSiteName, 230);
    });
  }

  function start() {
    if (destroyed || reduce.matches) {
      finish();
      return;
    }
    cancelSequence();
    const myGeneration = ++generation;
    state = "loading";
    control.textContent = "Pause motion";
    if (!fontLoads) {
      fontLoads = document.fonts && document.fonts.load
        ? fonts.map(([font, lang]) => document.fonts.load('32px "' + font + '"', lang === "ar" ? "فادي عذرا" : "Fadi Azra").catch(() => []))
        : fonts.map(() => Promise.resolve());
    }
    Promise.all(fontLoads.slice(0, 2)).then(() => {
      if (destroyed || generation !== myGeneration || state !== "loading") return;
      index = 0;
      current = 0;
      frames.forEach(frame => frame.classList.remove("is-visible"));
      finalFrame.classList.remove("is-visible");
      fill(frames[0], index);
      frames[0].classList.add("is-visible");
      state = "playing";
      stage.classList.remove("name-motion-ending", "name-motion-settling");
      stage.classList.add("name-motion-on");
      onLayoutChange();
      timer = setTimeout(nextFrame, 420);
    });
  }

  listen(stage, "click", event => {
    const target = event.target.closest("button, a");
    if (!target || target === control) return;
    const arabic = target === identity
      ? (stage.classList.contains("info-mode")
          ? stage.classList.contains("info-ar")
          : (state === "playing" || state === "paused"
              ? frames[current].dataset.script === "ar"
              : stage.classList.contains("lang-ar")))
      : target.matches(".axis-label.ar, .project.ar, .info-nav.ar .info-link");
    settle(arabic ? "ar" : "en");
  }, { capture: true });

  listen(control, "click", event => {
    event.stopPropagation();
    if (state === "playing" || state === "loading") {
      generation++;
      cancelSequence();
      state = "paused";
      control.textContent = "Resume motion";
    } else if (state === "paused") {
      // Resume an already visible frame, or start after a pause during loading.
      if (stage.classList.contains("name-motion-on")) {
        state = "playing";
        control.textContent = "Pause motion";
        timer = setTimeout(nextFrame, 420);
      } else {
        start();
      }
    } else if (state === "settled") {
      onReplay();
      start();
    }
  });

  listen(reduce, "change", () => {
    if (reduce.matches) {
      generation++;
      finish();
      control.hidden = true;
    } else {
      control.hidden = false;
      if (state === "settled") control.textContent = "Replay motion";
    }
  });

  if (reduce.matches) {
    control.hidden = true;
    finish();
  } else {
    start();
  }

  return {
    isBusy: () => state !== "settled",
    destroy() {
      destroyed = true;
      generation++;
      events.abort();
      cancelSequence();
      stage.classList.remove("name-motion-on", "name-motion-ending", "name-motion-settling");
    }
  };
}
