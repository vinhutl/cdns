/**
 * Browse / opening flow, games & apps grid, dropdown, info popup, analytics placeholder.
 * Data: mages.js (window.MAGES_GAMES), apps.js (window.APPS_ITEMS).
 */
(function () {
  const NAME_OVERRIDES = {
  };

  const CATEGORY_CONFIG = {
    'All Games': { list: () => window.MAGES_GAMES, basePath: 'mages/', emptyMsg: 'No games found.', failMsg: 'Game list failed to load (mages.js).' },
    'All Apps': { list: () => window.APPS_ITEMS, basePath: 'apps/', emptyMsg: 'No apps yet.', failMsg: 'App list failed to load (apps.js).' },
  };

  const STAGGER_CAP_MS = 480;
  const STAGGER_STEP_MS = 10;
  const GRID_FADE_MS = 200;
  const SCROLL_DURATION_MS = 950;

  const util = {
    escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
      }[c]));
    },
    slugFromUrl(item) {
      if (!item?.url) return '';
      return String(item.url).split('/')[0] || '';
    },
    formatDisplayName(item) {
      const slug = this.slugFromUrl(item);
      if (slug && NAME_OVERRIDES[slug]) return NAME_OVERRIDES[slug];

      // Prefer authoritative name from data (mages.js / apps.js). Fall back to
      // slug-derived formatting when a name is not provided or is empty.
      const source = String(item?.name || slug || '');
      let s = source
        .replace(/\.[a-z0-9]+$/i, '')
        .replace(/[-_]+/g, ' ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/(\d+)([a-zA-Z])/g, '$1 $2')
        .replace(/([a-zA-Z])(\d+)/g, '$1 $2')
        .replace(/\s+/g, ' ')
        .trim();

      const phraseFixes = [
        [/(\b)daysinhell(\b)/gi, '$1days in hell$2'],
        [/(\b)on1soccer(\b)/gi, '$1on 1 soccer$2'],
        [/(\b)nightsintheforest(\b)/gi, '$1nights in the forest$2'],
        [/(\b)schooltransfer(\b)/gi, '$1school transfer$2'],
        [/(\b)fivenights(\b)/gi, '$1five nights$2'],
      ];
      phraseFixes.forEach(([pattern, replacement]) => {
        s = s.replace(pattern, replacement);
      });

      const lowerWordMap = new Set(['and', 'of', 'the', 'to', 'in', 'at', 'for', 'vs']);
      const acronymMap = {
        gta: 'GTA',
        io: '.io',
        fps: 'FPS',
        '2d': '2D',
        '3d': '3D',
        gb: 'GB',
      };

      const words = s.split(' ').filter(Boolean).map((w, i) => {
        const key = w.toLowerCase();
        if (acronymMap[key]) return acronymMap[key];
        if (lowerWordMap.has(key) && i > 0) return key;
        if (/^\d+$/.test(w)) return w;
        return key.charAt(0).toUpperCase() + key.slice(1);
      });

      return words
        .join(' ')
        .replace(/\s+\.io\b/i, '.io')
        .replace(/\b([A-Za-z]+)\s+(\d)\b/g, '$1 $2')
        .trim();
    },
    iconPathFor(item) {
      if (item?.image) return item.image;
      const slug = this.slugFromUrl(item);
      return slug ? `icons/${slug}.webp` : '';
    },
  };

  const scroll = {
    ease(t) {
      return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
    },
    animateTo(targetY, duration, onComplete) {
      const startY = window.scrollY;
      const dist = targetY - startY;
      let start = null;
      const step = (ts) => {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        window.scrollTo(0, startY + dist * scroll.ease(progress));
        if (progress < 1) requestAnimationFrame(step);
        else if (onComplete) onComplete();
      };
      requestAnimationFrame(step);
    },
    toBrowseSection() {
      const target = document.getElementById('page-browse');
      if (!target) return;
      const y = target.getBoundingClientRect().top + window.scrollY;
      this.animateTo(y, SCROLL_DURATION_MS, () => opening.revealBrowse());
    },
  };

  const opening = {
    revealBrowse() {
      const inner = document.getElementById('browseInner');
      if (inner) requestAnimationFrame(() => inner.classList.add('revealed'));
      this.staggerCards(document.querySelectorAll('.browse-card'), 60, 10);
    },
    staggerCards(cards, baseDelay, step) {
      cards.forEach((card, i) => {
        const delay = Math.min(baseDelay + i * step, STAGGER_CAP_MS + baseDelay);
        setTimeout(() => card.classList.add('revealed'), delay);
      });
    },
    ensureBrowseVisible() {
      const page = document.getElementById('page-browse');
      const inner = document.getElementById('browseInner');
      if (!page || !inner || inner.classList.contains('revealed')) return;
      const rect = page.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.6) this.revealBrowse();
    },
    bind() {
      document.getElementById('scrollBtn')?.addEventListener('click', () => scroll.toBrowseSection());
      window.addEventListener('scroll', () => this.ensureBrowseVisible(), { passive: true });
    },
  };

  const grid = {
    buildItemsHtml(items, basePath) {
      return items
        .map((g) => {
          const name = util.escapeHtml(util.formatDisplayName(g));
          const href = encodeURI(`${basePath}${g.url}`);
          const icon = util.iconPathFor(g);
          const iconHtml = icon
            ? `<img class="browse-card-icon" src="${encodeURI(icon)}" alt="${name}" loading="lazy" decoding="async" onerror="this.style.display='none'; this.parentElement.classList.add('icon-missing');">`
            : '';
          return `<div class="browse-tile"><a class="browse-card" href="${href}">${iconHtml}</a><div class="browse-card-name">${name}</div></div>`;
        })
        .join('');
    },
    render(category) {
      const el = document.getElementById('browseGrid');
      if (!el) return;

      el.querySelectorAll('.browse-card').forEach((c) => c.classList.remove('revealed'));

      setTimeout(() => {
        const cfg = CATEGORY_CONFIG[category];
        if (!cfg) {
          el.innerHTML = '';
          return;
        }

        const items = cfg.list();
        if (!Array.isArray(items)) {
          el.innerHTML = `<p class="browse-empty">${util.escapeHtml(cfg.failMsg)}</p>`;
        } else if (items.length === 0) {
          el.innerHTML = `<p class="browse-empty">${util.escapeHtml(cfg.emptyMsg)}</p>`;
        } else {
          el.innerHTML = this.buildItemsHtml(items, cfg.basePath);
        }

        const cards = el.querySelectorAll('.browse-card');
        const inner = document.getElementById('browseInner');
        if (inner?.classList.contains('revealed')) {
          opening.staggerCards(cards, 0, STAGGER_STEP_MS);
        } else {
          opening.ensureBrowseVisible();
        }
      }, GRID_FADE_MS);
    },
  };

  let activeCategory = 'All Games';

  const dropdown = {
    init() {
      const rootEl = document.getElementById('browseDropdown');
      const btn = document.getElementById('browseDropdownBtn');
      const menu = document.getElementById('browseDropdownMenu');
      const label = document.getElementById('browseDropdownLabel');
      if (!rootEl || !btn || !menu || !label) return;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        rootEl.classList.toggle('open');
      });

      menu.addEventListener('click', (e) => {
        const item = e.target.closest('.browse-dropdown-item');
        if (!item) return;
        const value = item.dataset.value;
        rootEl.classList.remove('open');
        if (value === activeCategory) return;

        label.style.opacity = '0';
        label.style.transform = 'translateY(-5px)';
        setTimeout(() => {
          label.textContent = value;
          label.style.opacity = '1';
          label.style.transform = 'translateY(0)';
        }, 160);

        menu.querySelectorAll('.browse-dropdown-item').forEach((el) => {
          el.classList.toggle('active', el.dataset.value === value);
        });

        activeCategory = value;
        grid.render(activeCategory);
        featured.reloadForCategory(activeCategory);
      });

      document.addEventListener('click', () => rootEl.classList.remove('open'));
    },
  };

  const infoPopup = {
    init() {
      const btn = document.getElementById('infoBtn');
      const popup = document.getElementById('infoPopup');
      if (!btn || !popup) return;
      btn.addEventListener('mouseenter', () => popup.classList.add('visible'));
      btn.addEventListener('mouseleave', () => popup.classList.remove('visible'));
    },
  };

  const analyticsGraph = {
    init() {
      const gc = document.getElementById('graphCanvas');
      if (!gc) return;
      const ctx = gc.getContext('2d');

      const resize = () => {
        gc.width = gc.offsetWidth || 212;
        gc.height = gc.offsetHeight || 90;
      };

      const generatePlaceholderData = (points) => {
        const data = [];
        let v = 40;
        for (let i = 0; i < points; i += 1) {
          v = Math.max(10, Math.min(90, v + (Math.random() - 0.48) * 22));
          data.push(v);
        }
        return data;
      };

      const drawGraph = (data) => {
        const { width: w, height: h } = gc;
        ctx.clearRect(0, 0, w, h);
        const pad = 8;
        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1;
        const stepX = (w - pad * 2) / (data.length - 1);
        const pts = data.map((v, i) => ({
          x: pad + i * stepX,
          y: pad + (1 - (v - min) / range) * (h - pad * 2),
        }));
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, 'rgba(255,255,255,0.12)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        const drawCurve = () => {
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i += 1) {
            const cx = (pts[i - 1].x + pts[i].x) / 2;
            ctx.bezierCurveTo(cx, pts[i - 1].y, cx, pts[i].y, pts[i].x, pts[i].y);
          }
        };
        ctx.beginPath();
        drawCurve();
        ctx.lineTo(pts[pts.length - 1].x, h);
        ctx.lineTo(pts[0].x, h);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.beginPath();
        drawCurve();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 1.5;
        ctx.lineJoin = 'round';
        ctx.stroke();
      };

      resize();
      drawGraph(generatePlaceholderData(14));
    },
  };

  const featured = {
    el: null,
    inner: null,
    dotsEl: null,
    pool: [],
    idx: 0,
    intervalId: null,
    pickPool(category = activeCategory) {
      const cfg = CATEGORY_CONFIG[category];
      if (!cfg) return [];
      const list = (cfg.list?.() || []).filter(Boolean).map((it) => ({ it, base: cfg.basePath || '' }));
      if (!list.length) return [];
      const arr = list.slice();
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr.slice(0, Math.min(6, arr.length));
    },
    renderItem(wrapped) {
      const item = wrapped.it || wrapped;
      const base = wrapped.base || 'mages/';
      const name = util.escapeHtml(util.formatDisplayName(item));
      const icon = util.iconPathFor(item);
      const href = encodeURI(`${base}${item.url}`) || '#';
      const imgHtml = icon ? `<img class="featured-icon" src="${encodeURI(icon)}" alt="${name}" loading="lazy">` : '';
      return `<div class="featured-slide">${imgHtml}<div class="featured-meta"><div class="featured-title">${name}</div></div><a class="featured-play" href="${href}" target="_blank" rel="noopener">Just Play</a></div>`;
    },
    renderDots() {
      if (!this.dotsEl) return;
      this.dotsEl.innerHTML = this.pool
        .map((_, i) => `<button class="featured-dot${i === this.idx ? ' active' : ''}" data-dot-idx="${i}" aria-label="Go to featured item ${i + 1}"></button>`)
        .join('');
      this.dotsEl.querySelectorAll('.featured-dot').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-dot-idx') || 0);
          this.pause();
          this.showIndex(i);
        });
      });
    },
    updateDots() {
      if (!this.dotsEl) return;
      this.dotsEl.querySelectorAll('.featured-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === this.idx);
      });
    },
    showIndex(i) {
      if (!this.inner || !this.pool.length) return;
      this.idx = i % this.pool.length;
      const html = this.renderItem(this.pool[this.idx]);
      // create new slide and append
      const node = document.createElement('div');
      node.innerHTML = html;
      const slide = node.firstElementChild;
      slide.classList.add('enter');
      // collect existing slides and mark them exiting
      const existing = Array.from(this.inner.querySelectorAll('.featured-slide'));
      this.inner.appendChild(slide);
      existing.forEach((prev) => {
        prev.classList.remove('enter');
        prev.classList.add('exit');
        setTimeout(() => { if (prev.parentElement) prev.parentElement.removeChild(prev); }, 480);
      });
      this.updateDots();
    },
    next() {
      this.idx += 1;
      if (this.idx >= this.pool.length) {
        this.pool = this.pickPool(activeCategory);
        this.idx = 0;
        this.renderDots();
      }
      this.showIndex(this.idx);
    },
    prev() {
      if (!this.pool.length) return;
      this.idx -= 1;
      if (this.idx < 0) this.idx = this.pool.length - 1;
      this.showIndex(this.idx);
    },
    pause() {
      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
    },
    resume() {
      if (!this.intervalId && this.pool.length) {
        this.intervalId = setInterval(() => this.next(), 5000);
      }
    },
    start() {
      if (!this.pool.length) return;
      this.showIndex(0);
      this.renderDots();
      this.intervalId = setInterval(() => this.next(), 5000);
    },
    reloadForCategory(category) {
      this.pause();
      this.pool = this.pickPool(category);
      this.idx = 0;
      if (!this.pool.length) {
        if (this.inner) this.inner.innerHTML = '';
        if (this.dotsEl) this.dotsEl.innerHTML = '';
        return;
      }
      this.start();
    },
    init() {
      this.el = document.getElementById('featured');
      this.inner = document.getElementById('featuredInner');
      this.dotsEl = document.getElementById('featuredDots');
      if (!this.el || !this.inner) return;
      this.pool = this.pickPool(activeCategory);
      if (!this.pool.length) return;
      // wire buttons
      const prevBtn = document.getElementById('featuredPrev');
      const nextBtn = document.getElementById('featuredNext');
      prevBtn?.addEventListener('click', (e) => { e.stopPropagation(); this.pause(); this.prev(); });
      nextBtn?.addEventListener('click', (e) => { e.stopPropagation(); this.pause(); this.next(); });
      // pause on hover
      this.el.addEventListener('mouseenter', () => this.pause());
      this.el.addEventListener('mouseleave', () => this.resume());
      this.start();
    },
  };

  function boot() {
    opening.bind();
    dropdown.init();
    infoPopup.init();
    analyticsGraph.init();
    featured.init();
    grid.render(activeCategory);
    opening.ensureBrowseVisible();
  }

  // Ensure data is loaded from server endpoints if available. Falls back to any
  // existing `window.MAGES_GAMES` / `window.APPS_ITEMS` (e.g., static mages.js).
  (async function start() {
    try {
      if (!window.MAGES_GAMES) {
        const r = await fetch('/mages.json');
        if (r.ok) window.MAGES_GAMES = await r.json();
      }
      if (!window.APPS_ITEMS) {
        const r2 = await fetch('/apps.json');
        if (r2.ok) window.APPS_ITEMS = await r2.json();
      }
    } catch (e) {
      // network or server not present — fall back to embedded globals
      // (no-op)
    }
    boot();
  }());
})();
