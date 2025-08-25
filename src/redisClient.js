const { createClient } = require('redis');

const redisClient = createClient({
  url: 'redis://127.0.0.1:6380'  // pakai URL cloud jika Redis ada di cloud
});

redisClient.on('error', (err) => {
  // console.error('Redis Client Error:', err);
});

(async () => {
  await redisClient.connect(); // connect saat aplikasi start
})();

module.exports = redisClient;