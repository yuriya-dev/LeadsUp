const { createClient } = require("redis");

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

// [PENTING] Deteksi apakah URL menggunakan SSL (rediss://)
// Upstash mewajibkan ini.
const isSecure = redisUrl.startsWith("rediss://");

const client = createClient({
    url: redisUrl,
    socket: {
        // Aktifkan TLS jika URL adalah rediss://
        tls: isSecure,
        // Opsional: Abaikan error sertifikat (berguna untuk beberapa env cloud)
        rejectUnauthorized: false, 
        
        // Strategi Reconnect agar tidak membebani server jika down
        reconnectStrategy: (retries) => {
            if (retries > 5) {
                console.log("❌ [REDIS] Give up reconnecting after 5 attempts...");
                return new Error("Retry limit exhausted");
            }
            return Math.min(retries * 100, 3000);
        }
    }
});

client.on("error", (err) => {
    // Sembunyikan error koneksi lokal agar terminal bersih saat dev tanpa redis
    if (err.code !== 'ECONNREFUSED') {
        console.error("❌ [REDIS] Client Error:", err.message);
    }
});

client.on("connect", () => {
    console.log(`✅ [REDIS] Connected to ${isSecure ? 'Secure Cloud (Upstash)' : 'Local/Internal'}`);
});

// Inisialisasi koneksi dengan try-catch agar aplikasi TIDAK CRASH jika Redis mati
(async () => {
    if (!client.isOpen) {
        try {
            await client.connect();
        } catch (e) {
            console.log("⚠️ [REDIS] Gagal terhubung saat startup. Aplikasi berjalan tanpa cache.");
        }
    }
})();

module.exports = { client };