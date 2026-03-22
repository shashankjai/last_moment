const db = require('../models/db');

class KnowledgeGraph {
  // Get the full dependency graph for an exam type
  static getGraph(examType) {
    const concepts = db.findConceptsByExam(examType);
    const nodes = concepts.map(c => ({
      id: c.id,
      name: c.name,
      subject: c.subject,
      mastery: c.masteryScore,
      confidence: c.confidenceLevel,
      status: c.masteryScore >= 70 ? 'strong' : c.masteryScore >= 40 ? 'moderate' : 'weak',
      dependencies: c.dependencyIds || [],
    }));

    const edges = [];
    concepts.forEach(c => {
      (c.dependencyIds || []).forEach(depId => {
        edges.push({ from: depId, to: c.id });
      });
    });

    return { nodes, edges };
  }

  // Propagate mastery changes through dependent concepts
  static propagateMasteryChange(updatedConcept) {
    const results = [];
    const affected = db.concepts.filter(c =>
      (c.dependencyIds || []).includes(updatedConcept.id)
    );

    affected.forEach(dep => {
      // dependent mastery = actual mastery × 0.8 (capped at current mastery)
      const propagatedEffect = updatedConcept.masteryScore * 0.8;
      if (propagatedEffect < dep.masteryScore) {
        const oldMastery = dep.masteryScore;
        dep.masteryScore = Math.round(Math.max(propagatedEffect, dep.masteryScore * 0.85));
        results.push({
          concept: dep.name,
          oldMastery,
          newMastery: dep.masteryScore,
          reason: `Dependency ${updatedConcept.name} mastery is ${updatedConcept.masteryScore}%`,
        });
      }
    });

    return results;
  }

  // Find knowledge gaps — concepts where prerequisites are weak
  static findKnowledgeGaps(examType) {
    const concepts = db.findConceptsByExam(examType);
    const gaps = [];

    concepts.forEach(c => {
      (c.dependencyIds || []).forEach(depId => {
        const dep = db.findConcept(depId);
        if (dep && dep.masteryScore < 50) {
          gaps.push({
            concept: c.name,
            blockedBy: dep.name,
            prerequisiteMastery: dep.masteryScore,
            impact: `${c.name} mastery (${c.masteryScore}%) is limited by weak ${dep.name} (${dep.masteryScore}%)`,
          });
        }
      });
    });

    return gaps.sort((a, b) => a.prerequisiteMastery - b.prerequisiteMastery);
  }

  // Get concepts that need immediate attention
  static getCriticalPath(examType) {
    const concepts = db.findConceptsByExam(examType);
    return concepts
      .filter(c => c.masteryScore < 50)
      .sort((a, b) => a.masteryScore - b.masteryScore)
      .map(c => ({
        id: c.id,
        name: c.name,
        subject: c.subject,
        mastery: c.masteryScore,
        dependents: db.concepts.filter(d => (d.dependencyIds || []).includes(c.id)).map(d => d.name),
      }));
  }
}

module.exports = KnowledgeGraph;
