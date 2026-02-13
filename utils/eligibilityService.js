/**
 * Calculate eligibility score for a student and scholarship (NEW SCORING SYSTEM)
 * Category: 30%
 * Education: 30%
 * Income: 20%
 * Marks: 20%
 * Total: 100%
 */
export const calculateEligibilityScore = (student, scholarship) => {
  let score = 0;
  const reasons = [];

  // Normalize fields
  const studentCategory = student.category?.toLowerCase().trim();
  const studentEducation = student.educationLevel?.toLowerCase().trim();
  const studentIncome = Number(student.familyIncome || student.annualIncome || 0);
  const studentState = (student.domicileState || student.state)?.toLowerCase().trim();
  const studentMarks = Math.max(student.gpa10 || 0, student.gpa12 || 0);

  const schCategories = scholarship.category?.toLowerCase().split(/[,/]/).map(c => c.trim()) || [];
  const schEducationLevels = scholarship.educationLevel?.toLowerCase().split(/[,/]/).map(e => e.trim()) || [];
  const schMaxIncome = Number(scholarship.maxIncome || scholarship.incomeLimit || Infinity);
  const schState = scholarship.state?.toLowerCase().trim();

  // CATEGORY MATCH (30 points)
  const categoryMatch =
    schCategories.includes('all') ||
    schCategories.includes('all categories') ||
    schCategories.includes('general') ||
    schCategories.includes(studentCategory);

  if (categoryMatch) {
    score += 30;
    reasons.push('✓ Category criteria met');
  } else {
    reasons.push(`✗ Category mismatch (requires ${scholarship.category})`);
  }

  // EDUCATION MATCH (30 points)
  // Normalize student education to multiple possible formats
  const studentEducationVariants = [];
  
  if (studentEducation === 'undergraduate') {
    studentEducationVariants.push('undergraduate', 'ug', 'under graduate', 'graduation');
  } else if (studentEducation === 'postgraduate') {
    studentEducationVariants.push('postgraduate', 'pg', 'post graduate', 'post-graduate');
  } else if (studentEducation === 'diploma') {
    studentEducationVariants.push('diploma', 'polytechnic');
  } else if (studentEducation === 'phd') {
    studentEducationVariants.push('phd', 'doctorate', 'doctoral');
  } else if (studentEducation.includes('intermediate')) {
    studentEducationVariants.push(studentEducation, 'class 11', 'class 12', '11', '12', 'intermediate');
  } else if (studentEducation.includes('class')) {
    // Extract class number (e.g., "6th Class" -> "6", "class 6")
    const classNum = studentEducation.match(/\d+/)?.[0];
    if (classNum) {
      studentEducationVariants.push(studentEducation, `class ${classNum}`, classNum);
    }
  } else {
    studentEducationVariants.push(studentEducation);
  }

  // Check if any scholarship education level matches any student variant
  let educationMatch = false;
  
  for (const schLevel of schEducationLevels) {
    // Check for "all" or exact match
    if (schLevel === 'all' || schLevel === 'all levels') {
      educationMatch = true;
      break;
    }
    
    // Check if scholarship level contains any student variant
    for (const variant of studentEducationVariants) {
      if (schLevel.includes(variant)) {
        educationMatch = true;
        break;
      }
    }
    
    // Check for range patterns like "Class 11 to PG"
    if (schLevel.includes('to') || schLevel.includes('-')) {
      // If scholarship says "Class X to PG" or "UG to PG", check if student qualifies
      if ((schLevel.includes('ug') || schLevel.includes('undergraduate')) && 
          (studentEducation === 'undergraduate' || studentEducation === 'postgraduate')) {
        educationMatch = true;
        break;
      }
      if (schLevel.includes('pg') || schLevel.includes('postgraduate')) {
        if (studentEducation === 'postgraduate') {
          educationMatch = true;
          break;
        }
      }
    }
    
    if (educationMatch) break;
  }

  if (educationMatch) {
    score += 30;
    reasons.push('✓ Education level matches');
  } else {
    reasons.push(`✗ Education mismatch (requires ${scholarship.educationLevel})`);
  }

  // INCOME MATCH (20 points)
  const incomeMatch =
    !isNaN(studentIncome) &&
    !isNaN(schMaxIncome) &&
    studentIncome <= schMaxIncome;

  if (incomeMatch) {
    score += 20;
    reasons.push(`✓ Income within limit (₹${schMaxIncome.toLocaleString('en-IN')})`);
  } else {
    reasons.push(`✗ Income exceeds limit (₹${schMaxIncome.toLocaleString('en-IN')})`);
  }

  // MARKS MATCH (20 points)
  // Award points based on marks percentage
  if (studentMarks >= 90) {
    score += 20;
    reasons.push('✓ Excellent academic performance (90%+)');
  } else if (studentMarks >= 75) {
    score += 15;
    reasons.push('✓ Good academic performance (75%+)');
  } else if (studentMarks >= 60) {
    score += 10;
    reasons.push('✓ Satisfactory academic performance (60%+)');
  } else if (studentMarks >= 50) {
    score += 5;
    reasons.push('⚠ Minimum academic performance (50%+)');
  } else {
    reasons.push('✗ Academic performance below typical requirements');
  }

  // STATE MATCH (Bonus - doesn't affect score but noted)
  const stateMatch =
    !schState ||
    schState === 'all india' ||
    schState === 'all' ||
    schState === studentState;

  if (stateMatch) {
    reasons.push('✓ State/domicile criteria met');
  } else {
    reasons.push(`⚠ State preference: ${scholarship.state}`);
  }

  return {
    score: Math.round(score),
    matchPercentage: Math.round(score),
    isEligible: score >= 70,
    reasons,
    color: score >= 75 ? 'green' : score >= 50 ? 'yellow' : 'red'
  };
};

