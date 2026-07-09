/* Client-side demo auth for login.html / signup.html (+ 404dash back link).
   Users and the active session live in localStorage — there is no backend,
   so this is a front-end prototype, not real security. */

(() => {
  const USERS_KEY = "stackly-users";
  const SESSION_KEY = "stackly-session";

  const DEMO_USERS = [
    { name: "Ava Admin", email: "admin@stackly.demo", pass: "Admin@123", role: "admin" },
    { name: "Casey Customer", email: "customer@stackly.demo", pass: "Charge@123", role: "customer" },
  ];

  const readJSON = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const readUsers = () => readJSON(USERS_KEY, []);
  const writeUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));
  const session = () => readJSON(SESSION_KEY, null);

  const dashFor = (role) =>
    role === "admin" ? "admin-dashboard.html" : "customer-dashboard.html";

  // Make sure the demo accounts always exist
  const users = readUsers();
  for (const demo of DEMO_USERS) {
    if (!users.some((u) => u.email === demo.email)) users.push(demo);
  }
  writeUsers(users);

  /* ---- 404dash: send "Return to Dashboard" to the right place ---- */
  document.querySelectorAll(".js-dash-back").forEach((a) => {
    const s = session();
    a.href = s ? dashFor(s.role) : "login.html";
    if (!s) a.textContent = "Sign In";
  });

  /* ---- Password show/hide ---- */
  document.querySelectorAll(".pw-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = btn.parentElement.querySelector("input");
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.classList.toggle("is-on", show);
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  });

  /* ---- Role toggle: swap the helper note ---- */
  const roleNote = document.querySelector(".role-note");
  const ROLE_NOTES = {
    customer: "Track sessions, wallet balance, and favorite stations.",
    admin: "Manage the network — stations, live sessions, and revenue.",
  };
  const currentRole = () =>
    document.querySelector('input[name="role"]:checked')?.value || "customer";
  document.querySelectorAll('input[name="role"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (roleNote) roleNote.textContent = ROLE_NOTES[radio.value];
    });
  });

  /* ---- Demo account quick-fill (login page) ---- */
  document.querySelectorAll("[data-demo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const demo = DEMO_USERS.find((u) => u.role === btn.dataset.demo);
      const email = document.getElementById("email");
      const pass = document.getElementById("password");
      if (!demo || !email || !pass) return;
      email.value = demo.email;
      pass.value = demo.pass;
      const radio = document.getElementById(`role-${demo.role}`);
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event("change"));
      }
    });
  });

  /* ---- Field + form error helpers ---- */
  const setFieldError = (input, message) => {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.add("has-error");
    const note = field.querySelector(".field-error");
    if (note && message) note.textContent = message;
  };
  const clearFieldError = (input) => {
    input.closest(".field")?.classList.remove("has-error");
  };
  document.querySelectorAll(".auth-form input").forEach((input) => {
    input.addEventListener("input", () => clearFieldError(input));
  });

  const showAlert = (form, message) => {
    const alert = form.querySelector(".auth-alert");
    if (!alert) return;
    alert.textContent = message;
    alert.classList.remove("is-success");
    alert.classList.add("is-visible");
  };
  const hideAlert = (form) => {
    form.querySelector(".auth-alert")?.classList.remove("is-visible", "is-success");
  };

  const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  const NAME_RE = /^[A-Za-z][A-Za-z' .-]{1,49}$/;
  // min 8 chars, at least one letter and one number, no spaces
  const PASS_RE = /^(?=.*[A-Za-z])(?=.*\d)\S{8,}$/;

  const startSession = (user, redirectBtn) => {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ name: user.name, email: user.email, role: user.role, ts: Date.now() })
    );
    if (redirectBtn) {
      redirectBtn.classList.add("is-loading");
      redirectBtn.textContent = "Connecting to grid…";
    }
    setTimeout(() => { location.href = dashFor(user.role); }, 500);
  };

  /* ---- Login ---- */
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    // Arriving fresh from signup: confirm the account and prompt to sign in
    if (new URLSearchParams(location.search).get("registered") === "1") {
      const alert = loginForm.querySelector(".auth-alert");
      if (alert) {
        alert.textContent = "Account created! Sign in with your email and password to continue.";
        alert.classList.add("is-visible", "is-success");
      }
    }

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      hideAlert(loginForm);

      const email = document.getElementById("email");
      const pass = document.getElementById("password");
      let ok = true;

      if (!EMAIL_RE.test(email.value.trim())) {
        setFieldError(email, "Enter a valid email address.");
        ok = false;
      }
      if (!pass.value) {
        setFieldError(pass, "Password is required.");
        ok = false;
      }
      if (!ok) return;

      const user = readUsers().find(
        (u) => u.email.toLowerCase() === email.value.trim().toLowerCase()
      );
      if (!user) {
        showAlert(loginForm, "No account found for that email. Try a demo account or sign up.");
        return;
      }
      if (user.pass !== pass.value) {
        showAlert(loginForm, "Incorrect password. Please try again.");
        return;
      }
      if (user.role !== currentRole()) {
        showAlert(
          loginForm,
          `This account is registered as ${user.role === "admin" ? "an Admin" : "a Customer"} — switch the toggle above.`
        );
        return;
      }
      startSession(user, loginForm.querySelector('button[type="submit"]'));
    });
  }

  /* ---- Signup ---- */
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      hideAlert(signupForm);

      const name = document.getElementById("name");
      const email = document.getElementById("email");
      const pass = document.getElementById("password");
      const confirm = document.getElementById("confirmPassword");
      const consent = document.getElementById("consent");
      let ok = true;

      if (!NAME_RE.test(name.value.trim())) {
        setFieldError(name, "Enter a valid name (letters, spaces, and hyphens only).");
        ok = false;
      }
      if (!EMAIL_RE.test(email.value.trim())) {
        setFieldError(email, "Enter a valid email address.");
        ok = false;
      }
      if (!PASS_RE.test(pass.value)) {
        setFieldError(pass, "Min. 8 characters with at least one letter and one number, no spaces.");
        ok = false;
      }
      if (confirm && confirm.value !== pass.value) {
        setFieldError(confirm, confirm.value ? "Passwords do not match." : "Please re-enter your password.");
        ok = false;
      }
      if (consent && !consent.checked) {
        setFieldError(consent, "Please accept the terms to continue.");
        ok = false;
      }
      if (!ok) return;

      const all = readUsers();
      if (all.some((u) => u.email.toLowerCase() === email.value.trim().toLowerCase())) {
        showAlert(signupForm, "An account with that email already exists — try signing in.");
        return;
      }

      const user = {
        name: name.value.trim(),
        email: email.value.trim(),
        pass: pass.value,
        role: currentRole(),
      };
      all.push(user);
      writeUsers(all);

      // No auto-login: the new account must sign in on the login page
      const btn = signupForm.querySelector('button[type="submit"]');
      btn.classList.add("is-loading");
      btn.textContent = "Account created — go to sign in…";
      setTimeout(() => { location.href = "login.html?registered=1"; }, 700);
    });
  }
})();
