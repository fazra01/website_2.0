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

function initLampSheetGallery(page) {
  const gallery = page.querySelector(".lamp-gallery");
  if (!gallery) return function () {};

  const stage = gallery.querySelector(".lamp-gallery-stage");
  const content = gallery.querySelector(".lamp-gallery-content");
  const track = gallery.querySelector(".lamp-sheet-track");
  const slides = [...gallery.querySelectorAll(".lamp-sheet")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!stage || !content || !track || slides.length < 2) return function () {};

  let driven = false;
  let step = 0;
  let lead = 0;
  let frame = null;
  let measureFrame = null;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const ease = value => value * value * (3 - 2 * value);
  const position = index => slides[index].offsetLeft - slides[0].offsetLeft;

  function render() {
    frame = null;
    if (!driven) return;

    const rect = gallery.getBoundingClientRect();
    // Let the description leave the frame before the drawing section appears.
    const revealDistance = Math.max(1, window.innerHeight * .45);
    const entry = ease(clamp((revealDistance - rect.top) / revealDistance, 0, 1));

    content.style.opacity = String(entry);
    content.style.transform = "translate3d(0," + ((1 - entry) * 42) + "px,0)";

    const progress = clamp((-rect.top - lead) / step, 0, slides.length - 1);
    const index = Math.floor(progress);
    const next = Math.min(index + 1, slides.length - 1);
    const phase = ease(clamp((progress - index - .22) / .56, 0, 1));
    const distance = position(index) + (position(next) - position(index)) * phase;
    track.style.transform = "translate3d(" + (-distance) + "px,0,0)";
  }

  function handleScroll() {
    if (driven && frame === null) frame = requestAnimationFrame(render);
  }

  function disable() {
    driven = false;
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    gallery.classList.remove("is-story-driven");
    gallery.style.removeProperty("--gallery-height");
    content.style.removeProperty("opacity");
    content.style.removeProperty("transform");
    track.style.removeProperty("transform");
  }

  function measure() {
    measureFrame = null;
    if (motion.matches || window.innerHeight < 420 ||
        !window.CSS?.supports("position", "sticky")) {
      disable();
      return;
    }

    gallery.classList.add("is-story-driven");
    if (getComputedStyle(stage).position !== "sticky") {
      disable();
      return;
    }

    driven = true;
    const height = stage.offsetHeight;
    step = Math.max(260, Math.round(height * .82));
    lead = Math.round(height * .12);
    const tail = Math.round(height * .28);
    gallery.style.setProperty("--gallery-height",
      (height + lead + step * (slides.length - 1) + tail) + "px");
    if (frame !== null) cancelAnimationFrame(frame);
    render();
  }

  function scheduleMeasure() {
    if (measureFrame === null) measureFrame = requestAnimationFrame(measure);
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", scheduleMeasure);
  motion.addEventListener?.("change", scheduleMeasure);
  measure();

  return function cleanupLampSheetGallery() {
    if (measureFrame !== null) cancelAnimationFrame(measureFrame);
    window.removeEventListener("scroll", handleScroll);
    window.removeEventListener("resize", scheduleMeasure);
    motion.removeEventListener?.("change", scheduleMeasure);
    disable();
  };
}

function initMoroccanLampPage() {
  const page = document.querySelector(".lamp-page");
  if (!page) return function () {};

  const cleanupSheets = initLampSheetGallery(page);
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

  function updateTitles() {
    frame = null;
    const bottom = media.getBoundingClientRect().bottom;
    titles.forEach(title => {
      const rect = title.getBoundingClientRect();
      const split = rect.height
        ? Math.max(0, Math.min(1, (bottom - rect.top) / rect.height))
        : 0;
      title.style.setProperty("--split", (split * 100) + "%");
    });
  }

  function handleScroll() {
    if (frame === null) frame = requestAnimationFrame(updateTitles);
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
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleScroll);
  updateTitles();

  return function cleanupMoroccanLampPage() {
    cleanupSheets();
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
    window.removeEventListener("scroll", handleScroll);
    window.removeEventListener("resize", handleScroll);
  };
}

let cleanupCurrentPage = function () {};


function initCurrentPage() {

  cleanupCurrentPage();
  cleanupCurrentPage = function () {};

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