# Cloud Storage Application

A full-stack cloud storage application similar to Microsoft OneDrive, built with React, Node.js, Express, and MongoDB.

## Features

### User Management
- User registration and authentication (JWT-based)
- Secure password hashing with bcrypt
- User profiles with storage quota tracking
- Multi-user support

### File Management
- Upload files with progress tracking
- Download files
- Create, rename, and delete folders
- Move files between folders
- Folder hierarchy with breadcrumb navigation
- Drag-and-drop file uploads
- File metadata (type, size, modified date, owner)

### Cloud Synchronization
- Real-time file synchronization using WebSockets
- Live updates when files are added, modified, or deleted
- Sync status indicators
- Background synchronization

### File Versioning
- Maintain multiple versions of files
- View version history with timestamps
- Restore previous versions
- Delete old versions

### Sharing & Permissions
- Share files/folders with specific users
- Set permissions (View / Edit / Comment)
- Create public links with expiration
- "Shared with me" and "Shared by me" views
- Manage access lists and revoke permissions

### Search & Organization
- Search files by name
- Filter files by type (images, documents, videos, etc.)
- Sort by name, date, size, or type
- Star/favorite files for quick access
- Recent files view
- Breadcrumb navigation

### Trash & Recovery
- Recycle bin for deleted items
- Restore deleted files
- Permanent deletion
- Empty trash functionality

### Collaboration
- Comment on files with threading
- Mention users in comments
- Reply to comments
- Edit and delete comments

### Notifications
- Real-time notifications for file activities
- Notifications for shared files
- Comment notifications
- Mention notifications
- Mark as read/unread

### Activity Feed
- Track all file operations
- View file history
- User activity logs
- Audit trail

### UI/UX Features
- Responsive design for all screen sizes
- Light and dark mode toggle
- Modern, intuitive interface
- Smooth animations and transitions
- Grid and list view modes
- Hover menus and context actions

## Tech Stack

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Real-time**: Socket.IO Client
- **UI Components**: Lucide React (icons)
- **File Upload**: React Dropzone
- **Notifications**: React Toastify
- **Date Formatting**: date-fns

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer
- **Real-time**: Socket.IO
- **Validation**: Express Validator
- **Environment Variables**: dotenv
- **CORS**: cors

## Project Structure

```
cloud-storage/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── fileController.js
│   │   │   ├── trashController.js
│   │   │   ├── shareController.js
│   │   │   ├── versionController.js
│   │   │   ├── commentController.js
│   │   │   ├── notificationController.js
│   │   │   └── activityController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── upload.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── File.js
│   │   │   ├── FileVersion.js
│   │   │   ├── Comment.js
│   │   │   ├── Notification.js
│   │   │   └── Activity.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── fileRoutes.js
│   │   │   ├── trashRoutes.js
│   │   │   ├── shareRoutes.js
│   │   │   ├── versionRoutes.js
│   │   │   ├── commentRoutes.js
│   │   │   ├── notificationRoutes.js
│   │   │   └── activityRoutes.js
│   │   └── utils/
│   │       ├── generateToken.js
│   │       └── fileUtils.js
│   ├── uploads/
│   ├── .env
│   ├── .env.example
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx
    │   │   ├── Header.jsx
    │   │   ├── FileList.jsx
    │   │   ├── FileUpload.jsx
    │   │   ├── Toolbar.jsx
    │   │   └── CreateFolderModal.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── MyFiles.jsx
    │   │   ├── SharedWithMe.jsx
    │   │   ├── Recent.jsx
    │   │   ├── Starred.jsx
    │   │   └── Trash.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   └── socket.js
    │   ├── store/
    │   │   ├── authStore.js
    │   │   ├── fileStore.js
    │   │   └── themeStore.js
    │   ├── hooks/
    │   │   └── useNotifications.js
    │   ├── utils/
    │   │   └── helpers.js
    │   ├── styles/
    │   │   └── index.css
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd hackproj
```

### 2. Setup Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env file with your configuration
# Make sure MongoDB is running
```

**.env Configuration:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cloud-storage
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=104857600
```

```bash
# Start the backend server
npm run dev
```

The backend server will run on `http://localhost:5000`

### 3. Setup Frontend

Open a new terminal:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# On Linux/Mac
sudo systemctl start mongod

# On Mac with Homebrew
brew services start mongodb-community

# On Windows
# Start MongoDB service from Services app or run mongod.exe
```

## Usage

1. **Open your browser** and navigate to `http://localhost:5173`

