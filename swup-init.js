function initPaintingsPage() {
  const page =
    document.querySelector(".paintings-page");

  const gallery =
    document.getElementById("paintingsGallery");

  if (!page || !gallery) {
    return function () {};
  }


  const slides = [
    ...gallery.querySelectorAll(".painting-slide")
  ];

  const images = [
    ...gallery.querySelectorAll(".painting-image")
  ];


  const metaTitle =
    document.getElementById("paintingMetaTitle");

  const metaDetails =
    document.getElementById("paintingMetaDetails");


  const fullscreen =
    document.getElementById("paintingFullscreen");

  const fullscreenImage =
    document.getElementById("paintingFullscreenImage");


  let mode = "strip";
  let activeIndex = 0;
  let scrollFrame = null;


  /* =====================================
     META
  ===================================== */

  function updateMeta(index) {
    const slide = slides[index];

    if (!slide) return;


    metaTitle.textContent =
      slide.dataset.title || "";

    metaDetails.textContent =
      slide.dataset.details || "";
  }


  /* =====================================
     FIND CURRENT FOCUSED WORK
  ===================================== */

  function updateFocusedIndex() {
    if (mode !== "focus") return;


    const width =
      gallery.clientWidth ||
      window.innerWidth;


    activeIndex = Math.max(
      0,
      Math.min(
        slides.length - 1,

        Math.round(
          gallery.scrollLeft / width
        )
      )
    );


    updateMeta(activeIndex);
  }


  function handleScroll() {
    if (scrollFrame) {
      cancelAnimationFrame(scrollFrame);
    }


    scrollFrame =
      requestAnimationFrame(
        updateFocusedIndex
      );
  }


  /* =====================================
     STRIP → FOCUS
  ===================================== */

  function enterFocus(index) {
    activeIndex = index;
    mode = "focus";


    page.classList.remove(
      "mode-strip"
    );

    page.classList.add(
      "mode-focus"
    );


    updateMeta(activeIndex);


    /*
      Wait one frame so each work has
      become exactly 100vw before
      moving to the selected painting.
    */

    requestAnimationFrame(() => {

      gallery.scrollTo({
        left:
          activeIndex *
          gallery.clientWidth,

        behavior: "auto"
      });

    });
  }


  /* =====================================
     FOCUS → STRIP
  ===================================== */

  function enterStrip() {
    mode = "strip";


    page.classList.remove(
      "mode-focus"
    );

    page.classList.add(
      "mode-strip"
    );


    /*
      Keep the painting we were viewing
      roughly centered when returning
      to the strip.
    */

    requestAnimationFrame(() => {

      const slide =
        slides[activeIndex];


      if (!slide) return;


      const target =
        slide.offsetLeft -
        (
          gallery.clientWidth -
          slide.offsetWidth
        ) / 2;


      gallery.scrollTo({
        left: Math.max(0, target),
        behavior: "auto"
      });

    });
  }


  /* =====================================
     FULL SCREEN
  ===================================== */

  function openFullscreen(image) {
    mode = "fullscreen";


    fullscreenImage.src =
      image.src;

    fullscreenImage.alt =
      image.alt;


    fullscreen.classList.add(
      "open"
    );


    fullscreen.setAttribute(
      "aria-hidden",
      "false"
    );
  }


  function closeFullscreen() {
    mode = "focus";


    fullscreen.classList.remove(
      "open"
    );


    fullscreen.setAttribute(
      "aria-hidden",
      "true"
    );


    fullscreenImage.removeAttribute(
      "src"
    );
  }


  /* =====================================
     PAINTING CLICK
  ===================================== */

  function handlePaintingClick(event) {
    const image =
      event.currentTarget;


    const index =
      images.indexOf(image);


    /*
      FIRST CLICK:
      strip → focused painting
    */

    if (mode === "strip") {
      enterFocus(index);
      return;
    }


    /*
      SECOND CLICK:
      focused painting → full screen
    */

    if (mode === "focus") {
      activeIndex = index;

      updateMeta(activeIndex);

      openFullscreen(image);
    }
  }


  /*
    THIRD CLICK:
    full screen → back to focused view
  */

  function handleFullscreenClick() {
    if (mode === "fullscreen") {
      closeFullscreen();
    }
  }


  /* =====================================
     HORIZONTAL SCROLLING
  ===================================== */

  function handleWheel(event) {
    if (mode === "fullscreen") {
      return;
    }


    /*
      Trackpads that are already moving
      horizontally keep their native motion.

      Vertical wheel motion becomes
      horizontal gallery movement.
    */

    if (
      Math.abs(event.deltaY) >
      Math.abs(event.deltaX)
    ) {

      event.preventDefault();

      gallery.scrollLeft +=
        event.deltaY;

    }
  }


  /* =====================================
     MOVE ONE WORK
  ===================================== */

  function goToPainting(index) {
    if (mode !== "focus") return;


    activeIndex = Math.max(
      0,
      Math.min(
        slides.length - 1,
        index
      )
    );


    gallery.scrollTo({
      left:
        activeIndex *
        gallery.clientWidth,

      behavior: "smooth"
    });


    updateMeta(activeIndex);
  }


  /* =====================================
     KEYBOARD
  ===================================== */

  function handleKeydown(event) {

    if (mode === "fullscreen") {

      if (event.key === "Escape") {
        closeFullscreen();
      }

      return;
    }


    if (mode === "focus") {

      if (event.key === "ArrowRight") {

        event.preventDefault();

        goToPainting(
          activeIndex + 1
        );

      }


      if (event.key === "ArrowLeft") {

        event.preventDefault();

        goToPainting(
          activeIndex - 1
        );

      }


      if (event.key === "Escape") {

        event.preventDefault();

        enterStrip();

      }

    }

  }


  /* =====================================
     RESIZE
  ===================================== */

  function handleResize() {
    if (mode !== "focus") return;


    gallery.scrollTo({
      left:
        activeIndex *
        gallery.clientWidth,

      behavior: "auto"
    });
  }


  /* =====================================
     LISTENERS
  ===================================== */

  gallery.addEventListener(
    "scroll",
    handleScroll,
    { passive: true }
  );


  gallery.addEventListener(
    "wheel",
    handleWheel,
    { passive: false }
  );


  window.addEventListener(
    "keydown",
    handleKeydown
  );


  window.addEventListener(
    "resize",
    handleResize
  );


  images.forEach(image => {

    image.addEventListener(
      "click",
      handlePaintingClick
    );

  });


  fullscreen.addEventListener(
    "click",
    handleFullscreenClick
  );


  /* =====================================
     INITIAL STATE
  ===================================== */

  page.classList.remove(
    "mode-focus"
  );

  page.classList.add(
    "mode-strip"
  );


  /* =====================================
     SWUP CLEANUP
  ===================================== */

  return function cleanupPaintingsPage() {

    if (scrollFrame) {
      cancelAnimationFrame(
        scrollFrame
      );
    }


    gallery.removeEventListener(
      "scroll",
      handleScroll
    );


    gallery.removeEventListener(
      "wheel",
      handleWheel
    );


    window.removeEventListener(
      "keydown",
      handleKeydown
    );


    window.removeEventListener(
      "resize",
      handleResize
    );


    images.forEach(image => {

      image.removeEventListener(
        "click",
        handlePaintingClick
      );

    });


    fullscreen.removeEventListener(
      "click",
      handleFullscreenClick
    );

  };
}

function initContactPage() {
  const form =
    document.getElementById("contactForm");

  const status =
    document.getElementById("contactStatus");

  if (!form) {
    return function () {};
  }

  const button =
    form.querySelector('button[type="submit"]');


  async function handleSubmit(event) {
    event.preventDefault();

    button.disabled = true;
    button.textContent = "sending…";

    status.textContent = "";


    try {

      const response = await fetch(
        form.action,
        {
          method: form.method,

          body: new FormData(form),

          headers: {
            Accept: "application/json"
          }
        }
      );


      if (response.ok) {

        form.reset();

        status.textContent =
          "Thank you — I'll be in touch.";

      } else {

        status.textContent =
          "Something went wrong. Please try again.";

      }

    } catch (error) {

      status.textContent =
        "Something went wrong. Please try again.";

    } finally {

      button.disabled = false;
      button.textContent = "send →";

    }
  }


  form.addEventListener(
    "submit",
    handleSubmit
  );


  return function cleanupContactPage() {

    form.removeEventListener(
      "submit",
      handleSubmit
    );

  };
}
/* =====================================
   TAZEWELL PAGE
===================================== */

