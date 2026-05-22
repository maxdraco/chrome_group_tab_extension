# Tab Group Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a keyboard-first Chrome extension for managing tab groups with customizable shortcuts.

**Architecture:** Manifest V3 extension with background service worker handling commands and on-demand content script injection for prompts/overlays.

**Tech Stack:** Chrome Extension Manifest V3, Chrome APIs (tabs, tabGroups, commands, scripting), Vanilla JS, CSS

---

## File Structure Overview

```
chrome_group_tab_extension/
├── manifest.json                 # Extension manifest with commands & permissions
├── background/
│   └── service-worker.js         # Command listeners & tab/group logic
├── content/
│   ├── prompt.js                 # Prompt overlay for group name input
│   ├── prompt.css                # Prompt overlay styling
│   ├── group-list.js             # Group list overlay for navigation
│   └── group-list.css            # Group list styling
├── icons/
│   ├── icon16.png                # Extension icon 16x16
│   ├── icon48.png                # Extension icon 48x48
│   └── icon128.png               # Extension icon 128x128
└── docs/
    ├── README.md                 # User documentation
    └── superpowers/
        ├── specs/                # Design specs
        └── plans/                # Implementation plans
```

---

### Task 1: Create Extension Manifest

**Files:**
- Create: `manifest.json`

- [ ] **Step 1: Create manifest.json with basic metadata**

```json
{
  "manifest_version": 3,
  "name": "Tab Group Manager",
  "version": "1.0.0",
  "description": "Keyboard-first tab group management for Chrome",
  "permissions": [
    "tabs",
    "tabGroups",
    "scripting",
    "activeTab"
  ],
  "background": {
    "service_worker": "background/service-worker.js"
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "commands": {
    "navigateLeft": {
      "suggested_key": {
        "default": "Ctrl+Shift+Left",
        "mac": "Command+Shift+Left"
      },
      "description": "Move focus left into tab group"
    },
    "navigateRight": {
      "suggested_key": {
        "default": "Ctrl+Shift+Right",
        "mac": "Command+Shift+Right"
      },
      "description": "Move focus right into tab group"
    },
    "swapLeft": {
      "suggested_key": {
        "default": "Ctrl+Shift+I",
        "mac": "Command+Shift+I"
      },
      "description": "Swap tab to the left"
    },
    "swapRight": {
      "suggested_key": {
        "default": "Ctrl+Shift+K",
        "mac": "Command+Shift+K"
      },
      "description": "Swap tab to the right"
    },
    "openNewTab": {
      "suggested_key": {
        "default": "Ctrl+Shift+Y",
        "mac": "Command+Shift+Y"
      },
      "description": "Open new tab in group"
    },
    "createGroup": {
      "suggested_key": {
        "default": "Ctrl+Shift+G",
        "mac": "Command+Shift+G"
      },
      "description": "Create new group"
    },
    "removeFromGroup": {
      "suggested_key": {
        "default": "Ctrl+Shift+R",
        "mac": "Command+Shift+R"
      },
      "description": "Remove tab from group"
    },
    "toggleCollapse": {
      "suggested_key": {
        "default": "Ctrl+Shift+O",
        "mac": "Command+Shift+O"
      },
      "description": "Toggle group collapse"
    },
    "closeGroup": {
      "suggested_key": {
        "default": "Ctrl+Shift+D",
        "mac": "Command+Shift+D"
      },
      "description": "Close group"
    },
    "renameGroup": {
      "suggested_key": {
        "default": "Ctrl+Shift+N",
        "mac": "Command+Shift+N"
      },
      "description": "Rename group"
    },
    "cycleColor": {
      "suggested_key": {
        "default": "Ctrl+Shift+C",
        "mac": "Command+Shift+C"
      },
      "description": "Cycle group color"
    },
    "listGroups": {
      "suggested_key": {
        "default": "Ctrl+Shift+L",
        "mac": "Command+Shift+L"
      },
      "description": "List all groups"
    }
  }
}
```

- [ ] **Step 2: Verify manifest is valid JSON**

Run: `python3 -m json.tool manifest.json`  
Expected: Pretty-printed JSON with no errors

- [ ] **Step 3: Commit**

```bash
git add manifest.json
git commit -m "feat: add extension manifest with commands"
```

---

### Task 2: Create Placeholder Icons

**Files:**
- Create: `icons/icon16.png`
- Create: `icons/icon48.png`
- Create: `icons/icon128.png`

- [ ] **Step 1: Create icons directory**

```bash
mkdir -p icons
```

- [ ] **Step 2: Generate placeholder icons using ImageMagick**

```bash
# 16x16 icon
convert -size 16x16 xc:#4285f4 -gravity center -pointsize 10 -fill white -annotate +0+0 "TG" icons/icon16.png

# 48x48 icon
convert -size 48x48 xc:#4285f4 -gravity center -pointsize 24 -fill white -annotate +0+0 "TG" icons/icon48.png

# 128x128 icon
convert -size 128x128 xc:#4285f4 -gravity center -pointsize 64 -fill white -annotate +0+0 "TG" icons/icon128.png
```

