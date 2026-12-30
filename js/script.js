(() => {
  const cards = Array.from(document.querySelectorAll(".gallery-card"));
  const filters = Array.from(document.querySelectorAll(".filter-button"));
  const visibleCount = document.querySelector("#visible-count");
  const lightbox = document.querySelector("#lightbox");
  const lightboxImage = lightbox.querySelector(".lightbox-image");
  const lightboxTitle = lightbox.querySelector(".lightbox-title");
  const lightboxCategory = lightbox.querySelector(".lightbox-category");
  const lightboxCounter = lightbox.querySelector(".lightbox-counter");
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector("#primary-menu");
  let visibleCards = cards;
  let currentIndex = 0;
  let previousFocus = null;

  function applyFilter(category) {
    visibleCards = cards.filter((card) => category === "all" || card.dataset.category === category);
    cards.forEach((card) => {
      const isVisible = visibleCards.includes(card);
      card.hidden = !isVisible;
      if (isVisible) {
        card.style.animationDelay = `${Math.min(visibleCards.indexOf(card) * 35, 280)}ms`;
      }
    });
    visibleCount.textContent = String(visibleCards.length);
    filters.forEach((filter) => {
      const isActive = filter.dataset.filter === category;
      filter.classList.toggle("is-active", isActive);
      filter.setAttribute("aria-pressed", String(isActive));
    });
  }

  function renderLightbox() {
    const card = visibleCards[currentIndex];
    const image = card.querySelector("img");
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = card.dataset.alt;
    lightboxTitle.textContent = card.dataset.title;
    lightboxCategory.textContent = card.dataset.category.toUpperCase();
    lightboxCounter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(visibleCards.length).padStart(2, "0")}`;
  }

  function openLightbox(card) {
    currentIndex = visibleCards.indexOf(card);
    if (currentIndex < 0) return;
    previousFocus = document.activeElement;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lightbox.inert = false;
    document.body.classList.add("is-locked");
    lightbox.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    if (!lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightbox.inert = true;
    document.body.classList.remove("is-locked");
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  }

  function moveLightbox(direction) {
    currentIndex = (currentIndex + direction + visibleCards.length) % visibleCards.length;
    renderLightbox();
  }

  function setMenuOpen(isOpen) {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    navMenu.classList.toggle("is-open", isOpen);
  }

  filters.forEach((filter) => {
    filter.addEventListener("click", () => applyFilter(filter.dataset.filter));
  });
  cards.forEach((card) => card.addEventListener("click", () => openLightbox(card)));
  lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => moveLightbox(-1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => moveLightbox(1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (lightbox.classList.contains("is-open")) {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowRight") moveLightbox(1);
      if (event.key === "ArrowLeft") moveLightbox(-1);
      if (event.key === "Tab") {
        const focusable = Array.from(lightbox.querySelectorAll("button"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) setMenuOpen(false);
  });
})();
