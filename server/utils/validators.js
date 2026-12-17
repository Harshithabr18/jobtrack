const mongoose = require('mongoose');

const JOB_TYPES = ['Internship', 'Full-time', 'Part-time'];
const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const isValidHttpUrl = (value) => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return true;
  }
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validate registration payload.
 * @param {Object} body
 * @returns {Array<{field: string, message: string}>}
 */
const validateRegisterInput = (body = {}) => {
  const errors = [];

  if (!isNonEmptyString(body.name) || body.name.trim().length < 2) {
    errors.push({
      field: 'name',
      message: 'Name must be at least 2 characters long.',
    });
  } else if (body.name.trim().length > 80) {
    errors.push({
      field: 'name',
      message: 'Name cannot exceed 80 characters.',
    });
  }

  if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
    errors.push({
      field: 'email',
      message: 'Please provide a valid email address.',
    });
  }

  if (typeof body.password !== 'string' || body.password.length < 6) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 6 characters long.',
    });
  } else if (body.password.length > 128) {
    errors.push({
      field: 'password',
      message: 'Password cannot exceed 128 characters.',
    });
  }

  return errors;
};

/**
 * Validate login payload.
 * @param {Object} body
 * @returns {Array<{field: string, message: string}>}
 */
const validateLoginInput = (body = {}) => {
  const errors = [];

  if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
    errors.push({
      field: 'email',
      message: 'Please provide a valid email address.',
    });
  }

  if (typeof body.password !== 'string' || body.password.length === 0) {
    errors.push({
      field: 'password',
      message: 'Password is required.',
    });
  }

  return errors;
};

/**
 * Validate application creation or update payload.
 * @param {Object} body
 * @param {{partial?: boolean}} [options]
 * @returns {Array<{field: string, message: string}>}
 */
const validateApplicationInput = (body = {}, { partial = false } = {}) => {
  const errors = [];

  if (!partial || body.companyName !== undefined) {
    if (!isNonEmptyString(body.companyName)) {
      errors.push({
        field: 'companyName',
        message: 'Company name is required.',
      });
    } else if (body.companyName.trim().length > 120) {
      errors.push({
        field: 'companyName',
        message: 'Company name cannot exceed 120 characters.',
      });
    }
  }

  if (!partial || body.jobRole !== undefined) {
    if (!isNonEmptyString(body.jobRole)) {
      errors.push({
        field: 'jobRole',
        message: 'Job role is required.',
      });
    } else if (body.jobRole.trim().length > 120) {
      errors.push({
        field: 'jobRole',
        message: 'Job role cannot exceed 120 characters.',
      });
    }
  }

  if (!partial || body.jobType !== undefined) {
    if (!JOB_TYPES.includes(body.jobType)) {
      errors.push({
        field: 'jobType',
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}.`,
      });
    }
  }

  if (!partial || body.location !== undefined) {
    if (!isNonEmptyString(body.location)) {
      errors.push({
        field: 'location',
        message: 'Location is required.',
      });
    } else if (body.location.trim().length > 120) {
      errors.push({
        field: 'location',
        message: 'Location cannot exceed 120 characters.',
      });
    }
  }

  if (!partial || body.applicationDate !== undefined) {
    if (!body.applicationDate) {
      errors.push({
        field: 'applicationDate',
        message: 'Application date is required.',
      });
    } else {
      const parsed = new Date(body.applicationDate);
      if (Number.isNaN(parsed.getTime())) {
        errors.push({
          field: 'applicationDate',
          message: 'Application date must be a valid date.',
        });
      }
    }
  }

  if (body.status !== undefined && !APPLICATION_STATUSES.includes(body.status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
    });
  }

  if (body.companyWebsite !== undefined && !isValidHttpUrl(body.companyWebsite)) {
    errors.push({
      field: 'companyWebsite',
      message: 'Company website must start with http:// or https://.',
    });
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push({
      field: 'description',
      message: 'Job description must be text.',
    });
  } else if (typeof body.description === 'string' && body.description.length > 5000) {
    errors.push({
      field: 'description',
      message: 'Job description cannot exceed 5000 characters.',
    });
  }

  if (body.notes !== undefined && typeof body.notes !== 'string') {
    errors.push({
      field: 'notes',
      message: 'Notes must be text.',
    });
  } else if (typeof body.notes === 'string' && body.notes.length > 3000) {
    errors.push({
      field: 'notes',
      message: 'Notes cannot exceed 3000 characters.',
    });
  }

  return errors;
};

/**
 * Validate user profile update payload.
 * @param {Object} body
 * @returns {Array<{field: string, message: string}>}
 */
const validateProfileInput = (body = {}) => {
  const errors = [];

  if (body.name !== undefined) {
    if (!isNonEmptyString(body.name) || body.name.trim().length < 2) {
      errors.push({
        field: 'name',
        message: 'Name must be at least 2 characters long.',
      });
    } else if (body.name.trim().length > 80) {
      errors.push({
        field: 'name',
        message: 'Name cannot exceed 80 characters.',
      });
    }
  }

  const optionalStrings = [
    { key: 'headline', max: 120, label: 'Headline' },
    { key: 'targetRole', max: 100, label: 'Target role' },
    { key: 'location', max: 100, label: 'Location' },
    { key: 'bio', max: 500, label: 'Bio' },
  ];

  for (const { key, max, label } of optionalStrings) {
    if (body[key] !== undefined) {
      if (typeof body[key] !== 'string') {
        errors.push({ field: key, message: `${label} must be text.` });
      } else if (body[key].trim().length > max) {
        errors.push({
          field: key,
          message: `${label} cannot exceed ${max} characters.`,
        });
      }
    }
  }

  return errors;
};

module.exports = {
  JOB_TYPES,
  APPLICATION_STATUSES,
  isValidObjectId,
  escapeRegex,
  validateRegisterInput,
  validateLoginInput,
  validateApplicationInput,
  validateProfileInput,
};
