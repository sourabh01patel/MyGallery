import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/format';

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [shareLinks, setShareLinks] = useState([]);

  const loadLinks = async () => {
    try {
      const { data } = await api.get('/share/my-links');
      setShareLinks(data.links || []);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    setName(user?.name || '');
    loadLinks();
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', { name });
      setUser(data.user);
      showToast('Profile updated', 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', { currentPassword, newPassword });
      showToast('Password updated', 'success');
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      showToast(error.response?.data?.message || 'Password change failed', 'error');
    }
  };

  const handleRevokeLink = async (id) => {
    try {
      await api.delete(`/share/${id}`);
      showToast('Share link revoked', 'info');
      loadLinks();
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not revoke link', 'error');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Account Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your profile, security, and active share links
        </p>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleProfileSave}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
      >
        <h2 className="text-base font-semibold">Profile Information</h2>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Email</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 text-sm text-slate-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Full Name</label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          Save Profile
        </button>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
      >
        <h2 className="text-base font-semibold">Change Password</h2>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">New Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          Update Password
        </button>
      </form>

      {/* Share Links */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <h2 className="text-base font-semibold">Active Share Links</h2>
        {shareLinks.length === 0 ? (
          <p className="text-sm text-slate-500">You have not created any share links yet.</p>
        ) : (
          <div className="space-y-2">
            {shareLinks.map((link) => (
              <div
                key={link._id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">
                    {link.fileId?.fileName || 'Deleted file'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {link.permission.toUpperCase()} • Views: {link.accessCount} •{' '}
                    {link.expiresAt ? `Expires ${formatDate(link.expiresAt)}` : 'Never expires'}
                  </p>
                </div>
                <button
                  onClick={() => handleRevokeLink(link._id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500"
                  title="Revoke link"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
