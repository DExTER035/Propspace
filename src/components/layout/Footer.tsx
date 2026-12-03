import React from 'react';
import { Building2, Shield, Heart } from 'lucide-react';
import { Container } from '../ui/Container';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <Container size="lg" className="py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900">PropSpace Web Application</p>
              <p className="text-xs text-slate-500">
                Dynamic Property Discovery & Structural Management
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-600">
              <Shield className="h-3.5 w-3.5 text-brand-600" />
              Document-Verified Listings
            </span>
            <span>•</span>
            <span>Dynamic Property Builder</span>
            <span>•</span>
            <span>Context-Anchored Messaging</span>
            <span>•</span>
            <span>Roommate Requests</span>
          </div>

          <p className="text-xs text-slate-400 flex items-center gap-1">
            Built with <Heart className="h-3 w-3 text-rose-500 fill-rose-500" /> for clean real estate
          </p>
        </div>
      </Container>
    </footer>
  );
};

