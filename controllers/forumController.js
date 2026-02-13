import * as forumService from '../services/forumService.js';

// @desc    Create a new question
// @route   POST /api/forum/question
// @access  Private
export const createQuestion = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Please provide title and description' });
    }

    const question = await forumService.createQuestion(req.user._id, {
      title,
      description,
      category: category || 'General'
    });

    res.status(201).json(question);
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all questions with filters
// @route   GET /api/forum/questions
// @access  Private
export const getQuestions = async (req, res) => {
  try {
    const { page, limit, category, search, sortBy } = req.query;

    const result = await forumService.getQuestions({
      page,
      limit,
      category,
      search,
      sortBy
    });

    res.json(result);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single question by ID
// @route   GET /api/forum/question/:id
// @access  Private
export const getQuestionById = async (req, res) => {
  try {
    const question = await forumService.getQuestionById(req.params.id);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a reply to a question
// @route   POST /api/forum/reply/:questionId
// @access  Private
export const createReply = async (req, res) => {
  try {
    const { content } = req.body;
    const { questionId } = req.params;

    if (!content) {
      return res.status(400).json({ message: 'Please provide reply content' });
    }

    const reply = await forumService.createReply(req.user._id, questionId, content);

    res.status(201).json(reply);
  } catch (error) {
    console.error('Error creating reply:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle upvote on a question
// @route   POST /api/forum/upvote/question/:id
// @access  Private
export const toggleQuestionUpvote = async (req, res) => {
  try {
    const result = await forumService.toggleQuestionUpvote(req.user._id, req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Error toggling question upvote:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle upvote on a reply
// @route   POST /api/forum/upvote/reply/:id
// @access  Private
export const toggleReplyUpvote = async (req, res) => {
  try {
    const result = await forumService.toggleReplyUpvote(req.user._id, req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Error toggling reply upvote:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's questions
// @route   GET /api/forum/my-questions
// @access  Private
export const getMyQuestions = async (req, res) => {
  try {
    const questions = await forumService.getUserQuestions(req.user._id);
    res.json(questions);
  } catch (error) {
    console.error('Error fetching user questions:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's replies
// @route   GET /api/forum/my-replies
// @access  Private
export const getMyReplies = async (req, res) => {
  try {
    const replies = await forumService.getUserReplies(req.user._id);
    res.json(replies);
  } catch (error) {
    console.error('Error fetching user replies:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a question
// @route   DELETE /api/forum/question/:id
// @access  Private
export const deleteQuestion = async (req, res) => {
  try {
    const result = await forumService.deleteQuestion(req.user._id, req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a reply
// @route   DELETE /api/forum/reply/:id
// @access  Private
export const deleteReply = async (req, res) => {
  try {
    const result = await forumService.deleteReply(req.user._id, req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Error deleting reply:', error);
    res.status(400).json({ message: error.message });
  }
};
