import Scholarship from '../models/Scholarship.js';
import User from '../models/User.js';
import { isEligibleForScholarship } from '../utils/eligibilityService.js';

/**
 * Generate career paths based on student's education level
 */
const generateCareerPaths = (educationLevel) => {
  const level = educationLevel?.toLowerCase() || '';

  if (level.includes('high school') || level.includes('12th') || level.includes('class 12')) {
    return [
      { title: 'Engineering', nextStep: 'B.Tech / JEE', icon: '⚙️' },
      { title: 'Medical', nextStep: 'MBBS / NEET', icon: '🏥' },
      { title: 'Law', nextStep: 'CLAT / Law Degree', icon: '⚖️' },
      { title: 'Design', nextStep: 'NIFT / Design Degree', icon: '🎨' },
      { title: 'Government Exams', nextStep: 'SSC / State Exams', icon: '📋' },
      { title: 'Study Abroad', nextStep: 'SAT / IELTS', icon: '✈️' }
    ];
  }

  if (level.includes('undergraduate') || level.includes('ug') || level.includes('bachelor')) {
    return [
      { title: 'MBA', nextStep: 'CAT / Management Degree', icon: '💼' },
      { title: 'Engineering', nextStep: 'M.Tech / GATE', icon: '⚙️' },
      { title: 'Study Abroad', nextStep: 'GRE / IELTS / TOEFL', icon: '✈️' },
      { title: 'PhD', nextStep: 'Research & Entrance Exam', icon: '🎓' },
      { title: 'Government Exams', nextStep: 'UPSC / State PSC', icon: '📋' },
      { title: 'Startup', nextStep: 'Entrepreneurship Programs', icon: '🚀' }
    ];
  }

  if (level.includes('postgraduate') || level.includes('pg') || level.includes('master')) {
    return [
      { title: 'PhD', nextStep: 'Doctoral Research', icon: '🎓' },
      { title: 'Study Abroad', nextStep: 'International PhD / Research', icon: '✈️' },
      { title: 'Research', nextStep: 'Post-Doctoral Fellowship', icon: '🔬' },
      { title: 'Teaching', nextStep: 'NET / Academic Career', icon: '👨‍🏫' },
      { title: 'Startup', nextStep: 'Advanced Entrepreneurship', icon: '🚀' }
    ];
  }

  if (level.includes('doctorate') || level.includes('phd')) {
    return [
      { title: 'Research', nextStep: 'Post-Doctoral Research', icon: '🔬' },
      { title: 'Study Abroad', nextStep: 'International Research', icon: '✈️' },
      { title: 'Teaching', nextStep: 'Professor / Academic', icon: '👨‍🏫' },
      { title: 'Startup', nextStep: 'Research-based Ventures', icon: '🚀' }
    ];
  }

  // Default paths
  return [
    { title: 'General', nextStep: 'Various Opportunities', icon: '📚' },
    { title: 'Study Abroad', nextStep: 'International Education', icon: '✈️' },
    { title: 'Government Exams', nextStep: 'Competitive Exams', icon: '📋' }
  ];
};

// @desc    Get career roadmap for logged-in student
// @route   GET /api/roadmap
// @access  Private
export const getCareerRoadmap = async (req, res) => {
  try {
    // Get logged-in student
    const student = await User.findById(req.user._id).lean();

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Generate career paths based on education level
    const careerPaths = generateCareerPaths(student.educationLevel);

    // Fetch all scholarships
    const allScholarships = await Scholarship.find({}).lean();

    // For each career path, count eligible scholarships
    const roadmapWithCounts = careerPaths.map(path => {
      // Filter scholarships by career path
      const pathScholarships = allScholarships.filter(scholarship => {
        // Match career path (case-insensitive)
        const schCareerPath = (scholarship.careerPath || 'General').toLowerCase();
        const pathTitle = path.title.toLowerCase();
        
        return schCareerPath === pathTitle || schCareerPath === 'general';
      });

      // Filter by eligibility
      const eligibleScholarships = pathScholarships.filter(scholarship =>
        isEligibleForScholarship(student, scholarship)
      );

      return {
        ...path,
        scholarshipCount: eligibleScholarships.length,
        totalScholarships: pathScholarships.length
      };
    });

    res.json({
      studentName: student.name,
      educationLevel: student.educationLevel,
      careerPaths: roadmapWithCounts
    });
  } catch (error) {
    console.error('Error generating roadmap:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get scholarships for specific career path
// @route   GET /api/roadmap/:careerPath
// @access  Private
export const getCareerPathScholarships = async (req, res) => {
  try {
    const { careerPath } = req.params;
    
    // Get logged-in student
    const student = await User.findById(req.user._id).lean();

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Fetch scholarships for this career path
    const allScholarships = await Scholarship.find({}).lean();

    // Filter by career path
    const pathScholarships = allScholarships.filter(scholarship => {
      const schCareerPath = (scholarship.careerPath || 'General').toLowerCase();
      const targetPath = careerPath.toLowerCase();
      
      return schCareerPath === targetPath || schCareerPath === 'general';
    });

    // Filter by eligibility
    const eligibleScholarships = pathScholarships.filter(scholarship =>
      isEligibleForScholarship(student, scholarship)
    );

    // Add eligibility scores
    const scholarshipsWithScores = eligibleScholarships.map(scholarship => {
      const amount = scholarship.scholarshipAmount || scholarship.amount || 0;
      return {
        ...scholarship,
        displayAmount: amount
      };
    });

    // Sort by amount (descending)
    scholarshipsWithScores.sort((a, b) => b.displayAmount - a.displayAmount);

    res.json({
      careerPath,
      scholarships: scholarshipsWithScores,
      count: scholarshipsWithScores.length
    });
  } catch (error) {
    console.error('Error fetching career path scholarships:', error);
    res.status(500).json({ message: error.message });
  }
};

// Legacy functions (keeping for backward compatibility)
export const generateRoadmap = async (req, res) => {
  // Redirect to new implementation
  return getCareerRoadmap(req, res);
};

export const getUserRoadmap = async (req, res) => {
  // Redirect to new implementation
  return getCareerRoadmap(req, res);
};

export const updateMilestoneStatus = async (req, res) => {
  res.status(200).json({ message: 'Feature deprecated. Use new career roadmap.' });
};
