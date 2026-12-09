# Next Quarter — static site

Plain HTML + CSS + vanilla JS. No build step, no Node, no bundler.

    index.html          all content/markup (edit text here)
    css/fonts.css       self-hosted Manrope + Cormorant Garamond (assets/fonts)
    css/styles.css      layout + design tokens (:root vars at top)
    css/hero-carousel.css  arc carousel geometry (card size/angle: --cw, --step)
    css/typography.css  ALL font weights + heading tracking in one place
    css/animations.css  scroll/hover/parallax motion
    js/main.js          menu, services tabs, reveal, count-up, parallax
    assets/img/         optimised .webp images (hero-*, work-*, svc-*)
    design-reference/   your Figma screenshots

Run: double-click index.html (Windows: `start index.html`) or use VS Code Live Server.
Carousel speed: the 3200 (ms) in js/main.js; slide duration: `transition` in css/hero-carousel.css.
Deploy: drag the folder to Netlify / Vercel / GitHub Pages / any static host.
