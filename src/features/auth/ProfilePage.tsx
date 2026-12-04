import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  Key,
} from 'lucide-react';
import { useAuth } from './AuthContext';
import { updateProfileDetails } from './authService';
import { Container } from '../../components/ui/Container';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export interface ProfilePageProps {
  onNavigateHome: () => void;
  onNavigateLogin?: () => void;
  onNavigateAdmin?: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  onNavigateHome,
  onNavigateLogin,
  onNavigateAdmin,
}) => {
  const { user, profile, isDemoGuest, profileError, refreshProfile, signOut } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  if (!user && isDemoGuest) {
    return (
      <Container size="sm" className="py-12">
        <Card className="p-6 sm:p-8 space-y-5 border-slate-200 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
            <UserIcon className="h-6 w-6" />
          </div>
          <div className="flex justify-center">
            <Badge variant="warning">Demo Guest (Local Preview)</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900">Demo Guest Session</h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            You are previewing PropSpace as a Demo Guest. No database profile or Supabase Auth UUID is created for guest mode, and Owner/Admin actions remain restricted.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            {onNavigateLogin && (
              <Button
                variant="primary"
                size="sm"
                onClick={async () => {
                  await signOut();
                  onNavigateLogin();
                }}
              >
                Sign In / Create Real Account
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await signOut();
                if (onNavigateLogin) {
                  onNavigateLogin();
                } else {
                  onNavigateHome();
                }
              }}
              leftIcon={<LogOut className="h-4 w-4 text-rose-600" />}
            >
              Exit Demo Guest
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    const { error } = await updateProfileDetails(user.id, {
      full_name: fullName,
      phone: phone || null,
    });

    setSaving(false);

    if (error) {
      setSaveError(error);
      return;
    }

    await refreshProfile();
    setSaveMessage('Profile updated successfully.');
  };

  const handleSignOut = async () => {
    await signOut();
    if (onNavigateLogin) {
      onNavigateLogin();
    } else {
      onNavigateHome();
    }
  };

  const roleBadgeVariant =
    profile?.account_type === 'ADMIN'
      ? 'warning'
      : profile?.account_type === 'OWNER'
      ? 'success'
      : 'info';

  const verificationVariant =
    profile?.verification_status === 'VERIFIED'
      ? 'success'
      : profile?.verification_status === 'PENDING'
      ? 'warning'
      : 'default';

  return (
    <Container size="md" className="py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
            Account Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Verified Supabase Auth session and database-backed role permissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {profile?.account_type === 'ADMIN' && onNavigateAdmin && (
            <Button variant="outline" size="sm" onClick={onNavigateAdmin}>
              Admin Panel
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            leftIcon={<LogOut className="h-4 w-4 text-rose-600" />}
          >
            Sign Out
          </Button>
        </div>
      </div>

      {profileError && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-bold">Profile Sync Notice</p>
            <p>{profileError}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Identity & Role Summary Card */}
        <Card className="p-6 space-y-4 border-slate-200">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 border border-brand-100">
              <UserIcon className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-navy-900 truncate">
                {profile?.full_name || user.email}
              </p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Database Role</span>
              <Badge variant={roleBadgeVariant}>{profile?.account_type || 'SEEKER'}</Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Verification</span>
              <Badge variant={verificationVariant}>
                {profile?.verification_status || 'UNVERIFIED'}
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Email Verified</span>
              <Badge variant={user.email_confirmed_at ? 'success' : 'warning'}>
                {user.email_confirmed_at ? 'Verified' : 'Pending'}
              </Badge>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Key className="h-3 w-3" />
              Supabase Auth UUID
            </span>
            <p className="font-mono text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded p-2 break-all">
              {user.id}
            </p>
          </div>
        </Card>

        {/* Editable Profile Form */}
        <Card className="md:col-span-2 p-6 space-y-5 border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Personal Details</h2>
            <p className="text-xs text-slate-500">
              Update your name and contact number. Role and verification status are managed strictly by administrators.
            </p>
          </div>

          {saveError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}

          {saveMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{saveMessage}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              leftIcon={<UserIcon className="h-4 w-4" />}
            />

            <Input
              label="Email Address"
              type="email"
              value={user.email || ''}
              disabled
              leftIcon={<Mail className="h-4 w-4" />}
              helperText="Managed by Supabase Auth."
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              leftIcon={<Phone className="h-4 w-4" />}
            />

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Protected by PostgreSQL RLS</span>
              </div>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </Container>
  );
};
