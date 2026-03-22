const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');

function seedData() {
  // Demo user
  const bcrypt = require('bcryptjs');
  const hashedPassword = bcrypt.hashSync('demo123', 10);
  const user = db.createUser({
    name: 'Shashank',
    email: 'shashank@neuroprep.ai',
    password: hashedPassword,
    examType: 'JEE',
    examDate: '2026-06-01',
    studyHoursPerDay: 6,
  });

  // JEE Concepts with dependencies
  const conceptsData = [
    { name: 'Algebra Basics', subject: 'Mathematics', masteryScore: 85, confidenceLevel: 90, memoryStrength: 0.8, easeFactor: 2.5, interval: 10, dependencies: [], examType: 'JEE' },
    { name: 'Quadratic Equations', subject: 'Mathematics', masteryScore: 72, confidenceLevel: 78, memoryStrength: 0.65, easeFactor: 2.3, interval: 7, dependencies: ['Algebra Basics'], examType: 'JEE' },
    { name: 'Trigonometry', subject: 'Mathematics', masteryScore: 60, confidenceLevel: 65, memoryStrength: 0.5, easeFactor: 2.1, interval: 5, dependencies: ['Algebra Basics'], examType: 'JEE' },
    { name: 'Limits', subject: 'Mathematics', masteryScore: 55, confidenceLevel: 60, memoryStrength: 0.45, easeFactor: 2.0, interval: 4, dependencies: ['Algebra Basics', 'Trigonometry'], examType: 'JEE' },
    { name: 'Derivatives', subject: 'Mathematics', masteryScore: 45, confidenceLevel: 50, memoryStrength: 0.35, easeFactor: 1.8, interval: 3, dependencies: ['Limits'], examType: 'JEE' },
    { name: 'Integration', subject: 'Mathematics', masteryScore: 40, confidenceLevel: 70, memoryStrength: 0.3, easeFactor: 1.6, interval: 2, dependencies: ['Derivatives'], examType: 'JEE' },
    { name: 'Differential Equations', subject: 'Mathematics', masteryScore: 30, confidenceLevel: 35, memoryStrength: 0.2, easeFactor: 1.5, interval: 1, dependencies: ['Integration', 'Derivatives'], examType: 'JEE' },
    { name: 'Vectors', subject: 'Mathematics', masteryScore: 65, confidenceLevel: 70, memoryStrength: 0.55, easeFactor: 2.2, interval: 6, dependencies: ['Algebra Basics', 'Trigonometry'], examType: 'JEE' },
    { name: 'Matrices', subject: 'Mathematics', masteryScore: 58, confidenceLevel: 62, memoryStrength: 0.48, easeFactor: 2.0, interval: 5, dependencies: ['Algebra Basics'], examType: 'JEE' },
    { name: 'Probability', subject: 'Mathematics', masteryScore: 70, confidenceLevel: 75, memoryStrength: 0.6, easeFactor: 2.3, interval: 7, dependencies: ['Algebra Basics'], examType: 'JEE' },
    // Physics
    { name: 'Kinematics', subject: 'Physics', masteryScore: 75, confidenceLevel: 80, memoryStrength: 0.7, easeFactor: 2.4, interval: 8, dependencies: [], examType: 'JEE' },
    { name: 'Newton\'s Laws', subject: 'Physics', masteryScore: 68, confidenceLevel: 72, memoryStrength: 0.58, easeFactor: 2.2, interval: 6, dependencies: ['Kinematics'], examType: 'JEE' },
    { name: 'Work Energy Power', subject: 'Physics', masteryScore: 50, confidenceLevel: 55, memoryStrength: 0.4, easeFactor: 1.9, interval: 4, dependencies: ['Newton\'s Laws'], examType: 'JEE' },
    { name: 'Rotational Motion', subject: 'Physics', masteryScore: 35, confidenceLevel: 40, memoryStrength: 0.25, easeFactor: 1.6, interval: 2, dependencies: ['Newton\'s Laws', 'Vectors'], examType: 'JEE' },
    { name: 'Electrostatics', subject: 'Physics', masteryScore: 55, confidenceLevel: 60, memoryStrength: 0.45, easeFactor: 2.0, interval: 5, dependencies: ['Vectors'], examType: 'JEE' },
    { name: 'Current Electricity', subject: 'Physics', masteryScore: 62, confidenceLevel: 68, memoryStrength: 0.52, easeFactor: 2.1, interval: 5, dependencies: ['Electrostatics'], examType: 'JEE' },
    { name: 'Magnetism', subject: 'Physics', masteryScore: 42, confidenceLevel: 48, memoryStrength: 0.32, easeFactor: 1.7, interval: 3, dependencies: ['Current Electricity', 'Vectors'], examType: 'JEE' },
    { name: 'Optics', subject: 'Physics', masteryScore: 60, confidenceLevel: 65, memoryStrength: 0.5, easeFactor: 2.1, interval: 5, dependencies: [], examType: 'JEE' },
    // Chemistry
    { name: 'Atomic Structure', subject: 'Chemistry', masteryScore: 80, confidenceLevel: 85, memoryStrength: 0.75, easeFactor: 2.5, interval: 9, dependencies: [], examType: 'JEE' },
    { name: 'Chemical Bonding', subject: 'Chemistry', masteryScore: 72, confidenceLevel: 78, memoryStrength: 0.63, easeFactor: 2.3, interval: 7, dependencies: ['Atomic Structure'], examType: 'JEE' },
    { name: 'Thermodynamics', subject: 'Chemistry', masteryScore: 48, confidenceLevel: 52, memoryStrength: 0.38, easeFactor: 1.8, interval: 3, dependencies: [], examType: 'JEE' },
    { name: 'Organic Chemistry', subject: 'Chemistry', masteryScore: 38, confidenceLevel: 45, memoryStrength: 0.28, easeFactor: 1.6, interval: 2, dependencies: ['Chemical Bonding'], examType: 'JEE' },
    { name: 'Equilibrium', subject: 'Chemistry', masteryScore: 55, confidenceLevel: 60, memoryStrength: 0.45, easeFactor: 2.0, interval: 5, dependencies: ['Thermodynamics'], examType: 'JEE' },
    { name: 'Electrochemistry', subject: 'Chemistry', masteryScore: 44, confidenceLevel: 50, memoryStrength: 0.34, easeFactor: 1.7, interval: 3, dependencies: ['Thermodynamics', 'Current Electricity'], examType: 'JEE' },
  ];

  const conceptMap = {};
  conceptsData.forEach(c => {
    const now = new Date();
    const lastReviewed = new Date(now.getTime() - (Math.random() * 5 + 1) * 86400000);
    const forgettingProbability = Math.exp(-c.memoryStrength * ((now - lastReviewed) / 86400000));
    const nextReview = new Date(now.getTime() + c.interval * 86400000);

    const concept = {
      id: uuidv4(),
      ...c,
      forgettingProbability: Math.round((1 - forgettingProbability) * 100) / 100,
      lastReviewed: lastReviewed.toISOString(),
      nextReview: nextReview.toISOString(),
      averageTimePerQuestion: Math.floor(Math.random() * 120) + 30,
      errorPatterns: [],
    };
    db.concepts.push(concept);
    conceptMap[c.name] = concept.id;
  });

  // Link dependencies to IDs
  db.concepts.forEach(c => {
    c.dependencyIds = c.dependencies.map(d => conceptMap[d]).filter(Boolean);
  });

  // Questions bank
  const questionBank = [
    // Integration questions
    { conceptName: 'Integration', difficulty: 'easy', type: 'mcq', question: 'What is ∫x dx?', options: ['x²/2 + C', 'x + C', '2x + C', 'x²'], correctAnswer: 0 },
    { conceptName: 'Integration', difficulty: 'medium', type: 'mcq', question: 'Evaluate ∫sin(x) dx', options: ['-cos(x) + C', 'cos(x) + C', '-sin(x) + C', 'sin(x) + C'], correctAnswer: 0 },
    { conceptName: 'Integration', difficulty: 'medium', type: 'mcq', question: 'What is ∫e^x dx?', options: ['e^x + C', 'xe^x + C', 'e^(x+1) + C', 'ln(x) + C'], correctAnswer: 0 },
    { conceptName: 'Integration', difficulty: 'hard', type: 'mcq', question: '∫(1/x) dx = ?', options: ['ln|x| + C', '1/x² + C', '-1/x + C', 'x·ln(x) + C'], correctAnswer: 0 },
    { conceptName: 'Integration', difficulty: 'hard', type: 'mcq', question: 'Evaluate ∫x·e^x dx using integration by parts', options: ['(x-1)e^x + C', 'xe^x + C', '(x+1)e^x + C', 'x²e^x/2 + C'], correctAnswer: 0 },
    // Derivatives
    { conceptName: 'Derivatives', difficulty: 'easy', type: 'mcq', question: 'What is d/dx(x³)?', options: ['3x²', 'x²', '3x', '2x³'], correctAnswer: 0 },
    { conceptName: 'Derivatives', difficulty: 'medium', type: 'mcq', question: 'Find d/dx[sin(x²)]', options: ['2x·cos(x²)', 'cos(x²)', '2x·sin(x²)', '-cos(x²)'], correctAnswer: 0 },
    { conceptName: 'Derivatives', difficulty: 'hard', type: 'mcq', question: 'If f(x) = ln(sin(x)), find f\'(x)', options: ['cot(x)', 'tan(x)', '1/sin(x)', 'cos(x)/x'], correctAnswer: 0 },
    // Kinematics
    { conceptName: 'Kinematics', difficulty: 'easy', type: 'mcq', question: 'A car moves at 60 km/h for 2 hours. Distance = ?', options: ['120 km', '30 km', '62 km', '58 km'], correctAnswer: 0 },
    { conceptName: 'Kinematics', difficulty: 'medium', type: 'mcq', question: 'A ball is thrown upward at 20 m/s. Max height? (g=10)', options: ['20 m', '10 m', '40 m', '15 m'], correctAnswer: 0 },
    // Newton\'s Laws
    { conceptName: 'Newton\'s Laws', difficulty: 'easy', type: 'mcq', question: 'F = ma. If m=5kg, a=3m/s², F = ?', options: ['15 N', '8 N', '2 N', '1.67 N'], correctAnswer: 0 },
    { conceptName: 'Newton\'s Laws', difficulty: 'medium', type: 'mcq', question: 'Two blocks (2kg, 3kg) connected by string on frictionless surface. F=10N on 3kg block. Tension = ?', options: ['4 N', '6 N', '10 N', '5 N'], correctAnswer: 0 },
    // Atomic Structure
    { conceptName: 'Atomic Structure', difficulty: 'easy', type: 'mcq', question: 'The number of electrons in Na⁺ is:', options: ['10', '11', '12', '23'], correctAnswer: 0 },
    { conceptName: 'Atomic Structure', difficulty: 'medium', type: 'mcq', question: 'Which quantum number determines the shape of an orbital?', options: ['l (azimuthal)', 'n (principal)', 'ml (magnetic)', 'ms (spin)'], correctAnswer: 0 },
    // Quadratic Equations
    { conceptName: 'Quadratic Equations', difficulty: 'easy', type: 'mcq', question: 'Roots of x² - 5x + 6 = 0?', options: ['2 and 3', '1 and 6', '-2 and -3', '5 and 1'], correctAnswer: 0 },
    { conceptName: 'Quadratic Equations', difficulty: 'medium', type: 'mcq', question: 'If discriminant < 0, roots are:', options: ['Complex', 'Real and equal', 'Real and distinct', 'Zero'], correctAnswer: 0 },
    // Trigonometry
    { conceptName: 'Trigonometry', difficulty: 'easy', type: 'mcq', question: 'sin²θ + cos²θ = ?', options: ['1', '0', '2', 'sinθ'], correctAnswer: 0 },
    { conceptName: 'Trigonometry', difficulty: 'medium', type: 'mcq', question: 'Value of sin(60°)?', options: ['√3/2', '1/2', '1/√2', '1'], correctAnswer: 0 },
    // Organic Chemistry
    { conceptName: 'Organic Chemistry', difficulty: 'easy', type: 'mcq', question: 'IUPAC name of CH₃-CH₂-OH?', options: ['Ethanol', 'Methanol', 'Propanol', 'Butanol'], correctAnswer: 0 },
    { conceptName: 'Organic Chemistry', difficulty: 'medium', type: 'mcq', question: 'Which is more acidic: ethanol or phenol?', options: ['Phenol', 'Ethanol', 'Both equal', 'Neither'], correctAnswer: 0 },
    // Limits
    { conceptName: 'Limits', difficulty: 'easy', type: 'mcq', question: 'lim(x→0) sin(x)/x = ?', options: ['1', '0', '∞', 'undefined'], correctAnswer: 0 },
    { conceptName: 'Limits', difficulty: 'medium', type: 'mcq', question: 'lim(x→∞) (1 + 1/x)^x = ?', options: ['e', '1', '∞', '0'], correctAnswer: 0 },
    // Thermodynamics
    { conceptName: 'Thermodynamics', difficulty: 'easy', type: 'mcq', question: 'ΔG = ΔH - TΔS. If ΔH < 0 and ΔS > 0, reaction is:', options: ['Always spontaneous', 'Never spontaneous', 'Depends on T', 'At equilibrium'], correctAnswer: 0 },
    // Electrostatics
    { conceptName: 'Electrostatics', difficulty: 'medium', type: 'mcq', question: 'Coulomb force between charges q₁ and q₂ at distance r is proportional to:', options: ['1/r²', '1/r', 'r²', 'r'], correctAnswer: 0 },
    // Optics
    { conceptName: 'Optics', difficulty: 'easy', type: 'mcq', question: 'Speed of light in vacuum is approximately:', options: ['3×10⁸ m/s', '3×10⁶ m/s', '3×10¹⁰ m/s', '3×10⁴ m/s'], correctAnswer: 0 },
  ];

  questionBank.forEach(q => {
    const concept = db.concepts.find(c => c.name === q.conceptName);
    if (concept) {
      db.questions.push({
        id: uuidv4(),
        conceptId: concept.id,
        conceptName: q.conceptName,
        difficulty: q.difficulty,
        type: q.type,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
      });
    }
  });

  // Demo attempts for history
  const integrationConcept = db.concepts.find(c => c.name === 'Integration');
  const derivativesConcept = db.concepts.find(c => c.name === 'Derivatives');
  if (integrationConcept) {
    const iQuestions = db.findQuestionsByConcept(integrationConcept.id);
    if (iQuestions.length > 0) {
      db.createAttempt({ userId: user.id, questionId: iQuestions[0].id, conceptId: integrationConcept.id, selectedAnswer: 1, isCorrect: false, timeTaken: 45, errorType: 'conceptGap' });
      db.createAttempt({ userId: user.id, questionId: iQuestions[1]?.id || iQuestions[0].id, conceptId: integrationConcept.id, selectedAnswer: 0, isCorrect: true, timeTaken: 30, errorType: null });
      db.createAttempt({ userId: user.id, questionId: iQuestions[2]?.id || iQuestions[0].id, conceptId: integrationConcept.id, selectedAnswer: 2, isCorrect: false, timeTaken: 15, errorType: 'carelessMistake' });
    }
    integrationConcept.errorPatterns = ['conceptGap', 'carelessMistake'];
  }

  // Study sessions
  db.createSession({ userId: user.id, conceptId: integrationConcept?.id, timeSpent: 45, accuracy: 33 });
  db.createSession({ userId: user.id, conceptId: derivativesConcept?.id, timeSpent: 60, accuracy: 67 });

  console.log(`✅ Seeded ${db.users.length} user, ${db.concepts.length} concepts, ${db.questions.length} questions`);
  return user;
}

module.exports = seedData;
