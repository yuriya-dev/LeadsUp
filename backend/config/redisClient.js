const { createClient } = require("redis");

const client = createClient({
    url: process.env.REDIS_URL || "redis://127.0.0.1:6379",
    socket: {
        // Untuk Upstash/Production, biasanya perlu TLS. 
        // node-redis otomatis mendeteksi 'rediss://', tapi opsi ini menjaga koneksi tetap stabil.
        reconnectStrategy: (retries) => {
            if (retries > 10) {
                console.log("❌ [REDIS] Give up reconnecting...");
                return new Error("Retry limit exhausted");
            }
            return Math.min(retries * 50, 2000);
        }
    }
});

client.on("error", (err) => {
    // Abaikan error koneksi lokal agar tidak spamming console jika tidak pakai redis
    if (err.code !== 'ECONNREFUSED') {
        console.error("❌ [REDIS] Error:", err.message);
    }
});

client.on("connect", () => {
    console.log("✅ [REDIS] Connected to Upstash/Local");
});

// Koneksi Async (Non-blocking)
(async () => {
    if (!client.isOpen) {
        try {
            await client.connect();
        } catch (e) {
            console.log("⚠️ [REDIS] Gagal terhubung, cache dinonaktifkan sementara.");
        }
    }
})();

module.exports = { client };