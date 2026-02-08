/* 
 * Copyright (c) 2023-25 Zendalona
 * This software is licensed under the GPL-3.0 License.
 * See the LICENSE file in the root directory for more information.
 */

/**
 * Bookmarks UI Component
 * Displays bookmarks panel and handles user interactions
 * Issue #47: Bookmark Favorite Locations
 */

import {
    getBookmarks,
    removeBookmark,
    clearAllBookmarks,
    isBookmarksAvailable,
    addBookmark,
    isBookmarked
} from '../../services/bookmarks.js';
import { showPlaceDetails } from '../../services/fetch-place.js';
import { removeResults } from '../../services/do-search.js';
import { keyboardselect } from '../../utils/keydown-helpers.js';
import { successSound, closeSound } from '../../utils/sounds.js';
import { notifySreenReader } from '../../utils/accessibility.js';

let bookmarksPanel = null;

/**
 * Toggle bookmarks panel visibility
 */
export function toggleBookmarksPanel() {
    if (bookmarksPanel) {
        closeBookmarksPanel();
    } else {
        openBookmarksPanel();
    }
}

/**
 * Open the bookmarks panel
 */
export function openBookmarksPanel() {
    if (!isBookmarksAvailable()) {
        notifySreenReader('Bookmarks are not available in this browser');
        return;
    }

    closeBookmarksPanel();
    removeResults();

    const bookmarks = getBookmarks();

    // Create panel
    bookmarksPanel = document.createElement('div');
    bookmarksPanel.id = 'bookmarks-panel';
    bookmarksPanel.className = 'bookmarks-panel';
    bookmarksPanel.setAttribute('role', 'dialog');
    bookmarksPanel.setAttribute('aria-label', 'Bookmarks panel');
    bookmarksPanel.setAttribute('tabindex', '-1');

    // Header
    const header = document.createElement('div');
    header.className = 'bookmarks-header';
    header.innerHTML = `
    <h2 id="bookmarks-title">
      <i class="fas fa-bookmark" aria-hidden="true"></i>
      Bookmarks (${bookmarks.length})
    </h2>
    <div class="bookmarks-actions">
      <button class="bookmarks-clear-btn" aria-label="Clear all bookmarks" ${bookmarks.length === 0 ? 'disabled' : ''}>
        Clear All
      </button>
      <button class="bookmarks-close-btn" aria-label="Close bookmarks panel">
        <i class="fas fa-times" aria-hidden="true"></i>
      </button>
    </div>
  `;
    bookmarksPanel.appendChild(header);

    // Bookmarks list
    const listContainer = document.createElement('div');
    listContainer.className = 'bookmarks-list-container';

    if (bookmarks.length === 0) {
        listContainer.innerHTML = `
      <div class="bookmarks-empty">
        <i class="fas fa-bookmark" aria-hidden="true"></i>
        <p>No bookmarks yet</p>
        <small>Search for a location and click the bookmark icon to save it</small>
      </div>
    `;
    } else {
        const list = document.createElement('ul');
        list.className = 'bookmarks-list';
        list.setAttribute('role', 'listbox');
        list.setAttribute('aria-labelledby', 'bookmarks-title');

        bookmarks.forEach(bookmark => {
            const item = createBookmarkItem(bookmark);
            list.appendChild(item);
        });

        listContainer.appendChild(list);
    }

    bookmarksPanel.appendChild(listContainer);

    // Add to DOM
    document.body.appendChild(bookmarksPanel);

    // Event listeners
    header.querySelector('.bookmarks-close-btn').addEventListener('click', closeBookmarksPanel);
    header.querySelector('.bookmarks-clear-btn').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all bookmarks?')) {
            clearAllBookmarks();
            closeBookmarksPanel();
            notifySreenReader('All bookmarks cleared');
        }
    });

    // Keyboard handling
    bookmarksPanel.addEventListener('keydown', handleBookmarksPanelKeydown);

    successSound.play();
    notifySreenReader(`Bookmarks panel opened. ${bookmarks.length} bookmarks saved.`);

    // Focus the panel
    setTimeout(() => bookmarksPanel.focus(), 0);
}

/**
 * Close the bookmarks panel
 */
export function closeBookmarksPanel() {
    if (bookmarksPanel) {
        bookmarksPanel.removeEventListener('keydown', handleBookmarksPanelKeydown);
        bookmarksPanel.remove();
        bookmarksPanel = null;
    }
}

/**
 * Create a bookmark list item
 * @param {Object} bookmark - Bookmark object
 * @returns {HTMLElement} List item element
 */
