(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const fine = matchMedia('(pointer:fine) and (hover:hover)');
  const motion = () => !reduce.matches && !root.dataset.paused;
  const hero = $('.hero');
  const art = $('.art');
  const header = $('.header');
  function positionHeader() {
    header.classList.toggle('compact', scrollY > 64);
  }
  addEventListener('scroll', positionHeader, { passive: true });
  positionHeader();

  // Finite sets of contour lines. The accent strokes travel along the same paths.
  const wide = [],
    near = [],
    sparks = [];
  for (let i = 0; i <= 29; i++) {
    const t = i / 29;
    const curve =
      'M' +
      (425 + 360 * t) +
      ' 710C' +
      (525 + 390 * t) +
      ' ' +
      (515 - 175 * t) +
      ' ' +
      (865 - 110 * t) +
      ' ' +
      (755 - 402 * t) +
      ' 1100 ' +
      (435 - 212 * t) +
      'S1370 ' +
      (138 + 175 * t) +
      ' 1530 ' +
      (-10 + 260 * t);
    wide.push(curve);
    const other =
      'M-80 ' +
      (450 + 116 * t) +
      ' C 150 ' +
      (720 - 160 * t) +
      ' 485 ' +
      (590 + 112 * t) +
      ' 690 ' +
      (507 - 114 * t) +
      ' S 845 ' +
      (33 + 236 * t) +
      ' 1110 ' +
      (62 + 83 * t) +
      ' S 1420 ' +
      (326 - 130 * t) +
      ' 1530 ' +
      (242 + 230 * t);
    near.push(other);
    if (i === 7 || i === 21) sparks.push(curve);
    if (i === 14) sparks.push(other);
  }
  function paths(arr) {
    return arr.map((d) => '<path d="' + d + '"/>').join('');
  }
  $('.landscape').innerHTML = `<svg viewBox="0 0 1440 645" preserveAspectRatio="none">
    <defs>
      <linearGradient id="mist" x1="0" y1="0" x2="1" y2="0">
        <stop stop-color="white" stop-opacity=".76"/><stop offset=".2" stop-color="white" stop-opacity=".04"/>
        <stop offset=".35" stop-color="white" stop-opacity=".015"/><stop offset=".52" stop-color="white" stop-opacity=".79"/>
        <stop offset=".88" stop-color="white" stop-opacity=".95"/><stop offset="1" stop-color="white" stop-opacity=".7"/>
      </linearGradient>
      <mask id="soft"><rect width="1440" height="645" fill="url(#mist)" stroke="none"/></mask>
    </defs>
    <g mask="url(#soft)">
      <g class="lines">
        <g class="steel">${paths(near)}</g><g class="copper">${paths(wide)}</g>
        <g class="signals" stroke-dasharray="3 455 13 449">${paths(sparks)}</g>
      </g>
    </g>
  </svg>`;

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  // No blocking intro or splash page. Deep links go straight to the requested section.
  let intro;
  if (motion() && !location.hash && !scrollY) {
    intro = gsap.timeline({
      defaults: { ease: 'power3.out', clearProps: 'transform,opacity,clipPath,visibility' },
    });
    intro
      .from('.monogram > *', { y: 13, opacity: 0, stagger: 0.065, duration: 0.45 }, 0)
      .from('.availability:first-child', { opacity: 0, y: 10, duration: 0.45 }, 0.06)
      .from('h1', { y: 18, clipPath: 'inset(0 0 100% 0)', duration: 0.72 }, 0.08)
      .from('.role,.intro,.actions,.connect', { opacity: 0, y: 20, duration: 0.55, stagger: 0.077 }, 0.19)
      .from('.art', { scale: 0.88, rotation: -10, opacity: 0.05, duration: 1.04 }, 0.02)
      .from('.landscape', { opacity: 0, duration: 1.1 }, 0.08);
  }
  // Interpolate the trefoil as the hero leaves. CSS also covers slow and non-WebGL devices.
  function setScroll(fraction) {
    const v = motion() ? fraction : 0;
    art.style.setProperty('--roll', -v * 42 + 'deg');
    art.style.setProperty('--shrink', 1 - v * 0.18);
    document.dispatchEvent(new CustomEvent('sculptureturn', { detail: v }));
  }
  const sculpture = ScrollTrigger.create({
    trigger: hero,
    start: 'top top+=90',
    end: 'bottom top',
    onUpdate: (self) => setScroll(self.progress),
  });
  setScroll(sculpture.progress);

  // Position a single line through the internship and degree milestones.
  const section = $('#experience');
  const milestones = $$('.timeline > div');
  const spine = document.createElement('div');
  spine.className = 'spine';
  spine.setAttribute('aria-hidden', 'true');
  spine.innerHTML = '<i></i>';
  section.prepend(spine);
  function layout() {
    const start = section.getBoundingClientRect();
    const points = milestones.map((el) => el.getBoundingClientRect());
    const top = points[0].top - start.top + 12;
    spine.style.top = top + 'px';
    spine.style.left = points[0].left - start.left + 5 + 'px';
    spine.style.height = points.at(-1).top - start.top + 12 - top + 'px';
  }
  function progress() {
    const threshold = innerHeight * 0.7;
    const { top, height } = spine.getBoundingClientRect();
    const ratio = motion() ? Math.min(1, Math.max(0, (threshold - top) / height)) : 1;
    spine.firstChild.style.transform = 'scaleY(' + ratio + ')';
    milestones.forEach((el) =>
      el.classList.toggle('reached', !motion() || el.getBoundingClientRect().top + 12 <= threshold)
    );
  }
  layout();
  progress();
  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: progress,
    onRefresh: () => {
      layout();
      progress();
    },
  });
  new ResizeObserver(() => {
    layout();
    progress();
  }).observe(section);
  document.fonts.ready.then(() => ScrollTrigger.refresh());

  const pointer = $('.project-cursor');
  let active;
  gsap.set(pointer, { xPercent: -50, yPercent: -50 });
  const ax = gsap.quickTo(pointer, 'x', { duration: 0.16, ease: 'power3.out' });
  const ay = gsap.quickTo(pointer, 'y', { duration: 0.16, ease: 'power3.out' });
  function hidePointer() {
    if (!active) return;
    active.classList.remove('cursor-active');
    active = null;
    gsap.to(pointer, { autoAlpha: 0, scale: 0.45, duration: 0.18, overwrite: 'auto' });
  }
  $$('.project').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (!fine.matches || !motion() || e.pointerType !== 'mouse' || el.parentElement.dataset.view !== 'grid')
        return;
      if (active !== el) {
        hidePointer();
        active = el;
        active.classList.add('cursor-active');
        gsap.set(pointer, { x: e.clientX, y: e.clientY });
        gsap.fromTo(
          pointer,
          { scale: 0.48 },
          { scale: 1, autoAlpha: 1, duration: 0.25, ease: 'back.out(1.6)', overwrite: 'auto' }
        );
        ax(e.clientX, e.clientX);
        ay(e.clientY, e.clientY);
        return;
      }
      ax(e.clientX);
      ay(e.clientY);
    });
    el.addEventListener('pointerleave', hidePointer);
    el.addEventListener('click', hidePointer);
  });
  document.addEventListener('scroll', hidePointer, { passive: true });
  window.addEventListener('blur', hidePointer);

  $$('.actions .btn,.send .btn,.connect a').forEach((el) => {
    const dx = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
    const dy = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });
    function reset() {
      dx(0);
      dy(0);
    }
    el.addEventListener('pointermove', (e) => {
      if (!motion() || !fine.matches || e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      dx(((e.clientX - rect.left) / rect.width - 0.5) * 14);
      dy(((e.clientY - rect.top) / rect.height - 0.5) * 10);
    });
    el.addEventListener('pointerleave', reset);
    el.addEventListener('pointercancel', reset);
  });
  function update() {
    if (!motion()) {
      intro?.progress(1);
      hidePointer();
    }
    setScroll(sculpture.progress);
    progress();
  }
  reduce.addEventListener('change', update);
  document.addEventListener('motionchange', update);
})();
