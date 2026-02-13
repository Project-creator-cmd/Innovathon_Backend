import SuccessStory from '../models/SuccessStory.js';

// @desc    Get all success stories
// @route   GET /api/success-stories
// @access  Public
export const getSuccessStories = async (req, res) => {
  try {
    const stories = await SuccessStory.find({ verified: true })
      .populate('scholarshipId')
      .sort({ year: -1 })
      .limit(20);

    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get success stories by scholarship
// @route   GET /api/success-stories/scholarship/:id
// @access  Public
export const getSuccessStoriesByScholarship = async (req, res) => {
  try {
    const stories = await SuccessStory.find({ 
      scholarshipId: req.params.id,
      verified: true 
    }).sort({ year: -1 });

    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit success story
// @route   POST /api/success-stories
// @access  Private
export const submitSuccessStory = async (req, res) => {
  try {
    const {
      studentName,
      scholarshipId,
      scholarshipName,
      amountWon,
      year,
      category,
      marks10,
      marks12,
      instituteName,
      strategy,
      tips,
      testimonial
    } = req.body;

    const story = await SuccessStory.create({
      studentName,
      scholarshipId,
      scholarshipName,
      amountWon,
      year,
      category,
      marks10,
      marks12,
      instituteName,
      strategy,
      tips,
      testimonial,
      verified: false
    });

    res.status(201).json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
