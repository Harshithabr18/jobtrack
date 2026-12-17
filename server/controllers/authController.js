const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const {
  validateRegisterInput,
  validateLoginInput,
} = require('../utils/validators');

const formatSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  headline: user.headline || '',
  targetRole: user.targetRole || '',
  location: user.location || '',
  bio: user.bio || '',
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const errors = validateRegisterInput(req.body);
  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.', [
      { field: 'email', message: 'Email is already registered.' },
    ]);
  }

  const user = await User.create({ name, email, password });
  const token = generateToken(user._id.toString());

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    token,
    user: formatSafeUser(user),
  });
});

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const errors = validateLoginInput(req.body);
  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors);
  }

  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = generateToken(user._id.toString());

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: formatSafeUser(user),
  });
});

/**
 * @desc    Get currently authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatSafeUser(req.user),
  });
});

module.exports = {
  register,
  login,
  getMe,
  formatSafeUser,
};
