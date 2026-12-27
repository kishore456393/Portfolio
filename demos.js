// Isolated miniatures of the five projects. No camera, network, payment or persistent data.
(() => {
  'use strict';
  const box = document.querySelector('#demo');
  const find = (sel) => box.querySelector(sel);
  const paused = () =>
    document.documentElement.dataset.paused || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animations = new Set();
  function move(el, from, to, duration = 480) {
    if (!el || paused()) return;
    const a = el.animate([from, to], { duration, easing: 'cubic-bezier(.2,.72,.26,1)' });
    animations.add(a);
    a.oncancel = a.onfinish = () => animations.delete(a);
  }
  function surface(markup) {
    box.innerHTML = '<div class="demo-label">Interactive demo <i></i> Sample data</div>' + markup;
  }
  function queue() {
    surface(`
      <div class="demo-summary">
        <b>Service queue</b>
        <span class="demo-number" role="status"></span>
      </div>
      <div class="lobby" aria-hidden="true">
        <div class="counter">01</div><div class="lane"></div>
      </div>
      <div class="demo-actions"><button data-add>+ Add visitor</button><button data-serve>Serve next →</button></div>
    `);
    let serial = 0;
    const lane = find('.lane');
    const add = find('[data-add]');
    const serve = find('[data-serve]');
    function stats() {
      const count = lane.childElementCount;
      find('[role=status]').textContent = count ? count + ' waiting · ~' + count * 2 + ' min' : 'Queue clear';
      serve.disabled = !count;
      add.disabled = count === 6;
    }
    function enter(animate) {
      if (lane.childElementCount === 6) return;
      const visitor = document.createElement('div');
      visitor.className = 'visitor';
      visitor.dataset.ticket = String(++serial).padStart(2, '0');
      visitor.style.setProperty(
        '--coat',
        ['#38576b', '#a18c80', '#e87930', '#504c47', '#869275'][serial % 5]
      );
      visitor.innerHTML = '<span></span>';
      lane.append(visitor);
      if (animate)
        move(visitor, { transform: 'translateX(155px)', opacity: 0 }, { transform: 'none', opacity: 1 }, 630);
      stats();
    }
    for (let i = 0; i < 4; i++) enter(false);
    add.onclick = () => enter(true);
    serve.onclick = () => {
      if (!lane.firstElementChild) return;
      const width = lane.firstElementChild.offsetWidth;
      const leaving = lane.firstElementChild;
      leaving.remove();
      for (const el of lane.children) move(el, { translate: width + 'px 0' }, { translate: '0 0' });
      stats();
    };
  }
  function eco() {
    surface(`
      <div class="demo-summary"><b>EcoReceipt</b><span class="demo-number">Sharma General Store</span></div>
      <div class="checkout">
        <div class="bill">
          <span>Rice · 5 kg</span><span>₹320</span><span>Toor dal · 1 kg</span><span>₹145</span>
          <span>Mustard oil · 1 L</span><span>₹198</span><b>Total</b><b>₹663</b>
        </div>
        <div class="qr-result" role="status"></div>
      </div>
      <div class="demo-actions"><button class="checkout-action"></button></div>
    `);
    const out = find('.qr-result');
    const next = find('.checkout-action');
    let step = 0;
    function draw() {
      out.innerHTML = [
        '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 42V6l7 4 7-4 7 4 7-4v36l-7-4-7 4-7-4ZM17 18h14m-14 6h8m-8 6h14"/></svg><b>Ready to bill</b>',
        '<img src="assets/project/eco-qr.svg" alt="QR link to EcoReceipt"/><small>Opens EcoReceipt</small>',
        '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="m14 24 7 7 14-15"/></svg><b>Paid · ₹663</b><small>Simulation only</small>',
      ][step];
      next.textContent = ['Generate receipt', 'Simulate UPI payment', 'Start over'][step];
      move(
        out.firstElementChild,
        { opacity: 0, transform: 'translateY(-12px) scale(.68)' },
        { opacity: 1, transform: 'none' }
      );
    }
    next.onclick = () => {
      step = (step + 1) % 3;
      draw();
    };
    draw();
  }
  function monitor() {
    surface(`
      <div class="demo-summary"><b>Activity review</b><span class="demo-number">Camera 01</span></div>
      <div class="camera-view">
        <div class="machinery"></div>
        <div class="figure"><svg viewBox="0 0 45 100"><circle cx="22" cy="12" r="9"/><path d="M7 56V30l8-7h14l8 7 2 22M18 43l-2 51M26 43l5 51M22 28v30"/></svg><i></i></div>
        <span></span>
      </div>
      <div class="demo-actions"><span role="status"></span><button></button></div>
    `);
    let step = 0;
    const panel = find('.camera-view');
    const next = find('.demo-actions button');
    function update() {
      panel.dataset.step = step;
      find('.camera-view span').textContent = ['Normal activity', 'Phone detected', 'Reviewed'][step];
      find('[role=status]').textContent = ['No alerts', '1 alert for review', '1 review logged'][step];
      next.textContent = ['Simulate alert', 'Mark reviewed', 'Reset'][step];
    }
    next.onclick = () => {
      step = (step + 1) % 3;
      update();
    };
    update();
  }
  function travel() {
    const places = [
      ['Guwahati', 'Explore the Brahmaputra riverfront.'],
      ['Shillong', 'Stop at Ward’s Lake in the Khasi Hills.'],
      ['Sohra', 'Visit the falls and living root bridges.'],
    ];
    surface(`
      <div class="demo-summary"><b>Northeast Explorer</b><span class="demo-number">Assam → Meghalaya</span></div>
      <div class="route">
        <svg viewBox="0 0 500 150" preserveAspectRatio="none" aria-hidden="true">
          <path d="M66 47C155 142 169 7 250 88S377 36 431 99"/>
          <path class="route-progress" pathLength="100" d="M66 47C155 142 169 7 250 88S377 36 431 99"/>
        </svg>
        ${places.map(([title], i) => '<button aria-label="Stop ' + (i + 1) + ', ' + title + '">' + title + '</button>').join('')}
      </div>
      <div class="demo-actions"><span role="status"></span><button>Next stop →</button></div>
    `);
    const stops = [...box.querySelectorAll('.route button')];
    let current = 0;
    function select(i) {
      current = i;
      stops.forEach((node, n) => node.setAttribute('aria-pressed', String(n === i)));
      find('.route-progress').style.strokeDashoffset = [100, 50, 0][i];
      find('[role=status]').textContent = places[i][1];
      find('.demo-actions button').textContent = i === 2 ? 'Restart' : 'Next stop →';
    }
    stops.forEach((button, i) => (button.onclick = () => select(i)));
    find('.demo-actions button').onclick = () => select((current + 1) % 3);
    select(0);
  }
  function student() {
    surface(`
      <div class="demo-summary"><b>Student records</b><span role="status" class="demo-number"></span></div>
      <form class="add-student">
        <input aria-label="Student name" name="student" autocomplete="off" placeholder="Student name" maxlength="35" required/>
        <select name="course" aria-label="Course"><option>Data Science</option><option>Design</option><option>Engineering</option></select>
        <button type="submit">+ Add</button>
      </form>
      <ul class="roster"></ul>
    `);
    const form = find('form'),
      list = find('ul'),
      field = find('input');
    function stats() {
      const n = list.childElementCount;
      find('[role=status]').textContent = n + ' record' + (n === 1 ? '' : 's');
      form.querySelector('button').disabled = n >= 6;
      field.placeholder = n >= 6 ? 'Demo limit reached' : 'Student name';
    }
    function insert(name, course) {
      const row = document.createElement('li');
      row.innerHTML = '<b></b><span></span><button type="button">×</button>';
      row.querySelector('b').textContent = name;
      row.querySelector('span').textContent = course;
      const remove = row.querySelector('button');
      remove.setAttribute('aria-label', 'Remove ' + name);
      remove.onclick = () => {
        row.remove();
        stats();
        field.focus({ preventScroll: true });
      };
      list.prepend(row);
      stats();
      move(row, { opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' });
    }
    insert('Dev Sharma', 'Data Science');
    insert('Aisha Khan', 'Design');
    form.onsubmit = (e) => {
      e.preventDefault();
      const name = field.value.trim();
      if (!name || list.childElementCount >= 6) {
        field.value = '';
        field.reportValidity();
        return;
      }
      insert(name, form.elements.course.value);
      form.reset();
      field.focus({ preventScroll: true });
    };
  }
  const demos = { queue, eco, monitor, travel, student };
  const dialog = document.querySelector('#details');
  const cover = dialog.querySelector('.detail-cover');
  const toggle = dialog.querySelector('.try-demo');
  const close = dialog.querySelector('.dismiss');
  let project,
    trigger,
    closing = false,
    transition;
  function cleanup() {
    for (const animation of animations) animation.cancel();
    animations.clear();
    box.replaceChildren();
  }
  function display(show) {
    cleanup();
    cover.hidden = show;
    box.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
    toggle.querySelector('span').textContent = show ? 'Back to project' : 'Try interactive demo';
    if (show) demos[project.dataset.project]();
    dialog.scrollTop = 0;
  }
  toggle.onclick = (event) => {
    const show = box.hidden;
    display(show);
    move(
      show ? box : cover,
      { opacity: 0.2, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'none' },
      300
    );
    if (show && !event.detail) box.querySelector('button,input')?.focus({ preventScroll: true });
  };

  // Animate from the selected cover in viewport coordinates, including compact list view.
  function expand(reverse) {
    if (paused() || !dialog.animate) return;
    const rect = project.querySelector('.cover').getBoundingClientRect();
    const target = dialog.getBoundingClientRect();
    const dx = rect.left + rect.width / 2 - target.left - target.width / 2;
    const dy = rect.top + rect.height / 2 - target.top - target.height / 2;
    const size = Math.max(0.22, Math.min(0.96, rect.width / target.width));
    const inset = Math.max(0, (target.height - rect.height / size) * 0.5);
    const states = [
      {
        transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + size + ')',
        clipPath: 'inset(' + inset + 'px 0 round 18px)',
        opacity: 0,
      },
      { transform: 'none', clipPath: 'inset(0px 0 round 18px)', opacity: 1 },
    ];
    return dialog.animate(reverse ? states.reverse() : states, {
      duration: reverse ? 235 : 455,
      easing: reverse ? 'cubic-bezier(.5,.02,.8,.5)' : 'cubic-bezier(.17,.83,.23,1)',
    });
  }
  function dismiss() {
    if (closing || !dialog.open) return;
    closing = true;
    transition?.cancel();
    transition = expand(true);
    if (transition) transition.onfinish = () => dialog.close();
    else dialog.close();
  }
  // A summary opens inline by default. Suppress that only once the modal is actually open.
  if (typeof dialog.showModal !== 'function') return;
  document.querySelectorAll('.project').forEach((card) => {
    const summary = card.querySelector('summary');
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.addEventListener('click', (event) => {
      if (card.open || dialog.open) return;
      project = card;
      trigger = summary;
      closing = false;
      cover.replaceChildren(card.querySelector('.cover').cloneNode(true));
      dialog.querySelector('#project-name').textContent = summary.querySelector('h3').textContent.trim();
      dialog.querySelector('.category').textContent = card.querySelector('.category').textContent;
      const description = card.querySelector('.detail-description');
      dialog.querySelector('.detail-description').replaceWith(description.cloneNode(true));
      display(false);
      dialog.showModal();
      event.preventDefault();
      dialog.scrollTop = 0;
      transition = expand(false);
    });
  });
  close.onclick = dismiss;
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    dismiss();
  });
  dialog.addEventListener('close', () => {
    cleanup();
    trigger?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      dismiss();
  });
})();
