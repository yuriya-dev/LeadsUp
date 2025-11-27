const redisClient = require('../config/redisClient');

const cacheHelper = {
  // Ambil data dari cache
  get: async (key) => {
    if (!redisClient.isOpen) return null;
    try {
      const data = await redisClient.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      return null;
    }
  },

  // Simpan data ke cache (Default expire 1 jam = 3600 detik)
  set: async (key, data, ttl = 3600) => {
    if (!redisClient.isOpen) return;
    try {
      await redisClient.setEx(key, ttl, JSON.stringify(data));
    } catch (error) {
      console.error("Redis Set Error:", error);
    }
  },

  // Hapus cache spesifik
  del: async (key) => {
    if (!redisClient.isOpen) return;
    try {
      await redisClient.del(key);
    } catch (error) {
      console.error("Redis Del Error:", error);
    }
  },

  // Hapus semua cache yang berawalan tertentu (misal 'leads:*')
  // Ini penting saat ada update data, kita hapus semua cache leads terkait
  clearPattern: async (pattern) => {
    if (!redisClient.isOpen) return;
    try {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
        console.log(`🧹 Cache Cleared: ${pattern} (${keys.length} keys)`);
      }
    } catch (error) {
      console.error("Redis Clear Pattern Error:", error);
    }
  }
};

module.exports = cacheHelper;