2. **Register a new account** or use the demo credentials shown on the login page

3. **Start using the application**:
   - Upload files by clicking the "Upload" button or drag-and-drop
   - Create folders with the "New Folder" button
   - Navigate through folders by clicking on them
   - Use the sidebar to access different views (My Files, Shared, Recent, Starred, Trash)
   - Right-click or click the menu icon on files for more options
   - Toggle between light and dark mode using the theme toggle in the header
   - Star important files for quick access
   - Share files with other users
   - View and manage your storage quota in the sidebar

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### File Endpoints
- `GET /api/files` - Get files (with query params for filtering)
- `GET /api/files/:id` - Get file by ID
- `POST /api/files/upload` - Upload file
- `POST /api/files/folder` - Create folder
- `GET /api/files/:id/download` - Download file
- `PUT /api/files/:id/rename` - Rename file
- `PUT /api/files/:id/move` - Move file
- `PUT /api/files/:id/star` - Toggle star
- `DELETE /api/files/:id` - Delete file

### Trash Endpoints
- `GET /api/trash` - Get trashed files
- `PUT /api/trash/:id/restore` - Restore file
- `DELETE /api/trash/:id` - Permanently delete
- `DELETE /api/trash` - Empty trash

### Share Endpoints
- `POST /api/share/:id` - Share file
- `DELETE /api/share/:id/user/:userId` - Remove share
- `PUT /api/share/:id/user/:userId` - Update permission
- `POST /api/share/:id/public` - Create public link
- `DELETE /api/share/:id/public` - Disable public link
- `GET /api/share/shared-with-me` - Get shared files
- `GET /api/share/shared-by-me` - Get files I shared

### Version Endpoints
- `GET /api/versions/:fileId` - Get versions
- `POST /api/versions/:fileId` - Upload new version
- `POST /api/versions/:versionId/restore` - Restore version
- `DELETE /api/versions/:versionId` - Delete version

### Comment Endpoints
- `GET /api/comments/:fileId` - Get comments
- `POST /api/comments/:fileId` - Add comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

### Notification Endpoints
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Activity Endpoints
- `GET /api/activities` - Get user activities
- `GET /api/activities/file/:fileId` - Get file activities

## WebSocket Events

### Client → Server
- `authenticate` - Authenticate socket with user ID
- `join_file` - Join file room for updates
- `leave_file` - Leave file room
- `file_updated` - Notify file update
- `new_comment` - Notify new comment

### Server → Client
- `file_update` - File has been updated
- `comment_added` - New comment added
- `notification` - New notification
- `sync_update` - Sync status update

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite dev server with HMR
```

### Build for Production

**Backend:**
```bash
cd backend
npm start  # Production mode
```

**Frontend:**
```bash
cd frontend
npm run build  # Creates optimized production build
npm run preview  # Preview production build
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt (10 salt rounds)
- Protected API routes with middleware
- Input validation and sanitization
- File type and size validation
- XSS protection
- SQL injection protection (NoSQL)
- CORS configuration
- Secure file upload handling
- Access control for files and folders

## Future Enhancements

- [ ] Image thumbnails and previews
- [ ] Video player integration
- [ ] PDF viewer
- [ ] Text file editor
- [ ] Bulk operations (multi-select)
- [ ] Advanced search with filters
- [ ] File tags and labels
- [ ] Keyboard shortcuts
- [ ] Offline mode with service workers
- [ ] Mobile apps (React Native)
- [ ] Admin dashboard
- [ ] User groups and team workspaces
- [ ] File encryption
- [ ] Two-factor authentication
- [ ] OAuth integration (Google, GitHub)
- [ ] Cloud storage integration (AWS S3, Google Cloud)
- [ ] Advanced analytics and reports

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `sudo systemctl status mongod`
- Check connection string in `.env`
- Verify MongoDB port (default: 27017)

### Port Already in Use
- Backend: Change `PORT` in backend/.env
- Frontend: Change port in frontend/vite.config.js

### File Upload Issues
- Check `MAX_FILE_SIZE` in backend/.env
- Verify `UPLOAD_PATH` directory exists and has write permissions
- Check available disk space

### CORS Issues
- Verify `CLIENT_URL` in backend/.env matches frontend URL
- Check CORS configuration in backend/server.js

## Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review API endpoints and examples

## Acknowledgments

- Inspired by Microsoft OneDrive
- Built with modern web technologies
- Community contributions welcome

---

**Built with ❤️ using React, Node.js, Express, and MongoDB**
