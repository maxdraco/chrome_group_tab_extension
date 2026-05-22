# Chrome Tab Group Manager - Design Specification

**Date:** 2026-05-21  
**Status:** Approved

## Overview

A keyboard-first Chrome extension for managing tab groups without leaving the keyboard. Users can create, organize, navigate, and manipulate tab groups using customizable keyboard shortcuts. The extension leverages Chrome's native shortcut manager for configuration.

## Goals

- **Keyboard-only workflow**: All operations accessible via keyboard shortcuts
- **Minimal UI**: No persistent UI elements; overlays only when necessary
- **Customizable**: Users can rebind all shortcuts via chrome://extensions/shortcuts
- **Native integration**: Uses Chrome's built-in tab groups API and shortcut system

## Architecture

### Technology Stack

- **Manifest Version**: 3
- **Primary Component**: Background Service Worker
- **UI Layer**: Content Script (injected on-demand for prompts and overlays)
- **Chrome APIs**:
  - `chrome.commands` - keyboard shortcut registration and handling
  - `chrome.tabs` - tab manipulation
  - `chrome.tabGroups` - group creation and management
  - `chrome.scripting` - content script injection for UI overlays

### Component Architecture

```
┌─────────────────────────────────────────┐
│          Manifest V3                    │
│  (declares commands, permissions)       │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│     Background Service Worker           │
│  - Listens for command events           │
│  - Executes tab/group operations        │
│  - Injects content scripts when needed  │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│        Content Script (on-demand)       │
│  - Renders prompt overlays              │
│  - Shows group list navigator           │
│  - Handles user input                   │
│  - Communicates back to background      │
└─────────────────────────────────────────┘
```

### Why This Architecture?

**Background Service Worker:**
- Event-driven, minimal resource usage
- Direct access to Chrome APIs
- No persistent UI overhead
- Chrome manages lifecycle automatically

**On-demand Content Scripts:**
- Injected only when prompts/overlays needed
- Full DOM/styling control
- Doesn't pollute pages unnecessarily
- Easy to style and maintain

**No Popup/Options Page:**
- Keyboard-first means no clicking through UI
- Chrome's native shortcut manager handles customization
- Cleaner, simpler codebase

## Feature Specifications

### 1. Navigation & Tab Management

#### Navigate Tabs (⌘⇧← / ⌘⇧→)
**Behavior:** Move focus to the next/previous tab in the tab bar, moving sequentially across all tabs regardless of groups. Wraps around at window boundaries.

**Example:**
```
Window: [Group A: Tab1, Tab2] [Ungrouped: Tab3] [Group B: Tab4, Tab5]
Current: Tab3
Press ⌘⇧→: Focus moves to Tab4
Press ⌘⇧→: Focus moves to Tab5
Press ⌘⇧→: Focus wraps to Tab1
```

**Implementation:**
- Query all tabs in current window
- Find current tab index
- Calculate next/previous index with wraparound
- Use `chrome.tabs.update()` to activate target tab

---

#### Swap Tabs (⌘⇧I / ⌘⇧K)
**Behavior:** Physically reorder the current tab left (⌘⇧I) or right (⌘⇧K) within its group. If the tab is at a group boundary and would move outside the group, ungroup it instead.

**Example:**
```
Group: [Tab1, Tab2(current), Tab3]
Press ⌘⇧K: [Tab1, Tab3, Tab2]

Group: [Tab1, Tab2, Tab3(current)] [Tab4 ungrouped]
Press ⌘⇧K: [Tab1, Tab2] [Tab3 ungrouped] [Tab4]
(Tab3 is ungrouped rather than moving to next group)
```

**Implementation:**
- Get current tab and its group ID
- Calculate target index (current ± 1)
- Check if target index is within same group
- If within group: use `chrome.tabs.move()`
- If at boundary: use `chrome.tabs.ungroup()`

---

#### Open New Tab in Group (⌘⇧Y)
**Behavior:** Creates a new tab immediately to the right of the current tab. If the current tab is in a group, the new tab inherits that group membership.

**Implementation:**
- Get current tab index and group ID
- Use `chrome.tabs.create()` with `index: currentIndex + 1`
- If current tab has a group, add new tab to same group via `chrome.tabs.group()`

---

### 2. Group Operations

#### Create New Group (⌘⇧G)
**Behavior:** Creates a new group containing the current tab. Injects a styled prompt overlay asking for a group name. User can:
- Type a name and press Enter
- Press ESC or leave empty for auto-generated name (e.g., "Group 1")

