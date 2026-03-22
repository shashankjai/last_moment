const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const StudyPlanner = require('../services/studyPlanner');

// POST /api/planner/generate — generate new study plan
router.post('/generate', auth, (req, res) => {
  const plan = StudyPlanner.generatePlan(req.userId);
  if (plan.error) return res.status(400).json(plan);
  res.json(plan);
});

// GET /api/planner/today — get today's plan
router.get('/today', auth, (req, res) => {
  const plan = StudyPlanner.getTodayPlan(req.userId);
  if (plan.error) return res.status(400).json(plan);
  res.json(plan);
});

// POST /api/planner/complete — mark task as done
router.post('/complete', auth, (req, res) => {
  const { taskId } = req.body;
  if (!taskId) return res.status(400).json({ error: 'taskId required' });
  const plan = StudyPlanner.completeTask(req.userId, taskId);
  if (plan.error) return res.status(400).json(plan);
  res.json(plan);
});

module.exports = router;
