const db = require('../models/db');

class AnalyticsEngine {
  // Compute Learning DNA
  static getLearningDNA(userId) {
    const user = db.findUser(userId);
    if (!user) return { error: 'User not found' };

    const attempts = db.findAttemptsByUser(userId);
    const sessions = db.findSessionsByUser(userId);

    if (attempts.length === 0) {
      return {
        learningSpeed: 'Unknown',
        retentionRate: 'Unknown',
        mistakeDistribution: {},
        bestStudyTime: 'Morning',
        overallAccuracy: 0,
        totalAttempts: 0,
        studyStreak: 0,
      };
    }

    // Learning speed: avg time per question
    const avgTime = attempts.reduce((sum, a) => sum + a.timeTaken, 0) / attempts.length;
    const learningSpeed = avgTime < 30 ? 'Fast learner' : avgTime < 60 ? 'Moderate' : 'Methodical';

    // Retention rate
    const concepts = db.findConceptsByExam(user.examType);
    const avgRetention = concepts.reduce((sum, c) => sum + (1 - c.forgettingProbability), 0) / concepts.length;
    const retentionRate = avgRetention > 0.7 ? 'Strong' : avgRetention > 0.4 ? 'Medium' : 'Needs improvement';

    // Mistake distribution
    const errors = attempts.filter(a => !a.isCorrect);
    const mistakeDistribution = {};
    errors.forEach(e => {
      mistakeDistribution[e.errorType || 'unknown'] = (mistakeDistribution[e.errorType || 'unknown'] || 0) + 1;
    });

    // Best study time (simulated based on session patterns)
    const hour = new Date().getHours();
    const bestStudyTime = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';

    // Overall accuracy
    const correct = attempts.filter(a => a.isCorrect).length;
    const overallAccuracy = Math.round((correct / attempts.length) * 100);

    // Dominant mistake type
    const dominantMistake = Object.entries(mistakeDistribution)
      .sort((a, b) => b[1] - a[1])[0];

    return {
      learningSpeed,
      retentionRate,
      retentionScore: Math.round(avgRetention * 100),
      mistakeDistribution,
      dominantMistake: dominantMistake ? dominantMistake[0] : 'None',
      bestStudyTime,
      overallAccuracy,
      totalAttempts: attempts.length,
      totalSessions: sessions.length,
      totalStudyTime: sessions.reduce((sum, s) => sum + s.timeSpent, 0),
      avgTimePerQuestion: Math.round(avgTime),
    };
  }

  // Weakness report
  static getWeaknessReport(userId) {
    const user = db.findUser(userId);
    if (!user) return { error: 'User not found' };

    const concepts = db.findConceptsByExam(user.examType);
    const attempts = db.findAttemptsByUser(userId);

    const weaknesses = concepts
      .filter(c => c.masteryScore < 60)
      .map(c => {
        const conceptAttempts = attempts.filter(a => a.conceptId === c.id);
        const errors = conceptAttempts.filter(a => !a.isCorrect);
        const errorTypes = {};
        errors.forEach(e => {
          errorTypes[e.errorType || 'unknown'] = (errorTypes[e.errorType || 'unknown'] || 0) + 1;
        });

        const dominantError = Object.entries(errorTypes).sort((a, b) => b[1] - a[1])[0];

        return {
          concept: c.name,
          subject: c.subject,
          mastery: c.masteryScore,
          accuracy: conceptAttempts.length > 0
            ? Math.round(conceptAttempts.filter(a => a.isCorrect).length / conceptAttempts.length * 100)
            : 0,
          dominantErrorType: dominantError ? dominantError[0] : 'insufficient data',
          errorBreakdown: errorTypes,
          recommendation: getWeaknessRecommendation(dominantError?.[0], c.name),
        };
      })
      .sort((a, b) => a.mastery - b.mastery);

    return { weaknesses, totalWeakConcepts: weaknesses.length };
  }

  // Exam probability analysis (PYQ patterns)
  static getExamProbability(examType) {
    const concepts = db.findConceptsByExam(examType);

    // Simulated PYQ frequency data
    const pyqFrequency = {
      'Integration': 0.85, 'Derivatives': 0.82, 'Limits': 0.70,
      'Kinematics': 0.78, 'Newton\'s Laws': 0.80, 'Electrostatics': 0.75,
      'Organic Chemistry': 0.72, 'Thermodynamics': 0.68, 'Atomic Structure': 0.65,
      'Quadratic Equations': 0.60, 'Trigonometry': 0.72, 'Vectors': 0.55,
      'Matrices': 0.45, 'Probability': 0.58, 'Work Energy Power': 0.70,
      'Rotational Motion': 0.62, 'Current Electricity': 0.68, 'Magnetism': 0.65,
      'Chemical Bonding': 0.55, 'Optics': 0.60, 'Differential Equations': 0.50,
      'Equilibrium': 0.52, 'Electrochemistry': 0.48,
    };

    return concepts.map(c => ({
      concept: c.name,
      subject: c.subject,
      examProbability: Math.round((pyqFrequency[c.name] || 0.5) * 100),
      mastery: c.masteryScore,
      readiness: c.masteryScore >= 70 ? 'Ready' : c.masteryScore >= 40 ? 'Needs work' : 'Not ready',
      gap: Math.max(0, 70 - c.masteryScore),
    })).sort((a, b) => b.examProbability - a.examProbability);
  }

  // Study efficiency analytics
  static getStudyEfficiency(userId) {
    const sessions = db.findSessionsByUser(userId);
    const user = db.findUser(userId);
    if (!user) return { error: 'User not found' };

    const totalTime = sessions.reduce((sum, s) => sum + s.timeSpent, 0);
    const avgAccuracy = sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length)
      : 0;

    const concepts = db.findConceptsByExam(user.examType);
    const avgMastery = Math.round(concepts.reduce((sum, c) => sum + c.masteryScore, 0) / concepts.length);

    return {
      totalStudyMinutes: totalTime,
      totalSessions: sessions.length,
      averageAccuracy: avgAccuracy,
      averageMastery: avgMastery,
      efficiency: totalTime > 0 ? Math.round(avgMastery / (totalTime / 60) * 10) / 10 : 0,
      insight: totalTime > 300 && avgMastery < 50
        ? `You've studied ${Math.round(totalTime / 60)} hours but average mastery is only ${avgMastery}%. Consider focusing on fewer topics.`
        : `Keep up the good work! Your study efficiency is ${totalTime > 0 ? 'on track' : 'just starting'}.`,
    };
  }
}

function getWeaknessRecommendation(errorType, conceptName) {
  const recs = {
    conceptGap: `Fundamental gaps in ${conceptName} — revisit theory from scratch.`,
    speedIssue: `You lose marks in ${conceptName} due to time pressure. Practice speed drills.`,
    carelessMistake: `Careless errors in ${conceptName}. Slow down and verify answers.`,
    misinterpretation: `You misread problems in ${conceptName}. Work on comprehension exercises.`,
  };
  return recs[errorType] || `Practice more problems in ${conceptName}.`;
}

module.exports = AnalyticsEngine;
