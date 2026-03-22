const db = require('../models/db');

class AITutor {
  // Simulated RAG-based tutor responses
  static async askQuestion(query, examType = 'JEE') {
    const lowerQuery = query.toLowerCase();

    // Find relevant concepts
    const concepts = db.findConceptsByExam(examType);
    const relevantConcept = concepts.find(c =>
      lowerQuery.includes(c.name.toLowerCase())
    );

    // Knowledge base for common topics
    const knowledgeBase = {
      'integration': {
        explanation: `**Integration** is the reverse process of differentiation. It helps find the area under a curve, total accumulation, or antiderivative of a function.\n\n**Key Formulas:**\n- ∫xⁿ dx = xⁿ⁺¹/(n+1) + C\n- ∫sin(x) dx = -cos(x) + C\n- ∫cos(x) dx = sin(x) + C\n- ∫eˣ dx = eˣ + C\n- ∫(1/x) dx = ln|x| + C\n\n**Methods:**\n1. **Substitution** — Replace complex parts with a single variable\n2. **Integration by parts** — ∫u·dv = u·v - ∫v·du\n3. **Partial fractions** — Break rational functions into simpler parts\n\n**Tip:** Always check your answer by differentiating it back!`,
        sources: ['NCERT Mathematics Class 12, Chapter 7', 'HC Verma Calculus Concepts', 'Previous Year JEE Main 2023 Q14'],
      },
      'derivative': {
        explanation: `**Derivatives** measure the rate of change of a function. If y = f(x), then dy/dx gives the instantaneous rate of change.\n\n**Key Rules:**\n- Power Rule: d/dx(xⁿ) = nxⁿ⁻¹\n- Chain Rule: d/dx[f(g(x))] = f'(g(x)) · g'(x)\n- Product Rule: d/dx(uv) = u'v + uv'\n- Quotient Rule: d/dx(u/v) = (u'v - uv')/v²\n\n**Applications:**\n- Finding maxima and minima\n- Rate of change problems\n- Curve sketching\n- Taylor/Maclaurin series`,
        sources: ['NCERT Mathematics Class 12, Chapter 5-6', 'Cengage Calculus', 'JEE Advanced 2022 Paper 1'],
      },
      'newton': {
        explanation: `**Newton's Laws of Motion:**\n\n**1st Law (Inertia):** A body at rest stays at rest; a body in motion stays in motion unless acted upon by an external force.\n\n**2nd Law:** F = ma — Force equals mass times acceleration.\n\n**3rd Law:** Every action has an equal and opposite reaction.\n\n**Problem-Solving Strategy:**\n1. Draw a Free Body Diagram (FBD)\n2. Identify all forces\n3. Choose coordinate axes\n4. Apply F = ma along each axis\n5. Solve the equations`,
        sources: ['HC Verma, Concepts of Physics Vol 1', 'NCERT Physics Class 11, Ch 5', 'JEE Main 2024 Physics'],
      },
      'organic': {
        explanation: `**Organic Chemistry** deals with carbon compounds.\n\n**Key Concepts:**\n- **IUPAC Nomenclature** — Systematic naming of compounds\n- **Isomerism** — Same formula, different structures\n- **Reaction Mechanisms** — SN1, SN2, E1, E2\n- **Named Reactions** — Wurtz, Aldol, Cannizzaro, Grignard\n\n**Tips for JEE:**\n1. Master the electron-pushing mechanism\n2. Understand acidic/basic strength trends\n3. Practice GOC (General Organic Chemistry) thoroughly\n4. Learn named reactions with mechanisms, not just products`,
        sources: ['Morrison Boyd Organic Chemistry', 'NCERT Chemistry Class 12', 'MS Chouhan Organic Problems'],
      },
    };

    // Find best matching topic
    let response = null;
    for (const [key, value] of Object.entries(knowledgeBase)) {
      if (lowerQuery.includes(key)) {
        response = value;
        break;
      }
    }

    // Default response if no match
    if (!response) {
      response = {
        explanation: `Great question! Here's what I know about this topic:\n\nBased on your exam preparation for ${examType}, this concept is important. I recommend:\n\n1. **Review the NCERT textbook** for the fundamental theory\n2. **Practice problems** — start with easy ones and progress to JEE-level\n3. **Watch video lectures** from trusted sources\n4. **Solve previous year questions** related to this topic\n\n${relevantConcept ? `Your current mastery in ${relevantConcept.name} is ${relevantConcept.masteryScore}%. ${relevantConcept.masteryScore < 50 ? 'Focus on fundamentals first.' : 'Try harder problems to push to 80%+.'}` : ''}`,
        sources: ['NCERT Textbook', 'Previous Year Question Papers', 'Reference Books'],
      };
    }

    // Add concept context if available
    if (relevantConcept) {
      response.conceptContext = {
        name: relevantConcept.name,
        mastery: relevantConcept.masteryScore,
        confidence: relevantConcept.confidenceLevel,
        suggestion: relevantConcept.masteryScore < 40
          ? 'Your mastery is low. Let me start with the basics.'
          : relevantConcept.masteryScore < 70
          ? 'You have a moderate understanding. Let me fill in the gaps.'
          : 'You know this well! Let me share advanced insights.',
      };
    }

    return {
      query,
      response: response.explanation,
      sources: response.sources,
      conceptContext: response.conceptContext || null,
      timestamp: new Date().toISOString(),
    };
  }
}

module.exports = AITutor;
