import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { formatFirebaseAuthError, useAuth } from '../context/AuthContext';

export function ForgotPasswordPage() {
  const { sendResetEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      await sendResetEmail(email);
      setSent(true);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address and we will send you a reset link"
    >
      {sent ? (
        <div className="p-6 rounded-xl border border-neutral-800 bg-neutral-950">
          <CheckCircle2 className="w-7 h-7 text-emerald-400 mb-3" />
          <h2 className="text-base font-semibold text-white mb-1.5">Check your inbox</h2>
          <p className="text-xs text-neutral-400 leading-relaxed mb-5">
            If an account exists for <span className="font-medium text-white">{email}</span>, a password reset link has been sent.
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              to="/reset-password"
              className="w-full py-2.5 px-4 rounded-lg bg-[#f8f7f4] text-[#050404] text-center text-xs font-medium"
            >
              Have a reset code? Set new password
            </Link>
            <Link
              to="/login"
              className="w-full py-2.5 px-4 rounded-lg border border-neutral-800 bg-neutral-900 text-white text-center text-xs font-medium"
            >
              Back to Log in
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/70 text-xs text-red-200">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="forgot-email" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full h-10 px-3.5 rounded-lg border border-neutral-800 bg-neutral-950 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 px-4 rounded-lg bg-[#f8f7f4] hover:bg-[#e7e3da] disabled:opacity-50 text-[#050404] text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Send reset link
          </button>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white mt-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Log in
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}
