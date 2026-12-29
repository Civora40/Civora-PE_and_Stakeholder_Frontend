'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Building2, Store, ShieldCheck, AlertCircle, Lock, Loader2 } from 'lucide-react';
import { AuthJourneyShell } from '@/components/auth/AuthJourneyShell';
import { AuthLoadingScreen, AuthSubmitOverlay } from '@/components/auth/AuthLoadingOverlay';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { sanitizeRedirectPath } from '@/lib/auth/redirects';
import { detectSubdomainRole } from '@/lib/auth/subdomains';

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('role') === 'vendor' ? 'mkt_vendor' : 'mkt_buyer';
  const rawRedirect = searchParams.get('redirect');

  const { signIn } = useMarketplace();
  const [lockedRole, setLockedRole] = useState<'mkt_buyer' | 'mkt_vendor' | null>(null);
  const [role, setRole] = useState<'mkt_buyer' | 'mkt_vendor'>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const hostRole = detectSubdomainRole(window.location.hostname);
    if (hostRole === 'mkt_vendor' || hostRole === 'mkt_buyer') {
      setLockedRole(hostRole);
      setRole(hostRole);
    }
  }, []);

  const handleRoleToggle = (next: 'mkt_buyer' | 'mkt_vendor') => {
    if (lockedRole) return;
    setRole(next);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    if (!email.trim()) {
      setError('Enter your registered email address.');
      return;
    }
    setIsSubmitting(true);
    const activeRole = lockedRole ?? role;
    signIn(activeRole, { email: email.trim() });
    const defaultTarget =
      activeRole === 'mkt_vendor'
        ? '/vendor'
        : lockedRole === 'mkt_buyer'
          ? '/buyer'
          : '/';
    await new Promise((resolve) => setTimeout(resolve, 650));
    router.push(sanitizeRedirectPath(rawRedirect, defaultTarget));
  };

  const activeRole = lockedRole ?? role;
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
            : 'Civora Marketplace Access'
      }
      headline={
        isVendorPortal
          ? 'Vendor Portal Sign In'
          : isBuyerPortal
            ? 'Buyer Portal Sign In'
            : 'Welcome Back'
      }
      subtitle={
        isVendorPortal
          ? 'Sign in to manage your verified supplier storefront, live inventory, incoming RFQs, and order dispatch.'
          : isBuyerPortal
            ? 'Sign in to manage construction RFQs, compare supplier quotations, and track deliveries to site.'
            : 'Sign in to manage RFQs, delivery tracking, or your verified supplier storefront. New accounts complete 3-step KYC onboarding.'
      }
    >
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#001237]">
            {isVendorPortal ? 'Vendor Sign In' : isBuyerPortal ? 'Buyer Sign In' : 'Sign In'}
          </h2>

          {!lockedRole && (
            <div
              className="inline-grid grid-cols-2 w-full bg-[#F6F8FB] p-1 rounded-xl border border-slate-200"
              role="tablist"
              aria-label="Sign in role"
            >
              <button
                type="button"
                role="tab"
                aria-selected={role === 'mkt_buyer'}
                onClick={() => handleRoleToggle('mkt_buyer')}
                className={`inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  role === 'mkt_buyer'
                    ? 'bg-[#001237] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#001237]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buyer Sign In</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'mkt_vendor'}
                onClick={() => handleRoleToggle('mkt_vendor')}
                className={`inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  role === 'mkt_vendor'
                    ? 'bg-[#001237] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#001237]'
                }`}
              >
                <Store className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vendor Sign In</span>
              </button>
            </div>
          )}
        </div>

        {rawRedirect && (
          <div className="flex items-start gap-2.5 bg-[#D8F2F0]/60 border border-[#4FAAA7] text-[#001237] rounded-xl px-3.5 py-2.5 text-xs">
            <Lock className="w-4 h-4 text-[#001237] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Sign in required:</strong> Authenticate as a{' '}
              {role === 'mkt_vendor' ? 'Vendor' : 'Buyer'} to continue to your requested procurement action.
            </span>
          </div>
        )}

        {error && (
          <div role="alert" className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-3.5 py-2.5 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSignIn} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#001237] mb-1.5">
              Work Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full px-3.5 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] placeholder:text-slate-400 focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#001237] mb-1.5">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-[#001237] hover:bg-[#18243D] disabled:opacity-75 text-white text-sm font-bold transition-colors shadow-sm inline-flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#4FAAA7]" aria-hidden="true" />
                <span>Signing in...</span>
              </>
            ) : isVendorPortal ? (
              'Sign In to Vendor Portal'
            ) : isBuyerPortal ? (
              'Sign In to Buyer Portal'
            ) : (
              'Sign In to Civora Marketplace'
            )}
          </button>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-slate-600">
              New to Civora?{' '}
              <Link
                href={lockedRole ? '/register' : activeRole === 'mkt_vendor' ? '/register?role=vendor' : '/register'}
                className="font-bold text-[#001237] underline decoration-[#4FAAA7] underline-offset-4 hover:text-[#4FAAA7]"
              >
                Create account
              </Link>
            </span>
            <Link href="/kyc/verify" className="font-semibold text-[#001237] hover:text-[#4FAAA7] inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4FAAA7]" /> Resume KYC
            </Link>
          </div>
        </form>
      </div>
      <AuthSubmitOverlay
        open={isSubmitting}
        title={
          isVendorPortal
            ? 'Signing into Vendor Portal...'
            : isBuyerPortal
              ? 'Signing into Buyer Portal...'
              : 'Signing into Civora Marketplace...'
        }
        subtitle="Verifying your credentials and loading your workspace."
      />
    </AuthJourneyShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoadingScreen title="Loading Sign In" subtitle="Preparing Civora authentication..." />}>
      <LoginInner />
    </Suspense>
  );
}
