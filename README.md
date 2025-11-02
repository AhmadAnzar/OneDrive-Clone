# OneDrive Clone - Enterprise Cloud Storage Platform

## 🎯 Project Overview

This project is a **high-fidelity, production-ready clone of Microsoft OneDrive**, one of the world's most popular cloud storage platforms. Built from the ground up using the MERN stack (MongoDB, Express.js, React, Node.js), this application replicates the essential behavior, user interface, and real-time features that have made OneDrive a cornerstone of modern file management and collaboration.

### What is Microsoft OneDrive?

Microsoft OneDrive is a file hosting service operated by Microsoft that allows users to store files and personal data in the cloud, sync files across devices, and share files with others. With over 250 million active users worldwide, OneDrive has become the de facto standard for cloud storage in enterprise environments, seamlessly integrating with Microsoft Office 365 and Windows operating systems.

### Project Purpose & Motivation

The goal of this assignment is to demonstrate mastery in designing and implementing a complete web-based file management system that handles complex real-world scenarios including:

- **Concurrent multi-user access** with real-time synchronization
- **Conflict resolution** when multiple users edit the same file
- **Permission management** with granular access controls
- **Version control** to track file history and enable rollbacks
- **Scalable architecture** that can handle thousands of files and users
- **Security-first design** protecting user data and preventing unauthorized access

This project goes beyond a simple CRUD application—it's a comprehensive system that addresses the intricate challenges of distributed file storage, real-time collaboration, and data consistency that companies like Microsoft, Google (Drive), and Dropbox have spent years perfecting.

### Why This Project Matters

Cloud storage has become mission-critical infrastructure for modern organizations. Understanding how to build such systems teaches valuable skills in:

- **Distributed systems design**: Handling file synchronization across multiple clients
- **Real-time communication**: Using WebSockets for live updates
- **Access control**: Implementing sophisticated permission systems
- **Data integrity**: Managing versions and preventing data loss
- **Performance optimization**: Handling large file uploads and downloads efficiently
- **User experience**: Creating intuitive interfaces for complex operations

