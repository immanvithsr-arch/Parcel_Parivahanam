import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(username, password, rememberMe);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-beige rounded-2xl shadow-md overflow-hidden">
        <div className="bg-navy text-white px-6 py-6 text-center border-b-2 border-gold">
          <img
            src="/falcon-mascot.jpg"
            alt="Parsal-Parivahanam"
            className="w-14 h-14 mx-auto rounded-xl bg-white p-1 object-cover border border-gold mb-3"
          />
          <h1 className="font-serif text-2xl font-bold">Staff &amp; Operations Login</h1>
          <p className="text-xs text-stone-300 mt-1">Parsal-Parivahanam Internal Administration Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-status-failed font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-beige text-sm focus:outline-none focus:border-navy"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-beige text-sm focus:outline-none focus:border-navy"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-navy"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-beige text-navy"
              />
              <span>Remember me (7 days)</span>
            </label>
            <span className="text-stone-400">Contact Admin for password reset</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-navy text-white font-semibold text-sm hover:bg-navy-light disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>

          <div className="pt-3 border-t border-beige text-[11px] text-stone-500 space-y-1">
            <div className="font-semibold text-charcoal">Seeded Demo Accounts:</div>
            <div>Admin: <span className="font-mono">admin / Admin@123</span></div>
            <div>Staff: <span className="font-mono">staff1 / Staff@123</span></div>
            <div>Agent: <span className="font-mono">agent1 / Agent@123</span></div>
          </div>

          <div className="text-center pt-1">
            <Link to="/" className="text-xs text-navy hover:underline">
              ← Return to Public Website
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
