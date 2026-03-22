const { v4: uuidv4 } = require('uuid');

// In-memory data store
const db = {
  users: [],
  concepts: [],
  studySessions: [],
  questions: [],
  attempts: [],
  studyPlans: [],
};

// Helper to find/filter
db.findUser = (id) => db.users.find(u => u.id === id);
db.findUserByEmail = (email) => db.users.find(u => u.email === email);
db.findConcept = (id) => db.concepts.find(c => c.id === id);
db.findConceptsByExam = (examType) => db.concepts.filter(c => c.examType === examType);
db.findConceptByName = (name, examType) => db.concepts.find(c => c.name === name && c.examType === examType);
db.findQuestionsByConcept = (conceptId) => db.questions.filter(q => q.conceptId === conceptId);
db.findAttemptsByUser = (userId) => db.attempts.filter(a => a.userId === userId);
db.findSessionsByUser = (userId) => db.studySessions.filter(s => s.userId === userId);
db.findPlanByUser = (userId) => db.studyPlans.find(p => p.userId === userId);

db.createUser = (data) => {
  const user = { id: uuidv4(), createdAt: new Date().toISOString(), ...data };
  db.users.push(user);
  return user;
};

db.createAttempt = (data) => {
  const attempt = { id: uuidv4(), createdAt: new Date().toISOString(), ...data };
  db.attempts.push(attempt);
  return attempt;
};

db.createSession = (data) => {
  const session = { id: uuidv4(), createdAt: new Date().toISOString(), ...data };
  db.studySessions.push(session);
  return session;
};

db.upsertPlan = (userId, planData) => {
  const idx = db.studyPlans.findIndex(p => p.userId === userId);
  const plan = { id: uuidv4(), userId, updatedAt: new Date().toISOString(), ...planData };
  if (idx >= 0) {
    db.studyPlans[idx] = { ...db.studyPlans[idx], ...plan };
    return db.studyPlans[idx];
  }
  db.studyPlans.push(plan);
  return plan;
};

module.exports = db;
