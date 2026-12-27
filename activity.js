// Public daily GitHub contributions. Keep an offline copy for static previews and network outages.
(() => {
  'use strict';
  const panel = document.querySelector('#activity');
  const grid = panel.querySelector('.calendar');
  const viewport = grid.parentElement;
  const hint = panel.querySelector('.day-note');
  const stats = panel.querySelectorAll('.coding-stats dd');
  const day = 86400000;
  const format = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const monthName = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
  const since = Date.parse('2025-12-28');
  // prettier-ignore
  const snapshot = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,3,0,0,0,2,0,0,10,0,0,1,1,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,4,0,3,0,0,0,0,0,0,0,0,1,2,0,0,1,0,0,0,0,2,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,27,0,2,2,22,3,0,11,0,8,11,0,3,0,0,0,0,0,0,0,0,0,0,4,1,0,0,0,1,6];
  const fallback = snapshot.map((count, i) => ({ time: since + i * day, count }));
  let selection;
  let userSelected = false;
  function level(n) {
    return n >= 10 ? 4 : n >= 6 ? 3 : n >= 3 ? 2 : n > 0 ? 1 : 0;
  }
  function clear() {
    hint.hidden = true;
    selection?.classList.remove('selected-day');
  }
  function show(cell) {
    if (!cell) return;
    clear();
    selection = cell;
    cell.classList.add('selected-day');
    hint.textContent = cell.getAttribute('aria-label');
    hint.hidden = false;
    const rect = cell.getBoundingClientRect();
    const frame = hint.parentElement.getBoundingClientRect();
    const half = hint.offsetWidth / 2;
    hint.style.left =
      Math.max(half, Math.min(frame.width - half, rect.left + rect.width / 2 - frame.left)) + 'px';
    hint.style.top = rect.top - frame.top - 8 + 'px';
  }
  function render(days) {
    let total = 0,
      streak = 0,
      longest = 0,
      best = 0;
    const start = days[0].time,
      end = days.at(-1).time;
    const pad = new Date(start).getUTCDay();
    const cols = Math.ceil((days.length + pad) / 7);
    grid.style.setProperty('--weeks', cols);
    const fragment = document.createDocumentFragment();
    let lastMonth = -5;
    days.forEach(({ time, count }, i) => {
      total += count;
      streak = count ? streak + 1 : 0;
      longest = Math.max(longest, streak);
      best = Math.max(best, count);
      const date = new Date(time);
      const col = 1 + Math.floor((pad + i) / 7);
      if (date.getUTCDate() === 1 && col - lastMonth > 2 && col < cols) {
        const month = document.createElement('span');
        month.textContent = monthName.format(date);
        month.style.gridColumn = col + ' / span 2';
        month.style.gridRow = 1;
        month.setAttribute('aria-hidden', 'true');
        fragment.append(month);
        lastMonth = col;
      }
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.dataset.level = level(count);
      cell.dataset.index = i;
      cell.style.gridColumn = col;
      cell.style.gridRow = date.getUTCDay() + 2;
      cell.tabIndex = i === days.length - 1 ? 0 : -1;
      cell.setAttribute(
        'aria-label',
        format.format(date) + ' · ' + count + (count === 1 ? ' contribution' : ' contributions')
      );
      fragment.append(cell);
    });
    [total, streak, longest, best].forEach((n, i) => {
      stats[i].textContent = n.toLocaleString('en-US');
      if (i === 1 || i === 2) {
        const unit = document.createElement('span');
        unit.textContent = n === 1 ? ' day' : ' days';
        stats[i].append(unit);
      }
    });
    panel.querySelector('.calendar-range').textContent = format.format(start) + ' – ' + format.format(end);
    clear();
    grid.replaceChildren(fragment);
    viewport.scrollLeft = viewport.scrollWidth;
  }
  grid.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') show(e.target.closest('button'));
  });
  grid.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') clear();
  });
  grid.addEventListener('focusin', (e) => {
    userSelected = true;
    grid.querySelector('[tabindex="0"]').tabIndex = -1;
    e.target.tabIndex = 0;
    show(e.target);
  });
  grid.addEventListener('focusout', clear);
  grid.addEventListener('click', (e) => show(e.target.closest('button')));
  grid.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      clear();
      return;
    }
    const move = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };
    if (!(e.key in move)) return;
    e.preventDefault();
    const cell = grid.querySelector('[data-index="' + (Number(e.target.dataset.index) + move[e.key]) + '"]');
    if (!cell) return;
    cell.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    cell.focus({ preventScroll: true });
  });
  viewport.addEventListener(
    'scroll',
    () => {
      if (grid.contains(document.activeElement) && document.activeElement.matches(':focus-visible'))
        show(document.activeElement);
      else clear();
    },
    { passive: true }
  );
  window.addEventListener('resize', clear);
  render(fallback);

  // Only accept a complete, consecutive year for the public profile. A failed or stale
  // response leaves the dated local chart intact. Never replace a visitor's focused day.
  async function refresh() {
    try {
      const response = await fetch('https://github-contributions-api.jogruber.de/v4/kishore456393?y=last', {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(6500),
      });
      if (!response.ok) return;
      const { contributions } = await response.json();
      if (!Array.isArray(contributions) || contributions.length < 365 || contributions.length > 366) return;
      const days = contributions.map(({ date, count }) => ({ time: Date.parse(date), count }));
      if (
        days.some(
          ({ time, count }, i) =>
            !Number.isFinite(time) ||
            time % day !== 0 ||
            !Number.isSafeInteger(count) ||
            count < 0 ||
            (i && time - days[i - 1].time !== day)
        )
      )
        return;
      if (days.at(-1).time < fallback.at(-1).time || userSelected || grid.matches(':hover')) return;
      render(days);
    } catch {
      /* The embedded calendar is already displayed. */
    }
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      refresh();
    },
    { rootMargin: '450px' }
  );
  observer.observe(panel);
})();
