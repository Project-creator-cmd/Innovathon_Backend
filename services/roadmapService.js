import Scholarship from '../models/Scholarship.js';
import { calculateEligibilityScore } from '../utils/eligibilityService.js';

/**
 * Calculate selection probability based on eligibility score and student profile
 */
export const calculateSelectionProbability = (student, scholarship, eligibilityScore) => {
  let probability = eligibilityScore;

  // Bonus for high marks
  const marks = Math.max(student.gpa10 || 0, student.gpa12 || 0);
  if (marks >= 85) {
    probability += 5;
  } else if (marks >= 75) {
    probability += 3;
  }

  // Bonus for low income (higher need)
  const income = student.familyIncome || student.annualIncome || 0;
  if (income < 200000) {
    probability += 5;
  } else if (income < 300000) {
    probability += 3;
  }

  // Penalty for high competition (estimated)
  const amount = scholarship.scholarshipAmount || scholarship.amount || 0;
  if (amount >= 100000) {
    probability -= 10; // High amount = high competition
  } else if (amount >= 50000) {
    probability -= 5;
  }

  // Clamp between 30 and 95
  probability = Math.max(30, Math.min(95, probability));

  return Math.round(probability);
};

/**
 * Check document readiness for a scholarship
 */
export const checkDocumentReadiness = (student, scholarship) => {
  const warnings = [];
  const requiredDocs = scholarship.documentsRequired || [];

  // Check for common required documents
  if (requiredDocs.some(doc => doc.toLowerCase().includes('income'))) {
    // In a real app, check student.documents.incomeCertificate
    // For now, we'll assume it's a warning if income is relevant
    if (student.familyIncome < 500000) {
      warnings.push('Income Certificate required before applying');
    }
  }

  if (requiredDocs.some(doc => doc.toLowerCase().includes('caste') || doc.toLowerCase().includes('category'))) {
    if (student.category !== 'General') {
      warnings.push('Caste/Category Certificate required');
    }
  }

  if (requiredDocs.some(doc => doc.toLowerCase().includes('marks') || doc.toLowerCase().includes('memo'))) {
    warnings.push('Academic Marksheets required');
  }

  return warnings;
};

/**
 * Check if deadline is approaching
 */
export const checkDeadlineAlert = (scholarship) => {
  const today = new Date();
  const deadline = new Date(scholarship.deadline);
  const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

  if (daysLeft <= 5 && daysLeft > 0) {
    return `Apply within ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`;
  }

  return null;
};

/**
 * Find fallback scholarships for rejected applications
 */
export const findFallbackScholarships = async (student, rejectedScholarship) => {
  const today = new Date();
  const threeMonthsLater = new Date(today);
  threeMonthsLater.setMonth(today.getMonth() + 3);
  const sixMonthsLater = new Date(today);
  sixMonthsLater.setMonth(today.getMonth() + 6);

  // Find similar scholarships opening in next 3-6 months
  const fallbacks = await Scholarship.find({
    category: rejectedScholarship.category,
    educationLevel: rejectedScholarship.educationLevel,
    maxIncome: { $gte: student.familyIncome },
    registrationStartDate: {
      $gte: threeMonthsLater,
      $lte: sixMonthsLater
    }
  })
    .limit(2)
    .lean();

  return fallbacks.map(sch => ({
    name: sch.title || sch.name,
    amount: sch.scholarshipAmount || sch.amount,
    expectedOpening: new Date(sch.registrationStartDate).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    })
  }));
};

/**
 * Generate year buckets based on student's current education level
 */
export const generateYearBuckets = (student) => {
  const educationLevel = student.educationLevel?.toLowerCase() || '';
  const buckets = [];

  if (educationLevel.includes('high school')) {
    buckets.push(
      { year: 'High School', stage: 'Current', educationLevels: ['High School'] },
      { year: 'Undergraduate Year 1', stage: 'UG1', educationLevels: ['Undergraduate', 'UG'] },
      { year: 'Undergraduate Year 2', stage: 'UG2', educationLevels: ['Undergraduate', 'UG'] },
      { year: 'Final Year UG', stage: 'UG3', educationLevels: ['Undergraduate', 'UG'] },
      { year: 'Postgraduate', stage: 'PG', educationLevels: ['Postgraduate', 'PG'] },
      { year: 'Research / Abroad', stage: 'Research', educationLevels: ['Doctorate', 'Research'] }
    );
  } else if (educationLevel.includes('undergraduate') || educationLevel.includes('ug')) {
    buckets.push(
      { year: 'Undergraduate (Current)', stage: 'UG', educationLevels: ['Undergraduate', 'UG'] },
      { year: 'Final Year UG', stage: 'UG Final', educationLevels: ['Undergraduate', 'UG'] },
      { year: 'Postgraduate', stage: 'PG', educationLevels: ['Postgraduate', 'PG'] },
      { year: 'Research / Abroad', stage: 'Research', educationLevels: ['Doctorate', 'Research'] }
    );
  } else if (educationLevel.includes('postgraduate') || educationLevel.includes('pg')) {
    buckets.push(
      { year: 'Postgraduate (Current)', stage: 'PG', educationLevels: ['Postgraduate', 'PG'] },
      { year: 'PG Year 2', stage: 'PG2', educationLevels: ['Postgraduate', 'PG'] },
      { year: 'Research / Abroad', stage: 'Research', educationLevels: ['Doctorate', 'Research'] }
    );
  } else if (educationLevel.includes('doctorate')) {
    buckets.push(
      { year: 'Doctorate (Current)', stage: 'Doctorate', educationLevels: ['Doctorate'] },
      { year: 'Research Fellowship', stage: 'Research', educationLevels: ['Doctorate', 'Research'] }
    );
  } else {
    // Default buckets
    buckets.push(
      { year: 'Current Level', stage: 'Current', educationLevels: [student.educationLevel] },
      { year: 'Next Level', stage: 'Next', educationLevels: ['Postgraduate', 'PG'] }
    );
  }

  return buckets;
};

