// config/redis.js
const redis = require("redis");

const REDIS_HOST = process.env.REDIS_HOST || "127.0.0.1";
const REDIS_PORT = process.env.REDIS_PORT || 6379;
const REDIS_PASSWORD = process.env.REDIS_PASSWORD || null;

const redisClient = redis.createClient({
  socket: {
    host: REDIS_HOST,
    port: REDIS_PORT,
  },
  password: REDIS_PASSWORD || undefined,
});

// Gestion des événements
redisClient.on("connect", () => {
  console.log("✅ Redis client connecté");
});

redisClient.on("error", (err) => {
  console.error("❌ Redis error:", err);
});

// Connexion au serveur Redis
(async () => {
  await redisClient.connect();
})();

module.exports = redisClient;
