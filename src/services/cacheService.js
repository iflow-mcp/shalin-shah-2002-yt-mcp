/**
 * Service: Cache Service
 * Handles in-memory caching to reduce API calls and improve performance
 */

import NodeCache from "node-cache";

export class CacheService {
    constructor() {
        // stdTTL: default Time To Live in seconds (1 hour)
        // checkperiod: frequency of checking for expired keys (10 mins)
        this.cache = new NodeCache({ stdTTL: 3600, checkperiod: 600 });

        this.TTLS = {
            SEARCH: 3600,          // 1 hour
            VIDEO_DETAILS: 86400,  // 24 hours
            CHANNEL_INFO: 86400,   // 24 hours
            COMMENTS: 21600,       // 6 hours
            PLAYLIST: 7200,        // 2 hours
            TRANSCRIPT: 604800,    // 7 days (transcripts rarely change)
        };
    }

    /**
     * Get value from cache
     * @param {string} key 
     * @returns {any|undefined} value or undefined if missing/expired
     */
    get(key) {
        return this.cache.get(key);
    }

    /**
     * Set value in cache
     * @param {string} key 
     * @param {any} value 
     * @param {number} ttl - Time to live in seconds (optional)
     */
    set(key, value, ttl) {
        if (ttl) {
            return this.cache.set(key, value, ttl);
        }
        return this.cache.set(key, value);
    }

    /**
     * Delete specific key
     */
    del(key) {
        return this.cache.del(key);
    }

    /**
     * Flush all data
     */
    flush() {
        return this.cache.flushAll();
    }

    /**
     * Get generic cache stats
     */
    getStats() {
        return this.cache.getStats();
    }
}
