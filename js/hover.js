/* Cursor-tracked card spotlight.
   Feeds --mx / --my custom properties consumed by the
   "Interactive hover system" block in components.css. */
(function () {
  "use strict";

  // Touch devices get no hover — skip the listener entirely
  if (window.matchMedia && window.matchMedia("(hover: none)").matches) return;

  var SELECTOR =
    ".card, .review-chip, .testimonial, .panel, .stat-card, " +
    ".auth-card, .product-card, .project-card, .cta-banner";

  document.addEventListener(
    "pointermove",
    function (e) {
      if (!e.target || !e.target.closest) return;
      var el = e.target.closest(SELECTOR);
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    },
    { passive: true }
  );
})();
