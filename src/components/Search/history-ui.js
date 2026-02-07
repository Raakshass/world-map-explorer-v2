/* 
 * Copyright (c) 2023-25 Zendalona
 * This software is licensed under the GPL-3.0 License.
 * See the LICENSE file in the root directory for more information.
 */

/**
 * Search History UI Component
 * Displays search history dropdown and handles user interactions
 * Issue #45: LocalStorage Search History
 */

import { getSearchHistory, removeFromSearchHistory, clearSearchHistory, isHistoryAvailable } from '../../services/search-history.js';
import { showPlaceDetails } from '../../services/fetch-place.js';
import { removeResults } from '../../services/do-search.js';
import { keyboardselect } from '../../utils/keydown-helpers.js';
import { successSound } from '../../utils/sounds.js';
import { notifySreenReader } from '../../utils/accessibility.js';

let historyContainer = null;

/**
 * Show search history dropdown
 * @param {HTMLElement} inputField - The search input field
 */
export function showSearchHistory(inputField) {
    if (!isHistoryAvailable()) return;

    const history = getSearchHistory();
    if (history.length === 0) return;

    // Remove existing results/history
    removeResults();
    removeHistoryDropdown();

    // Create history container
    historyContainer = document.createElement('ul');
    historyContainer.id = 'search-history';
    historyContainer.className = 'search-history-dropdown';
    historyContainer.tabIndex = 7;
    historyContainer.setAttribute('role', 'listbox');
    historyContainer.setAttribute('aria-label', 'Recent searches. Press Delete to remove an item.');

    // Add header
    const headerItem = document.createElement('li');
    headerItem.className = 'history-header';
    headerItem.innerHTML = `
    <span>Recent Searches</span>
    <button class="clear-history-btn" aria-label="Clear all search history" tabindex="1">Clear All</button>
  `;
    headerItem.querySelector('.clear-history-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        clearSearchHistory();
        removeHistoryDropdown();
        notifySreenReader('Search history cleared');
        inputField.focus();
    });
    historyContainer.appendChild(headerItem);

    // Add history items
    history.forEach((item) => {
        const listItem = createHistoryListItem(item, inputField);
        historyContainer.appendChild(listItem);
    });

    // Insert after input
    inputField.parentElement.parentNode.insertBefore(
        historyContainer,
        inputField.parentNode.nextSibling
    );

    // Add keyboard navigation
    historyContainer.parentElement.addEventListener('keydown', handleHistoryKeydown);
    historyContainer.parentElement.addEventListener('keydown', keyboardselect);

    successSound.play();
    notifySreenReader(`${history.length} recent searches. Use arrow keys to navigate.`);
}

/**
 * Create a history list item
 * @param {Object} item - History item object
 * @param {HTMLElement} inputField - The search input field
 * @returns {HTMLElement} The list item element
 */
function createHistoryListItem(item, inputField) {
    const listItem = document.createElement('li');
    listItem.className = 'history-item';
    listItem.tabIndex = 1;
    listItem.setAttribute('role', 'option');
    listItem.setAttribute('data-place-id', item.place_id);
    listItem.setAttribute('aria-label', `${item.name}. ${item.type}. Press Delete to remove.`);

    const timeAgo = getTimeAgo(item.timestamp);

    listItem.innerHTML = `
    <div class="history-item-content">
      <i class="fas fa-history" aria-hidden="true"></i>
      <div class="history-item-text">
        <span class="history-item-name">${item.name}</span>
        <span class="history-item-type">${item.type} • ${timeAgo}</span>
      </div>
    </div>
    <button class="remove-history-btn" aria-label="Remove ${item.name} from history" tabindex="-1">
      <i class="fas fa-times" aria-hidden="true"></i>
    </button>
  `;

    // Click to select
    listItem.addEventListener('click', (e) => {
        if (e.target.closest('.remove-history-btn')) return;
        selectHistoryItem(item, inputField);
    });

    // Remove button
    listItem.querySelector('.remove-history-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        removeFromSearchHistory(item.place_id);
        listItem.remove();
        notifySreenReader(`${item.name} removed from history`);

        // If no items left, remove dropdown
        if (historyContainer && historyContainer.querySelectorAll('.history-item').length === 0) {
            removeHistoryDropdown();
            inputField.focus();
        }
    });

    return listItem;
}

/**
 * Select a history item and show its details
 * @param {Object} item - History item object
 * @param {HTMLElement} inputField - The search input field
 */
function selectHistoryItem(item, inputField) {
    removeHistoryDropdown();
    inputField.value = item.name;
    showPlaceDetails(item);
}

/**
 * Handle keyboard shortcuts for history dropdown
 * @param {KeyboardEvent} event - Keyboard event
 */
function handleHistoryKeydown(event) {
    if (event.key === 'Delete' || event.key === 'Backspace') {
        const focused = document.activeElement;
        if (focused && focused.classList.contains('history-item')) {
            const placeId = parseInt(focused.getAttribute('data-place-id'));
            removeFromSearchHistory(placeId);

            const nextItem = focused.nextElementSibling || focused.previousElementSibling;
            focused.remove();
            notifySreenReader('Item removed');

            if (nextItem && nextItem.classList.contains('history-item')) {
                nextItem.focus();
            } else if (historyContainer && historyContainer.querySelectorAll('.history-item').length === 0) {
                removeHistoryDropdown();
            }
        }
    }

    if (event.key === 'Escape') {
        removeHistoryDropdown();
    }
}

/**
 * Remove the history dropdown
 */
export function removeHistoryDropdown() {
    if (historyContainer) {
        historyContainer.parentElement?.removeEventListener('keydown', handleHistoryKeydown);
        historyContainer.parentElement?.removeEventListener('keydown', keyboardselect);
        historyContainer.remove();
        historyContainer = null;
    }
}

/**
 * Get human-readable time ago string
 * @param {number} timestamp - Timestamp in milliseconds
 * @returns {string} Time ago string
 */
function getTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return new Date(timestamp).toLocaleDateString();
}
