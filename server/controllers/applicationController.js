const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  JOB_TYPES,
  APPLICATION_STATUSES,
  isValidObjectId,
  escapeRegex,
  validateApplicationInput,
} = require('../utils/validators');

const findOwnedApplication = async (id, userId) => {
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid application ID format.');
  }

  const application = await Application.findById(id);
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  if (application.userId.toString() !== userId.toString()) {
    throw new ApiError(403, 'You are not authorized to access this application.');
  }

  return application;
};

/**
 * @desc    Create a new job or internship application
 * @route   POST /api/applications
 * @access  Private
 */
const createApplication = asyncHandler(async (req, res) => {
  const errors = validateApplicationInput(req.body, { partial: false });
  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors);
  }

  const application = await Application.create({
    userId: req.user._id,
    companyName: req.body.companyName.trim(),
    jobRole: req.body.jobRole.trim(),
    jobType: req.body.jobType,
    location: req.body.location.trim(),
    applicationDate: req.body.applicationDate,
    status: req.body.status || 'Applied',
    companyWebsite: (req.body.companyWebsite || '').trim(),
    description: (req.body.description || '').trim(),
    notes: (req.body.notes || '').trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Application added successfully.',
    application,
  });
});

/**
 * @desc    Get all applications for the logged-in user with search, filters, and sort
 * @route   GET /api/applications
 * @access  Private
 */
const getApplications = asyncHandler(async (req, res) => {
  const { search, status, jobType, sort } = req.query;
  const query = { userId: req.user._id };

  if (typeof search === 'string' && search.trim() !== '') {
    const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [{ companyName: safePattern }, { jobRole: safePattern }];
  }

  if (typeof status === 'string' && status.trim() !== '' && status !== 'All') {
    if (!APPLICATION_STATUSES.includes(status)) {
      throw new ApiError(
        400,
        `Invalid status filter. Allowed values: ${APPLICATION_STATUSES.join(', ')}.`
      );
    }
    query.status = status;
  }

  if (typeof jobType === 'string' && jobType.trim() !== '' && jobType !== 'All') {
    if (!JOB_TYPES.includes(jobType)) {
      throw new ApiError(
        400,
        `Invalid job type filter. Allowed values: ${JOB_TYPES.join(', ')}.`
      );
    }
    query.jobType = jobType;
  }

  const sortOrder =
    sort === 'oldest'
      ? { applicationDate: 1, createdAt: 1 }
      : { applicationDate: -1, createdAt: -1 };

  const applications = await Application.find(query).sort(sortOrder);

  res.status(200).json({
    success: true,
    count: applications.length,
    applications,
  });
});

/**
 * @desc    Get single application details
 * @route   GET /api/applications/:id
 * @access  Private
 */
const getApplicationById = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    application,
  });
});

/**
 * @desc    Update an existing application
 * @route   PUT /api/applications/:id
 * @access  Private
 */
const updateApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);

  const errors = validateApplicationInput(req.body, { partial: true });
  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors);
  }

  const updatableFields = [
    'companyName',
    'jobRole',
    'jobType',
    'location',
    'applicationDate',
    'status',
    'companyWebsite',
    'description',
    'notes',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      application[field] =
        typeof req.body[field] === 'string'
          ? req.body[field].trim()
          : req.body[field];
    }
  }

  const updated = await application.save();

  res.status(200).json({
    success: true,
    message: 'Application updated successfully.',
    application: updated,
  });
});

/**
 * @desc    Delete an application
 * @route   DELETE /api/applications/:id
 * @access  Private
 */
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  await application.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully.',
    id: req.params.id,
  });
});

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