/**
 * Calculate eligibility score for a student and scholarship
 * Score >= 70: Eligible
 * Score 40-69: Partially Eligible
 * Score < 40: Not Eligible
 * @deprecated Use calculateEligibilityScore instead
 */
export const calculateEligibility = (student, scholarship) => {
  let score = 0;
  const reasons = [];

  // Income check (25 points)
  const studentIncome = student.familyIncome || student.annualIncome || 0;
  const incomeLimit = scholarship.incomeLimit || scholarship.maxIncome || Infinity;
  
  if (studentIncome <= incomeLimit) {
    score += 25;
    reasons.push('Income criteria met');
  } else {
    reasons.push(`Income exceeds limit (₹${incomeLimit.toLocaleString()})`);
  }

  // Category check (20 points)
  const scholarshipCategory = scholarship.category || 'All';
  if (scholarshipCategory === 'All' || scholarshipCategory === 'General' || student.category === scholarshipCategory) {
    score += 20;
    reasons.push('Category criteria met');
  } else {
    reasons.push(`Category mismatch (requires ${scholarshipCategory})`);
  }

  // Gender check (15 points)
  const scholarshipGender = scholarship.gender || 'All';
  if (scholarshipGender === 'All' || student.gender === scholarshipGender) {
    score += 15;
    reasons.push('Gender criteria met');
  } else {
    reasons.push(`Gender mismatch (requires ${scholarshipGender})`);
  }

  // Education level check (25 points)
  if (student.educationLevel === scholarship.educationLevel) {
    score += 25;
    reasons.push('Education level matches');
  } else {
    reasons.push(`Education level mismatch (requires ${scholarship.educationLevel})`);
  }

  // State/Domicile check (15 points)
  const scholarshipState = scholarship.state || 'All India';
  const studentState = student.domicileState || student.state;
  
  if (scholarshipState === 'All India' || scholarshipState === 'All' || studentState === scholarshipState) {
    score += 15;
    reasons.push('State criteria met');
  } else {
    reasons.push(`State mismatch (requires ${scholarshipState})`);
  }

  // Determine eligibility status
  let eligibilityStatus;
  if (score >= 70) {
    eligibilityStatus = 'Eligible';
  } else if (score >= 40) {
    eligibilityStatus = 'Partially Eligible';
  } else {
    eligibilityStatus = 'Not Eligible';
  }

  return {
    score,
    matchPercentage: score,
    eligibilityStatus,
    reasons,
    isEligible: score >= 70
  };
};

/**
 * Filter scholarships by eligibility
 */
export const filterEligibleScholarships = (student, scholarships) => {
  return scholarships
    .map(scholarship => {
      const eligibility = calculateEligibility(student, scholarship);
      return {
        ...scholarship.toObject(),
        eligibility
      };
    })
    .filter(item => item.eligibility.isEligible)
    .sort((a, b) => b.eligibility.score - a.eligibility.score);
};

/**
 * OPTIMIZED: Check if student is eligible for scholarship (lean version)
 * Returns boolean only, no scoring
 */
