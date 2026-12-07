# MyVault – Personal Cloud Storage & Document Management System

MyVault is a full-stack personal cloud storage web application (combining Google Photos and Google Drive) built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB, and Cloudinary**.

## Features

- **Private Authentication:** JWT auth, bcrypt password hashing, profile management, password change, and forgot/reset password flow.
- **Photo Management:** Multi-file upload (`JPG, JPEG, PNG, WEBP`), grid view, full-screen image viewer, search, date filters, albums, favorites, and download.
- **Document Management:** Upload `PDF, DOC, DOCX, XLS, XLSX, TXT`, list/grid views, inline PDF preview, extension filters, rename, and download.
- **Folders & Albums:** Nested folder navigation with breadcrumbs, move files between folders, and curated photo albums.
- **Recycle Bin & Deduplication:** Soft-delete with restore, permanent delete (cleans up Cloudinary + MongoDB + reclaims storage quota), and SHA-256 duplicate file detection.
- **Secure Sharing:** Random-token share links with configurable expiration and `view` vs `download` permissions.
- **Modern UI:** Responsive dashboard, storage analytics breakdown, drag-and-drop upload with progress bar, toast notifications, and light/dark themes.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, React Router DOM, Context API, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, Multer, Express Validator, Helmet, Express Rate Limit, bcryptjs, jsonwebtoken
- **Database & Storage:** MongoDB + Cloudinary

## Local Setup

### 1. Backend (`server/`)
```powershell
cd server
npm install
Copy-Item .env.example .env
# Fill in MONGO_URI, JWT_SECRET, and CLOUDINARY_* in server/.env
npm run dev
```

### 2. Frontend (`client/`)
```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## REST API Reference

| Module | Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/api/health` | Public | API health check |
| Auth | `POST` | `/api/auth/register` | Public | Register new user |
| Auth | `POST` | `/api/auth/login` | Public | Login & receive JWT |
| Auth | `POST` | `/api/auth/logout` | JWT | Stateless logout |
| Auth | `GET` | `/api/auth/profile` | JWT | Get user profile |
| Auth | `PUT` | `/api/auth/profile` | JWT | Update profile |
| Auth | `PUT` | `/api/auth/change-password` | JWT | Change password |
| Auth | `POST` | `/api/auth/forgot-password` | Public | Generate reset token |
| Auth | `POST` | `/api/auth/reset-password/:token` | Public | Reset password |
| Files | `POST` | `/api/files/upload` | JWT | Upload 1-10 files (`files`) |
| Files | `GET` | `/api/files` | JWT | List/search/filter/paginate |
| Files | `GET` | `/api/files/:id` | JWT | Get single file |
| Files | `PUT` | `/api/files/:id` | JWT | Rename or move file |
| Files | `DELETE` | `/api/files/:id` | JWT | Soft-delete to Recycle Bin |
| Files | `GET` | `/api/files/:id/download` | JWT | Stream file attachment |
| Files | `PATCH` | `/api/files/:id/favorite` | JWT | Toggle favorite |
| Files | `PATCH` | `/api/files/:id/restore` | JWT | Restore from Recycle Bin |
| Files | `DELETE` | `/api/files/:id/permanent` | JWT | Permanently delete |
| Folders | `POST` | `/api/folders` | JWT | Create folder |
| Folders | `GET` | `/api/folders` | JWT | List folders |
| Folders | `PUT` | `/api/folders/:id` | JWT | Rename/move folder |
| Folders | `DELETE` | `/api/folders/:id` | JWT | Delete folder safely |
| Albums | `POST` | `/api/albums` | JWT | Create photo album |
| Albums | `GET` | `/api/albums` | JWT | List albums |
| Albums | `GET` | `/api/albums/:id` | JWT | Get album with photos |
| Albums | `PUT` | `/api/albums/:id` | JWT | Update album |
| Albums | `DELETE` | `/api/albums/:id` | JWT | Delete album |
| Albums | `POST` | `/api/albums/:id/photos` | JWT | Add photos to album |
| Albums | `DELETE` | `/api/albums/:id/photos/:photoId` | JWT | Remove photo from album |
| Vault | `GET` | `/api/favorites` | JWT | List favorite files |
| Vault | `GET` | `/api/trash` | JWT | List Recycle Bin files |
| Vault | `GET` | `/api/storage/analytics` | JWT | Dashboard stats & breakdown |
| Share | `POST` | `/api/share` | JWT | Create share link |
| Share | `GET` | `/api/share/my-links` | JWT | List user's share links |
| Share | `DELETE` | `/api/share/:id` | JWT | Revoke share link |
| Share | `GET` | `/api/share/:token` | Public | Preview shared file |
| Share | `GET` | `/api/share/:token/download` | Public | Download shared file |

## Postman Collection

Import [postman/MyVault.postman_collection.json](./postman/MyVault.postman_collection.json) into Postman, set the `token` collection variable after logging in, and test every endpoint.

## Deployment Guide

1. **Database:** Create a free cluster on **MongoDB Atlas** and copy the connection string (`MONGO_URI`).
2. **File Storage:** Create a free **Cloudinary** account and copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. **Backend (Render / Railway):**
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Set environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend URL), and `CLOUDINARY_*`.
4. **Frontend (Vercel / Netlify):**
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set environment variable: `VITE_API_BASE_URL=https://your-backend-url.com/api`.
