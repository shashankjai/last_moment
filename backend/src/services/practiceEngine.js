const db = require('../models/db');

class PracticeEngine {
  // Generate adaptive questions for a topic
  static generateQuestions(conceptName, difficulty, count = 1, examType = 'JEE') {
    const concept = db.findConceptByName(conceptName, examType);
    if (!concept) return { error: 'Concept not found' };

    let questions = db.findQuestionsByConcept(concept.id);

    // Filter by difficulty if specified
    if (difficulty) {
      const filtered = questions.filter(q => q.difficulty === difficulty);
      if (filtered.length > 0) questions = filtered;
    }

    // Adaptive: if mastery < 40, prefer easier questions
    if (concept.masteryScore < 40 && !difficulty) {
      const easy = questions.filter(q => q.difficulty === 'easy');
      if (easy.length > 0) questions = easy;
    }

    // Shuffle and pick
    const shuffled = questions.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);

    return {
      concept: {
        id: concept.id,
        name: concept.name,
        mastery: concept.masteryScore,
        subject: concept.subject,
      },
      questions: selected.map(q => ({
        id: q.id,
        question: q.question,
        options: q.options,
        difficulty: q.difficulty,
        type: q.type,
      })),
      isRecoveryMode: concept.masteryScore < 40,
    };
  }

  // Get all available topics for practice
  static getAvailableTopics(examType) {
    const concepts = db.findConceptsByExam(examType);
    const subjects = {};

    concepts.forEach(c => {
      if (!subjects[c.subject]) subjects[c.subject] = [];
      subjects[c.subject].push({
        id: c.id,
        name: c.name,
        mastery: c.masteryScore,
        questionCount: db.findQuestionsByConcept(c.id).length,
      });
    });

    return subjects;
  }

  // Get mistake replay for a user
  static getMistakeReplay(userId, limit = 10) {
    const attempts = db.findAttemptsByUser(userId)
      .filter(a => !a.isCorrect)
      .slice(-limit)
      .reverse();

    return attempts.map(a => {
      const question = db.questions.find(q => q.id === a.questionId);
      const concept = db.findConcept(a.conceptId);
      return {
        question: question?.question,
        yourAnswer: question?.options[a.selectedAnswer],
        correctAnswer: question?.options[question.correctAnswer],
        errorType: a.errorType,
        concept: concept?.name,
        timeTaken: a.timeTaken,
        recommendation: getErrorRecommendation(a.errorType, concept?.name),
      };
    });
  }
}

function getErrorRecommendation(errorType, conceptName) {
  const recs = {
    conceptGap: `Review the fundamentals of ${conceptName} before retrying.`,
    speedIssue: `Practice timed problems for ${conceptName}.`,
    carelessMistake: `Double-check calculations in ${conceptName}.`,
    misinterpretation: `Re-read ${conceptName} problem statements carefully.`,
  };
  return recs[errorType] || `Keep practicing ${conceptName}.`;
}

module.exports = PracticeEngine;
