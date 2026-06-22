/**
 * PixelDrop — Content Script: Picker
 * Manages screenshot canvas, pixel reading, and color pick flow.
 * Guard prevents double-injection when both content_scripts and executeScript run.
 */

(function () {
  'use strict';

  if (window.__pixelDropPickerLoaded) return;
  window.__pixelDropPickerLoaded = true;

  let active = false;
  let screenshotCanvas = null;
  let screenshotCtx = null;
  let dpr = 1;

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.action === 'startPicker' && message.dataUrl) {
      if (active) stopPicker(); // reset if somehow called twice
      initPicker(message.dataUrl);
      sendResponse({ ok: true });
    }
    if (message.action === 'stopPicker') {
      stopPicker();
      sendResponse({ ok: true });
    }
  });

  // ── Init ────────────────────────────────────────────────────────────────

  function initPicker(dataUrl) {
    dpr = window.devicePixelRatio || 1;
    const img = new Image();
    img.onload = () => {
      screenshotCanvas = document.createElement('canvas');
      screenshotCanvas.width  = img.width;
      screenshotCanvas.height = img.height;
      screenshotCtx = screenshotCanvas.getContext('2d', { willReadFrequently: true });
      screenshotCtx.drawImage(img, 0, 0);

      PixelOverlay.create();
      document.documentElement.style.cursor = 'none';
      attachListeners();
      active = true;
    };
    img.onerror = () => console.error('[PixelDrop] Failed to load screenshot image.');
    img.src = dataUrl;
  }

  // ── Pixel sampling ──────────────────────────────────────────────────────

  function getPixelAt(clientX, clientY) {
    const physX = Math.round(clientX * dpr);
    const physY = Math.round(clientY * dpr);
    const px = Math.max(0, Math.min(physX, screenshotCanvas.width  - 1));
    const py = Math.max(0, Math.min(physY, screenshotCanvas.height - 1));
    const data = screenshotCtx.getImageData(px, py, 1, 1).data;
    return { r: data[0], g: data[1], b: data[2], a: data[3] };
  }

  // ── Event handlers ──────────────────────────────────────────────────────

  function onMouseMove(e) {
    if (!active) return;
    const { r, g, b, a } = getPixelAt(e.clientX, e.clientY);
    PixelOverlay.updateLoupe(
      screenshotCanvas,
      Math.round(e.clientX * dpr),
      Math.round(e.clientY * dpr),
      r, g, b, a
    );
    PixelOverlay.move(e.clientX, e.clientY);
  }

  function onMouseClick(e) {
    if (!active) return;
    // Ignore right-click
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const { r, g, b, a } = getPixelAt(e.clientX, e.clientY);
    const formats = ColorConverter.getAllFormats(r, g, b, a);

    stopPicker();

    // Persist to history
    PixelStorage.saveColor(formats);

    // Notify background (so popup can update if open)
    chrome.runtime.sendMessage({ action: 'colorPicked', data: formats }).catch(() => {});

    // Show result overlay on the page
    showResultPanel(formats);
  }

  function onKeyDown(e) {
    if (active && e.key === 'Escape') {
      e.preventDefault();
      stopPicker();
    }
  }

  function preventContextMenu(e) { e.preventDefault(); }

  function attachListeners() {
    document.addEventListener('mousemove',    onMouseMove,       true);
    document.addEventListener('click',        onMouseClick,      true);
    document.addEventListener('keydown',      onKeyDown,         true);
    document.addEventListener('contextmenu',  preventContextMenu, true);
  }

  function detachListeners() {
    document.removeEventListener('mousemove',    onMouseMove,       true);
    document.removeEventListener('click',        onMouseClick,      true);
    document.removeEventListener('keydown',      onKeyDown,         true);
    document.removeEventListener('contextmenu',  preventContextMenu, true);
  }

  function stopPicker() {
    active = false;
    detachListeners();
    PixelOverlay.destroy();
    document.documentElement.style.cursor = '';
    screenshotCanvas = null;
    screenshotCtx    = null;
  }

  // ── Result Panel ─────────────────────────────────────────────────────────

  function showResultPanel(formats) {
    removeResultPanel();

    const style = document.createElement('style');
    style.id = 'pixeldrop-result-styles';
    style.textContent = getResultCSS();
    document.head.appendChild(style);

    const backdrop = document.createElement('div');
    backdrop.id = 'pixeldrop-result-backdrop';
    backdrop.addEventListener('click', removeResultPanel);
    document.documentElement.appendChild(backdrop);

    const panel = document.createElement('div');
    panel.id = 'pixeldrop-result-panel';

    const { r, g, b, a } = formats.raw;
    const contrastColor = ColorConverter.getContrastColor(r, g, b);

    panel.innerHTML = `
      <div class="pd-panel-header">
        <div class="pd-panel-logo">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3 7v10l9 5 9-5V7L12 2z" stroke="white" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="12" cy="12" r="3" fill="white" opacity="0.9"/>
          </svg>
          <span>PixelDrop</span>
        </div>
        <button class="pd-close-btn" id="pd-close">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="2" y1="2" x2="14" y2="14"/><line x1="14" y1="2" x2="2" y2="14"/>
          </svg>
        </button>
      </div>

      <div class="pd-color-hero" style="background: rgba(${r},${g},${b},${a/255});">
        <div class="pd-color-hero-label" style="color:${contrastColor};">${formats.hex}</div>
        <div class="pd-color-hero-rgb" style="color:${contrastColor};opacity:0.6;">rgba(${formats.rgba})</div>
      </div>

      <div class="pd-formats">
        ${row('HEX',  formats.hex)}
        ${row('RGB',  `rgb(${formats.rgb})`)}
        ${row('RGBA', `rgba(${formats.rgba})`)}
        ${row('HSL',  `hsl(${formats.hsl})`)}
        ${row('HSV',  formats.hsv)}
      </div>

      <div class="pd-panel-footer">
        <button class="pd-btn pd-btn-ghost" id="pd-pick-again">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M3 12h2M19 12h2M12 3v2M12 19v2"/></svg>
          Pick Again
        </button>
        <button class="pd-btn pd-btn-primary" id="pd-copy-main">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
            <rect x="5" y="1" width="9" height="11" rx="2" stroke="currentColor" stroke-width="1.5"/>
            <rect x="1" y="4" width="9" height="11" rx="2" stroke="currentColor" stroke-width="1.5" fill="#0f0f12"/>
          </svg>
          Copy HEX
        </button>
      </div>
    `;

    document.documentElement.appendChild(panel);

    // Wire copy row buttons
    panel.querySelectorAll('.pd-copy-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        copyToClipboard(btn.dataset.value, btn);
      });
    });

    document.getElementById('pd-close').addEventListener('click', removeResultPanel);

    document.getElementById('pd-copy-main').addEventListener('click', (e) => {
      e.stopPropagation();
      copyToClipboard(formats.hex, document.getElementById('pd-copy-main'));
    });

    document.getElementById('pd-pick-again').addEventListener('click', (e) => {
      e.stopPropagation();
      removeResultPanel();
      setTimeout(() => chrome.runtime.sendMessage({ action: 'startPickerFromPopup' }).catch(() => {}), 120);
    });

    // Escape to close
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        removeResultPanel();
        document.removeEventListener('keydown', onEsc, true);
      }
    };
    document.addEventListener('keydown', onEsc, true);
  }

  function row(label, value) {
    const safe = value.replace(/"/g, '&quot;');
    return `
      <div class="pd-format-row">
        <span class="pd-format-label">${label}</span>
        <span class="pd-format-value">${value}</span>
        <button class="pd-copy-btn" data-value="${safe}" title="Copy">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
            <rect x="5" y="1" width="9" height="11" rx="2" stroke="currentColor" stroke-width="1.5"/>
            <rect x="1" y="4" width="9" height="11" rx="2" stroke="currentColor" stroke-width="1.5" fill="#0f0f12"/>
          </svg>
        </button>
      </div>`;
  }

  function removeResultPanel() {
    const panel    = document.getElementById('pixeldrop-result-panel');
    const backdrop = document.getElementById('pixeldrop-result-backdrop');
    const style    = document.getElementById('pixeldrop-result-styles');
    const dismiss  = (el) => {
      if (!el) return;
      el.style.transition = 'opacity 0.18s, transform 0.18s';
      el.style.opacity    = '0';
      el.style.transform  = el.id === 'pixeldrop-result-panel'
        ? 'translate(-50%,-50%) scale(0.95)'
        : '';
      setTimeout(() => el.remove(), 200);
    };
    dismiss(panel);
    dismiss(backdrop);
    if (style) setTimeout(() => style.remove(), 250);
  }

  function copyToClipboard(text, btn) {
    const succeed = () => {
      if (!btn) return;
      btn.classList.add('pd-copied');
      const orig = btn.innerHTML;
      btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M2 8l4 4 8-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      setTimeout(() => { btn.classList.remove('pd-copied'); btn.innerHTML = orig; }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(succeed).catch(() => fallbackCopy(text, succeed));
    } else {
      fallbackCopy(text, succeed);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); cb(); } catch (_) {}
    document.body.removeChild(ta);
  }

  // ── Result Panel CSS ──────────────────────────────────────────────────────

  function getResultCSS() {
    return `
      @keyframes pd-fade-in  { from { opacity:0; } to { opacity:1; } }
      @keyframes pd-slide-up {
        from { opacity:0; transform:translate(-50%,-50%) scale(0.94) translateY(12px); }
        to   { opacity:1; transform:translate(-50%,-50%) scale(1)    translateY(0); }
      }

      #pixeldrop-result-backdrop {
        position: fixed; inset: 0; z-index: 2147483640;
        background: rgba(0,0,0,0.5);
        backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
        animation: pd-fade-in 0.2s ease;
      }

      #pixeldrop-result-panel {
        position: fixed;
        left: 50%; top: 50%;
        transform: translate(-50%,-50%);
        z-index: 2147483645;
        width: 340px;
        background: #0d0d10;
        border: 1px solid rgba(255,255,255,0.09);
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 0 0 1px rgba(255,255,255,0.03) inset, 0 32px 96px rgba(0,0,0,0.85), 0 8px 24px rgba(0,0,0,0.5);
        animation: pd-slide-up 0.28s cubic-bezier(0.16,1,0.3,1);
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif;
        -webkit-font-smoothing: antialiased;
      }

      #pixeldrop-result-panel * { box-sizing: border-box; margin: 0; padding: 0; }

      .pd-panel-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 14px 16px 0;
      }

      .pd-panel-logo {
        display: flex; align-items: center; gap: 7px;
        font-size: 12px; font-weight: 700; letter-spacing: 0.02em;
        color: rgba(255,255,255,0.5);
        background: linear-gradient(135deg,#7c6af7,#a78bfa);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      }
      .pd-panel-logo svg { flex-shrink:0; }

      .pd-close-btn {
        width: 26px; height: 26px; border-radius: 50%;
        background: rgba(255,255,255,0.07);
        border: 1px solid rgba(255,255,255,0.08);
        cursor: pointer; display: flex; align-items: center; justify-content: center;
        color: rgba(255,255,255,0.45); transition: all 0.15s;
      }
      .pd-close-btn:hover { background: rgba(255,255,255,0.14); color: white; }

      .pd-color-hero {
        margin: 14px 16px 0;
        height: 100px; border-radius: 14px;
        position: relative; overflow: hidden;
        border: 1px solid rgba(255,255,255,0.07);
        display: flex; flex-direction: column; justify-content: flex-end; padding: 12px 14px;
      }

      .pd-color-hero-label {
        font-size: 24px; font-weight: 800;
        font-family: 'SF Mono','Menlo','Monaco',monospace;
        letter-spacing: 0.02em; line-height: 1;
        text-shadow: 0 1px 6px rgba(0,0,0,0.3);
      }

      .pd-color-hero-rgb {
        font-size: 11px; font-weight: 500; margin-top: 4px;
        font-family: 'SF Mono','Menlo',monospace;
        text-shadow: 0 1px 3px rgba(0,0,0,0.3);
      }

      .pd-formats {
        padding: 12px 16px; display: flex; flex-direction: column; gap: 5px;
      }

      .pd-format-row {
        display: flex; align-items: center; gap: 0;
        padding: 8px 10px;
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.05);
        border-radius: 9px;
        transition: background 0.15s;
      }
      .pd-format-row:hover { background: rgba(255,255,255,0.07); }

      .pd-format-label {
        font-size: 10px; font-weight: 700; letter-spacing: 0.08em;
        text-transform: uppercase; color: rgba(255,255,255,0.3);
        width: 42px; flex-shrink: 0;
      }

      .pd-format-value {
        flex: 1; font-size: 12.5px; font-weight: 500;
        color: rgba(255,255,255,0.88);
        font-family: 'SF Mono','Menlo',monospace;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }

      .pd-copy-btn {
        width: 26px; height: 26px; border-radius: 7px;
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.07);
        cursor: pointer; display: flex; align-items: center; justify-content: center;
        color: rgba(255,255,255,0.4); transition: all 0.15s; flex-shrink: 0;
      }
      .pd-copy-btn:hover { background: rgba(255,255,255,0.13); color: rgba(255,255,255,0.9); }
      .pd-copy-btn.pd-copied {
        background: rgba(74,222,128,0.15);
        border-color: rgba(74,222,128,0.3);
        color: rgb(74,222,128);
      }

      .pd-panel-footer {
        padding: 0 16px 16px; display: flex; gap: 8px;
      }

      .pd-btn {
        flex: 1; height: 36px; border-radius: 10px; border: none;
        cursor: pointer; font-size: 12.5px; font-weight: 600;
        display: flex; align-items: center; justify-content: center; gap: 6px;
        font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        transition: all 0.15s;
      }

      .pd-btn-ghost {
        background: rgba(255,255,255,0.06);
        color: rgba(255,255,255,0.65);
        border: 1px solid rgba(255,255,255,0.08);
      }
      .pd-btn-ghost:hover { background: rgba(255,255,255,0.11); color: white; }

      .pd-btn-primary {
        background: linear-gradient(135deg, rgba(124,106,247,0.85), rgba(124,106,247,0.65));
        color: white;
        border: 1px solid rgba(124,106,247,0.5);
        box-shadow: 0 2px 12px rgba(124,106,247,0.3);
      }
      .pd-btn-primary:hover {
        background: linear-gradient(135deg, rgba(124,106,247,1), rgba(124,106,247,0.8));
        box-shadow: 0 4px 20px rgba(124,106,247,0.45);
      }
    `;
  }

})();
