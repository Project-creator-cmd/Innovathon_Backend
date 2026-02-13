import User from '../models/User.js';
import Scholarship from '../models/Scholarship.js';

// @desc    Add scholarship to bookmarks
// @route   POST /api/bookmark/:id
// @access  Private
export const addBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const scholarship = await Scholarship.findById(req.params.id);

    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    // Check if already bookmarked
    if (user.bookmarks.includes(req.params.id)) {
      return res.status(400).json({ message: 'Scholarship already bookmarked' });
    }

    user.bookmarks.push(req.params.id);
    await user.save();

    res.json({ message: 'Scholarship bookmarked successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove scholarship from bookmarks
// @route   DELETE /api/bookmark/:id
// @access  Private
export const removeBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    user.bookmarks = user.bookmarks.filter(
      (bookmark) => bookmark.toString() !== req.params.id
    );

    await user.save();

    res.json({ message: 'Bookmark removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user bookmarks
// @route   GET /api/bookmark
// @access  Private
export const getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('bookmarks');
    res.json(user.bookmarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
