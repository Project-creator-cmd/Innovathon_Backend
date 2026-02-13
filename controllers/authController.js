import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @desc    Register new user
// @route   POST /api/auth/signup
// @access  Public
export const signup = async (req, res) => {
  try {
    const {
      name,
      mobileNumber,
      email,
      password,
      age,
      gender,
      state,
      category,
      annualIncome,
      familyIncome,
      educationLevel,
      instituteName,
      gpa10,
      gpa12,
      guardianOccupation,
      domicileState,
      isFirstGenLearner
    } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Check if mobile number already exists
    const mobileExists = await User.findOne({ mobileNumber });

    if (mobileExists) {
      return res.status(400).json({ message: 'Mobile number already registered' });
    }

    // Normalize income fields
    const income = familyIncome || annualIncome || 0;

    // Create user
    const user = await User.create({
      name,
      mobileNumber,
      email,
      password,
      age,
      gender,
      state,
      category,
      familyIncome: income,
      annualIncome: income,
      educationLevel,
      instituteName,
      gpa10,
      gpa12,
      guardianOccupation,
      domicileState: domicileState || state,
      isFirstGenLearner: isFirstGenLearner || false
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        mobileNumber: user.mobileNumber,
        email: user.email,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.comparePassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      // Update fields - use !== undefined to allow empty strings and 0 values
      user.name = req.body.name !== undefined ? req.body.name : user.name;
      user.age = req.body.age !== undefined ? req.body.age : user.age;
      user.gender = req.body.gender !== undefined ? req.body.gender : user.gender;
      user.state = req.body.state !== undefined ? req.body.state : user.state;
      user.category = req.body.category !== undefined ? req.body.category : user.category;
      user.annualIncome = req.body.annualIncome !== undefined ? req.body.annualIncome : user.annualIncome;
      user.educationLevel = req.body.educationLevel !== undefined ? req.body.educationLevel : user.educationLevel;
      user.instituteName = req.body.instituteName !== undefined ? req.body.instituteName : user.instituteName;
      user.gpa10 = req.body.gpa10 !== undefined ? req.body.gpa10 : user.gpa10;
      user.gpa12 = req.body.gpa12 !== undefined ? req.body.gpa12 : user.gpa12;
      user.guardianOccupation = req.body.guardianOccupation !== undefined ? req.body.guardianOccupation : user.guardianOccupation;

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        age: updatedUser.age,
        gender: updatedUser.gender,
        state: updatedUser.state,
        category: updatedUser.category,
        annualIncome: updatedUser.annualIncome,
        educationLevel: updatedUser.educationLevel,
        instituteName: updatedUser.instituteName,
        gpa10: updatedUser.gpa10,
        gpa12: updatedUser.gpa12,
        guardianOccupation: updatedUser.guardianOccupation
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
