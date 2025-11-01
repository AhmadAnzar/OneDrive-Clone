import Activity from '../models/Activity.js';

// @desc    Get user activities
// @route   GET /api/activities
// @access  Private
export const getActivities = async (req, res) => {
  try {
    const { fileId, limit = 50 } = req.query;

    let query = { user: req.user._id };

    if (fileId) {
      query.targetFile = fileId;
    }

    const activities = await Activity.find(query)
      .populate('user', 'name email avatar')
      .populate('targetFile', 'name type')
      .populate('targetUser', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get file activities
// @route   GET /api/activities/file/:fileId
// @access  Private
export const getFileActivities = async (req, res) => {
  try {
    const activities = await Activity.find({
      targetFile: req.params.fileId
    })
      .populate('user', 'name email avatar')
      .populate('targetFile', 'name type')
      .populate('targetUser', 'name email')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
