/**
 * PixelDrop — Popup Script
 * Handles popup UI, history display, theme toggle, and picker activation
 */

'use strict';

// ── DOM references ─────────────────────────────────────────────────────────
const app          = document.getElementById('app');
const pickBtn      = document.getElementById('pickBtn');
const clearHistoryBtn = document.getElementById('clearHistory');
const toggleThemeBtn  = document.getElementById('toggleTheme');
const iconSun      = document.getElementById('iconSun');
const iconMoon     = document.getElementById('iconMoon');
const lastSection  = document.getElementById('lastSection');
const lastSwatch   = document.getElementById('lastSwatch');
const lastHex      = document.getElementById('lastHex');
const lastSub      = document.getElementById('lastSub');
const copyLastHexBtn = document.getElementById('copyLastHex');
const historyEmpty = document.getElementById('historyEmpty');
const historyGrid  = document.getElementById('historyGrid');
const historyCount = document.getElementById('historyCount');

// ── Theme ──────────────────────────────────────────────────────────────────
let currentTheme = localStorage.getItem('pixeldrop-theme') || 'dark';

function applyTheme(theme) {
  currentTheme = theme;
  app.dataset.theme = theme === 'light' ? 'light' : '';
  iconSun.style.display  = theme === 'dark'  ? 'block' : 'none';
  iconMoon.style.display = theme === 'light' ? 'block' : 'none';
  localStorage.setItem('pixeldrop-theme', theme);
}

applyTheme(currentTheme);

toggleThemeBtn.addEventListener('click', () => {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

// ── Pick button ────────────────────────────────────────────────────────────
pickBtn.addEventListener('click', async () => {
  try {
    // Close popup first, then take screenshot and inject picker
    window.close();
  } catch (_) {}

  // Use background to capture screenshot and send to content script
  chrome.runtime.sendMessage({ action: 'startPickerFromPopup' });
});

// ── History rendering ──────────────────────────────────────────────────────
async function loadHistory() {
  const history = await PixelStorage.getHistory();
  historyCount.textContent = history.length;

  if (history.length === 0) {
    historyEmpty.style.display = 'flex';
    historyGrid.style.display  = 'none';
    lastSection.style.display  = 'none';
    return;
  }

  historyEmpty.style.display = 'none';
  historyGrid.style.display  = 'flex';

  // Show last picked
  const latest = history[0];
  if (latest) {
    lastSection.style.display = 'block';
    const { r, g, b, a } = latest.raw;
    lastSwatch.style.backgroundColor = `rgba(${r},${g},${b},${a/255})`;
    lastHex.textContent = latest.hex;
    lastSub.textContent = `rgb(${latest.rgb})`;
    copyLastHexBtn.onclick = () => copyText(latest.hex, copyLastHexBtn);
  }

  // Render items
  historyGrid.innerHTML = '';
  history.forEach((entry) => renderHistoryItem(entry));
}

function renderHistoryItem(entry) {
  const { r, g, b, a } = entry.raw;
  const date = new Date(entry.timestamp);
  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

  const item = document.createElement('div');
  item.className = 'history-item';
  item.dataset.id = entry.id;

  item.innerHTML = `
    <div class="history-swatch" style="background: rgba(${r},${g},${b},${a/255});"></div>
    <div class="history-info">
      <div class="history-hex">${entry.hex}</div>
      <div class="history-meta">${dateStr} · ${timeStr}</div>
    </div>
    <div class="history-actions">
      <button class="history-copy-btn" title="Copy HEX">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
          <rect x="5" y="1" width="9" height="11" rx="2" stroke="currentColor" stroke-width="1.5"/>
          <rect x="1" y="4" width="9" height="11" rx="2" stroke="currentColor" stroke-width="1.5"/>
        </svg>
      </button>
      <button class="history-del-btn" title="Remove">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
          <line x1="2" y1="2" x2="14" y2="14"/>
          <line x1="14" y1="2" x2="2" y2="14"/>
        </svg>
      </button>
    </div>
  `;

  const copyBtn = item.querySelector('.history-copy-btn');
  const delBtn  = item.querySelector('.history-del-btn');

  copyBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    copyText(entry.hex, copyBtn);
  });

  delBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    item.style.transition = 'all 0.2s ease';
    item.style.opacity = '0';
    item.style.transform = 'translateX(8px)';
    await new Promise((r) => setTimeout(r, 200));
    await PixelStorage.removeEntry(entry.id);
    loadHistory();
  });

  // Click item to copy HEX
  item.addEventListener('click', () => copyText(entry.hex, copyBtn));

  historyGrid.appendChild(item);
}

// ── Clear history ──────────────────────────────────────────────────────────
clearHistoryBtn.addEventListener('click', async () => {
  if (historyGrid.children.length === 0) return;
  await PixelStorage.clearHistory();
  loadHistory();
});

// ── Copy utility ───────────────────────────────────────────────────────────
function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    if (!btn) return;
    btn.classList.add('success');
    const origHTML = btn.innerHTML;
    btn.innerHTML = `
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
        <path d="M2 8l4 4 8-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    setTimeout(() => {
      btn.classList.remove('success');
      btn.innerHTML = origHTML;
    }, 1400);
  }).catch(() => {});
}

// ── Listen for new color picks (while popup is open) ─────────────────────
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'colorResult') {
    loadHistory();
  }
});

// ── Init ───────────────────────────────────────────────────────────────────
loadHistory();
