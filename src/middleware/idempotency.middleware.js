const redis = require('../config/redis');

module.exports = async (req, res, next) => {
  const key = req.headers['idempotency-key'];
  if (!key) return next();

  const cached = await redis.get(`idem:${key}`);
  if (cached) return res.json(JSON.parse(cached));

  res.sendResponse = res.json;
  res.json = async (body) => {
    await redis.setEx(`idem:${key}`, 300, JSON.stringify(body));
    res.sendResponse(body);
  };

  next();
};
