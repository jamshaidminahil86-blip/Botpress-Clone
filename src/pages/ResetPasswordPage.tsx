import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { formatFirebaseAuthError, useAuth } from '../context/AuthContext';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const { confirmReset } = useAuth();
  const [oobCode, setOobCode] = useState(searchParams.get('oobCode') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!oobCode.trim()) {
      setError('A valid Firebase reset code (oobCode) from your email link is required.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await confirmReset(oobCode.trim(), newPassword);
      setDone(true);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your Botpress account"
    >
      {done ? (
        <div className="p-6 rounded-xl border border-neutral-800 bg-neutral-950">
          <CheckCircle2 className="w-7 h-7 text-emerald-400 mb-3" />
          <h2 className="text-base font-semibold text-white mb-1.5">Password updated</h2>
          <p className="text-xs text-neutral-400 mb-5">
            Your password has been reset successfully. You can now log in with your new credentials.
          </p>
          <Link
            to="/login"
            className="block w-full py-2.5 px-4 rounded-lg bg-[#f8f7f4] text-[#050404] text-center text-sm font-medium"
          >
            Continue to Log in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/70 text-xs text-red-200 leading-relaxed">
              {error}
            </div>
          )}

          {!searchParams.get('oobCode') && (
            <div>
              <label htmlFor="reset-code" className="block text-xs font-medium text-neutral-300 mb-1.5">
                Reset Verification Code
              </label>
              <input
                id="reset-code"
                type="text"
                value={oobCode}
                onChange={(e) => setOobCode(e.target.value)}
                placeholder="Paste oobCode from your reset email link"
                className="w-full h-10 px-3.5 rounded-lg border border-neutral-800 bg-neutral-950 text-sm font-mono text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
              />
            </div>
          )}

          <div>
            <label htmlFor="new-password" className="block text-xs font-medium text-neutral-300 mb-1.5">
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full h-10 pl-3.5 pr-10 rounded-lg border border-neutral-800 bg-neutral-950 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                aria-label={showNew ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm-password" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full h-10 pl-3.5 pr-10 rounded-lg border border-neutral-800 bg-neutral-950 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 px-4 rounded-lg bg-[#f8f7f4] hover:bg-[#e7e3da] disabled:opacity-50 text-[#050404] text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Update password
          </button>

          <div className="text-center pt-1">
            <Link to="/forgot-password" className="text-xs text-neutral-400 hover:text-white">
              Request a new reset email
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
