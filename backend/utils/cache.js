const { client: redisClient, redisEnabled } = require('../config/redisClient');

// Utility functions untuk Redis caching
const cache = {
  /**
   * Ambil data dari cache
   * @param {string} key - Cache key
   * @returns {Promise<any|null>} Data dari cache atau null jika tidak ada
   */
  get: async (key) => {
    if (!redisEnabled) return null;
    
    try {
      const data = await redisClient.get(key);
      if (data) {
        console.log(`✅ [CACHE HIT] ${key}`);
        return JSON.parse(data);
      }
      return null;
    } catch (error) {
      console.error(`❌ [CACHE GET ERROR] ${key}:`, error.message);
      return null;
    }
  },

  /**
   * Simpan data ke cache dengan TTL (Time To Live)
   * @param {string} key - Cache key
   * @param {any} data - Data yang akan disimpan
   * @param {number} ttl - Time to live dalam detik (default: 3600 = 1 jam)
   * @returns {Promise<boolean>}
   */
  set: async (key, data, ttl = 3600) => {
    if (!redisEnabled) return false;
    
    try {
      await redisClient.setEx(key, ttl, JSON.stringify(data));
      console.log(`✅ [CACHE SET] ${key} (TTL: ${ttl}s)`);
      return true;
    } catch (error) {
      console.error(`❌ [CACHE SET ERROR] ${key}:`, error.message);
      return false;
    }
  },

  /**
   * Hapus cache by key
   * @param {string} key - Cache key
   * @returns {Promise<boolean>}
   */
  delete: async (key) => {
    if (!redisEnabled) return false;
    
    try {
      await redisClient.del(key);
      console.log(`✅ [CACHE DELETE] ${key}`);
      return true;
    } catch (error) {
      console.error(`❌ [CACHE DELETE ERROR] ${key}:`, error.message);
      return false;
    }
  },

  /**
   * Hapus multiple keys dengan pattern
   * @param {string} pattern - Pattern (e.g., "leads:*", "user:123:*")
   * @returns {Promise<number>} Jumlah key yang dihapus
   */
  invalidate: async (pattern) => {
    if (!redisEnabled) return 0;
    
    try {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
        console.log(`✅ [CACHE INVALIDATE] Pattern "${pattern}" - ${keys.length} keys dihapus`);
      }
      return keys.length;
    } catch (error) {
      console.error(`❌ [CACHE INVALIDATE ERROR] ${pattern}:`, error.message);
      return 0;
    }
  },

  clearPattern: async (pattern) => {
    if (!redisClient.isOpen) return;
    
    try {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
    } catch (error) {
      // Ignore error
    }
  },

  /**
   * Hapus semua cache
   * @returns {Promise<boolean>}
   */
  flush: async () => {
    if (!redisEnabled) return false;
    
    try {
      await redisClient.flushAll();
      console.log(`✅ [CACHE FLUSH] Semua cache dihapus`);
      return true;
    } catch (error) {
      console.error(`❌ [CACHE FLUSH ERROR]:`, error.message);
      return false;
    }
  },

  /**
   * Cek status Redis connection
   * @returns {boolean}
   */
  isEnabled: () => redisEnabled
};

module.exports = cache;