function initTazewellPage() {

  const page = document.querySelector(".tazewell-page");

  if (!page) {
    return function () {};
  }

  const revealItems = [
    ...page.querySelectorAll("[data-reveal]")
  ];

  const movingTitle =
    document.getElementById("tzMovingTitle");

  const opening =
    document.getElementById("tzOpening");

  let scrollFrame = null;


  /* REVEALS */

  const observer = new IntersectionObserver(
    entries => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");

        observer.unobserve(entry.target);

      });

    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -5% 0px"
    }
  );


  revealItems.forEach(item => {

    /*
      If something is already on-screen when
      the page loads, reveal it immediately.
    */

    const rect = item.getBoundingClientRect();

    if (
      rect.top < window.innerHeight &&
      rect.bottom > 0
    ) {
      item.classList.add("is-visible");
    } else {
      observer.observe(item);
    }

  });



  /* MOVING "THE GRIFFIN MSI" */

  function updateMovingTitle() {

    if (!movingTitle || !opening) return;


    if (window.innerWidth <= 760) {

      movingTitle.style.transform =
        "translateY(0)";

      return;
    }


    const rect =
      opening.getBoundingClientRect();


    const distance =
      opening.offsetHeight * 0.75;


    const progress =
      Math.max(
        0,
        Math.min(
          1,
          -rect.top / distance
        )
      );


    const movement =
      progress * 15;


    movingTitle.style.transform =
      `translateY(${movement}vh)`;
  }



  function updateFrame() {

    scrollFrame = null;

    updateMovingTitle();
  }


  function handleScroll() {

    if (scrollFrame !== null) return;

    scrollFrame =
      requestAnimationFrame(updateFrame);
  }


  window.addEventListener(
    "scroll",
    handleScroll,
    { passive: true }
  );

  window.addEventListener(
    "resize",
    handleScroll
  );


  updateMovingTitle();



  /* CLEANUP FOR SWUP */

  return function cleanupTazewellPage() {

    observer.disconnect();

    window.removeEventListener(
      "scroll",
      handleScroll
    );

    window.removeEventListener(
      "resize",
      handleScroll
    );

    if (scrollFrame !== null) {
      cancelAnimationFrame(scrollFrame);
    }

  };
}

function initMoroccanLampPage() {
  const page = document.querySelector(".lamp-page");
  if (!page) return function () {};

  const media = page.querySelector(".lamp-hero-media");
  const titles = [...page.querySelectorAll(".lamp-crossing-title")];
  const reveals = [...page.querySelectorAll("[data-reveal]")];
  const videos = [...page.querySelectorAll("video")];
  const links = [...page.querySelectorAll("[data-lamp-image]")];
  const dialog = page.querySelector(".lamp-lightbox");
  const largeImage = dialog.querySelector("img");
  const caption = dialog.querySelector("#lamp-lightbox-caption");
  const fullLink = dialog.querySelector("[data-lamp-full]");
  const previous = dialog.querySelector("[data-lamp-prev]");
  const next = dialog.querySelector("[data-lamp-next]");
  const close = dialog.querySelector("[data-lamp-close]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const visibleVideos = new Set();
  let frame = null;
  let revealObserver = null;
  let videoObserver = null;
  let currentImage = 0;
  let lastFocus = null;

  const sheetImages = [...page.querySelectorAll(".lamp-sheet img")];
  let preparingSheets = true;
  let preparationTask = null;

  function prepareSheet(index) {
    if (!preparingSheets || index >= sheetImages.length) return;
    const image = sheetImages[index];
    if (!image.decode) return;
    image.decode().catch(() => {}).then(() => {
      if (!preparingSheets || index + 1 >= sheetImages.length) return;
      const next = () => {
        preparationTask = null;
        prepareSheet(index + 1);
      };
      if ("requestIdleCallback" in window) {
        preparationTask = { idle: true, id: requestIdleCallback(next, { timeout: 2000 }) };
      } else {
        preparationTask = { idle: false, id: setTimeout(next, 300) };
      }
    });
  }

  prepareSheet(0);

  let trackingTitles = false;
  let heroObserver = null;

  function updateTitles() {
    frame = null;
    const bottom = media.getBoundingClientRect().bottom;
    const titleRects = titles.map(title => title.getBoundingClientRect());
    titles.forEach((title, index) => {
      const rect = titleRects[index];
      const split = rect.height
        ? Math.max(0, Math.min(1, (bottom - rect.top) / rect.height))
        : 0;
      const value = (split * 100).toFixed(1) + "%";
      if (title.style.getPropertyValue("--split") !== value) {
        title.style.setProperty("--split", value);
      }
    });
  }

  function handleScroll() {
    if (trackingTitles && frame === null) frame = requestAnimationFrame(updateTitles);
  }

  function setTitleTracking(active) {
    if (active === trackingTitles) return;
    trackingTitles = active;
    if (active) {
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleScroll);
      handleScroll();
    } else {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    }
  }

  function updateVideo(video) {
    if (!motion.matches && visibleVideos.has(video)) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  function handleMotion() {
    videos.forEach(updateVideo);
  }

  videos.forEach(video => { video.muted = true; });

  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    reveals.forEach(item => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        item.classList.add("is-visible");
      } else {
        revealObserver.observe(item);
      }
    });
    page.classList.add("lamp-ready");

    videoObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visibleVideos.add(entry.target);
        else visibleVideos.delete(entry.target);
        updateVideo(entry.target);
      });
    }, { rootMargin: "100px 0px", threshold: 0.01 });

    videos.forEach(video => videoObserver.observe(video));
  } else {
    videos.forEach(video => {
      visibleVideos.add(video);
      updateVideo(video);
    });
  }

  function showImage(index) {
    currentImage = (index + links.length) % links.length;
    const link = links[currentImage];
    largeImage.src = link.href;
    largeImage.alt = link.querySelector("img").alt;
    caption.textContent = link.dataset.caption;
    fullLink.href = link.href;
  }

  function openImage(event) {
    if (!dialog.showModal || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    lastFocus = event.currentTarget;
    showImage(links.indexOf(lastFocus));
    dialog.showModal();
    close.focus();
  }

  function showPrevious() { showImage(currentImage - 1); }
  function showNext() { showImage(currentImage + 1); }
  function closeDialog() { if (dialog.open) dialog.close(); }
  function restoreFocus() {
    if (lastFocus) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }
  function handleBackdrop(event) {
    if (event.target === dialog) closeDialog();
  }
  function handleKeys(event) {
    if (event.key === "ArrowLeft") { event.preventDefault(); showPrevious(); }
    if (event.key === "ArrowRight") { event.preventDefault(); showNext(); }
  }

  links.forEach(link => link.addEventListener("click", openImage));
  previous.addEventListener("click", showPrevious);
  next.addEventListener("click", showNext);
  close.addEventListener("click", closeDialog);
  dialog.addEventListener("click", handleBackdrop);
  dialog.addEventListener("keydown", handleKeys);
  dialog.addEventListener("close", restoreFocus);
  motion.addEventListener?.("change", handleMotion);
  const hero = page.querySelector(".lamp-hero-scroll");
  if ("IntersectionObserver" in window && hero) {
    heroObserver = new IntersectionObserver(entries => {
      setTitleTracking(entries[0].isIntersecting);
    });
    heroObserver.observe(hero);
  } else {
    setTitleTracking(true);
  }
  updateTitles();

  return function cleanupMoroccanLampPage() {
    preparingSheets = false;
    if (preparationTask) {
      if (preparationTask.idle) cancelIdleCallback(preparationTask.id);
      else clearTimeout(preparationTask.id);
    }
    if (frame !== null) cancelAnimationFrame(frame);
    if (revealObserver) revealObserver.disconnect();
    if (videoObserver) videoObserver.disconnect();
    videos.forEach(video => video.pause());
    closeDialog();
    links.forEach(link => link.removeEventListener("click", openImage));
    previous.removeEventListener("click", showPrevious);
    next.removeEventListener("click", showNext);
    close.removeEventListener("click", closeDialog);
    dialog.removeEventListener("click", handleBackdrop);
    dialog.removeEventListener("keydown", handleKeys);
    dialog.removeEventListener("close", restoreFocus);
    motion.removeEventListener?.("change", handleMotion);
    if (heroObserver) heroObserver.disconnect();
    setTitleTracking(false);
  };
}

let cleanupCurrentPage = function () {};


function initCurrentPage() {

  cleanupCurrentPage();
  cleanupCurrentPage = function () {};

  // Wayfinding uses the same page lifecycle as the other projects.
  const wayfindingPage = document.querySelector(".wayfinding-page");
  if (wayfindingPage) {
    if (window.initWayfindingPage && window.drawMuseum && window.drawDecisionMap) {
      cleanupCurrentPage = window.initWayfindingPage();
    } else {
      let cancelled = false;
      cleanupCurrentPage = () => { cancelled = true; };
      Promise.all([
        import("./wayfinding/model.js"),
        import("./wayfinding/flows.js"),
        import("./wayfinding/wayfinding.js")
      ]).then(() => {
        if (!cancelled && wayfindingPage.isConnected) {
          cleanupCurrentPage = window.initWayfindingPage();
        }
      }).catch(() => {
        // A direct page load also works with native script tags.
        if (!cancelled && wayfindingPage.isConnected) window.location.reload();
      });
    }
    return;
  }

  if (
    document.getElementById("stage") &&
    window.initHomePage
  ) {
    cleanupCurrentPage =
      window.initHomePage();

    return;
  }


  if (
    document.getElementById("heroImage") &&
    window.initArtistStatementPage
  ) {
    cleanupCurrentPage =
      window.initArtistStatementPage();
  }
  if (
  document.querySelector(".about-page") &&
  window.initAboutPage
) {
  cleanupCurrentPage =
    window.initAboutPage();

  return;
}
if (
  document.querySelector(".adam-page") &&
  window.initAdamPage
) {

  cleanupCurrentPage =
    window.initAdamPage();

  return;
}
if (document.querySelector(".lamp-page")) {
  cleanupCurrentPage = initMoroccanLampPage();
  return;
}

if (
  document.querySelector(".tazewell-page")
) {

  cleanupCurrentPage =
    initTazewellPage();

  return;
}

if (
  document.querySelector(".contact-page")
) {

  cleanupCurrentPage =
    initContactPage();

  return;
}
if (
  document.querySelector(".paintings-page")
) {

  cleanupCurrentPage =
    initPaintingsPage();

  return;
}
}


