const { client } = require('../config/redisClient');

const cacheHelper = {
  // Cek apakah Redis siap digunakan (Pengganti flag redisEnabled manual)
  isReady: () => client && client.isOpen,
  
  // Alias untuk kompatibilitas jika ada kode yang memanggil isEnabled()
  isEnabled: () => client && client.isOpen,

  /**
   * Ambil data dari cache
   */
  get: async (key) => {
    if (!cacheHelper.isReady()) return null;
    
    try {
      const data = await client.get(key);
      if (data) {
        // console.log(`✅ [CACHE HIT] ${key}`); // Uncomment untuk debug verbose
        return JSON.parse(data);
      }
      return null;
    } catch (error) {
      console.warn(`[CACHE] Get error for key ${key}:`, error.message);
      return null;
    }
  },

  /**
   * Simpan data ke cache dengan TTL
   */
  set: async (key, data, ttl = 3600) => {
    if (!cacheHelper.isReady()) return false;
    
    try {
      // Set expiry (TTL) dalam detik
      await client.setEx(key, ttl, JSON.stringify(data));
      // console.log(`✅ [CACHE SET] ${key} (TTL: ${ttl}s)`);
      return true;
    } catch (error) {
      console.warn(`[CACHE] Set error for key ${key}:`, error.message);
      return false;
    }
  },

  /**
   * Hapus cache by key
   */
  del: async (key) => {
    if (!cacheHelper.isReady()) return false;
    try {
      await client.del(key);
      // console.log(`✅ [CACHE DELETE] ${key}`);
      return true;
    } catch (error) {
      console.warn(`[CACHE] Del error for key ${key}:`, error.message);
      return false;
    }
  },

  // Alias delete -> del (untuk kompatibilitas kode Anda)
  delete: async (key) => {
      return await cacheHelper.del(key);
  },

  /**
   * Hapus multiple keys dengan pattern (misal: 'leads:*')
   */
  clearPattern: async (pattern) => {
    if (!cacheHelper.isReady()) return 0;
    
    try {
      const keys = await client.keys(pattern);
      if (keys.length > 0) {
        await client.del(keys);
        console.log(`🧹 [CACHE] Cleared pattern: ${pattern} (${keys.length} keys)`);
        return keys.length;
      }
      return 0;
    } catch (error) {
      console.warn(`[CACHE] Clear pattern error:`, error.message);
      return 0;
    }
  },

  // Alias invalidate -> clearPattern (untuk kompatibilitas kode Anda)
  invalidate: async (pattern) => {
      return await cacheHelper.clearPattern(pattern);
  },

  /**
   * Hapus semua cache (Flush DB)
   */
  flush: async () => {
    if (!cacheHelper.isReady()) return false;
    try {
        await client.flushAll();
        console.log(`✅ [CACHE FLUSH] Semua cache dihapus`);
        return true;
    } catch (error) {
        console.error(`❌ [CACHE FLUSH ERROR]:`, error.message);
        return false;
    }
  }
};

module.exports = cacheHelper;