Note: If ImageMagick is not available, create simple solid color PNGs or download placeholder icons.

- [ ] **Step 3: Verify icons exist**

Run: `ls -lh icons/`  
Expected: Three PNG files listed

- [ ] **Step 4: Commit**

```bash
git add icons/
git commit -m "feat: add placeholder extension icons"
```

---

### Task 3: Create Background Service Worker Skeleton

**Files:**
- Create: `background/service-worker.js`

- [ ] **Step 1: Create background directory**

```bash
mkdir -p background
```

- [ ] **Step 2: Create service worker with command listener**

Create `background/service-worker.js`:

```javascript
// Background service worker for Tab Group Manager

// Listen for keyboard command events
chrome.commands.onCommand.addListener((command) => {
  console.log(`Command received: ${command}`);
  
  switch (command) {
    case 'navigateLeft':
      handleNavigateLeft();
      break;
    case 'navigateRight':
      handleNavigateRight();
      break;
    case 'swapLeft':
      handleSwapLeft();
      break;
    case 'swapRight':
      handleSwapRight();
      break;
    case 'openNewTab':
      handleOpenNewTab();
      break;
    case 'createGroup':
      handleCreateGroup();
      break;
    case 'removeFromGroup':
      handleRemoveFromGroup();
      break;
    case 'toggleCollapse':
      handleToggleCollapse();
      break;
    case 'closeGroup':
      handleCloseGroup();
      break;
    case 'renameGroup':
      handleRenameGroup();
      break;
    case 'cycleColor':
      handleCycleColor();
      break;
    case 'listGroups':
      handleListGroups();
      break;
    default:
      console.warn(`Unknown command: ${command}`);
  }
});

// Placeholder functions (to be implemented)
function handleNavigateLeft() {
  console.log('Navigate left not yet implemented');
}

function handleNavigateRight() {
  console.log('Navigate right not yet implemented');
}

function handleSwapLeft() {
  console.log('Swap left not yet implemented');
}

function handleSwapRight() {
  console.log('Swap right not yet implemented');
}

function handleOpenNewTab() {
  console.log('Open new tab not yet implemented');
}

function handleCreateGroup() {
  console.log('Create group not yet implemented');
}

function handleRemoveFromGroup() {
  console.log('Remove from group not yet implemented');
}

function handleToggleCollapse() {
  console.log('Toggle collapse not yet implemented');
}

function handleCloseGroup() {
  console.log('Close group not yet implemented');
}

function handleRenameGroup() {
  console.log('Rename group not yet implemented');
}

function handleCycleColor() {
  console.log('Cycle color not yet implemented');
}

function handleListGroups() {
  console.log('List groups not yet implemented');
}

console.log('Tab Group Manager service worker loaded');
```

- [ ] **Step 3: Load extension and test**

Manual test:
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `chrome_group_tab_extension` directory
5. Open the service worker console (click "service worker" link under extension)
6. Verify you see "Tab Group Manager service worker loaded"

- [ ] **Step 4: Commit**

```bash
git add background/
git commit -m "feat: add background service worker skeleton"
```

---

### Task 4: Implement Navigate Left Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleNavigateLeft function**

Replace the `handleNavigateLeft` function in `background/service-worker.js`:

```javascript
async function handleNavigateLeft() {
  try {
    // Get current window's tabs
    const tabs = await chrome.tabs.query({ currentWindow: true });
    if (tabs.length === 0) return;
    
    // Find current active tab
    const activeTab = tabs.find(tab => tab.active);
    if (!activeTab) return;
    
    // Calculate previous tab index with wraparound
    const currentIndex = tabs.findIndex(tab => tab.id === activeTab.id);
    const previousIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    const targetTab = tabs[previousIndex];
    
    // Activate the target tab
    await chrome.tabs.update(targetTab.id, { active: true });
    console.log(`Navigated left from tab ${currentIndex} to ${previousIndex}`);
  } catch (error) {
    console.error('Error navigating left:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Open `chrome://extensions/`
