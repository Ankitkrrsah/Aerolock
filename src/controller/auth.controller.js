const pool = require('../config/db');
const { v4: uuid } = require('uuid');
const { hashPassword, comparePassword } = require('../utils/hash');
const { generateToken } = require('../utils/jwt');

exports.register = async (req, res) => {
  const { email, password } = req.body;

  const hashed = await hashPassword(password);

  await pool.query(
    `INSERT INTO users (id, email, password) VALUES ($1, $2, $3)`,
    [uuid(), email, hashed]
  );

  res.json({ message: 'User registered' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await pool.query(
    `SELECT * FROM users WHERE email=$1`,
    [email]
  );

  if (!user.rows.length)
    return res.status(400).json({ error: 'User not found' });

  const valid = await comparePassword(password, user.rows[0].password);
  if (!valid)
    return res.status(400).json({ error: 'Invalid password' });

  const token = generateToken(user.rows[0]);
  res.json({ token });
};
