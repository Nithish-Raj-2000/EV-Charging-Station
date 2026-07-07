/* Projects page: filter chips with FLIP reflow animation + lightbox
   (keyboard navigable, focus-trapped, Esc closes). */

(() => {
  const grid = document.querySelector("[data-filter-grid]");
  if (!grid) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chips = [...document.querySelectorAll(".filter-chip")];
  const cards = [...grid.querySelectorAll(".project-card")];

  /* ---- FLIP filtering ---- */
  function applyFilter(category) {
    // First: record current positions of visible cards
    const first = new Map();
    cards.forEach((card) => {
      if (!card.classList.contains("is-filtered")) {
        first.set(card, card.getBoundingClientRect());
      }
    });

    // Apply the filter
    cards.forEach((card) => {
      const match = category === "all" || card.dataset.category === category;
      card.classList.toggle("is-filtered", !match);
    });

    if (reduced) return;

    // Last + Invert + Play
    cards.forEach((card) => {
      if (card.classList.contains("is-filtered")) return;
      const last = card.getBoundingClientRect();
      const prev = first.get(card);

      if (!prev) {
        // Newly shown card: fade in
        card.animate(
          [{ opacity: 0, transform: "scale(0.92)" }, { opacity: 1, transform: "none" }],
          { duration: 350, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        return;
      }
      const dx = prev.left - last.left;
      const dy = prev.top - last.top;
      if (dx || dy) {
        card.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
          { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      }
    });
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", c === chip));
      applyFilter(chip.dataset.filter);
    });
  });

  /* ---- Lightbox ---- */
  const lightbox = document.getElementById("lightbox");
  if (!lightbox) return;

  const mediaHost = lightbox.querySelector(".lightbox-media");
  const titleEl = lightbox.querySelector(".lightbox-title");
  const metaEl = lightbox.querySelector(".lightbox-meta");
  const closeBtn = lightbox.querySelector(".lightbox-close");
  const prevBtn = lightbox.querySelector(".lightbox-prev");
  const nextBtn = lightbox.querySelector(".lightbox-next");

  let openIndex = -1;
  let lastFocus = null;

  const visibleCards = () => cards.filter((c) => !c.classList.contains("is-filtered"));

  function render(card) {
    const ph = card.querySelector(".ph");
    mediaHost.innerHTML = "";
    const clone = ph.cloneNode(false);
    clone.style.minHeight = "0";
    mediaHost.appendChild(clone);
    titleEl.textContent = card.dataset.title;
    metaEl.textContent = card.dataset.meta;
  }

  function open(card) {
    lastFocus = document.activeElement;
    openIndex = visibleCards().indexOf(card);
    render(card);
    lightbox.classList.add("is-open");
    document.body.classList.add("nav-locked");
    closeBtn.focus();
  }

  function close() {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("nav-locked");
    openIndex = -1;
    lastFocus?.focus();
  }

  function step(dir) {
    const list = visibleCards();
    openIndex = (openIndex + dir + list.length) % list.length;
    render(list[openIndex]);
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => open(card));
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });

  document.addEventListener("keydown", (e) => {
    if (openIndex < 0) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
    if (e.key === "Tab") {
      // Focus trap inside the dialog
      const items = [closeBtn, prevBtn, nextBtn];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
