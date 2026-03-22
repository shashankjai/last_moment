const express = require('express');
const cors = require('cors');
const config = require('./config');
const seedData = require('./data/seed');

const app = express();

// Middleware
app.use(cors({ origin: config.CORS_ORIGIN, credentials: true }));
app.use(express.json());

// Seed demo data
seedData();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/concepts', require('./routes/concepts'));
app.use('/api/practice', require('./routes/practice'));
app.use('/api/planner', require('./routes/planner'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/ai', require('./routes/ai'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', name: 'NeuroPrep API', version: '1.0.0' });
});

// Daily coach greeting
app.get('/api/coach/greeting', require('./middleware/auth'), (req, res) => {
  const db = require('./models/db');
  const user = db.findUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const concepts = db.findConceptsByExam(user.examType);
  const weakest = concepts.sort((a, b) => a.masteryScore - b.masteryScore)[0];
  const dueRevisions = concepts.filter(c => new Date(c.nextReview) <= new Date()).length;

  res.json({
    greeting: `${timeOfDay} ${user.name}`,
    focusTopic: weakest?.name,
    message: `Focus on ${weakest?.name} today — it needs the most attention. You have ${dueRevisions} concept${dueRevisions !== 1 ? 's' : ''} due for revision.`,
    dueRevisions,
    examDate: user.examDate,
    daysUntilExam: Math.ceil((new Date(user.examDate) - new Date()) / 86400000),
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = config.PORT;
app.listen(PORT, () => {
  console.log(`\n🧠 NeuroPrep API running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
