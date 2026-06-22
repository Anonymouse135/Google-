/**
 * PixelDrop — Background Service Worker
 * Handles tab screenshot capture and message routing.
 */

'use strict';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {

    case 'startPickerFromPopup':
      startPickerFlow(sendResponse);
      return true; // async

    case 'colorPicked':
      // Notify any open popup that a new color was picked
      chrome.runtime.sendMessage({ action: 'colorResult', data: message.data }).catch(() => {});
      sendResponse({ ok: true });
      break;
  }
});

async function startPickerFlow(sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab || !tab.id) {
      sendResponse({ ok: false, error: 'No active tab found.' });
      return;
    }

    // Capture screenshot BEFORE injecting UI (popup is already closed at this point)
    const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
      format: 'png',
      quality: 100
    });

    // Ensure content scripts are loaded (idempotent — safe to call again)
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: [
        'utils/color-converter.js',
        'utils/storage.js',
        'content/overlay.js',
        'content/picker.js'
      ]
    }).catch(() => {
      // Scripts may already be injected via content_scripts manifest declaration
    });

    // Send the screenshot data to the content script to begin picking
    await chrome.tabs.sendMessage(tab.id, { action: 'startPicker', dataUrl });

    sendResponse({ ok: true });
  } catch (err) {
    sendResponse({ ok: false, error: err.message });
  }
}
