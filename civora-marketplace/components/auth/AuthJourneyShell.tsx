'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Check } from 'lucide-react';

interface AuthJourneyShellProps {
  /** 1 = Register/Sign in, 2 = Profile & Business, 3 = KYC Verification, 4 = Completed/Submitted */
  currentStep: 1 | 2 | 3 | 4;
  role: 'mkt_buyer' | 'mkt_vendor';
  pillText?: string;
  headline?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function AuthJourneyShell({
  currentStep,
  role,
  pillText,
  headline = 'Start your Journey',
  subtitle = 'Follow these simple steps to set up and verify your Civora account.',
  children,
}: AuthJourneyShellProps) {
  const isVendor = role === 'mkt_vendor';

  const steps = [
    {
      num: 1,
      shortTitle: 'Register',
      title: 'Register your account',
    },
    {
      num: 2,
      shortTitle: isVendor ? 'Depot Profile' : 'Profile',
      title: isVendor
        ? 'Set up your depot & business profile'
        : 'Set up your profile & organization',
    },
    {
      num: 3,
      shortTitle: 'KYC Verify',
      title: isVendor
        ? 'Verify your identity & CAC (Vendor KYC)'
        : 'Verify your identity through NIN / ID (KYC)',
    },
  ];

  return (
    <div className="min-h-screen w-full bg-white grid grid-cols-1 lg:grid-cols-2 overflow-x-hidden">
      {/* ================================================================= */}
      {/* LEFT / TOP PANEL: CIVORA NAVY & TEAL BRAND GRADIENT               */}
      {/* Compact banner on mobile/tablet so form is immediately visible;   */}
      {/* full 100vh 50% split on desktop (lg:+).                           */}
      {/* ================================================================= */}
      <div
        className="relative overflow-hidden px-5 py-6 sm:px-10 sm:py-8 lg:p-14 flex flex-col justify-between lg:min-h-screen text-white"
        style={{
          background:
            'radial-gradient(circle at 82% 22%, #4FAAA7 0%, #1F5B6B 34%, #18243D 68%, #001237 100%)',
        }}
      >
        {/* Subtle Civora Teal & Midnight atmospheric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#4FAAA7]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#001237]/85 blur-3xl"
        />

        {/* Top Bar: Civora Mark + Wordmark + Marketplace Return */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5 min-h-[44px]">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#D8F2F0] flex items-center justify-center p-1.5 shadow-xs shrink-0">
              <Image
                src="/images/brand_mark.png"
                alt="Civora"
                width={24}
                height={26}
                unoptimized
                className="h-5 w-auto object-contain"
              />
            </span>
            <span className="font-['Encode_Sans_Condensed',sans-serif] text-lg sm:text-xl font-extrabold tracking-[0.08em] uppercase text-white">
              CIVORA
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">Back to Marketplace</span>
            <span className="sm:hidden">Home</span>
          </Link>
        </div>

        {/* Middle Headline Stack */}
        <div className="relative z-10 space-y-2.5 sm:space-y-3.5 my-5 sm:my-7 lg:my-0 lg:mt-auto lg:mb-12 max-w-lg">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-semibold text-[#D8F2F0]">
            <span className="w-2 h-2 rounded-full bg-[#4FAAA7] shrink-0" />
            <span>{pillText || (isVendor ? 'Vendor Onboarding & KYC' : 'Buyer Onboarding & KYC')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-[48px] font-semibold tracking-[-0.03em] leading-[1.08] text-white font-['Encode_Sans_Condensed',sans-serif]">
            {headline}
          </h1>
          <p className="text-xs sm:text-sm lg:text-base text-white/80 leading-relaxed">{subtitle}</p>
        </div>

        {/* Compact 3-Step Strip for Mobile & Tablet (< lg) so form stays above the fold */}
        <ol
          aria-label="Onboarding steps"
          className="relative z-10 grid grid-cols-3 gap-2 lg:hidden"
        >
          {steps.map((s) => {
            const isActive = currentStep === s.num;
            const isDone = currentStep > s.num;
            return (
              <li
                key={s.num}
                className={`rounded-xl px-2.5 py-2.5 flex items-center gap-2 transition-all ${
                  isActive
                    ? 'bg-white text-[#001237] shadow-md'
                    : 'bg-white/10 backdrop-blur-md border border-white/20 text-white'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-[#001237] text-[#D8F2F0]'
                      : isDone
                        ? 'bg-[#4FAAA7] text-[#001237]'
                        : 'border border-white/40 text-white/90'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" /> : s.num}
                </span>
                <span
                  className={`text-[11px] font-semibold leading-tight truncate ${
                    isActive ? 'text-[#001237]' : 'text-white/90'
                  }`}
                >
                  {s.shortTitle}
                </span>
              </li>
            );
          })}
        </ol>

        {/* Full 3-Step Glassmorphic Cards for Desktop (lg:+) */}
        <ol
          aria-label="Onboarding steps"
          className="relative z-10 hidden lg:grid grid-cols-3 gap-3.5"
        >
          {steps.map((s) => {
            const isActive = currentStep === s.num;
            const isDone = currentStep > s.num;
            return (
              <li
                key={s.num}
                className={`rounded-2xl p-5 flex flex-col justify-between min-h-[144px] transition-all ${
                  isActive
                    ? 'bg-white text-[#001237] shadow-xl'
                    : 'bg-white/10 backdrop-blur-md border border-white/20 text-white'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                    isActive
                      ? 'bg-[#001237] text-[#D8F2F0]'
                      : isDone
                        ? 'bg-[#4FAAA7] text-[#001237]'
                        : 'border border-white/40 text-white/90'
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" /> : s.num}
                </span>
                <p
                  className={`text-[13px] font-semibold leading-snug mt-3 ${
                    isActive ? 'text-[#001237]' : 'text-white/85'
                  }`}
                >
                  {s.title}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      {/* ================================================================= */}
      {/* RIGHT / BOTTOM PANEL: CLEAN WHITE FORM CANVAS                     */}
      {/* ================================================================= */}
      <div className="bg-white px-5 sm:px-10 lg:px-14 xl:px-16 py-8 sm:py-10 lg:py-12 flex flex-col justify-center min-h-full">
        {children}
      </div>
    </div>
  );
}