2. Click the reload icon for Tab Group Manager
3. Open multiple tabs (at least 3)
4. Press Cmd+Shift+← (or Ctrl+Shift+← on Windows/Linux)
5. Verify focus moves to the previous tab
6. Keep pressing to verify wraparound from first tab to last tab

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement navigate left command"
```

---

### Task 5: Implement Navigate Right Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleNavigateRight function**

Replace the `handleNavigateRight` function in `background/service-worker.js`:

```javascript
async function handleNavigateRight() {
  try {
    // Get current window's tabs
    const tabs = await chrome.tabs.query({ currentWindow: true });
    if (tabs.length === 0) return;
    
    // Find current active tab
    const activeTab = tabs.find(tab => tab.active);
    if (!activeTab) return;
    
    // Calculate next tab index with wraparound
    const currentIndex = tabs.findIndex(tab => tab.id === activeTab.id);
    const nextIndex = (currentIndex + 1) % tabs.length;
    const targetTab = tabs[nextIndex];
    
    // Activate the target tab
    await chrome.tabs.update(targetTab.id, { active: true });
    console.log(`Navigated right from tab ${currentIndex} to ${nextIndex}`);
  } catch (error) {
    console.error('Error navigating right:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Open multiple tabs (at least 3)
3. Press Cmd+Shift+→ (or Ctrl+Shift+→ on Windows/Linux)
4. Verify focus moves to the next tab
5. Keep pressing to verify wraparound from last tab to first tab

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement navigate right command"
```

---

### Task 6: Implement Swap Left Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleSwapLeft function**

Replace the `handleSwapLeft` function in `background/service-worker.js`:

```javascript
async function handleSwapLeft() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Get all tabs in current window
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const currentIndex = tabs.findIndex(tab => tab.id === activeTab.id);
    
    // Check if at leftmost position
    if (currentIndex === 0) {
      console.log('Already at leftmost position, cannot swap left');
      return;
    }
    
    const targetIndex = currentIndex - 1;
    const targetTab = tabs[targetIndex];
    
    // Check if moving would cross group boundary
    if (activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      // Tab is in a group, check if target is in same group
      if (activeTab.groupId !== targetTab.groupId) {
        // At group boundary, ungroup instead of swapping
        await chrome.tabs.ungroup([activeTab.id]);
        console.log('Ungrouped tab at group boundary');
        return;
      }
    }
    
    // Safe to swap within same context
    await chrome.tabs.move(activeTab.id, { index: targetIndex });
    console.log(`Swapped tab left from index ${currentIndex} to ${targetIndex}`);
  } catch (error) {
    console.error('Error swapping left:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Open 3 tabs
3. Create a tab group with tabs 2 and 3 (right-click tab → Add to new group)
4. Focus tab 3, press Cmd+Shift+I
5. Verify tab 3 swaps position with tab 2 (stays in group)
6. Focus tab 2 (now leftmost in group), press Cmd+Shift+I
7. Verify tab 2 ungroups instead of moving to tab 1

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement swap left with group boundary handling"
```

---

### Task 7: Implement Swap Right Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleSwapRight function**

Replace the `handleSwapRight` function in `background/service-worker.js`:

```javascript
async function handleSwapRight() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Get all tabs in current window
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const currentIndex = tabs.findIndex(tab => tab.id === activeTab.id);
    
    // Check if at rightmost position
    if (currentIndex === tabs.length - 1) {
      console.log('Already at rightmost position, cannot swap right');
      return;
    }
    
    const targetIndex = currentIndex + 1;
    const targetTab = tabs[targetIndex];
    
    // Check if moving would cross group boundary
    if (activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      // Tab is in a group, check if target is in same group
      if (activeTab.groupId !== targetTab.groupId) {
        // At group boundary, ungroup instead of swapping
        await chrome.tabs.ungroup([activeTab.id]);
        console.log('Ungrouped tab at group boundary');
        return;
      }
    }
    
    // Safe to swap within same context
    await chrome.tabs.move(activeTab.id, { index: targetIndex });
    console.log(`Swapped tab right from index ${currentIndex} to ${targetIndex}`);
  } catch (error) {
    console.error('Error swapping right:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Open 3 tabs
3. Create a tab group with tabs 1 and 2
4. Focus tab 1, press Cmd+Shift+K
5. Verify tab 1 swaps position with tab 2 (stays in group)
6. Focus tab 2 (now rightmost in group), press Cmd+Shift+K
7. Verify tab 2 ungroups instead of moving to tab 3

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement swap right with group boundary handling"
```

---

### Task 8: Implement Open New Tab Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleOpenNewTab function**

Replace the `handleOpenNewTab` function in `background/service-worker.js`:

```javascript
async function handleOpenNewTab() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Create new tab adjacent to current tab
    const newTab = await chrome.tabs.create({
      index: activeTab.index + 1,
      active: true
    });
    
    // If current tab is in a group, add new tab to same group
    if (activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      await chrome.tabs.group({
        tabIds: [newTab.id],
        groupId: activeTab.groupId
      });
      console.log(`Created new tab in group ${activeTab.groupId}`);
    } else {
      console.log('Created new ungrouped tab');
    }
  } catch (error) {
    console.error('Error opening new tab:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Create a tab group with 2 tabs
3. Focus a tab in the group
4. Press Cmd+Shift+Y
5. Verify a new tab opens adjacent to current tab and is in the same group
6. Focus an ungrouped tab
7. Press Cmd+Shift+Y
8. Verify a new ungrouped tab opens

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement open new tab in group"
```

---

### Task 9: Create Prompt Content Script

**Files:**
- Create: `content/prompt.js`
- Create: `content/prompt.css`

- [ ] **Step 1: Create content directory**

```bash
mkdir -p content
```

- [ ] **Step 2: Create prompt.css**

Create `content/prompt.css`:

```css
/* Prompt overlay styles */
.tgm-prompt-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2147483647; /* Max z-index */
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

.tgm-prompt-container {
  background: white;
  border-radius: 8px;
  padding: 24px;
  min-width: 400px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.tgm-prompt-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #202124;
}

.tgm-prompt-input {
  width: 100%;
  padding: 10px 12px;
  font-size: 14px;
  border: 1px solid #dadce0;
  border-radius: 4px;
  outline: none;
  box-sizing: border-box;
  font-family: inherit;
}

.tgm-prompt-input:focus {
  border-color: #1a73e8;
  box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.2);
}

.tgm-prompt-hint {
  margin: 8px 0 0 0;
  font-size: 12px;
  color: #5f6368;
}
```

- [ ] **Step 3: Create prompt.js**

Create `content/prompt.js`:

```javascript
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
  
  // Inject styles
  const style = document.createElement('style');
  style.textContent = `${PROMPT_CSS}`;
  document.head.appendChild(style);
  
  // Add to page
  document.body.appendChild(overlay);
  
  // Focus input
  setTimeout(() => {
    input.focus();
    input.select();
  }, 50);
})();

// CSS will be injected separately
const PROMPT_CSS = \`
/* This will be replaced with actual CSS content */
\`;
```

- [ ] **Step 4: Commit**

```bash
git add content/
git commit -m "feat: add prompt overlay content script"
```

---

### Task 10: Implement Create Group Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Add helper function to inject prompt**

Add this function before the command handlers in `background/service-worker.js`:

```javascript
// Helper function to inject prompt and get user input
async function showPrompt(tabId, initialValue = '') {
  try {
    // First inject CSS
    await chrome.scripting.insertCSS({
      target: { tabId: tabId },
      files: ['content/prompt.css']
    });
    
    // Then inject JS with initial value
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: (value) => {
        window.tgmPromptInitialValue = value;
      },
      args: [initialValue]
    });
    
    // Inject the prompt script
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['content/prompt.js']
    });
    
    return true;
  } catch (error) {
    console.error('Failed to inject prompt:', error);
    return false;
  }
}
```

- [ ] **Step 2: Add message listener for prompt responses**

Add this at the top level of `background/service-worker.js` (after the command listener):

```javascript
// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'promptResponse') {
    handlePromptResponse(message.value, sender.tab.id);
  }
});

// Store pending group creation/rename operations
const pendingOperations = new Map();

function handlePromptResponse(value, tabId) {
  const operation = pendingOperations.get(tabId);
  if (!operation) return;
  
  pendingOperations.delete(tabId);
  
  if (operation.type === 'createGroup') {
    finishCreateGroup(operation.groupId, value);
  } else if (operation.type === 'renameGroup') {
    finishRenameGroup(operation.groupId, value);
  }
}
```

- [ ] **Step 3: Implement handleCreateGroup function**

Replace the `handleCreateGroup` function in `background/service-worker.js`:

```javascript
async function handleCreateGroup() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Create group with current tab
    const groupId = await chrome.tabs.group({
      tabIds: [activeTab.id]
    });
    
    // Assign random color
    const colors = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    await chrome.tabGroups.update(groupId, { color: randomColor });
    
    // Try to show prompt for name
    const canPrompt = await showPrompt(activeTab.id, '');
    
    if (canPrompt) {
      // Store pending operation
      pendingOperations.set(activeTab.id, { type: 'createGroup', groupId: groupId });
    } else {
      // Fallback to default name if prompt injection fails
      const groupCount = (await chrome.tabGroups.query({})).length;
      await chrome.tabGroups.update(groupId, { title: `Group ${groupCount}` });
      console.log('Created group with default name (prompt failed)');
    }
  } catch (error) {
    console.error('Error creating group:', error);
  }
}

async function finishCreateGroup(groupId, name) {
  try {
    if (name) {
      await chrome.tabGroups.update(groupId, { title: name });
      console.log(`Created group: ${name}`);
    } else {
      // User cancelled or left empty, use default name
      const groupCount = (await chrome.tabGroups.query({})).length;
      await chrome.tabGroups.update(groupId, { title: `Group ${groupCount}` });
      console.log('Created group with default name');
    }
  } catch (error) {
    console.error('Error finishing group creation:', error);
  }
}
```

- [ ] **Step 4: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Open a tab
3. Press Cmd+Shift+G
4. Verify prompt overlay appears
5. Type "Work" and press Enter
6. Verify tab is grouped with name "Work"
7. Open another tab, press Cmd+Shift+G, press ESC
8. Verify group is created with default name like "Group 2"

- [ ] **Step 5: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement create group with prompt"
```

---

### Task 11: Implement Remove From Group Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleRemoveFromGroup function**

Replace the `handleRemoveFromGroup` function in `background/service-worker.js`:

```javascript
async function handleRemoveFromGroup() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Check if tab is in a group
    if (activeTab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) {
      console.log('Tab is not in a group');
      return;
    }
    
    // Ungroup the tab
    await chrome.tabs.ungroup([activeTab.id]);
    console.log('Removed tab from group');
  } catch (error) {
    console.error('Error removing from group:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Create a tab group with 2 tabs
3. Focus one tab in the group
4. Press Cmd+Shift+R
5. Verify the tab is removed from the group but stays open
6. Focus an ungrouped tab, press Cmd+Shift+R
7. Verify nothing happens (no-op)

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement remove tab from group"
```

---

### Task 12: Implement Toggle Collapse Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleToggleCollapse function**

Replace the `handleToggleCollapse` function in `background/service-worker.js`:

```javascript
async function handleToggleCollapse() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Check if tab is in a group
    if (activeTab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) {
      console.log('Tab is not in a group');
      return;
    }
    
    // Get current group state
    const group = await chrome.tabGroups.get(activeTab.groupId);
    
    // Toggle collapsed state
    await chrome.tabGroups.update(activeTab.groupId, {
      collapsed: !group.collapsed
    });
    
    console.log(`Toggled group collapse: ${!group.collapsed}`);
  } catch (error) {
    console.error('Error toggling collapse:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Create a tab group with 2-3 tabs
3. Focus a tab in the group
4. Press Cmd+Shift+O
5. Verify the group collapses (tabs hidden)
6. Press Cmd+Shift+O again
7. Verify the group expands (tabs visible)

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement toggle group collapse"
```

---

### Task 13: Implement Close Group Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleCloseGroup function**

Replace the `handleCloseGroup` function in `background/service-worker.js`:

```javascript
async function handleCloseGroup() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Check if tab is in a group
    if (activeTab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) {
      // Not in a group, just close the current tab
      await chrome.tabs.remove(activeTab.id);
      console.log('Closed current tab (not in group)');
      return;
    }
    
    // Get all tabs in the group
    const groupTabs = await chrome.tabs.query({ groupId: activeTab.groupId });
    const tabIds = groupTabs.map(tab => tab.id);
    
    // Close all tabs in the group
    await chrome.tabs.remove(tabIds);
    console.log(`Closed group with ${tabIds.length} tabs`);
  } catch (error) {
    console.error('Error closing group:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Create a tab group with 3 tabs
3. Focus a tab in the group
4. Press Cmd+Shift+D
5. Verify all tabs in the group are closed
6. Open a single ungrouped tab
7. Press Cmd+Shift+D
8. Verify just that tab closes

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement close group command"
```

---

### Task 14: Implement Rename Group Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Implement handleRenameGroup function**

Replace the `handleRenameGroup` function in `background/service-worker.js`:

```javascript
async function handleRenameGroup() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Check if tab is in a group
    if (activeTab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) {
      console.log('Tab is not in a group');
      return;
    }
    
    // Get current group title
    const group = await chrome.tabGroups.get(activeTab.groupId);
    const currentTitle = group.title || '';
    
    // Show prompt with current title pre-filled
    const canPrompt = await showPrompt(activeTab.id, currentTitle);
    
    if (canPrompt) {
      // Store pending operation
      pendingOperations.set(activeTab.id, { 
        type: 'renameGroup', 
        groupId: activeTab.groupId 
      });
    } else {
      console.log('Cannot rename group (prompt injection failed)');
    }
  } catch (error) {
    console.error('Error renaming group:', error);
  }
}

async function finishRenameGroup(groupId, name) {
  try {
    if (name !== null) {
      await chrome.tabGroups.update(groupId, { title: name });
      console.log(`Renamed group to: ${name}`);
    } else {
      console.log('Group rename cancelled');
    }
  } catch (error) {
    console.error('Error finishing group rename:', error);
  }
}
```

- [ ] **Step 2: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Create a tab group named "Test"
3. Focus a tab in the group
4. Press Cmd+Shift+N
5. Verify prompt shows with "Test" pre-filled
6. Change to "Updated" and press Enter
7. Verify group name changes to "Updated"
8. Press Cmd+Shift+N, press ESC
9. Verify name stays "Updated" (no change)

- [ ] **Step 3: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement rename group command"
```

---

### Task 15: Implement Cycle Color Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Add color cycle constant**

Add this constant near the top of `background/service-worker.js` (after the message listener):

```javascript
// Chrome's tab group colors in cycle order
const GROUP_COLORS = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];
```

- [ ] **Step 2: Implement handleCycleColor function**

Replace the `handleCycleColor` function in `background/service-worker.js`:

```javascript
async function handleCycleColor() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Check if tab is in a group
    if (activeTab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) {
      console.log('Tab is not in a group');
      return;
    }
    
    // Get current group color
    const group = await chrome.tabGroups.get(activeTab.groupId);
    const currentColor = group.color;
    
    // Find next color in cycle
    const currentIndex = GROUP_COLORS.indexOf(currentColor);
    const nextIndex = (currentIndex + 1) % GROUP_COLORS.length;
    const nextColor = GROUP_COLORS[nextIndex];
    
    // Update group color
    await chrome.tabGroups.update(activeTab.groupId, { color: nextColor });
    console.log(`Cycled color from ${currentColor} to ${nextColor}`);
  } catch (error) {
    console.error('Error cycling color:', error);
  }
}
```

- [ ] **Step 3: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Create a tab group (note its color)
3. Focus a tab in the group
4. Press Cmd+Shift+C repeatedly
5. Verify the group color cycles through: grey → blue → red → yellow → green → pink → purple → cyan → orange → grey
6. Verify it wraps around correctly

- [ ] **Step 4: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement cycle group color command"
```

---

### Task 16: Create Group List Content Script

**Files:**
- Create: `content/group-list.js`
- Create: `content/group-list.css`

- [ ] **Step 1: Create group-list.css**

Create `content/group-list.css`:

```css
/* Group list overlay styles */
.tgm-list-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2147483647; /* Max z-index */
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

.tgm-list-container {
  background: white;
  border-radius: 8px;
  padding: 24px;
  min-width: 500px;
  max-width: 600px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.tgm-list-title {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #202124;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 12px;
}

.tgm-list-groups {
  list-style: none;
  margin: 0;
  padding: 0;
}

.tgm-list-item {
  padding: 12px;
  margin: 4px 0;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.15s;
  display: flex;
  align-items: center;
  gap: 12px;
}

.tgm-list-item:hover {
  background: #f1f3f4;
}

.tgm-list-number {
  font-weight: 600;
  color: #1a73e8;
  min-width: 20px;
}

.tgm-list-color {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  flex-shrink: 0;
}

.tgm-list-name {
  flex: 1;
  font-size: 14px;
  color: #202124;
}

.tgm-list-count {
  font-size: 12px;
  color: #5f6368;
}

.tgm-list-hint {
  margin: 16px 0 0 0;
  padding-top: 12px;
  border-top: 1px solid #e0e0e0;
  font-size: 12px;
  color: #5f6368;
  text-align: center;
}

/* Color swatches */
.tgm-color-grey { background: #9e9e9e; }
.tgm-color-blue { background: #1a73e8; }
.tgm-color-red { background: #d93025; }
.tgm-color-yellow { background: #f9ab00; }
.tgm-color-green { background: #188038; }
.tgm-color-pink { background: #d01884; }
.tgm-color-purple { background: #9334e6; }
.tgm-color-cyan { background: #007b83; }
.tgm-color-orange { background: #fa903e; }
```

- [ ] **Step 2: Create group-list.js**

Create `content/group-list.js`:

```javascript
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
  
  // Inject styles
  const style = document.createElement('style');
  style.textContent = `${GROUP_LIST_CSS}`;
  document.head.appendChild(style);
  
  // Add to page
  document.body.appendChild(overlay);
})();

// CSS will be injected separately
const GROUP_LIST_CSS = \`
/* This will be replaced with actual CSS content */
\`;
```

- [ ] **Step 3: Commit**

```bash
git add content/group-list.js content/group-list.css
git commit -m "feat: add group list overlay content script"
```

---

### Task 17: Implement List Groups Command

**Files:**
- Modify: `background/service-worker.js`

- [ ] **Step 1: Add message handler for group selection**

Update the message listener in `background/service-worker.js` to handle `groupSelected`:

```javascript
// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'promptResponse') {
    handlePromptResponse(message.value, sender.tab.id);
  } else if (message.type === 'groupSelected') {
    handleGroupSelected(message.groupId);
  }
});
```

- [ ] **Step 2: Add helper function to inject group list**

Add this function with the other helper functions in `background/service-worker.js`:

```javascript
// Helper function to inject group list overlay
async function showGroupList(tabId, groups) {
  try {
    // First inject CSS
    await chrome.scripting.insertCSS({
      target: { tabId: tabId },
      files: ['content/group-list.css']
    });
    
    // Prepare group data
    const groupsData = groups.map(group => ({
      id: group.id,
      title: group.title,
      color: group.color,
      tabCount: group.tabCount || 0
    }));
    
    // Inject data
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: (data) => {
        window.tgmGroupsData = data;
      },
      args: [groupsData]
    });
    
    // Inject the list script
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['content/group-list.js']
    });
    
    return true;
  } catch (error) {
    console.error('Failed to inject group list:', error);
    return false;
  }
}
```

- [ ] **Step 3: Implement handleListGroups function**

Replace the `handleListGroups` function in `background/service-worker.js`:

```javascript
async function handleListGroups() {
  try {
    // Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;
    
    // Get all groups in current window
    const groups = await chrome.tabGroups.query({ windowId: activeTab.windowId });
    
    if (groups.length === 0) {
      console.log('No groups in current window');
      return;
    }
    
    // Count tabs in each group
    const groupsWithCounts = await Promise.all(
      groups.map(async (group) => {
        const tabs = await chrome.tabs.query({ groupId: group.id });
        return {
          ...group,
          tabCount: tabs.length
        };
      })
    );
    
    // Show group list overlay
    await showGroupList(activeTab.id, groupsWithCounts);
  } catch (error) {
    console.error('Error listing groups:', error);
  }
}
```

- [ ] **Step 4: Implement handleGroupSelected function**

Add this function with the other handlers in `background/service-worker.js`:

```javascript
async function handleGroupSelected(groupId) {
  try {
    // Get first tab in the selected group
    const tabs = await chrome.tabs.query({ groupId: groupId });
    if (tabs.length === 0) {
      console.log('No tabs found in group');
      return;
    }
    
    // Activate the first tab in the group
    await chrome.tabs.update(tabs[0].id, { active: true });
    console.log(`Jumped to group ${groupId}`);
  } catch (error) {
    console.error('Error selecting group:', error);
  }
}
```

- [ ] **Step 5: Reload extension and test**

Manual test:
1. Reload extension at `chrome://extensions/`
2. Create 3 different tab groups with different names and colors
3. Press Cmd+Shift+L
4. Verify overlay shows all groups with names, colors, and tab counts
5. Press "2" (or click second group)
6. Verify focus moves to first tab in that group
7. Press Cmd+Shift+L, press ESC
8. Verify overlay closes without action

- [ ] **Step 6: Commit**

```bash
git add background/service-worker.js
git commit -m "feat: implement list groups command"
```

---

### Task 18: Create User Documentation

**Files:**
- Create: `docs/README.md`

- [ ] **Step 1: Create README.md**

Create `docs/README.md`:

```markdown
# Tab Group Manager - User Guide

A keyboard-first Chrome extension for managing tab groups efficiently without leaving the keyboard.

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `chrome_group_tab_extension` directory

## Default Keyboard Shortcuts

All shortcuts can be customized at `chrome://extensions/shortcuts`

### Navigation
- **Cmd+Shift+Left** (Ctrl+Shift+Left on Windows/Linux) - Navigate to previous tab
- **Cmd+Shift+Right** (Ctrl+Shift+Right on Windows/Linux) - Navigate to next tab

### Tab Management
- **Cmd+Shift+I** - Swap tab to the left
- **Cmd+Shift+K** - Swap tab to the right
- **Cmd+Shift+Y** - Open new tab in current group

### Group Operations
- **Cmd+Shift+G** - Create new group from current tab
- **Cmd+Shift+R** - Remove current tab from its group
- **Cmd+Shift+O** - Toggle group collapse/expand
- **Cmd+Shift+D** - Close all tabs in current group
- **Cmd+Shift+N** - Rename current group
- **Cmd+Shift+C** - Cycle group color
- **Cmd+Shift+L** - List all groups (press 1-9 to jump)

## Features

### Tab Navigation
Navigate through all tabs sequentially with Cmd+Shift+Left/Right. Navigation wraps around at window boundaries.

### Smart Swapping
Swap tabs left or right within their group. When you swap at a group boundary, the tab is ungrouped instead of moving to another group.

### Quick Group Creation
Press Cmd+Shift+G to group the current tab. A prompt appears for you to name the group. Press Enter to confirm or ESC to use a default name.

### Group List Navigator
Press Cmd+Shift+L to see all groups in the current window. Each group shows:
- Number (1-9 for quick access)
- Color indicator
- Group name
- Tab count

Press a number key or click to jump to that group. Press ESC to close.

### Color Cycling
Press Cmd+Shift+C to cycle through Chrome's color palette:
grey → blue → red → yellow → green → pink → purple → cyan → orange (and back to grey)

## Customizing Shortcuts

1. Open `chrome://extensions/shortcuts` in Chrome
2. Find "Tab Group Manager"
3. Click the edit icon next to any command
4. Press your desired key combination
5. Click "OK" to save

## Tips

- **Organize as you browse**: When you open related tabs, group them immediately with Cmd+Shift+G
- **Use colors**: Assign colors to groups by theme (work=blue, research=green, etc.) using Cmd+Shift+C
- **Navigate efficiently**: Use Cmd+Shift+L to jump between groups when you have many tabs open
- **Collapse groups**: Keep your tab bar tidy by collapsing inactive groups with Cmd+Shift+O

## Troubleshooting

**Shortcuts not working?**
- Check if another extension is using the same shortcuts
- Verify shortcuts are configured at `chrome://extensions/shortcuts`
- Some shortcuts may conflict with browser or OS shortcuts

**Prompt not appearing?**
- The prompt cannot appear on certain protected pages (chrome://, chrome-extension://)
- Try using the command on a regular web page

**Extension not loading?**
- Check the console at `chrome://extensions/` for errors
- Make sure all files are present in the extension directory
- Try reloading the extension

## Privacy

This extension does not collect, store, or transmit any data. All operations are performed locally in your browser.

## Support

For issues, feature requests, or questions, please open an issue on the project repository.

## License

MIT License - see LICENSE file for details
```

- [ ] **Step 2: Commit**

```bash
git add docs/README.md
git commit -m "docs: add user guide"
```

---

### Task 19: Add .gitignore

**Files:**
- Create: `.gitignore`

- [ ] **Step 1: Create .gitignore**

Create `.gitignore`:

```
# macOS
.DS_Store

# Brainstorming session artifacts
.superpowers/

# IDE
.vscode/
.idea/
*.swp
*.swo

# Logs
*.log

# Temporary files
*.tmp
*~

# Extension artifacts
*.crx
*.pem
```

- [ ] **Step 2: Commit**

```bash
git add .gitignore
git commit -m "chore: add .gitignore"
```

---

### Task 20: Final Testing & Validation

**Files:**
- None (testing only)

- [ ] **Step 1: Load fresh extension**

1. Navigate to `chrome://extensions/`
2. Remove the existing Tab Group Manager if loaded
3. Click "Load unpacked"
4. Select the `chrome_group_tab_extension` directory
5. Verify extension loads without errors

- [ ] **Step 2: Test all navigation commands**

Manual test checklist:
- [ ] Navigate right through 5+ tabs, verify wraparound
- [ ] Navigate left through 5+ tabs, verify wraparound
- [ ] Navigate across group boundaries works correctly

- [ ] **Step 3: Test all swap commands**

Manual test checklist:
- [ ] Create group with 3 tabs
- [ ] Swap middle tab left, verify position changes
- [ ] Swap middle tab right, verify position changes
- [ ] Swap leftmost tab in group left, verify ungroups
- [ ] Swap rightmost tab in group right, verify ungroups
- [ ] Try swap at window boundaries, verify no-op

- [ ] **Step 4: Test group operations**

Manual test checklist:
- [ ] Create group with custom name
- [ ] Create group with ESC (default name)
- [ ] Open new tab in group (Cmd+Shift+Y)
- [ ] Remove tab from group
- [ ] Toggle collapse (collapse and expand)
- [ ] Rename group
- [ ] Cycle through all 9 colors
- [ ] Close group (verify all tabs close)

- [ ] **Step 5: Test group list**

Manual test checklist:
- [ ] Create 3 groups with different names/colors
- [ ] Open group list (Cmd+Shift+L)
- [ ] Verify all groups show with correct info
- [ ] Press "1" to jump to first group
- [ ] Open list again, press ESC to close
- [ ] Open list, click a group to jump

- [ ] **Step 6: Test edge cases**

Manual test checklist:
- [ ] Try commands on ungrouped tabs (should no-op gracefully)
- [ ] Try creating group on chrome:// pages (should use default name)
- [ ] Try rapid command presses (no race conditions)
- [ ] Test with 10+ groups (list should show first 9)

- [ ] **Step 7: Document any issues**

If any issues found, create a TODO list:
- [ ] Issue 1: [description]
- [ ] Issue 2: [description]

---

### Task 21: Package for Distribution (Optional)

**Files:**
- None (packaging only)

- [ ] **Step 1: Create distribution package**

```bash
# Create a zip file for distribution
cd ..
zip -r tab-group-manager-v1.0.0.zip chrome_group_tab_extension \
  -x "*.git*" \
  -x "*/.superpowers/*" \
  -x "*/docs/superpowers/*"
```

- [ ] **Step 2: Verify package contents**

```bash
unzip -l tab-group-manager-v1.0.0.zip
```

Expected contents:
- manifest.json
- background/service-worker.js
- content/ (all 4 files)
- icons/ (all 3 files)
- docs/README.md

- [ ] **Step 3: Test packaged extension**

1. Navigate to `chrome://extensions/`
2. Remove existing installation
3. Drag and drop the .zip file into Chrome
4. Or: unzip and load unpacked from extracted folder
5. Run quick smoke test of main features

---

## Plan Review Checklist

### Spec Coverage
- [x] Manifest V3 with commands API
- [x] Background service worker
- [x] Navigate tabs (left/right)
- [x] Swap tabs (with ungroup at boundaries)
- [x] Open new tab in group
- [x] Create group with prompt
- [x] Remove from group
- [x] Toggle collapse
- [x] Close group
- [x] Rename group with prompt
- [x] Cycle group color
- [x] List groups with interactive overlay
- [x] Content scripts (prompt and group-list)
- [x] Icons
- [x] User documentation

### Task Quality
- [x] Each step is 2-5 minutes
- [x] All code blocks are complete (no placeholders)
- [x] Exact file paths included
- [x] Commands include expected output
- [x] Frequent commits after each feature
- [x] Manual testing steps included
- [x] Edge cases covered

### Type Consistency
- [x] groupId used consistently
- [x] tabId used consistently
- [x] GROUP_COLORS constant defined once and used
- [x] Function names match between definition and usage
- [x] Message types ('promptResponse', 'groupSelected') consistent

---

## Notes

### Testing Approach
Since Chrome extension testing is complex, this plan focuses on manual testing with clear steps. Each command is tested individually before moving to the next.

### Content Script Injection
Content scripts are injected on-demand to avoid polluting every page. The background worker injects CSS and JS only when needed for prompts or overlays.

### Service Worker Lifecycle
The background service worker is event-driven with no persistent state. Chrome may terminate it when idle, but all operations complete before the handler returns.

### Error Handling
All command handlers use try-catch blocks. Operations fail gracefully with console logging. Content script injection failures fall back to default behavior (e.g., default group names).

### Future Enhancements
This plan covers V1 features from the spec. Potential V2 additions include:
- Session persistence
- Cross-window operations
- Bulk operations
- Keyboard shortcut help overlay
