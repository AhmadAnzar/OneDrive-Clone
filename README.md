# OneDrive Clone - Cloud Storage Platform

## 🎯 Project Overview

A production-ready clone of Microsoft OneDrive built with the MERN stack (MongoDB, Express.js, React, Node.js). This application replicates essential OneDrive features including file management, real-time collaboration, version control, and secure sharing.

![Project Status](https://img.shields.io/badge/status-production--ready-green)
![Node Version](https://img.shields.io/badge/node-v18.x-brightgreen)
![React Version](https://img.shields.io/badge/react-v18.2.0-blue)

---

## 📑 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation & Setup](#installation--setup)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Environment Variables](#environment-variables)
- [License](#license)

---

## ✨ Features

### 📁 Core File Management
- File upload/download with drag-and-drop support
- Folder management with unlimited nesting
- File operations: rename, move, copy, delete
- Breadcrumb navigation
- Storage quota (5GB default per user)
- File type detection and icons

### 🔄 Real-time Collaboration
- Live file synchronization using WebSockets (Socket.IO)
- Conflict resolution for simultaneous edits
- Sync status indicators
- Multi-device support
- Collaborative comments with @mentions

### 📝 File Versioning
- Automatic version creation on file updates
- Complete version history timeline
- One-click version restoration
- Version comparison (planned)

### 🔐 Sharing & Permissions
- User-to-user file sharing
- Three permission levels: View, Comment, Edit
- Public link generation with expiration
- Access management interface
- Share notifications

### 🔍 Search & Organization
- Full-text search across filenames
- Advanced filters (type, date, size, owner)
- Starred files for quick access
- Recent files view
- Custom sorting (name, date, size, type)
- Grid and list view modes

### 🗑️ Trash & Recovery
- 30-day recycle bin
- One-click file restoration
- Permanent deletion option
- Auto-purge after 30 days
- Bulk operations

### 🔔 Notifications & Activity
- Real-time WebSocket notifications
- Activity tracking and audit logs
- Activity feed with filters
- Notification center with unread badges

### 🎨 User Experience
- Dark mode support
- Fully responsive design
- Real-time progress indicators
- Toast notifications
- Keyboard shortcuts
- Smooth animations

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | v18.x | Server runtime |
| Express.js | 4.18.2 | Web framework |
| MongoDB | 6.x | NoSQL database |
| Mongoose | 7.x | MongoDB ODM |
| Socket.IO | 4.6.1 | Real-time WebSocket communication |
| JWT | 9.0.2 | Authentication tokens |
| Multer | 1.4.5 | File upload handling |
| Bcrypt | 5.1.1 | Password hashing |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2.0 | UI library |
| React Router | 6.x | Client-side routing |
| Zustand | 4.x | State management |
| Socket.IO Client | 4.6.1 | WebSocket client |
| Axios | 1.4.0 | HTTP client |
| Tailwind CSS | 3.3.0 | Utility-first CSS |
| Fluent UI Icons | 2.x | Microsoft-style icons |
| React Toastify | 9.1.3 | Toast notifications |

---

## 📦 Installation & Setup

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18.x or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v6.x or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** - Comes with Node.js

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/onedrive-clone.git
cd onedrive-clone
```

### Step 2: Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/onedrive-clone

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=104857600

# Email (Optional - for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

5. Start MongoDB (if not running):
```bash
# On macOS/Linux
mongod

# On Windows
# MongoDB runs as a service by default
```

6. Start the backend server:
```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

### Step 3: Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

### Step 4: Create Test User (Optional)

To quickly test the application, run the test user creation script:

```bash
cd backend
node createTestUser.js
```

**Test Credentials:**
- Email: `test@example.com`
- Password: `test123`

### Step 5: Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

You're all set! 🎉

---

## 🗂️ Project Structure

```
onedrive-clone/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Helper functions
│   │   └── index.js        # Entry point
│   ├── uploads/            # File storage
│   ├── .env                # Environment variables
│   └── package.json
│
├── frontend/
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API services
│   │   ├── store/          # Zustand state stores
│   │   ├── utils/          # Helper functions
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   ├── .env                # Environment variables
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 📡 API Documentation

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt-token-here",
  "name": "John Doe",
  "email": "john@example.com",
  "storageUsed": 0,
  "storageLimit": 5368709120
}
```

### Files

#### Upload File
```http
POST /api/files/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "file": <binary>,
  "parent": "folder-id-or-null"
}
```

#### Get Files
```http
GET /api/files?parent={folder-id}&search={query}
Authorization: Bearer {token}
```

#### Download File
```http
GET /api/files/:id/download
Authorization: Bearer {token}
```

#### Update File
```http
PUT /api/files/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "new-filename.pdf",
  "parent": "new-folder-id"
}
```

#### Delete File
```http
DELETE /api/files/:id
Authorization: Bearer {token}
```

#### Restore from Trash
```http
POST /api/files/:id/restore
Authorization: Bearer {token}
```

### Folders

#### Create Folder
```http
POST /api/files/folder
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "My Folder",
  "parent": "parent-folder-id-or-null"
}
```

### Sharing

#### Share File
```http
POST /api/files/:id/share
Authorization: Bearer {token}
Content-Type: application/json

{
  "email": "user@example.com",
  "permission": "edit"
}
```

**Permission levels:** `view`, `comment`, `edit`

#### Get Shared Files
```http
GET /api/files/shared
Authorization: Bearer {token}
```

### Versions

#### Get File Versions
```http
GET /api/files/:id/versions
Authorization: Bearer {token}
```

#### Restore Version
```http
POST /api/files/:id/versions/:versionId/restore
Authorization: Bearer {token}
```

### Notifications

#### Get Notifications
```http
GET /api/notifications
Authorization: Bearer {token}
```

#### Mark as Read
```http
PUT /api/notifications/:id/read
Authorization: Bearer {token}
```

---

## 🔧 Environment Variables

### Backend Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `5000` | No |
| `NODE_ENV` | Environment mode | `development` | No |
| `MONGODB_URI` | MongoDB connection string | - | Yes |
| `JWT_SECRET` | Secret key for JWT signing | - | Yes |
| `JWT_EXPIRE` | JWT expiration time | `7d` | No |
| `UPLOAD_PATH` | File upload directory | `./uploads` | No |
| `MAX_FILE_SIZE` | Max file size in bytes | `104857600` (100MB) | No |
| `SMTP_HOST` | Email server host | - | No |
| `SMTP_PORT` | Email server port | `587` | No |
| `SMTP_USER` | Email username | - | No |
| `SMTP_PASS` | Email password | - | No |

### Frontend Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000/api` | Yes |
| `VITE_SOCKET_URL` | WebSocket server URL | `http://localhost:5000` | Yes |

---

## 🚀 Deployment

### Production Build

#### Backend
```bash
cd backend
npm run build  # If using TypeScript
npm start
```

#### Frontend
```bash
cd frontend
npm run build
```

The build output will be in `frontend/dist/` - deploy this to any static hosting service (Vercel, Netlify, AWS S3, etc.).

### Environment Configuration

For production:
1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure CORS origins
4. Enable HTTPS
5. Use a production MongoDB instance (MongoDB Atlas recommended)
6. Configure file storage (AWS S3, Google Cloud Storage, etc.)

---

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
npm test
```

### Run Frontend Tests
```bash
cd frontend
npm test
```

---

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt (10 rounds)
- Protected API routes with auth middleware
- File access permission validation
- XSS protection with sanitization
- CORS configuration
- Rate limiting on auth endpoints
- Secure file upload validation
- SQL injection prevention (MongoDB)

---

## 📝 Scripts

### Backend Scripts
```bash
npm run dev          # Start development server with nodemon
npm start            # Start production server
npm test             # Run tests
node createTestUser.js    # Create test user
node createTestActivities.js  # Create test activities
```

### Frontend Scripts
```bash
npm run dev          # Start Vite development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Inspired by Microsoft OneDrive
- Icons from Fluent UI by Microsoft
- UI components styled with Tailwind CSS

---

## 📧 Contact

For questions or support, please open an issue on GitHub or contact the maintainer.

---

**Built with ❤️ using the MERN Stack**
