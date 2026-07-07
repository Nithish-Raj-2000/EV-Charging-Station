/* Client-side validation + fake async submit with loading spinner
   and success toast. Handles contact/support forms ([data-validate])
   and the footer newsletter form. */

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const NAME_RE = /^[A-Za-z][A-Za-z' .-]{1,49}$/;
const PHONE_RE = /^\+?[\d\s().-]{6,19}$/;

function isValidPhone(value) {
  const digits = value.replace(/\D/g, "");
  return PHONE_RE.test(value) && digits.length >= 7 && digits.length <= 15;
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
    setError(input, "Please enter a valid phone number (7–15 digits).");
    return false;
  } else if (input.minLength > 0 && value.length < input.minLength) {
    setError(input, `Please enter at least ${input.minLength} characters.`);
    return false;
  }

  setError(input, "");
  return true;
}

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

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.querySelector("input[type='email']");
    if (!EMAIL_RE.test(email.value.trim())) {
      email.focus();
      showToast("Please enter a valid email address.");
      return;
    }
    form.reset();
    showToast("Subscribed! Watch your inbox for Stackly news.");
  });
})();
