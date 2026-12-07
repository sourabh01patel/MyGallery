import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import UploadDropzone from './components/files/UploadDropzone';

import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import PhotosPage from './pages/PhotosPage';
import DocumentsPage from './pages/DocumentsPage';
import AlbumsPage from './pages/AlbumsPage';
import FoldersPage from './pages/FoldersPage';
import FavoritesPage from './pages/FavoritesPage';
import RecentPage from './pages/RecentPage';
import TrashPage from './pages/TrashPage';
import SettingsPage from './pages/SettingsPage';
import SharedFilePage from './pages/SharedFilePage';

export default function App() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const openUpload = () => setUploadOpen(true);
  const handleUploaded = () => setRefreshTrigger((n) => n + 1);

  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
              <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
              <Route path="/reset-password/:token" element={<AuthPage mode="reset" />} />
              <Route path="/share/:token" element={<SharedFilePage />} />

              {/* Protected Dashboard Routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout onOpenUpload={openUpload} />
                  </ProtectedRoute>
                }
              >
                <Route
                  path="/dashboard"
                  element={<DashboardPage onOpenUpload={openUpload} refreshTrigger={refreshTrigger} />}
                />
                <Route
                  path="/photos"
                  element={<PhotosPage onOpenUpload={openUpload} refreshTrigger={refreshTrigger} />}
                />
                <Route
                  path="/documents"
                  element={<DocumentsPage onOpenUpload={openUpload} refreshTrigger={refreshTrigger} />}
                />
                <Route path="/albums" element={<AlbumsPage />} />
                <Route
                  path="/folders"
                  element={<FoldersPage refreshTrigger={refreshTrigger} />}
                />
                <Route
                  path="/favorites"
                  element={<FavoritesPage refreshTrigger={refreshTrigger} />}
                />
                <Route
                  path="/recent"
                  element={<RecentPage refreshTrigger={refreshTrigger} />}
                />
                <Route path="/trash" element={<TrashPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              {/* Default & Fallback */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>

            <UploadDropzone
              open={uploadOpen}
              onClose={() => setUploadOpen(false)}
              onUploaded={handleUploaded}
            />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
