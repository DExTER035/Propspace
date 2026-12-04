import React, { useState, useEffect } from 'react';
import {
  Building2,
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { AuthModalView } from '../../types/auth';
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  sendPasswordResetEmail,
  updateUserPassword,
} from './authService';
import { useAuth } from './AuthContext';
import { Container } from '../../components/ui/Container';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export interface AuthPageProps {
  initialView: AuthModalView;
  onNavigate: (hash: string) => void;
  noticeMessage?: string | null;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialView,
  onNavigate,
  noticeMessage,
}) => {
  const { user, isDemoGuest, enterDemoGuest, isPasswordRecovery, clearPasswordRecovery } = useAuth();

  const [view, setView] = useState<AuthModalView>(initialView);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isPasswordRecovery) {
      setView('reset-password');
    } else {
      setView(initialView);
    }
    setError(null);
    setSuccessMessage(null);
  }, [initialView, isPasswordRecovery]);

  // Redirect already authenticated users or active demo guests away from login/register unless resetting password
  useEffect(() => {
    if ((user || isDemoGuest) && !isPasswordRecovery && (view === 'login' || view === 'register')) {
      onNavigate('profile');
    }
  }, [user, isDemoGuest, isPasswordRecovery, view, onNavigate]);

  const switchView = (next: AuthModalView) => {
    setError(null);
    setSuccessMessage(null);
    setView(next);
    onNavigate(next);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    const res = await signInWithEmail({ email, password });
    setIsSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    onNavigate('profile');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const res = await signUpWithEmail({ fullName, email, password });
    setIsSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.requiresEmailVerification) {
      setSuccessMessage(
        `Account created for ${email.trim().toLowerCase()}. Please check your inbox and click the verification link before signing in.`
      );
      setPassword('');
      setConfirmPassword('');
    } else {
      onNavigate('profile');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    const res = await sendPasswordResetEmail(email);
    setIsSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccessMessage(
      `If an account exists for ${email.trim().toLowerCase()}, a password reset link has been sent to your email.`
    );
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const res = await updateUserPassword(password);
    setIsSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    clearPasswordRecovery();
    setSuccessMessage('Password updated successfully. Redirecting to your profile...');
    setTimeout(() => onNavigate('profile'), 1200);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsSubmitting(true);
    const res = await signInWithGoogle();
    setIsSubmitting(false);

    if (res.error) {
      setError(res.error);
    }
  };

  const handleDemoGuest = () => {
    enterDemoGuest();
    onNavigate('home');
  };

  return (
    <Container size="sm" className="py-8">
      <Card className="mx-auto max-w-md p-6 sm:p-8 border-slate-200 shadow-lg space-y-6 bg-white">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            {view === 'forgot-password' || view === 'reset-password' ? (
              <KeyRound className="h-6 w-6" />
            ) : (
              <Building2 className="h-6 w-6" />
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900">
            {view === 'login' && 'Sign in to PropSpace'}
            {view === 'register' && 'Create your PropSpace account'}
            {view === 'forgot-password' && 'Reset your password'}
            {view === 'reset-password' && 'Set a new password'}
          </h1>
          <p className="text-xs text-slate-500">
            {view === 'login' && 'Access saved properties, inquiries, and your PropSpace profile.'}
            {view === 'register' && 'Every account starts as a Seeker with a verified Supabase Auth ID.'}
            {view === 'forgot-password' && 'Enter your email and we will send a secure recovery link.'}
            {view === 'reset-password' && 'Choose a strong new password for your PropSpace account.'}
          </p>
        </div>

        {/* Route Protection Notice */}
        {noticeMessage && !error && !successMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <span>{noticeMessage}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Login Form */}
        {view === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              disabled={isSubmitting}
            />

            <div className="space-y-1">
              <Input
                label="Password"
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="h-4 w-4" />}
                disabled={isSubmitting}
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => switchView('forgot-password')}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isSubmitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        )}

        {/* Register Form */}
        {view === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              required
              placeholder="e.g. Rohan Verma"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              leftIcon={<UserIcon className="h-4 w-4" />}
              disabled={isSubmitting}
            />

            <Input
              label="Email Address"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              disabled={isSubmitting}
            />

            <Input
              label="Password"
              type="password"
              required
              placeholder="Min 8 chars, letters & numbers"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              helperText="At least 8 characters with at least one letter and one number."
              disabled={isSubmitting}
            />

            <Input
              label="Confirm Password"
              type="password"
              required
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              disabled={isSubmitting}
            />

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isSubmitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
        )}

        {/* Forgot Password Form */}
        {view === 'forgot-password' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <Input
              label="Account Email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              disabled={isSubmitting}
            />

            <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Sending reset link...' : 'Send Password Reset Link'}
            </Button>
          </form>
        )}

        {/* Reset Password Form (After Email Link Callback) */}
        {view === 'reset-password' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <Input
              label="New Password"
              type="password"
              required
              placeholder="Min 8 chars, letters & numbers"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              disabled={isSubmitting}
            />

            <Input
              label="Confirm New Password"
              type="password"
              required
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              disabled={isSubmitting}
            />

            <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Updating password...' : 'Update Password'}
            </Button>
          </form>
        )}

        {/* Google OAuth Divider & Action (shown on Login / Register) */}
        {(view === 'login' || view === 'register') && (
          <>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400 font-medium">Or continue with</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              fullWidth
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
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
                <span>Continue with Google</span>
              </span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              fullWidth
              disabled={isSubmitting}
              onClick={handleDemoGuest}
            >
              Continue as Demo Guest (Preview)
            </Button>
            <p className="text-[11px] text-center text-slate-400">
              Demo Guest lets you preview Seeker screens locally without a Google or verified account.
            </p>
          </>
        )}

        {/* Footer Switch Links */}
        <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-500 space-y-2">
          {view === 'login' && (
            <p>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => switchView('register')}
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Create account
              </button>
            </p>
          )}
          {view === 'register' && (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchView('login')}
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Sign in
              </button>
            </p>
          )}
          {(view === 'forgot-password' || view === 'reset-password') && (
            <p>
              Remembered your password?{' '}
              <button
                type="button"
                onClick={() => switchView('login')}
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Back to Sign In
              </button>
            </p>
          )}
          <p>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-slate-400 hover:text-slate-600 font-medium"
            >
              &larr; Back to PropSpace Home
            </button>
          </p>
        </div>
      </Card>
    </Container>
  );
};
