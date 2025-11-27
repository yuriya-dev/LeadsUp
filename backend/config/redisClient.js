const redis = require('redis');

// Gunakan REDIS_URL dari .env jika ada (untuk Production/Render), 
// jika tidak, gunakan localhost default
const client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
});

client.on('error', (err) => console.error('❌ Redis Client Error:', err.message));
client.on('connect', () => console.log('✅ Redis Connected'));

(async () => {
  if (!client.isOpen) {
    try {
        await client.connect();
    } catch (error) {
        console.warn("⚠️ Gagal konek ke Redis. Fitur cache akan dimatikan sementara.");
    }
  }
})();

module.exports = client;