// Scam detection utility for scholarships
export const detectScamIndicators = (scholarship) => {
  const flags = [];
  let trustScore = 100;

  // Check for suspicious keywords in name
  const scamKeywords = ['guaranteed', 'instant', 'no documents', 'pay first', 'fee required', 'lottery'];
  const nameLower = scholarship.name.toLowerCase();
  
  scamKeywords.forEach(keyword => {
    if (nameLower.includes(keyword)) {
      flags.push(`Suspicious keyword: "${keyword}"`);
      trustScore -= 20;
    }
  });

  // Check apply_link domain
  const suspiciousDomains = ['.tk', '.ml', '.ga', '.cf', '.gq', 'bit.ly', 'tinyurl'];
  const linkLower = scholarship.apply_link.toLowerCase();
  
  suspiciousDomains.forEach(domain => {
    if (linkLower.includes(domain)) {
      flags.push(`Suspicious domain: ${domain}`);
      trustScore -= 25;
    }
  });

  // Check for HTTPS
  if (!scholarship.apply_link.startsWith('https://')) {
    flags.push('Not using secure HTTPS connection');
    trustScore -= 15;
  }

  // Check for unrealistic amounts
  if (scholarship.scholarshipAmount > 500000) {
    flags.push('Unusually high scholarship amount');
    trustScore -= 10;
  }

  // Check for government/trusted domains
  const trustedDomains = ['.gov.in', '.edu', '.ac.in', 'scholarships.gov.in', '.nic.in'];
  const isTrusted = trustedDomains.some(domain => linkLower.includes(domain));
  
  if (isTrusted) {
    flags.push('✓ Verified government/educational domain');
    trustScore = Math.min(100, trustScore + 20);
  }

  // Ensure score is within bounds
  trustScore = Math.max(0, Math.min(100, trustScore));

  return {
    trustScore,
    scamFlags: flags,
    verified: isTrusted,
    isSafe: trustScore >= 70
  };
};

// Calculate difficulty level based on requirements
export const calculateDifficultyLevel = (scholarship) => {
  let difficultyPoints = 0;

  // More documents = harder
  if (scholarship.documentsRequired.length > 5) difficultyPoints += 2;
  else if (scholarship.documentsRequired.length > 3) difficultyPoints += 1;

  // More eligibility rules = harder
  if (scholarship.eligibilityRules.length > 4) difficultyPoints += 2;
  else if (scholarship.eligibilityRules.length > 2) difficultyPoints += 1;

  // Income restrictions
  if (scholarship.maxIncome < 300000) difficultyPoints += 1;

  if (difficultyPoints >= 4) return 'Hard';
  if (difficultyPoints >= 2) return 'Medium';
  return 'Easy';
};

// Estimate time to complete application
export const estimateCompletionTime = (scholarship) => {
  const baseTime = 20; // minutes
  const docTime = scholarship.documentsRequired.length * 5;
  const formTime = scholarship.eligibilityRules.length * 3;

  const totalMinutes = baseTime + docTime + formTime;

  if (totalMinutes < 30) return '15-30 minutes';
  if (totalMinutes < 45) return '30-45 minutes';
  if (totalMinutes < 60) return '45-60 minutes';
  return '60+ minutes';
};
