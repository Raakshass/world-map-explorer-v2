/* 
 * Copyright (c) 2023-25 Zendalona
 * This software is licensed under the GPL-3.0 License.
 * See the LICENSE file in the root directory for more information.
 */

/**
 * Search History Module
 * Manages search history storage and retrieval using LocalStorage
 * Issue #45: LocalStorage Search History
 */

const STORAGE_KEY = 'world-map-explorer-search-history';
const MAX_HISTORY_ITEMS = 10;

/**
 * Get all search history items
 * @returns {Array} Array of search history objects
 */
export function getSearchHistory() {
    try {
        const history = localStorage.getItem(STORAGE_KEY);
        return history ? JSON.parse(history) : [];
    } catch (error) {
        console.error('Error reading search history:', error);
        return [];
    }
}

/**
 * Add a search result to history
 * @param {Object} result - The search result object from Nominatim API
 */
export function addToSearchHistory(result) {
    if (!result || !result.display_name) return;

    try {
        let history = getSearchHistory();

        // Create a simplified history entry
        const historyEntry = {
            place_id: result.place_id,
            osm_id: result.osm_id,
            osm_type: result.osm_type,
            display_name: result.display_name,
            name: result.name || result.display_name.split(',')[0],
            type: result.type || 'place',
            lat: result.lat,
            lon: result.lon,
            timestamp: Date.now()
        };

        // Remove duplicate if exists (by place_id)
        history = history.filter(item => item.place_id !== result.place_id);

        // Add new entry at the beginning
        history.unshift(historyEntry);

        // Keep only MAX_HISTORY_ITEMS
        if (history.length > MAX_HISTORY_ITEMS) {
            history = history.slice(0, MAX_HISTORY_ITEMS);
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
        console.error('Error saving to search history:', error);
    }
}

/**
 * Remove a specific item from search history
 * @param {number} placeId - The place_id to remove
 */
export function removeFromSearchHistory(placeId) {
    try {
        let history = getSearchHistory();
        history = history.filter(item => item.place_id !== placeId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
        console.error('Error removing from search history:', error);
    }
}

/**
 * Clear all search history
 */
export function clearSearchHistory() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Error clearing search history:', error);
    }
}

/**
 * Check if search history feature is available (LocalStorage support)
 * @returns {boolean} True if LocalStorage is available
 */
export function isHistoryAvailable() {
    try {
        const testKey = '__test__';
        localStorage.setItem(testKey, testKey);
        localStorage.removeItem(testKey);
        return true;
    } catch (e) {
        return false;
    }
}
