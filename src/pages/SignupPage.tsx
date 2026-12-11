import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { formatFirebaseAuthError, useAuth } from '../context/AuthContext';

export function SignupPage() {
  const navigate = useNavigate();
  const { signInWithGoogle, signupWithEmail } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate('/studio');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!displayName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid work or personal email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      await signupWithEmail({ displayName, email, password, company });
      navigate('/studio');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Get started with Botpress Cloud for free"
    >
      {error && (
        <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/70 text-xs text-red-200 leading-relaxed">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogle}
        disabled={googleLoading || loading}
        className="w-full h-10 px-4 rounded-lg border border-neutral-800 bg-neutral-950 hover:bg-neutral-900 text-sm font-medium text-white flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
      >
        {googleLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
        )}
        Continue with Google
      </button>

      <div className="my-1 flex items-center gap-3 text-[11px] uppercase tracking-wider text-neutral-500">
        <div className="h-px flex-1 bg-neutral-800" />
        <span>or</span>
        <div className="h-px flex-1 bg-neutral-800" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div>
          <label htmlFor="signup-name" className="block text-xs font-medium text-neutral-300 mb-1.5">
            Full Name *
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Alex Morgan"
            className="w-full h-10 px-3.5 rounded-lg border border-neutral-800 bg-neutral-950 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-xs font-medium text-neutral-300 mb-1.5">
            Work Email *
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@company.com"
            className="w-full h-10 px-3.5 rounded-lg border border-neutral-800 bg-neutral-950 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
          />
        </div>

        <div>
          <label htmlFor="signup-company" className="block text-xs font-medium text-neutral-300 mb-1.5">
            Workspace / Company (optional)
          </label>
          <input
            id="signup-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme Corp"
            className="w-full h-10 px-3.5 rounded-lg border border-neutral-800 bg-neutral-950 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="block text-xs font-medium text-neutral-300 mb-1.5">
            Password *
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full h-10 pl-3.5 pr-10 rounded-lg border border-neutral-800 bg-neutral-950 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="mt-1 text-[11px] text-neutral-500">Minimum 8 characters.</p>
        </div>

        <button
          type="submit"
          disabled={loading || googleLoading}
          className="w-full h-10 px-4 rounded-lg bg-[#f8f7f4] hover:bg-[#e7e3da] disabled:opacity-50 text-[#050404] text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Create account
        </button>
      </form>

      <p className="mt-2 text-center text-xs text-neutral-400">
        Already have an account?{' '}
        <Link to="/login" className="text-white font-medium hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
