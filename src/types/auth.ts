export type UserRole = 'SEEKER' | 'OWNER' | 'ADMIN';

export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  account_type: UserRole;
  verification_status: VerificationStatus;
  active_mode: 'seeker' | 'owner';
  created_at: string;
  updated_at: string;
}

export type AuthModalView = 'login' | 'register' | 'forgot-password' | 'reset-password';