function createBookmarkItem(bookmark) {
    const item = document.createElement('li');
    item.className = 'bookmark-item';
    item.tabIndex = 1;
    item.setAttribute('role', 'option');
    item.setAttribute('data-bookmark-id', bookmark.id);
    item.setAttribute('aria-label', `${bookmark.name}. ${bookmark.type}. Press Delete to remove.`);

    const dateStr = new Date(bookmark.created_at).toLocaleDateString();

    item.innerHTML = `
    <div class="bookmark-item-content">
      <i class="fas fa-map-marker-alt" aria-hidden="true"></i>
      <div class="bookmark-item-text">
        <span class="bookmark-item-name">${bookmark.name}</span>
        <span class="bookmark-item-meta">${bookmark.type} • Saved ${dateStr}</span>
      </div>
    </div>
    <button class="bookmark-remove-btn" aria-label="Remove ${bookmark.name} from bookmarks" tabindex="-1">
      <i class="fas fa-trash-alt" aria-hidden="true"></i>
    </button>
  `;

    // Click to navigate
    item.addEventListener('click', (e) => {
        if (e.target.closest('.bookmark-remove-btn')) return;
        selectBookmark(bookmark);
    });

    // Remove button
    item.querySelector('.bookmark-remove-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        removeBookmark(bookmark.id);
        item.remove();
        notifySreenReader(`${bookmark.name} removed from bookmarks`);
        updateBookmarkCount();
    });

    return item;
}

/**
 * Select a bookmark and show its location
 * @param {Object} bookmark - Bookmark object
 */
function selectBookmark(bookmark) {
    closeBookmarksPanel();
    showPlaceDetails(bookmark);
}

/**
 * Update the bookmark count in the header
 */
function updateBookmarkCount() {
    const bookmarks = getBookmarks();
    const title = document.querySelector('#bookmarks-title');
    if (title) {
        title.innerHTML = `
      <i class="fas fa-bookmark" aria-hidden="true"></i>
      Bookmarks (${bookmarks.length})
    `;
    }

    // Show empty state if no bookmarks left
    if (bookmarks.length === 0 && bookmarksPanel) {
        const container = bookmarksPanel.querySelector('.bookmarks-list-container');
        if (container) {
            container.innerHTML = `
        <div class="bookmarks-empty">
          <i class="fas fa-bookmark" aria-hidden="true"></i>
          <p>No bookmarks yet</p>
          <small>Search for a location and click the bookmark icon to save it</small>
        </div>
      `;
        }
        const clearBtn = bookmarksPanel.querySelector('.bookmarks-clear-btn');
        if (clearBtn) clearBtn.disabled = true;
    }
}

/**
 * Handle keyboard shortcuts in bookmarks panel
 * @param {KeyboardEvent} event - Keyboard event
 */
function handleBookmarksPanelKeydown(event) {
    if (event.key === 'Escape') {
        closeBookmarksPanel();
        closeSound.play();
    }

    if (event.key === 'Delete' || event.key === 'Backspace') {
        const focused = document.activeElement;
        if (focused && focused.classList.contains('bookmark-item')) {
            const bookmarkId = parseInt(focused.getAttribute('data-bookmark-id'));
            removeBookmark(bookmarkId);

            const nextItem = focused.nextElementSibling || focused.previousElementSibling;
            focused.remove();
            notifySreenReader('Bookmark removed');
            updateBookmarkCount();

            if (nextItem) nextItem.focus();
        }
    }

    // Arrow key navigation
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const items = bookmarksPanel.querySelectorAll('.bookmark-item');
        const current = document.activeElement;
        const currentIndex = Array.from(items).indexOf(current);

        if (event.key === 'ArrowDown' && currentIndex < items.length - 1) {
            items[currentIndex + 1].focus();
        } else if (event.key === 'ArrowUp' && currentIndex > 0) {
            items[currentIndex - 1].focus();
        }
    }
}

/**
 * Create a bookmark button for the place details panel
 * @param {Object} location - Location object
 * @returns {HTMLElement} Bookmark button element
 */
export function createBookmarkButton(location) {
    const btn = document.createElement('button');
    btn.className = 'bookmark-toggle-btn';

    const bookmarked = isBookmarked(location.place_id);
    updateBookmarkButtonState(btn, bookmarked);

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const currentlyBookmarked = isBookmarked(location.place_id);

        if (currentlyBookmarked) {
            const bookmark = getBookmarks().find(b => b.place_id === location.place_id);
            if (bookmark) {
                removeBookmark(bookmark.id);
                updateBookmarkButtonState(btn, false);
                notifySreenReader('Removed from bookmarks');
            }
        } else {
            addBookmark(location);
            updateBookmarkButtonState(btn, true);
            successSound.play();
            notifySreenReader('Added to bookmarks');
        }
    });

    return btn;
}

/**
 * Update bookmark button visual state
 * @param {HTMLElement} btn - Button element
 * @param {boolean} bookmarked - Is bookmarked
 */
function updateBookmarkButtonState(btn, bookmarked) {
    btn.innerHTML = bookmarked
        ? '<i class="fas fa-bookmark" aria-hidden="true"></i>'
        : '<i class="far fa-bookmark" aria-hidden="true"></i>';
    btn.setAttribute('aria-label', bookmarked ? 'Remove from bookmarks' : 'Add to bookmarks');
    btn.setAttribute('aria-pressed', bookmarked);
    btn.classList.toggle('bookmarked', bookmarked);
}
