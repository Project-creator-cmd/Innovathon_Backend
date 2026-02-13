import Scholarship from '../models/Scholarship.js';
import Application from '../models/Application.js';
import User from '../models/User.js';
import { 
  calculateEligibility,
  calculateEligibilityScore,
  filterEligibleScholarships, 
  calculateScholarshipStatus,
  filterEligibleScholarshipsOptimized,
  isEligibleForScholarship
} from '../utils/eligibilityService.js';

// @desc    Get dashboard statistics for logged-in student
// @route   GET /api/scholarships/stats
// @access  Private
export const getDashboardStats = async (req, res) => {
  try {
    // Get logged-in student
    const student = await User.findById(req.user._id).lean();

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Fetch all scholarships
    const allScholarships = await Scholarship.find({}).lean();

    // Calculate allCount
    const allCount = allScholarships.length;

    // Calculate eligibleCount - scholarships matching student profile
    const eligibleScholarships = allScholarships.filter(scholarship => 
      isEligibleForScholarship(student, scholarship)
    );
    const eligibleCount = eligibleScholarships.length;

    // Calculate closingSoonCount - scholarships with deadline within next 7 days
    const today = new Date();
    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(today.getDate() + 7);

    const closingSoonCount = eligibleScholarships.filter(scholarship => {
      const deadline = new Date(scholarship.deadline);
      return deadline >= today && deadline <= sevenDaysLater;
    }).length;

    // Calculate highAmountCount - eligible scholarships with amount >= 50000
    const highAmountCount = eligibleScholarships.filter(scholarship => {
      const amount = scholarship.scholarshipAmount || scholarship.amount || 0;
      return amount >= 50000;
    }).length;

    // Calculate bookmarkCount
    const bookmarkCount = student.bookmarks?.length || 0;

    // Return stats
    res.json({
      allCount,
      eligibleCount,
      closingSoonCount,
      highAmountCount,
      bookmarkCount
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all scholarships divided by status (live/upcoming/closed)
// @route   GET /api/scholarships/all
// @access  Private
export const getAllScholarshipsByStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).lean();
    const today = new Date();

    // Fetch all scholarships with only required fields
    const scholarships = await Scholarship.find({})
      .select('title name provider amount scholarshipAmount category educationLevel maxIncome incomeLimit registrationStartDate startDate deadline applicationLink status trustScore verified difficultyLevel')
      .lean();

    const live = [];
    const upcoming = [];
    const closed = [];

    // Categorize scholarships and add eligibility scores
    scholarships.forEach((sch) => {
      const registrationStart = new Date(sch.registrationStartDate || sch.startDate);
      const deadline = new Date(sch.deadline);

      // Calculate eligibility score
      const eligibilityData = calculateEligibilityScore(user, sch);
      sch.eligibilityScore = eligibilityData.score;
      sch.eligibilityColor = eligibilityData.color;
      sch.eligibilityReasons = eligibilityData.reasons;

      if (today < registrationStart) {
        sch.status = 'upcoming';
        upcoming.push(sch);
      } else if (today >= registrationStart && today <= deadline) {
        sch.status = 'live';
        live.push(sch);
      } else {
        sch.status = 'closed';
        closed.push(sch);
      }
    });

    // Sort each section
    live.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    upcoming.sort((a, b) => new Date(a.registrationStartDate || a.startDate) - new Date(b.registrationStartDate || b.startDate));
    closed.sort((a, b) => new Date(b.deadline) - new Date(a.deadline));

    res.json({ live, upcoming, closed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all scholarships with pagination and filters (legacy endpoint)
// @route   GET /api/scholarships
// @access  Private
export const getAllScholarships = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.educationLevel) filter.educationLevel = req.query.educationLevel;
    if (req.query.status) filter.status = req.query.status;

    // Fetch with pagination
    const scholarships = await Scholarship.find(filter)
      .sort({ deadline: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Update status dynamically
    const today = new Date();
    scholarships.forEach(sch => {
      const registrationStart = new Date(sch.registrationStartDate || sch.startDate);
      const deadline = new Date(sch.deadline);

      if (today < registrationStart) {
        sch.status = 'upcoming';
      } else if (today >= registrationStart && today <= deadline) {
        sch.status = 'live';
      } else {
        sch.status = 'closed';
      }
    });

    const total = await Scholarship.countDocuments(filter);

    res.json({
      scholarships,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get scholarship by ID
// @route   GET /api/scholarships/:id
// @access  Private
export const getScholarshipById = async (req, res) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id).lean();

    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    // Calculate dynamic status
    const today = new Date();
    const registrationStart = new Date(scholarship.registrationStartDate || scholarship.startDate);
    const deadline = new Date(scholarship.deadline);

    if (today < registrationStart) {
      scholarship.status = 'upcoming';
    } else if (today >= registrationStart && today <= deadline) {
      scholarship.status = 'live';
    } else {
      scholarship.status = 'closed';
    }

    res.json(scholarship);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get eligible scholarships for user divided by status (OPTIMIZED)
// @route   GET /api/scholarships/eligible
// @access  Private
export const getEligibleScholarshipsByStatus = async (req, res) => {
  try {
    const student = await User.findById(req.user._id).lean();

    if (!student) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Fetch all scholarships with only required fields (lean query)
    const scholarships = await Scholarship.find({})
      .select('title name provider amount scholarshipAmount category educationLevel maxIncome incomeLimit registrationStartDate startDate deadline applicationLink status trustScore verified difficultyLevel')
      .lean();

    // Add eligibility scores to all scholarships
    const scholarshipsWithScores = scholarships.map(sch => {
      const eligibilityData = calculateEligibilityScore(student, sch);
      return {
        ...sch,
        eligibilityScore: eligibilityData.score,
        eligibilityColor: eligibilityData.color,
        eligibilityReasons: eligibilityData.reasons,
        isEligible: eligibilityData.isEligible
      };
    });

    // Filter only eligible scholarships
    const eligibleScholarships = scholarshipsWithScores.filter(sch => sch.isEligible);

    // Divide into status categories
    const today = new Date();
    const live = [];
    const upcoming = [];
    const closed = [];

    eligibleScholarships.forEach((sch) => {
      const registrationStart = new Date(sch.registrationStartDate || sch.startDate);
      const deadline = new Date(sch.deadline);

      if (today < registrationStart) {
        sch.status = 'upcoming';
        upcoming.push(sch);
      } else if (today >= registrationStart && today <= deadline) {
        sch.status = 'live';
        live.push(sch);
      } else {
        sch.status = 'closed';
        closed.push(sch);
      }
    });

    // Sort each section
    live.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    upcoming.sort((a, b) => new Date(a.registrationStartDate || a.startDate) - new Date(b.registrationStartDate || b.startDate));
    closed.sort((a, b) => new Date(b.deadline) - new Date(a.deadline));

    res.json({ live, upcoming, closed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get scholarships closing soon (within 7 days) - ELIGIBLE ONLY
// @route   GET /api/scholarships/closing-soon
// @access  Private
export const getClosingSoonScholarships = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).lean();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today
    
    const sevenDaysFromNow = new Date(today);
    sevenDaysFromNow.setDate(today.getDate() + 7);
    sevenDaysFromNow.setHours(23, 59, 59, 999); // End of 7th day

    const scholarships = await Scholarship.find({
      deadline: {
        $gte: today,
        $lte: sevenDaysFromNow
      },
      status: 'live'
    }).lean();

    // Filter for eligible only and add scores
    const eligibleScholarships = scholarships
      .map(sch => {
        const eligibilityData = calculateEligibilityScore(user, sch);
        return {
          ...sch,
          eligibilityScore: eligibilityData.score,
          eligibilityColor: eligibilityData.color,
          eligibilityReasons: eligibilityData.reasons,
          isEligible: eligibilityData.isEligible
        };
      })
      .filter(sch => sch.isEligible)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline)); // Ascending order - earliest first

    res.json(eligibleScholarships);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get high amount scholarships (eligible scholarships with amount >= 50000)
// @route   GET /api/scholarships/high-amount
// @access  Private
export const getHighAmountScholarships = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Fetch all live scholarships
    const scholarships = await Scholarship.find({
      status: 'live'
    }).lean();

    // Filter for eligible only, amount >= 50000, and sort by amount (descending)
    const eligibleScholarships = scholarships
      .map(sch => {
        const eligibilityData = calculateEligibilityScore(user, sch);
        return {
          ...sch,
          eligibilityScore: eligibilityData.score,
          eligibilityColor: eligibilityData.color,
          eligibilityReasons: eligibilityData.reasons,
          isEligible: eligibilityData.isEligible
        };
      })
      .filter(sch => {
        const amount = sch.scholarshipAmount || sch.amount || 0;
        return sch.isEligible && amount >= 50000; // Only scholarships >= ₹50,000
      })
      .sort((a, b) => {
        const amountA = a.scholarshipAmount || a.amount || 0;
        const amountB = b.scholarshipAmount || b.amount || 0;
        return amountB - amountA; // Descending order - highest first
      });

    res.json(eligibleScholarships);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Apply for scholarship
// @route   POST /api/scholarships/:id/apply
// @access  Private
export const applyForScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);

    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      studentId: req.user._id,
      scholarshipId: req.params.id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'Already applied to this scholarship' });
    }

    // Create application
    const application = await Application.create({
      studentId: req.user._id,
      scholarshipId: req.params.id,
      status: 'applied'
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user applications
// @route   GET /api/scholarships/applications
// @access  Private
export const getUserApplications = async (req, res) => {
  try {
    const applications = await Application.find({ studentId: req.user._id })
      .populate('scholarshipId')
      .sort({ appliedDate: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
