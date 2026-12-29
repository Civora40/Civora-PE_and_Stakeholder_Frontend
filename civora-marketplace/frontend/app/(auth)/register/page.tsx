'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Check, AlertCircle, Building2, Store, Loader2 } from 'lucide-react';
import { AuthJourneyShell } from '@/components/auth/AuthJourneyShell';
import { AuthLoadingScreen, AuthSubmitOverlay } from '@/components/auth/AuthLoadingOverlay';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { detectSubdomainRole } from '@/lib/auth/subdomains';
import {
  PasswordStrengthMeter,
  evaluatePasswordStrength,
} from '@/components/ui/PasswordStrengthMeter';

function RegisterInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('role') === 'vendor' ? 'mkt_vendor' : 'mkt_buyer';

  const { kycDraft, updateKycDraft, signIn } = useMarketplace();
  const [lockedRole, setLockedRole] = useState<'mkt_buyer' | 'mkt_vendor' | null>(null);
  const [role, setRole] = useState<'mkt_buyer' | 'mkt_vendor'>(initialRole);
  const [phone, setPhone] = useState(kycDraft.phone || '');
  const [fullName, setFullName] = useState(kycDraft.fullName || '');
  const [email, setEmail] = useState(kycDraft.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const hostRole = detectSubdomainRole(window.location.hostname);
    if (hostRole === 'mkt_vendor' || hostRole === 'mkt_buyer') {
      setLockedRole(hostRole);
      setRole(hostRole);
    }
  }, []);

  const activeRole = lockedRole ?? role;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordStrength = evaluatePasswordStrength(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    if (!phone.trim() || !fullName.trim() || !emailValid) {
      setError('Please enter your phone number, full name, and a valid work email.');
      return;
    }
    if (passwordStrength.score < 3) {
      setError('Please choose a stronger password (at least Good or Strong).');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please confirm your password.');
      return;
    }

    setIsSubmitting(true);
    signIn(activeRole, {
      name: fullName.trim(),
      email: email.trim(),
    });
    updateKycDraft({
      role: activeRole,
      phone: `+234 ${phone.trim()}`,
      fullName: fullName.trim(),
      email: email.trim(),
    });
    await new Promise((resolve) => setTimeout(resolve, 650));
    router.push('/kyc/profile');
  };

  const isVendorPortal = lockedRole === 'mkt_vendor';
  const isBuyerPortal = lockedRole === 'mkt_buyer';

  return (
    <AuthJourneyShell
      currentStep={1}
      role={activeRole}
      pillText={
        isVendorPortal
          ? 'Civora Vendor Portal'
          : isBuyerPortal
            ? 'Civora Buyer Portal'
            : activeRole === 'mkt_vendor'
              ? 'Join as a Verified Supplier'
              : 'Join Civora to Source'
      }
      headline={
        isVendorPortal
          ? 'Register as a Supplier'
          : isBuyerPortal
            ? 'Create Buyer Account'
            : 'Start your Journey'
      }
      subtitle="Follow these simple steps to register your account and complete mandatory KYC verification."
    >
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#001237]">
            {isVendorPortal ? 'Vendor Registration' : isBuyerPortal ? 'Buyer Registration' : 'Join Us'}
          </h2>

          {/* Buyer vs Vendor Role Toggle (hidden when locked to dedicated subdomain) */}
          {!lockedRole && (
            <div
              className="inline-grid grid-cols-2 w-full bg-[#F6F8FB] p-1 rounded-xl border border-slate-200"
              role="tablist"
              aria-label="Choose account role"
            >
              <button
                type="button"
                role="tab"
                aria-selected={role === 'mkt_buyer'}
                onClick={() => setRole('mkt_buyer')}
                className={`inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  role === 'mkt_buyer'
                    ? 'bg-[#001237] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#001237]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buyer / Engineer</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'mkt_vendor'}
                onClick={() => setRole('mkt_vendor')}
                className={`inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  role === 'mkt_vendor'
                    ? 'bg-[#001237] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#001237]'
                }`}
              >
                <Store className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vendor / Supplier</span>
              </button>
            </div>
          )}
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-3.5 py-2.5 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleContinue} className="space-y-4" noValidate>
          {/* Phone Number */}
          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#001237] mb-1.5">
              Phone number
            </label>
            <div className="flex items-center bg-[#F6F8FB] rounded-xl px-3.5 border border-slate-200/80 focus-within:bg-white transition-colors">
              <span className="text-xs font-bold text-[#001237] pr-2.5 border-r border-slate-300 select-none whitespace-nowrap shrink-0">
                NG +234
              </span>
              <input
                id="reg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full px-3 py-3 text-sm bg-transparent text-[#001237] placeholder:text-slate-400 focus:outline-none focus-visible:outline-none focus:ring-0"
              />
            </div>
          </div>

          {/* Full Name + Work Email (2-col row like reference) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#001237] mb-1.5">
                Full Name
              </label>
              <input
                id="reg-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] placeholder:text-slate-400 focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              />
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#001237] mb-1.5">
                Work Email
              </label>
              <div className="relative flex items-center">
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full pl-3.5 pr-9 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] placeholder:text-slate-400 focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
                />
                {emailValid && (
                  <Check className="w-4 h-4 text-emerald-600 absolute right-3" aria-hidden="true" />
                )}
              </div>
            </div>
          </div>

          {/* Password + Live Criteria */}
          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#001237] mb-1.5">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create your password"
                className="w-full pl-3.5 pr-10 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] placeholder:text-slate-400 focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 text-slate-400 hover:text-[#001237]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrengthMeter password={password} />
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#001237] mb-1.5">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full pl-3.5 pr-16 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] placeholder:text-slate-400 focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              />
              {passwordsMatch && (
                <Check className="w-4 h-4 text-emerald-600 absolute right-9" aria-hidden="true" />
              )}
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 text-slate-400 hover:text-[#001237]"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword.length > 0 && !passwordsMatch && (
              <p className="mt-1.5 text-[11px] font-medium text-rose-600">
                Passwords do not match.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-[#001237] hover:bg-[#18243D] disabled:opacity-75 text-white text-sm font-bold transition-colors shadow-sm inline-flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#4FAAA7]" aria-hidden="true" />
                <span>Creating account...</span>
              </>
            ) : (
              'Continue to Profile & KYC'
            )}
          </button>

          <p className="text-center text-xs text-slate-600">
            Already have an account?{' '}
            <Link
              href={lockedRole ? '/login' : activeRole === 'mkt_vendor' ? '/login?role=vendor' : '/login'}
              className="font-bold text-[#001237] underline decoration-[#4FAAA7] underline-offset-4 hover:text-[#4FAAA7]"
            >
              Log in
            </Link>
          </p>
        </form>
      </div>
      <AuthSubmitOverlay
        open={isSubmitting}
        title="Creating your Civora account..."
        subtitle="Setting up your profile and preparing KYC verification."
      />
    </AuthJourneyShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoadingScreen title="Loading Registration" subtitle="Preparing onboarding workspace..." />}>
      <RegisterInner />
    </Suspense>
  );
}
