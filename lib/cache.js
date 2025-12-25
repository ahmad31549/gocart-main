/**
 * Simple in-memory cache utility for API routes
 * Helps reduce database load and improve response times
 */

class Cache {
    constructor() {
        this.cache = new Map()
    }

    /**
     * Get cached data if still valid
     * @param {string} key - Cache key
     * @param {number} maxAge - Maximum age in milliseconds
     * @returns {any|null} Cached data or null if expired/missing
     */
    get(key, maxAge = 5 * 60 * 1000) {
        const cached = this.cache.get(key)
        if (!cached) return null

        const now = Date.now()
        if (now - cached.timestamp > maxAge) {
            this.cache.delete(key)
            return null
        }

        return cached.data
    }

    /**
     * Set cache data
     * @param {string} key - Cache key
     * @param {any} data - Data to cache
     */
    set(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        })
    }

    /**
     * Clear specific cache key
     * @param {string} key - Cache key to clear
     */
    clear(key) {
        this.cache.delete(key)
    }

    /**
     * Clear all cache
     */
    clearAll() {
        this.cache.clear()
    }

    /**
     * Get cache size
     * @returns {number} Number of cached items
     */
    size() {
        return this.cache.size
    }
}

// Global cache instance
const globalCache = new Cache()

export default globalCache