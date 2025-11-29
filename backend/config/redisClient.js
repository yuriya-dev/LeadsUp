const { createClient } = require("redis");

// Flag untuk mendeteksi apakah Redis aktif
let redisEnabled = true;

const client = createClient({
    url: process.env.REDIS_URL || "redis://127.0.0.1:6379"
});

client.on("error", (err) => {
    console.error("❌ [REDIS] Error:", err.message);
    redisEnabled = false;
});

client.on("connect", () => {
    console.log("✅ [REDIS] Connected");
});

// Connect Redis sekali saja (non-blocking)
(async () => {
    try {
        await client.connect();
    } catch (e) {
        redisEnabled = false;
        console.log("⚠️ Redis tidak aktif, cache dinonaktifkan.");
    }
})();

module.exports = { client, redisEnabled };
