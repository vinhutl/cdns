/**
 * AutoClicker Widget  v1.0.0
 * Drop a <div id="auto-clicker"></div> anywhere and include this script.
 * MIT License
 */
(function () {
  'use strict';

  /* ────────────────────────────────────────────────────────────────
     CSS
  ──────────────────────────────────────────────────────────────── */
  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap');

    .ac-root {
      --ac-bg:        #111113;
      --ac-surface:   #1c1c1f;
      --ac-border:    #2e2e34;
      --ac-active:    #e05c2a;
      --ac-active-lo: #e05c2a28;
      --ac-green:     #3ddc84;
      --ac-green-lo:  #3ddc8428;
      --ac-text:      #f0f0f2;
      --ac-muted:     #888;
      --ac-radius:    8px;
      --ac-h:         34px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: var(--ac-text);
      user-select: none;
      -webkit-user-select: none;
    }

    .ac-root * { box-sizing: border-box; margin: 0; padding: 0; }

    .ac-panel {
      background: var(--ac-bg);
      border: 1px solid var(--ac-border);
      border-radius: 12px;
      padding: 10px 12px;
      display: inline-flex;
      flex-direction: column;
      gap: 7px;
      min-width: 560px;
      box-shadow: 0 8px 32px #0009, 0 0 0 1px #ffffff08 inset;
    }

    .ac-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    /* ── pill / control ── */
    .ac-pill {
      height: var(--ac-h);
      background: var(--ac-surface);
      border: 1px solid var(--ac-border);
      border-radius: var(--ac-radius);
      display: inline-flex;
      align-items: center;
      overflow: hidden;
      transition: border-color .15s;
    }
    .ac-pill:hover { border-color: #555; }

    .ac-pill-label {
      padding: 0 10px;
      color: var(--ac-muted);
      white-space: nowrap;
      font-size: 11px;
    }

    .ac-number {
      background: transparent;
      border: none;
      outline: none;
      color: var(--ac-text);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      width: 62px;
      padding: 0 8px;
      height: 100%;
      text-align: right;
      -moz-appearance: textfield;
    }
    .ac-number::-webkit-inner-spin-button,
    .ac-number::-webkit-outer-spin-button { -webkit-appearance: none; }

    .ac-divider {
      width: 1px;
      height: 20px;
      background: var(--ac-border);
      flex-shrink: 0;
    }

    /* ── select ── */
    .ac-select-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
    }
    .ac-select {
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      border: none;
      outline: none;
      color: var(--ac-text);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      padding: 0 22px 0 10px;
      height: var(--ac-h);
      cursor: pointer;
    }
    .ac-select-wrap::after {
      content: '▾';
      position: absolute;
      right: 7px;
      color: var(--ac-muted);
      pointer-events: none;
      font-size: 10px;
    }

    /* ── standalone select pill ── */
    .ac-sel-pill {
      height: var(--ac-h);
      background: var(--ac-surface);
      border: 1px solid var(--ac-border);
      border-radius: var(--ac-radius);
      overflow: hidden;
      transition: border-color .15s;
    }
    .ac-sel-pill:hover { border-color: #555; }

    /* ── key bind pill ── */
    .ac-key-pill {
      height: var(--ac-h);
      background: var(--ac-surface);
      border: 1px solid var(--ac-border);
      border-radius: var(--ac-radius);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0 10px;
      cursor: pointer;
      transition: border-color .15s;
    }
    .ac-key-pill:hover { border-color: #555; }
    .ac-key-pill.ac-listening {
      border-color: var(--ac-active);
      background: var(--ac-active-lo);
      animation: ac-pulse-border .8s ease-in-out infinite;
    }
    @keyframes ac-pulse-border {
      0%,100% { box-shadow: 0 0 0 0 var(--ac-active-lo); }
      50%      { box-shadow: 0 0 0 4px var(--ac-active-lo); }
    }

    .ac-kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #2a2a2e;
      border: 1px solid #3e3e46;
      border-bottom-width: 2px;
      border-radius: 4px;
      padding: 1px 6px;
      font-size: 11px;
      font-weight: 600;
      color: var(--ac-text);
      min-width: 26px;
      text-align: center;
    }

    .ac-icon { font-size: 14px; color: var(--ac-muted); }

    /* ── toggle button ── */
    .ac-toggle {
      height: var(--ac-h);
      padding: 0 14px;
      border-radius: var(--ac-radius);
      border: 1px solid var(--ac-border);
      background: var(--ac-surface);
      color: var(--ac-text);
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      letter-spacing: .05em;
      transition: background .15s, border-color .15s, color .15s, box-shadow .15s;
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .ac-toggle:hover { border-color: #666; }
    .ac-toggle.ac-on {
      background: var(--ac-green-lo);
      border-color: var(--ac-green);
      color: var(--ac-green);
      box-shadow: 0 0 12px var(--ac-green-lo);
    }
    .ac-dot {
      width: 7px; height: 7px;
      border-radius: 50%;
      background: var(--ac-muted);
      transition: background .15s;
      flex-shrink: 0;
    }
    .ac-on .ac-dot { background: var(--ac-green); box-shadow: 0 0 6px var(--ac-green); }

    /* ── slider pill ── */
    .ac-slider-pill {
      height: var(--ac-h);
      background: var(--ac-surface);
      border: 1px solid var(--ac-border);
      border-radius: var(--ac-radius);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0 10px;
      min-width: 170px;
    }
    .ac-slider-pill input[type=range] {
      -webkit-appearance: none;
      width: 80px;
      height: 3px;
      background: var(--ac-border);
      border-radius: 2px;
      outline: none;
      cursor: pointer;
    }
    .ac-slider-pill input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 12px; height: 12px;
      border-radius: 50%;
      background: var(--ac-active);
      cursor: pointer;
      transition: transform .1s;
    }
    .ac-slider-pill input[type=range]::-webkit-slider-thumb:hover { transform: scale(1.25); }
    .ac-slider-val { color: var(--ac-active); font-weight: 700; font-size: 12px; width: 34px; text-align: right; }

    /* ── bookmark bar ── */
    .ac-bookmarks {
      border-top: 1px solid var(--ac-border);
      margin-top: 2px;
      padding-top: 7px;
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .ac-bm-label { color: var(--ac-muted); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; margin-right: 2px; }
    .ac-bm-btn {
      height: 26px;
      padding: 0 9px;
      border-radius: 6px;
      border: 1px solid var(--ac-border);
      background: var(--ac-surface);
      color: var(--ac-text);
      font-family: inherit;
      font-size: 11px;
      cursor: pointer;
      transition: border-color .12s, background .12s;
      white-space: nowrap;
    }
    .ac-bm-btn:hover { border-color: #666; background: #26262b; }
    .ac-bm-btn.ac-bm-save {
      color: var(--ac-active);
      border-color: var(--ac-active);
      background: var(--ac-active-lo);
    }
    .ac-bm-btn.ac-bm-delete { color: #e05c5c; border-color: #e05c5c55; }

    /* ── status bar ── */
    .ac-status {
      border-top: 1px solid var(--ac-border);
      margin-top: 2px;
      padding-top: 6px;
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--ac-muted);
      font-size: 10px;
    }
    .ac-status span { display: flex; align-items: center; gap: 4px; }
    .ac-status-val { color: var(--ac-text); font-weight: 600; }

    /* ── keyboard mode toggle ── */
    .ac-mode-pill {
      height: var(--ac-h);
      background: var(--ac-surface);
      border: 1px solid var(--ac-border);
      border-radius: var(--ac-radius);
      display: inline-flex;
      align-items: center;
      overflow: hidden;
    }
    .ac-mode-btn {
      height: 100%;
      padding: 0 11px;
      border: none;
      background: transparent;
      color: var(--ac-muted);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: color .15s, background .15s;
      letter-spacing: .04em;
    }
    .ac-mode-btn.active {
      background: var(--ac-active-lo);
      color: var(--ac-active);
    }
    .ac-mode-sep { width: 1px; height: 20px; background: var(--ac-border); }
  `;

  /* ────────────────────────────────────────────────────────────────
     STATE
  ──────────────────────────────────────────────────────────────── */
  const state = {
    running: false,
    mode: 'mouse',          // 'mouse' | 'keyboard'
    button: 'left',         // 'left' | 'middle' | 'right'
    rate: 500,
    unit: 'second',         // 'millisecond'|'second'|'minute'|'hour'
    toggleKey: 'F6',
    listenKey: false,
    clickDuration: 45,
    speedVariation: 35,
    keyTarget: 'Space',
    _intervalId: null,
    _totalClicks: 0,
    _startTime: null,
    bookmarks: JSON.parse(localStorage.getItem('ac_bookmarks') || '[]'),
  };

  /* ────────────────────────────────────────────────────────────────
     HELPERS
  ──────────────────────────────────────────────────────────────── */
  function msInterval () {
    const base = {
      millisecond: 1,
      second: 1000,
      minute: 60000,
      hour: 3600000,
    }[state.unit] / state.rate;
    // apply speed variation
    const variance = base * (state.speedVariation / 100);
    return Math.max(10, base + (Math.random() - 0.5) * 2 * variance);
  }

  function buttonIndex () {
    return { left: 0, middle: 1, right: 2 }[state.button];
  }

  function fireClick () {
    const el = document.elementFromPoint(
      window._ac_x ?? window.innerWidth / 2,
      window._ac_y ?? window.innerHeight / 2
    );
    if (!el) return;

    if (state.mode === 'mouse') {
      const opts = {
        bubbles: true, cancelable: true,
        button: buttonIndex(),
        buttons: buttonIndex() === 0 ? 1 : buttonIndex() === 2 ? 2 : 4,
        clientX: window._ac_x ?? 0,
        clientY: window._ac_y ?? 0,
      };
      el.dispatchEvent(new MouseEvent('mousedown', opts));
      setTimeout(() => {
        el.dispatchEvent(new MouseEvent('mouseup', opts));
        el.dispatchEvent(new MouseEvent('click', opts));
        if (state.button === 'right') el.dispatchEvent(new MouseEvent('contextmenu', opts));
      }, state.clickDuration);
    } else {
      el.dispatchEvent(new KeyboardEvent('keydown', { key: state.keyTarget, bubbles: true, cancelable: true }));
      setTimeout(() => {
        el.dispatchEvent(new KeyboardEvent('keyup', { key: state.keyTarget, bubbles: true }));
      }, state.clickDuration);
    }
    state._totalClicks++;
  }

  function scheduleNext () {
    if (!state.running) return;
    clearTimeout(state._intervalId);
    state._intervalId = setTimeout(() => {
      fireClick();
      scheduleNext();
    }, msInterval());
  }

  function startClicking () {
    state.running = true;
    state._startTime = Date.now();
    scheduleNext();
  }

  function stopClicking () {
    state.running = false;
    clearTimeout(state._intervalId);
  }

  function toggle () {
    state.running ? stopClicking() : startClicking();
    render();
  }

  /* ────────────────────────────────────────────────────────────────
     TRACK MOUSE POSITION (global)
  ──────────────────────────────────────────────────────────────── */
  document.addEventListener('mousemove', e => {
    window._ac_x = e.clientX;
    window._ac_y = e.clientY;
  });

  /* ────────────────────────────────────────────────────────────────
     KEYBOARD TOGGLE
  ──────────────────────────────────────────────────────────────── */
  document.addEventListener('keydown', e => {
    if (state.listenKey) return; // handled separately
    if (e.key === state.toggleKey) {
      e.preventDefault();
      toggle();
    }
  });

  /* ────────────────────────────────────────────────────────────────
     BOOKMARKS
  ──────────────────────────────────────────────────────────────── */
  function saveBookmark () {
    const name = prompt('Bookmark name:', `Preset ${state.bookmarks.length + 1}`);
    if (!name) return;
    state.bookmarks.push({
      name,
      rate: state.rate,
      unit: state.unit,
      button: state.button,
      mode: state.mode,
      clickDuration: state.clickDuration,
      speedVariation: state.speedVariation,
      keyTarget: state.keyTarget,
    });
    localStorage.setItem('ac_bookmarks', JSON.stringify(state.bookmarks));
    render();
  }

  function loadBookmark (bm) {
    Object.assign(state, {
      rate: bm.rate, unit: bm.unit, button: bm.button,
      mode: bm.mode, clickDuration: bm.clickDuration,
      speedVariation: bm.speedVariation, keyTarget: bm.keyTarget,
    });
    render();
  }

  function deleteBookmark (i) {
    state.bookmarks.splice(i, 1);
    localStorage.setItem('ac_bookmarks', JSON.stringify(state.bookmarks));
    render();
  }

  /* ────────────────────────────────────────────────────────────────
     RENDER
  ──────────────────────────────────────────────────────────────── */
  let _root = null;

  function render () {
    if (!_root) return;
    const on = state.running;

    _root.innerHTML = `
    <div class="ac-panel">

      <!-- ROW 1 -->
      <div class="ac-row">

        <!-- Rate pill -->
        <div class="ac-pill">
          <input class="ac-number" id="ac-rate" type="number" min="1" value="${state.rate}" title="Click rate">
          <div class="ac-divider"></div>
          <span class="ac-pill-label">Clicks Per</span>
          <div class="ac-divider"></div>
          <div class="ac-select-wrap">
            <select class="ac-select" id="ac-unit">
              <option value="millisecond" ${state.unit==='millisecond'?'selected':''}>Millisecond</option>
              <option value="second"      ${state.unit==='second'     ?'selected':''}>Second</option>
              <option value="minute"      ${state.unit==='minute'     ?'selected':''}>Minute</option>
              <option value="hour"        ${state.unit==='hour'       ?'selected':''}>Hour</option>
            </select>
          </div>
        </div>

        <!-- Toggle key pill -->
        <div class="ac-key-pill ${state.listenKey ? 'ac-listening' : ''}" id="ac-keybind-btn" title="Click to rebind toggle key">
          <span class="ac-kbd" id="ac-key-display">${state.toggleKey}</span>
          <span class="ac-icon">⌨</span>
        </div>

        <!-- Mode pill -->
        <div class="ac-mode-pill">
          <button class="ac-mode-btn ${state.mode==='mouse'?'active':''}" id="ac-mode-mouse">Mouse</button>
          <div class="ac-mode-sep"></div>
          <button class="ac-mode-btn ${state.mode==='keyboard'?'active':''}" id="ac-mode-kbd">Keyboard</button>
        </div>

        <!-- Toggle -->
        <button class="ac-toggle ${on ? 'ac-on' : ''}" id="ac-toggle-btn">
          <span class="ac-dot"></span>
          ${on ? 'STOP' : 'START'}
        </button>

      </div>

      <!-- ROW 2 -->
      <div class="ac-row">

        ${state.mode === 'mouse' ? `
        <!-- Mouse button -->
        <div class="ac-sel-pill">
          <div class="ac-select-wrap">
            <select class="ac-select" id="ac-button">
              <option value="left"   ${state.button==='left'  ?'selected':''}>Left</option>
              <option value="middle" ${state.button==='middle'?'selected':''}>Middle</option>
              <option value="right"  ${state.button==='right' ?'selected':''}>Right</option>
            </select>
          </div>
        </div>
        ` : `
        <!-- Key target -->
        <div class="ac-key-pill ${state.listenKey==='target'?'ac-listening':''}" id="ac-key-target-btn" title="Click to set key to press">
          <span class="ac-pill-label" style="padding-left:0">Key:</span>
          <span class="ac-kbd" id="ac-keytarget-display">${state.keyTarget}</span>
        </div>
        `}

        <!-- Click Duration -->
        <div class="ac-slider-pill">
          <span class="ac-pill-label" style="padding-left:0;white-space:nowrap">Click Duration</span>
          <input type="range" id="ac-duration" min="1" max="500" value="${state.clickDuration}">
          <span class="ac-slider-val" id="ac-dur-val">${state.clickDuration}ms</span>
        </div>

        <!-- Speed Variation -->
        <div class="ac-slider-pill">
          <span class="ac-pill-label" style="padding-left:0;white-space:nowrap">Speed Variation</span>
          <input type="range" id="ac-variation" min="0" max="100" value="${state.speedVariation}">
          <span class="ac-slider-val" id="ac-var-val">${state.speedVariation}%</span>
        </div>

      </div>

      <!-- BOOKMARKS -->
      <div class="ac-bookmarks">
        <span class="ac-bm-label">Presets</span>
        <button class="ac-bm-btn ac-bm-save" id="ac-bm-save">＋ Save</button>
        ${state.bookmarks.map((bm, i) => `
          <button class="ac-bm-btn" data-bm="${i}">${bm.name}</button>
          <button class="ac-bm-btn ac-bm-delete" data-bm-del="${i}" title="Delete">✕</button>
        `).join('')}
      </div>

      <!-- STATUS -->
      <div class="ac-status">
        <span>Mode <span class="ac-status-val">${state.mode === 'mouse' ? '🖱 ' + state.button : '⌨ ' + state.keyTarget}</span></span>
        <span>Interval <span class="ac-status-val" id="ac-interval-display">~${(msInterval()).toFixed(0)}ms</span></span>
        <span>Total clicks <span class="ac-status-val" id="ac-click-count">${state._totalClicks}</span></span>
        <span>Toggle key <span class="ac-status-val">${state.toggleKey}</span></span>
      </div>
    </div>
    `;

    /* ── wire events ── */
    _root.querySelector('#ac-rate').addEventListener('change', e => {
      state.rate = Math.max(1, parseInt(e.target.value) || 1);
      render();
    });
    _root.querySelector('#ac-unit').addEventListener('change', e => {
      state.unit = e.target.value; render();
    });
    if (state.mode === 'mouse') {
      _root.querySelector('#ac-button').addEventListener('change', e => {
        state.button = e.target.value; render();
      });
    }
    _root.querySelector('#ac-duration').addEventListener('input', e => {
      state.clickDuration = parseInt(e.target.value);
      _root.querySelector('#ac-dur-val').textContent = state.clickDuration + 'ms';
    });
    _root.querySelector('#ac-variation').addEventListener('input', e => {
      state.speedVariation = parseInt(e.target.value);
      _root.querySelector('#ac-var-val').textContent = state.speedVariation + '%';
    });
    _root.querySelector('#ac-toggle-btn').addEventListener('click', toggle);
    _root.querySelector('#ac-mode-mouse').addEventListener('click', () => { state.mode = 'mouse'; render(); });
    _root.querySelector('#ac-mode-kbd').addEventListener('click', () => { state.mode = 'keyboard'; render(); });

    /* key bind */
    _root.querySelector('#ac-keybind-btn').addEventListener('click', () => {
      state.listenKey = true; render();
      const handler = (e) => {
        e.preventDefault();
        state.toggleKey = e.key;
        state.listenKey = false;
        document.removeEventListener('keydown', handler, true);
        render();
      };
      document.addEventListener('keydown', handler, true);
    });

    /* key target (keyboard mode) */
    const ktBtn = _root.querySelector('#ac-key-target-btn');
    if (ktBtn) {
      ktBtn.addEventListener('click', () => {
        state.listenKey = 'target'; render();
        const handler = (e) => {
          e.preventDefault();
          state.keyTarget = e.key;
          state.listenKey = false;
          document.removeEventListener('keydown', handler, true);
          render();
        };
        document.addEventListener('keydown', handler, true);
      });
    }

    /* bookmarks */
    _root.querySelector('#ac-bm-save').addEventListener('click', saveBookmark);
    _root.querySelectorAll('[data-bm]').forEach(btn => {
      btn.addEventListener('click', () => loadBookmark(state.bookmarks[parseInt(btn.dataset.bm)]));
    });
    _root.querySelectorAll('[data-bm-del]').forEach(btn => {
      btn.addEventListener('click', (e) => { e.stopPropagation(); deleteBookmark(parseInt(btn.dataset.bmDel)); });
    });

    /* live click counter */
    setInterval(() => {
      const el = _root.querySelector('#ac-click-count');
      if (el) el.textContent = state._totalClicks;
    }, 250);
  }

  /* ────────────────────────────────────────────────────────────────
     MOUNT
  ──────────────────────────────────────────────────────────────── */
  function mount () {
    const target = document.getElementById('auto-clicker');
    if (!target) { console.warn('[AutoClicker] No #auto-clicker element found.'); return; }

    // inject styles
    if (!document.getElementById('ac-styles')) {
      const style = document.createElement('style');
      style.id = 'ac-styles';
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    target.classList.add('ac-root');
    _root = target;
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
