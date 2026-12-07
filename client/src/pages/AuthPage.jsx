import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { HardDrive } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';

export default function AuthPage({ mode = 'login' }) {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useParams();

  const currentMode =
    mode || (location.pathname.includes('register') ? 'register' : 'login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (currentMode === 'login') {
        await login(email, password);
        showToast('Welcome back!', 'success');
        navigate('/dashboard');
      } else if (currentMode === 'register') {
        await register(name, email, password);
        showToast('Account created!', 'success');
        navigate('/dashboard');
      } else if (currentMode === 'forgot') {
        const { data } = await api.post('/auth/forgot-password', { email });
        showToast(data.message, 'info');
        if (data.devResetToken) {
          setDevResetUrl(`/reset-password/${data.devResetToken}`);
        }
      } else if (currentMode === 'reset') {
        await api.post(`/auth/reset-password/${token}`, { password });
        showToast('Password reset! Please log in.', 'success');
        navigate('/login');
      }
    } catch (error) {
      const msg = !error.response
        ? 'Cannot reach server. Make sure the backend is running on port 5000.'
        : error.response.data?.errors?.[0]?.message ||
          error.response.data?.message ||
          'Authentication failed';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 shadow-lg">
        <div className="flex items-center gap-2.5 justify-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <HardDrive className="w-5 h-5" />
          </div>
          <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">MyVault</span>
        </div>

        <h1 className="text-xl font-semibold text-center text-slate-900 dark:text-slate-100 mb-1">
          {currentMode === 'login' && 'Sign in to your vault'}
          {currentMode === 'register' && 'Create your private vault'}
          {currentMode === 'forgot' && 'Reset your password'}
          {currentMode === 'reset' && 'Choose a new password'}
        </h1>
        <p className="text-sm text-center text-slate-500 dark:text-slate-400 mb-6">
          Personal cloud storage for photos &amp; documents
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {currentMode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {currentMode !== 'reset' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {currentMode !== 'forgot' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {currentMode === 'reset' ? 'New Password' : 'Password'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-60 transition"
          >
            {loading
              ? 'Please wait...'
              : currentMode === 'login'
              ? 'Sign In'
              : currentMode === 'register'
              ? 'Create Account'
              : currentMode === 'forgot'
              ? 'Send Reset Link'
              : 'Reset Password'}
          </button>
        </form>

        {devResetUrl && (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs">
            <p className="font-medium text-amber-800 dark:text-amber-300 mb-1">
              Dev Reset Link:
            </p>
            <Link to={devResetUrl} className="text-indigo-600 dark:text-indigo-400 underline break-all">
              Click here to reset password
            </Link>
          </div>
        )}

        <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400 space-y-2">
          {currentMode === 'login' && (
            <>
              <p>
                <Link to="/forgot-password" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                  Forgot password?
                </Link>
              </p>
              <p>
                New to MyVault?{' '}
                <Link to="/register" className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                  Create an account
                </Link>
              </p>
            </>
          )}
          {currentMode !== 'login' && (
            <p>
              Already have an account?{' '}
              <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
