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

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'promptResponse') {
    handlePromptResponse(message.value, sender.tab.id);
  } else if (message.type === 'groupSelected') {
    handleGroupSelected(message.groupId);
  }
});

// Store pending group creation/rename operations
const pendingOperations = new Map();

// Chrome's tab group colors in cycle order
const GROUP_COLORS = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];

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

// Placeholder functions (to be implemented)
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

    // Check for boundary condition BEFORE moving
    // We need to check what will be adjacent AFTER the swap
    // After moving left, our new left neighbor will be at targetIndex - 1
    const newLeftNeighborAfterSwap = targetIndex > 0 ? tabs[targetIndex - 1] : null;

    const inGroup = activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE;
    let willCrossBoundary = false;

    if (inGroup && newLeftNeighborAfterSwap) {
      // After swapping, will we be next to a different group?
      const newLeftInDifferentGroup = newLeftNeighborAfterSwap.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE &&
                                       activeTab.groupId !== newLeftNeighborAfterSwap.groupId;

      console.log(`SwapLeft Debug: myGroupId=${activeTab.groupId}, newLeftNeighborGroupId=${newLeftNeighborAfterSwap.groupId}, newLeftInDifferentGroup=${newLeftInDifferentGroup}`);

      if (newLeftInDifferentGroup) {
        // Check if we're at the left edge of our group
        const hasGroupMemberToLeft = tabs.slice(0, currentIndex).some(
          tab => tab.groupId === activeTab.groupId
        );

        console.log(`SwapLeft Debug: hasGroupMemberToLeft=${hasGroupMemberToLeft}`);

        if (!hasGroupMemberToLeft) {
          willCrossBoundary = true;
        }
      }
    }

    if (willCrossBoundary) {
      await chrome.tabs.ungroup([activeTab.id]);
      console.log('Ungrouped tab at boundary between adjacent groups');
      return;
    }

    // Move the tab
    await chrome.tabs.move(activeTab.id, { index: targetIndex });

    // Re-query tabs to get fresh state after move
    const updatedTabs = await chrome.tabs.query({ currentWindow: true });
    const newIndex = updatedTabs.findIndex(tab => tab.id === activeTab.id);

    // Get actual current neighbors
    const newLeftTab = newIndex > 0 ? updatedTabs[newIndex - 1] : null;
    const newRightTab = newIndex < updatedTabs.length - 1 ? updatedTabs[newIndex + 1] : null;

    // Determine target group based on neighbors
    let targetGroupId = chrome.tabGroups.TAB_GROUP_ID_NONE;

    if (newLeftTab && newLeftTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      targetGroupId = newLeftTab.groupId;
    } else if (newRightTab && newRightTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      targetGroupId = newRightTab.groupId;
    }

    console.log(`After Move: myGroupId=${activeTab.groupId}, targetGroupId=${targetGroupId}, newLeftGroupId=${newLeftTab?.groupId}, newRightGroupId=${newRightTab?.groupId}`);

    // Update group membership if needed
    if (targetGroupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      // Should be in a group
      if (activeTab.groupId !== targetGroupId) {
        // Need to change group (or join from ungrouped)
        if (activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
          await chrome.tabs.ungroup([activeTab.id]);
        }
        await chrome.tabs.group({
          tabIds: [activeTab.id],
          groupId: targetGroupId
        });
        console.log(`Moved tab into group ${targetGroupId}`);
      } else {
        console.log('Swapped within same group');
      }
    } else {
      // Should be ungrouped
      if (activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
        await chrome.tabs.ungroup([activeTab.id]);
        console.log('Ungrouped tab when moving out of group');
      } else {
        console.log('Swapped ungrouped tabs');
      }
    }
  } catch (error) {
    console.error('Error swapping left:', error);
  }
}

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

    // Check for boundary condition BEFORE moving
    // We need to check what will be adjacent AFTER the swap
    // After moving right, our new right neighbor will be at targetIndex + 1
    const newRightNeighborAfterSwap = targetIndex < tabs.length - 1 ? tabs[targetIndex + 1] : null;

    const inGroup = activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE;
    let willCrossBoundary = false;

    if (inGroup && newRightNeighborAfterSwap) {
      // After swapping, will we be next to a different group?
      const newRightInDifferentGroup = newRightNeighborAfterSwap.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE &&
                                        activeTab.groupId !== newRightNeighborAfterSwap.groupId;

      if (newRightInDifferentGroup) {
        // Check if we're at the right edge of our group
        const hasGroupMemberToRight = tabs.slice(currentIndex + 1).some(
          tab => tab.groupId === activeTab.groupId
        );

        if (!hasGroupMemberToRight) {
          willCrossBoundary = true;
        }
      }
    }

    if (willCrossBoundary) {
      await chrome.tabs.ungroup([activeTab.id]);
      console.log('Ungrouped tab at boundary between adjacent groups');
      return;
    }

    // Move the tab
    await chrome.tabs.move(activeTab.id, { index: targetIndex });

    // Re-query tabs to get fresh state after move
    const updatedTabs = await chrome.tabs.query({ currentWindow: true });
    const newIndex = updatedTabs.findIndex(tab => tab.id === activeTab.id);

    // Get actual current neighbors
    const newLeftTab = newIndex > 0 ? updatedTabs[newIndex - 1] : null;
    const newRightTab = newIndex < updatedTabs.length - 1 ? updatedTabs[newIndex + 1] : null;

    // Determine target group based on neighbors
    let targetGroupId = chrome.tabGroups.TAB_GROUP_ID_NONE;

    if (newLeftTab && newLeftTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      targetGroupId = newLeftTab.groupId;
    } else if (newRightTab && newRightTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      targetGroupId = newRightTab.groupId;
    }

    console.log(`After Move: myGroupId=${activeTab.groupId}, targetGroupId=${targetGroupId}, newLeftGroupId=${newLeftTab?.groupId}, newRightGroupId=${newRightTab?.groupId}`);

    // Update group membership if needed
    if (targetGroupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      // Should be in a group
      if (activeTab.groupId !== targetGroupId) {
        // Need to change group (or join from ungrouped)
        if (activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
          await chrome.tabs.ungroup([activeTab.id]);
        }
        await chrome.tabs.group({
          tabIds: [activeTab.id],
          groupId: targetGroupId
        });
        console.log(`Moved tab into group ${targetGroupId}`);
      } else {
        console.log('Swapped within same group');
      }
    } else {
      // Should be ungrouped
      if (activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
        await chrome.tabs.ungroup([activeTab.id]);
        console.log('Ungrouped tab when moving out of group');
      } else {
        console.log('Swapped ungrouped tabs');
      }
    }
  } catch (error) {
    console.error('Error swapping right:', error);
  }
}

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

// For now, we'll use the light mode icons by default
// Chrome doesn't provide a reliable way to detect system theme in Manifest V3 service workers
// Users can manually set their preferred icon if needed, or we can add a popup UI later

console.log('Tab Group Manager service worker loaded');
