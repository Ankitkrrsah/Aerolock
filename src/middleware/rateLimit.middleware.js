const redis = require('../config/redis');

module.exports = async (req, res, next) => {
  const key = `rate:${req.user.id}`;

  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 60);

  if (count > 20)
    return res.status(429).json({ error: 'Too many requests' });

  next();
};
