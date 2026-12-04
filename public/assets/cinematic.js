(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const entry = document.querySelector('#entry');
  const visualSettings = () => window.gustinGetVisualSettings?.() || {};
  const configs = [
    { id: 'entrySmokeCanvas', count: innerWidth < 650 ? 7 : 16, strength: .82, floor: .80, ceiling: 1.10 },
    { id: 'pageSmokeCanvas', count: innerWidth < 650 ? 6 : 11, strength: .46, floor: .70, ceiling: 1.12 }
  ];
  let scenes = [];
  function initializeScenes() {
    if (scenes.length) return;
    scenes = configs.map(config => {
      const canvas = document.getElementById(config.id);
      const ctx = canvas?.getContext('2d', { alpha: true, desynchronized: true });
      if (!canvas || !ctx) return null;
      const random = (() => { let seed = config.id.length * 719 + 4021; return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; })();
      const clouds = Array.from({ length: config.count }, (_, i) => ({
        x: random() * 1.3 - .15, y: config.floor + random() * (config.ceiling - config.floor),
        size: .14 + random() * .23, rise: .018 + random() * .018,
        drift: (random() - .5) * .075, sway: .018 + random() * .026,
        phase: random() * Math.PI * 2, alpha: .55 + random() * .4,
        texture: makeCloudTexture(random() * 50 + i)
      }));
      function resize() {
        const box = canvas.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const dpr = Math.min(devicePixelRatio || 1, innerWidth < 650 ? 1 : 1.2);
        canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize(); new ResizeObserver(resize).observe(canvas);
      return { config, canvas, ctx, clouds, resize, width: () => canvas.clientWidth, height: () => canvas.clientHeight, last: 0 };
    }).filter(Boolean);
  }

  function makeCloudTexture(seed) {
    const size = 176, tex = document.createElement('canvas'); tex.width = tex.height = size;
    const c = tex.getContext('2d'), image = c.createImageData(size, size), s = seed + 1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const nx = x / (size - 1), ny = y / (size - 1);
      const dx = (nx - .5) * 1.9, dy = (ny - .5) * 1.9;
      const edge = Math.max(0, 1 - 1.82 * (dx * dx + dy * dy));
      const low = Math.sin(nx * 11 + Math.sin(ny * 6 + s) * 1.5) * Math.cos(ny * 9 + s * .4);
      const mid = Math.sin(nx * 26 + ny * 14 + s * 1.9) * Math.cos(ny * 24 - nx * 9 + s);
      const high = Math.sin(nx * 48 - ny * 32 + s * 2.4) * Math.cos(ny * 39 + nx * 30);
      const noise = .5 + low * .24 + mid * .16 + high * .075;
      const density = Math.max(0, Math.min(1, (noise - .28) * 2.7));
      const alpha = Math.round(220 * edge * edge * density * (.42 + .32 * Math.max(0, low)));
      const k = (y * size + x) * 4;
      image.data[k] = 194; image.data[k + 1] = 199; image.data[k + 2] = 209; image.data[k + 3] = alpha;
    }
    c.putImageData(image, 0, 0); return tex;
  }

  let raf = 0;
  function visible(scene) {
    if (document.visibilityState !== 'visible') return false;
    if (scene.config.id === 'entrySmokeCanvas') return !!entry && !entry.hidden && !entry.classList.contains('is-leaving');
    return !entry || entry.hidden || entry.classList.contains('is-leaving');
  }
  function frame(now) {
    scenes.forEach(scene => {
      if (!visible(scene)) return;
      const interval = innerWidth < 650 ? 1000 / 18 : 1000 / 25;
      if (now - scene.last < interval) return;
      const dt = Math.min((now - (scene.last || now - interval)) / 1000, .05);
      scene.last = now;
      const w = scene.width(), h = scene.height(), { ctx, config } = scene;
      const dpr = Math.min(devicePixelRatio || 1, innerWidth < 650 ? 1 : 1.2);
      if (scene.canvas.width !== Math.round(w * dpr) || scene.canvas.height !== Math.round(h * dpr)) scene.resize();
      ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'screen';
      scene.clouds.forEach(cloud => {
        cloud.y -= cloud.rise * dt;
        cloud.x += (cloud.drift + Math.sin(now * .00018 + cloud.phase) * cloud.sway) * dt;
        if (cloud.y < config.floor - .2) { cloud.y = config.ceiling; cloud.x = Math.random() * 1.2 - .1; }
        if (cloud.x < -.38) cloud.x = 1.32;
        if (cloud.x > 1.38) cloud.x = -.32;
        const cw = w * cloud.size, ch = cw * .46;
        const sway = Math.sin(now * .0002 + cloud.phase) * 12;
        const settings = visualSettings();
        const smokeGain = Math.max(0, Math.min(100, Number(settings.smokeIntensity ?? 62))) / 62;
        ctx.globalAlpha = config.strength * cloud.alpha * smokeGain;
        ctx.save(); ctx.translate(cloud.x * w + sway, cloud.y * h);
        ctx.rotate(Math.sin(now * .00013 + cloud.phase) * .10);
        ctx.drawImage(cloud.texture, -cw / 2, -ch / 2, cw, ch); ctx.restore();
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    });
    raf = requestAnimationFrame(frame);
  }
  function start() {
    const settings = visualSettings();
    if (reduced.matches || settings.motionEnabled === false || settings.smokeEnabled === false || Number(settings.smokeIntensity ?? 62) < 2) {
      stop(); scenes.forEach(scene => scene.ctx.clearRect(0, 0, scene.width(), scene.height())); return;
    }
    initializeScenes();
    scenes.forEach(scene => { if (visible(scene)) scene.resize(); });
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' ? start() : stop());
  new MutationObserver(() => requestAnimationFrame(start)).observe(entry || document.body, { attributes: true, attributeFilter: ['hidden', 'class'] });
  addEventListener('resize', start, { passive: true });
  reduced.addEventListener?.('change', () => reduced.matches ? stop() : start());
  window.addEventListener('gustin:visual-settings', start);
  start();
})();