**Prompt UI:**
- Minimal centered overlay with input field
- Dark semi-transparent backdrop
- ESC to cancel/use default
- Enter to confirm

**Implementation:**
1. Use `chrome.tabs.group()` to create group with current tab
2. Inject content script with prompt overlay
3. Content script captures input and sends back to background
4. Background updates group title via `chrome.tabGroups.update()`
5. Assign random color from Chrome's palette

---

#### Remove Tab from Group (⌘⇧R)
**Behavior:** Removes the current tab from its group. The tab remains open, just ungrouped. If the tab is not in a group, this operation is a no-op.

**Implementation:**
- Check if current tab has a group ID
- If yes: `chrome.tabs.ungroup([tabId])`

---

#### Toggle Group Collapse (⌘⇧O)
**Behavior:** Toggles the collapsed state of the current tab's group. If the tab is not in a group, this is a no-op.

**Implementation:**
- Get current tab's group ID
- Query `chrome.tabGroups.get()` for collapsed state
- Use `chrome.tabGroups.update()` to toggle `collapsed` property

---

#### Close Group (⌘⇧D)
**Behavior:** Closes all tabs in the current tab's group, removing the group entirely. This is a destructive operation. If the tab is not in a group, closes only the current tab.

**Implementation:**
- Get current tab's group ID
- Query all tabs with `chrome.tabs.query({ groupId: groupId })`
- Use `chrome.tabs.remove()` to close all tabs in the group

---

#### Rename Group (⌘⇧N)
**Behavior:** Shows a prompt overlay with the current group name pre-filled. User can edit and press Enter to save, or ESC to cancel. If the tab is not in a group, this is a no-op.

**Implementation:**
- Get current tab's group ID
- Query current group title via `chrome.tabGroups.get()`
- Inject content script with pre-filled input
- Update group title on confirmation

---

#### Cycle Group Color (⌘⇧C)
**Behavior:** Changes the current tab's group to the next color in Chrome's color palette. Cycles through all available colors and wraps around. If the tab is not in a group, this is a no-op.

**Chrome's Color Palette (in cycle order):**
1. grey
2. blue
3. red
4. yellow
5. green
6. pink
7. purple
8. cyan
9. orange

**Implementation:**
- Define color cycle array
- Get current group's color
- Find index in array and increment (with wraparound)
- Use `chrome.tabGroups.update()` to set new color

---

#### List All Groups (⌘⇧L)
**Behavior:** Shows an interactive overlay listing all tab groups in the current window. Each group is numbered 1-9. User can:
- Press 1-9 to jump to that group (focuses first tab in the group)
- Press ESC to close the overlay
- Use arrow keys to navigate (optional enhancement)

**Overlay UI:**
```
╔═══════════════════════════════════════╗
║        Tab Groups                     ║
╠═══════════════════════════════════════╣
║  1. Work (3 tabs) 🔵                  ║
║  2. Research (7 tabs) 🟢              ║
║  3. Personal (2 tabs) 🟡              ║
║                                       ║
║  Press 1-9 to jump • ESC to close    ║
╚═══════════════════════════════════════╝
```

**Implementation:**
- Query all tab groups in current window via `chrome.tabGroups.query()`
- Inject content script with group list
- Content script listens for number key presses (1-9)
- On selection, send group ID back to background
- Background queries first tab in group and activates it
- ESC removes the overlay

---

## User Experience Flow Examples

### Example 1: Create a Work Group
1. User has 3 tabs open related to work
2. Focuses first work tab, presses **⌘⇧G**
3. Prompt appears: "Group name:"
4. Types "Work" and presses Enter
5. Tab is now in a group called "Work" with a random color
6. Presses **⌘⇧→** to navigate to next work tab
7. Presses **⌘⇧I** to swap it left into the Work group position
8. Repeat for third tab

### Example 2: Quick Tab Organization
1. User opens several research tabs
2. Focuses first tab, presses **⌘⇧G**, Enter (uses default name)
3. Presses **⌘⇧Y** to open new tab in same group
4. Loads research URL in new tab
5. Presses **⌘⇧C** to cycle group color until satisfied
6. Presses **⌘⇧N** to rename group to "Q2 Research"

### Example 3: Navigate Between Groups
1. User has multiple groups open
2. Presses **⌘⇧L** to see all groups
3. Group list overlay appears
4. Presses **2** to jump to second group
5. Overlay closes, focus moves to first tab in that group

---

## Data Flow

