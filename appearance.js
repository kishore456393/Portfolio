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
    meta.content = dark ? '#111214' : '#faf9f6';
    poster.src = dark ? 'assets/art/knot-night.webp' : 'assets/art/knot.webp';
    document.dispatchEvent(new Event('themechange'));
  }
  applyTheme(root.dataset.theme);

  let choice;
  try {
    choice = localStorage.getItem('ks-theme');
  } catch {
    /* Follow system colours. */
  }
  system.addEventListener('change', () => {
    if (!choice) applyTheme(system.matches ? 'dark' : 'light');
  });

  themeButton.addEventListener('click', () => {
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
