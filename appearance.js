(() => {
  'use strict';
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-switch');
  const motionButton = document.querySelector('.motion-switch');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const meta = document.querySelector('meta[name="theme-color"]');
  const poster = document.querySelector('.object img');
  const clock = document.querySelector('.clock');
  const localTime = clock.querySelector('time');
  const india = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Current-tab choice still works. */
    }
  }
  function label(button, text) {
    button.title = text;
    button.setAttribute('aria-label', text);
  }
  function applyTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    label(themeButton, dark ? 'Switch to light mode' : 'Switch to dark mode');
    meta.content =
      root.dataset.palette === 'mono' ? (dark ? '#0b0b0b' : '#ffffff') : dark ? '#111214' : '#faf9f6';
    poster.src = dark ? 'assets/art/knot-night.webp' : 'assets/art/knot.webp';
    document.dispatchEvent(new Event('themechange'));
  }
  const palette = document.querySelector('.palette');
  function setPalette(value) {
    root.dataset.palette = value;
    palette.setAttribute('aria-pressed', String(value === 'original'));
    palette.title = value === 'original' ? 'Use black and white' : 'Use original colors';
    applyTheme(root.dataset.theme);
  }
  palette.addEventListener('click', () => {
    const next = root.dataset.palette === 'original' ? 'mono' : 'original';
    save('ks-palette', next);
    setPalette(next);
  });
  setPalette(root.dataset.palette);

  let choice;
  try {
    choice = localStorage.getItem('ks-theme');
  } catch {
    /* Follow system colours. */
  }
  system.addEventListener('change', () => {
    if (!choice) applyTheme(system.matches ? 'dark' : 'light');
  });

  function switchTheme() {
    choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('ks-theme', choice);
    const theme = choice;
    if (!document.startViewTransition || reduced.matches || root.dataset.paused) {
      applyTheme(theme);
      return;
    }
    const bounds = themeButton.getBoundingClientRect();
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--switch-origin', x + 'px ' + y + 'px');
    root.style.setProperty('--switch-radius', Math.ceil(r) + 'px');
    document.startViewTransition(() => applyTheme(theme));
  }
  // A tap, a pull, and Enter all use the same theme change.
  const cord = themeButton.querySelector('.string');
  const weight = themeButton.querySelector('.tassel');
  const lamp = themeButton.querySelector('.lamp');
  const bob = { x: 0, y: 0 };
  const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
  let grab,
    skipClick = false;
  function drawCord() {
    const x = 66 + bob.x,
      y = 99 + bob.y;
    cord.setAttribute('d', 'M66 58Q' + (66 + bob.x * 0.28) + ' ' + (y + 58) / 2 + ' ' + x + ' ' + y);
    weight.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + -bob.x * 0.58 + ')');
  }
  function spring(tap = false) {
    if (!window.gsap || reduced.matches || root.dataset.paused) {
      Object.assign(bob, { x: 0, y: 0 });
      drawCord();
      return;
    }
    gsap.killTweensOf(bob);
    if (tap) {
      bob.y = 16;
      bob.x = 2;
      drawCord();
    }
    gsap.to(bob, { x: 0, y: 0, duration: 0.85, ease: 'elastic.out(1,.34)', onUpdate: drawCord });
  }
  themeButton.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    skipClick = false;
    window.gsap?.killTweensOf(bob);
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, ratio: 92 / lamp.getBoundingClientRect().width };
    themeButton.setPointerCapture(e.pointerId);
  });
  themeButton.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    const dy = (e.clientY - grab.y) * grab.ratio;
    bob.x = clamp((e.clientX - grab.x) * grab.ratio, -25, 25);
    bob.y = dy < 0 ? Math.max(-10, dy * 0.4) : 70 * (1 - Math.exp(-dy / 70));
    drawCord();
  });
  function release(e) {
    if (!grab || e.pointerId !== grab.id) return;
    const pulled = e.clientY - grab.y >= 10;
    skipClick = pulled || Math.hypot(e.clientY - grab.y, e.clientX - grab.x) > 10;
    grab = null;
    spring();
    if (pulled && e.type === 'pointerup') switchTheme();
  }
  themeButton.addEventListener('pointerup', release);
  themeButton.addEventListener('pointercancel', release);
  themeButton.addEventListener('lostpointercapture', release);
  themeButton.addEventListener('click', (e) => {
    if (skipClick && e.detail > 0) {
      skipClick = false;
      return;
    }
    spring(true);
    switchTheme();
  });

  let timer;
  function tick() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    const quiet = reduced.matches || root.dataset.paused;
    const interval = quiet ? 60000 : 1000;
    const time = india.format(now);
    localTime.textContent = quiet ? time.slice(0, 5) : time;
    localTime.dateTime = now.toISOString();
    clock.hidden = false;
    timer = setTimeout(tick, interval - (now.getTime() % interval) + 5);
  }
  function updateMotion() {
    label(motionButton, root.dataset.paused ? 'Play animations' : 'Pause animations');
    document.dispatchEvent(new Event('motionchange'));
    tick();
  }
  motionButton.addEventListener('click', () => {
    if (root.dataset.paused) delete root.dataset.paused;
    else root.dataset.paused = 'true';
    save('ks-motion', root.dataset.paused ? 'paused' : 'running');
    updateMotion();
  });
  reduced.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', tick);
  updateMotion();
})();
