import ForumQuestion from '../models/ForumQuestion.js';
import ForumReply from '../models/ForumReply.js';

/**
 * Create a new forum question
 */
export const createQuestion = async (userId, questionData) => {
  const question = await ForumQuestion.create({
    ...questionData,
    author: userId
  });

  await question.populate('author', 'name email');
  return question;
};

/**
 * Get all questions with pagination, filtering, and search
 */
export const getQuestions = async (filters = {}) => {
  const {
    page = 1,
    limit = 10,
    category,
    search,
    sortBy = 'recent'
  } = filters;

  const skip = (page - 1) * limit;
  const query = {};

  // Category filter
  if (category && category !== 'All') {
    query.category = category;
  }

  // Search filter
  if (search) {
    query.$text = { $search: search };
  }

  // Sort options
  let sort = {};
  switch (sortBy) {
    case 'recent':
      sort = { createdAt: -1 };
      break;
    case 'popular':
      sort = { upvotes: -1, createdAt: -1 };
      break;
    case 'mostReplies':
      sort = { repliesCount: -1, createdAt: -1 };
      break;
    default:
      sort = { createdAt: -1 };
  }

  // Execute query with pagination
  const [questions, total] = await Promise.all([
    ForumQuestion.find(query)
      .populate('author', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    ForumQuestion.countDocuments(query)
  ]);

  // Add upvote count to each question
  const questionsWithCounts = questions.map(q => ({
    ...q,
    upvoteCount: q.upvotes?.length || 0
  }));

  return {
    questions: questionsWithCounts,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalQuestions: total,
      hasMore: skip + questions.length < total
    }
  };
};

/**
 * Get a single question by ID with replies
 */
export const getQuestionById = async (questionId) => {
  // Increment view count
  await ForumQuestion.findByIdAndUpdate(
    questionId,
    { $inc: { views: 1 } },
    { new: true }
  );

  // Fetch question
  const question = await ForumQuestion.findById(questionId)
    .populate('author', 'name email educationLevel category')
    .lean();

  if (!question) {
    return null;
  }

  // Fetch replies
  const replies = await ForumReply.find({ questionId })
    .populate('author', 'name email educationLevel category')
    .sort({ createdAt: 1 })
    .lean();

  // Add upvote counts
  const repliesWithCounts = replies.map(r => ({
    ...r,
    upvoteCount: r.upvotes?.length || 0
  }));

  return {
    ...question,
    upvoteCount: question.upvotes?.length || 0,
    replies: repliesWithCounts
  };
};

/**
 * Create a reply to a question
 */
export const createReply = async (userId, questionId, content) => {
  // Create reply
  const reply = await ForumReply.create({
    questionId,
    content,
    author: userId
  });

  // Increment replies count on question
  await ForumQuestion.findByIdAndUpdate(
    questionId,
    { $inc: { repliesCount: 1 } }
  );

  await reply.populate('author', 'name email educationLevel category');
  return reply;
};

/**
 * Toggle upvote on a question
 */
export const toggleQuestionUpvote = async (userId, questionId) => {
  const question = await ForumQuestion.findById(questionId);

  if (!question) {
    throw new Error('Question not found');
  }

  const hasUpvoted = question.upvotes.includes(userId);

  if (hasUpvoted) {
    // Remove upvote
    question.upvotes = question.upvotes.filter(
      id => id.toString() !== userId.toString()
    );
  } else {
    // Add upvote
    question.upvotes.push(userId);
  }

  await question.save();

  return {
    upvoted: !hasUpvoted,
    upvoteCount: question.upvotes.length
  };
};

/**
 * Toggle upvote on a reply
 */
export const toggleReplyUpvote = async (userId, replyId) => {
  const reply = await ForumReply.findById(replyId);

  if (!reply) {
    throw new Error('Reply not found');
  }

  const hasUpvoted = reply.upvotes.includes(userId);

  if (hasUpvoted) {
    // Remove upvote
    reply.upvotes = reply.upvotes.filter(
      id => id.toString() !== userId.toString()
    );
  } else {
    // Add upvote
    reply.upvotes.push(userId);
  }

  await reply.save();

  return {
    upvoted: !hasUpvoted,
    upvoteCount: reply.upvotes.length
  };
};

/**
 * Get user's questions
 */
export const getUserQuestions = async (userId) => {
  const questions = await ForumQuestion.find({ author: userId })
    .sort({ createdAt: -1 })
    .lean();

  return questions.map(q => ({
    ...q,
    upvoteCount: q.upvotes?.length || 0
  }));
};

/**
 * Get user's replies
 */
export const getUserReplies = async (userId) => {
  const replies = await ForumReply.find({ author: userId })
    .populate('questionId', 'title')
    .sort({ createdAt: -1 })
    .lean();

  return replies.map(r => ({
    ...r,
    upvoteCount: r.upvotes?.length || 0
  }));
};

/**
 * Delete a question (only by author)
 */
export const deleteQuestion = async (userId, questionId) => {
  const question = await ForumQuestion.findById(questionId);

  if (!question) {
    throw new Error('Question not found');
  }

  if (question.author.toString() !== userId.toString()) {
    throw new Error('Not authorized to delete this question');
  }

  // Delete all replies
  await ForumReply.deleteMany({ questionId });

  // Delete question
  await question.deleteOne();

  return { message: 'Question deleted successfully' };
};

/**
 * Delete a reply (only by author)
 */
export const deleteReply = async (userId, replyId) => {
  const reply = await ForumReply.findById(replyId);

  if (!reply) {
    throw new Error('Reply not found');
  }

  if (reply.author.toString() !== userId.toString()) {
    throw new Error('Not authorized to delete this reply');
  }

  // Decrement replies count on question
  await ForumQuestion.findByIdAndUpdate(
    reply.questionId,
    { $inc: { repliesCount: -1 } }
  );

  // Delete reply
  await reply.deleteOne();

  return { message: 'Reply deleted successfully' };
};
