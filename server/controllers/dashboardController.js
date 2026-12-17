const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const { APPLICATION_STATUSES, JOB_TYPES } = require('../utils/validators');

/**
 * @desc    Get aggregated dashboard statistics and recent applications
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [statusAgg, jobTypeAgg, recentApplications] = await Promise.all([
    Application.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { userId } },
      { $group: { _id: '$jobType', count: { $sum: 1 } } },
    ]),
    Application.find({ userId })
      .sort({ applicationDate: -1, createdAt: -1 })
      .limit(5),
  ]);

  const statusCounts = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});

  let total = 0;
  for (const entry of statusAgg) {
    if (statusCounts[entry._id] !== undefined) {
      statusCounts[entry._id] = entry.count;
    }
    total += entry.count;
  }

  const statusDistribution = APPLICATION_STATUSES.map((status) => {
    const count = statusCounts[status];
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return { status, count, percentage };
  });

  const jobTypeCounts = JOB_TYPES.reduce((acc, type) => {
    acc[type] = 0;
    return acc;
  }, {});

  for (const entry of jobTypeAgg) {
    if (jobTypeCounts[entry._id] !== undefined) {
      jobTypeCounts[entry._id] = entry.count;
    }
  }

  const jobTypeDistribution = JOB_TYPES.map((jobType) => ({
    jobType,
    count: jobTypeCounts[jobType],
  }));

  res.status(200).json({
    success: true,
    stats: {
      total,
      applied: statusCounts.Applied,
      shortlisted: statusCounts.Shortlisted,
      interview: statusCounts.Interview,
      selected: statusCounts.Selected,
      rejected: statusCounts.Rejected,
    },
    statusDistribution,
    jobTypeDistribution,
    recentApplications,
  });
});

module.exports = { getDashboardStats };