### Command Event Flow
```
User presses shortcut
    ↓
chrome://extensions/shortcuts detects key combination
    ↓
Chrome fires command event to background worker
    ↓
Background worker onCommand listener receives event
    ↓
Switch on command name
    ↓
Execute corresponding tab/group operation
    ↓
(Optional) Inject content script for prompts
    ↓
Content script renders overlay, captures input
    ↓
Content script sends message back to background
    ↓
Background completes operation with user input
```

### Prompt Flow Example (Create Group)
```
Background: Receive "createGroup" command
    ↓
Background: Create group with current tab
    ↓
Background: Inject content script (prompt.js) into active tab
    ↓
Content Script: Render styled input overlay
    ↓
User: Types name or presses ESC
    ↓
Content Script: chrome.runtime.sendMessage({ name: "Work" })
    ↓
Background: Receive message, update group title
    ↓
Content Script: Remove overlay
```

---

## File Structure

```
chrome_group_tab_extension/
├── manifest.json                 # Extension manifest with commands
├── background/
│   └── service-worker.js         # Main background logic
├── content/
│   ├── prompt.js                 # Prompt overlay logic
│   ├── prompt.css                # Prompt styling
│   ├── group-list.js             # Group list overlay logic
│   └── group-list.css            # Group list styling
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── docs/
    └── README.md                 # User-facing documentation
```

---

## Manifest Configuration

### Commands Registration

All keyboard shortcuts are registered in `manifest.json` under the `commands` key. Default shortcuts are suggestions; users customize them in chrome://extensions/shortcuts.

```json
{
  "commands": {
    "navigateLeft": {
      "suggested_key": { "default": "Ctrl+Shift+Left", "mac": "Command+Shift+Left" },
      "description": "Move focus left into tab group"
    },
    "navigateRight": {
      "suggested_key": { "default": "Ctrl+Shift+Right", "mac": "Command+Shift+Right" },
      "description": "Move focus right into tab group"
    },
    "swapLeft": {
      "suggested_key": { "default": "Ctrl+Shift+I", "mac": "Command+Shift+I" },
      "description": "Swap tab to the left"
    },
    "swapRight": {
      "suggested_key": { "default": "Ctrl+Shift+K", "mac": "Command+Shift+K" },
      "description": "Swap tab to the right"
    },
    "openNewTab": {
      "suggested_key": { "default": "Ctrl+Shift+Y", "mac": "Command+Shift+Y" },
      "description": "Open new tab in group"
    },
    "createGroup": {
      "suggested_key": { "default": "Ctrl+Shift+G", "mac": "Command+Shift+G" },
      "description": "Create new group"
    },
    "removeFromGroup": {
      "suggested_key": { "default": "Ctrl+Shift+R", "mac": "Command+Shift+R" },
      "description": "Remove tab from group"
    },
    "toggleCollapse": {
      "suggested_key": { "default": "Ctrl+Shift+O", "mac": "Command+Shift+O" },
      "description": "Toggle group collapse"
    },
    "closeGroup": {
      "suggested_key": { "default": "Ctrl+Shift+D", "mac": "Command+Shift+D" },
      "description": "Close group"
    },
    "renameGroup": {
      "suggested_key": { "default": "Ctrl+Shift+N", "mac": "Command+Shift+N" },
      "description": "Rename group"
    },
    "cycleColor": {
      "suggested_key": { "default": "Ctrl+Shift+C", "mac": "Command+Shift+C" },
      "description": "Cycle group color"
    },
    "listGroups": {
      "suggested_key": { "default": "Ctrl+Shift+L", "mac": "Command+Shift+L" },
      "description": "List all groups"
    }
  }
}
```

### Permissions

```json
{
  "permissions": [
    "tabs",
    "tabGroups",
    "scripting",
    "activeTab"
  ]
}
```

- `tabs`: Query and manipulate tabs
- `tabGroups`: Create, update, and query tab groups
- `scripting`: Inject content scripts for prompts/overlays
- `activeTab`: Access to the currently active tab for content script injection

---

## Error Handling & Edge Cases

### Service Worker Lifecycle
**Challenge:** Chrome can terminate service workers when idle.  
**Solution:** All operations are event-driven. No persistent state needed. Each command event fully executes its operation before completion.

### No Active Tab
**Case:** User triggers command when no tab is active (unlikely but possible).  
**Handling:** Query `chrome.tabs.query({ active: true })` and return early if empty.

### Tab Not in Group
**Case:** User triggers group-specific command (toggle, rename, color) on ungrouped tab.  
**Handling:** Check `tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE` before proceeding. Silently no-op or show brief notification.

