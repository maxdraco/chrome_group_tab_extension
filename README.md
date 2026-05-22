# Tab Group Manager

A keyboard-first Chrome extension for managing tab groups efficiently without leaving the keyboard.

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `chrome_group_tab_extension` directory

## Default Keyboard Shortcuts

All shortcuts can be customized at `chrome://extensions/shortcuts`

### Navigation
- **Cmd+Shift+Left** / **Ctrl+Shift+Left** - Navigate to previous tab
- **Cmd+Shift+Right** / **Ctrl+Shift+Right** - Navigate to next tab

### Tab Management
- **Cmd+Shift+I** / **Ctrl+Shift+I** - Swap tab to the left
- **Cmd+Shift+K** / **Ctrl+Shift+K** - Swap tab to the right
- **Cmd+Shift+Y** / **Ctrl+Shift+Y** - Open new tab in current group

### Group Operations
- **Cmd+Shift+G** / **Ctrl+Shift+G** - Create new group from current tab
- **Cmd+Shift+R** / **Ctrl+Shift+R** - Remove current tab from its group
- **Cmd+Shift+O** / **Ctrl+Shift+O** - Toggle group collapse/expand
- **Cmd+Shift+D** / **Ctrl+Shift+D** - Close all tabs in current group
- **Cmd+Shift+N** / **Ctrl+Shift+N** - Rename current group
- **Cmd+Shift+C** / **Ctrl+Shift+C** - Cycle group color
- **Cmd+Shift+L** / **Ctrl+Shift+L** - List all groups (press 1-9 to jump)

## Features

### Tab Navigation
Navigate through all tabs sequentially with keyboard shortcuts. Navigation wraps around at window boundaries.

### Smart Swapping
Swap tabs left or right within their group. When you swap at a group boundary, the tab is ungrouped instead of moving to another group.

### Quick Group Creation
Create a new group from the current tab. A prompt appears for you to name the group - press Enter to confirm or ESC to use a default name.

### Group List Navigator
Press Cmd+Shift+L to see all groups in the current window with:
- Number (1-9 for quick access)
- Color indicator
- Group name
- Tab count

Press a number key or click to jump to that group. Press ESC to close.

### Color Cycling
Cycle through Chrome's color palette: grey → blue → red → yellow → green → pink → purple → cyan → orange

## Customizing Shortcuts

1. Open `chrome://extensions/shortcuts` in Chrome
2. Find "Tab Group Manager"
3. Click the edit icon next to any command
4. Press your desired key combination
5. Click "OK" to save

## Tips

- **Organize as you browse**: Group related tabs immediately with Cmd+Shift+G
- **Use colors**: Assign colors to groups by theme using Cmd+Shift+C
- **Navigate efficiently**: Use Cmd+Shift+L to jump between groups
- **Collapse groups**: Keep your tab bar tidy by collapsing inactive groups

## Privacy

This extension does not collect, store, or transmit any data. All operations are performed locally in your browser.

## License

MIT License
