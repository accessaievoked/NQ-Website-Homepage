(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Split headings into masked words (italic <em> words included)
  document.querySelectorAll('[data-split]').forEach((el) => {
    let n = 0;
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((t) => {
          if (!t.trim()) return f.append(t);
          const w = document.createElement('span'), s = document.createElement('span');
          w.className = 'w'; s.textContent = t; s.style.setProperty('--i', n++); w.append(s); f.append(w);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(el);
  });
  document.querySelectorAll('.service-item').forEach((el, i) => el.style.setProperty('--i', i));
  const bar = document.createElement('div'); bar.className = 'progress'; document.body.prepend(bar);

  // Scroll reveal (staggers siblings inside grids)
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    e.target.querySelectorAll('[data-count]').forEach(countUp);
  }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal'));
    if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 80 + 'ms');
    io.observe(el);
  });

  // Count-up metrics
  function countUp(el) {
    const end = +el.dataset.count; if (reduce) return; el.textContent = 0;
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  // Header shadow + hero parallax
  const header = document.querySelector('.site-header');
  const glow = document.querySelector('.hero-glow');
  const arc = document.querySelector('.hero-arc');
  const heroContent = document.querySelector('.hero-content');
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      bar.style.setProperty('--sp', Math.min(y / (document.body.scrollHeight - innerHeight), 1));
      if (!reduce && y < 900) { heroContent.style.translate = `0 ${y * 0.12}px`; heroContent.style.opacity = Math.max(1 - y / 650, 0); arc.style.translate = `0 ${y * -0.05}px`; }
      header.classList.toggle('is-scrolled', y > 20);
      if (!reduce && y < 1200) { glow.style.translate = `0 ${y * 0.15}px`; }
      ticking = false;
    });
  }, { passive: true });

  // Active nav link
  const links = [...document.querySelectorAll('.desktop-nav a')];
  const spy = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id))), { rootMargin: '-45% 0px -50% 0px' });
  ['services', 'work', 'process', 'about'].forEach((id) => spy.observe(document.getElementById(id)));

  // Mobile menu
  const toggle = document.querySelector('.menu-toggle');
  const mobile = document.querySelector('.mobile-nav');
  const setMenu = (open) => {
    mobile.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    toggle.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
  };
  toggle.addEventListener('click', () => setMenu(mobile.hidden));
  mobile.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));

  // Services tabs + image swap
  const items = document.querySelectorAll('.service-item');
  const img = document.getElementById('service-img');
  items.forEach((btn) => btn.addEventListener('click', () => {
    if (btn.classList.contains('service-item--active')) return;
    items.forEach((b) => { b.classList.remove('service-item--active'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('service-item--active'); btn.setAttribute('aria-pressed', 'true');
    img.classList.add('is-swapping');
    setTimeout(() => { img.src = btn.dataset.img; img.onload = () => img.classList.remove('is-swapping'); }, 220);
  }));

  // Hero arc carousel: auto-rotates one slot at a time; cards wrap around off-screen.
  const stage = document.querySelector('.hero-stage');
  const cards = [...document.querySelectorAll('.hero-card')];
  const N = cards.length, LEFT = -3;
  const pos = cards.map((c) => +c.style.getPropertyValue('--p'));
  let timer, paused = false;
  const apply = () => cards.forEach((c, i) => c.style.setProperty('--p', pos[i]));
  const step = () => {
    for (let i = 0; i < N; i++) pos[i] -= 1;
    apply();
    setTimeout(() => {              // after the slide-out finishes, teleport exited cards to the far right
      cards.forEach((c, i) => {
        if (pos[i] < LEFT - 0.5) { c.classList.add('no-anim'); pos[i] += N; c.style.setProperty('--p', pos[i]); c.offsetWidth; c.classList.remove('no-anim'); }
      });
    }, 1050);
  };
  const start = () => { stop(); if (!reduce) timer = setInterval(() => !paused && !document.hidden && step(), 3200); };
  const stop = () => clearInterval(timer);
  stage.addEventListener('mouseenter', () => (paused = true));
  stage.addEventListener('mouseleave', () => (paused = false));
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(stage);
})();
