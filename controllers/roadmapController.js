import ScholarshipRoadmap from '../models/ScholarshipRoadmap.js';
import Scholarship from '../models/Scholarship.js';
import User from '../models/User.js';

// @desc    Generate scholarship roadmap
// @route   POST /api/roadmap/generate
// @access  Private
export const generateRoadmap = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { field } = req.body;

    const currentYear = new Date().getFullYear();
    const milestones = [];

    // Define education progression
    const progression = {
      'High School': ['Undergraduate', 'Postgraduate', 'Doctorate'],
      'Undergraduate': ['Postgraduate', 'Doctorate'],
      'Postgraduate': ['Doctorate'],
      'Doctorate': []
    };

    const stages = [user.educationLevel, ...progression[user.educationLevel]];
    
    let totalFunding = 0;

    for (let i = 0; i < stages.length; i++) {
      const stage = stages[i];
      const year = currentYear + i;

      // Find scholarships for this stage
      const scholarships = await Scholarship.find({
        educationLevel: stage,
        maxIncome: { $gte: user.annualIncome },
        $or: [
          { category: user.category },
          { category: 'General' }
        ]
      }).limit(5);

      const estimatedAmount = scholarships.reduce((sum, s) => sum + s.scholarshipAmount, 0);
      totalFunding += estimatedAmount;

      milestones.push({
        year,
        stage,
        scholarships: scholarships.map(s => s._id),
        estimatedAmount,
        status: i === 0 ? 'active' : 'upcoming'
      });
    }

    // Check if roadmap exists
    let roadmap = await ScholarshipRoadmap.findOne({ userId: req.user._id });

    if (roadmap) {
      roadmap.currentStage = user.educationLevel;
      roadmap.field = field;
      roadmap.milestones = milestones;
      roadmap.totalEstimatedFunding = totalFunding;
      roadmap.updatedAt = Date.now();
      await roadmap.save();
    } else {
      roadmap = await ScholarshipRoadmap.create({
        userId: req.user._id,
        currentStage: user.educationLevel,
        field,
        milestones,
        totalEstimatedFunding: totalFunding
      });
    }

    await roadmap.populate('milestones.scholarships');
    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user roadmap
// @route   GET /api/roadmap
// @access  Private
export const getUserRoadmap = async (req, res) => {
  try {
    const roadmap = await ScholarshipRoadmap.findOne({ userId: req.user._id })
      .populate('milestones.scholarships');

    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found. Generate one first.' });
    }

    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update milestone status
// @route   PUT /api/roadmap/milestone/:year
// @access  Private
export const updateMilestoneStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const roadmap = await ScholarshipRoadmap.findOne({ userId: req.user._id });

    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }

    const milestone = roadmap.milestones.find(m => m.year === parseInt(req.params.year));
    if (milestone) {
      milestone.status = status;
      roadmap.updatedAt = Date.now();
      await roadmap.save();
    }

    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
