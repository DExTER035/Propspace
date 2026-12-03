import React from 'react';
import { ShieldAlert, Lock, Loader2, ArrowLeft } from 'lucide-react';
import { UserRole } from '../../types/auth';
import { useAuth } from './AuthContext';
import { Container } from '../../components/ui/Container';
import { Card, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  requireVerifiedOwner?: boolean;
  allowDemoGuest?: boolean;
  onRedirectLogin: () => void;
  onRedirectHome: () => void;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  requireVerifiedOwner = false,
  allowDemoGuest = false,
  onRedirectLogin,
  onRedirectHome,
  children,
}) => {
  const { user, profile, isDemoGuest, isAuthChecking } = useAuth();

  // Never flash protected content before session check finishes
  if (isAuthChecking) {
    return (
      <Container size="lg" className="py-20">
        <div className="flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
          <p className="text-sm font-medium">Verifying authenticated session...</p>
        </div>
      </Container>
    );
  }

  // Allow Demo Guest ONLY on explicitly permitted Seeker preview routes (never Owner/Admin)
  if (!user && isDemoGuest && allowDemoGuest && !allowedRoles && !requireVerifiedOwner) {
    return <>{children}</>;
  }

  // 1. Require authenticated Supabase user
  if (!user) {
    return (
      <Container size="sm" className="py-14">
        <Card className="mx-auto max-w-md text-center p-8 space-y-4 border-slate-200">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Lock className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">Sign in required</CardTitle>
          <CardDescription>
            This page is protected. Please sign in with your PropSpace account to continue.
          </CardDescription>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            <Button variant="outline" size="sm" onClick={onRedirectHome}>
              Back to Home
            </Button>
            <Button variant="primary" size="sm" onClick={onRedirectLogin}>
              Sign In / Register
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  const role: UserRole = profile?.account_type ?? 'SEEKER';
  const verificationStatus = profile?.verification_status ?? 'UNVERIFIED';

  // 2. Enforce database-backed role check
  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <Container size="sm" className="py-14">
        <Card className="mx-auto max-w-lg text-center p-8 space-y-4 border-slate-200">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="flex justify-center">
            <Badge variant="warning">Current Role: {role}</Badge>
          </div>
          <CardTitle className="text-xl">Access Restricted</CardTitle>
          <CardDescription>
            Your account does not have permission to access this area. Required role:{' '}
            <strong>{allowedRoles.join(' or ')}</strong>. Role upgrades can only be granted by an administrator after verification.
          </CardDescription>
          <div className="pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onRedirectHome}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Return to Seeker Home
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  // 3. Restrict Owner routes if Owner is not yet VERIFIED (admins bypass)
  if (requireVerifiedOwner && role === 'OWNER' && verificationStatus !== 'VERIFIED') {
    return (
      <Container size="sm" className="py-14">
        <Card className="mx-auto max-w-lg text-center p-8 space-y-4 border-slate-200">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="flex justify-center gap-2">
            <Badge variant="info">Role: OWNER</Badge>
            <Badge variant="warning">Status: {verificationStatus}</Badge>
          </div>
          <CardTitle className="text-xl">Owner Verification Required</CardTitle>
          <CardDescription>
            Pending or unverified Owners cannot publish properties or access restricted Owner operations until an administrator approves verification.
          </CardDescription>
          <div className="pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onRedirectHome}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Return to Home
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  return <>{children}</>;
};
