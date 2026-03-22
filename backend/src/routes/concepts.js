const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const db = require('../models/db');
const CognitiveEngine = require('../services/cognitiveEngine');

// GET /api/concepts — get all concepts for user's exam type
router.get('/', auth, (req, res) => {
  const user = db.findUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const concepts = db.findConceptsByExam(user.examType);
  res.json(concepts.map(c => ({
    id: c.id,
    name: c.name,
    subject: c.subject,
    masteryScore: c.masteryScore,
    confidenceLevel: c.confidenceLevel,
    forgettingProbability: c.forgettingProbability,
    memoryStrength: c.memoryStrength,
    nextReview: c.nextReview,
    lastReviewed: c.lastReviewed,
    dependencies: c.dependencies,
    errorPatterns: c.errorPatterns,
  })));
});

// GET /api/concepts/:id/status — detailed concept status
router.get('/:id/status', auth, (req, res) => {
  const concept = db.findConcept(req.params.id);
  if (!concept) return res.status(404).json({ error: 'Concept not found' });
  res.json({
    concept: concept.name,
    subject: concept.subject,
    mastery: concept.masteryScore,
    confidence: concept.confidenceLevel,
    forgettingProbability: concept.forgettingProbability,
    memoryStrength: concept.memoryStrength,
    nextRevision: new Date(concept.nextReview) <= new Date() ? 'Today' : concept.nextReview,
    daysUntilForgotten: CognitiveEngine.predictForgettingDays(concept.memoryStrength),
    errorPatterns: concept.errorPatterns,
  });
});

// GET /api/concepts/memory/forecast — memory forecast for all concepts
router.get('/memory/forecast', auth, (req, res) => {
  const user = db.findUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const forecast = CognitiveEngine.getMemoryForecast(user.examType);
  res.json(forecast);
});

module.exports = router;
