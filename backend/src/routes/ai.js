const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const AITutor = require('../services/aiTutor');
const db = require('../models/db');

// POST /api/ai/ask — ask the AI tutor
router.post('/ask', auth, async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'Query required' });

    const user = db.findUser(req.userId);
    const response = await AITutor.askQuestion(query, user?.examType);
    res.json(response);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
