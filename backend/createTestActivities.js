import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Activity from './src/models/Activity.js';
import User from './src/models/User.js';
import File from './src/models/File.js';

dotenv.config();

const createTestActivities = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    // Find the first user
    const user = await User.findOne();
    if (!user) {
      console.log('No users found. Please create a user first.');
      process.exit(1);
    }
    console.log('Found user:', user.email);

    // Find user's files
    const files = await File.find({ owner: user._id, isDeleted: false }).limit(3);
    console.log('Found', files.length, 'files');

    // Create test activities
    const activities = [
      {
        user: user._id,
        action: 'upload',
        targetFile: files[0]?._id,
        details: { fileName: files[0]?.name || 'test-image.jpg', size: 1024 }
      },
      {
        user: user._id,
        action: 'rename',
        targetFile: files[1]?._id,
        details: { fileName: files[1]?.name || 'test-document.pdf' }
      },
      {
        user: user._id,
        action: 'create_folder',
        targetFile: files[2]?._id,
        details: { folderName: files[2]?.name || 'My Folder' }
      },
      {
        user: user._id,
        action: 'download',
        targetFile: files[0]?._id,
        details: { fileName: files[0]?.name || 'test-image.jpg' }
      }
    ];

    // Clear existing activities for this user
    await Activity.deleteMany({ user: user._id });
    console.log('Cleared existing activities');

    // Create new activities
    const created = await Activity.create(activities);
    console.log('Created', created.length, 'test activities');

    // Fetch and display created activities
    const fetchedActivities = await Activity.find({ user: user._id })
      .populate('user', 'name email')
      .populate('targetFile', 'name type')
      .sort({ createdAt: -1 });

    console.log('\nCreated activities:');
    fetchedActivities.forEach((activity, index) => {
      console.log(`${index + 1}. ${activity.action} - ${activity.details?.fileName || activity.details?.folderName} (${activity.createdAt})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

createTestActivities();