export const isEligibleForScholarship = (student, scholarship) => {
  // Normalize student fields
  const studentCategory = student.category?.toLowerCase().trim();
  const studentEducation = student.educationLevel?.toLowerCase().trim();
  const studentIncome = Number(student.familyIncome || student.annualIncome || 0);
  const studentState = (student.domicileState || student.state)?.toLowerCase().trim();

  // Normalize scholarship fields
  const schCategories = scholarship.category?.toLowerCase().split(/[,/]/).map(c => c.trim()) || [];
  const schEducationLevels = scholarship.educationLevel?.toLowerCase().split(/[,/]/).map(e => e.trim()) || [];
  const schMaxIncome = Number(scholarship.maxIncome || scholarship.incomeLimit || Infinity);
  const schState = scholarship.state?.toLowerCase().trim();

  // CATEGORY MATCH
  const categoryMatch =
    schCategories.includes('all') ||
    schCategories.includes('all categories') ||
    schCategories.includes('general') ||
    schCategories.includes(studentCategory);

  if (!categoryMatch) return false;

  // EDUCATION MATCH (normalize UG/PG and handle variants)
  // Normalize student education to multiple possible formats
  const studentEducationVariants = [];
  
  if (studentEducation === 'undergraduate') {
    studentEducationVariants.push('undergraduate', 'ug', 'under graduate', 'graduation');
  } else if (studentEducation === 'postgraduate') {
    studentEducationVariants.push('postgraduate', 'pg', 'post graduate', 'post-graduate');
  } else if (studentEducation === 'diploma') {
    studentEducationVariants.push('diploma', 'polytechnic');
  } else if (studentEducation === 'phd') {
    studentEducationVariants.push('phd', 'doctorate', 'doctoral');
  } else if (studentEducation.includes('intermediate')) {
    studentEducationVariants.push(studentEducation, 'class 11', 'class 12', '11', '12', 'intermediate');
  } else if (studentEducation.includes('class')) {
    // Extract class number (e.g., "6th Class" -> "6", "class 6")
    const classNum = studentEducation.match(/\d+/)?.[0];
    if (classNum) {
      studentEducationVariants.push(studentEducation, `class ${classNum}`, classNum);
    }
  } else {
    studentEducationVariants.push(studentEducation);
  }

  // Check if any scholarship education level matches any student variant
  let educationMatch = false;
  
  for (const schLevel of schEducationLevels) {
    // Check for "all" or exact match
    if (schLevel === 'all' || schLevel === 'all levels') {
      educationMatch = true;
      break;
    }
    
    // Check if scholarship level contains any student variant
    for (const variant of studentEducationVariants) {
      if (schLevel.includes(variant)) {
        educationMatch = true;
        break;
      }
    }
    
    // Check for range patterns like "Class 11 to PG"
    if (schLevel.includes('to') || schLevel.includes('-')) {
      // If scholarship says "Class X to PG" or "UG to PG", check if student qualifies
      if ((schLevel.includes('ug') || schLevel.includes('undergraduate')) && 
          (studentEducation === 'undergraduate' || studentEducation === 'postgraduate')) {
        educationMatch = true;
        break;
      }
      if (schLevel.includes('pg') || schLevel.includes('postgraduate')) {
        if (studentEducation === 'postgraduate') {
          educationMatch = true;
          break;
        }
      }
    }
    
    if (educationMatch) break;
  }

  if (!educationMatch) return false;

  // INCOME MATCH
  const incomeMatch =
    !isNaN(studentIncome) &&
    !isNaN(schMaxIncome) &&
    studentIncome <= schMaxIncome;

  if (!incomeMatch) return false;

  // STATE MATCH
  const stateMatch =
    !schState ||
    schState === 'all india' ||
    schState === 'all' ||
    schState === studentState;

  if (!stateMatch) return false;

  return true;
};

/**
 * OPTIMIZED: Filter eligible scholarships with lean queries
 * Returns scholarships divided by status (live/upcoming/closed)
 */
export const filterEligibleScholarshipsOptimized = (student, scholarships) => {
  const today = new Date();
  const live = [];
  const upcoming = [];
  const closed = [];

  scholarships.forEach((sch) => {
    // Check eligibility first
    if (!isEligibleForScholarship(student, sch)) {
      return; // Skip ineligible scholarships
    }

    // Calculate status
    const registrationStart = new Date(sch.registrationStartDate || sch.startDate);
    const deadline = new Date(sch.deadline);

    if (today < registrationStart) {
      upcoming.push(sch);
    } else if (today >= registrationStart && today <= deadline) {
      live.push(sch);
    } else {
      closed.push(sch);
    }
  });

  // Sort each section
  live.sort((a, b) => new Date(a.deadline) - new Date(b.deadline)); // Nearest deadline first
  upcoming.sort((a, b) => new Date(a.registrationStartDate) - new Date(b.registrationStartDate)); // Nearest start first
  closed.sort((a, b) => new Date(b.deadline) - new Date(a.deadline)); // Most recently closed first

  return { live, upcoming, closed };
};

/**
 * Calculate dynamic scholarship status based on dates
 */
export const calculateScholarshipStatus = (scholarship) => {
  const today = new Date();
  const registrationStart = new Date(scholarship.registrationStartDate || scholarship.startDate);
  const deadline = new Date(scholarship.deadline);

  if (today < registrationStart) {
    return 'upcoming';
  } else if (today >= registrationStart && today <= deadline) {
    return 'live';
  } else {
    return 'closed';
  }
};

/**
 * Update scholarship status based on deadline
 * @deprecated Use calculateScholarshipStatus instead
 */
export const updateScholarshipStatus = (scholarship) => {
  return calculateScholarshipStatus(scholarship);
};
