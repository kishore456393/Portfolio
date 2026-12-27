(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const forcedColors = matchMedia('(forced-colors: active)');
  const moving = () => !reduced.matches && !root.dataset.paused;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  // Native cursor plus a lightweight contextual follower, including the top-layer project dialog.
  const pointer = $('.pointer-ring'),
    message = pointer.querySelector('b'),
    dialog = $('#details');
  let mx = 0,
    my = 0,
    px = 0,
    py = 0,
    previousFrame,
    following,
    over;
  function hide() {
    cancelAnimationFrame(following);
    following = 0;
    pointer.classList.remove('show', 'down');
    root.classList.remove('pointer-on');
    over = null;
  }
  function follow() {
    // Keep the same short easing time on both slow and high-refresh displays.
    const now = performance.now();
    const step = following ? 1 - Math.exp(-(now - previousFrame) / 32) : 0.4;
    previousFrame = now;
    const close = !moving() || Math.abs(mx - px) + Math.abs(my - py) < 0.55;
    px = close ? mx : px + (mx - px) * step;
    py = close ? my : py + (my - py) * step;
    pointer.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
    following = close ? 0 : requestAnimationFrame(follow);
  }
  function point(el) {
    if (!el || el.closest('select')) {
      hide();
      return;
    }
    const parent = dialog.open ? dialog : document.body;
    if (pointer.parentNode !== parent) parent.append(pointer);
    // The project summary spans the whole card. Keep the large badge over the image only.
    const onCover = el.closest('.projects[data-view=grid] .cover');
    if (el !== over || !!onCover !== (pointer.dataset.mode === 'badge')) {
      over = el;
      let mode = '',
        label = '';
      if (el.closest('input,textarea,[contenteditable=true]')) mode = 'text';
      else if (onCover) {
        mode = 'badge';
        label = 'View';
      } else if (el.closest('.theme-switch')) label = 'Pull ↓';
      else if (el.closest('.email button')) label = 'Copy';
      else if (el.closest('.credentials a')) label = 'Verify';
      else if (el.closest('a[href^="mailto:"]')) label = 'Email';
      else if (el.closest('a[href^="tel:"]')) label = 'Call';
      else if (el.closest('.atlas')) label = 'Map';
      else if (el.closest('a[target="_blank"]')) label = 'Open';
      else if (el.closest('.art canvas,.credentials')) label = 'Drag';
      else if (el.closest('.skills dd')) {
        mode = 'skill';
        pointer.style.setProperty('--glow', el.closest('dd').style.getPropertyValue('--hue'));
      } else if (el.closest('a,button,summary')) mode = 'link';
      pointer.dataset.mode = mode || (label ? 'hint' : 'default');
      pointer.classList.toggle(
        'outbound',
        !!onCover || !!el.closest('a[target="_blank"],a[href^="mailto:"],a[href^="tel:"]')
      );
      message.textContent = label;
    }
    if (!pointer.classList.contains('show')) {
      px = mx;
      py = my;
      pointer.classList.add('show');
      root.classList.add('pointer-on');
    }
    pointer.classList.toggle('above', my > innerHeight - 70);
    pointer.classList.toggle('left-edge', mx < 50);
    pointer.classList.toggle('right-edge', mx > innerWidth - 50);
    if (!following) follow();
  }
  document.addEventListener(
    'pointermove',
    (e) => {
      // A mouse can also be attached to a device whose primary input is touch.
      if (e.pointerType !== 'mouse' || forcedColors.matches) {
        hide();
        return;
      }
      mx = e.clientX;
      my = e.clientY;
      point(e.target);
      if (!moving()) return;
      const skill = e.target.closest('.skills dd');
      const cover = e.target.closest('.projects[data-view=grid] .project');
      const zone = skill || cover;
      if (zone) {
        const r = zone.getBoundingClientRect(),
          x = (mx - r.left) / r.width,
          y = (my - r.top) / r.height;
        if (skill) {
          zone.style.setProperty('--px', x * 100 + '%');
          zone.style.setProperty('--py', y * 100 + '%');
        } else {
          zone.style.setProperty('--rx', (0.5 - y) * 5 + 'deg');
          zone.style.setProperty('--ry', (x - 0.5) * 6 + 'deg');
        }
      }
      if (e.target.closest('#contact'))
        $('.surf').style.setProperty('--sway', (mx / innerWidth - 0.5) * 40 + 'px');
    },
    { passive: true }
  );
  $$('.project').forEach((el, i) => {
    const tag = document.createElement('span');
    tag.className = 'project-number';
    tag.textContent = String(i + 1).padStart(2, '0');
    el.querySelector('.cover').append(tag);
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    });
  });
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') pointer.classList.add('down');
    else hide();
  });
  document.addEventListener('pointerup', () => pointer.classList.remove('down'));
  document.addEventListener('keydown', hide);
  document.addEventListener('pointercancel', hide);
  document.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget) hide();
  });
  window.addEventListener('blur', hide);
  dialog.addEventListener('toggle', hide);
  dialog.addEventListener('close', () => {
    hide();
    document.body.append(pointer);
  });
  function refreshPointer() {
    if (pointer.classList.contains('show')) point(document.elementFromPoint(mx, my));
  }
  function progress() {
    const extent = root.scrollHeight - innerHeight;
    $('.return circle').style.strokeDashoffset = 1 - (extent ? scrollY / extent : 0);
    refreshPointer();
  }
  document.addEventListener('scroll', progress, { passive: true });
  dialog.addEventListener('scroll', refreshPointer, { passive: true });
  progress();

  // Draw independent vector backgrounds. Only visible chapters animate.
  function vector(width, height, content, fit = 'none') {
    return (
      '<svg viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '" preserveAspectRatio="' +
      fit +
      '" aria-hidden="true">' +
      content +
      '</svg>'
    );
  }
  const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const paths = series(14, (i) => {
    const y = i * 17 - 50;
    const d = 'M1460 ' + y + 'H' + (1240 - i * 6) + 'l-108 108h-186l-40 40h-180';
    return '<path d="' + d + '"/><circle cx="' + (726 - i * 6) + '" cy="' + (y + 148) + '" r="3"/>';
  });
  $('.traces').innerHTML = vector(
    1440,
    820,
    '<g stroke="#ff935c" opacity=".34">' +
      paths +
      '<g transform="translate(1440 820) rotate(180)">' +
      paths +
      '</g></g><g class="pulse" stroke="#ffa067" stroke-width="2">' +
      paths +
      '</g>'
  );
  $('.coil').innerHTML = vector(
    520,
    880,
    series(100, (i) => {
      const t = i / 99,
        a = 1.4 + t * 8,
        y = t * 875;
      const x = 222 + 89 * Math.sin(a),
        w = 124 + 49 * Math.sin(t * 10),
        angle = 32 * Math.cos(a);
      return (
        '<ellipse cx="' +
        x +
        '" cy="' +
        y +
        '" rx="' +
        w +
        '" ry="65" transform="rotate(' +
        angle +
        ' ' +
        x +
        ' ' +
        y +
        ')" stroke="' +
        (i % 17 ? 'var(--warm)' : 'var(--graph)') +
        '" opacity="' +
        (0.58 - 0.5 * Math.exp(-((y - 340) ** 2) / 8000)) +
        '"/>'
      );
    })
  );
  $('.sunburst').innerHTML = vector(
    1440,
    620,
    series(
      4,
      (j) =>
        '<g>' +
        series(48, (k) => {
          const angle = (4 * k + j) * 1.85;
          return (
            '<g transform="translate(815 381) rotate(' +
            angle +
            ')" stroke="currentColor"><path stroke-width=".7" d="M160 0H' +
            (320 + (k % 7) * 95) +
            '"/><circle cx="' +
            (275 + (k % 5) * 56) +
            '" cy="0" r="' +
            (j % 2 ? 2.2 : 1) +
            '"/></g>'
          );
        }) +
        '</g>'
    )
  );
  function flower(n, radius) {
    return series(
      n,
      (i) => '<ellipse rx="' + radius + '" ry="42" transform="rotate(' + (180 * i) / n + ')"/>'
    );
  }
  $$('.credentials>div').forEach((el) =>
    el.insertAdjacentHTML(
      'beforeend',
      '<svg viewBox="-110 -110 220 220" aria-hidden="true" class="seal">' + flower(36, 101) + '</svg>'
    )
  );
  $$('.awards .recognition>div:nth-child(-n+2)').forEach((el, i) => {
    const leaves = series(
      9,
      (k) =>
        '<g transform="rotate(' +
        (-52 + k * 13) +
        ') translate(-76 0)"><path fill="currentColor" stroke="none" d="M0 8Q-20-3-16-23Q-1-12 0 8M1 7Q2-10 15-16Q15-3 1 7"/></g>'
    );
    const icon = i
      ? '<path d="M-25 -35l10 27h30l10-27H9L0-15l-9-20Z"/><circle cy="11" r="21"/><path d="M0 0l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/>'
      : '<path d="M-23-30h46Q22 9 0 9T-23-30ZM-22-24h-11Q-31-3-14-1M22-24h11Q31-3 14-1M0 9v17M-14 28h28M-8 23H8"/>';
    el.insertAdjacentHTML(
      'beforeend',
      '<svg class="medal" viewBox="-115 -110 230 220" aria-hidden="true"><g opacity=".5">' +
        flower(46, 64) +
        '</g>' +
        leaves +
        '<g transform="scale(-1 1)">' +
        leaves +
        '</g><g stroke-width="3" stroke-linejoin="round">' +
        icon +
        '</g></svg>'
    );
  });
  $('.surf').innerHTML = vector(
    1440,
    720,
    series(54, (i) => {
      const d =
        'M-100 ' +
        (208 + i * 6) +
        'C274 ' +
        (605 + i * 5) +
        ' 420 ' +
        (400 + i * 4) +
        ' 736 ' +
        (560 + i * 1.5) +
        'S1210 ' +
        (741 - i * 8) +
        ' 1540 ' +
        (340 + i * 6);
      return (
        '<path d="' +
        d +
        '" opacity=".58"/>' +
        (i % 9 === 0
          ? '<path d="' + d + '" stroke="#ffc67f" class="pulse" stroke-dasharray="6 995" stroke-width="2.8"/>'
          : '')
      );
    })
  );

  const groups = $$('.skills>div'),
    filters = $('.filters');
  ['All', ...groups.map((g) => g.querySelector('dt').textContent)].forEach((name, i) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.setAttribute('aria-pressed', String(i === 0));
    button.onclick = () => {
      for (const b of filters.children) b.setAttribute('aria-pressed', String(b === button));
      groups.forEach((g, n) => {
        g.hidden = i !== 0 && n !== i - 1;
      });
      if (moving())
        $$('.skills>div:not([hidden]) dd').forEach((el, k) =>
          el.animate(
            [
              { opacity: 0.35, transform: 'translateY(7px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 280, delay: k * 8 }
          )
        );
      window.ScrollTrigger?.refresh();
    };
    filters.append(button);
  });
  const section = $('#skills');
  const modes = $$('.skill-modes button');
  function setLayout(display) {
    section.dataset.display = display;
    filters.hidden = display === 'groups';
    modes.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.display === display))
    );
    if (filters.hidden && groups.some((group) => group.hidden)) filters.firstElementChild.click();
    window.ScrollTrigger?.refresh();
  }
  modes.forEach((button) =>
    button.addEventListener('click', () => {
      setLayout(button.dataset.display);
      try {
        localStorage.setItem('ks-skills', section.dataset.display);
      } catch {
        /* Session only. */
      }
    })
  );
  try {
    if (localStorage.getItem('ks-skills') === 'tiles') setLayout('tiles');
  } catch {
    /* Use grouped skills. */
  }

  // One native scroller for keyboard, touch, trackpad and mouse dragging.
  const gallery = $('#gallery'),
    cards = [...gallery.children];
  const [prev, next] = $$('.gallery-controls button');
  const status = $('.gallery-controls span');
  let start,
    dragging = false;
  function step() {
    return cards[1].offsetLeft - cards[0].offsetLeft;
  }
  function sync() {
    const end = gallery.scrollWidth - gallery.clientWidth;
    prev.disabled = gallery.scrollLeft <= 1;
    next.disabled = gallery.scrollLeft >= end - 1;
    const first = Math.round(gallery.scrollLeft / step()) + 1;
    const last = Math.min(cards.length, first + Math.max(1, Math.round(gallery.clientWidth / step())) - 1);
    const range = (first === last ? first : first + '–' + last) + ' / ' + cards.length;
    if (status.textContent !== range) status.textContent = range;
  }
  function advance(direction) {
    gallery.scrollBy({ left: step() * direction, behavior: moving() ? 'smooth' : 'instant' });
  }
  prev.onclick = () => advance(-1);
  next.onclick = () => advance(1);
  gallery.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    advance(e.key === 'ArrowRight' ? 1 : -1);
  });
  gallery.addEventListener('pointerdown', (e) => {
    dragging = false;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    start = { x: e.clientX, offset: gallery.scrollLeft, id: e.pointerId };
  });
  gallery.addEventListener('dragstart', (e) => e.preventDefault());
  gallery.addEventListener('pointermove', (e) => {
    if (!start || start.id !== e.pointerId || !e.buttons) return;
    const dx = e.clientX - start.x;
    if (!dragging && Math.abs(dx) < 6) return;
    if (!dragging) {
      dragging = true;
      gallery.setPointerCapture(e.pointerId);
      gallery.classList.add('dragging');
    }
    gallery.scrollLeft = start.offset - dx;
  });
  function release() {
    if (!start) return;
    start = null;
    gallery.classList.remove('dragging');
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  gallery.addEventListener(
    'click',
    (e) => {
      if (dragging && e.detail) e.preventDefault();
      dragging = false;
    },
    true
  );
  gallery.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(gallery);
  sync();
  // Dotted orthographic globe. Each latitude row encodes the transitions between sea and land
  // sampled from Natural Earth 1:110m. Longitude changes gently, keeping Dindigul in view.
  const atlas = $('.atlas'),
    canvas = atlas.querySelector('canvas'),
    ctx = canvas.getContext('2d');
  // prettier-ignore
  const rows=[[-82,31,3,11,12,30],[-80.35,37,4,11,12,14,16,36],[-78.7,43,2,13,16,17,18,42],[-77.05,49,3,4,5,15,21,47],[-75.4,55,6,18,25,53],[-73.75,62,10,11,14,17,19,21,29,61],[-72.1,68,15,16,20,23,32,47,48,67],[-70.45,74,23,25,39,42,43,51,53,71],[-68.8,80,25,26,50,56,58,74],[-67.15,85,27,28,55,57,63,64,67,71,72,77],[-65.5,91],[-63.85,97],[-62.2,103],[-60.55,108],[-58.9,114],[-57.25,119],[-55.6,124],[-53.95,129,40,41],[-52.3,135,40,42],[-50.65,139,41,43],[-49,144,42,46,100,101],[-47.35,149,44,48],[-45.7,154,46,49,149,151],[-44.05,158,47,51,153,155],[-42.4,162,49,53,147,148,159,160],[-40.75,167,50,55,165,166],[-39.1,171,51,56,169],[-37.45,175,52,60,156,161,173,174],[-35.8,178,54,61,158,164,175,176],[-34.15,182,55,64,101,103,150,152,161,168],[-32.5,186,57,66,103,108,153,158,163,172],[-30.85,189,57,68,104,111,156,175],[-29.2,192,58,70,105,113,158,178],[-27.55,195,60,72,106,116,160,181],[-25.9,198,61,73,108,117,162,184],[-24.25,201,62,75,109,121,125,127,164,186],[-22.6,203,62,78,110,122,126,129,166,187],[-20.95,205,63,80,111,123,128,131,169,188],[-19.3,208,64,82,112,125,130,133,175,189],[-17.65,210,64,83,112,127,131,134,177,191,209],[-16,211,63,83,113,130,133,135,179,186,189,191],[-14.35,213,62,84,114,131,135,137,181,183,184,187,191,193],[-12.7,215,62,85,116,132,137,138,186,190,193,194],[-11.05,216,62,86,117,133],[-9.4,217,62,88,117,133,198,199,205,206],[-7.75,218,61,88,117,133,176,179,193,199],[-6.1,219,61,89,117,134,174,175,194,200,201,202,204,205],[-4.45,219,61,87,117,134,173,174,184,185,192,198,202,203],[-2.8,220,62,85,117,135,172,175,178,182,183,185,191,193,194,197],[-1.15,220,61,82,116,136,172,174,177,182,183,184,190,192],[0.5,220,62,80,116,137,171,174,177,182,184,187,188,189],[2.15,220,62,80,116,138,170,172,173,174,178,183],[3.8,220,63,79,116,139,169,171,172,174,180,182],[5.45,219,63,78,104,110,113,140,171,173,180,182],[7.1,218,62,74,102,140,158,159,170,171,183,184,185,186],[8.75,217,59,61,63,72,101,139,155,156,157,158,168,169,172,173,184,185],[10.4,216,57,58,63,65,66,69,70,71,100,139,154,156,171,173,182,184],[12.05,215,56,58,98,134,153,156,167,168,169,173,182,183],[13.7,214,54,58,98,132,133,136,152,155,166,172,179,181],[15.35,212,52,57,97,130,132,137,150,154,164,171,177,178],[17,210,47,54,96,128,130,138,148,153,161,168,176,177],[18.65,208,45,50,51,54,63,65,95,126,128,137,147,153,159,166,167,168],[20.3,206,43,48,52,54,59,61,94,125,126,137,145,153,157,164],[21.95,204,43,47,54,55,57,59,93,123,125,136,142,153,155,167],[23.6,202,42,47,92,121,123,134,140,167,169,170],[25.25,199,38,39,40,46,55,56,92,119,121,129,133,136,137,166],[26.9,196,37,38,39,45,54,55,91,117,118,126,128,129,130,164],[28.55,193,37,46,53,54,91,115,116,123,124,162],[30.2,190,34,35,36,48,50,53,90,160],[31.85,187,33,52,89,102,104,107,112,157],[33.5,183,32,52,88,98,110,153,158,160],[35.15,180,30,52,87,96,103,104,108,150,154,155,157,161],[36.8,176,29,51,85,88,90,93,99,100,102,148,150,152,155,157],[38.45,172,28,51,82,86,97,98,99,110,112,143,146,148,153,154],[40.1,168,27,50,80,85,88,89,94,96,97,108,109,140,141,144,150,151],[41.75,164,26,51,78,84,86,87,88,90,91,95,97,99,101,105,106,142,146,147],[43.4,160,25,49,77,84,85,87,88,93,98,102,103,140,143,145],[45.05,155,25,49,50,51,77,83,84,91,92,93,94,98,100,137],[46.7,151,24,49,50,51,53,54,75,91,92,97,98,134],[48.35,146,24,45,46,47,50,52,72,130],[50,141,21,45,48,49,71,126],[51.65,137,20,38,39,47,67,69,70,124],[53.3,131,19,36,37,46,63,66,68,117,123,124],[54.95,126,6,7,18,35,36,43,62,63,66,67,71,111,118,120],[56.6,121,7,8,16,31,35,40,59,60,65,66,68,107,113,116],[58.25,116,8,9,14,29,33,38,62,64,66,104,110,111],[59.9,110,5,10,12,27,32,34,57,61,62,63,64,103,105,106],[61.55,105,5,26,30,32,39,41,54,58,59,99,101,104],[63.2,99,3,4,5,25,26,27,30,31,36,39,52,55,56],[64.85,93,4,24,25,26,27,30,34,36,41,43,50,52,53],[66.5,88,0,3,5,24,26,29,31,36,48,54,55],[68.15,82,0,1,4,15,17,18,19,21,22,23,25,26,29,35,45,51,53,58,59],[69.8,76,4,9,11,12,14,17,18,19,20,21,22,24,27,34,43,45,53,72,74],[71.45,70,11,15,16,17,18,21,25,31,50,61,62,65],[73.1,64,10,12,13,14,15,16,17,19,23,28,42,43,47,55],[74.75,58,11,12,15,17,20,26,38,39,43,47,53,54],[76.4,52,16,23,41,43],[78.05,46,13,21,25,26],[79.7,39,10,12,13,18,22,23,30,31],[81.35,33,9,16],[83,27,8,9,11,12]];
  const deg = Math.PI / 180,
    lat = 19 * deg,
    R = 171;
  const points = [];
  for (const [latitude, n, ...edges] of rows) {
    let land = false,
      j = 0;
    for (let i = 0; i < n; i++) {
      if (i === edges[j]) {
        land = !land;
        j++;
      }
      if (land)
        points.push([Math.sin(latitude * deg), Math.cos(latitude * deg), ((360 * i) / n - 180) * deg]);
    }
  }
  let phase = 0,
    offset = 0,
    target = 0,
    frame,
    last = 0,
    night = false;
  function globe() {
    const lon = (66 + offset + Math.sin(phase) * 8) * deg;
    const c = Math.cos(lat),
      s = Math.sin(lat);
    ctx.setTransform(2, 0, 0, 2, 410, 410);
    ctx.clearRect(-205, -205, 410, 410);
    const disk = (x, y, r) => {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 2 * Math.PI);
    };
    const fill = (x, y, r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      disk(x, y, r);
      ctx.fill();
    };
    const sky = ctx.createRadialGradient(-60, -80, 16, -20, -26, 217);
    sky.addColorStop(0, night ? '#373a40' : '#fffefd');
    sky.addColorStop(0.75, night ? '#17181c' : '#f5e7d9');
    sky.addColorStop(1, night ? '#5c3628' : '#f1aa71');
    fill(0, 0, R, sky);
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = night ? '#ffffff25' : '#63331525';
    ctx.lineWidth = 0.7;
    for (let a = -75; a <= 75; a += 15) {
      const h = a * deg;
      ctx.beginPath();
      ctx.ellipse(0, -R * c * Math.sin(h), R * Math.cos(h), R * s * Math.cos(h), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.abs(R * Math.sin(h)), R, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = night ? '#dbd7d2' : '#36312f';
    ctx.beginPath();
    for (const [a, b, l] of points) {
      const x = b * Math.sin(l - lon),
        z = b * Math.cos(l - lon),
        depth = a * s + z * c;
      if (depth > 0) disk(R * x, R * (z * s - a * c), 0.61 + 1.07 * depth);
    }
    ctx.fill();
    ctx.restore();
    const pin = 10.36 * deg,
      d = 77.97 * deg - lon;
    const x = R * Math.cos(pin) * Math.sin(d),
      y = R * (s * Math.cos(pin) * Math.cos(d) - c * Math.sin(pin));
    ctx.beginPath();
    ctx.strokeStyle = '#ff5a17';
    ctx.lineWidth = 1.15;
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 75, y - 165, -122, 10, -150, 42);
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 37, y - 107, 125, -114, 152, -60);
    ctx.stroke();
    fill(-150, 42, 3.5, '#ff581b');
    fill(152, -60, 3.5, '#ff581b');
    fill(x, y, 14 + 4 * Math.sin(phase * 4), '#ff5e1950');
    fill(x, y, 8, '#fff');
    fill(x, y, 6, '#ff5217');
  }
  function animate(time) {
    if (time - last > 42) {
      phase += Math.min(90, time - last) / 3000;
      last = time;
      offset += (target - offset) * 0.13;
      globe();
    }
    frame = requestAnimationFrame(animate);
  }
  function motion() {
    if (document.hidden) hide();
    cancelAnimationFrame(frame);
    night = root.dataset.theme === 'dark';
    if (!moving()) offset = 0;
    globe();
    if (moving() && atlas.closest('.chapter').classList.contains('visible') && !document.hidden)
      frame = requestAnimationFrame(animate);
  }
  atlas.addEventListener('pointermove', (e) => {
    const rect = atlas.getBoundingClientRect();
    target = ((e.clientX - rect.left) / rect.width - 0.5) * 36;
  });
  atlas.addEventListener('pointerleave', () => (target = 0));
  document.addEventListener('themechange', motion);
  document.addEventListener('motionchange', motion);
  document.addEventListener('visibilitychange', motion);
  reduced.addEventListener('change', motion);
  forcedColors.addEventListener('change', hide);
  let counted = false;
  function count() {
    if (counted) return;
    counted = true;
    if (!moving()) return;
    $$('.metrics b').forEach((el) => {
      const node = el.firstChild,
        end = node.textContent,
        then = performance.now();
      const tick = (time) => {
        const t = moving() ? clamp((time - then) / 1050, 0, 1) : 1;
        node.textContent = String(Math.round(Number(end) * (1 - (1 - t) ** 3))).padStart(2, '0');
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle('visible', entry.isIntersecting);
      if (entry.target.classList.contains('profile')) motion();
      if (entry.target.classList.contains('metrics') && entry.isIntersecting) count();
    }
  });
  $$('.chapter,.metrics').forEach((el) => observer.observe(el));
  motion();
})();
