/**
 * PixelDrop — Storage Utility
 * Manages color history via Chrome Storage API
 */

const PixelStorage = (() => {
  const HISTORY_KEY = 'pixeldrop_history';
  const MAX_HISTORY = 20;

  async function getHistory() {
    return new Promise((resolve) => {
      chrome.storage.local.get([HISTORY_KEY], (result) => {
        resolve(result[HISTORY_KEY] || []);
      });
    });
  }

  async function saveColor(colorData) {
    const history = await getHistory();
    const entry = {
      ...colorData,
      id: Date.now(),
      timestamp: new Date().toISOString()
    };
    history.unshift(entry);
    if (history.length > MAX_HISTORY) history.length = MAX_HISTORY;
    return new Promise((resolve) => {
      chrome.storage.local.set({ [HISTORY_KEY]: history }, () => resolve(entry));
    });
  }

  async function clearHistory() {
    return new Promise((resolve) => {
      chrome.storage.local.remove([HISTORY_KEY], resolve);
    });
  }

  async function removeEntry(id) {
    const history = await getHistory();
    const filtered = history.filter((e) => e.id !== id);
    return new Promise((resolve) => {
      chrome.storage.local.set({ [HISTORY_KEY]: filtered }, resolve);
    });
  }

  return { getHistory, saveColor, clearHistory, removeEntry };
})();

if (typeof module !== 'undefined') module.exports = PixelStorage;
