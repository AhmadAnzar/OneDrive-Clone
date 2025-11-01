import cron from 'node-cron';
import File from '../models/File.js';
import FileVersion from '../models/FileVersion.js';
import User from '../models/User.js';
import { deleteFile as deleteFileUtil } from '../utils/fileUtils.js';

// Auto-purge trash items older than 30 days
// Runs daily at 2:00 AM
export const initTrashCleanupScheduler = () => {
  // Schedule: Run every day at 2:00 AM
  // Format: second minute hour day month weekday
  cron.schedule('0 2 * * *', async () => {
    console.log('[Trash Scheduler] Running auto-purge for 30-day old items...');

    try {
      // Calculate the date 30 days ago
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Find all trashed items older than 30 days
      const oldTrashedFiles = await File.find({
        isDeleted: true,
        deletedAt: { $lte: thirtyDaysAgo }
      });

      if (oldTrashedFiles.length === 0) {
        console.log('[Trash Scheduler] No items to purge.');
        return;
      }

      console.log(`[Trash Scheduler] Found ${oldTrashedFiles.length} items to purge.`);

      // Track storage freed per user
      const userStorageMap = new Map();

      for (const file of oldTrashedFiles) {
        try {
          // Delete physical file if it's a file (not folder)
          if (file.type === 'file' && file.path) {
            deleteFileUtil(file.path);

            // Delete all versions
            const versions = await FileVersion.find({ file: file._id });
            for (const version of versions) {
              if (version.path) {
                deleteFileUtil(version.path);
              }
            }
            await FileVersion.deleteMany({ file: file._id });

            // Track storage to free per user
            const userId = file.owner.toString();
            const currentStorage = userStorageMap.get(userId) || 0;
            userStorageMap.set(userId, currentStorage + file.size);
          }

          // Delete file record
          await File.deleteOne({ _id: file._id });
          console.log(`[Trash Scheduler] Purged: ${file.name} (deleted on ${file.deletedAt})`);
        } catch (error) {
          console.error(`[Trash Scheduler] Error purging file ${file.name}:`, error.message);
        }
      }

      // Update user storage for all affected users
      for (const [userId, storageFreed] of userStorageMap.entries()) {
        try {
          const user = await User.findById(userId);
          if (user) {
            user.storageUsed = Math.max(0, user.storageUsed - storageFreed);
            await user.save();
            console.log(`[Trash Scheduler] Updated storage for user ${userId}: freed ${storageFreed} bytes`);
          }
        } catch (error) {
          console.error(`[Trash Scheduler] Error updating storage for user ${userId}:`, error.message);
        }
      }

      console.log(`[Trash Scheduler] Auto-purge complete. ${oldTrashedFiles.length} items permanently deleted.`);
    } catch (error) {
      console.error('[Trash Scheduler] Error during auto-purge:', error.message);
    }
  });

  console.log('[Trash Scheduler] Initialized. Will run daily at 2:00 AM to purge 30+ day old trash.');
};

// Manual cleanup function (can be called via API endpoint if needed)
export const manualTrashCleanup = async () => {
  console.log('[Trash Scheduler] Manual cleanup triggered...');

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const oldTrashedFiles = await File.find({
    isDeleted: true,
    deletedAt: { $lte: thirtyDaysAgo }
  });

  if (oldTrashedFiles.length === 0) {
    return { message: 'No items to purge.', count: 0 };
  }

  const userStorageMap = new Map();
  let deletedCount = 0;

  for (const file of oldTrashedFiles) {
    try {
      if (file.type === 'file' && file.path) {
        deleteFileUtil(file.path);

        const versions = await FileVersion.find({ file: file._id });
        for (const version of versions) {
          if (version.path) {
            deleteFileUtil(version.path);
          }
        }
        await FileVersion.deleteMany({ file: file._id });

        const userId = file.owner.toString();
        const currentStorage = userStorageMap.get(userId) || 0;
        userStorageMap.set(userId, currentStorage + file.size);
      }

      await File.deleteOne({ _id: file._id });
      deletedCount++;
    } catch (error) {
      console.error(`Error purging file ${file.name}:`, error.message);
    }
  }

  // Update user storage
  for (const [userId, storageFreed] of userStorageMap.entries()) {
    try {
      const user = await User.findById(userId);
      if (user) {
        user.storageUsed = Math.max(0, user.storageUsed - storageFreed);
        await user.save();
      }
    } catch (error) {
      console.error(`Error updating storage for user ${userId}:`, error.message);
    }
  }

  return {
    message: `${deletedCount} items permanently deleted.`,
    count: deletedCount
  };
};
