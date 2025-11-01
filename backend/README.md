# Cloud Storage Backend API

A comprehensive backend API for a cloud storage application similar to Microsoft OneDrive.

## Features

- **User Authentication**: JWT-based authentication with secure password hashing
- **File Management**: Upload, download, rename, move, and delete files/folders
- **Folder Hierarchy**: Support for nested folder structures
- **File Versioning**: Maintain multiple versions of files with restore capability
- **Sharing & Permissions**: Share files with specific users or via public links
- **Trash/Recycle Bin**: Soft delete with restore functionality
- **Comments**: Thread-based commenting system with mentions
- **Notifications**: Real-time notifications for file activities
- **Activity Feed**: Track all file operations and user actions
- **Real-time Sync**: WebSocket support for live updates
- **Storage Quota**: Per-user storage limits and usage tracking

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer
- **Real-time**: Socket.IO
- **Security**: bcryptjs for password hashing

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start MongoDB:
```bash
# Make sure MongoDB is running on your system
mongod
```

4. Start the server:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Files
- `POST /api/files/upload` - Upload file
- `POST /api/files/folder` - Create folder
- `GET /api/files` - Get all files
- `GET /api/files/:id` - Get file by ID
- `GET /api/files/:id/download` - Download file
- `PUT /api/files/:id/rename` - Rename file/folder
- `PUT /api/files/:id/move` - Move file/folder
- `PUT /api/files/:id/star` - Star/unstar file
- `DELETE /api/files/:id` - Delete file (move to trash)

### Trash
- `GET /api/trash` - Get trashed files
- `PUT /api/trash/:id/restore` - Restore file from trash
- `DELETE /api/trash/:id` - Permanently delete file
- `DELETE /api/trash` - Empty trash

### Sharing
- `POST /api/share/:id` - Share file with users
- `DELETE /api/share/:id/user/:userId` - Remove user from shared file
- `PUT /api/share/:id/user/:userId` - Update user permission
- `POST /api/share/:id/public` - Create public link
- `DELETE /api/share/:id/public` - Disable public link
- `GET /api/share/shared-with-me` - Get files shared with current user
- `GET /api/share/shared-by-me` - Get files shared by current user

### Versions
- `GET /api/versions/:fileId` - Get file versions
- `POST /api/versions/:fileId` - Upload new version
- `POST /api/versions/:versionId/restore` - Restore version
- `DELETE /api/versions/:versionId` - Delete version

### Comments
- `GET /api/comments/:fileId` - Get file comments
- `POST /api/comments/:fileId` - Add comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read
- `DELETE /api/notifications/:id` - Delete notification

### Activities
- `GET /api/activities` - Get user activities
- `GET /api/activities/file/:fileId` - Get file activities

## WebSocket Events

### Client to Server
- `authenticate` - Authenticate socket connection with user ID
- `join_file` - Join file room for real-time updates
- `leave_file` - Leave file room
- `file_updated` - Notify file update
- `new_comment` - Notify new comment

### Server to Client
- `file_update` - File has been updated
- `comment_added` - New comment added
- `notification` - New notification
- `sync_update` - Sync status update

## Database Models

- **User**: User accounts with authentication
- **File**: Files and folders with metadata
- **FileVersion**: File version history
- **Comment**: File comments with threading
- **Activity**: User activity log
- **Notification**: User notifications

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation
- File type checking
- Storage limit enforcement
- Access control for files and folders
- Secure file upload handling

## Development

Run in development mode with auto-reload:
```bash
npm run dev
```

## Environment Variables

- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT signing
- `JWT_EXPIRE` - JWT expiration time
- `NODE_ENV` - Environment (development/production)
- `CLIENT_URL` - Frontend URL for CORS
- `UPLOAD_PATH` - File upload directory
- `MAX_FILE_SIZE` - Maximum file size in bytes

## License

MIT
