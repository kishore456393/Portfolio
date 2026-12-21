(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const paused = () => Boolean(document.documentElement.dataset.paused) || reduced.matches;

  // Keep in-page navigation, active section and mobile menu in sync.
  const nav = $('#navigation');
  const menu = $('.menu');
  const links = $$('a', nav);
  const sections = links.map((link) => $(link.hash));
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  menu.addEventListener('click', (e) => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open && e.detail === 0) links[0].focus();
  });
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin', (e) => {
    if (!e.target.closest('header')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 800px)').addEventListener('change', () => setMenu(false));

  let current = 0;
  function syncNav() {
    const atEnd = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
    const index = atEnd
      ? sections.length - 1
      : Math.max(
          0,
          sections.findLastIndex(
            (section) => section.getBoundingClientRect().top <= Math.max(110, innerHeight * 0.3)
          )
        );
    if (index !== current) {
      links[current].removeAttribute('aria-current');
      links[index].setAttribute('aria-current', 'location');
      current = index;
    }
  }
  addEventListener('scroll', syncNav, { passive: true });
  addEventListener('resize', syncNav);
  syncNav();

  const grid = $('.projects');
  const controls = $$('.views button');
  controls.forEach((button) =>
    button.addEventListener('click', () => {
      if (grid.dataset.view === button.dataset.layout) return;
      grid.dataset.view = button.dataset.layout;
      controls.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      if (!paused())
        $$('.project', grid).forEach((card, i) => {
          card.animate(
            [
              { opacity: 0.4, transform: 'translateY(10px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 320, delay: i * 40, fill: 'backwards', easing: 'ease-out' }
          );
        });
    })
  );

  const dialog = $('#details');
  $$('.project').forEach((project) => {
    const button = $('button', project);
    button.addEventListener('click', () => {
      $('.detail-cover', dialog).replaceChildren($('.cover', project).cloneNode(true));
      $('#project-name').textContent = button.textContent.trim();
      $('.category', dialog).textContent = $('.category', project).textContent;
      $('.detail-description', dialog).replaceChildren($('template', project).content.cloneNode(true));
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  $('.dismiss', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    const rect = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < rect.left || e.clientY < rect.top || e.clientX > rect.right || e.clientY > rect.bottom)
    )
      dialog.close();
  });

  const address = $('.email a').textContent.trim();
  const status = $('.email [role=status]');
  let timeout;
  $('.email button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = 'Copied';
    } catch {
      const range = new Range();
      range.selectNodeContents($('.email a'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      status.textContent = 'Email selected for copying';
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      status.textContent = '';
    }, 2500);
  });
  $('#message').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    for (const field of form.querySelectorAll('input,textarea')) {
      if (!field.value.trim()) {
        field.value = '';
        field.reportValidity();
        return;
      }
    }
    const { sender, email, subject, message } = Object.fromEntries(new FormData(form));
    const body = [message.trim(), '', sender.trim(), email.trim()].join('\r\n');
    location.href =
      'mailto:' +
      address +
      '?subject=' +
      encodeURIComponent(subject.trim()) +
      '&body=' +
      encodeURIComponent(body);
  });
  $('#year').textContent = new Date().getFullYear();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          if (paused()) return;
          entry.target.animate(
            [
              { opacity: 0.6, transform: 'translateY(18px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 540, easing: 'cubic-bezier(.22,.76,.25,1)' }
          );
        });
      },
      { rootMargin: '0px 0px 24px' }
    );
    $$('.split,.project,.contact-layout').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) observer.observe(el);
    });
  }

  // The dot grid brightens under the cursor. Project art moves in depth within its frame.
  const stage = $('.art');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  stage.addEventListener('pointermove', (e) => {
    if (paused() || !finePointer.matches) return;
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty('--mx', e.clientX - bounds.left + 'px');
    stage.style.setProperty('--my', e.clientY - bounds.top + 'px');
  });
  const cards = $$('.project');
  cards.forEach((card) => {
    const scene = $('.scene', card);
    card.addEventListener('pointermove', (e) => {
      if (paused() || !finePointer.matches || grid.dataset.view !== 'grid') return;
      const bounds = card.getBoundingClientRect();
      const x = (e.clientX - bounds.left) / bounds.width - 0.5;
      const y = (e.clientY - bounds.top) / bounds.height - 0.5;
      scene.style.setProperty('--pan-x', -3.4 * x + '%');
      scene.style.setProperty('--pan-y', -3 * y + '%');
    });
    card.addEventListener('pointerleave', () => {
      scene.style.removeProperty('--pan-x');
      scene.style.removeProperty('--pan-y');
    });
  });
  if ('IntersectionObserver' in window) {
    const visible = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('in-view', entry.isIntersecting));
    });
    [...cards, stage].forEach((el) => visible.observe(el));
  } else [...cards, stage].forEach((el) => el.classList.add('in-view'));
})();
