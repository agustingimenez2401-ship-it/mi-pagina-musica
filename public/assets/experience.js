(() => {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const atmosphere = document.querySelector('.page-atmosphere');
  const entry = document.querySelector('#entry');
  const dust = document.querySelector('#atmosphereDust');
  const cursorLight = document.querySelector('#cursorLight');
  let settings = window.gustinGetVisualSettings?.() || {};
  let reduced = motionPreference.matches || settings.motionEnabled === false;

  function syncMotion() {
    settings = window.gustinGetVisualSettings?.() || {};
    reduced = motionPreference.matches || settings.motionEnabled === false;
    document.body.classList.toggle('cursor-off', settings.cursorGlowEnabled === false);
    if (dust) dust.replaceChildren();

    if (reduced) {
      document.documentElement.style.setProperty('--pointer-x', '0px');
      document.documentElement.style.setProperty('--pointer-y', '0px');
      entry?.style.setProperty('--entry-x', '0px');
      entry?.style.setProperty('--entry-y', '0px');
      return;
    }

    if (!atmosphere || settings.effect === 'none') return;
    const intensity = Math.max(0, Math.min(100, Number(settings.intensity ?? 55)));
    const base = window.innerWidth < 650 ? 5 : 11;
    const count = Math.round(base + intensity * (window.innerWidth < 650 ? 0.08 : 0.16));
    for (let i = 0; i < count; i += 1) {
      const speck = document.createElement('i');
      speck.className = 'dust-speck';
      speck.style.left = `${Math.random() * 100}%`;
      speck.style.top = `${Math.random() * 100}%`;
      speck.style.setProperty('--duration', `${9 + Math.random() * 15}s`);
      speck.style.setProperty('--delay', `${-Math.random() * 20}s`);
      speck.style.setProperty('--drift', `${Math.round(Math.random() * 56 - 28)}px`);
      dust?.append(speck);
    }
  }

  syncMotion();
  motionPreference.addEventListener?.('change', syncMotion);
  window.addEventListener('gustin:visual-settings', syncMotion);

  let frame = 0;
  window.addEventListener('pointermove', (event) => {
    if (reduced || (settings.parallaxEnabled === false && settings.cursorGlowEnabled === false)) return;
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      const x = (event.clientX / window.innerWidth - 0.5) * 15;
      const y = (event.clientY / window.innerHeight - 0.5) * 12;
      if (settings.parallaxEnabled !== false) {
        document.documentElement.style.setProperty('--pointer-x', `${x}px`);
        document.documentElement.style.setProperty('--pointer-y', `${y}px`);
        entry?.style.setProperty('--entry-x', `${x * -0.55}px`);
        entry?.style.setProperty('--entry-y', `${y * -0.55}px`);
      }
      if (settings.cursorGlowEnabled !== false) {
        cursorLight?.style.setProperty('--cursor-x', `${event.clientX}px`);
        cursorLight?.style.setProperty('--cursor-y', `${event.clientY}px`);
      }
      frame = 0;
    });
  }, { passive: true });

  const revealTargets = document.querySelectorAll('.hero-grid, .music-section, .footer');
  if (!reduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((item) => {
        if (!item.isIntersecting) return;
        item.target.classList.add('is-visible');
        observer.unobserve(item.target);
      });
    }, { threshold: 0.08 });
    revealTargets.forEach((item) => {
      item.classList.add('reveal-on-scroll');
      observer.observe(item);
    });
  } else {
    revealTargets.forEach((item) => item.classList.add('is-visible'));
  }
})();