### Swap at Window Boundary
**Case:** Tab is at the leftmost or rightmost position in the window.  
**Handling:** 
- If swapping left at leftmost position: no-op
- If swapping right at rightmost position: no-op
- If at group boundary: ungroup as specified

### Prompt Injection Fails
**Case:** Content script injection fails (e.g., on chrome:// pages or other protected pages).  
**Handling:** Use fallback: create group with auto-generated name. Log error silently.

### Multiple Groups in List (>9)
**Case:** User has more than 9 groups, but shortcuts only support 1-9.  
**Handling:** Show first 9 groups only. Add note: "Showing first 9 groups." Future enhancement: scrollable list.

### Group Name Collision
**Case:** User creates multiple groups with the same name.  
**Handling:** Allow it. Chrome doesn't enforce unique names. Group ID distinguishes them internally.

---

## Testing Strategy

### Manual Testing Checklist

**Navigation:**
- [ ] Navigate right through all tabs, verify wraparound
- [ ] Navigate left through all tabs, verify wraparound
- [ ] Navigate across different groups

**Swap:**
- [ ] Swap tab left within group
- [ ] Swap tab right within group
- [ ] Swap at group boundary ungroups the tab
- [ ] Swap at window boundary is no-op

**Group Creation:**
- [ ] Create group with custom name
- [ ] Create group with ESC (default name)
- [ ] Create group with empty input (default name)

**Group Operations:**
- [ ] Remove tab from group
- [ ] Toggle collapse/expand
- [ ] Close group (all tabs closed)
- [ ] Rename group
- [ ] Cycle through all colors (wraps around)

**Group List:**
- [ ] List shows all groups with correct names/colors/counts
- [ ] Pressing 1-9 jumps to correct group
- [ ] ESC closes overlay

**Edge Cases:**
- [ ] Commands on ungrouped tabs behave correctly
- [ ] Commands on protected pages (chrome://) fail gracefully
- [ ] Multiple rapid command presses don't cause race conditions

### Automated Testing
Chrome extensions can be tested with:
- **Unit tests:** Jest for pure functions (color cycling, index calculations)
- **Integration tests:** Puppeteer with chrome extension testing
- **Focus:** Test tab manipulation logic, group state transitions

---

## Future Enhancements

### V1 Scope (This Spec)
- Core keyboard shortcuts for tab/group management
- On-demand prompts and overlays
- Customizable via chrome://extensions/shortcuts

### Potential V2 Features
- **Session persistence:** Save/restore tab group layouts
- **Group templates:** Quickly create groups with predefined names/colors
- **Cross-window support:** Move groups between windows
- **Search/filter in group list:** For users with many groups
- **Bulk operations:** Select multiple tabs and group them together
- **Visual indicators:** Brief toast notifications for operations
- **Keyboard shortcut help overlay:** ⌘⇧? to show all shortcuts
- **Group bookmarking:** Save group as bookmark folder

---

## Success Metrics

**Qualitative:**
- Keyboard-only workflow feels natural and fast
- No need to reach for mouse during tab management
- Prompts are unobtrusive and dismissible
- Customization is discoverable (chrome://extensions/shortcuts)

**Quantitative:**
- Extension loads in <50ms (service worker startup)
- Command response time <100ms (perceivable as instant)
- Content script injection <200ms (for prompts/overlays)
- Memory footprint <5MB (service worker + content scripts)

---

## Open Questions & Decisions

### ✅ Resolved
- **Q:** Should navigation stay within groups or cross boundaries?  
  **A:** Cross boundaries (navigate all tabs sequentially)

- **Q:** Should swap move tabs across groups or ungroup at boundaries?  
  **A:** Ungroup at boundaries

- **Q:** How to handle customization?  
  **A:** Use Chrome's native chrome://extensions/shortcuts

- **Q:** Should prompts block or be dismissible?  
  **A:** Dismissible with ESC, defaults to auto-generated values

### 🔮 Future Consideration
- **Q:** Should there be a visible icon/badge showing extension is active?  
  **A:** Not in V1 (keyboard-first means no UI). Could add optional badge in V2.

- **Q:** Should operations be undoable?  
  **A:** Not in V1 (adds complexity). Chrome has native undo for tab closing (Ctrl+Shift+T).

---

## Conclusion

This design provides a complete, keyboard-first solution for managing Chrome tab groups. The architecture is simple (service worker + on-demand content scripts), leverages Chrome's native APIs extensively, and provides full customization via the built-in shortcut manager. All requirements from the brainstorming session are addressed, with clear specifications for each feature's behavior and implementation approach.
