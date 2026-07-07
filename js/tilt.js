/* 3D interactions:
   1. Cursor-tilt hologram on [data-tilt] (hero charger)
   2. Drag-to-rotate showcase on [data-rotator] (projects page) */

(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Cursor-tilt hologram ---- */
  const card = document.querySelector("[data-tilt]");
  if (card && !reduced) {
    let rx = 0, ry = 0, tx = 0, ty = 0;
    let running = false;

    const zone = card.parentElement;
    zone.style.perspective = "1000px";

    function animate() {
      rx += (tx - rx) * 0.08; // smooth lerp
      ry += (ty - ry) * 0.08;
      card.style.transform =
        `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      if (Math.abs(tx - rx) > 0.01 || Math.abs(ty - ry) > 0.01) {
        requestAnimationFrame(animate);
      } else {
        running = false;
      }
    }
    function kick() {
      if (!running) {
        running = true;
        requestAnimationFrame(animate);
      }
    }

    zone.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      ty = ((e.clientX - r.left) / r.width - 0.5) * 16;  // rotateY ±8°
      tx = ((e.clientY - r.top) / r.height - 0.5) * -16; // rotateX ±8°
      kick();
    });
    zone.addEventListener("mouseleave", () => {
      tx = ty = 0;
      kick();
    });
  }

  /* ---- Drag-to-rotate showcase ---- */
  const rotator = document.querySelector("[data-rotator]");
  if (rotator) {
    const stage = rotator.parentElement;
    let angle = 0;
    let velocity = reduced ? 0 : 0.25; // gentle auto-rotate until touched
    let dragging = false;
    let lastX = 0;

    stage.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      velocity = 0;
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      angle += dx * 0.5;
      velocity = dx * 0.5;
    });
    const release = () => { dragging = false; };
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);

    (function spin() {
      if (!dragging) {
        angle += velocity;
        velocity *= 0.96; // inertia decay
        if (!reduced && Math.abs(velocity) < 0.25) velocity = 0.25;
      }
      rotator.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      requestAnimationFrame(spin);
    })();
  }
})();
