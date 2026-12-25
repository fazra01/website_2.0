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