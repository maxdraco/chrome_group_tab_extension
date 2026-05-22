// Prompt overlay content script for Tab Group Manager

(function() {
  'use strict';

  // Check if overlay already exists
  if (document.getElementById('tgm-prompt-overlay')) {
    return;
  }

  // Get initial value from message
  const initialValue = window.tgmPromptInitialValue || '';

  // Create overlay elements
  const overlay = document.createElement('div');
  overlay.id = 'tgm-prompt-overlay';
  overlay.className = 'tgm-prompt-overlay';

  const container = document.createElement('div');
  container.className = 'tgm-prompt-container';

  const title = document.createElement('h2');
  title.className = 'tgm-prompt-title';
  title.textContent = 'Group Name';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'tgm-prompt-input';
  input.placeholder = 'Enter group name...';
  input.value = initialValue;

  const hint = document.createElement('p');
  hint.className = 'tgm-prompt-hint';
  hint.textContent = 'Press Enter to confirm, ESC to cancel';

  container.appendChild(title);
  container.appendChild(input);
  container.appendChild(hint);
  overlay.appendChild(container);

  // Handle keyboard events
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = input.value.trim();
      chrome.runtime.sendMessage({
        type: 'promptResponse',
        value: value || null
      });
      cleanup();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      chrome.runtime.sendMessage({
        type: 'promptResponse',
        value: null
      });
      cleanup();
    }
  });

  // Handle overlay click (cancel)
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      chrome.runtime.sendMessage({
        type: 'promptResponse',
        value: null
      });
      cleanup();
    }
  });

  function cleanup() {
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
  }

  // Add to page
  document.body.appendChild(overlay);

  // Focus input
  setTimeout(() => {
    input.focus();
    input.select();
  }, 50);
})();