/**
 * Assign scholarships to year buckets
 */
export const assignScholarshipsToBuckets = (buckets, scholarships) => {
  buckets.forEach(bucket => {
    bucket.scholarships = scholarships.filter(sch => {
      const schEduLevel = (sch.educationLevel || '').toLowerCase();
      return bucket.educationLevels.some(level => 
        schEduLevel.includes(level.toLowerCase())
      );
    });

    // Sort by selection probability (descending)
    bucket.scholarships.sort((a, b) => b.selectionProbability - a.selectionProbability);

    // Assign primary and backup
    bucket.scholarships.forEach((sch, index) => {
      if (index < 2) {
        sch.type = 'primary';
      } else if (index === 2) {
        sch.type = 'backup';
      } else {
        sch.type = 'additional';
      }
    });

    // Calculate total estimated funding for this bucket
    bucket.estimatedFunding = bucket.scholarships
      .filter(sch => sch.type === 'primary' || sch.type === 'backup')
      .reduce((sum, sch) => sum + (sch.scholarshipAmount || sch.amount || 0), 0);
  });

  return buckets;
};

/**
 * Generate complete personalized roadmap
 */
export const generatePersonalizedRoadmap = async (student) => {
  // Step 1: Fetch all scholarships
  const allScholarships = await Scholarship.find({})
    .select('title name provider amount scholarshipAmount category educationLevel maxIncome incomeLimit registrationStartDate startDate deadline applicationLink documentsRequired')
    .lean();

  // Step 2: Filter and score scholarships
  const eligibleScholarships = [];

  for (const scholarship of allScholarships) {
    const eligibilityData = calculateEligibilityScore(student, scholarship);

    // Only include if eligibility score >= 50
    if (eligibilityData.score >= 50) {
      const selectionProbability = calculateSelectionProbability(
        student,
        scholarship,
        eligibilityData.score
      );

      const documentWarnings = checkDocumentReadiness(student, scholarship);
      const deadlineAlert = checkDeadlineAlert(scholarship);

      eligibleScholarships.push({
        ...scholarship,
        eligibilityScore: eligibilityData.score,
        eligibilityColor: eligibilityData.color,
        eligibilityReasons: eligibilityData.reasons,
        selectionProbability,
        documentWarnings,
        deadlineAlert,
        whyRecommended: eligibilityData.reasons.filter(r => r.startsWith('✓'))
      });
    }
  }

  // Step 3: Generate year buckets
  const yearBuckets = generateYearBuckets(student);

  // Step 4: Assign scholarships to buckets
  const roadmapBuckets = assignScholarshipsToBuckets(yearBuckets, eligibleScholarships);

  // Step 5: Calculate total estimated funding
  const totalEstimatedFunding = roadmapBuckets.reduce(
    (sum, bucket) => sum + bucket.estimatedFunding,
    0
  );

  // Step 6: Generate summary
  const summary = {
    totalScholarships: eligibleScholarships.length,
    totalEstimatedFunding,
    milestones: roadmapBuckets.length,
    highProbability: eligibleScholarships.filter(s => s.selectionProbability >= 70).length,
    documentWarnings: eligibleScholarships.filter(s => s.documentWarnings.length > 0).length,
    urgentDeadlines: eligibleScholarships.filter(s => s.deadlineAlert).length
  };

  return {
    student: {
      name: student.name,
      educationLevel: student.educationLevel,
      category: student.category,
      income: student.familyIncome
    },
    summary,
    roadmap: roadmapBuckets,
    generatedAt: new Date()
  };
};
