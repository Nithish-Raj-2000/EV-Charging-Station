/* Sticky header, hamburger overlay menu (focus-trapped),
   scroll-to-top button, and page fade transitions. */

document.documentElement.classList.add("js");

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- Page fade-in ---- */
function markLoaded() {
  document.body.classList.add("is-loaded");
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", markLoaded);
} else {
  markLoaded();
}
// Restore visibility when returning via back/forward cache
window.addEventListener("pageshow", () => {
  document.body.classList.remove("is-exiting");
  markLoaded();
});

/* ---- Fade-out on internal navigation (progressive enhancement) ---- */
document.addEventListener("click", (e) => {
  if (reducedMotion) return;
  const link = e.target.closest("a[href]");
  if (!link) return;
  const href = link.getAttribute("href");
  const isInternalPage =
    href && href.endsWith(".html") && !href.startsWith("http") && !link.target;
  if (!isInternalPage || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

  e.preventDefault();
  document.body.classList.add("is-exiting");
  setTimeout(() => { location.href = href; }, 200);
});

/* ---- Everything that lives inside the injected header ----
   include.js injects the header synchronously and loads before this
   script, so the elements are guaranteed to exist here. */
(() => {
  const header = document.getElementById("siteHeader");
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");
  if (!header || !toggle || !nav) return;

  // Sticky glass header past 60px
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 60);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Hamburger overlay
  const focusables = () =>
    nav.querySelectorAll("a[href]");

  function openMenu() {
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    document.body.classList.add("nav-locked");
    focusables()[0]?.focus();
  }

  function closeMenu(returnFocus = true) {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("nav-locked");
    if (returnFocus) toggle.focus();
  }

  toggle.addEventListener("click", () => {
    nav.classList.contains("is-open") ? closeMenu() : openMenu();
  });

  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeMenu(false);
  });

  document.addEventListener("keydown", (e) => {
    if (!nav.classList.contains("is-open")) return;

    if (e.key === "Escape") {
      closeMenu();
      return;
    }
    if (e.key === "Tab") {
      // Trap focus between the toggle button and the nav links
      const items = [toggle, ...focusables()];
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

/* ---- Scroll-to-top button ---- */
const toTop = document.getElementById("toTop");
if (toTop) {
  window.addEventListener(
    "scroll",
    () => toTop.classList.toggle("is-visible", window.scrollY > 600),
    { passive: true }
  );
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });
}
