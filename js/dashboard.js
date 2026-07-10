/* Dashboard runtime: role guard, user identity, count-up stats,
   admin energy chart + live feed, customer charging ring.
   Session comes from js/auth.js via localStorage (demo only). */

(() => {
  const SESSION_KEY = "stackly-session";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { /* noop */ }

  /* ---- Role guard ---- */
  const requiredRole = document.body.dataset.role;
  if (requiredRole) {
    if (!session) {
      location.replace("login.html");
      return;
    }
    if (session.role !== requiredRole) {
      location.replace(session.role === "admin" ? "admin-dashboard.html" : "customer-dashboard.html");
      return;
    }
  }

  /* ---- Identity + chrome ---- */
  const firstName = session.name.split(/\s+/)[0];
  const initials = session.name
    .split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  document.querySelectorAll("[data-user-name]").forEach((el) => (el.textContent = session.name));
  document.querySelectorAll("[data-user-first]").forEach((el) => (el.textContent = firstName));
  document.querySelectorAll("[data-user-email]").forEach((el) => (el.textContent = session.email));
  document.querySelectorAll("[data-user-initials]").forEach((el) => (el.textContent = initials));

  document.querySelectorAll("[data-today]").forEach((el) => {
    el.textContent = new Date().toLocaleDateString("en-US", {
      weekday: "long", month: "long", day: "numeric", year: "numeric",
    });
  });

  document.querySelectorAll(".js-logout").forEach((btn) => {
    btn.addEventListener("click", () => {
      localStorage.removeItem(SESSION_KEY);
      location.href = "login.html";
    });
  });

  /* ---- Count-up stat values ---- */
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = +(el.dataset.decimals || 0);
    const fmt = (n) =>
      n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (reduced) {
      el.textContent = fmt(target);
      return;
    }
    const t0 = performance.now();
    const dur = 1200;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* ---- Admin: energy line chart ---- */
  const chart = document.getElementById("energyChart");
  if (chart) {
    const DATA = [12, 18, 15, 22, 30, 42, 55, 63, 58, 70, 82, 76,
                  88, 95, 90, 102, 110, 98, 86, 72, 60, 44, 30, 20];
    const draw = (progress) => {
      const ctx = chart.getContext("2d");
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = chart.clientWidth;
      const h = chart.clientHeight;
      chart.width = w * dpr;
      chart.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const padL = 34, padR = 10, padT = 14, padB = 26;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const max = 120;
      const x = (i) => padL + (i / (DATA.length - 1)) * plotW;
      const y = (v) => padT + (1 - v / max) * plotH;

      // grid + y labels
      ctx.font = "10px 'Space Grotesk', monospace";
      ctx.textAlign = "right";
      for (let g = 0; g <= 4; g++) {
        const gy = padT + (g / 4) * plotH;
        ctx.strokeStyle = "rgba(244,246,244,0.06)";
        ctx.beginPath();
        ctx.moveTo(padL, gy);
        ctx.lineTo(w - padR, gy);
        ctx.stroke();
        ctx.fillStyle = "rgba(154,163,155,0.8)";
        ctx.fillText(String(max - (g / 4) * max), padL - 8, gy + 3);
      }
      // x labels every 4 hours
      ctx.textAlign = "center";
      for (let i = 0; i < DATA.length; i += 4) {
        ctx.fillText(`${String(i).padStart(2, "0")}h`, x(i), h - 8);
      }

      const upto = Math.max(2, Math.floor(DATA.length * progress));
      const pts = DATA.slice(0, upto);

      // area fill
      const grad = ctx.createLinearGradient(0, padT, 0, h - padB);
      grad.addColorStop(0, "rgba(43,238,52,0.28)");
      grad.addColorStop(1, "rgba(43,238,52,0)");
      ctx.beginPath();
      pts.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(0), y(v))));
      ctx.lineTo(x(pts.length - 1), h - padB);
      ctx.lineTo(x(0), h - padB);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // line
      ctx.beginPath();
      pts.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(0), y(v))));
      ctx.strokeStyle = "#2BEE34";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(43,238,52,0.55)";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // tip dot
      const li = pts.length - 1;
      ctx.beginPath();
      ctx.arc(x(li), y(pts[li]), 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#c9ffcd";
      ctx.fill();
    };

    if (reduced) {
      draw(1);
    } else {
      const t0 = performance.now();
      const animate = (t) => {
        const p = Math.min((t - t0) / 1100, 1);
        draw(1 - Math.pow(1 - p, 3));
        if (p < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
    addEventListener("resize", () => draw(1));
  }

  /* ---- Admin: live activity feed ---- */
  const feed = document.getElementById("liveFeed");
  if (feed && !reduced) {
    const EVENTS = [
      ["", "<b>Voltura Hub A1</b> — bay 3 started a 350 kW session"],
      ["", "<b>Nexdrive Central</b> — session completed, 48.2 kWh delivered"],
      ["info", "<b>Cityfleet Depot</b> — firmware 4.2.1 rollout finished"],
      ["", "<b>Gridline Plaza</b> — new customer autocharge enrolled"],
      ["warn", "<b>Solaris Park P2</b> — connector B flagged for inspection"],
      ["", "<b>Ampera North</b> — back online after maintenance"],
    ];
    let idx = 0;
    setInterval(() => {
      const [type, html] = EVENTS[idx % EVENTS.length];
      idx++;
      const li = document.createElement("li");
      li.className = "is-new";
      li.innerHTML =
        `<span class="feed-dot${type ? ` ${type}` : ""}"></span><p>${html}</p><time>now</time>`;
      feed.prepend(li);
      while (feed.children.length > 6) feed.lastElementChild.remove();
    }, 7000);
  }

  /* ---- Customer: charging ring + live session numbers ---- */
  const ring = document.getElementById("ringProgress");
  if (ring) {
    const R = 70;
    const CIRC = 2 * Math.PI * R;
    const TARGET = 68; // percent charged
    const valEl = document.getElementById("ringVal");
    ring.setAttribute("stroke-dasharray", String(CIRC));
    ring.setAttribute("stroke-dashoffset", String(CIRC));

    const setPct = (pct) => {
      ring.setAttribute("stroke-dashoffset", String(CIRC * (1 - pct / 100)));
      if (valEl) valEl.textContent = Math.round(pct);
    };
    if (reduced) {
      setPct(TARGET);
    } else {
      const t0 = performance.now();
      const animate = (t) => {
        const p = Math.min((t - t0) / 1400, 1);
        setPct(TARGET * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);

      // gentle "live" jitter on delivered power
      const kwEl = document.querySelector("[data-live-kw]");
      if (kwEl) {
        setInterval(() => {
          kwEl.textContent = (23.2 + Math.random() * 2.4).toFixed(1);
        }, 2400);
      }
    }
  }

  /* ---- Mobile drawer: hamburger opens the sidebar, X closes it ---- */
  const sidebar = document.querySelector(".dash-sidebar");
  const drawerToggle = document.querySelector(".dash-nav-toggle");
  const drawerClose = document.querySelector(".dash-nav-close");
  if (sidebar && drawerToggle) {
    const setDrawer = (open) => {
      sidebar.classList.toggle("is-open", open);
      drawerToggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("nav-locked", open); // freeze page scroll
    };
    drawerToggle.addEventListener("click", () => setDrawer(!sidebar.classList.contains("is-open")));
    if (drawerClose) drawerClose.addEventListener("click", () => setDrawer(false));
    sidebar.querySelectorAll(".dash-nav a").forEach((a) =>
      a.addEventListener("click", () => setDrawer(false))
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setDrawer(false);
    });
  }

  /* ---- Sidebar view switcher: each nav link shows its own section ---- */
  const views = [...document.querySelectorAll(".dash-view")];
  const navLinks = [...document.querySelectorAll(".dash-nav a[data-view]")];
  if (views.length) {
    const show = (name) => {
      views.forEach((v) => (v.hidden = v.dataset.view !== name));
      navLinks.forEach((a) => {
        const on = a.dataset.view === name;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
    };
    document.querySelectorAll("a[data-view]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        show(link.dataset.view);
      });
    });
  }
})();
