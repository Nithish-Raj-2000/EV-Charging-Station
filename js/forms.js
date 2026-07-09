/* Client-side validation + fake async submit with loading spinner
   and success toast. Handles contact/support forms ([data-validate])
   and the footer newsletter form. */

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const NAME_RE = /^[A-Za-z][A-Za-z' .-]{1,49}$/;
const PHONE_RE = /^\+?[\d\s().-]{6,19}$/;

function isValidPhone(value) {
  const digits = value.replace(/\D/g, "");
  return PHONE_RE.test(value) && digits.length === 10;
}

/* ---- Toast ---- */
let toastTimer = null;

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.innerHTML =
      '<svg class="toast-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" ' +
      'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
    document.body.appendChild(toast);
  }
  toast.querySelector("span").textContent = message;
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
}

/* ---- Field validation ---- */
function setError(input, message) {
  const field = input.closest(".field");
  if (!field) return;
  field.classList.toggle("has-error", Boolean(message));
  const errorEl = field.querySelector(".field-error");
  if (errorEl && message) errorEl.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateInput(input) {
  const value = input.value.trim();

  if (input.type === "checkbox") {
    if (input.required && !input.checked) {
      setError(input, "Please accept to continue.");
      return false;
    }
  } else if (input.required && !value) {
    setError(input, "This field is required.");
    return false;
  } else if (input.type === "email" && value && !EMAIL_RE.test(value)) {
    setError(input, "Please enter a valid email address.");
    return false;
  } else if (input.autocomplete === "name" && value && !NAME_RE.test(value)) {
    setError(input, "Please enter a valid name (letters, spaces, and hyphens only).");
    return false;
  } else if (input.type === "tel" && value && !isValidPhone(value)) {
    setError(input, "Please enter a valid 10-digit phone number.");
    return false;
  } else if (input.minLength > 0 && value.length < input.minLength) {
    setError(input, `Please enter at least ${input.minLength} characters.`);
    return false;
  }

  setError(input, "");
  return true;
}

/* ---- Custom dropdowns: swap native selects (whose OS pickers overflow
   small screens) for an in-page list that drops below the field. The
   native select stays in the DOM, hidden, holding the form value. ---- */
document.querySelectorAll(".field select").forEach((select) => {
  const wrap = document.createElement("div");
  wrap.className = "custom-select";
  select.parentNode.insertBefore(wrap, select);
  wrap.appendChild(select);
  select.tabIndex = -1;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "cs-trigger";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.innerHTML =
    '<span class="cs-value"></span>' +
    '<svg class="cs-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
    'aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const valueEl = trigger.querySelector(".cs-value");

  const list = document.createElement("ul");
  list.className = "cs-list";
  list.setAttribute("role", "listbox");
  list.hidden = true;

  const syncLabel = () => {
    const opt = select.options[select.selectedIndex];
    valueEl.textContent = opt ? opt.textContent : "";
    valueEl.classList.toggle("is-placeholder", !select.value);
  };
  const markSelected = () => {
    [...list.children].forEach((li, i) =>
      li.classList.toggle("is-selected", i === select.selectedIndex));
  };
  const close = () => {
    list.hidden = true;
    wrap.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
  };
  const open = () => {
    markSelected();
    list.hidden = false;
    wrap.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
  };

  [...select.options].forEach((opt, i) => {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.textContent = opt.textContent;
    if (!opt.value) li.classList.add("is-placeholder");
    li.addEventListener("click", () => {
      select.selectedIndex = i;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
      syncLabel();
      close();
    });
    list.appendChild(li);
  });

  trigger.addEventListener("click", () => (list.hidden ? open() : close()));
  document.addEventListener("click", (e) => {
    if (!wrap.contains(e.target)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  wrap.appendChild(trigger);
  wrap.appendChild(list);
  syncLabel();
});

/* ---- Main forms ---- */
document.querySelectorAll("form[data-validate]").forEach((form) => {
  const inputs = [...form.querySelectorAll("input, select, textarea")];

  inputs.forEach((input) => {
    input.addEventListener("blur", () => validateInput(input));
    input.addEventListener("input", () => {
      if (input.closest(".field")?.classList.contains("has-error")) {
        validateInput(input);
      }
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const results = inputs.map((input) => validateInput(input));
    if (results.includes(false)) {
      inputs[results.indexOf(false)].focus();
      return;
    }

    const btn = form.querySelector("[type='submit']");
    btn.classList.add("is-loading");
    btn.setAttribute("aria-busy", "true");

    // Fake async submit — swap for a real endpoint post-MVP
    setTimeout(() => {
      btn.classList.remove("is-loading");
      btn.removeAttribute("aria-busy");
      form.reset();
      showToast("Message sent — we'll get back to you within one business day.");
    }, 1200);
  });
});

/* ---- Footer newsletter (include.js injects the footer before this
   script runs, so the form already exists) ---- */
(() => {
  const form = document.getElementById("newsletterForm");
  if (!form) return;

  const email = form.querySelector("input[type='email']");
  const errorEl = document.getElementById("newsletterError");

  function setNewsletterError(message) {
    email.classList.toggle("is-invalid", Boolean(message));
    email.setAttribute("aria-invalid", message ? "true" : "false");
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = !message;
    }
  }

  // Clear the error as soon as the address becomes valid while typing
  email.addEventListener("input", () => {
    if (email.classList.contains("is-invalid") && EMAIL_RE.test(email.value.trim())) {
      setNewsletterError("");
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = email.value.trim();
    if (!value) {
      setNewsletterError("Please enter your email address.");
      email.focus();
      return;
    }
    if (!EMAIL_RE.test(value)) {
      setNewsletterError("Please enter a valid email address.");
      email.focus();
      return;
    }
    setNewsletterError("");
    form.reset();
    showToast("Subscribed! Watch your inbox for Stackly news.");
  });
})();
