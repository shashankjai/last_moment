const db = require('../models/db');

class CognitiveEngine {
  // Calculate forgetting probability using exponential decay
  static calculateForgettingProbability(memoryStrength, lastReviewedDate) {
    const now = new Date();
    const lastReviewed = new Date(lastReviewedDate);
    const daysSinceReview = (now - lastReviewed) / 86400000;
    const retention = Math.exp(-memoryStrength * daysSinceReview);
    return Math.round((1 - retention) * 100) / 100;
  }

  // Predict days until forgetting (when probability > 0.7)
  static predictForgettingDays(memoryStrength) {
    if (memoryStrength <= 0) return 0;
    // Solve: 0.7 = 1 - e^(-strength * days)  →  days = -ln(0.3) / strength
    const days = Math.log(1 / 0.3) / memoryStrength;
    return Math.round(days * 10) / 10;
  }

  // SM-2 algorithm update
  static updateSpacedRepetition(concept, isCorrect, responseQuality) {
    // responseQuality: 0-5 scale (0=complete fail, 5=perfect)
    let { easeFactor, interval, memoryStrength } = concept;

    if (isCorrect) {
      if (interval === 0) interval = 1;
      else if (interval === 1) interval = 6;
      else interval = Math.round(interval * easeFactor);

      memoryStrength = Math.min(1, memoryStrength + 0.1);
    } else {
      interval = Math.max(1, Math.round(interval / 2));
      memoryStrength = Math.max(0.05, memoryStrength - 0.15);
    }

    // Update ease factor (SM-2 formula)
    easeFactor = easeFactor + (0.1 - (5 - responseQuality) * (0.08 + (5 - responseQuality) * 0.02));
    easeFactor = Math.max(1.3, easeFactor);

    const nextReview = new Date(Date.now() + interval * 86400000).toISOString();
    const lastReviewed = new Date().toISOString();

    return { easeFactor, interval, memoryStrength, nextReview, lastReviewed };
  }

  // Update concept mastery after an attempt
  static updateMastery(concept, isCorrect, timeTaken, errorType) {
    let { masteryScore, confidenceLevel } = concept;

    if (isCorrect) {
      const timeBonus = timeTaken < 30 ? 5 : timeTaken < 60 ? 3 : 1;
      masteryScore = Math.min(100, masteryScore + timeBonus + 3);
      confidenceLevel = Math.min(100, confidenceLevel + 2);
    } else {
      const penalty = errorType === 'conceptGap' ? 8 : errorType === 'carelessMistake' ? 3 : 5;
      masteryScore = Math.max(0, masteryScore - penalty);
      confidenceLevel = Math.max(0, confidenceLevel - 4);
    }

    return { masteryScore: Math.round(masteryScore), confidenceLevel: Math.round(confidenceLevel) };
  }

  // Classify error type based on answer pattern
  static classifyError(timeTaken, selectedAnswer, correctAnswer, concept) {
    if (timeTaken < 10) return 'carelessMistake';
    if (timeTaken > 120) return 'speedIssue';
    if (concept.masteryScore < 40) return 'conceptGap';
    return 'misinterpretation';
  }

  // Full closed-loop processing after answer submission
  static processAnswer(userId, questionId, selectedAnswer, timeTaken) {
    const question = db.questions.find(q => q.id === questionId);
    if (!question) return { error: 'Question not found' };

    const concept = db.findConcept(question.conceptId);
    if (!concept) return { error: 'Concept not found' };

    const isCorrect = selectedAnswer === question.correctAnswer;
    const errorType = isCorrect ? null : this.classifyError(timeTaken, selectedAnswer, question.correctAnswer, concept);
    const responseQuality = isCorrect ? (timeTaken < 30 ? 5 : timeTaken < 60 ? 4 : 3) : (errorType === 'carelessMistake' ? 2 : 1);

    // Step 1: Record attempt
    const attempt = db.createAttempt({ userId, questionId, conceptId: concept.id, selectedAnswer, isCorrect, timeTaken, errorType });

    // Step 2: Update mastery
    const masteryUpdate = this.updateMastery(concept, isCorrect, timeTaken, errorType);
    concept.masteryScore = masteryUpdate.masteryScore;
    concept.confidenceLevel = masteryUpdate.confidenceLevel;

    // Step 3: SM-2 spaced repetition update
    const srUpdate = this.updateSpacedRepetition(concept, isCorrect, responseQuality);
    Object.assign(concept, srUpdate);

    // Step 4: Update forgetting probability
    concept.forgettingProbability = this.calculateForgettingProbability(concept.memoryStrength, concept.lastReviewed);

    // Step 5: Track error patterns
    if (errorType && !concept.errorPatterns.includes(errorType)) {
      concept.errorPatterns.push(errorType);
    }

    // Step 6: Knowledge graph propagation
    const KnowledgeGraph = require('./knowledgeGraph');
    const propagationResults = KnowledgeGraph.propagateMasteryChange(concept, db);

    // Step 7: Check for recovery mode
    const recentAttempts = db.findAttemptsByUser(userId).filter(a => a.conceptId === concept.id).slice(-5);
    const recentAccuracy = recentAttempts.filter(a => a.isCorrect).length / recentAttempts.length * 100;
    const needsRecovery = recentAccuracy < 40;

    // Step 8: Generate feedback
    const feedback = {
      isCorrect,
      errorType,
      correctAnswer: question.correctAnswer,
      correctAnswerText: question.options[question.correctAnswer],
      concept: {
        name: concept.name,
        mastery: concept.masteryScore,
        confidence: concept.confidenceLevel,
        forgettingProbability: concept.forgettingProbability,
        nextReview: concept.nextReview,
        memoryStrength: concept.memoryStrength,
      },
      needsRecovery,
      recommendation: this.getRecommendation(errorType, concept, needsRecovery),
      propagationResults,
    };

    return feedback;
  }

  static getRecommendation(errorType, concept, needsRecovery) {
    if (needsRecovery) {
      return `Your accuracy in ${concept.name} is below 40%. Activating Recovery Mode — easier questions and concept revision will be added to your plan.`;
    }
    switch (errorType) {
      case 'conceptGap':
        return `You seem to have a fundamental gap in ${concept.name}. Review the core theory before attempting more problems.`;
      case 'speedIssue':
        return `You took too long on this question. Practice timed drills for ${concept.name}.`;
      case 'carelessMistake':
        return `Careless error detected. Slow down and double-check your work in ${concept.name}.`;
      case 'misinterpretation':
        return `You may have misread the question. Practice reading comprehension for ${concept.name} problems.`;
      default:
        return `Great job! Keep practicing ${concept.name} to strengthen your memory.`;
    }
  }

  // Get memory forecast for all concepts
  static getMemoryForecast(examType) {
    const concepts = db.findConceptsByExam(examType);
    return concepts.map(c => ({
      id: c.id,
      name: c.name,
      subject: c.subject,
      memoryStrength: c.memoryStrength,
      forgettingProbability: c.forgettingProbability,
      daysUntilForgotten: this.predictForgettingDays(c.memoryStrength),
      nextReview: c.nextReview,
      lastReviewed: c.lastReviewed,
    })).sort((a, b) => b.forgettingProbability - a.forgettingProbability);
  }
}

module.exports = CognitiveEngine;
