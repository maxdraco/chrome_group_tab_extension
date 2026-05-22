// Group list overlay content script for Tab Group Manager

(function() {
  'use strict';

  // Check if overlay already exists
  if (document.getElementById('tgm-list-overlay')) {
    return;
  }

  // Get groups data from injected variable
  const groups = window.tgmGroupsData || [];

  if (groups.length === 0) {
    console.log('No groups to display');
    return;
  }

  // Create overlay elements
  const overlay = document.createElement('div');
  overlay.id = 'tgm-list-overlay';
  overlay.className = 'tgm-list-overlay';

  const container = document.createElement('div');
  container.className = 'tgm-list-container';

  const title = document.createElement('h2');
  title.className = 'tgm-list-title';
  title.textContent = 'Tab Groups';

  const list = document.createElement('ul');
  list.className = 'tgm-list-groups';

  // Add groups (max 9)
  const displayGroups = groups.slice(0, 9);
  displayGroups.forEach((group, index) => {
    const item = document.createElement('li');
    item.className = 'tgm-list-item';
    item.dataset.groupId = group.id;

    const number = document.createElement('span');
    number.className = 'tgm-list-number';
    number.textContent = `${index + 1}.`;

    const colorDot = document.createElement('span');
    colorDot.className = `tgm-list-color tgm-color-${group.color}`;

    const name = document.createElement('span');
    name.className = 'tgm-list-name';
    name.textContent = group.title || 'Untitled';

    const count = document.createElement('span');
    count.className = 'tgm-list-count';
    count.textContent = `${group.tabCount} tab${group.tabCount !== 1 ? 's' : ''}`;

    item.appendChild(number);
    item.appendChild(colorDot);
    item.appendChild(name);
    item.appendChild(count);
    list.appendChild(item);

    // Click handler
    item.addEventListener('click', () => {
      selectGroup(group.id);
    });
  });

  const hint = document.createElement('p');
  hint.className = 'tgm-list-hint';
  hint.textContent = 'Press 1-9 to jump to group • ESC to close';
  if (groups.length > 9) {
    hint.textContent += ` • Showing first 9 of ${groups.length} groups`;
  }

  container.appendChild(title);
  container.appendChild(list);
  container.appendChild(hint);
  overlay.appendChild(container);

  // Handle keyboard events
  document.addEventListener('keydown', handleKeydown);

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      cleanup();
    } else if (e.key >= '1' && e.key <= '9') {
      e.preventDefault();
      const index = parseInt(e.key) - 1;
      if (index < displayGroups.length) {
        selectGroup(displayGroups[index].id);
      }
    }
  }

  // Handle overlay click (cancel)
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      cleanup();
    }
  });

  function selectGroup(groupId) {
    chrome.runtime.sendMessage({
      type: 'groupSelected',
      groupId: groupId
    });
    cleanup();
  }

  function cleanup() {
    document.removeEventListener('keydown', handleKeydown);
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
  }

  // Add to page
  document.body.appendChild(overlay);
})();
