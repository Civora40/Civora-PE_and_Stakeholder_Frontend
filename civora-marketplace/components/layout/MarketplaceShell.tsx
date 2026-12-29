'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Store,
  ShieldCheck,
  Menu,
  X,
  Plus,
  LogOut,
  ChevronDown,
  LogIn,
  UserPlus,
  LayoutDashboard,
} from 'lucide-react';
import { MarketplaceBrand } from '@/components/brand/MarketplaceBrand';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { buildLoginRedirectHref } from '@/lib/auth/redirects';
import { getPortalHref } from '@/lib/auth/subdomains';

const PUBLIC_NAV = [
  { label: 'Home', href: '/' },
  { label: 'Browse materials', href: '/shop' },
  { label: 'Equipment & services', href: '/equipment-services' },
  { label: 'Vendors', href: '/vendors' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Contact', href: '/contact' },
];

function isWorkspaceRoute(pathname: string): boolean {
  return (
    pathname === '/buyer' ||
    pathname.startsWith('/buyer/') ||
    pathname === '/vendor' ||
    pathname.startsWith('/vendor/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/')
  );
}

function isAuthRoute(pathname: string): boolean {
  return (
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/admin/login' ||
    pathname === '/kyc' ||
    pathname.startsWith('/kyc/')
  );
}

function getUserInitials(name: string): string {
  const words = name
    .replace(/^(engr|dr|mr|mrs|ms|arc)\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CV';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

const FRAMED_HERO_ROUTES = new Set([
  '/',
  '/shop',
  '/equipment-services',
  '/vendors',
  '/how-it-works',
  '/contact',
  '/brands',
]);

export function MarketplaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isHydrated,
    isAuthenticated,
    isAdminAuthenticated,
    currentRole,
    currentUser,
    kycDraft,
    signOut,
    protectedHref,
  } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authMenuOpen, setAuthMenuOpen] = useState(false);
  const authMenuRef = useRef<HTMLDivElement>(null);

  const inWorkspace = isWorkspaceRoute(pathname);
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const inAuth = isAuthRoute(pathname);
  const isLandingHome = FRAMED_HERO_ROUTES.has(pathname);

  const isPendingKyc =
    kycDraft.status === 'submitted_pending_review' || kycDraft.status === 'rejected';

  // Enforce strict separate authentication for Admin (/admin -> /admin/login)
  // and Buyer/Vendor (/buyer/*, /vendor/* -> /login, with KYC pending gate).
  useEffect(() => {
    if (!isHydrated || inAuth) return;
    if (isAdminRoute) {
      if (!isAdminAuthenticated) {
        router.replace('/admin/login');
      }
      return;
    }
    if (inWorkspace && !isAuthenticated) {
      const targetRole = pathname.startsWith('/vendor') ? 'vendor' : 'buyer';
      router.replace(buildLoginRedirectHref(pathname, targetRole));
      return;
    }
    if (inWorkspace && isAuthenticated && isPendingKyc) {
      router.replace('/kyc/pending');
    }
  }, [
    isHydrated,
    inAuth,
    inWorkspace,
    isAdminRoute,
    isAdminAuthenticated,
    isAuthenticated,
    isPendingKyc,
    pathname,
    router,
  ]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!authMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuthMenuOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (authMenuRef.current && !authMenuRef.current.contains(e.target as Node)) {
        setAuthMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [authMenuOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (inAuth) {
    return <>{children}</>;
  }

  if (isAdminRoute) {
    if (!isHydrated) {
      return (
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6 text-center">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#001237]">Loading workspace</p>
            <p className="text-xs text-slate-500">Verifying administrator session...</p>
          </div>
        </div>
      );
    }
    if (!isAdminAuthenticated) {
      return (
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6 text-center">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#001237]">Administrator authentication required</p>
            <p className="text-xs text-slate-500">Redirecting to Admin Sign In...</p>
          </div>
        </div>
      );
    }
    return <DashboardShell roleScope="mkt_admin">{children}</DashboardShell>;
  }

  if (inWorkspace) {
    if (!isHydrated) {
      return (
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6 text-center">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#001237]">Loading workspace</p>
            <p className="text-xs text-slate-500">Verifying Civora Marketplace session...</p>
          </div>
        </div>
      );
    }
    if (!isAuthenticated) {
      return (
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6 text-center">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#001237]">Authentication required</p>
            <p className="text-xs text-slate-500">Redirecting to Civora Sign In...</p>
          </div>
        </div>
      );
    }
    if (isPendingKyc) {
      return (
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6 text-center">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#001237]">Account pending KYC approval</p>
            <p className="text-xs text-slate-500">Redirecting to your verification status...</p>
          </div>
        </div>
      );
    }

    const expectedRole = pathname.startsWith('/vendor') ? 'mkt_vendor' : 'mkt_buyer';
    if (currentRole !== expectedRole) {
      return (
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 mx-auto flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <p className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-bold">
                403 • Access Restricted
              </p>
              <h1 className="text-lg font-bold text-[#001237]">
                {expectedRole === 'mkt_vendor'
                  ? 'Vendor workspace access required'
                  : 'Buyer workspace access required'}
              </h1>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your current signed-in account does not hold the required marketplace role for this route.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Link
                href={currentRole === 'mkt_vendor' ? '/vendor' : '/buyer'}
                className="px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
              >
                Go to my workspace
              </Link>
              <Link
                href={`/login?role=${expectedRole === 'mkt_vendor' ? 'vendor' : 'buyer'}`}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#001237] hover:bg-slate-50"
              >
                Sign in with another account
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return <DashboardShell roleScope={expectedRole}>{children}</DashboardShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#001237]">
      {/* Accessible Skip-to-Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#001237] focus:text-white focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      {/* ================================================================= */}
      {/* PUBLIC FLOATING DARK GLASS NAVBAR (Ferrovant Style + Civora Navy) */}
      {/* ================================================================= */}
      <header
        className={`${
          isLandingHome
            ? 'fixed top-3 sm:top-6 inset-x-0 z-50 px-3 sm:px-8 pointer-events-none'
            : 'sticky top-3 sm:top-4 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none'
        }`}
      >
          <div className="pointer-events-auto max-w-[1200px] mx-auto rounded-2xl bg-[#001237]/88 backdrop-blur-md border border-white/15 shadow-lg px-4 sm:px-5 h-16 flex items-center justify-between gap-6">
            {/* Left: Civora Mark + Wordmark (clean, no subtitle) */}
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4FAAA7] rounded-lg"
            >
              <span className="w-8 h-8 rounded-lg bg-[#D8F2F0] flex items-center justify-center shrink-0 p-1">
                <Image
                  src="/images/brand_mark.png"
                  alt="Civora"
                  width={22}
                  height={24}
                  unoptimized
                  className="h-5 w-auto object-contain"
                />
              </span>
              <span className="font-['Encode_Sans_Condensed',sans-serif] text-lg font-extrabold tracking-[0.08em] text-white uppercase leading-none">
                CIVORA
              </span>
            </Link>

            {/* Right Group (Exact Ferrovant Positioning: Nav Links + Visible Auth & RFQ Dropdown) */}
            <div className="hidden lg:flex items-center gap-5 shrink-0">
              <nav
                className="flex items-center gap-5"
                aria-label="Primary marketplace navigation"
              >
                {PUBLIC_NAV.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={`text-[13px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'text-[#4FAAA7] font-semibold'
                          : 'text-white/85 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="h-5 w-px bg-white/15" aria-hidden="true" />

              {/* High-Visibility Auth & Create RFQ Dropdown */}
              <div className="relative" ref={authMenuRef}>
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => setAuthMenuOpen((v) => !v)}
                    aria-expanded={authMenuOpen}
                    aria-haspopup="menu"
                    aria-controls="public-auth-rfq-menu"
                    className="inline-flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl bg-white text-[#001237] text-[13px] font-bold hover:bg-[#D8F2F0] transition-colors shrink-0 shadow-xs"
                  >
                    <span className="relative w-8 h-8 rounded-lg bg-[#001237] text-[#D8F2F0] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                      {getUserInitials(currentUser.name)}
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                          isPendingKyc ? 'bg-amber-400' : 'bg-emerald-500'
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="max-w-[140px] truncate">{currentUser.name}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#001237]/70 transition-transform duration-200 shrink-0 ${
                        authMenuOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthMenuOpen((v) => !v)}
                    aria-expanded={authMenuOpen}
                    aria-haspopup="menu"
                    aria-controls="public-auth-rfq-menu"
                    className="inline-flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-xl bg-white text-[#001237] text-[13px] font-bold hover:bg-[#D8F2F0] transition-colors shrink-0 shadow-xs"
                  >
                    <span>Sign in / RFQ</span>
                    <span className="w-8 h-8 rounded-lg bg-[#001237] text-[#D8F2F0] flex items-center justify-center transition-transform">
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          authMenuOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                )}

                {authMenuOpen && (
                  <div
                    id="public-auth-rfq-menu"
                    role="menu"
                    aria-label="Account and procurement actions"
                    className="absolute right-0 mt-3 w-72 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-[#001237] z-50"
                  >
                    {isAuthenticated ? (
                      <>
                        <div className="px-4 py-3 bg-[#F6F8FB] border-b border-slate-100 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#001237] truncate">
                              {currentUser.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {currentUser.vendorCode
                                ? `${currentUser.vendorCode} • Vendor`
                                : currentUser.organizationName}
                            </p>
                          </div>
                          {isPendingKyc && (
                            <Link
                              href="/kyc/pending"
                              onClick={() => setAuthMenuOpen(false)}
                              className="shrink-0 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold hover:bg-amber-200"
                            >
                              KYC Pending
                            </Link>
                          )}
                        </div>

                        <div className="p-2 space-y-1">
                          <Link
                            role="menuitem"
                            href={currentRole === 'mkt_vendor' ? '/vendor' : '/buyer'}
                            onClick={() => setAuthMenuOpen(false)}
                            className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F8FB] transition-colors"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#D8F2F0] text-[#001237] flex items-center justify-center shrink-0 mt-0.5">
                              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-[13px] font-bold text-[#001237]">
                                {currentRole === 'mkt_vendor' ? 'Vendor Portal' : 'Buyer Dashboard'}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {currentRole === 'mkt_vendor'
                                  ? 'Manage inventory and RFQ quotes'
                                  : 'View RFQs, orders & site addresses'}
                              </p>
                            </div>
                          </Link>

                          <Link
                            role="menuitem"
                            href={protectedHref('/buyer/rfqs/new', 'buyer')}
                            onClick={() => setAuthMenuOpen(false)}
                            className="flex items-start gap-3 px-3 py-2.5 rounded-xl bg-[#001237] text-white hover:bg-[#18243D] transition-colors"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#4FAAA7] text-[#001237] flex items-center justify-center shrink-0 mt-0.5">
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-[13px] font-bold">Create RFQ</p>
                              <p className="text-[11px] text-white/75">
                                Request supplier quotes for your site
                              </p>
                            </div>
                          </Link>
                        </div>

                        <div className="p-2 border-t border-slate-100">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setAuthMenuOpen(false);
                              signOut();
                              router.push('/');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#001237] transition-colors"
                          >
                            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Sign out</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-2 space-y-1">
                          <Link
                            role="menuitem"
                            href={getPortalHref('buyer', '/login')}
                            onClick={() => setAuthMenuOpen(false)}
                            className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F8FB] transition-colors"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#D8F2F0] text-[#001237] flex items-center justify-center shrink-0 mt-0.5">
                              <LogIn className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-[13px] font-bold text-[#001237]">Buyer Portal Sign In</p>
                              <p className="text-[11px] text-slate-500">
                                Manage RFQs, quotes &amp; site deliveries
                              </p>
                            </div>
                          </Link>

                          <Link
                            role="menuitem"
                            href={getPortalHref('vendor', '/login')}
                            onClick={() => setAuthMenuOpen(false)}
                            className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F8FB] transition-colors"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#EEF2F7] text-[#001237] flex items-center justify-center shrink-0 mt-0.5">
                              <Store className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-[13px] font-bold text-[#001237]">Vendor Portal Sign In</p>
                              <p className="text-[11px] text-slate-500">
                                Supplier inventory, RFQs &amp; dispatch
                              </p>
                            </div>
                          </Link>

                          <Link
                            role="menuitem"
                            href={getPortalHref('buyer', '/register')}
                            onClick={() => setAuthMenuOpen(false)}
                            className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F8FB] transition-colors"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#EEF2F7] text-[#001237] flex items-center justify-center shrink-0 mt-0.5">
                              <UserPlus className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-[13px] font-bold text-[#001237]">Create Buyer Account</p>
                              <p className="text-[11px] text-slate-500">
                                Register as a Buyer &amp; complete KYC
                              </p>
                            </div>
                          </Link>

                          <Link
                            role="menuitem"
                            href={getPortalHref('vendor', '/register')}
                            onClick={() => setAuthMenuOpen(false)}
                            className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F8FB] transition-colors"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#EEF2F7] text-[#001237] flex items-center justify-center shrink-0 mt-0.5">
                              <Store className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-[13px] font-bold text-[#001237]">Become a Vendor</p>
                              <p className="text-[11px] text-slate-500">
                                Supplier onboarding &amp; KYC verification
                              </p>
                            </div>
                          </Link>
                        </div>

                        <div className="p-2 border-t border-slate-100 bg-[#F6F8FB]/70">
                          <Link
                            role="menuitem"
                            href={protectedHref('/buyer/rfqs/new', 'buyer')}
                            onClick={() => setAuthMenuOpen(false)}
                            className="flex items-start gap-3 px-3 py-2.5 rounded-xl bg-[#001237] text-white hover:bg-[#18243D] transition-colors"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#4FAAA7] text-[#001237] flex items-center justify-center shrink-0 mt-0.5">
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-[13px] font-bold">Create RFQ</p>
                              <p className="text-[11px] text-white/75">
                                Request supplier quotes for your site
                              </p>
                            </div>
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Mobile & Tablet (< lg): Clean bar with only logo (left) and menu toggle (right) */}
            <div className="flex lg:hidden items-center">
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="p-2 rounded-lg text-white hover:bg-white/10 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-public-drawer"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Drawer */}
          {mobileOpen && (
            <div
              className="pointer-events-auto lg:hidden fixed inset-0 top-[80px] sm:top-[96px] z-50 bg-slate-950/55 px-3 sm:px-6 overflow-y-auto pb-6"
              onClick={(e) => {
                if (e.target === e.currentTarget) setMobileOpen(false);
              }}
            >
              <nav
                id="mobile-public-drawer"
                aria-label="Mobile public navigation"
                className="max-w-[1200px] mx-auto rounded-2xl bg-[#001237] border border-white/15 p-4 space-y-1.5 shadow-2xl"
              >
                {PUBLIC_NAV.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block px-3.5 py-3 rounded-xl text-sm font-medium text-white/90 hover:bg-white/10"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="pt-3 mt-2 border-t border-white/10 space-y-2.5">
                  {isAuthenticated ? (
                    <>
                      <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/8 border border-white/10">
                        <span className="w-9 h-9 rounded-lg bg-[#4FAAA7] text-[#001237] text-xs font-extrabold flex items-center justify-center shrink-0">
                          {getUserInitials(currentUser.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-white truncate">
                            {currentUser.name}
                          </p>
                          <p className="text-[11px] text-white/65 truncate">
                            {currentUser.vendorCode
                              ? `${currentUser.vendorCode} • Vendor`
                              : currentUser.organizationName}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          href={currentRole === 'mkt_vendor' ? '/vendor' : '/buyer'}
                          onClick={() => setMobileOpen(false)}
                          className="text-center px-3 py-2.5 rounded-xl text-sm font-semibold border border-[#4FAAA7]/50 bg-[#4FAAA7]/15 text-[#D8F2F0] min-h-[44px] flex items-center justify-center"
                        >
                          {currentRole === 'mkt_vendor' ? 'Vendor Portal' : 'Dashboard'}
                        </Link>
                        <Link
                          href={protectedHref('/buyer/rfqs/new', 'buyer')}
                          onClick={() => setMobileOpen(false)}
                          className="text-center px-3 py-2.5 rounded-xl text-sm font-bold bg-[#4FAAA7] text-[#001237] min-h-[44px] flex items-center justify-center"
                        >
                          Create RFQ
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          signOut();
                          router.push('/');
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-white/80 hover:bg-white/10 min-h-[44px]"
                      >
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        <span>Sign out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          href={getPortalHref('buyer', '/login')}
                          onClick={() => setMobileOpen(false)}
                          className="text-center px-3 py-2.5 rounded-xl text-sm font-semibold border border-[#4FAAA7]/60 bg-[#4FAAA7]/15 text-[#D8F2F0] min-h-[44px] flex items-center justify-center"
                        >
                          Buyer Sign In
                        </Link>
                        <Link
                          href={getPortalHref('vendor', '/login')}
                          onClick={() => setMobileOpen(false)}
                          className="text-center px-3 py-2.5 rounded-xl text-sm font-semibold border border-white/20 text-white min-h-[44px] flex items-center justify-center"
                        >
                          Vendor Sign In
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          href={getPortalHref('vendor', '/register')}
                          onClick={() => setMobileOpen(false)}
                          className="text-center px-3 py-2.5 rounded-xl text-sm font-semibold bg-white/10 text-white min-h-[44px] flex items-center justify-center"
                        >
                          Become a Vendor
                        </Link>
                        <Link
                          href={protectedHref('/buyer/rfqs/new', 'buyer')}
                          onClick={() => setMobileOpen(false)}
                          className="text-center px-3 py-2.5 rounded-xl text-sm font-bold bg-[#4FAAA7] text-[#001237] min-h-[44px] flex items-center justify-center"
                        >
                          Create RFQ
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              </nav>
            </div>
          )}
      </header>

      {/* Main Content — Landing home renders full-bleed framed sections; inner pages use 1240px container */}
      {isLandingHome ? (
        <main id="main-content" className="flex-1 w-full">
          {children}
        </main>
      ) : (
        <main id="main-content" className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      )}

      {/* ================================================================= */}
      {/* FERROVANT-STYLE LIGHT FOOTER + OVERSIZED CIVORA WORDMARK BAND     */}
      {/* ================================================================= */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Col 1 (~40%): Brand + Tagline + CTA */}
            <div className="md:col-span-5 space-y-4">
              <MarketplaceBrand href="/" />
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#001237] leading-tight max-w-sm">
                Smarter Sourcing. Stronger Construction Projects.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
                A construction procurement marketplace connecting buyers with suppliers of materials, equipment and services.
              </p>
              <div className="pt-1">
                <Link
                  href={protectedHref('/buyer/rfqs/new', 'buyer')}
                  className="inline-flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-sm font-semibold hover:bg-[#18243D] transition-colors group"
                >
                  <span>Create RFQ</span>
                  <span className="w-8 h-8 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>

            {/* Col 2: Quick Links / Marketplace */}
            <div className="md:col-span-2 space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                Marketplace
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li><Link href="/shop" className="hover:text-[#001237]">Browse materials</Link></li>
                <li><Link href="/equipment-services" className="hover:text-[#001237]">Equipment &amp; services</Link></li>
                <li><Link href="/brands" className="hover:text-[#001237]">Brands</Link></li>
                <li><Link href="/vendors" className="hover:text-[#001237]">Vendors</Link></li>
              </ul>
            </div>

            {/* Col 3: Buyers */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                Buyers
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li><Link href="/how-it-works" className="hover:text-[#001237]">How it works</Link></li>
                <li><Link href={getPortalHref('buyer', '/login')} className="hover:text-[#001237]">Buyer portal</Link></li>
                <li><Link href={protectedHref('/buyer/rfqs', 'buyer')} className="hover:text-[#001237]">My requests</Link></li>
                <li><Link href={protectedHref('/buyer/orders', 'buyer')} className="hover:text-[#001237]">Track procurement</Link></li>
                <li><Link href="/#faq" className="hover:text-[#001237]">FAQs</Link></li>
              </ul>
            </div>

            {/* Col 4: Vendors & Support */}
            <div className="md:col-span-2 space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                Vendors &amp; Support
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li><Link href={getPortalHref('vendor', '/register')} className="hover:text-[#001237]">Become a vendor</Link></li>
                <li>
                  <Link
                    href={getPortalHref('vendor', '/login')}
                    className="hover:text-[#001237]"
                  >
                    Vendor portal
                  </Link>
                </li>
                <li><Link href={getPortalHref('admin', '/login')} className="hover:text-[#001237]">Admin console</Link></li>
                <li><Link href="/contact" className="hover:text-[#001237]">Contact us</Link></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Middle Utility Hairline Bar */}
        <div className="border-t border-slate-200/80">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p suppressHydrationWarning>© {new Date().getFullYear()} Civora. All rights reserved.</p>
          </div>
        </div>

        {/* Bottom Oversized Wordmark Band (Exact Ferrovant Signature Footer) */}
        <div className="bg-[#EEF2F7] border-t border-slate-200/70 overflow-hidden pt-4 pb-6 px-3 text-center select-none max-w-full">
          <p
            aria-hidden="true"
            className="font-['Encode_Sans_Condensed',sans-serif] font-extrabold uppercase tracking-[0.06em] text-[#DCE3EE] leading-[0.85] text-[clamp(3.6rem,17vw,13.5rem)]"
          >
            CIVORA
          </p>
        </div>
      </footer>
    </div>
  );
}
