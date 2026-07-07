# Stackly — EV Charging Station Website

Premium, futuristic marketing site for Stackly EV charging infrastructure.
Plain HTML + CSS + vanilla JS — no build step, no frameworks.

## Run locally

Just open `index.html` in a browser — no server required. The shared
header/footer are embedded as templates in `js/include.js`, so the site
works from `file://` and any static host alike.

For a nicer dev loop you can still serve it:

```bash
python -m http.server 8000
# or
npx serve .
```

## Deploy

The folder is production-ready as-is — drop it on Netlify, Vercel, or
GitHub Pages. Optional pre-deploy polish: compress images with Squoosh,
minify with `npx lightningcss` / `npx terser`.

## Structure

```
├── index.html            Home (hero + particles + tilt hologram)
├── about.html            Mission, values, timeline, team, certs
├── solutions.html        Segment tabs, product specs, comparison table
├── projects.html         Filterable gallery + lightbox + 3D showcase
├── services.html         Services grid, care tiers, FAQ, support form
├── contact.html          Quote form + info card + map placeholder
├── css/
│   ├── tokens.css        Design system (colors, type, spacing) — edit here first
│   ├── base.css          Reset, typography, layout utilities, reveal states
│   ├── components.css    Header, footer, buttons, cards, forms, tables…
│   └── pages.css         Page-specific sections
├── js/
│   ├── include.js        Shared header/footer templates + active nav link
│   ├── nav.js            Sticky header, hamburger, page transitions, to-top
│   ├── reveal.js         Scroll reveals, count-ups, parallax
│   ├── tilt.js           Cursor-tilt hero + drag-to-rotate showcase
│   ├── particles.js      Hero canvas energy field
│   ├── filter.js         Projects FLIP filtering + lightbox
│   ├── tabs.js           Tabs, FAQ accordion, testimonial slider
│   └── forms.js          Validation + fake async submit + toast
└── assets/               img/ and icons/ (placeholders for real assets)
```

## Design tokens

Brand colors, fonts, and spacing all live in `css/tokens.css` as CSS custom
properties. Accent is Luminous Moss `#2BEE34` on Deep Charcoal `#141414` —
moss is never used as a background for long text, and buttons use dark text
on moss for WCAG AA contrast.

## Notes

- All animation respects `prefers-reduced-motion`.
- Forms validate client-side and fake-submit; wire up Formspree /
  Netlify Forms post-MVP in `js/forms.js`.
- Project images are gradient placeholder divs (`.ph`) — swap for real
  licensed WebP photos when available.
