/* 
 * Copyright (c) 2023-25 Zendalona
 * This software is licensed under the GPL-3.0 License.
 * See the LICENSE file in the root directory for more information.
 */

/**
 * Bookmarks Service Module
 * Manages bookmark storage and retrieval using LocalStorage
 * Issue #47: Bookmark Favorite Locations
 */

const STORAGE_KEY = 'world-map-explorer-bookmarks';
const MAX_BOOKMARKS = 50;

/**
 * Get all bookmarks
 * @returns {Array} Array of bookmark objects
 */
export function getBookmarks() {
    try {
        const bookmarks = localStorage.getItem(STORAGE_KEY);
        return bookmarks ? JSON.parse(bookmarks) : [];
    } catch (error) {
        console.error('Error reading bookmarks:', error);
        return [];
    }
}

/**
 * Add a location to bookmarks
 * @param {Object} location - The location object (search result)
 * @param {string} customName - Optional custom name for the bookmark
 * @returns {boolean} True if added successfully
 */
export function addBookmark(location, customName = null) {
    if (!location || !location.display_name) return false;

    try {
        let bookmarks = getBookmarks();

        // Check if already bookmarked
        if (bookmarks.some(b => b.place_id === location.place_id)) {
            return false; // Already exists
        }

        // Create bookmark entry
        const bookmark = {
            id: Date.now(),
            place_id: location.place_id,
            osm_id: location.osm_id,
            osm_type: location.osm_type,
            display_name: location.display_name,
            name: customName || location.name || location.display_name.split(',')[0],
            type: location.type || 'place',
            lat: location.lat,
            lon: location.lon,
            created_at: Date.now()
        };

        // Add at the beginning
        bookmarks.unshift(bookmark);

        // Limit to MAX_BOOKMARKS
        if (bookmarks.length > MAX_BOOKMARKS) {
            bookmarks = bookmarks.slice(0, MAX_BOOKMARKS);
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
        return true;
    } catch (error) {
        console.error('Error adding bookmark:', error);
        return false;
    }
}

/**
 * Remove a bookmark by ID
 * @param {number} bookmarkId - The bookmark ID to remove
 */
export function removeBookmark(bookmarkId) {
    try {
        let bookmarks = getBookmarks();
        bookmarks = bookmarks.filter(b => b.id !== bookmarkId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch (error) {
        console.error('Error removing bookmark:', error);
    }
}

/**
 * Update a bookmark's name
 * @param {number} bookmarkId - The bookmark ID to update
 * @param {string} newName - The new name for the bookmark
 */
export function updateBookmarkName(bookmarkId, newName) {
    try {
        let bookmarks = getBookmarks();
        const index = bookmarks.findIndex(b => b.id === bookmarkId);
        if (index !== -1) {
            bookmarks[index].name = newName;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
        }
    } catch (error) {
        console.error('Error updating bookmark:', error);
    }
}

/**
 * Check if a location is bookmarked
 * @param {number} placeId - The place_id to check
 * @returns {boolean} True if bookmarked
 */
export function isBookmarked(placeId) {
    const bookmarks = getBookmarks();
    return bookmarks.some(b => b.place_id === placeId);
}

/**
 * Get a specific bookmark by place_id
 * @param {number} placeId - The place_id to find
 * @returns {Object|null} The bookmark or null
 */
export function getBookmarkByPlaceId(placeId) {
    const bookmarks = getBookmarks();
    return bookmarks.find(b => b.place_id === placeId) || null;
}

/**
 * Clear all bookmarks
 */
export function clearAllBookmarks() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Error clearing bookmarks:', error);
    }
}

/**
 * Export bookmarks as JSON string
 * @returns {string} JSON string of bookmarks
 */
export function exportBookmarks() {
    return JSON.stringify(getBookmarks(), null, 2);
}

/**
 * Import bookmarks from JSON string
 * @param {string} jsonString - JSON string of bookmarks
 * @returns {boolean} True if imported successfully
 */
export function importBookmarks(jsonString) {
    try {
        const imported = JSON.parse(jsonString);
        if (!Array.isArray(imported)) return false;

        let bookmarks = getBookmarks();

        imported.forEach(item => {
            if (item.place_id && !bookmarks.some(b => b.place_id === item.place_id)) {
                bookmarks.push({
                    ...item,
                    id: item.id || Date.now() + Math.random()
                });
            }
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
        return true;
    } catch (error) {
        console.error('Error importing bookmarks:', error);
        return false;
    }
}

/**
 * Check if bookmarks feature is available
 * @returns {boolean} True if LocalStorage is available
 */
export function isBookmarksAvailable() {
    try {
        const testKey = '__bookmark_test__';
        localStorage.setItem(testKey, testKey);
        localStorage.removeItem(testKey);
        return true;
    } catch (e) {
        return false;
    }
}