const swup = new Swup({
  plugins: [
    new SwupHeadPlugin({
      awaitAssets: true
    })
  ]
});


swup.hooks.before(
  "content:replace",
  () => {
    cleanupCurrentPage();
    cleanupCurrentPage = function () {};
  }
);


swup.hooks.on(
  "page:view",
  () => {
    initCurrentPage();
  }
);


if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    initCurrentPage,
    { once: true }
  );

} else {

  initCurrentPage();

}
/* Painting gallery mouse scrolling */
;(() => {
  let snapTimer;
  let activeGallery;
  let originalSnap;

  document.addEventListener("wheel", event => {
    if (event.ctrlKey || event.shiftKey || !event.cancelable) return;
    if (!(event.target instanceof Element)) return;

    const gallery = event.target.closest("#paintingsGallery");
    if (!gallery) return;

    // Keep normal horizontal trackpad scrolling.
    if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

    const unit = event.deltaMode === 1 ? 16 :
                 event.deltaMode === 2 ? gallery.clientWidth : 1;

    const movement = event.deltaY * unit;
    const max = gallery.scrollWidth - gallery.clientWidth;
    const next = Math.max(0, Math.min(max, gallery.scrollLeft + movement));

    if (next === gallery.scrollLeft) return;

    if (activeGallery !== gallery) {
      if (activeGallery) activeGallery.style.scrollSnapType = originalSnap;
      activeGallery = gallery;
      originalSnap = gallery.style.scrollSnapType;
    }

    // Temporarily disable snapping for smooth wheel movement.
    gallery.style.scrollSnapType = "none";

    event.preventDefault();
    event.stopPropagation();
    gallery.scrollLeft = next;

    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      gallery.style.scrollSnapType = originalSnap;
      activeGallery = null;
    }, 200);
  }, { passive: false, capture: true });
})();

