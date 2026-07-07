/* Scroll reveals (IntersectionObserver) with 80ms stagger inside
   [data-reveal-group] containers, plus count-up numbers on [data-count]. */

const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- Reveals ---- */
const revealed = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealed.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll("[data-reveal]").forEach((el) => {
  const group = el.closest("[data-reveal-group]");
  if (group && !prefersReduced) {
    const siblings = [...group.querySelectorAll("[data-reveal]")];
    el.style.transitionDelay = `${siblings.indexOf(el) * 80}ms`;
  }
  revealed.observe(el);
});

/* ---- Count-up numbers ---- */
function formatNumber(value, decimals) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || "0", 10);
  const suffix = el.dataset.suffix || "";
  const duration = 1600;

  if (prefersReduced || Number.isNaN(target)) {
    el.textContent = formatNumber(target || 0, decimals) + suffix;
    return;
  }

  const start = performance.now();
  (function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
    el.textContent = formatNumber(target * eased, decimals) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  })(start);
}

const counted = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      countUp(entry.target);
      counted.unobserve(entry.target);
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll("[data-count]").forEach((el) => counted.observe(el));

/* ---- Gentle parallax on [data-parallax] (speed factor, e.g. 0.85) ---- */
const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
if (parallaxEls.length && !prefersReduced) {
  let ticking = false;
  const update = () => {
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.85;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - innerHeight / 2) * (1 - speed);
      el.style.transform = `translateY(${offset.toFixed(1)}px)`;
    });
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}
