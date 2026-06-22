/**
 * PixelDrop — Overlay UI
 * Creates and manages the magnifier/loupe overlay shown during color picking
 */

const PixelOverlay = (() => {
  let container = null;
  let loupe = null;
  let loupeCanvas = null;
  let loupeCtx = null;
  let hexLabel = null;
  let previewSwatch = null;
  let crosshair = null;
  let instructionBanner = null;

  const LOUPE_SIZE = 140;
  const LOUPE_ZOOM = 8;
  const LOUPE_GRID = LOUPE_SIZE / LOUPE_ZOOM;

  function create() {
    if (container) return;

    // Inject styles
    const style = document.createElement('style');
    style.id = 'pixeldrop-styles';
    style.textContent = `
      #pixeldrop-container * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif;
      }

      #pixeldrop-container {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 2147483647;
        pointer-events: none;
        cursor: none;
      }

      #pixeldrop-crosshair {
        position: fixed;
        pointer-events: none;
        width: 20px;
        height: 20px;
        transform: translate(-50%, -50%);
        z-index: 2147483647;
      }

      #pixeldrop-crosshair::before,
      #pixeldrop-crosshair::after {
        content: '';
        position: absolute;
        background: white;
        border: 1px solid rgba(0,0,0,0.5);
      }

      #pixeldrop-crosshair::before {
        width: 1px;
        height: 100%;
        left: 50%;
        top: 0;
        transform: translateX(-50%);
      }

      #pixeldrop-crosshair::after {
        width: 100%;
        height: 1px;
        top: 50%;
        left: 0;
        transform: translateY(-50%);
      }

      #pixeldrop-loupe {
        position: fixed;
        width: ${LOUPE_SIZE}px;
        height: ${LOUPE_SIZE}px;
        border-radius: 50%;
        overflow: hidden;
        box-shadow:
          0 0 0 2px rgba(255,255,255,0.9),
          0 0 0 4px rgba(0,0,0,0.25),
          0 8px 32px rgba(0,0,0,0.4),
          0 2px 8px rgba(0,0,0,0.2);
        pointer-events: none;
        z-index: 2147483647;
        transform: translate(20px, 20px);
        will-change: transform;
      }

      #pixeldrop-loupe canvas {
        display: block;
        image-rendering: pixelated;
        image-rendering: crisp-edges;
      }

      #pixeldrop-loupe-center {
        position: absolute;
        top: 50%;
        left: 50%;
        width: ${LOUPE_ZOOM}px;
        height: ${LOUPE_ZOOM}px;
        transform: translate(-50%, -50%);
        border: 2px solid rgba(255,255,255,0.95);
        box-shadow: 0 0 0 1px rgba(0,0,0,0.4);
        pointer-events: none;
        z-index: 2147483648;
        border-radius: 1px;
      }

      #pixeldrop-info {
        position: fixed;
        bottom: 12px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(15, 15, 20, 0.92);
        backdrop-filter: blur(20px) saturate(180%);
        -webkit-backdrop-filter: blur(20px) saturate(180%);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 14px;
        padding: 10px 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        pointer-events: none;
        z-index: 2147483647;
        box-shadow: 0 4px 24px rgba(0,0,0,0.5);
        min-width: 180px;
      }

      #pixeldrop-swatch {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        border: 2px solid rgba(255,255,255,0.15);
        flex-shrink: 0;
        transition: background-color 0.05s;
        box-shadow: 0 1px 4px rgba(0,0,0,0.3);
      }

      #pixeldrop-hex {
        font-size: 14px;
        font-weight: 600;
        color: #ffffff;
        letter-spacing: 0.04em;
        font-variant-numeric: tabular-nums;
        font-family: 'SF Mono', 'Menlo', 'Monaco', 'Consolas', monospace;
        text-shadow: 0 1px 2px rgba(0,0,0,0.4);
      }

      #pixeldrop-hint {
        font-size: 11px;
        color: rgba(255,255,255,0.4);
        margin-left: 4px;
        font-weight: 400;
      }

      #pixeldrop-instruction {
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(15, 15, 20, 0.88);
        backdrop-filter: blur(20px) saturate(180%);
        -webkit-backdrop-filter: blur(20px) saturate(180%);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 12px;
        padding: 10px 20px;
        pointer-events: none;
        z-index: 2147483647;
        box-shadow: 0 4px 20px rgba(0,0,0,0.4);
        animation: pixeldropFadeIn 0.3s ease-out;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      #pixeldrop-instruction span {
        font-size: 13px;
        color: rgba(255,255,255,0.85);
        font-weight: 500;
        white-space: nowrap;
      }

      #pixeldrop-instruction .pd-key {
        display: inline-flex;
        align-items: center;
        background: rgba(255,255,255,0.1);
        border: 1px solid rgba(255,255,255,0.15);
        border-radius: 5px;
        padding: 1px 6px;
        font-size: 11px;
        color: rgba(255,255,255,0.6);
        font-family: 'SF Mono', monospace;
        margin: 0 2px;
      }

      #pixeldrop-escape-hint {
        position: fixed;
        top: 68px;
        left: 50%;
        transform: translateX(-50%);
        pointer-events: none;
        z-index: 2147483647;
        animation: pixeldropFadeIn 0.4s ease-out 0.5s both;
      }

      #pixeldrop-escape-hint span {
        font-size: 11px;
        color: rgba(255,255,255,0.35);
        font-weight: 400;
        white-space: nowrap;
        background: rgba(0,0,0,0.4);
        border-radius: 6px;
        padding: 4px 10px;
      }

      @keyframes pixeldropFadeIn {
        from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }

      #pixeldrop-loupe-info {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(0,0,0,0.7);
        padding: 4px 6px;
        text-align: center;
        font-size: 10px;
        font-weight: 600;
        color: white;
        font-family: 'SF Mono', 'Menlo', monospace;
        letter-spacing: 0.05em;
        border-radius: 0 0 70px 70px;
        padding-bottom: 8px;
      }
    `;
    document.head.appendChild(style);

    // Main container (captures cursor: none)
    container = document.createElement('div');
    container.id = 'pixeldrop-container';
    document.documentElement.appendChild(container);

    // Crosshair
    crosshair = document.createElement('div');
    crosshair.id = 'pixeldrop-crosshair';
    container.appendChild(crosshair);

    // Loupe
    loupe = document.createElement('div');
    loupe.id = 'pixeldrop-loupe';

    loupeCanvas = document.createElement('canvas');
    loupeCanvas.width = LOUPE_SIZE;
    loupeCanvas.height = LOUPE_SIZE;
    loupeCtx = loupeCanvas.getContext('2d', { willReadFrequently: true });
    loupeCtx.imageSmoothingEnabled = false;
    loupe.appendChild(loupeCanvas);

    // Center pixel highlight
    const center = document.createElement('div');
    center.id = 'pixeldrop-loupe-center';
    loupe.appendChild(center);

    // Hex label inside loupe
    const loupeInfo = document.createElement('div');
    loupeInfo.id = 'pixeldrop-loupe-info';
    loupeInfo.textContent = '#000000';
    loupe.appendChild(loupeInfo);
    container.appendChild(loupe);

    // Bottom info bar
    const infoBar = document.createElement('div');
    infoBar.id = 'pixeldrop-info';

    previewSwatch = document.createElement('div');
    previewSwatch.id = 'pixeldrop-swatch';

    hexLabel = document.createElement('div');
    hexLabel.id = 'pixeldrop-hex';
    hexLabel.textContent = '#000000';

    const hint = document.createElement('div');
    hint.id = 'pixeldrop-hint';
    hint.textContent = 'Click to pick';

    infoBar.appendChild(previewSwatch);
    infoBar.appendChild(hexLabel);
    infoBar.appendChild(hint);
    container.appendChild(infoBar);

    // Instruction banner
    instructionBanner = document.createElement('div');
    instructionBanner.id = 'pixeldrop-instruction';
    instructionBanner.innerHTML = `
      <span>Move cursor over any pixel and <strong>click</strong> to pick color</span>
    `;
    container.appendChild(instructionBanner);

    // Escape hint
    const escHint = document.createElement('div');
    escHint.id = 'pixeldrop-escape-hint';
    escHint.innerHTML = '<span>Press <kbd>Esc</kbd> to cancel</span>';
    container.appendChild(escHint);

    // Hide instruction after 3s
    setTimeout(() => {
      if (instructionBanner) {
        instructionBanner.style.transition = 'opacity 0.5s';
        instructionBanner.style.opacity = '0';
        setTimeout(() => {
          if (instructionBanner && instructionBanner.parentNode) {
            instructionBanner.parentNode.removeChild(instructionBanner);
          }
        }, 500);
      }
    }, 3000);
  }

  function updateLoupe(sourceCanvas, mouseX, mouseY, r, g, b, a) {
    if (!loupeCtx) return;

    const halfGrid = Math.floor(LOUPE_GRID / 2);
    const sx = Math.max(0, mouseX - halfGrid);
    const sy = Math.max(0, mouseY - halfGrid);

    loupeCtx.clearRect(0, 0, LOUPE_SIZE, LOUPE_SIZE);
    loupeCtx.drawImage(
      sourceCanvas,
      sx, sy, LOUPE_GRID, LOUPE_GRID,
      0, 0, LOUPE_SIZE, LOUPE_SIZE
    );

    const hexColor = ColorConverter.rgbaToHex(r, g, b, a);
    const loupeInfo = document.getElementById('pixeldrop-loupe-info');
    if (loupeInfo) loupeInfo.textContent = hexColor;

    if (hexLabel) hexLabel.textContent = hexColor;
    if (previewSwatch) previewSwatch.style.backgroundColor = `rgba(${r},${g},${b},${a/255})`;
  }

  function move(x, y) {
    if (!loupe || !crosshair) return;

    crosshair.style.left = x + 'px';
    crosshair.style.top = y + 'px';

    // Offset loupe so it doesn't block the cursor
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const offsetX = x + LOUPE_SIZE + 30 > vw ? -(LOUPE_SIZE + 24) : 24;
    const offsetY = y + LOUPE_SIZE + 30 > vh ? -(LOUPE_SIZE + 24) : 24;

    loupe.style.left = (x + offsetX) + 'px';
    loupe.style.top = (y + offsetY) + 'px';
  }

  function destroy() {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    const style = document.getElementById('pixeldrop-styles');
    if (style && style.parentNode) style.parentNode.removeChild(style);
    container = null;
    loupe = null;
    loupeCanvas = null;
    loupeCtx = null;
    hexLabel = null;
    previewSwatch = null;
    crosshair = null;
    instructionBanner = null;
  }

  return { create, updateLoupe, move, destroy };
})();

if (typeof module !== 'undefined') module.exports = PixelOverlay;
