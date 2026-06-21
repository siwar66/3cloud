const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const pool   = require('../config/database');

function signToken(userId) {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function formatUser(row) {
  return {
    id:        row.id,
    email:     row.email,
    name:      row.name,
    createdAt: row.created_at,
  };
}

async function signup(req, res, next) {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: 'email, password and name are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length) {
      return res.status(409).json({ success: false, message: 'Email already in use' });
    }

    const hash   = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING *',
      [email.toLowerCase(), name.trim(), hash]
    );
    const user = result.rows[0];

    // create default settings
    await pool.query('INSERT INTO user_settings (user_id) VALUES ($1)', [user.id]);

    const token = signToken(user.id);
    res.status(201).json({
      success: true,
      data: { user: formatUser(user), token, expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required' });
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (!result.rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const user = result.rows[0];

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = signToken(user.id);
    res.json({
      success: true,
      data: { user: formatUser(user), token, expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  res.json({ success: true, message: 'Logged out' });
}

async function refresh(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }
    const token   = header.slice(7);
    // allow refresh of recently-expired tokens (decode without expiry check)
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name !== 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }
      decoded = jwt.decode(token);
    }

    const result = await pool.query(
      'SELECT id, email, name, created_at FROM users WHERE id = $1',
      [decoded.userId]
    );
    if (!result.rows.length) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    const user     = result.rows[0];
    const newToken = signToken(user.id);
    res.json({
      success: true,
      data: { user: formatUser(user), token: newToken, expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    });
  } catch (err) {
    next(err);
  }
}

async function getProfile(req, res) {
  res.json({ success: true, data: formatUser(req.user) });
}

async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body;
    const updates = [];
    const params  = [];
    let   idx     = 1;

    if (name) { updates.push(`name = $${idx++}`); params.push(name.trim()); }
    if (email) {
      const dup = await pool.query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email.toLowerCase(), req.user.id]
      );
      if (dup.rows.length) {
        return res.status(409).json({ success: false, message: 'Email already in use' });
      }
      updates.push(`email = $${idx++}`);
      params.push(email.toLowerCase());
    }

    if (!updates.length) {
      return res.status(400).json({ success: false, message: 'Nothing to update' });
    }

    params.push(req.user.id);
    const result = await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    res.json({ success: true, data: formatUser(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'currentPassword and newPassword are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const match  = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login, logout, refresh, getProfile, updateProfile, changePassword };
