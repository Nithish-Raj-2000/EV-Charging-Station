/* Milestones timeline: as the visitor scrolls the years, the sticky
   photo panel cross-fades to the matching image and caption, and the
   active year node gets the pulsing "bullet" ring. */
(function () {
  "use strict";

  var items = Array.prototype.slice.call(
    document.querySelectorAll(".timeline-item")
  );
  var photos = document.querySelectorAll(".tl-photo");
  var label = document.querySelector(".tl-photo-label");
  if (!items.length || !photos.length) return;

  function activate(index) {
    items.forEach(function (el, i) {
      el.classList.toggle("is-active", i === index);
    });
    photos.forEach(function (el, i) {
      el.classList.toggle("is-active", i === index);
    });
    var caption = items[index].getAttribute("data-caption");
    if (label && caption) label.textContent = caption;
  }

  if (!("IntersectionObserver" in window)) {
    activate(0);
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) activate(items.indexOf(entry.target));
      });
    },
    /* a narrow horizontal band around the viewport centre decides the year */
    { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
  );
  items.forEach(function (el) { observer.observe(el); });

  activate(0);
})();
