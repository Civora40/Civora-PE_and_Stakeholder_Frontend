'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { AuthSubmitOverlay } from '@/components/auth/AuthLoadingOverlay';

export default function AdminLoginPage() {
  const router = useRouter();
  const { signInAdmin } = useMarketplace();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter your administrator password (at least 6 characters).');
      return;
    }

    setIsSubmitting(true);
    signInAdmin(email.trim());
    await new Promise((resolve) => setTimeout(resolve, 650));
    router.push('/admin');
  };

  return (
    <div className="min-h-screen w-full bg-white grid grid-cols-1 lg:grid-cols-2 overflow-x-hidden">
      {/* Left 50% Full-Height Civora Admin Security Panel */}
      <div
        className="relative overflow-hidden px-5 py-6 sm:px-10 sm:py-8 lg:p-14 flex flex-col justify-between lg:min-h-screen text-white"
        style={{
          background:
            'radial-gradient(circle at 80% 20%, #4FAAA7 0%, #18364A 38%, #18243D 70%, #001237 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#4FAAA7]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-[#001237]/90 blur-3xl"
        />

        {/* Top Brand Row */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#D8F2F0] flex items-center justify-center p-1.5 shadow-xs">
              <Image
                src="/images/brand_mark.png"
                alt="Civora"
                width={24}
                height={26}
                unoptimized
                className="h-5 w-auto object-contain"
              />
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-['Encode_Sans_Condensed',sans-serif] text-xl font-extrabold tracking-[0.08em] uppercase text-white">
                CIVORA
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#D8F2F0]">
                Admin Console
              </span>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Marketplace</span>
          </Link>
        </div>

        {/* Center Governance Message */}
        <div className="relative z-10 space-y-4 my-8 lg:my-0 lg:mt-auto lg:mb-12 max-w-lg">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-[#D8F2F0]">
            <Lock className="w-3.5 h-3.5 text-[#4FAAA7]" aria-hidden="true" />
            <span>Restricted Administrator Access</span>
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-[-0.03em] leading-[1.06] font-['Encode_Sans_Condensed',sans-serif]">
            Marketplace Governance &amp; KYC Approval Desk
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            Dedicated administrator authentication boundary isolated from Buyer and Vendor sessions.
          </p>
        </div>

        {/* Bottom 3 Security Pillars */}
        <div className="relative z-10 hidden sm:grid grid-cols-3 gap-3">
          {[
            {
              title: 'Isolated Auth',
              desc: 'Buyer & Vendor accounts cannot access admin routes.',
            },
            {
              title: 'KYC Approvals',
              desc: 'Review & unlock pending Buyer and Vendor workspaces.',
            },
            {
              title: 'Audit Logging',
              desc: 'Mandatory reasons on rejections & moderation actions.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 space-y-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#4FAAA7]" aria-hidden="true" />
              <p className="text-xs font-bold text-white">{item.title}</p>
              <p className="text-[11px] text-white/75 leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right 50% Full-Height Admin Sign-In Form */}
      <div className="bg-white px-5 sm:px-10 lg:px-16 py-10 sm:py-12 flex flex-col justify-center min-h-full">
        <div className="max-w-md w-full mx-auto space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4FAAA7]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Civora Operations Authentication</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#001237]">
              Administrator Sign In
            </h2>
            <p className="text-xs text-slate-500">
              Sign in with authorized marketplace administrator credentials to access KYC approvals and moderation queues.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-3.5 py-2.5 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#001237] mb-1.5">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter administrator email address"
                className="w-full px-3.5 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] placeholder:text-slate-400 focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#001237] mb-1.5">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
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
                  <span>Verifying credentials...</span>
                </>
              ) : (
                'Sign In to Admin Dashboard'
              )}
            </button>
          </form>
        </div>
      </div>
      <AuthSubmitOverlay
        open={isSubmitting}
        title="Authenticating Administrator..."
        subtitle="Verifying clearance and opening the Civora Operations Console."
      />
    </div>
  );
}
