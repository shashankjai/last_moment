const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const PracticeEngine = require('../services/practiceEngine');
const CognitiveEngine = require('../services/cognitiveEngine');
const StudyPlanner = require('../services/studyPlanner');

// POST /api/practice/generate — generate adaptive questions
router.post('/generate', auth, (req, res) => {
  const { topic, difficulty, count } = req.body;
  if (!topic) return res.status(400).json({ error: 'Topic required' });

  const user = require('../models/db').findUser(req.userId);
  const result = PracticeEngine.generateQuestions(topic, difficulty, count || 1, user?.examType);
  if (result.error) return res.status(404).json(result);
  res.json(result);
});

// POST /api/practice/submit — submit answer and trigger closed loop
router.post('/submit', auth, (req, res) => {
  const { questionId, selectedAnswer, timeTaken } = req.body;
  if (questionId === undefined || selectedAnswer === undefined) {
    return res.status(400).json({ error: 'questionId and selectedAnswer required' });
  }

  // Full closed-loop processing
  const feedback = CognitiveEngine.processAnswer(req.userId, questionId, selectedAnswer, timeTaken || 30);
  if (feedback.error) return res.status(404).json(feedback);

  // Auto-rebalance study plan
  const updatedPlan = StudyPlanner.rebalancePlan(req.userId);

  res.json({
    ...feedback,
    planUpdated: true,
    todayPlan: updatedPlan,
  });
});

// GET /api/practice/topics — available topics for practice
router.get('/topics', auth, (req, res) => {
  const user = require('../models/db').findUser(req.userId);
  const topics = PracticeEngine.getAvailableTopics(user?.examType);
  res.json(topics);
});

// GET /api/practice/mistakes — mistake replay
router.get('/mistakes', auth, (req, res) => {
  const mistakes = PracticeEngine.getMistakeReplay(req.userId);
  res.json(mistakes);
});

module.exports = router;
