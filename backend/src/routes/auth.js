const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models/db');
const config = require('../config');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, examType } = req.body;
    if (!name || !email || !password || !examType) {
      return res.status(400).json({ error: 'All fields required' });
    }

    if (db.findUserByEmail(email)) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = db.createUser({ name, email, password: hashedPassword, examType, examDate: '2026-06-01', studyHoursPerDay: 6 });
    const token = jwt.sign({ userId: user.id }, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, examType: user.examType } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = db.findUserByEmail(email);
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id }, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, examType: user.examType } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', require('../middleware/auth'), (req, res) => {
  const user = db.findUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, examType: user.examType });
});

// POST /api/auth/demo-login — quick demo login
router.post('/demo-login', (req, res) => {
  const user = db.users[0];
  if (!user) return res.status(500).json({ error: 'No demo user seeded' });
  const token = jwt.sign({ userId: user.id }, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, examType: user.examType } });
});

module.exports = router;
