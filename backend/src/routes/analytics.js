const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const AnalyticsEngine = require('../services/analyticsEngine');
const KnowledgeGraph = require('../services/knowledgeGraph');
const db = require('../models/db');

// GET /api/analytics/learning-dna
router.get('/learning-dna', auth, (req, res) => {
  const dna = AnalyticsEngine.getLearningDNA(req.userId);
  if (dna.error) return res.status(400).json(dna);
  res.json(dna);
});

// GET /api/analytics/weakness-report
router.get('/weakness-report', auth, (req, res) => {
  const report = AnalyticsEngine.getWeaknessReport(req.userId);
  if (report.error) return res.status(400).json(report);
  res.json(report);
});

// GET /api/analytics/exam-probability
router.get('/exam-probability', auth, (req, res) => {
  const user = db.findUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const prob = AnalyticsEngine.getExamProbability(user.examType);
  res.json(prob);
});

// GET /api/analytics/study-efficiency
router.get('/study-efficiency', auth, (req, res) => {
  const eff = AnalyticsEngine.getStudyEfficiency(req.userId);
  if (eff.error) return res.status(400).json(eff);
  res.json(eff);
});

// GET /api/analytics/knowledge-gap
router.get('/knowledge-gap', auth, (req, res) => {
  const user = db.findUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const gaps = KnowledgeGraph.findKnowledgeGaps(user.examType);
  res.json(gaps);
});

// GET /api/analytics/knowledge-graph
router.get('/knowledge-graph', auth, (req, res) => {
  const user = db.findUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const graph = KnowledgeGraph.getGraph(user.examType);
  res.json(graph);
});

// GET /api/analytics/critical-path
router.get('/critical-path', auth, (req, res) => {
  const user = db.findUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const path = KnowledgeGraph.getCriticalPath(user.examType);
  res.json(path);
});

module.exports = router;
