/* Injects the shared header/footer into every page, marks the active
   nav link, then announces "partials:ready" for modules that bind to
   header/footer DOM (nav.js, forms.js).

   The markup lives in the template literals below — edit it here once
   and every page updates. Injection is plain DOM insertion (no fetch),
   so the site works from file:// as well as any static host. */

const HEADER_HTML = `
<header class="site-header" id="siteHeader">
  <div class="container header-inner">
    <a href="index.html" class="logo" aria-label="Stackly home">
      <svg class="logo-bolt" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor"/>
      </svg>
      <span>Stack<span class="logo-accent">ly</span></span>
    </a>

    <nav class="site-nav" id="siteNav" aria-label="Main navigation">
      <a href="index.html">Home</a>
      <a href="about.html">About</a>
      <a href="solutions.html">Solutions</a>
      <a href="projects.html">Projects</a>
      <a href="services.html">Services</a>
      <a href="contact.html">Contact</a>
      <a href="login.html" class="nav-login">Login</a>
    </nav>

    <a href="login.html" class="btn btn-accent header-cta">Login</a>

    <button class="nav-toggle" id="navToggle" type="button"
            aria-expanded="false" aria-controls="siteNav"
            aria-label="Open menu">
      <span></span><span></span><span></span>
    </button>
  </div>
</header>
`;

const FOOTER_HTML = `
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="index.html" class="logo" aria-label="Stackly home">
          <svg class="logo-bolt" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor"/>
          </svg>
          <span>Stack<span class="logo-accent">ly</span></span>
        </a>
        <p>Premium EV charging infrastructure for homes, businesses, and highways. Charge forward.</p>
        <div class="footer-social">
          <a href="404.html" aria-label="Stackly on X">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z"/></svg>
          </a>
          <a href="404.html" aria-label="Stackly on LinkedIn">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05a3.75 3.75 0 0 1 3.37-1.85c3.61 0 4.27 2.37 4.27 5.46v6.28ZM5.32 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.54V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>
          </a>
          <a href="404.html" aria-label="Stackly on Instagram">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.85-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z"/></svg>
          </a>
          <a href="404.html" aria-label="Stackly on YouTube">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z"/></svg>
          </a>
        </div>
      </div>

      <div class="footer-col">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About</a></li>
          <li><a href="services.html">Services</a></li>
          <li><a href="projects.html">Projects</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Solutions</h4>
        <ul>
          <li><a href="404.html">Home Charging</a></li>
          <li><a href="404.html">Business Fleet</a></li>
          <li><a href="404.html">Highway Fast-Charge</a></li>
          <li><a href="404.html">Solar Canopy</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Contact</h4>
        <ul class="footer-contact">
          <li>hello@stackly.example</li>
          <li>support@stackly.example</li>
          <li>+49 30 000 0000</li>
          <li>42 Voltaic Avenue, Berlin 10115</li>
          <li>Mon&ndash;Fri 09:00&ndash;18:00 CET</li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Stay Charged</h4>
        <form class="newsletter-form" id="newsletterForm" novalidate>
          <label class="visually-hidden" for="newsletterEmail">Email address</label>
          <input type="email" id="newsletterEmail" name="email" placeholder="you@example.com" required autocomplete="email" aria-describedby="newsletterError">
          <button type="submit" class="btn btn-accent">Subscribe</button>
        </form>
        <p class="newsletter-error" id="newsletterError" role="alert" hidden></p>
        <p class="newsletter-note">Monthly product news. No spam, unsubscribe anytime.</p>
        <ul class="footer-contact newsletter-extras">
          <li><a href="404.html">Read the latest issue &rarr;</a></li>
          <li>12,400+ drivers subscribed</li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <p>&copy; <span id="footerYear">2026</span> Stackly. All rights reserved.</p>
      <div class="footer-legal">
        <a href="404.html">Privacy Policy</a>
        <a href="404.html">Terms of Service</a>
      </div>
    </div>
  </div>
</footer>
`;

function inject(selector, html) {
  const host = document.querySelector(selector);
  if (host) host.innerHTML = html;
}

inject("#header-slot", HEADER_HTML);
inject("#footer-slot", FOOTER_HTML);

// Mark active nav link
const page = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".site-nav a").forEach((a) => {
  if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
});

// Keep the copyright year current
const footerYear = document.getElementById("footerYear");
if (footerYear) footerYear.textContent = new Date().getFullYear();

document.dispatchEvent(new Event("partials:ready"));
