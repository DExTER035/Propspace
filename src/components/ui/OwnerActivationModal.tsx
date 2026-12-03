import React from 'react';
import {
  Building2,
  CheckCircle2,
  X,
  Layers,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';

export interface OwnerActivationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmActivation: () => void;
}

export const OwnerActivationModal: React.FC<OwnerActivationModalProps> = ({
  isOpen,
  onClose,
  onConfirmActivation,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 border border-brand-100">
              <Building2 className="h-5 w-5" />
            </div>
            <Badge variant="info">Owner Onboarding</Badge>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-navy-900">
            Owner Verification Required
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            New PropSpace accounts start in <strong>Seeker</strong> role. Owner permissions and property publishing are unlocked once an administrator approves your owner verification.
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-brand-100 p-1 text-brand-700 shrink-0">
              <Layers className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-xs font-bold text-navy-900">Dynamic Property Builder</p>
              <p className="text-[11px] text-slate-500">
                Model multi-floor PGs with individual beds, residential flats, or commercial shops without flat-form limitations.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-emerald-100 p-1 text-emerald-700 shrink-0">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-xs font-bold text-navy-900">Real-Time Occupancy Control</p>
              <p className="text-[11px] text-slate-500">
                Toggle unit vacancies (Available, Reserved, Occupied, Maintenance) with instant synchronization.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-indigo-100 p-1 text-indigo-700 shrink-0">
              <ShieldCheck className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-xs font-bold text-navy-900">Direct Inquiries Without Broker Spam</p>
              <p className="text-[11px] text-slate-500">
                Receive inquiries anchored directly to specific units and beds.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <Button variant="ghost" size="sm" onClick={onClose} fullWidth className="sm:w-auto">
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={onConfirmActivation}
            rightIcon={<ArrowRight className="h-4 w-4" />}
            fullWidth
            className="sm:w-auto"
          >
            Check Role & Verification in Profile
          </Button>
        </div>
      </div>
    </div>
  );
};

