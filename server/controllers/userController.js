const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { validateProfileInput } = require('../utils/validators');
const { formatSafeUser } = require('./authController');

/**
 * @desc    Update logged-in user's profile details
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const errors = validateProfileInput(req.body);
  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors);
  }

  const allowedFields = ['name', 'headline', 'targetRole', 'location', 'bio'];
  let hasChanges = false;

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      req.user[field] = req.body[field].trim();
      hasChanges = true;
    }
  }

  if (!hasChanges) {
    throw new ApiError(400, 'Please provide at least one profile field to update.');
  }

  const updatedUser = await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatSafeUser(updatedUser),
  });
});

module.exports = { updateProfile };
