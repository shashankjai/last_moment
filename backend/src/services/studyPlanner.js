const db = require('../models/db');

class StudyPlanner {
  // Generate a daily study plan
  static generatePlan(userId) {
    const user = db.findUser(userId);
    if (!user) return { error: 'User not found' };

    const concepts = db.findConceptsByExam(user.examType);
    const now = new Date();

    // Prioritize: 1) Due for revision, 2) Weak concepts, 3) Knowledge gaps
    const dueForRevision = concepts.filter(c => new Date(c.nextReview) <= now)
      .sort((a, b) => a.memoryStrength - b.memoryStrength);

    const weakConcepts = concepts.filter(c => c.masteryScore < 50)
      .sort((a, b) => a.masteryScore - b.masteryScore);

    const moderateConcepts = concepts.filter(c => c.masteryScore >= 50 && c.masteryScore < 70)
      .sort((a, b) => a.masteryScore - b.masteryScore);

    const studyHours = user.studyHoursPerDay || 6;
    const tasks = [];
    let remainingMinutes = studyHours * 60;

    // Phase 1: Urgent revisions (30% of time)
    const revisionTime = remainingMinutes * 0.3;
    let usedRevisionTime = 0;
    dueForRevision.forEach(c => {
      if (usedRevisionTime >= revisionTime) return;
      const time = 20;
      tasks.push({
        id: `task-${tasks.length + 1}`,
        type: 'revision',
        conceptId: c.id,
        conceptName: c.name,
        subject: c.subject,
        duration: time,
        priority: 'high',
        reason: `Memory fading — ${Math.round(c.forgettingProbability * 100)}% chance of forgetting`,
        completed: false,
      });
      usedRevisionTime += time;
    });

    // Phase 2: Weak concept practice (40% of time)
    const practiceTime = remainingMinutes * 0.4;
    let usedPracticeTime = 0;
    weakConcepts.forEach(c => {
      if (usedPracticeTime >= practiceTime) return;
      if (tasks.find(t => t.conceptId === c.id)) return;
      const time = 30;
      tasks.push({
        id: `task-${tasks.length + 1}`,
        type: 'practice',
        conceptId: c.id,
        conceptName: c.name,
        subject: c.subject,
        duration: time,
        priority: 'high',
        reason: `Mastery at ${c.masteryScore}% — needs improvement`,
        completed: false,
      });
      usedPracticeTime += time;
    });

    // Phase 3: Strengthening moderate concepts (30% of time)
    const strengthenTime = remainingMinutes * 0.3;
    let usedStrengthenTime = 0;
    moderateConcepts.forEach(c => {
      if (usedStrengthenTime >= strengthenTime) return;
      if (tasks.find(t => t.conceptId === c.id)) return;
      const time = 25;
      tasks.push({
        id: `task-${tasks.length + 1}`,
        type: 'strengthen',
        conceptId: c.id,
        conceptName: c.name,
        subject: c.subject,
        duration: time,
        priority: 'medium',
        reason: `Mastery at ${c.masteryScore}% — push to strong`,
        completed: false,
      });
      usedStrengthenTime += time;
    });

    const plan = {
      date: now.toISOString().split('T')[0],
      totalMinutes: tasks.reduce((sum, t) => sum + t.duration, 0),
      totalTasks: tasks.length,
      completedTasks: 0,
      tasks,
    };

    db.upsertPlan(userId, plan);
    return plan;
  }

  // Get today's plan
  static getTodayPlan(userId) {
    const existing = db.findPlanByUser(userId);
    if (existing && existing.date === new Date().toISOString().split('T')[0]) {
      return existing;
    }
    return this.generatePlan(userId);
  }

  // Complete a task
  static completeTask(userId, taskId) {
    const plan = db.findPlanByUser(userId);
    if (!plan) return { error: 'No plan found' };

    const task = plan.tasks.find(t => t.id === taskId);
    if (!task) return { error: 'Task not found' };

    task.completed = true;
    plan.completedTasks = plan.tasks.filter(t => t.completed).length;
    plan.updatedAt = new Date().toISOString();

    return plan;
  }

  // Rebalance plan after performance change
  static rebalancePlan(userId) {
    return this.generatePlan(userId);
  }
}

module.exports = StudyPlanner;
