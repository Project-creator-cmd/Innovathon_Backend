import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true
  },
  mobileNumber: {
    type: String,
    required: [true, 'Please provide your mobile number'],
    unique: true,
    trim: true,
    validate: {
      validator: function(v) {
        // Must be 10 digits and first digit must be >= 6
        return /^[6-9][0-9]{9}$/.test(v);
      },
      message: 'Please provide a valid 10-digit mobile number starting with 6-9'
    }
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false
  },
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'All'],
    required: true
  },
  state: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['General', 'SC', 'ST', 'OBC', 'EWS', 'Minority', 'PWD', 'All'],
    required: true
  },
  familyIncome: {
    type: Number,
    required: true
  },
  // Keep annualIncome for backward compatibility
  annualIncome: {
    type: Number
  },
  educationLevel: {
    type: String,
    enum: [
      '6th Class',
      '7th Class',
      '8th Class',
      '9th Class',
      '10th Class',
      'Intermediate 1st Year',
      'Intermediate 2nd Year',
      'Diploma',
      'Undergraduate',
      'Postgraduate',
      'PhD',
      // Keep old values for backward compatibility
      'Undergraduate (1st Year)',
      'Undergraduate (2nd Year)',
      'Undergraduate (3rd Year)',
      'Undergraduate (Final Year)',
      'High School',
      'Doctorate'
    ],
    required: true
  },
  domicileState: {
    type: String,
    required: true
  },
  isFirstGenLearner: {
    type: Boolean,
    default: false
  },
  instituteName: {
    type: String,
    required: true
  },
  gpa10: {
    type: Number,
    min: 0,
    max: 100
  },
  gpa12: {
    type: Number,
    min: 0,
    max: 100
  },
  guardianOccupation: {
    type: String
  },
  bookmarks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scholarship'
  }],
  notifications: [{
    message: {
      type: String,
      required: true
    },
    read: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Sync familyIncome with annualIncome
userSchema.pre('save', function(next) {
  if (this.isModified('annualIncome') && !this.familyIncome) {
    this.familyIncome = this.annualIncome;
  }
  if (this.isModified('familyIncome') && !this.annualIncome) {
    this.annualIncome = this.familyIncome;
  }
  if (this.isModified('state') && !this.domicileState) {
    this.domicileState = this.state;
  }
  next();
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
