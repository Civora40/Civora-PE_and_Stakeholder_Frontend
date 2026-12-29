'use client';

import React from 'react';
import Image from 'next/image';

interface AuthLoaderProps {
  title?: string;
  subtitle?: string;
}

/**
 * Full-screen branded loader for Suspense fallbacks on auth routes.
 */
export function AuthLoadingScreen({
  title = 'Loading Civora Portal',
  subtitle = 'Preparing secure authentication workspace...',
}: AuthLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen w-full bg-[#001237] text-white flex items-center justify-center p-6"
    >
      <div className="flex flex-col items-center text-center gap-5 max-w-xs">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-white/15 border-t-[#4FAAA7] animate-spin"
          />
          <span
            aria-hidden="true"
            className="absolute inset-1.5 rounded-full border border-[#4FAAA7]/30 animate-pulse"
          />
          <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center p-2">
            <Image
              src="/images/brand_mark.png"
              alt="Civora"
              width={24}
              height={26}
              unoptimized
              className="h-5 w-auto object-contain brightness-0 invert"
            />
          </span>
        </div>

        <div className="space-y-1">
          <p className="text-sm font-bold tracking-wide text-white">{title}</p>
          <p className="text-xs text-[#D8F2F0]/75">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Glassmorphic overlay shown during auth submission and dashboard redirect.
 */
export function AuthSubmitOverlay({
  open,
  title = 'Signing you in...',
  subtitle = 'Establishing your Civora Marketplace session.',
}: AuthLoaderProps & { open: boolean }) {
  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-[9999] bg-[#001237]/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl px-8 py-7 max-w-sm w-full flex flex-col items-center text-center gap-4">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[3px] border-slate-100 border-t-[#4FAAA7] border-r-[#001237] animate-spin"
          />
          <span className="w-10 h-10 rounded-xl bg-[#001237] flex items-center justify-center p-2 shadow-sm">
            <Image
              src="/images/brand_mark.png"
              alt="Civora"
              width={22}
              height={24}
              unoptimized
              className="h-5 w-auto object-contain brightness-0 invert"
            />
          </span>
        </div>

        <div className="space-y-1">
          <p className="text-sm font-bold text-[#001237]">{title}</p>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#001237] via-[#4FAAA7] to-[#001237] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
