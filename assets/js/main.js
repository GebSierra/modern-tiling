/* Modern Tiling — site behavior */
(() => {
  /* ------------------------------------------------------------------
     Settings to change before launch
     ------------------------------------------------------------------ */
  const CONFIG = {
    // Paste a form endpoint here (e.g. https://formspree.io/f/xxxxxxx) to receive
    // quote requests by email automatically. Left empty, the form opens the
    // visitor's email app with the request already written out.
    formEndpoint: '',
    quoteEmail: 'dellink2016@outlook.com',
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Hero: cut the photo into tiles ---------- */
  const grid = $('[data-tilegrid]');
  if (grid) {
    const src = grid.dataset.src;
    const cols = +grid.dataset.cols || 4;
    const rows = +grid.dataset.rows || 5;
    grid.style.backgroundImage = `url("${src}")`;
    grid.style.setProperty('--cols', cols);
    grid.style.setProperty('--rows', rows);

    const img = new Image();
    img.onload = () => {
      const frag = document.createDocumentFragment();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const t = document.createElement('span');
          t.className = 'tilegrid__tile';
          t.style.backgroundImage = `url("${src}")`;
          t.style.setProperty('--d', r + c);
          frag.appendChild(t);
        }
      }
      grid.appendChild(frag);
      grid.classList.add('is-tiled');
      sizeTiles();
    };
    img.src = src;

    // Each tile shows its own slice of one cover-fit image, so grout lines
    // read as real gaps and the picture still lines up across them.
    function sizeTiles() {
      const box = grid.getBoundingClientRect();
      const W = box.width, H = box.height;
      if (!W || !img.naturalWidth) return;
      const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const iw = img.naturalWidth * scale, ih = img.naturalHeight * scale;
      const ox = (iw - W) / 2, oy = (ih - H) / 2;
      $$('.tilegrid__tile', grid).forEach((t) => {
        t.style.backgroundSize = `${iw}px ${ih}px`;
        t.style.backgroundPosition = `${-(t.offsetLeft + ox)}px ${-(t.offsetTop + oy)}px`;
      });
    }
    let rT;
    window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(sizeTiles, 80); });
  }

  /* ---------- Header + mobile nav ---------- */
  const header = $('[data-header]');
  const toggle = $('[data-nav-toggle]');
  const list = $('[data-nav-list]');
  const actionbar = $('.actionbar');
  const hero = $('.hero');
  const quote = $('#quote');

  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    list.classList.toggle('is-open', open);
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  list?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); } });

  let quoteVisible = false;
  if ('IntersectionObserver' in window && quote) {
    new IntersectionObserver(([e]) => { quoteVisible = e.isIntersecting; onScroll(); }).observe(quote);
  }
  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    const pastHero = hero ? y > hero.offsetTop + hero.offsetHeight * 0.6 : y > 400;
    actionbar?.classList.toggle('is-visible', pastHero && !quoteVisible);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Gallery filters ---------- */
  const filters = $$('[data-filter]');
  const items = $$('[data-gallery] li');
  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const apply = () => items.forEach((li) => { li.hidden = !(f === 'all' || li.dataset.cat === f); });
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(apply);
      } else apply();
    });
  });

  /* ---------- Lightbox ---------- */
  const lb = $('[data-lightbox]');
  const lbImg = $('[data-lb-img]');
  const lbCap = $('[data-lb-cap]');
  const lbCount = $('[data-lb-count]');
  let current = 0;
  let opener = null;

  const visible = () => items.filter((li) => !li.hidden);
  function show(i) {
    const vis = visible();
    current = (i + vis.length) % vis.length;
    const btn = $('button', vis[current]);
    const thumb = $('img', btn);
    lbImg.src = btn.dataset.full;
    lbImg.alt = thumb.alt;
    lbCap.textContent = 'example' in vis[current].dataset
      ? `${thumb.alt} (example photo, not our work)`
      : thumb.alt;
    lbCount.textContent = `${current + 1} of ${vis.length}`;
    // Preload neighbours
    [1, -1].forEach((d) => {
      const n = vis[(current + d + vis.length) % vis.length];
      if (n) new Image().src = $('button', n).dataset.full;
    });
  }
  items.forEach((li) => {
    $('button', li).addEventListener('click', (e) => {
      opener = e.currentTarget;
      show(visible().indexOf(li));
      lb.showModal();
    });
  });
  $('[data-lb-close]')?.addEventListener('click', () => lb.close());
  $('[data-lb-prev]')?.addEventListener('click', () => show(current - 1));
  $('[data-lb-next]')?.addEventListener('click', () => show(current + 1));
  lb?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });
  lb?.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
  lb?.addEventListener('close', () => opener?.focus());
  let sx = null;
  lb?.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb?.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------- Quote form ---------- */
  const form = $('[data-quote-form]');
  if (form) {
    const steps = $$('[data-step]', form);
    const bars = $$('.qform__progress li', form);
    const label = $('[data-step-label]', form);
    let step = 0;

    const go = (n) => {
      steps[step].classList.remove('is-active');
      step = n;
      steps[step].classList.add('is-active');
      bars.forEach((b, i) => b.classList.toggle('is-done', i <= step));
      label.textContent = `Step ${step + 1} of ${steps.length}`;
      const first = steps[step].querySelector('input, select, textarea, button');
      first?.focus({ preventScroll: true });
      const top = form.getBoundingClientRect().top;
      if (top < 80) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const validate = (i) => {
      const s = steps[i];
      const err = $('[data-error]', s);
      let ok = true;
      if (i === 0) ok = $$('input[name="project"]:checked', s).length > 0;
      if (i === 2) {
        const first = form.elements.first, email = form.elements.email;
        const okFirst = first.value.trim().length > 0;
        const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
        first.setAttribute('aria-invalid', String(!okFirst));
        email.setAttribute('aria-invalid', String(!okEmail));
        ok = okFirst && okEmail;
        if (!ok) (okFirst ? email : first).focus();
      }
      if (err) err.hidden = ok;
      return ok;
    };

    // The email-app note only applies when there's no form service set up.
    if (CONFIG.formEndpoint) {
      $('[data-mail-note]', form)?.remove();
    } else {
      $('[data-submit]', form).textContent = 'Open email to send';
    }

    $$('[data-next]', form).forEach((b) => b.addEventListener('click', () => { if (validate(step)) go(step + 1); }));
    $$('[data-back]', form).forEach((b) => b.addEventListener('click', () => go(step - 1)));
    $$('input[name="project"]', form).forEach((c) => c.addEventListener('change', () => { $('[data-error]', steps[0]).hidden = true; }));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate(2)) return;
      const d = new FormData(form);
      const projects = d.getAll('project').join(', ');
      const name = `${d.get('first')} ${d.get('last')}`.trim();
      const body = [
        `Project: ${projects}`,
        `Size: ${d.get('size')}`,
        `Timing: ${d.get('timing')}`,
        `Location: ${d.get('address') || '-'}`,
        '',
        `${d.get('details') || ''}`,
        '',
        `${name}`,
        `${d.get('email')}`,
        `${d.get('phone') || ''}`,
      ].join('\n');

      const submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = CONFIG.formEndpoint ? 'Sending…' : 'Opening your email…';

      try {
        if (CONFIG.formEndpoint) {
          d.set('project', projects);
          const res = await fetch(CONFIG.formEndpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error('Request failed');
        } else {
          const subject = `Quote request: ${projects}`;
          window.location.href = `mailto:${CONFIG.quoteEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        }
        steps.forEach((s) => s.classList.remove('is-active'));
        bars.forEach((b) => b.classList.add('is-done'));
        label.textContent = 'Done';
        const done = $('[data-done]', form);
        if (!CONFIG.formEndpoint) {
          $('h3', done).textContent = 'Almost done.';
          $('p', done).textContent = 'Your email app has opened with your request written out. Press send and Lincon will reply within one business day.';
          const alt = document.createElement('p');
          alt.className = 'qform__alt';
          alt.innerHTML = `Email app didn't open? Email <a href="mailto:${CONFIG.quoteEmail}">${CONFIG.quoteEmail}</a> or call <a href="tel:+15743228207">(574) 322-8207</a>.`;
          done.appendChild(alt);
        }
        done.hidden = false;
        done.focus();
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = CONFIG.formEndpoint ? 'Send quote request' : 'Open email to send';
        const errEl = $('[data-error]', steps[2]);
        errEl.textContent = `The request didn't go through. Call or email us directly, or try again.`;
        errEl.hidden = false;
      }
    });
  }

  /* ---------- Misc ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  $$('[data-placeholder-link]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
})();