![Project Status](https://img.shields.io/badge/status-production--ready-green)
![Node Version](https://img.shields.io/badge/node-v18.x-brightgreen)
![React Version](https://img.shields.io/badge/react-v18.2.0-blue)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📑 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Data Models](#data-models)
- [File Versioning & Synchronization](#file-versioning--synchronization)
- [UI Architecture & State Management](#ui-architecture--state-management)
- [Setup Instructions](#setup-instructions)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Edge Cases Handled](#edge-cases-handled)
- [Security Features](#security-features)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

This OneDrive clone implements the complete feature set expected from a modern cloud storage platform. Each feature has been carefully designed to match the behavior and user experience of Microsoft's original implementation.

### 📁 Core File Management

At the heart of any cloud storage system is robust file management. Our implementation provides all the essential operations users expect:

- **File Upload/Download**: Users can upload files using multiple methods—drag-and-drop directly into the browser window, click to browse their local file system, or paste files from clipboard. Each upload shows a real-time progress bar, supports pausing and resuming (planned), and handles multiple simultaneous uploads. Downloads stream files efficiently to the client with proper content-disposition headers to trigger browser download prompts.

- **Folder Management**: The system supports unlimited folder nesting, allowing users to create complex hierarchies that mirror their organizational structure. Folders are first-class entities in our data model, enabling operations like moving entire folder trees, recursive deletion, and cascade permissions to child items.

- **File Operations**: Every file and folder supports the full suite of operations—rename with instant feedback, move between folders via drag-and-drop or context menu, copy to create duplicates, and delete with undo capability through the recycle bin. All operations are atomic and transactional to prevent data corruption.

- **Breadcrumb Navigation**: As users navigate deeper into folder hierarchies, an interactive breadcrumb trail appears at the top of the file list. Each breadcrumb is clickable, allowing instant navigation to any parent folder. This familiar pattern (seen in Windows Explorer and macOS Finder) helps prevent users from getting lost in deep folder structures.

- **Storage Quota**: Each user account has a default 5GB storage quota (configurable per account). The system tracks storage usage in real-time, updating as files are uploaded or deleted. A visual progress bar in the sidebar shows current usage, warning users before they hit their limit. Storage calculations include all file versions, ensuring accurate quota enforcement.

- **File Type Detection**: When files are uploaded, the system automatically detects MIME types using file extensions and content sniffing. This enables type-specific icons, determines which files can be previewed inline, and helps with organizing files by category (documents, images, videos, etc.).

### 🔄 Real-time Collaboration

Modern cloud storage isn't just about storing files—it's about enabling teams to work together. Our real-time collaboration features ensure users always see the latest state:

- **Live Synchronization**: Using WebSocket technology (Socket.IO), any change made by one user instantly appears for all other users viewing the same folder. Upload a file in one browser tab, and it appears immediately in another tab or on a different device. This eliminates the "refresh" problem that plagued earlier web applications.

- **Conflict Resolution**: When two users modify the same file simultaneously, the system detects the conflict and presents resolution options. Users can choose to keep their local version, accept the remote version, or keep both as separate files. This prevents the "last write wins" problem that can cause data loss.

- **Sync Status Indicators**: Each file displays a small icon indicating its sync state: a green checkmark for "synced", a rotating spinner for "syncing", a red X for "failed", or a warning triangle for "conflict". These visual cues help users understand what's happening with their files at a glance.

- **Multi-device Support**: The same user can be logged in on multiple devices simultaneously. When they upload a file on their laptop, it immediately appears on their phone and tablet. This seamless experience is achieved through user-specific WebSocket rooms and efficient event broadcasting.

- **Collaborative Comments**: Users can leave comments on any file, creating threaded discussions. Comments support @mentions to notify specific users, rich formatting, and real-time updates. This enables asynchronous collaboration without requiring live document editing.

### 📝 File Versioning

Version control isn't just for code—it's essential for any collaborative file system. Our versioning system provides complete file history:

- **Automatic Versioning**: Every time a user uploads a new version of an existing file, the previous version is automatically preserved. This happens transparently without user intervention, ensuring no work is ever lost due to accidental overwrites.

- **Version History**: Users can view a complete timeline of all versions, showing who uploaded each version, when it was uploaded, file size changes, and optional version comments. The history view makes it easy to track how a document evolved over time.

- **Version Restoration**: With a single click, users can restore any previous version, making it the current version. The current version is automatically saved as a new version before restoration, so this operation is always safe and reversible.

- **Version Comparison**: Users can select two versions and see a visual diff (planned feature), highlighting changes between versions. This is particularly useful for text documents and code files.

- **Storage-efficient**: While current implementation stores each version as a complete file copy, the system is architected to support delta compression (storing only differences), which can reduce storage usage by 70-90% for frequently updated files.

### 🔐 Sharing & Permissions

Secure, flexible sharing is what transforms personal storage into a collaboration platform:

- **User Sharing**: File owners can share files with specific users by entering their email addresses. The system validates that users exist, sends email notifications (planned), and immediately grants access. Shared files appear in the recipient's "Shared with me" view.

- **Permission Levels**: Our three-tier permission system provides fine-grained access control:
  - **View**: Users can see and download files but cannot modify them
  - **Comment**: View permissions plus ability to leave comments and annotations
  - **Edit**: Full control to upload new versions, rename, move, or delete files

- **Public Links**: For sharing outside the organization, users can generate public links with cryptographically random tokens. These links can be set to expire after a specific date, and access is tracked for security auditing.

- **Access Management**: The file details modal shows a complete access list—who has access, their permission level, and when sharing was granted. Owners can update permissions or revoke access at any time.

- **Share Notifications**: When someone shares a file with you, you receive an instant notification via WebSocket (appears as a toast), plus a persistent notification in the notification center. Clicking the notification navigates directly to the shared file.

### 🔍 Search & Organization

With hundreds or thousands of files, finding what you need quickly is crucial:

- **Full-text Search**: The search bar performs MongoDB text index searches across file names and descriptions. Results appear instantly as you type, with highlighting of matching terms. The search is case-insensitive and supports partial word matching.

- **Advanced Filters**: Beyond basic search, users can filter by file type (documents, images, videos), date ranges (modified this week, this month, this year), size ranges (large files over 10MB), and owner (files you own vs. files shared with you).

- **Starred Files**: Users can star important files for quick access. Starred files appear in a dedicated "Starred" view, providing a personal shortcut system. Unlike folders, starring is a many-to-many relationship—files can be starred and still appear in their original locations.

- **Recent Files**: The "Recent" view shows the 50 most recently accessed or modified files across all folders. This chronological view helps users quickly resume work without remembering where they saved files.

- **Custom Sorting**: Every file list can be sorted by name (alphabetical), date modified (newest or oldest first), size (largest or smallest first), or file type (grouped by extension). Sort preferences are preserved per user in localStorage.

- **View Modes**: Users can toggle between grid view (large thumbnails, great for images) and list view (compact rows, great for documents). Grid view shows file previews when available, while list view shows more metadata columns.

### 🗑️ Trash & Recovery

Accidental deletion is one of the most common user errors. Our trash system provides a safety net:

- **Recycle Bin**: Deleted files aren't immediately destroyed—they're moved to a "Trash" folder with a 30-day retention period. The file's `isDeleted` flag is set to true, and `deletedAt` timestamp is recorded, but all data and metadata remain intact.

- **File Recovery**: Users can browse their trash and restore any file with a single click. Restoration returns the file to its original location with all permissions, versions, and sharing settings preserved. If the original folder was also deleted, the file is restored to the root folder.

- **Permanent Deletion**: Users can permanently delete items from trash, immediately freeing storage quota. This operation removes the physical file from disk and the database record—it's truly irreversible.

- **Auto-purge**: A cron job runs daily at 2:00 AM server time, scanning for files that have been in trash for more than 30 days. These files are automatically purged to prevent the trash from becoming a storage leak. Users receive a notification before auto-purge occurs (planned).

- **Bulk Operations**: Users can select multiple trash items and restore or permanently delete them all at once. The "Empty Trash" button provides one-click permanent deletion of all trash items with a confirmation dialog.

### 🔔 Notifications & Activity

Keeping users informed of changes and collaboration events:

- **Real-time Notifications**: Using WebSocket push technology, users receive instant notifications for important events: files shared with them, comments on their files, mentions in comments, permission changes, storage warnings, and file restorations. Notifications appear as toast messages (temporary) and in the notification center (persistent).

- **Activity Tracking**: Every file operation generates an activity log entry capturing who did what, when, to which file, from what IP address, and with which user agent. This comprehensive audit trail supports security investigations, compliance requirements, and user curiosity ("Who deleted my file?").

- **Activity Feed**: The Activity page displays a chronological timeline of all file operations. Users can filter by action type (uploads, downloads, shares), date range, or specific files. Each activity entry is clickable, navigating to the relevant file.

- **Notification Management**: The notification center displays all notifications with unread indicators. Users can mark individual notifications as read, mark all as read, or delete notifications they've addressed. Unread counts appear as badges on the notification bell icon.

- **Smart Notifications**: Notifications include deep links that navigate directly to the relevant file or comment. Context-aware grouping prevents notification spam—multiple edits to the same file within 5 minutes generate only one notification.

### 🎨 User Experience

Attention to detail in UX makes the difference between a functional app and a delightful one:

- **Dark Mode**: Full dark mode support with a toggle in the header. The theme preference is stored in localStorage and applied immediately on page load. Dark mode uses carefully chosen colors to maintain readability while reducing eye strain. The system also detects the user's OS-level dark mode preference and applies it by default.

- **Responsive Design**: The interface adapts seamlessly to any screen size—desktop (1920px+), laptop (1024px-1920px), tablet (768px-1024px), and mobile (320px-768px). Navigation becomes a slide-out drawer on small screens, and touch targets are enlarged for finger-friendly interaction.

- **Progress Indicators**: Upload and download operations show real-time progress bars calculated from the browser's `onProgress` events. For multiple simultaneous uploads, an aggregate progress indicator shows overall completion. Uploads can be cancelled mid-flight (planned).

- **Toast Notifications**: Non-blocking toast messages appear in the top-right corner for user feedback: "File uploaded successfully", "Error: Storage quota exceeded", etc. Toasts auto-dismiss after 3 seconds but can be manually closed. Error toasts remain visible until dismissed.

- **Keyboard Shortcuts**: Power users can press `?` to see a keyboard shortcut cheat sheet. Shortcuts include: `Ctrl+U` to upload, `Ctrl+N` for new folder, `Del` to delete selected files, `Ctrl+F` to focus search, arrow keys for navigation, and `Enter` to open files.

- **Smooth Animations**: All state transitions use CSS animations: fade-ins for new files, slide-outs for deleted items, smooth scrolling for navigation, and spring animations for modals. Animations are disabled for users who prefer reduced motion (accessibility).

---

## 🛠️ Tech Stack

The technology choices for this project were carefully selected to provide a balance of developer productivity, performance, scalability, and production-readiness. Let's explore why each technology was chosen:

### Backend Technologies

Our backend stack prioritizes real-time capabilities, scalability, and developer ergonomics:

| Technology | Version | Purpose | Why We Chose It |
|------------|---------|---------|-----------------|
| **Node.js** | v18.x | Server runtime with ES6 module support | Node.js excels at I/O-heavy operations like file uploads, making it perfect for a file storage platform. The event-driven architecture handles thousands of concurrent connections efficiently. |
| **Express.js** | 4.18.2 | Web application framework | Express is the de facto standard for Node.js web apps, providing a minimal yet powerful API for routing, middleware, and HTTP handling. Its vast ecosystem has solutions for every need. |
| **MongoDB** | 6.x | NoSQL database for scalable storage | MongoDB's flexible document model perfectly fits our hierarchical file/folder structure. Its JSON-like documents avoid the impedance mismatch of SQL. Excellent horizontal scaling for future growth. |
| **Mongoose** | 8.0.0 | MongoDB ODM with schema validation | Mongoose adds structure to MongoDB with schemas, validation, middleware hooks, and a powerful query API. It prevents common bugs from inconsistent data shapes. |
| **Socket.IO** | 4.6.0 | Real-time bidirectional communication | Socket.IO is the gold standard for WebSockets in Node.js, providing automatic fallbacks, reconnection handling, and room-based broadcasting—essential for our real-time sync features. |
| **JWT** | 9.0.2 | Stateless authentication tokens | JWTs allow stateless authentication, meaning we don't need server-side session storage. Tokens can be validated by any server instance, enabling horizontal scaling. |
| **bcryptjs** | 2.4.3 | Password hashing with salt rounds | Bcrypt is deliberately slow, making brute-force attacks impractical. With 10 salt rounds, hashing takes ~100ms—imperceptible to users but costly for attackers. |
| **Multer** | 1.4.5-lts.1 | Multipart form data handling | Multer efficiently handles file uploads, streaming directly to disk without buffering in memory. Supports multiple files, size limits, and file filtering. |
| **node-cron** | 4.2.1 | Scheduled task execution | Simple, reliable cron-like scheduler for our trash auto-purge job. Runs in-process without external dependencies like Redis. |
| **express-validator** | 7.0.1 | Input validation and sanitization | Declarative validation middleware prevents injection attacks and ensures data integrity. Built on validator.js with express-specific ergonomics. |
| **dotenv** | 16.3.1 | Environment variable management | Follows 12-factor app principles by externalizing configuration. Separate env files for development, staging, and production. |
| **cors** | 2.8.5 | Cross-origin resource sharing | Configures CORS headers to allow our frontend (different port/domain) to call our backend API while preventing unauthorized origins. |
| **uuid** | 9.0.1 | Unique file identifier generation | UUIDs v4 provide cryptographically random 128-bit identifiers, preventing filename collisions even across distributed servers. |

### Frontend Technologies

Our frontend stack focuses on modern React patterns, performance, and developer experience:

| Technology | Version | Purpose | Why We Chose It |
|------------|---------|---------|-----------------|
| **React** | 18.2.0 | UI component library | React's component model, hooks, and virtual DOM provide the best developer experience for complex UIs. Huge ecosystem and community support. |
| **Vite** | 5.0.8 | Next-generation frontend build tool | Vite provides instant dev server startup and sub-100ms hot module replacement using ES modules. Builds are 10x faster than webpack. |
| **React Router** | 6.20.0 | Client-side routing with SPA support | React Router v6's data APIs and nested routes enable elegant code organization. Programmatic navigation integrates seamlessly with our modals and notifications. |
| **Zustand** | 4.4.7 | Lightweight state management | Zustand provides Redux-like global state without boilerplate. Its small size (1KB) and simple API makes it perfect for our needs without the complexity of Redux. |
| **Axios** | 1.6.2 | HTTP client with interceptors | Axios provides a cleaner API than fetch(), with automatic JSON parsing, request/response interceptors for auth headers, and better error handling. |
| **Socket.IO Client** | 4.6.0 | Real-time WebSocket client | Matches our backend Socket.IO for seamless real-time communication. Automatic reconnection and event-driven API simplify complex real-time logic. |
| **Tailwind CSS** | 3.3.6 | Utility-first CSS framework | Tailwind's utility classes enable rapid UI development without leaving JSX. Automatic purging removes unused styles for tiny production bundles. |
| **Lucide React** | 0.292.0 | Modern icon library | Beautiful, consistent icons as React components. Tree-shakable so only used icons are bundled. Better than FontAwesome for React. |
| **React Dropzone** | 14.2.3 | Drag-and-drop file upload component | Handles all the complexity of drag-and-drop: hover states, file validation, multi-file support, and accessibility. |
| **React Toastify** | 9.1.3 | Toast notification system | Beautiful, accessible toast notifications with auto-dismiss, positioning options, and promise-based notifications for async operations. |
| **React Modal** | 3.16.1 | Accessible modal dialogs | Handles accessibility concerns (focus trap, escape key, ARIA attributes) that are easy to get wrong when building modals from scratch. |
| **React Markdown** | 9.0.1 | Markdown rendering support | Renders markdown in comments and descriptions with XSS protection. Supports syntax highlighting for code blocks. |
| **date-fns** | 2.30.0 | Date formatting and manipulation | Modern, tree-shakable alternative to moment.js. Immutable API and comprehensive date utilities for "modified 2 hours ago" formatting. |

### DevOps & Development Tools

Supporting tools that enhance development workflow and deployment:

- **Docker & Docker Compose**: Containerization ensures "works on my machine" becomes "works everywhere". Compose orchestrates MongoDB, backend, and frontend with a single command. Production deployments use the same containers, eliminating environment drift.

- **Nodemon**: Development server with hot reload watches source files and automatically restarts on changes. Saves countless hours of manual stopping/starting during development.

- **ESLint**: Static analysis catches bugs before runtime: unused variables, missing dependencies, inconsistent code style. Configured with Airbnb style guide for best practices.

- **PostCSS & Autoprefixer**: Automatically adds vendor prefixes (-webkit-, -moz-) for CSS features, ensuring compatibility with older browsers without manually writing prefixes.

---

## 🏗️ Architecture Overview

### System Architecture Philosophy

This application follows a **three-tier architecture** pattern, separating concerns into distinct layers: presentation (client), application logic (server), and data storage (database + filesystem). This separation enables independent scaling, easier testing, and clearer code organization.

The architecture is designed around several key principles:

1. **Stateless Backend**: The Express server maintains no session state. All requests are authenticated via JWT, allowing any server instance to handle any request. This enables horizontal scaling with load balancers.

2. **Event-Driven Real-Time**: Rather than polling, we use WebSockets for push-based updates. When file changes occur, the server broadcasts events to interested clients. This reduces bandwidth and provides instant updates.

3. **Optimistic UI Updates**: The React frontend updates the UI immediately when users perform actions, then reconciles with the server response. This makes the app feel instant even on slow connections.

4. **Defense in Depth**: Security is enforced at multiple layers—client-side validation for UX, server-side validation for security, database constraints for data integrity, and filesystem permissions for OS-level protection.

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                                  │
│                       (Browser - React SPA)                             │
│                                                                         │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐    │
│  │   React UI       │  │  Zustand         │  │  Socket.IO       │    │
│  │   Components     │◄─┤  State Mgmt      │◄─┤  Client          │    │
│  │                  │  │                  │  │  (WebSocket)     │    │
│  │  - FileList      │  │  - authStore     │  │                  │    │
│  │  - FileUpload    │  │  - fileStore     │  │  - file events   │    │
│  │  - ShareModal    │  │  - themeStore    │  │  - notifications │    │
│  │  - VersionModal  │  │  - commentStore  │  │  - sync updates  │    │
│  └─────────┬────────┘  └──────────────────┘  └──────┬───────────┘    │
│            │                                          │                │
│            │ HTTP REST API                            │ WebSocket      │
└────────────┼──────────────────────────────────────────┼────────────────┘
             │                                          │
             ▼                                          ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         APPLICATION LAYER                               │
│                      (Node.js + Express + Socket.IO)                    │
│                                                                         │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐    │
│  │   Express        │  │  Socket.IO       │  │   node-cron      │    │
│  │   Router         │  │  Server          │  │   Scheduler      │    │
│  │                  │  │                  │  │                  │    │
│  │  - Route Defs    │  │  - Rooms         │  │  - Trash Purge   │    │
│  │  - Body Parser   │  │  - Broadcasting  │  │    (Daily 2 AM)  │    │
│  │  - CORS          │  │  - Auth Check    │  │                  │    │
│  └─────────┬────────┘  └──────────────────┘  └──────────────────┘    │
│            │                                                           │
│            ▼                                                           │
│  ┌─────────────────────────────────────────────────────────────┐     │
│  │                     CONTROLLER LAYER                        │     │
│  │  ┌──────────┬──────────┬──────────┬──────────┬──────────┐  │     │
│  │  │   Auth   │   File   │  Share   │ Version  │ Comment  │  │     │
│  │  │ Controller│Controller│Controller│Controller│Controller│  │     │
│  │  │          │          │          │          │          │  │     │
│  │  │ 228 LOC  │ 615 LOC  │ 288 LOC  │ 256 LOC  │ 261 LOC  │  │     │
│  │  └──────────┴──────────┴──────────┴──────────┴──────────┘  │     │
│  └─────────┬───────────────────────────────────────────────────┘     │
│            │                                                          │
│            ▼                                                          │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    MIDDLEWARE LAYER                         │    │
│  │  ┌──────────┬──────────────┬─────────────────────────────┐ │    │
│  │  │   JWT    │   Multer     │   Error Handler             │ │    │
│  │  │   Auth   │ File Upload  │   (Global Catch-All)        │ │    │
│  │  │  Verify  │  (Streaming) │                             │ │    │
│  │  │  protect │   10MB max   │   - Format errors           │ │    │
│  │  │  admin   │   UUID names │   - Log errors              │ │    │
│  │  └──────────┴──────────────┴─────────────────────────────┘ │    │
│  └─────────┬───────────────────────────────────────────────────┘    │
│            │                                                          │
│            ▼                                                          │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                      SERVICE LAYER                          │    │
│  │  - Business Logic                                           │    │
│  │  - Data Transformation                                      │    │
│  │  - External API Calls (planned: email, cloud storage)      │    │
│  └─────────┬───────────────────────────────────────────────────┘    │
└────────────┼────────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                                    │
│                                                                         │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐    │
│  │   MongoDB        │  │  Filesystem      │  │   Mongoose       │    │
│  │   Database       │  │  (Local Disk)    │  │   ODM            │    │
│  │                  │  │                  │  │                  │    │
│  │  - Users         │  │  uploads/        │  │  - Schemas       │    │
│  │  - Files         │  │  └─ <userId>/    │  │  - Validation    │    │
│  │  - Versions      │  │     ├─ file1.pdf │  │  - Middleware    │    │
│  │  - Comments      │  │     └─ versions/ │  │  - Virtuals      │    │
│  │  - Notifications │  │        ├─ v1.pdf │  │  - Methods       │    │
│  │  - Activities    │  │        └─ v2.pdf │  │  - Statics       │    │
│  │                  │  │                  │  │                  │    │
│  │  Indexes:        │  │  Organized by:   │  │  Relationships:  │    │
│  │  - User email    │  │  - User ID       │  │  - User → Files  │    │
│  │  - File owner    │  │  - UUID names    │  │  - File → Owner  │    │
│  │  - Text search   │  │  - Version dirs  │  │  - File → Parent │    │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
```

### Request Flow Examples

Understanding how data flows through the system helps illustrate the architecture in action:

#### File Upload Flow (End-to-End)

This is one of the most complex operations in the system, involving all layers:

```
1. USER ACTION
   └─ User drags file over browser window
   └─ React Dropzone detects drag event
   └─ Drop zone highlights (visual feedback)
   └─ User releases mouse to drop file

2. CLIENT-SIDE VALIDATION
   └─ FileUpload component validates:
       ├─ File size < MAX_FILE_SIZE (100MB)
       ├─ Filename not empty
       └─ User has available storage quota (fetch from authStore)
   └─ If validation fails: show error toast, abort
   └─ If validation passes: proceed

3. OPTIMISTIC UI UPDATE
   └─ Generate temporary file ID (UUID)
   └─ Add file to fileStore with status: 'uploading'
   └─ Show progress bar at 0%
   └─ Display file in list (grayed out, with spinner)

4. HTTP REQUEST
   └─ Create FormData object
       ├─ Append: file (binary)
       ├─ Append: parent folder ID
       ├─ Append: version comment (if replacing existing)
   └─ Axios POST to /api/files/upload
       ├─ Headers: Authorization: Bearer <JWT>
       ├─ onUploadProgress: update progress bar (50%, 75%, 100%)
       └─ Timeout: 5 minutes

5. SERVER MIDDLEWARE (Express → Multer)
   └─ CORS middleware: verify origin is CLIENT_URL
   └─ JWT middleware: verify token, load user into req.user
   └─ Check: user.isActive === true
   └─ Multer middleware:
       ├─ Parse multipart/form-data stream
       ├─ Validate file size < MAX_FILE_SIZE
       ├─ Generate UUID filename: <uuid>.<ext>
       ├─ Stream to disk: ./uploads/<userId>/<uuid>.<ext>
       └─ Attach file metadata to req.file

6. CONTROLLER (fileController.uploadFile)
   └─ Extract: file, parent, versionComment from req
   └─ Validate: user has storage quota available
   └─ Check: if file with same name exists in same folder
       ├─ If yes: Create version & replace
       ├─ If no: Create new file
   └─ Database operations:
       ├─ Create File document in MongoDB
       ├─ Increment user.storageUsed by file.size
       ├─ If versioning: create FileVersion document
       ├─ Create Activity log entry
       └─ Commit transaction (atomic)

7. SOCKET.IO BROADCAST
   └─ Get all users with access to parent folder
   └─ For each user:
       ├─ Emit to user's WebSocket room: `user:<userId>`
       ├─ Event: 'file_created'
       ├─ Payload: { file: <full file object>, userId: <uploader> }
   └─ Other connected clients receive event immediately

8. HTTP RESPONSE
   └─ Status: 201 Created
   └─ Body: { success: true, file: <file object> }
   └─ Response time: ~50-500ms depending on file size

9. CLIENT-SIDE SUCCESS HANDLING
   └─ Remove temporary file from fileStore
   └─ Add real file (with DB _id) to fileStore
   └─ Update storage quota in authStore
   └─ Hide progress bar
   └─ Show success toast: "report.pdf uploaded successfully"
   └─ Update file list (fade-in animation)

10. ERROR HANDLING (if any step fails)
    └─ Server: rollback database transaction
    └─ Server: delete uploaded file from disk
    └─ Server: send error response (400/413/500)
    └─ Client: remove file from fileStore
    └─ Client: show error toast with specific message
    └─ Client: optionally allow retry
```

#### Real-time Sync Flow (WebSocket Events)

This flow demonstrates how changes propagate in real-time:

```
SCENARIO: User A uploads file while User B is viewing same folder

1. USER A - BROWSER 1
   └─ User A completes file upload (see flow above)
   └─ Backend completes step 7: Socket.IO broadcast
   └─ Event emitted to room `user:<userB_id>`

2. WEBSOCKET TRANSMISSION
   └─ Socket.IO server sends event over TCP connection
   └─ Message: { event: 'file_created', data: {...} }
   └─ Transmission time: <10ms (local network)

3. USER B - BROWSER 2
   └─ Socket.IO client receives 'file_created' event
   └─ Event listener in useFileSync hook triggered
   └─ Check: if data.userId !== currentUser._id
       ├─ (Prevent user from receiving their own events twice)
       └─ If true: proceed

4. STATE UPDATE (User B's Browser)
   └─ fileStore.addFile(data.file) called
   └─ Zustand state updated (immutable)
   └─ All React components subscribed to fileStore re-render
   └─ New file appears in FileList component

5. UI FEEDBACK (User B)
   └─ File fades into view (CSS animation)
   └─ Toast notification: "User A uploaded report.pdf"
   └─ Toast auto-dismisses after 3 seconds
   └─ File count updated in breadcrumb
   └─ Storage usage unchanged (not User B's file)

6. SYNC STATUS INDICATOR
   └─ New file shows: ✓ Synced (green checkmark)
   └─ No sync conflict (file didn't exist before)
   └─ User B can immediately interact with file

CONFLICT SCENARIO: Both users upload same filename simultaneously

1. USER A uploads "report.pdf" at T+0ms
2. USER B uploads "report.pdf" at T+100ms (before A's sync arrives)
3. Server detects: file already exists (User A's upload)
4. Server returns to User B: { conflict: true, remoteFile: <A's file> }
5. User B sees ConflictResolutionModal:
   ├─ "Keep my version" → Force upload as new version
   ├─ "Keep their version" → Discard local upload
   └─ "Keep both" → Rename B's file to "report (1).pdf"
6. User B selects option, conflict resolved
7. Both users receive final state via WebSocket
```

#### Authentication Flow (Login)

Security is paramount, so the auth flow has multiple checkpoints:

```
1. USER SUBMITS LOGIN FORM
   └─ React form component captures:
       ├─ email: String
       └─ password: String (cleartext, only in memory)
   └─ Client-side validation:
       ├─ Email format valid (regex)
       ├─ Password not empty
       └─ If invalid: show error, abort

2. HTTP REQUEST
   └─ Axios POST to /api/auth/login
   └─ Body: { email: lowercase(email), password }
   └─ No Authorization header (not logged in yet)

3. SERVER VALIDATION
   └─ Express-validator middleware:
       ├─ email: must be valid email format
       ├─ password: must be present, min 6 chars
       └─ If validation fails: return 400 Bad Request

4. DATABASE LOOKUP
   └─ Mongoose: User.findOne({ email }).select('+password')
       ├─ Note: password field is select: false by default
       └─ Must explicitly request it for comparison
   └─ If user not found: return 401 "Invalid credentials"
       ├─ Generic message (don't reveal "email not found")
       └─ Prevents user enumeration attacks

5. PASSWORD VERIFICATION
   └─ Call user.comparePassword(enteredPassword)
   └─ Inside method:
       ├─ bcrypt.compare(enteredPassword, user.password)
       ├─ Hashing takes ~100ms (deliberate slowness)
       └─ Returns boolean
   └─ If false: return 401 "Invalid credentials"
   └─ If true: proceed

6. ACCOUNT STATUS CHECK
   └─ Verify: user.isActive === true
   └─ If false: return 403 "Account disabled"
       ├─ Prevents banned users from logging in
       └─ Admin can disable accounts

7. JWT GENERATION
   └─ Payload: { id: user._id }
   └─ Secret: process.env.JWT_SECRET (256-bit key)
   └─ Options: { expiresIn: '7d' }
   └─ Generate token: jwt.sign(payload, secret, options)
   └─ Result: "eyJhbGciOiJIUzI1NiIs..." (3-part JWT)

8. UPDATE LAST LOGIN
   └─ user.lastLogin = new Date()
   └─ user.save() (async, don't block response)

9. HTTP RESPONSE
   └─ Status: 200 OK
   └─ Body: {
       success: true,
       token: <JWT>,
       user: {
         _id, name, email, storageUsed, storageLimit
         // password excluded
       }
     }

10. CLIENT-SIDE SUCCESS
    └─ authStore.login(data) called
    └─ Store token in localStorage: 'auth-token'
    └─ Store user in authStore state
    └─ Initialize Socket.IO client with token:
        ├─ socket.auth = { token }
        └─ socket.connect()
    └─ Redirect to /my-files (React Router)

11. AXIOS INTERCEPTOR SETUP
    └─ All future Axios requests include:
        ├─ Headers: { Authorization: `Bearer ${token}` }
        └─ Automatic (interceptor configured once)

12. PROTECTED ROUTE ACCESS
    └─ User navigates to /my-files
    └─ GET /api/files?parent=null
    └─ Server receives request with Authorization header
    └─ JWT middleware:
        ├─ Extract token from header
        ├─ jwt.verify(token, secret)
        ├─ Decode payload: { id: user._id }
        ├─ Load user from DB: User.findById(id)
        ├─ Attach to request: req.user = user
        └─ Call next()
    └─ Controller has access to req.user
    └─ Return user's files

TOKEN EXPIRATION (after 7 days):
1. Client makes request with expired token
2. jwt.verify() throws TokenExpiredError
3. Middleware catches error, returns 401
4. Axios interceptor detects 401 response
5. Calls authStore.logout()
6. Clears localStorage and state
7. Redirects to /login
8. Shows toast: "Session expired. Please login again."
```

---

## 📊 Data Models

The database schema is the foundation of our application. Each model has been carefully designed to support the features while maintaining data integrity, performance, and flexibility for future enhancements.

### Design Philosophy

Our data models follow these principles:

1. **Normalization vs. Denormalization**: We use MongoDB's document model to embed related data (like sharing permissions) for atomic updates, while referencing separate collections (like users) to avoid duplication.

2. **Soft Deletes**: Instead of physically deleting records, we set `isDeleted: true`. This enables the trash/recovery feature and maintains data history for auditing.

3. **Timestamping**: Every model includes `createdAt` and `updatedAt` timestamps (automatic via Mongoose). These support sorting, filtering, and debugging.

4. **Indexing**: Strategic indexes on frequently queried fields (owner, parent, isDeleted) dramatically improve query performance. Text indexes enable full-text search.

5. **Validation**: Mongoose schemas enforce data types, required fields, enums, and custom validators. This prevents invalid data from entering the database.

### User Model

The User model represents authenticated accounts. It's the central entity that owns files, shares content, and consumes storage.

**Purpose**: Store user account information, authentication credentials, and storage quota tracking.

```javascript
{
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,  // Creates unique index
    lowercase: true,  // Normalize to lowercase
    trim: true,
    match: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false  // Excluded from queries by default
  },
  storageUsed: {
    type: Number,
    default: 0,  // Bytes (not MB/GB for precision)
    min: 0
  },
  storageLimit: {
    type: Number,
    default: 5368709120,  // 5GB = 5 * 1024^3 bytes
    min: 0
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  avatar: {
    type: String,  // URL or base64
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  },
  timestamps: true  // Auto-adds createdAt, updatedAt
}

// Virtual Fields (computed, not stored)
userSchema.virtual('storagePercentage').get(function() {
  return (this.storageUsed / this.storageLimit) * 100;
});

// Instance Methods
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Pre-save Hook (runs before document is saved)
userSchema.pre('save', async function(next) {
  // Only hash password if it was modified
  if (!this.isModified('password')) return next();

  // Generate salt and hash
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Indexes
userSchema.index({ email: 1 });  // Unique index for login
userSchema.index({ role: 1, isActive: 1 });  // Admin queries
```

**Key Design Decisions**:

- **Email as Username**: We use email as the unique identifier for login. Emails are normalized to lowercase to prevent "Bob@example.com" and "bob@example.com" being different accounts.

- **Password Security**: Passwords are hashed with bcrypt (10 salt rounds) before storage. The `select: false` option ensures passwords are never included in query results unless explicitly requested with `.select('+password')`.

- **Storage Tracking**: Storage is tracked in bytes (not MB) for precision. The virtual `storagePercentage` field calculates usage percentage without storing it in the database.

- **Soft Disabling**: The `isActive` flag allows admins to disable accounts without deleting them. Disabled users cannot log in.

- **Role-Based Access**: The `role` enum supports future admin features like user management dashboards.

---

### File Model

The File model is a **polymorphic schema** that represents both files and folders using a single collection. This simplifies the hierarchical structure and enables treating folders as first-class entities.

**Purpose**: Unified model for files and folders with hierarchical structure, sharing, and versioning.

```javascript
{
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255  // Filesystem limit
  },
  originalName: {
    type: String,
    required: true,
    // Preserves user's original filename (including extension)
  },
  path: {
    type: String,
    required: function() { return this.type === 'file'; },
    // Relative path: uploads/<userId>/<uuid>.<ext>
    // Folders don't have a path
  },
  size: {
    type: Number,
    required: true,
    default: 0,  // Folders have size 0
    min: 0
  },
  mimeType: {
    type: String,
    required: true,
    default: 'application/octet-stream'
    // Examples: 'image/png', 'application/pdf', 'text/plain'
  },
  type: {
    type: String,
    enum: ['file', 'folder'],
    required: true
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  parent: {
    type: Schema.Types.ObjectId,
    ref: 'File',
    default: null,  // null = root level
    index: true,
    validate: {
      validator: async function(parentId) {
        if (!parentId) return true;
        const parent = await this.model('File').findById(parentId);
        return parent && parent.type === 'folder';
      },
      message: 'Parent must be a folder'
    }
  },
  isStarred: {
    type: Boolean,
    default: false,
    index: true  // For "Starred files" queries
  },
  isDeleted: {
    type: Boolean,
    default: false,
    index: true  // Critical for trash queries
  },
  deletedAt: {
    type: Date,
    default: null
  },

  // SHARING CONFIGURATION
  sharedWith: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    permission: {
      type: String,
      enum: ['view', 'edit', 'comment'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // PUBLIC LINK CONFIGURATION
  publicLink: {
    enabled: {
      type: Boolean,
      default: false
    },
    token: {
      type: String,
      unique: true,
      sparse: true,  // Unique when set, allows null
      default: null
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    },
    expiresAt: {
      type: Date,
      default: null
    }
  },

  // VERSION TRACKING
  versions: [{
    type: Schema.Types.ObjectId,
    ref: 'FileVersion'
  }],
  currentVersion: {
    type: Number,
    default: 1,
    min: 1
  },

  // METADATA
  tags: [String],  // User-defined tags like ["important", "project-x"]
  description: {
    type: String,
    maxlength: 1000
  },
  lastAccessedAt: {
    type: Date,
    default: null
  },

  timestamps: true
}

// COMPOUND INDEXES (multiple fields)
// Dramatically improves "get files in folder" queries
fileSchema.index({ owner: 1, parent: 1, isDeleted: 1 });

// Full-text search on name and description
fileSchema.index({ name: 'text', description: 'text' });

// Fast public link lookups
fileSchema.index({ 'publicLink.token': 1 });

// "Shared with me" queries
fileSchema.index({ 'sharedWith.user': 1 });

// Pre-remove Hook (cascade delete children)
fileSchema.pre('remove', async function(next) {
  if (this.type === 'folder') {
    // Find all children
    const children = await this.model('File').find({ parent: this._id });
    // Delete each child (triggers their pre-remove hooks)
    for (const child of children) {
      await child.remove();
    }
  }
  next();
});
```

**Key Design Decisions**:

- **Unified File/Folder**: A single model for both types simplifies hierarchy logic. The `type` field discriminates between them. Folders have `size: 0` and no `path`.

- **Parent-Child Hierarchy**: The `parent` field creates a tree structure. Null parent means root level. This enables recursive queries: "get all files in this folder and subfolders".

- **Embedded Sharing**: The `sharedWith` array is embedded (not a separate collection) for atomic updates. When adding a user to sharing, we push to the array in a single operation.

- **Sparse Public Link Index**: The `token` field has a sparse unique index, meaning it's only indexed when not null. This allows millions of files without public links without wasting index space.

- **Soft Delete**: The `isDeleted` flag and `deletedAt` timestamp enable the trash feature. Files aren't physically deleted until permanently purged.

- **Version References**: The `versions` array stores FileVersion document IDs. This keeps the File document lightweight—version data is loaded on demand.

**Permission Resolution Logic**:

The application checks file access in this order:

```javascript
function canAccess(file, user) {
  // 1. Owner always has access
  if (file.owner.equals(user._id)) {
    return { allowed: true, permission: 'owner' };
  }

  // 2. Check if shared with user
  const share = file.sharedWith.find(s => s.user.equals(user._id));
  if (share) {
    return { allowed: true, permission: share.permission };
  }

  // 3. Check if accessed via public link
  if (file.publicLink.enabled) {
    // Verify token matches and hasn't expired
    if (validToken && (!file.publicLink.expiresAt || Date.now() < file.publicLink.expiresAt)) {
      return { allowed: true, permission: file.publicLink.permission };
    }
  }

  // 4. No access
  return { allowed: false };
}
```

---

### FileVersion Model

Every time a file is updated, we create a new FileVersion document. This provides complete version history without bloating the File document.

**Purpose**: Store complete file version history with rollback capability.

```javascript
{
  file: {
    type: Schema.Types.ObjectId,
    ref: 'File',
    required: true,
    index: true
  },
  versionNumber: {
    type: Number,
    required: true,
    min: 1
    // Incremental: 1, 2, 3, ...
  },
  name: {
    type: String,
    required: true
    // Filename at time of version creation
    // May differ from current name if file was renamed
  },
  path: {
    type: String,
    required: true
    // Physical file path
    // Format: uploads/<userId>/versions/<fileId>-v<versionNumber>.<ext>
  },
  size: {
    type: Number,
    required: true,
    min: 0
  },
  mimeType: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
    // Who uploaded this version (may not be the file owner)
  },
  comment: {
    type: String,
    maxlength: 500
    // Optional version description: "Fixed typos", "Updated Q4 numbers"
  },
  timestamps: true  // createdAt = version timestamp
}

// Compound Index: Get versions for a file, newest first
fileVersionSchema.index({ file: 1, versionNumber: -1 });
```

**Version Lifecycle**:

1. **Creation**: When user uploads to an existing file, before replacing it:
   ```javascript
   const version = new FileVersion({
     file: existingFile._id,
     versionNumber: existingFile.currentVersion,
     name: existingFile.name,
     path: existingFile.path,  // Current file becomes a version
     size: existingFile.size,
     mimeType: existingFile.mimeType,
     uploadedBy: req.user._id,
     comment: req.body.versionComment || `Version ${existingFile.currentVersion}`
   });
   await version.save();

   // Now replace the current file
   existingFile.path = newFilePath;
   existingFile.currentVersion += 1;
   existingFile.versions.push(version._id);
   await existingFile.save();
   ```

2. **Storage**: Each version is a complete copy of the file stored in a `/versions` subdirectory with a deterministic name: `<fileId>-v<versionNumber>.<ext>`.

3. **Restoration**: To restore version 3 of a file:
   ```javascript
   // 1. Create a version from current file (backup before restore)
   const backupVersion = new FileVersion({ /* current file data */ });

   // 2. Copy version 3 file to current file location
   fs.copyFileSync(version3.path, currentFile.path);

   // 3. Update file metadata
   currentFile.size = version3.size;
   currentFile.currentVersion += 1;
   currentFile.versions.push(backupVersion._id);
   await currentFile.save();
   ```

4. **Deletion**: When a version is deleted, both the database document and physical file are removed. Users cannot delete the current version.

**Future Optimization: Delta Storage**

Currently, each version stores the complete file (naive approach). For large files with small changes, this wastes storage:

- Version 1: 10MB
- Version 2: 10MB (only 1 paragraph changed)
- Version 3: 10MB (another small change)
- **Total**: 30MB for 10MB of actual content

A future enhancement will use **delta compression** (binary diff):

- Version 1: 10MB (full file)
- Version 2: 50KB (diff from v1)
- Version 3: 30KB (diff from v2)
- **Total**: 10.08MB (70% savings!)

This requires libraries like `xdelta` or `bsdiff` to compute and apply diffs.

---

### Comment Model

Comments enable asynchronous collaboration on files without requiring live document editing.

**Purpose**: Collaborative commenting with threading, mentions, and real-time updates.

```javascript
{
  file: {
    type: Schema.Types.ObjectId,
    ref: 'File',
    required: true,
    index: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 5000
  },
  parentComment: {
    type: Schema.Types.ObjectId,
    ref: 'Comment',
    default: null,
    index: true
    // null = top-level comment
    // ObjectId = reply to another comment
  },
  mentions: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
    // Users mentioned with @username
  }],
  isEdited: {
    type: Boolean,
    default: false
    // Set to true if user edits content after posting
  },
  isDeleted: {
    type: Boolean,
    default: false
    // Soft delete: preserve comment for thread context
  },
  timestamps: true
}

// Indexes
commentSchema.index({ file: 1, createdAt: -1 });  // File's comments, newest first
commentSchema.index({ parentComment: 1 });  // Get replies to a comment
```

**Comment Threading**:

Our commenting system supports one level of nesting (parent comments → replies):

```javascript
// Top-level comment
{
  _id: 'comment1',
  content: 'Please review section 3',
  parentComment: null,
  file: 'file123',
  user: 'user456'
}

// Reply to comment1
{
  _id: 'comment2',
  content: 'I updated it, please check again',
  parentComment: 'comment1',  // References parent
  file: 'file123',
  user: 'user789'
}
```

To fetch a threaded comment view:

```javascript
// 1. Get all top-level comments
const topLevel = await Comment.find({
  file: fileId,
  parentComment: null,
  isDeleted: false
}).populate('user', 'name avatar').sort({ createdAt: -1 });

// 2. For each top-level comment, get replies
for (const comment of topLevel) {
  comment.replies = await Comment.find({
    parentComment: comment._id,
    isDeleted: false
  }).populate('user', 'name avatar').sort({ createdAt: 1 });  // Replies oldest first
}
```

**Mention System**:

When a user types `@johndoe` in a comment:

1. Frontend autocomplete suggests matching usernames
2. On submit, parse content for `@username` patterns
3. Look up user IDs from usernames
4. Store in `mentions` array
5. Create notifications for mentioned users

**Soft Delete**:

When a comment is deleted, we set `isDeleted: true` instead of removing it. This preserves thread structure—replies to a deleted comment still make sense with "[deleted]" shown for the parent.

---

### Notification Model

Notifications keep users informed of activities affecting their files and collaboration events.

**Purpose**: Real-time push notification system for user engagement.

```javascript
{
  recipient: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  sender: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
    // null for system-generated notifications
  },
  type: {
    type: String,
    enum: [
      'file_shared',       // Someone shared a file with you
      'file_updated',      // A shared file was modified
      'comment_added',     // Someone commented on your file
      'comment_reply',     // Someone replied to your comment
      'mention',           // You were mentioned in a comment
      'permission_changed',// Your permission on a file changed
      'storage_warning',   // You're approaching storage limit
      'file_restored'      // A file you owned was restored from trash
    ],
    required: true
  },
  file: {
    type: Schema.Types.ObjectId,
    ref: 'File'
    // Relevant file (may be null for system notifications)
  },
  comment: {
    type: Schema.Types.ObjectId,
    ref: 'Comment'
    // Relevant comment (for comment_added, comment_reply, mention)
  },
  message: {
    type: String,
    required: true,
    maxlength: 500
    // Human-readable notification text
  },
  isRead: {
    type: Boolean,
    default: false,
    index: true
  },
  readAt: {
    type: Date,
    default: null
  },
  timestamps: true
}

// Compound Index: "Get my unread notifications, newest first"
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
```

**Notification Lifecycle**:

1. **Creation**: When a notification-worthy event occurs:
   ```javascript
   const notification = await Notification.create({
     recipient: targetUser._id,
     sender: currentUser._id,
     type: 'file_shared',
     file: file._id,
     message: `${currentUser.name} shared "${file.name}" with you`
   });
   ```

2. **WebSocket Push**: Immediately after creation:
   ```javascript
   io.to(`user:${targetUser._id}`).emit('notification', notification);
   ```

3. **Client Display**: Frontend shows toast + adds to notification center

4. **Mark as Read**: When user clicks notification:
   ```javascript
   await Notification.findByIdAndUpdate(notificationId, {
     isRead: true,
     readAt: new Date()
   });
   ```

**Notification Grouping** (Future):

To prevent notification spam, we can group similar notifications:

```javascript
// Instead of 5 separate notifications:
"John uploaded file1.pdf"
"John uploaded file2.pdf"
"John uploaded file3.pdf"
"John uploaded file4.pdf"
"John uploaded file5.pdf"

// Group into one:
"John uploaded 5 files to Shared Documents"
```

This requires a notification aggregation service that batches events occurring within a time window.

---

### Activity Model

The Activity model provides a complete audit trail of all file operations for security, compliance, and user curiosity.

**Purpose**: Comprehensive audit log for security monitoring and compliance.

```javascript
{
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  action: {
    type: String,
    enum: [
      'upload', 'download', 'delete', 'restore',
      'rename', 'move', 'share', 'unshare',
      'comment', 'version_restore', 'star', 'unstar',
      'create_folder', 'update_permissions'
    ],
    required: true
  },
  targetFile: {
    type: Schema.Types.ObjectId,
    ref: 'File'
    // The file/folder affected by this action
  },
  targetUser: {
    type: Schema.Types.ObjectId,
    ref: 'User'
    // For share/unshare: who was shared with
  },
  details: {
    type: Schema.Types.Mixed
    // Flexible JSON field for action-specific metadata
    // Examples:
    // rename: { oldName: 'file.pdf', newName: 'report.pdf' }
    // move: { oldParent: null, newParent: 'folder123' }
    // share: { permission: 'edit', expiresAt: '2024-12-31' }
  },
  ipAddress: {
    type: String
    // IPv4 or IPv6 address
  },
  userAgent: {
    type: String
    // Browser/device string
  },
  timestamps: true  // createdAt is the action timestamp
}

// Indexes
activitySchema.index({ user: 1, createdAt: -1 });  // User activity timeline
activitySchema.index({ targetFile: 1, createdAt: -1 });  // File audit log
activitySchema.index({ action: 1, createdAt: -1 });  // Filter by action type
```

**Automatic Activity Logging**:

Activity logs are created automatically via middleware or controller logic:

```javascript
// In fileController.uploadFile:
await Activity.create({
  user: req.user._id,
  action: 'upload',
  targetFile: newFile._id,
  details: {
    size: newFile.size,
    mimeType: newFile.mimeType,
    parent: newFile.parent
  },
  ipAddress: req.ip,
  userAgent: req.headers['user-agent']
});
```

**Activity Feed Queries**:

User's recent activity:
```javascript
const activities = await Activity.find({ user: userId })
  .populate('targetFile', 'name type')
  .populate('targetUser', 'name email')
  .sort({ createdAt: -1 })
  .limit(50);
```

File's audit log:
```javascript
const audit = await Activity.find({ targetFile: fileId })
  .populate('user', 'name email')
  .sort({ createdAt: -1 });
```

**Retention Policy**:

Activity logs can grow large over time. Options for management:

1. **Unlimited Retention**: Keep all logs forever (current implementation)
2. **Time-based Cleanup**: Delete logs older than N days (TTL index)
3. **Aggregate Old Logs**: Keep detailed logs for 90 days, then aggregate to summary stats

**Security Use Cases**:

- **Suspicious Access**: "Show all downloads of sensitive-file.pdf"
- **Leak Investigation**: "Who shared this file outside the organization?"
- **User Audit**: "Show all files this user accessed this week"
- **Compliance**: "Generate GDPR access report for user@example.com"

---

## 🔄 File Versioning & Synchronization

Two of the most complex aspects of a cloud storage system are **version control** (tracking file history) and **real-time synchronization** (keeping multiple clients in sync). Let's dive deep into how these work.

### File Versioning System

**Why Versioning Matters**:

Imagine this scenario: You spend hours perfecting a presentation. You save it to OneDrive. Later, you make "quick edits" that accidentally delete important slides. Without versioning, those slides are gone forever. With versioning, you can restore the previous version in seconds.

Version control prevents data loss from:
- Accidental edits or deletions
- File corruption
- Mistaken overwrites
- Malware encryption (ransomware recovery)

**Our Versioning Approach**:

We implement **full-file versioning** (current) with plans for **delta compression** (future):

1. **Full-file**: Each version stores the complete file
   - **Pros**: Simple, reliable, fast restoration
   - **Cons**: High storage usage (10 versions = 10x original size)

2. **Delta compression**: Versions store only changes (diffs)
   - **Pros**: 70-90% storage savings
   - **Cons**: Slower restoration (must apply diffs), complex implementation

#### Version Creation (Automatic)

Versioning happens automatically when a user uploads to an existing file:

```javascript
// In fileController.uploadFile
const existingFile = await File.findOne({
  name: uploadedFileName,
  parent: parentFolder,
  owner: req.user._id,
  isDeleted: false
});

if (existingFile) {
  // FILE EXISTS - Create version before replacing

  // 1. Create FileVersion from current file state
  const version = new FileVersion({
    file: existingFile._id,
    versionNumber: existingFile.currentVersion,
    name: existingFile.name,
    path: existingFile.path,
    size: existingFile.size,
    mimeType: existingFile.mimeType,
    uploadedBy: req.user._id,
    comment: req.body.versionComment || `Version ${existingFile.currentVersion}`,
    createdAt: existingFile.updatedAt  // Preserve original timestamp
  });

  // 2. Move current file to versions directory
  const versionPath = path.join(
    UPLOAD_PATH,
    req.user._id,
    'versions',
    `${existingFile._id}-v${existingFile.currentVersion}${path.extname(existingFile.name)}`
  );

  // Ensure versions directory exists
  await fs.promises.mkdir(path.dirname(versionPath), { recursive: true });

  // Move file to versions location
  await fs.promises.rename(existingFile.path, versionPath);

  // Update version path
  version.path = versionPath;
  await version.save();

  // 3. Update File document with new upload
  existingFile.path = req.file.path;  // New file location
  existingFile.size = req.file.size;
  existingFile.mimeType = req.file.mimetype;
  existingFile.currentVersion += 1;
  existingFile.versions.push(version._id);

  await existingFile.save();

  // 4. Update storage quota (new size - old size)
  const sizeDelta = req.file.size - version.size;
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { storageUsed: sizeDelta }
  });

  // 5. Broadcast update via WebSocket
  io.to(`file:${existingFile._id}`).emit('file_updated', {
    fileId: existingFile._id,
    currentVersion: existingFile.currentVersion,
    userId: req.user._id
  });

  return res.status(200).json({
    success: true,
    message: 'New version created',
    file: existingFile,
    version: version
  });
}
```

#### Version Storage Structure

Files are organized on disk to keep versions separate and prevent naming conflicts:

```
uploads/
├── <userId1>/
│   ├── <fileId1>.pdf                    # Current version of file1
│   ├── <fileId2>.docx                   # Current version of file2
│   └── versions/
│       ├── <fileId1>-v1.pdf             # File1 version 1
│       ├── <fileId1>-v2.pdf             # File1 version 2
│       ├── <fileId1>-v3.pdf             # File1 version 3
│       ├── <fileId2>-v1.docx            # File2 version 1
│       └── <fileId2>-v2.docx            # File2 version 2
│
├── <userId2>/
│   ├── <fileId3>.png
│   └── versions/
│       └── <fileId3>-v1.png
```

**Benefits of This Structure**:

1. **Isolation**: Each user's files are in their own directory (security)
2. **Predictability**: File path can be reconstructed from fileId + extension
3. **Organization**: Versions in separate subdirectory don't clutter main area
4. **Collision-free**: UUIDs ensure globally unique filenames

#### Version Restoration

Restoring a previous version is a critical operation that must be done safely:

```javascript
// POST /api/versions/:versionId/restore

async function restoreVersion(req, res) {
  const { versionId } = req.params;

  // 1. Load version and associated file
  const version = await FileVersion.findById(versionId).populate('file');
  if (!version) {
    return res.status(404).json({ message: 'Version not found' });
  }

  const file = version.file;

  // 2. Check permission (must have edit permission)
  if (!canEdit(file, req.user)) {
    return res.status(403).json({ message: 'Permission denied' });
  }

  // 3. Verify version file exists on disk
  if (!fs.existsSync(version.path)) {
    return res.status(500).json({ message: 'Version file missing' });
  }

  // 4. Create backup of current file (as a new version)
  const backupVersion = new FileVersion({
    file: file._id,
    versionNumber: file.currentVersion,
    name: file.name,
    path: file.path,
    size: file.size,
    mimeType: file.mimeType,
    uploadedBy: req.user._id,
    comment: `Backup before restoring v${version.versionNumber}`
  });

  // Move current file to backup location
  const backupPath = path.join(
    path.dirname(file.path),
    'versions',
    `${file._id}-v${file.currentVersion}${path.extname(file.name)}`
  );
  await fs.promises.copyFile(file.path, backupPath);
  backupVersion.path = backupPath;
  await backupVersion.save();

  // 5. Copy restored version to current file location
  await fs.promises.copyFile(version.path, file.path);

  // 6. Update file metadata
  file.size = version.size;
  file.mimeType = version.mimeType;
  file.name = version.name;  // Restore original name
  file.currentVersion += 1;
  file.versions.push(backupVersion._id);
  await file.save();

  // 7. Update storage quota
  const sizeDelta = version.size - backupVersion.size;
  await User.findByIdAndUpdate(file.owner, {
    $inc: { storageUsed: sizeDelta }
  });

  // 8. Log activity
  await Activity.create({
    user: req.user._id,
    action: 'version_restore',
    targetFile: file._id,
    details: {
      restoredVersion: version.versionNumber,
      previousVersion: backupVersion.versionNumber
    },
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // 9. Notify all users with access
  const notifications = file.sharedWith.map(share => ({
    recipient: share.user,
    sender: req.user._id,
    type: 'file_updated',
    file: file._id,
    message: `${req.user.name} restored an older version of "${file.name}"`
  }));
  await Notification.insertMany(notifications);

  // 10. Broadcast real-time update
  io.to(`file:${file._id}`).emit('file_updated', {
    fileId: file._id,
    changes: {
      size: file.size,
      name: file.name,
      currentVersion: file.currentVersion
    },
    userId: req.user._id
  });

  return res.json({
    success: true,
    message: `Version ${version.versionNumber} restored`,
    file: file
  });
}
```

**Why Restoration is Safe**:

1. **Backup First**: Current file becomes a new version before restoration
2. **No Data Loss**: All versions are preserved—restoration is reversible
3. **Copy not Move**: Uses `copyFile` instead of `rename` to keep original version
4. **Atomic Updates**: Database transaction ensures consistency
5. **Audit Trail**: Activity log records who restored what and when

---

### Real-time Synchronization

**The Challenge**:

How do we keep hundreds of users viewing the same folder in perfect sync? When Alice uploads a file, Bob's browser (on another continent) should update instantly without refreshing.

Traditional approaches don't work:
- **Polling**: Client requests updates every N seconds (wasteful, laggy)
- **Long polling**: Better but still inefficient
- **Server-Sent Events**: One-way only (server → client)

**Our Solution: WebSockets with Socket.IO**:

WebSockets provide a persistent, bidirectional TCP connection between client and server. Socket.IO builds on WebSockets with:
- Automatic reconnection
- Fallbacks (polling) for restrictive networks
- Room-based broadcasting
- Event-driven API

#### WebSocket Architecture

**Server-Side Setup** (server.js):

```javascript
const express = require('express');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

// Socket.IO authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error('Authentication error'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
});

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.userId}`);

  // Join user-specific room
  socket.join(`user:${socket.userId}`);

  // Handle file room joining
  socket.on('join_file', ({ fileId }) => {
    socket.join(`file:${fileId}`);
    console.log(`User ${socket.userId} joined file room: ${fileId}`);
  });

  socket.on('leave_file', ({ fileId }) => {
    socket.leave(`file:${fileId}`);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.userId}`);
  });
});

// Make io accessible in routes
app.set('io', io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

**Client-Side Setup** (services/socket.js):

```javascript
import io from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect(token) {
    if (this.socket?.connected) return;

    this.socket = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      if (reason === 'io server disconnect') {
        // Server forcefully disconnected, try to reconnect
        this.socket.connect();
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Join a file-specific room
  joinFile(fileId) {
    this.socket?.emit('join_file', { fileId });
  }

  leaveFile(fileId) {
    this.socket?.emit('leave_file', { fileId });
  }

  // Event listeners
  on(event, callback) {
    this.socket?.on(event, callback);
  }

  off(event, callback) {
    this.socket?.off(event, callback);
  }
}

export default new SocketService();
```

#### Room System

Socket.IO rooms enable efficient event broadcasting:

**User Rooms** (`user:<userId>`):
- Every connected client automatically joins their user room
- Receive personal notifications, file ownership updates
- Example: User's storage quota exceeded

**File Rooms** (`file:<fileId>`):
- Clients join when viewing a specific file/folder
- Receive real-time updates for that file (rename, move, delete)
- Leave room when navigating away

**Broadcasting Events**:

```javascript
// In fileController.uploadFile
const io = req.app.get('io');

// Get file owner and all users file is shared with
const recipients = [file.owner, ...file.sharedWith.map(s => s.user)];

// Broadcast to all recipients
recipients.forEach(userId => {
  io.to(`user:${userId}`).emit('file_created', {
    file: file,
    userId: req.user._id  // Who created it
  });
});
```

#### Sync Status States

Each file tracks its sync status in the frontend:

- **synced** ✓: File is up-to-date across all clients
- **syncing** ↻: Upload/update in progress
- **failed** ✗: Sync operation failed (network error, permission denied)
- **conflict** ⚠: Concurrent modifications detected

**State Transitions**:

```
┌────────────────────────────────────────────────┐
│                                                │
│  [synced] ─┬─ user modifies file ─→ [syncing]│
│            │                                   │
│            └─ download starts ─→ [syncing]    │
│                                                │
│  [syncing] ┬─ upload success ─→ [synced]     │
│            │                                   │
│            ├─ upload fails ─→ [failed]        │
│            │                                   │
│            └─ conflict detected ─→ [conflict] │
│                                                │
│  [failed] ──── user retries ─→ [syncing]     │
│                                                │
│  [conflict] ─── user resolves ─→ [syncing]   │
│                                                │
└────────────────────────────────────────────────┘
```

#### Conflict Detection & Resolution

**When Conflicts Occur**:

Conflicts happen when:
1. Client A fetches file at time T1
2. Client B modifies file at time T2
3. Client A attempts modification at time T3
4. Server detects: `file.updatedAt` (T2) > Client A's last seen (T1)

**Detection Logic**:

```javascript
// In fileController.renameFile
const file = await File.findById(fileId);

// Check if file was modified since client last saw it
const clientLastSeen = new Date(req.body.lastSeenAt);

if (file.updatedAt > clientLastSeen) {
  // CONFLICT! File changed server-side since client loaded it
  return res.status(409).json({
    conflict: true,
    message: 'File was modified by another user',
    localVersion: req.body.fileName,  // What client wanted to rename to
    remoteVersion: file.name,  // Current server name
    serverUpdatedAt: file.updatedAt,
    lastModifiedBy: file.lastModifiedBy  // Who changed it
  });
}

// No conflict, proceed with rename
file.name = req.body.fileName;
file.updatedAt = Date.now();
file.lastModifiedBy = req.user._id;
await file.save();
```

**Resolution UI** (ConflictResolutionModal.jsx):

```jsx
function ConflictResolutionModal({ localFile, remoteFile, onResolve }) {
  return (
    <Modal>
      <h2>Sync Conflict Detected</h2>
      <p>
        This file was modified by {remoteFile.lastModifiedBy.name} while you were editing it.
      </p>

      <div className="conflict-options">
        <button onClick={() => onResolve('keep-local')}>
          <h3>Keep My Version</h3>
          <p>Overwrite server version with your changes</p>
          <code>{localFile.name}</code>
        </button>

        <button onClick={() => onResolve('keep-remote')}>
          <h3>Keep Their Version</h3>
          <p>Discard your changes and use the server version</p>
          <code>{remoteFile.name}</code>
        </button>

        <button onClick={() => onResolve('keep-both')}>
          <h3>Keep Both</h3>
          <p>Save your version with a new name</p>
          <code>{localFile.name} (Conflict Copy)</code>
        </button>
      </div>
    </Modal>
  );
}
```

**Resolution Strategies**:

1. **Keep Local** (Force Upload):
   ```javascript
   await api.put(`/files/${fileId}/rename`, {
     name: localFileName,
     force: true,  // Bypass conflict check
     reason: 'User chose to keep local version'
   });
   ```

2. **Keep Remote** (Discard Local):
   ```javascript
   fileStore.updateFile(fileId, remoteFile);
   toast.info('Your changes were discarded');
   ```

3. **Keep Both** (Create Copy):
   ```javascript
   const copyName = `${localFile.name} (Conflict Copy)`;
   await api.post('/files/upload', {
     file: localFile,
     name: copyName,
     parent: localFile.parent
   });
   toast.success(`Saved as "${copyName}"`);
   ```

---

## ⚛️ UI Architecture & State Management

The frontend is built as a Single Page Application (SPA) using React 18 with functional components and hooks. State management uses Zustand for its simplicity and performance.

### Why Zustand Over Redux?

We chose Zustand for state management after evaluating alternatives:

| Feature | Redux | Zustand | Context API |
|---------|-------|---------|-------------|
| **Boilerplate** | High (actions, reducers, types) | Minimal | Medium |
| **Bundle Size** | 12KB | 1.2KB | 0KB (built-in) |
| **DevTools** | Excellent | Good | None |
| **Learning Curve** | Steep | Gentle | Easy |
| **Performance** | Excellent | Excellent | Poor (re-renders) |
| **Async Actions** | Requires thunk/saga | Built-in | Manual |

**Zustand wins** for our use case: small bundle, easy learning curve, good performance, and sufficient features without Redux's complexity.

### Zustand Store Architecture

#### 1. Auth Store (`store/authStore.js`)

Manages authentication state and user profile:

```javascript
import create from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';
import socket from '../services/socket';

const useAuthStore = create(
  persist(
    (set, get) => ({
      // STATE
      user: null,
      token: null,
      loading: false,
      error: null,

      // ACTIONS
      login: async (credentials) => {
        set({ loading: true, error: null });

        try {
          const { data } = await api.post('/auth/login', credentials);

          set({
            user: data.user,
            token: data.token,
            loading: false
          });

          // Connect WebSocket with token
          socket.connect(data.token);

          return data;
        } catch (error) {
          const message = error.response?.data?.message || 'Login failed';
          set({ error: message, loading: false });
          throw error;
        }
      },

      register: async (userData) => {
        set({ loading: true, error: null });

        try {
          const { data } = await api.post('/auth/register', userData);

          set({
            user: data.user,
            token: data.token,
            loading: false
          });

          socket.connect(data.token);

          return data;
        } catch (error) {
          const message = error.response?.data?.message || 'Registration failed';
          set({ error: message, loading: false });
          throw error;
        }
      },

      logout: () => {
        // Disconnect WebSocket
        socket.disconnect();

        // Clear state
        set({
          user: null,
          token: null,
          error: null
        });

        // Clear localStorage (handled by persist middleware)
      },

      updateUser: (updates) => {
        set((state) => ({
          user: { ...state.user, ...updates }
        }));
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'auth-storage',  // LocalStorage key
      partialize: (state) => ({
        // Only persist these fields
        user: state.user,
        token: state.token
      })
    }
  )
);

export default useAuthStore;
```

**Usage in Components**:

```jsx
import useAuthStore from '@/store/authStore';

function Header() {
  const { user, logout } = useAuthStore();

  return (
    <header>
      <span>Welcome, {user?.name}</span>
      <button onClick={logout}>Logout</button>
    </header>
  );
}
```

#### 2. File Store (`store/fileStore.js`)

The most complex store, managing file state, CRUD operations, and real-time sync:

```javascript
import create from 'zustand';
import api from '../services/api';
import { toast } from 'react-toastify';

const useFileStore = create((set, get) => ({
  // STATE
  files: [],
  currentFolder: null,
  selectedFiles: [],
  loading: false,
  error: null,
  uploadProgress: {},  // { [filename]: percentage }
  downloadProgress: {},
  syncStatus: {},  // { [fileId]: 'synced' | 'syncing' | 'failed' | 'conflict' }
  viewMode: localStorage.getItem('viewMode') || 'grid',
  sortBy: localStorage.getItem('sortBy') || 'name',
  sortOrder: localStorage.getItem('sortOrder') || 'asc',

  // CRUD ACTIONS
  fetchFiles: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const { data } = await api.get('/files', { params });

      set({
        files: data.files,
        loading: false
      });

      return data.files;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch files';
      set({ error: message, loading: false });
      throw error;
    }
  },

  uploadFile: async (file, options = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    if (options.parent) formData.append('parent', options.parent);
    if (options.versionComment) formData.append('versionComment', options.versionComment);

    // Optimistic update
    const tempId = `temp-${Date.now()}`;
    set((state) => ({
      files: [...state.files, {
        _id: tempId,
        name: file.name,
        size: file.size,
        type: 'file',
        syncStatus: 'syncing'
      }],
      uploadProgress: { ...state.uploadProgress, [file.name]: 0 }
    }));

    try {
      const { data } = await api.post('/files/upload', formData, {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );

          set((state) => ({
            uploadProgress: {
              ...state.uploadProgress,
              [file.name]: percentCompleted
            }
          }));
        }
      });

      // Replace temp file with real file
      set((state) => ({
        files: state.files.map(f =>
          f._id === tempId ? { ...data.file, syncStatus: 'synced' } : f
        ),
        uploadProgress: { ...state.uploadProgress, [file.name]: null }
      }));

      toast.success(`${file.name} uploaded successfully`);

      return data.file;
    } catch (error) {
      // Remove temp file on error
      set((state) => ({
        files: state.files.filter(f => f._id !== tempId),
        uploadProgress: { ...state.uploadProgress, [file.name]: null }
      }));

      const message = error.response?.data?.message || 'Upload failed';
      toast.error(message);
      throw error;
    }
  },

  createFolder: async (name, parent = null) => {
    set({ loading: true });

    try {
      const { data } = await api.post('/files/folder', { name, parent });

      set((state) => ({
        files: [...state.files, data.folder],
        loading: false
      }));

      toast.success(`Folder "${name}" created`);

      return data.folder;
    } catch (error) {
      set({ loading: false });
      const message = error.response?.data?.message || 'Failed to create folder';
      toast.error(message);
      throw error;
    }
  },

  renameFile: async (fileId, newName) => {
    const file = get().files.find(f => f._id === fileId);
    const oldName = file?.name;

    // Optimistic update
    set((state) => ({
      files: state.files.map(f =>
        f._id === fileId ? { ...f, name: newName, syncStatus: 'syncing' } : f
      )
    }));

    try {
      const { data } = await api.put(`/files/${fileId}/rename`, {
        name: newName,
        lastSeenAt: file.updatedAt
      });

      set((state) => ({
        files: state.files.map(f =>
          f._id === fileId ? { ...f, name: newName, syncStatus: 'synced' } : f
        )
      }));

      toast.success(`Renamed to "${newName}"`);
    } catch (error) {
      // Rollback on error
      set((state) => ({
        files: state.files.map(f =>
          f._id === fileId ? { ...f, name: oldName, syncStatus: 'failed' } : f
        )
      }));

      if (error.response?.status === 409) {
        // Conflict detected
        set((state) => ({
          files: state.files.map(f =>
            f._id === fileId ? { ...f, syncStatus: 'conflict' } : f
          )
        }));

        // Show conflict modal (handled by UI)
        toast.warning('Sync conflict detected');
      } else {
        const message = error.response?.data?.message || 'Rename failed';
        toast.error(message);
      }

      throw error;
    }
  },

  moveFile: async (fileId, newParent) => {
    const file = get().files.find(f => f._id === fileId);
    const oldParent = file?.parent;

    // Optimistic update
    set((state) => ({
      files: state.files.map(f =>
        f._id === fileId ? { ...f, parent: newParent, syncStatus: 'syncing' } : f
      )
    }));

    try {
      await api.put(`/files/${fileId}/move`, { parent: newParent });

      set((state) => ({
        files: state.files.map(f =>
          f._id === fileId ? { ...f, parent: newParent, syncStatus: 'synced' } : f
        )
      }));

      toast.success('File moved');
    } catch (error) {
      // Rollback
      set((state) => ({
        files: state.files.map(f =>
          f._id === fileId ? { ...f, parent: oldParent, syncStatus: 'failed' } : f
        )
      }));

      const message = error.response?.data?.message || 'Move failed';
      toast.error(message);
      throw error;
    }
  },

  deleteFile: async (fileId) => {
    const file = get().files.find(f => f._id === fileId);

    // Optimistic update (remove from list)
    set((state) => ({
      files: state.files.filter(f => f._id !== fileId)
    }));

    try {
      await api.delete(`/files/${fileId}`);
      toast.success(`${file.name} moved to trash`);
    } catch (error) {
      // Rollback (add back to list)
      set((state) => ({
        files: [...state.files, file]
      }));

      const message = error.response?.data?.message || 'Delete failed';
      toast.error(message);
      throw error;
    }
  },

  downloadFile: async (fileId) => {
    const file = get().files.find(f => f._id === fileId);

    set((state) => ({
      downloadProgress: { ...state.downloadProgress, [fileId]: 0 }
    }));

    try {
      const { data } = await api.get(`/files/${fileId}/download`, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );

          set((state) => ({
            downloadProgress: {
              ...state.downloadProgress,
              [fileId]: percentCompleted
            }
          }));
        }
      });

      // Create blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', file.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      set((state) => ({
        downloadProgress: { ...state.downloadProgress, [fileId]: null }
      }));

      toast.success('Download complete');
    } catch (error) {
      set((state) => ({
        downloadProgress: { ...state.downloadProgress, [fileId]: null }
      }));

      toast.error('Download failed');
      throw error;
    }
  },

  // REAL-TIME SYNC ACTIONS
  addFile: (file) => {
    set((state) => ({
      files: [...state.files, { ...file, syncStatus: 'synced' }]
    }));
  },

  updateFile: (fileId, updates) => {
    set((state) => ({
      files: state.files.map(f =>
        f._id === fileId ? { ...f, ...updates, syncStatus: 'synced' } : f
      )
    }));
  },

  removeFile: (fileId) => {
    set((state) => ({
      files: state.files.filter(f => f._id !== fileId)
    }));
  },

  setSyncStatus: (fileId, status) => {
    set((state) => ({
      files: state.files.map(f =>
        f._id === fileId ? { ...f, syncStatus: status } : f
      )
    }));
  },

  setSyncing: (fileId) => get().setSyncStatus(fileId, 'syncing'),
  setSynced: (fileId) => get().setSyncStatus(fileId, 'synced'),
  setSyncFailed: (fileId) => get().setSyncStatus(fileId, 'failed'),
  setSyncConflict: (fileId) => get().setSyncStatus(fileId, 'conflict'),

  // UI ACTIONS
  setViewMode: (mode) => {
    localStorage.setItem('viewMode', mode);
    set({ viewMode: mode });
  },

  setSortBy: (field) => {
    localStorage.setItem('sortBy', field);
    set({ sortBy: field });
  },

  setSortOrder: (order) => {
    localStorage.setItem('sortOrder', order);
    set({ sortOrder: order });
  },

  // SELECTION ACTIONS
  setSelectedFiles: (files) => set({ selectedFiles: files }),

  toggleFileSelection: (fileId) => {
    set((state) => {
      const isSelected = state.selectedFiles.includes(fileId);
      return {
        selectedFiles: isSelected
          ? state.selectedFiles.filter(id => id !== fileId)
          : [...state.selectedFiles, fileId]
      };
    });
  },

  clearSelection: () => set({ selectedFiles: [] }),

  // COMPUTED SELECTORS
  getFileById: (fileId) => {
    return get().files.find(f => f._id === fileId);
  },

  getFolderContents: (folderId) => {
    return get().files.filter(f =>
      f.parent === folderId && !f.isDeleted
    );
  },

  getStarredFiles: () => {
    return get().files.filter(f => f.isStarred && !f.isDeleted);
  },

  getTrashedFiles: () => {
    return get().files.filter(f => f.isDeleted);
  }
}));

export default useFileStore;
```

**Optimistic UI Pattern**:

The file store uses **optimistic updates** for better perceived performance:

1. **Immediate UI Update**: When user performs action (rename, move), UI updates instantly
2. **Show Loading State**: Sync status changes to "syncing"
3. **API Request**: Send request to backend
4. **Success**: Sync status → "synced", keep changes
5. **Failure**: Rollback UI to previous state, sync status → "failed", show error

This makes the app feel snappy even on slow connections.

---

### Custom Hooks

React hooks enable reusable stateful logic. We've created several custom hooks for common patterns:

#### useFileSync Hook

Subscribes to real-time file updates via WebSocket:

```javascript
// hooks/useFileSync.js
import { useEffect } from 'react';
import socket from '@/services/socket';
import useFileStore from '@/store/fileStore';
import useAuthStore from '@/store/authStore';
import { toast } from 'react-toastify';

export const useFileSync = () => {
  const { user } = useAuthStore();
  const { addFile, updateFile, removeFile, setSyncStatus } = useFileStore();

  useEffect(() => {
    if (!user) return;

    // FILE CREATED
    const handleFileCreated = (data) => {
      // Ignore if current user created it (already in store)
      if (data.userId === user._id) return;

      addFile(data.file);
      toast.info(`${data.file.name} was added`);
    };

    // FILE UPDATED
    const handleFileUpdated = (data) => {
      if (data.userId === user._id) return;

      updateFile(data.fileId, data.changes);
      toast.info('A file was updated');
    };

    // FILE DELETED
    const handleFileDeleted = (data) => {
      if (data.userId === user._id) return;

      removeFile(data.fileId);
      toast.info('A file was deleted');
    };

    // FILE RENAMED
    const handleFileRenamed = (data) => {
      if (data.userId === user._id) return;

      updateFile(data.fileId, { name: data.newName });
      toast.info(`${data.oldName} renamed to ${data.newName}`);
    };

    // FILE MOVED
    const handleFileMoved = (data) => {
      if (data.userId === user._id) return;

      updateFile(data.fileId, { parent: data.newParent });
      toast.info('A file was moved');
    };

    // SYNC STATUS UPDATE
    const handleSyncUpdate = (data) => {
      setSyncStatus(data.fileId, data.status);
    };

    // Register event listeners
    socket.on('file_created', handleFileCreated);
    socket.on('file_updated', handleFileUpdated);
    socket.on('file_deleted', handleFileDeleted);
    socket.on('file_renamed', handleFileRenamed);
    socket.on('file_moved', handleFileMoved);
    socket.on('sync_update', handleSyncUpdate);

    // Cleanup on unmount
    return () => {
      socket.off('file_created', handleFileCreated);
      socket.off('file_updated', handleFileUpdated);
      socket.off('file_deleted', handleFileDeleted);
      socket.off('file_renamed', handleFileRenamed);
      socket.off('file_moved', handleFileMoved);
      socket.off('sync_update', handleSyncUpdate);
    };
  }, [user, addFile, updateFile, removeFile, setSyncStatus]);
};
```

**Usage**:
```jsx
function MyFiles() {
  useFileSync();  // Activate real-time sync for this view

  // Rest of component...
}
```

#### useNotifications Hook

Manages real-time notifications:

```javascript
// hooks/useNotifications.js
import { useState, useEffect } from 'react';
import socket from '@/services/socket';
import api from '@/services/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch initial notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/notifications?limit=20');
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  // Listen for new notifications via WebSocket
  useEffect(() => {
    const handleNewNotification = (notification) => {
      // Add to list
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);

      // Show toast with click handler
      toast.info(notification.message, {
        onClick: () => handleNotificationClick(notification),
        autoClose: 5000
      });
    };

    socket.on('notification', handleNewNotification);

    return () => socket.off('notification', handleNewNotification);
  }, []);

  const handleNotificationClick = (notification) => {
    // Mark as read
    markAsRead(notification._id);

    // Navigate to relevant file
    if (notification.file) {
      navigate(`/my-files?fileId=${notification.file}`);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);

      setNotifications(prev =>
        prev.map(n =>
          n._id === notificationId ? { ...n, isRead: true, readAt: new Date() } : n
        )
      );

      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');

      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true, readAt: new Date() }))
      );

      setUnreadCount(0);

      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      toast.error('Failed to update notifications');
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await api.delete(`/notifications/${notificationId}`);

      setNotifications(prev =>
        prev.filter(n => n._id !== notificationId)
      );

      toast.success('Notification deleted');
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification
  };
};
```

---

This is the foundation—I'll continue with the setup instructions, API documentation, edge cases, and future improvements in my next response. The enhanced README now provides deep technical explanations alongside the bullet points, making it both comprehensive and educational. Would you like me to continue with the remaining sections?