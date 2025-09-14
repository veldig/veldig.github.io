/* ===== Helper ===== */
const $  = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

/* ===== 0) Tabs (menu -> sections) ===== */
(() => {
  const buttons = $$('.site-menu .menu-item');
  const tabs    = $$('#tabs .tab');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.toggle('is-active', b === btn));
      const id = btn.dataset.tab;
      tabs.forEach(sec => sec.classList.toggle('is-visible', sec.id === id));
      const pane = $('#'+id);
      pane.setAttribute('tabindex','-1');
      pane.focus({preventScroll:true});
    });
  });

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ===== 1) Accordion ===== */
(() => {
  $$('.accordion .acc-btn').forEach((btn) => {
    const panel = btn.nextElementSibling;
    btn.setAttribute('aria-expanded', 'false');
    panel.style.maxHeight = '0px';

    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isOpen));
      if (!isOpen) {
        $$('.accordion .acc-btn').forEach(b => {
          if (b !== btn) {
            b.setAttribute('aria-expanded','false');
            b.nextElementSibling.style.maxHeight = '0px';
          }
        });
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = '0px';
      }
    });
  });
})();

/* ===== 2) Modal (Lightbox) ===== */
(() => {
  const open  = $('#open-modal');
  const modal = $('#modal');
  const close = $('#modal .modal-close');
  if (!open || !modal || !close) return;

  const show = () => {
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('has-modal');
    $('#modal .modal-dialog').focus();
  };
  const hide = () => {
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('has-modal');
  };

  open.addEventListener('click', show);
  close.addEventListener('click', hide);
  modal.addEventListener('click', (e) => { if (e.target === modal) hide(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
})();

/* ===== 3) Carousel (pages of 3 images) — no layout shift ===== */
(() => {
  const carousel = $('.carousel');
  if (!carousel) return;

  const track = $('.track', carousel);
  const pages = $$('.track .page', carousel);
  if (!track || !pages.length) return;

  // Ensure both controls exist; create if missing
  let prev = $('.prev', carousel);
  let next = $('.next', carousel);
  const makeBtn = (cls, label) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', label);
    b.innerHTML = cls.includes('prev') ? '‹' : '›';
    return b;
  };
  if (!prev) {
    prev = makeBtn('prev', 'Previous');
    carousel.appendChild(prev);
  }
  if (!next) {
    next = makeBtn('next', 'Next');
    carousel.appendChild(next);
  }

  // Config: set true to wrap around ends
  const WRAP = true;

  let index = 0;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  // Size each page to viewport width
  function sizePages() {
    const w = carousel.clientWidth;
    pages.forEach(pg => { pg.style.width = w + 'px'; });
  }

  function update() {
    const w = carousel.clientWidth;
    track.style.transform = `translateX(${-index * w}px)`;

    // Disable buttons only if not wrapping
    if (!WRAP) {
      const atStart = index === 0;
      const atEnd   = index === pages.length - 1;
      prev.toggleAttribute('disabled', atStart);
      next.toggleAttribute('disabled', atEnd);
      prev.setAttribute('aria-disabled', String(atStart));
      next.setAttribute('aria-disabled', String(atEnd));
    } else {
      prev.removeAttribute('disabled');
      next.removeAttribute('disabled');
      prev.setAttribute('aria-disabled', 'false');
      next.setAttribute('aria-disabled', 'false');
    }
  }

  function go(delta) {
    if (WRAP) {
      index = (index + delta + pages.length) % pages.length;
    } else {
      index = clamp(index + delta, 0, pages.length - 1);
    }
    update();
  }

  // Init
  sizePages();
  update();

  // Controls
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  // Keyboard
  carousel.tabIndex = 0;
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  go(-1);
    if (e.key === 'ArrowRight') go(1);
  });

  // Resize (debounced via rAF)
  let rAF = null;
  const onResize = () => {
    if (rAF) return;
    rAF = requestAnimationFrame(() => {
      rAF = null;
      sizePages();
      update();
    });
  };
  window.addEventListener('resize', onResize);
})();


/* ===== 4) Filter Cards (by tag) ===== */
(() => {
  const chips = $$('.filter-controls .chip');
  const cards = $$('.card-grid .card');
  if (!chips.length || !cards.length) return;

  function apply(filter) {
    chips.forEach(c => c.classList.toggle('is-selected', c.dataset.filter === filter));
    cards.forEach(card => {
      const tags = (card.dataset.tags || '').split(' ');
      const show = filter === 'all' || tags.includes(filter);
      card.style.opacity = show ? '1' : '0.25';
      card.style.transform = show ? 'scale(1)' : 'scale(0.98)';
      card.style.pointerEvents = show ? 'auto' : 'none';
      card.hidden = false; // keep in flow, just dim
    });
  }

  chips.forEach(chip => chip.addEventListener('click', () => apply(chip.dataset.filter)));
  apply('all');
})();

/* ===== 5) Scroll Reveal ===== */
(() => {
  const els = $$('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, {threshold: 0.15});

  els.forEach(el => io.observe(el));
})();