/* Fixed home link for project pages. Paste this entire block at the end of swup-init.js. */
;(() => {
  const script = document.currentScript;
  if (!script || !script.src || window.__fadiFixedHomeLink) return;
  window.__fadiFixedHomeLink = true;

  const root = new URL("./", script.src);
  const home = new URL("index.html", root);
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
/* =====================================
   PAINTINGS - SLIDING WITH A MOUSE
   Drag or scroll at every click level:
   strip, single painting, full screen.
===================================== */

;(() => {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let gallery = null;
  let frame = null;
  let position = 0;      // where the strip is
  let target = 0;        // where it is heading
  let softness = 100;    // how gently it settles
  let drag = null;
  let dragged = false;   // true right after a drag, so it isn't read as a click
  let turning = false;   // a full screen painting is changing
  const wheel = { sum: 0, peak: 0, last: 0, stepped: 0, locked: false };

  const full = () => document.querySelector(".painting-fullscreen.open");
  const inFocus = () => Boolean(document.querySelector(".paintings-page.mode-focus"));
  const find = () => (gallery = document.getElementById("paintingsGallery"));
  const end = () => gallery.scrollWidth - gallery.clientWidth;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    if (gallery) gallery.style.scrollSnapType = "";
  }

  /* Glide toward the target, fast at first and then settling. */
  function glide(speed) {
    softness = speed;
    if (frame) return;
    gallery.style.scrollSnapType = "none";
    let before = null;

    function step(now) {
      if (!gallery.isConnected) { frame = null; return; }
      const time = before === null ? 16 : Math.max(0, now - before);
      position += (target - position) * (1 - Math.exp(-time / softness));
      before = now;
      if (still.matches || Math.abs(target - position) < .5) {
        gallery.scrollLeft = position = target;
        stop();
        return;
      }
      gallery.scrollLeft = position;
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }

  /* One painting at a time */
  function goTo(index) {
    const last = gallery.querySelectorAll(".painting-slide").length - 1;
    if (!frame) position = gallery.scrollLeft;
    target = clamp(index, 0, last) * gallery.clientWidth;
    glide(110);
  }

  function nearest() {
    const place = frame ? target : gallery.scrollLeft;
    return Math.round(place / gallery.clientWidth);
  }

  /* Full screen: the painting leaves on one side, the next enters on the other. */
  async function turnFull(direction, from = 0) {
    const image = document.getElementById("paintingFullscreenImage");
    const images = [...gallery.querySelectorAll(".painting-image")];
    const next = images[images.findIndex(item => item.src === image.src) + direction];
    if (turning) return;
    turning = true;
    const move = (a, b, ease) => image.animate(
      [{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)` }],
      { duration: still.matches ? 0 : 260, easing: ease, fill: "forwards" }
    );
    const moves = [];
    try {
      if (!direction || !next) {
        moves.push(move(from, 0, "ease-out"));
        await moves[0].finished;
      } else {
        const side = direction * window.innerWidth;
        moves.push(move(from, -side, "ease-in"));
        await moves[0].finished;
        if (full()) {
          image.src = next.src;
          image.alt = next.alt;
          await image.decode().catch(() => {});
          gallery.scrollLeft = images.indexOf(next) * gallery.clientWidth;
          moves.push(move(side, 0, "ease-out"));
          await moves[1].finished;
        }
      }
    } finally {
      moves.forEach(item => item.cancel());
      image.style.transform = "";
      turning = false;
    }
  }

  function step(direction) {
    if (full()) turnFull(direction);
    else goTo(nearest() + direction);
  }

  /* SCROLL WHEEL */
  window.addEventListener("wheel", event => {
    if (event.ctrlKey || !find()) return;
    if (!full() && !gallery.contains(event.target)) return;

    const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    // Sideways trackpad swipes already move smoothly on their own.
    if (sideways && !event.shiftKey && !full()) { stop(); return; }

    event.preventDefault();
    event.stopPropagation();
    if (drag) return;
    const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
    const amount = (sideways ? event.deltaX : event.deltaY) * unit;

    if (!full() && !inFocus()) {
      if (!frame) position = target = gallery.scrollLeft;
      target = clamp(target + amount, 0, end());
      glide(90);
      return;
    }

    // One push of the wheel moves one painting, however long it coasts.
    const now = performance.now();
    const size = Math.abs(amount);
    if (now - wheel.last > 160 || wheel.sum * amount < 0) {
      wheel.sum = wheel.peak = 0;
      wheel.locked = false;
    }
    wheel.last = now;
    wheel.sum += amount;
    wheel.peak = Math.max(wheel.peak, size);
    if (wheel.locked && now - wheel.stepped > 700 && size > wheel.peak * .6) wheel.locked = false;
    if (wheel.locked || Math.abs(wheel.sum) < 16) return;
    wheel.locked = true;
    wheel.stepped = now;
    step(Math.sign(amount));
  }, { capture: true, passive: false });

  /* DRAG */
  window.addEventListener("pointerdown", event => {
    dragged = false;
    if (event.pointerType !== "mouse" || event.button !== 0 || turning || !find()) return;
    if (!full() && !gallery.contains(event.target)) return;
    if (!full() && frame) {
      cancelAnimationFrame(frame);
      frame = null;
    }
    drag = {
      x: event.clientX, left: gallery.scrollLeft, moved: 0,
      index: nearest(), speed: 0, lastX: event.clientX, time: performance.now()
    };
  }, true);

  window.addEventListener("pointermove", event => {
    if (!drag) return;
    if (!(event.buttons & 1)) { release(); return; }
    drag.moved = event.clientX - drag.x;
    if (!dragged && Math.abs(drag.moved) < 5) return;
    dragged = true;
    document.documentElement.classList.add("is-sliding");

    const now = performance.now();
    const time = Math.max(1, now - drag.time);
    drag.speed = drag.speed * .6 + ((event.clientX - drag.lastX) / time) * .4;
    drag.lastX = event.clientX;
    drag.time = now;

    if (full()) {
      document.getElementById("paintingFullscreenImage").style.transform =
        `translateX(${drag.moved}px)`;
    } else {
      gallery.style.scrollSnapType = "none";
      gallery.scrollLeft = drag.left - drag.moved;
    }
  }, true);

  function release() {
    if (!drag) return;
    const { moved, index, time } = drag;
    const speed = performance.now() - time > 80 ? 0 : drag.speed;
    drag = null;
    document.documentElement.classList.remove("is-sliding");
    if (!dragged) {
      if (!full()) stop();
      return;
    }

    const far = Math.abs(moved) > window.innerWidth * .12;
    const flick = Math.abs(speed) > .35 && speed * moved > 0;
    const direction = far || flick ? -Math.sign(moved) : 0;

    if (full()) {
      turnFull(direction, moved);
    } else if (inFocus()) {
      goTo(index + direction);
    } else {
      position = gallery.scrollLeft;
      target = clamp(position - speed * 320, 0, end());
      glide(320);
    }
  }
  window.addEventListener("pointerup", release, true);
  window.addEventListener("pointercancel", release, true);
  window.addEventListener("dragstart", event => {
    if (event.target.matches?.(".painting-image, .painting-fullscreen img")) event.preventDefault();
  }, true);

  /* A drag never counts as a click. A real click ends any movement first. */
  window.addEventListener("click", event => {
    if (dragged || (turning && full())) {
      dragged = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (find()) stop();
  }, true);

  /* Leaving full screen: show the title of the painting now in view. */
  const refresh = () => requestAnimationFrame(() => {
    if (find() && inFocus() && !full()) gallery.dispatchEvent(new Event("scroll"));
  });
  window.addEventListener("click", refresh);
  window.addEventListener("keydown", event => {
    if (!find()) return;
    const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (full() && direction) {
      event.preventDefault();
      turnFull(direction);
    } else {
      stop();
      if (event.key === "Escape") refresh();
    }
  }, true);
})();
document.head.append(Object.assign(document.createElement("script"), { src: "name-icon.js" }));

/* =====================================================================
   PHONES
   Idle on laptops. The styles are at the end of typography.css.
===================================================================== */

;(() => {
  const phone = window.matchMedia("(max-width: 760px)");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const roomy = window.matchMedia("(min-height: 550px)");
  let undo = [];

  const make = (tag, className = "", parent = null) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (parent) parent.append(element);
    return element;
  };
  const clamp = value => Math.min(1, Math.max(0, value));
  const ramp = (value, from, to) => clamp((value - from) / (to - from));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  /* ---------- NAME AND TITLE ----------
     stage: the box the opening lives in. picture: what it opens with. */
  const openings = [
    { page: ".adam-page", stage: ".adam-hero-scroll", picture: ".adam-hero", old: ".adam-sticky-titles",
      en: ["Adam"], ar: ["\u0622\u062f\u0645"] },
    { page: ".about-page", stage: ".about-hero-scroll", picture: ".about-hero-image", old: ".about-sticky-title",
      en: ["about"], ar: ["\u0639\u0646\u0651\u064a"] },
    { page: "#heroImage", stage: ".hero-scroll", picture: "#heroImage", old: ".sticky-titles",
      en: ["artist statement"], ar: ["\u0628\u064a\u0627\u0646 \u0627\u0644\u0641\u0646\u0627\u0646"] },
    { page: ".lamp-page", stage: ".lamp-hero-scroll", picture: ".lamp-hero-media", old: ".lamp-sticky-titles",
      en: ["Moroccan", "Lantern"], ar: ["\u0641\u0627\u0646\u0648\u0633", "\u0645\u063a\u0631\u0628\u064a"] },
    { page: ".tazewell-page", stage: ".tz-opening-wrap", picture: ".tz-hero-image", old: ".tz-hero-title-wrap", logo: true },
    { page: ".wayfinding-page", stage: ".hero", old: ".opening", en: ["Wayfinding", "System Design"] },
    { page: ".paintings-page", stage: ".paintings-page", old: ".series-heading", long: true,
      en: ["memory in", "derealization"], ar: ["\u0627\u0644\u0630\u0627\u0643\u0631\u0629 \u0641\u064a", "\u062d\u0627\u0644\u0629 \u062a\u0628\u062f\u062f \u0627\u0644\u0648\u0627\u0642\u0639"] }
  ];

  function block(opening, arabic) {
    const box = make("div", "ph-block");
    const title = opening.logo ? make("div", "ph-logo", box)
      : opening.en ? make("div", "ph-title" + (opening.long ? " is-long" : ""), box) : null;
    if (title) title.setAttribute("aria-hidden", "true");
    if (opening.en) {
      [["en", opening.en], ["ar", arabic ? opening.ar : null]].forEach(([lang, lines]) => {
        const side = make("div", "", title);
        if (lang === "ar") { side.lang = "ar"; side.dir = "rtl"; }
        (lines || []).forEach(line => { make("span", "", side).textContent = line; });
      });
    }
    return box;
  }

  function open(root) {
    const opening = openings.find(item => root.querySelector(item.page));
    if (!opening || root.querySelector(".ph-region")) return;
    const stage = root.querySelector(opening.stage);
    if (!stage) return;
    const picture = opening.picture ? root.querySelector(opening.picture) : null;
    root.querySelectorAll(opening.old || "none").forEach(item => item.classList.add("ph-original"));
    stage.classList.add("ph-stage");

    // The Arabic leaves with the picture, as it does on a laptop.
    const titled = opening.en || opening.logo;
    const parts = [];
    const part = (region, arabic) => {
      const track = make("div", "ph-track", region);
      track.append(block(opening, arabic));
      parts.push({ region, track });
      return region;
    };
    const paper = make("div", "ph-region");
    if (picture) {
      picture.classList.add("ph-picture");
      part(picture, true);
      stage.append(paper);
      if (titled) part(paper, false);
    } else {
      stage.prepend(part(paper, true));
    }

    const fit = () => {
      const height = parts[0].track.firstChild.offsetHeight;
      if (!picture) {
        paper.style.height = parts[0].track.style.height = height + "px";
        return;
      }
      // After the picture has gone, the title stays for a moment.
      const rest = titled ? height + Math.round(window.innerWidth * .2) + 16 : 28;
      paper.style.height = rest + "px";
      parts.forEach(({ track }, i) => {
        track.style.top = (i ? -picture.offsetHeight : 0) + "px";
        track.style.height = picture.offsetHeight + rest + "px";
      });
    };
    const sizes = new ResizeObserver(fit);
    sizes.observe(picture || stage);
    sizes.observe(parts[0].track.firstChild);
    fit();
    undo.push(() => {
      sizes.disconnect();
      parts.forEach(({ track }) => track.remove());
      paper.remove();
      if (picture) picture.classList.remove("ph-picture");
      stage.classList.remove("ph-stage");
      root.querySelectorAll(".ph-original").forEach(item => item.classList.remove("ph-original"));
    });
  }

  /* ---------- LIGHT OR DARK ----------
     A tiny copy of each picture is enough to know what suits it. */
  const copies = new WeakMap();
  function brightness(source, x, y, width, height) {
    const film = source.tagName === "VIDEO";
    const across = film ? source.videoWidth : source.naturalWidth;
    if (!across || (film && source.readyState < 2)) return null;
    const down = film ? source.videoHeight : source.naturalHeight;
    const now = performance.now();
    let copy = copies.get(source);
    if (!copy || (film && now - copy.time > 400)) {
      const canvas = make("canvas");
      canvas.width = canvas.height = 24;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.fillStyle = "#f7f7f3";
      context.fillRect(0, 0, 24, 24);
      try {
        context.drawImage(source, 0, 0, 24, 24);
        copy = { time: now, data: context.getImageData(0, 0, 24, 24).data };
      } catch { return null; }
      copies.set(source, copy);
    }
    // The part of the picture that its frame really shows
    const box = source.getBoundingClientRect();
    const cover = getComputedStyle(source).objectFit === "cover";
    const scale = cover ? Math.max(box.width / across, box.height / down) : 0;
    const shownX = cover ? box.width / (across * scale) : 1, shownY = cover ? box.height / (down * scale) : 1;
    const cell = (value, shown) => Math.min(23, Math.max(0, Math.floor(((1 - shown) / 2 + value * shown) * 24)));
    let sum = 0, count = 0;
    for (let row = cell(y, shownY); row <= cell(y + height, shownY); row++) {
      for (let column = cell(x, shownX); column <= cell(x + width, shownX); column++) {
        const i = (row * 24 + column) * 4;
        sum += copy.data[i] * .299 + copy.data[i + 1] * .587 + copy.data[i + 2] * .114;
        count++;
      }
    }
    return sum / count / 255;
  }
  const suits = light => light === null || light < .7 ? "#fff" : "#111";

  /* ---------- THE NAME ----------
     Down: it leaves. A little way up: it comes back. */
  function name(root) {
    if (root.querySelector("#stage")) return;
    const link = make("a", "ph-name", document.body);
    link.href = "index.html";
    const word = make("span", "", link);
    word.textContent = "Fadi Azra";
    const pictures = [...root.querySelectorAll("img, video")]
      .filter(item => !item.closest(".ph-original, dialog, .painting-fullscreen, .paintings-gallery"));
    const opening = root.querySelector(".ph-picture");
    let last = window.scrollY, travel = 0, frame = 0, clock = null;

    const seen = element => {
      for (let item = element; item && item !== root; item = item.parentElement) {
        if (item.style.visibility === "hidden" || (item.style.opacity !== "" && +item.style.opacity < .4)) return false;
      }
      return element.offsetWidth > 0;
    };
    function paint() {
      frame = 0;
      if (link.classList.contains("is-away")) return;
      const box = word.getBoundingClientRect();
      const middle = (box.left + box.right) / 2;
      let under = null;
      // The last one in the page is the one on top.
      const candidates = opening ? [opening, ...pictures.filter(item => !opening.contains(item))] : pictures;
      candidates.forEach(item => {
        let { left, right, top, bottom } = item.getBoundingClientRect();
        if (bottom <= box.top || top >= box.bottom || left > middle || right < middle) return;
        const window_ = item.closest(".ph-cam");
        if (window_) {
          const edge = window_.getBoundingClientRect();
          top = Math.max(top, edge.top);
          bottom = Math.min(bottom, edge.bottom);
          if (bottom <= box.top || top >= box.bottom) return;
        }
        if (seen(item)) under = { item, left, right, top, bottom };
      });
      link.classList.toggle("on-paper", !under && last > 40);
      if (!under) link.classList.remove("is-light");
      if (!under) {
        word.style.setProperty("--from", "0%");
        word.style.setProperty("--to", "0%");
        return;
      }
      const { item, top, bottom } = under;
      const full = item.getBoundingClientRect();
      const percent = value => (clamp((value - box.top) / box.height) * 100).toFixed(1) + "%";
      word.style.setProperty("--from", percent(top));
      word.style.setProperty("--to", percent(bottom));
      const color = item === opening ? "#fff" : suits(brightness(item,
        clamp((box.left - full.left) / full.width), clamp((box.top - full.top) / full.height),
        Math.min(1, box.width / full.width), Math.min(1, box.height / full.height)));
      word.style.setProperty("--two", color);
      link.classList.toggle("is-light", color === "#fff");
    }
    const ask = () => { if (!frame) frame = requestAnimationFrame(paint); };
    function moved() {
      // The bounce at either end of a page is not a change of direction.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const now = Math.min(end, Math.max(0, window.scrollY));
      const step = now - last;
      last = now;
      travel = step * travel > 0 ? travel + step : step || travel;
      if (now < 8 || travel < -14) link.classList.remove("is-away");
      else if (travel > 8) link.classList.add("is-away");
      ask();
    }
    window.addEventListener("scroll", moved, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("load", ask);
    clock = setInterval(ask, 500);
    paint();
    undo.push(() => {
      window.removeEventListener("scroll", moved);
      window.removeEventListener("resize", ask);
      window.removeEventListener("load", ask);
      clearInterval(clock);
      cancelAnimationFrame(frame);
      link.remove();
    });
  }

  /* ---------- SECTIONS THAT HOLD STILL ----------
     Lengths are counted in screens of scrolling. */
  const STAY = .6, CHANGE = .42;
  let holds = [], frame = 0, screen = { small: 0, large: 0 };

  function measure() {
    const probe = make("div", "", document.body);
    probe.style.cssText = "position:fixed;top:0;visibility:hidden;pointer-events:none;height:100vh;height:100svh";
    screen.small = probe.offsetHeight;
    probe.style.height = "100lvh";
    screen.large = probe.offsetHeight || screen.small;
    probe.remove();
  }

  function hold(box, still, { length, layout, draw }) {
    box.classList.add("ph-hold");
    still.classList.add("ph-still");
    const item = { box, layout, draw, length };
    holds.push(item);
    undo.push(() => {
      holds = holds.filter(other => other !== item);
      box.classList.remove("ph-hold");
      still.classList.remove("ph-still");
      box.style.height = "";
    });
  }

  function place() {
    measure();
    holds.forEach(item => {
      item.box.style.height = item.length * screen.small + screen.large + "px";
      if (item.layout) item.layout();
    });
    drawAll();
  }
  function drawAll() {
    frame = 0;
    holds.forEach(item => {
      const { top, bottom } = item.box.getBoundingClientRect();
      if (bottom < -screen.large || top > screen.large * 2) return;
      item.draw(-top / screen.small);
    });
  }
  const request = () => { if (!frame) frame = requestAnimationFrame(drawAll); };

  // The one way that things trade places, on every page
  function appear(element, amount, y = 0) {
    const shown = amount > .001;
    element.style.opacity = amount;
    element.style.visibility = shown ? "visible" : "hidden";
    element.style.translate = y ? "0 " + y.toFixed(1) + "px" : "none";
    if (element.inert === shown) element.inert = !shown;
  }
  // How present something is that stays from one moment to another
  const presence = (at, from, to) => {
    const inside = from === null ? 1 : ramp(at, from - CHANGE * .55, from);
    const outside = to === null ? 0 : ramp(at, to, to + CHANGE * .55);
    return { amount: inside * (1 - outside), y: 20 * (1 - inside) - 18 * outside };
  };
  function tidy(elements) {
    undo.push(() => elements.forEach(element => {
      element.removeAttribute("style");
      element.inert = false;
      element.classList.remove("ph-beat");
    }));
  }

  // Everything in a scene must fit on the screen, on small phones too.
  function fitText(element) {
    element.style.zoom = "";
    let size = 1;
    const content = () => [...element.children].reduce((sum, child) => {
      const style = getComputedStyle(child);
      return sum + child.offsetHeight + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
    }, 0) * size;
    while (content() > screen.small - 40 && size > .74) {
      size -= .03;
      [...element.children].forEach(child => { child.style.zoom = size; });
    }
  }

  function sequence(box, still, beats, extra = null, lengths = null) {
    beats.forEach(beat => beat.classList.add("ph-beat"));
    tidy(beats);
    const times = [];
    let at = 0;
    beats.forEach((beat, i) => {
      const stay = lengths ? lengths[i] : STAY;
      times.push([i ? at : null, i < beats.length - 1 ? at + stay : null, at]);
      at += stay + CHANGE;
    });
    hold(box, still, {
      length: at - CHANGE,
      layout: () => beats.forEach(fitText),
      draw: now => {
        beats.forEach((beat, i) => {
          const { amount, y } = presence(now, times[i][0], times[i][1]);
          appear(beat, amount, y);
        });
        if (extra) extra(now, times);
      }
    });
  }

  /* ---------- HOME ----------
     Previews take turns by themselves, because a finger cannot hover.
     One tap opens a project. */
  function home(root) {
    const stage = root.querySelector("#stage");
    if (!stage) return;
    const events = new AbortController();
    const on = (target, type, run, options = {}) =>
      target.addEventListener(type, run, { ...options, signal: events.signal });
    const hover = (element, inside) => {
      if (!element) return;
      element.dispatchEvent(new MouseEvent(inside ? "mouseenter" : "mouseleave"));
      stage.querySelectorAll(".name-connection").forEach(arrow => {
        const length = arrow.querySelector("line").getAttribute("x2");
        if (+length) arrow.style.setProperty("--len", Math.ceil(length) + 1);
      });
    };
    // The name takes the color that suits each picture.
    const cards = [...stage.querySelectorAll(".preview-card")];
    const colors = cards.map(card => card.dataset.nameColor);
    const suit = card => {
      const image = card.querySelector("img");
      const light = image && brightness(image, .28, .4, .44, .2);
      if (light) card.dataset.nameColor = suits(light) === "#fff" ? "light" : "dark";
    };
    cards.forEach(card => {
      suit(card);
      const image = card.querySelector("img");
      if (image) on(image, "load", () => suit(card));
    });
    undo.push(() => cards.forEach((card, i) => { card.dataset.nameColor = colors[i]; }));
    const label = (row, side) => stage.querySelector(".axis-row." + row + " .axis-label." + side);
    const mode = () => stage.classList.contains("info-mode") ? "info"
      : stage.classList.contains("revealed") ? "projects" : "closed";
    let now = mode(), turn = null, shown = null, index = 0, hint = null, waiting = null, touch = null;

    function show(element) {
      if (shown) {
        shown.classList.remove("ph-now");
        hover(shown, false);
      }
      shown = element;
      if (shown) {
        shown.classList.add("ph-now");
        hover(shown, true);
      }
    }

    function rest() {
      clearTimeout(turn);
      show(null);
    }

    function next() {
      if (!stage.isConnected) return;
      const info = now === "info";
      const arabic = stage.classList.contains(info ? "info-ar" : "lang-ar");
      const items = [...stage.querySelectorAll(info
        ? ".info-nav." + (arabic ? "ar" : "en") + " .info-link"
        : ".project." + (arabic ? "ar" : "en"))];
      if (index >= items.length) {
        // One round in English, the next in Arabic.
        index = 0;
        const [from, to] = info ? ["info-en", "info-ar"] : ["lang-en", "lang-ar"];
        stage.classList.toggle(from, arabic);
        stage.classList.toggle(to, !arabic);
        next();
        return;
      }
      show(items[index++]);
      turn = setTimeout(next, 2700);
    }

    function change() {
      const state = mode();
      if (state === now) return;
      now = state;
      index = 0;
      rest();
      clearTimeout(hint);
      if (state === "closed") invite(4200);
      else if (!calm.matches) turn = setTimeout(next, 900);
    }
    const watch = new MutationObserver(change);
    watch.observe(stage, { attributes: true, attributeFilter: ["class"] });

    // While nothing is open, the lines draw now and then to show the way in.
    function invite(delay, row = "top") {
      if (calm.matches) return;
      hint = setTimeout(() => {
        const start = label(row, "en");
        hover(start, true);
        hint = setTimeout(() => {
          hover(start, false);
          invite(row === "top" ? 700 : 5200, row === "top" ? "bottom" : "top");
        }, 1500);
      }, delay);
    }

    function press(element) {
      const axis = element.matches(".axis-label") ? element : null;
      if (!axis || now !== "closed" || calm.matches) {
        rest();
        element.click();
        return;
      }
      if (waiting) return;
      // The arrow reaches across and leaves. Only then do the titles arrive.
      clearTimeout(hint);
      ["top", "bottom"].forEach(row => ["en", "ar"].forEach(side => {
        if (label(row, side) !== axis) hover(label(row, side), false);
      }));
      hover(axis, true);
      stage.classList.toggle("lang-ar", axis.matches(".ar"));
      stage.classList.toggle("lang-en", !axis.matches(".ar"));
      waiting = setTimeout(() => {
        hover(axis, false);
        waiting = setTimeout(() => {
          waiting = null;
          axis.click();
        }, 480);
      }, 680);
    }

    // Answer the finger directly. Phones otherwise treat a first tap as a hover.
    on(stage, "touchstart", event => {
      const point = event.touches[0];
      touch = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
    }, { passive: true });
    on(stage, "touchend", event => {
      const point = event.changedTouches[0];
      const target = event.target instanceof Element &&
        event.target.closest(".axis-label, .project, .info-link, .identity-button");
      if (!touch || !target || Math.hypot(point.clientX - touch.x, point.clientY - touch.y) > 14) return;
      event.preventDefault();
      press(target);
    }, { passive: false });

    if (now === "closed") invite(1400);
    else if (!calm.matches) turn = setTimeout(next, 900);
    undo.push(() => {
      events.abort();
      watch.disconnect();
      [turn, hint, waiting].forEach(clearTimeout);
    });
  }

  /* ---------- PAINTINGS ----------
     Swipe along the strip. A tap fills the screen, a tap returns. */
  function paintings(root) {
    const page = root.querySelector(".paintings-page.mode-strip");
    if (!page) return;
    const events = new AbortController();
    const on = (target, type, run, options = {}) => target.addEventListener(type, run, { ...options, signal: events.signal });
    const gallery = page.querySelector(".paintings-gallery");
    const slides = [...page.querySelectorAll(".painting-slide")];
    const meta = page.querySelector(".painting-meta");
    const full = page.querySelector(".painting-fullscreen");
    const image = full.querySelector("img");
    let current = -1, timer = null;
    const write = index => {
      meta.children[0].textContent = slides[index].dataset.title || "";
      meta.children[1].textContent = slides[index].dataset.details || "";
      meta.classList.remove("is-changing");
    };
    const follow = () => {
      const middle = gallery.scrollLeft + gallery.clientWidth / 2;
      const away = slides.map(slide => Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle));
      const index = away.indexOf(Math.min(...away));
      if (index === current) return;
      clearTimeout(timer);
      if (current < 0) write(index);
      else {
        meta.classList.add("is-changing");
        timer = setTimeout(write, 180, index);
      }
      current = index;
    };
    on(gallery, "scroll", follow, { passive: true });
    follow();
    on(gallery, "click", event => {
      const painting = event.target.closest(".painting-image");
      if (!painting) return;
      event.stopImmediatePropagation();
      image.src = painting.currentSrc || painting.src;
      image.alt = painting.alt;
      full.classList.toggle("is-wide", painting.naturalWidth > painting.naturalHeight);
      full.classList.add("open");
      full.setAttribute("aria-hidden", "false");
    }, { capture: true });
    on(full, "click", event => {
      event.stopImmediatePropagation();
      full.classList.remove("open");
      full.setAttribute("aria-hidden", "true");
    }, { capture: true });
    undo.push(() => {
      events.abort();
      clearTimeout(timer);
      full.classList.remove("open", "is-wide");
    });
  }

  /* Phones only start a film by themselves when it is silent. If a phone
     still refuses, the first frame shows and the first touch starts it. */
  function films(root) {
    const events = new AbortController();
    root.querySelectorAll("video[autoplay]").forEach(film => {
      film.muted = film.defaultMuted = true;
      film.playsInline = true;
      if (calm.matches) return;
      film.play().catch(() => {
        if (events.signal.aborted || !film.paused) return;
        const source = film.querySelector("source");
        if (source && !film.src) {
          film.preload = "auto";
          film.src = source.src + "#t=0.01";
        }
        document.addEventListener("touchend", () => film.play().catch(() => {}), { once: true, signal: events.signal });
      });
    });
    undo.push(() => events.abort());
  }

  /* The tall lantern film, made for phones */
  function tallFilm(root) {
    const film = root.querySelector(".lamp-hero-media video");
    if (!film) return;
    const play = () => { if (!calm.matches) film.play().catch(() => {}); };
    const back = () => {
      film.removeAttribute("src");
      film.load();
      play();
    };
    film.addEventListener("error", back, { once: true });
    film.src = "video/lamp-phone.mp4";
    play();
    undo.push(() => film.removeEventListener("error", back));
  }

  /* ---------- LANTERN ----------
     The description gives way to the drawings, then the sheets go by. */
  function lantern(root) {
    const story = root.querySelector(".lamp-story");
    if (!story) return;
    const text = story.querySelector(".lamp-intro-text");
    const parts = [...text.children];
    const groups = [parts.slice(0, 2), parts.slice(2)].map(items => {
      const group = make("div");
      items[0].before(group);
      group.append(...items);
      return group;
    });
    text.classList.add("is-visible");
    const content = story.querySelector(".lamp-gallery-content");
    const track = story.querySelector(".lamp-sheet-track");
    const sheets = track.children.length;
    const stay = .34, move = .5;
    undo.push(() => {
      groups.forEach(group => group.replaceWith(...group.childNodes));
      track.style.transform = "";
    });
    sequence(story, story.querySelector(".lamp-story-stage"), [...groups, content], (now, times) => {
      const at = now - times[2][2];
      let place = 0;
      for (let i = 1; i < sheets; i++) place += ease(ramp(at, i * stay + (i - 1) * move, i * (stay + move)));
      const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
      track.style.transform = "translate3d(" + (-place * step).toFixed(1) + "px,0,0)";
    }, [STAY, STAY, sheets * stay + (sheets - 1) * move]);
  }

  /* ---------- TAZEWELL ---------- */
  function tazewell(root) {
    root.querySelectorAll(".tz-scene").forEach(scene => {
      const still = scene.querySelector(".tz-scene-stage");
      sequence(scene, still, [...still.children]);
    });
    room(root);
  }

  // The view starts with the whole room, then goes to what each note is about.
  function room(root) {
    const story = root.querySelector(".tz-room3-story");
    if (!story) return;
    const figure = story.querySelector(".tz-room3");
    const notes = [...figure.querySelectorAll(".tz-callout")];
    // The picture is 177.78 wide and 100 high. Each view: its middle, and
    // its arrow from the note to the place.
    const views = [
      { x: 74, from: [58, 97], bend: [54, 76, 61, 54], to: [73, 41] },
      { x: 121, from: [133, 97], bend: [139, 86, 131, 74], to: [118, 66] },
      { x: 82, from: [66, 97], bend: [61, 76, 68, 58], to: [81, 47] }
    ];
    const tip = ({ bend, to }) => {
      const angle = Math.atan2(to[1] - bend[3], to[0] - bend[2]);
      const end = turn => (to[0] - 2.8 * Math.cos(angle + turn)).toFixed(1) + " " + (to[1] - 2.8 * Math.sin(angle + turn)).toFixed(1);
      return "M" + end(.5) + "L" + to.join(" ") + "L" + end(-.5);
    };
    const camera = make("div", "ph-cam", figure);
    const picture = make("div", "ph-move", camera);
    const image = make("img", "", picture);
    image.src = figure.querySelector("img").src;
    image.alt = figure.querySelector("img").alt;
    picture.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 177.78 100" aria-hidden="true">' + views.map(view =>
      '<path class="ph-line" pathLength="1" d="M' + view.from.join(" ") + "C" + view.bend.join(" ") + " " + view.to.join(" ") +
      '"/><path class="ph-tip" d="' + tip(view) + '"/>').join("") + "</svg>");
    const lines = [...picture.querySelectorAll(".ph-line")], tips = [...picture.querySelectorAll(".ph-tip")];
    tidy(notes);
    undo.push(() => camera.remove());
    let width = 0, height = 0;
    const first = .35, each = 1.05, go = .4;
    hold(story, story.querySelector(".tz-room3-sticky"), {
      length: first + each * 3 - .12,
      layout: () => {
        width = window.innerWidth;
        height = Math.min(screen.small * .58, width * 1.14);
        const card = Math.max(...notes.map(note => note.offsetHeight));
        const top = Math.max(16, (screen.small - height - card + 18) / 2);
        camera.style.cssText = "top:" + top + "px;height:" + height + "px";
        picture.style.width = height * 1.7778 + "px";
        picture.style.height = height + "px";
        figure.style.setProperty("--card-top", top + height - 18 + "px");
      },
      draw: now => {
        // Whole room: as wide as the screen, in the middle of the window.
        const whole = width / (height * 1.7778);
        let x = 0, y = height * (1 - whole) / 2, scale = whole;
        views.forEach((view, i) => {
          const begin = first + i * each;
          const t = ease(ramp(now, begin, begin + go));
          const left = Math.min(0, Math.max(width - height * 1.7778, width / 2 - view.x * height / 100));
          x = mix(x, left, t);
          y = mix(y, 0, t);
          scale = mix(scale, 1, t);
          const leaving = i < 2 ? ramp(now, begin + each - .1, begin + each + .08) : 0;
          lines[i].style.strokeDashoffset = 1 - ramp(now, begin + go, begin + go + .28);
          lines[i].style.opacity = 1 - leaving;
          tips[i].style.opacity = ramp(now, begin + go + .26, begin + go + .3) * (1 - leaving);
          const enter = ramp(now, begin + go - .12, begin + go + .1);
          appear(notes[i], enter * (1 - leaving), 20 * (1 - enter) - 18 * leaving);
        });
        picture.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" + scale.toFixed(4) + ")";
      }
    });
    undo.push(() => figure.style.removeProperty("--card-top"));
  }

  /* ---------- WAYFINDING ----------
     The scenes themselves come from wayfinding.js, as on a laptop. */
  function wayfinding(root) {
    const page = root.querySelector(".wayfinding-page");
    if (!page) return;
    const charts = [...page.querySelectorAll(".tree .chart")];
    charts.forEach((chart, i) => {
      const map = tallMap(i === 1);
      chart.append(map);
      const scene = chart.closest(".scene");
      const look = () => { if (scene.classList.contains("show-tree")) chart.classList.add("is-drawn"); };
      const watch = new MutationObserver(look);
      watch.observe(scene, { attributes: true, attributeFilter: ["class"] });
      look();
      undo.push(() => { watch.disconnect(); map.remove(); chart.classList.remove("is-drawn"); });
    });
    if (still()) page.querySelectorAll(".notebook").forEach(notebook);
  }

  // Sit with a page of notes. It moves up and its words arrive. Then the next.
  function notebook(box) {
    const area = box.querySelector(".sheets"), words = box.querySelector(".observations");
    const sheets = [...box.querySelectorAll(".sheet")], articles = [...words.querySelectorAll("article")];
    const stage = make("div");
    area.before(stage);
    stage.append(area, words);
    tidy([...sheets, ...articles, words]);
    undo.push(() => stage.replaceWith(...stage.childNodes));
    const look = .42, lift = .38, read = .62, each = look + lift + read + CHANGE;
    let sizes = [];
    hold(box, stage, {
      length: each * sheets.length - CHANGE,
      layout: () => {
        const width = window.innerWidth, high = screen.small;
        articles.forEach(article => { article.style.zoom = ""; });
        sizes = sheets.map((sheet, i) => {
          const image = sheet.querySelector("img");
          const ratio = (image.getAttribute("width") || image.naturalWidth || 612) /
            (image.getAttribute("height") || image.naturalHeight || 792);
          const caption = sheet.querySelector("figcaption") ? 34 : 0;
          const big = Math.min(width * .88, (high - 80 - caption) * ratio);
          let zoom = 1;
          const least = ratio > 1 ? big / ratio : high * .27;
          while (articles[i].offsetHeight * zoom > high - 64 - least && zoom > .8) {
            zoom -= .03;
            articles[i].style.zoom = zoom;
          }
          const text = articles[i].getBoundingClientRect().height;
          const small = Math.min(big / ratio, high * .5, high - text - 68);
          const top = Math.max(20, (high - small - text - 28) / 2);
          sheet.style.setProperty("--sheet-w", big + "px");
          sheet.style.setProperty("--sheet-x", (width - big) / 2 + "px");
          return { from: (high - big / ratio - caption) / 2, to: top, scale: small / (big / ratio), words: top + small + 28 };
        });
      },
      draw: now => {
        sheets.forEach((sheet, i) => {
          const begin = i * each, size = sizes[i];
          const { amount, y } = presence(now, i ? begin : null, i < sheets.length - 1 ? begin + each - CHANGE : null);
          const t = ease(ramp(now, begin + look, begin + look + lift));
          appear(sheet, amount, y);
          sheet.style.pointerEvents = amount > .5 ? "auto" : "none";
          sheet.style.setProperty("--sheet-y", mix(size.from, size.to, t).toFixed(1) + "px");
          sheet.style.setProperty("--sheet-s", mix(1, size.scale, t).toFixed(4));
          sheet.style.setProperty("--sheet-caption", 1 - ramp(t, 0, .3));
          sheet.classList.toggle("ph-lit", amount > .9);
          const enter = ramp(now, begin + look + lift * .5, begin + look + lift * 1.05);
          articles[i].style.top = size.words + "px";
          appear(articles[i], enter * amount, 20 * (1 - enter) + y);
        });
      }
    });
    words.style.setProperty("--words-top", "0px");
  }

  /* The same boxes and connections, stacked for a tall screen */
  function tallMap(mobile) {
    const ns = "http://www.w3.org/2000/svg";
    const colors = {start:'#e4ebff', plan:'#ffbdb4', pink:'#ffe1dc', way:'#fff0bf', pale:'#fff5d9', amenity:'#e3f1ec', note:'#c9fb80'};
    const add = (tag, attributes, parent) => {
      const element = document.createElementNS(ns, tag);
      Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
      if (parent) parent.append(element);
      return element;
    };
    const svg = add("svg", { viewBox: "0 0 360 620", class: "ph-map", role: "img", "aria-label": mobile
      ? "Early mobile flow. Resume a plan or find a starting point using the last stop, a known exhibit, or a landmark on the current floor."
      : "Early kiosk flow. Pick interests and review a plan, or choose a destination and route preference. Both paths lead to the phone." });
    const routes = add("g", { stroke: "#7c8077", "stroke-width": 1.15, fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
    const boxes = add("g", { "font-family": "Helvetica Neue,Arial,sans-serif", fill: "#23241f", "text-anchor": "middle" }, svg);
    const nodes = {};
    function note(id, x, y, w, h, color, title, step, size = 17) {
      const group = add("g", { transform: "translate(" + x + " " + y + ")", "data-i": step, style: "--i:" + step * 9 }, boxes);
      nodes[id] = { x, y, w, h };
      add("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 2, fill: colors[color], stroke: "#514f42", "stroke-opacity": .26 }, group);
      const lines = title.split("|"), gap = size * 1.13;
      lines.forEach((line, i) => {
        add("text", { y: gap * (i - (lines.length - 1) / 2) + size * .34, "font-size": size }, group).textContent = line;
      });
    }
    function line(d, step) {
      add("path", { d, pathLength: 1, "stroke-dasharray": "1 1", "data-i": step, style: "--i:" + (step * 9 - 5) }, routes);
    }
    function connect(from, to, step, at) {
      const a = nodes[from], b = nodes[to], end = b.y - b.h / 2, start = a.y + a.h / 2;
      const middle = at ?? (start + end) / 2;
      line("M" + a.x + " " + start + " V" + middle + " H" + b.x + " V" + end, step);
    }
    const split = (root, items, step, at) => items.forEach(id => connect(root, id, step, at));
    const merge = (items, root, step, at) => items.forEach(id => connect(id, root, step, at));
    if (!mobile) {
      note('k',62,34,96,44,'start','Kiosk',0,20);
      note('n',242,34,226,58,'note','Keep a back button on every screen.|Show closures and timed events.|Reset the kiosk when the visitor leaves.',1.6,11);
      line('M110 34H129',1.6);
      note('p',90,112,162,38,'plan','Plan your visit',1,17);
      note('w',270,112,162,38,'way','Find your way',1,17);
      split('k',['p','w'],1,80);
      note('r',90,168,162,34,'pink','Recommend exhibits',2,13.5);
      note('l',270,168,162,40,'pale','Use the kiosk as|the starting point',2,13);
      connect('p','r',2);connect('w','l',2);
      // A single line runs down between the six interests.
      line('M90 185V358',3);
      ['Family|Favorites','The Human|Experience','Space &|Innovation','Earth &|Environment','Transportation|& Engineering','Must-Sees'].forEach((title,i)=>
        note('c'+i,i%2?132.5:47.5,220+48*(i>>1),79,40,'pink',title,3+i*.055,11));
      note('it',90,380,162,44,'pink','A personalized route|for the day',4.25,13);
      note('rv',90,450,162,44,'pink','Review, save or|remove stops',5.4,13);
      note('qr',90,590,162,46,'plan','Scan to take the|plan with you',7,13.5);
      connect('it','rv',5.4);connect('rv','qr',7);
      // Destinations and their follow-ups leave one line and join another.
      const rows=[218,262,308,362];
      line('M194 188V362',3);
      rows.forEach((y,i)=>{
        line('M194 '+y+'H201',3+.07*i);
        line('M'+(i?350:264)+' '+y+'H356',i?5:4.4);
        if(i)line('M264 '+y+'H268',4);
        note('d'+i,232.5,y,63,30,i===3?'amenity':'way',['Exit','Parking','Exhibit','Amenities'][i],3+.07*i,12);
    });
      line('M356 218V396H270V408',5);
      note('park',309,262,82,34,'pale','A, B, C or|skip this step',4,11);
      note('ex',309,308,82,34,'pale','Type a name,|select an exhibit',4,10);
      ['Restrooms','Coat check','Food'].forEach((t,i)=>note('am'+i,309,342+20*i,82,17,'amenity',t,4,11));
      note('a',270,428,162,40,'pale','Would you like an|accessible route?',5,13);
      note('an',270,484,162,38,'note','If yes, take the elevator|between floors.',5.2,11.5);
      line('M270 448V465',5.2);
      note('dir',270,536,162,32,'pale','Show the route',6,13.5);
      note('scan',270,590,162,46,'way','Scan for directions|on the phone',7,13.5);
      line('M270 503V520',6);connect('dir','scan',7);
    } else {
      note('m',62,34,96,44,'start','Mobile',0,20);
      note('back',242,34,204,46,'note','Keep \u201cBack\u201d and \u201cI\u2019m lost\u201d|within reach.',1.5,12.5);
      line('M110 34H140',1.5);
      note('p',90,112,162,38,'plan','My plan',1,17);
      note('w',270,112,162,38,'way','Find your way',1,17);
      split('m',['p','w'],1,80);
      note('s0',46,186,74,64,'pink','Start|visit',2,12.5);
      note('s1',132,170,82,32,'pink','Continue visit',2.09,11);
      note('s2',132,206,82,32,'pink','Complete stop',2.18,11);
      split('p',['s0','s1'],2,143);
      line('M90 143H178V206H173',2);
      note('first',46,276,74,60,'pink','Directions|to the first|stop',3,12);
      note('stop',132,276,82,60,'pink','Show the|current stop',3,12);
      connect('s0','first',3);connect('s2','stop',3);
      line('M91 170H87V234H132',3);
      note('next',90,352,162,44,'pink','Continue to the|next stop',4,13);
      merge(['first','stop'],'next',4);
      note('ticket',90,424,162,44,'note','Does the exhibit need|a separate ticket?',4.4,12.5);
      connect('next','ticket',4.4);
      note('scan',90,498,166,48,'note','Start from the kiosk where|the visitor scanned the code.',4.7,11.5);
      connect('ticket','scan',4.7);
      note('here',270,170,162,38,'way','Where are you now?',2,15);
      connect('w','here',2);
      note('n',270,234,162,66,'note','Keep My Plan available. If|someone goes off track, how|can I update the plan|without losing it?',2.3,11.5);
      line('M270 189V201',2.3);
      note('new',227,310,77,44,'pale','Start from a|new location',3,11);
      note('last',313,310,77,44,'pale','Start from my|last stop',3.2,11);
      line('M270 267V277H227V288',3);line('M270 277H313V288',3);
      note('name',227,372,77,40,'pale','I know|the exhibit',4,12);
      note('unsure',313,372,77,40,'way','I\u2019m not|sure',4.3,12.5);
      split('new',['name','unsure'],4,342);
      note('where',227,436,77,40,'pale','Where are|you going?',5,12);
      note('go',227,500,77,40,'pale','Get|directions',6,12);
      connect('name','where',5);connect('where','go',6);
      note('fl',313,436,77,40,'pale','Which level|are you on?',5,12);
      connect('unsure','fl',5);
      line('M313 456V541',7);
      ['Entry Hall','Lower','Main','Balcony'].forEach((t,i)=>note('fl'+i,313,472+20*i,77,17,'pale',t,6+.06*i,11));
      line('M313 541V550H270V556',7);
      note('see',270,587,166,60,'way','What can you see?|Pick a nearby landmark|or look up an exhibit.',7,12.5);
    }
    return svg;
  }

  /* The next project shows its picture when it reaches the middle. */
  function nextProject(root) {
    const link = root.querySelector(".project-nav__next");
    if (!link) return;
    const film = link.querySelector("video");
    const watch = new IntersectionObserver(([entry]) => {
      link.classList.toggle("is-near", entry.isIntersecting);
      if (!film) return;
      if (entry.isIntersecting && !calm.matches) film.play().catch(() => {});
      else film.pause();
    }, { rootMargin: "0px 0px -24% 0px", threshold: .95 });
    watch.observe(link.querySelector(".project-nav__title"));
    if (film) film.preload = "auto";
    undo.push(() => { watch.disconnect(); link.classList.remove("is-near"); });
  }

  /* ---------- START ---------- */
  const still = () => roomy.matches && !calm.matches;
  function clear() {
    undo.reverse().forEach(run => run());
    undo = [];
    holds = [];
  }
  function start() {
    clear();
    const root = document.getElementById("swup");
    if (!root) return; if (!phone.matches) { if (matchMedia("(hover: none)").matches) { home(root); nextProject(root); } return; }
    [open, home, paintings, films, tallFilm, still() && lantern, still() && tazewell, wayfinding, nextProject, name].forEach(run => {
      try { if (run) run(root); } catch (error) { console.error(error); }
    });
    if (!holds.length) return;
    let width = window.innerWidth;
    const resize = () => {
      // The browser bar coming and going is not a new size.
      if (window.innerWidth === width) { request(); return; }
      width = window.innerWidth;
      place();
    };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("load", place);
    if (document.fonts) document.fonts.ready.then(() => { if (holds.length) place(); });
    undo.push(() => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", resize);
      window.removeEventListener("load", place);
      cancelAnimationFrame(frame);
      frame = 0;
    });
    place();
  }

  swup.hooks.before("content:replace", clear);
  swup.hooks.on("page:view", start);
  [phone, calm, roomy].forEach(query => query.addEventListener("change", start));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();

/* Phones and tablets: draw the laptop's arrow, because they turn it into an
   emoji. Also center the film on the contact page. */
;(() => {
  if (!window.matchMedia("(max-width: 760px), (hover: none)").matches) return;

  const style = document.createElement("style");
  style.textContent = `
    .site-arrow { display: inline-block; width: .81em; height: .81em; margin-left: .06em; vertical-align: -.08em; fill: currentColor; }
    @media (max-width: 760px) {
      #swup .contact-page .contact-video-wrap .contact-video { margin-inline: auto; }
    }
  `;
  // Outside the part that changes between pages, so it always stays.
  document.body.append(style);

  function drawArrows() {
    const root = document.getElementById("swup");
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walker.nextNode()) {
      if (walker.currentNode.data.includes("\u2197")) found.push(walker.currentNode);
    }
    found.forEach(text => {
      const holder = document.createElement("template");
      holder.innerHTML = '<svg class="site-arrow" width="14" height="14" viewBox="28 33 839 837" aria-hidden="true">' +
        '<path d="M867 33 552 153l11 26 174-47L28 845l24 25 713-712-47 174 23 17z"/></svg>';
      const rest = text.splitText(text.data.indexOf("\u2197"));
      rest.data = rest.data.slice(1).replace(/^\ufe0e|^\ufe0f/, "");
      rest.before(holder.content);
    });
  }

  swup.hooks.on("page:view", drawArrows);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", drawArrows, { once: true });
  else drawArrows();
})();

/* Touch screens: upright ones use the phone layout and sideways ones use the
   laptop layout, whatever their size. */
;(() => {
  const touch = window.matchMedia("(hover: none)");
  const upright = window.matchMedia("(orientation: portrait)");
  const meta = document.querySelector('meta[name="viewport"]');
  const view = window.visualViewport;
  if (!meta || !view || !touch.matches || window.top !== window) return;

  const normal = meta.content;
  let last = 0;
  function fit() {
    // The real width of the screen, whatever the page is set to now
    const width = Math.round(view.width * view.scale);
    if (Math.abs(width - last) < 3) return;
    last = width;
    const layout = upright.matches ? (width > 760 ? 760 : 0) : (width < 800 ? 800 : 0);
    meta.content = layout ? "width=" + layout : normal;
  }
  fit();
  window.addEventListener("resize", fit);
  upright.addEventListener("change", fit);
})();

/* Laptops: over a dark picture the fixed name turns white, only as far as the
   picture reaches. Everywhere else it stays as it is. */
;(() => {
  const wide = window.matchMedia("(min-width: 761px)");
  const copies = new WeakMap();
  let pictures = [], frame = 0, painted = false;

  // A tiny copy of a picture tells how dark the part behind the name is.
  function isDark(picture, name) {
    // The films are dark, and their light changes, so the name keeps one color.
    if (picture.tagName === "VIDEO") return true;
    const width = picture.naturalWidth, height = picture.naturalHeight;
    if (!width) return false;
    let copy = copies.get(picture);
    if (!copy) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 32;
      const context = canvas.getContext("2d");
      context.fillStyle = "#f7f7f3";
      context.fillRect(0, 0, 32, 32);
      try {
        context.drawImage(picture, 0, 0, 32, 32);
        copy = context.getImageData(0, 0, 32, 32).data;
      } catch { return false; }
      copies.set(picture, copy);
    }
    const box = picture.getBoundingClientRect();
    const scale = getComputedStyle(picture).objectFit === "cover"
      ? Math.max(box.width / width, box.height / height) : 0;
    const cell = (value, start, size, whole) => {
      const shown = scale ? size / (whole * scale) : 1;
      const place = (1 - shown) / 2 + (value - start) / size * shown;
      return Math.min(31, Math.max(0, Math.floor(place * 32)));
    };
    let sum = 0, count = 0;
    for (let y = cell(name.top, box.top, box.height, height); y <= cell(name.bottom, box.top, box.height, height); y++) {
      for (let x = cell(name.left, box.left, box.width, width); x <= cell(name.right, box.left, box.width, width); x++) {
        const i = (y * 32 + x) * 4;
        sum += copy[i] * .299 + copy[i + 1] * .587 + copy[i + 2] * .114;
        count++;
      }
    }
    return sum / count < 97;
  }

  function isShown(element) {
    let amount = 1;
    for (let item = element; item && item !== document.body; item = item.parentElement) {
      const style = getComputedStyle(item);
      if (style.visibility === "hidden") return false;
      amount *= +style.opacity;
    }
    return amount > .5;
  }

  function paint() {
    frame = 0;
    const base = document.querySelector("#fadi-site-home-link > .fadi-link-base");
    if (!base) return;
    const name = base.getBoundingClientRect();
    // These openings already have their own color change.
    const opening = document.querySelector(".adam-page, .about-page, .tazewell-page") && scrollY < innerHeight;
    let edge = null;
    if (wide.matches && !opening && name.width) {
      const middle = (name.left + name.right) / 2;
      pictures.forEach(picture => {
        const box = picture.getBoundingClientRect();
        if (box.bottom <= name.top || box.top >= name.bottom || box.left > middle || box.right < middle) return;
        if (isShown(picture)) edge = isDark(picture, name) ? box : null;
      });
    }
    if (!edge) {
      if (painted) ["color", "background-image", "-webkit-background-clip", "background-clip"]
        .forEach(property => base.style.removeProperty(property));
      painted = false;
      return;
    }
    painted = true;
    const place = value => Math.min(100, Math.max(0, (value - name.top) / name.height * 100)).toFixed(1) + "%";
    const from = place(edge.top), to = place(edge.bottom);
    base.style.setProperty("color", "transparent", "important");
    base.style.setProperty("background-image", "linear-gradient(#111 " + from + ", #fff " + from + ", #fff " + to + ", #111 " + to + ")", "important");
    base.style.setProperty("-webkit-background-clip", "text", "important");
    base.style.setProperty("background-clip", "text", "important");
  }
  const ask = () => { if (!frame) frame = requestAnimationFrame(paint); };
  function collect() {
    pictures = [...document.querySelectorAll("#swup img, #swup video")]
      .filter(item => !item.closest("dialog, .painting-fullscreen, .paintings-gallery, .project-nav, #stage"));
    ask();
  }

  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  setInterval(() => { if (!document.hidden && wide.matches) ask(); }, 500);
  swup.hooks.on("page:view", collect);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", collect, { once: true });
  else collect();
})();
