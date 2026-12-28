'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  FileText,
  Truck,
  Store,
  ShieldCheck,
  Menu,
  X,
  Info,
  Package,
  BarChart3,
  MapPin,
  Plus,
  LogOut,
} from 'lucide-react';
import { MarketplaceBrand } from '@/components/brand/MarketplaceBrand';
import { DeliveryAddressPicker } from '@/components/ui/DeliveryAddressPicker';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { buildLoginRedirectHref } from '@/lib/auth/redirects';
import { MarketplaceRole } from '@/types';

const PUBLIC_NAV = [
  { label: 'Home', href: '/' },
  { label: 'Browse materials', href: '/shop' },
  { label: 'Equipment & services', href: '/equipment-services' },
  { label: 'Vendors', href: '/vendors' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Contact', href: '/contact' },
];

const BUYER_WORKSPACE_NAV = [
  { label: 'Browse materials', href: '/shop', icon: Search },
  { label: 'Compare', href: '/buyer/vendors', icon: BarChart3 },
  { label: 'My requests', href: '/buyer/rfqs', icon: FileText },
  { label: 'Track orders', href: '/buyer/orders', icon: Truck },
  { label: 'Addresses', href: '/buyer/addresses', icon: MapPin },
];

const VENDOR_NAV = [
  { label: 'Workbench', href: '/vendor', icon: Store },
  { label: 'Inventory', href: '/vendor/inventory', icon: Package },
  { label: 'RFQ Inbox', href: '/vendor/rfqs', icon: FileText },
  { label: 'Performance', href: '/vendor/performance', icon: BarChart3 },
];

const ADMIN_NAV = [
  { label: 'Moderation Queue', href: '/admin', icon: ShieldCheck },
  { label: 'Public Site', href: '/', icon: Search },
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
    isAuthenticated,
    isAdminAuthenticated,
    currentRole,
    currentUser,
    kycDraft,
    switchRole,
    signOut,
    protectedHref,
  } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const inWorkspace = isWorkspaceRoute(pathname);
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const inAuth = isAuthRoute(pathname);
  const isLandingHome = FRAMED_HERO_ROUTES.has(pathname);

  const isPendingKyc =
    kycDraft.status === 'submitted_pending_review' || kycDraft.status === 'rejected';

  // Enforce strict separate authentication for Admin (/admin -> /admin/login)
  // and Buyer/Vendor (/buyer/*, /vendor/* -> /login, with KYC pending gate).
  useEffect(() => {
    if (inAuth) return;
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

  const workspaceNavItems =
    currentRole === 'mkt_vendor'
      ? VENDOR_NAV
      : currentRole === 'mkt_admin'
        ? ADMIN_NAV
        : BUYER_WORKSPACE_NAV;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleRoleChange = (role: MarketplaceRole) => {
    switchRole(role);
    setMobileOpen(false);
  };

  if (inAuth) {
    return <>{children}</>;
  }

  if (isAdminRoute && !isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6 text-center">
        <div className="space-y-2">
          <p className="text-sm font-bold text-[#001237]">Administrator authentication required</p>
          <p className="text-xs text-slate-500">Redirecting to Admin Sign In...</p>
        </div>
      </div>
    );
  }

  if (inWorkspace && !isAdminRoute && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6 text-center">
        <div className="space-y-2">
          <p className="text-sm font-bold text-[#001237]">Authentication required</p>
          <p className="text-xs text-slate-500">Redirecting to Civora Sign In...</p>
        </div>
      </div>
    );
  }

  if (inWorkspace && !isAdminRoute && isAuthenticated && isPendingKyc) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6 text-center">
        <div className="space-y-2">
          <p className="text-sm font-bold text-[#001237]">Account pending KYC approval</p>
          <p className="text-xs text-slate-500">Redirecting to your verification status...</p>
        </div>
      </div>
    );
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

      {/* Workspace-only preview banner (not shown on public pages) */}
      {inWorkspace && (
        <div
          role="status"
          className="bg-[#001237] text-white text-xs px-4 py-2 border-b border-white/10"
        >
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[#4FAAA7] shrink-0" aria-hidden="true" />
              <span>
                <strong>Preview data:</strong> Review fixtures &amp; illustrative estimates. Real submissions and notifications are disabled.
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-300 hidden sm:inline">Workspace role:</span>
              <div className="inline-flex rounded-md bg-white/10 p-0.5" role="group" aria-label="Switch preview persona">
                {(
                  [
                    { id: 'mkt_buyer', label: 'Buyer', href: '/buyer/rfqs' },
                    { id: 'mkt_vendor', label: 'Vendor', href: '/vendor' },
                    { id: 'mkt_admin', label: 'Admin', href: '/admin' },
                  ] as const
                ).map((r) => (
                  <Link
                    key={r.id}
                    href={r.href}
                    onClick={() => handleRoleChange(r.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                      currentRole === r.id
                        ? 'bg-[#4FAAA7] text-[#001237]'
                        : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    {r.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PUBLIC FLOATING DARK GLASS NAVBAR (Ferrovant Style + Civora Navy) */}
      {/* ================================================================= */}
      {!inWorkspace ? (
        <header
          className={`${
            isLandingHome
              ? 'fixed top-6 inset-x-0 z-50 px-5 sm:px-8 pointer-events-none'
              : 'sticky top-4 z-50 px-4 sm:px-6 pt-4 pointer-events-none'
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

            {/* Right Group (Exact Ferrovant Positioning: Nav Links right-aligned beside CTA) */}
            <div className="hidden lg:flex items-center gap-6 shrink-0">
              <nav
                className="flex items-center gap-6"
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
                {isAuthenticated ? (
                  <>
                    <Link
                      href={currentRole === 'mkt_vendor' ? '/vendor' : '/buyer/rfqs'}
                      className="text-[13px] font-semibold text-[#D8F2F0] hover:text-white transition-colors whitespace-nowrap"
                    >
                      {currentRole === 'mkt_vendor' ? 'Vendor Portal' : 'My requests'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        router.push('/');
                      }}
                      className="text-[13px] font-medium text-white/75 hover:text-white transition-colors whitespace-nowrap"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="text-[13px] font-medium text-white/85 hover:text-white transition-colors whitespace-nowrap"
                  >
                    Sign in
                  </Link>
                )}
              </nav>

              <Link
                href={protectedHref('/buyer/rfqs/new', 'buyer')}
                className="inline-flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-xl bg-white text-[#001237] text-[13px] font-bold hover:bg-[#D8F2F0] transition-colors group shrink-0"
              >
                <span>Create RFQ</span>
                <span className="w-8 h-8 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            </div>

            {/* Mobile & Tablet (< lg) Compact CTA + Hamburger */}
            <div className="flex lg:hidden items-center gap-2">
              <Link
                href={protectedHref('/buyer/rfqs/new', 'buyer')}
                className="inline-flex items-center gap-2 pl-3 sm:pl-3.5 pr-1.5 py-1.5 rounded-xl bg-white text-[#001237] text-xs font-bold min-h-[40px]"
              >
                <span className="sm:hidden">RFQ</span>
                <span className="hidden sm:inline">Create RFQ</span>
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#001237] text-white flex items-center justify-center">
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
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
              className="pointer-events-auto lg:hidden fixed inset-0 top-[88px] z-50 bg-slate-950/55 px-3 sm:px-6 overflow-y-auto pb-6"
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
                <div className="pt-3 mt-2 border-t border-white/10 grid grid-cols-2 gap-2.5">
                  <Link
                    href={isAuthenticated ? (currentRole === 'mkt_vendor' ? '/vendor' : '/buyer/rfqs') : '/login'}
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-3 py-2.5 rounded-xl text-sm font-semibold border border-white/20 text-white min-h-[44px] flex items-center justify-center"
                  >
                    {isAuthenticated ? 'Dashboard' : 'Sign in'}
                  </Link>
                  <Link
                    href={protectedHref('/buyer/rfqs/new', 'buyer')}
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-3 py-2.5 rounded-xl text-sm font-bold bg-[#4FAAA7] text-[#001237] min-h-[44px] flex items-center justify-center"
                  >
                    Create RFQ
                  </Link>
                </div>
              </nav>
            </div>
          )}
        </header>
      ) : (
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0">
              <MarketplaceBrand href="/" />
              {currentRole === 'mkt_buyer' && (
                <div className="hidden xl:flex items-center pl-4 border-l border-slate-200">
                  <DeliveryAddressPicker compact />
                </div>
              )}
            </div>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Workspace navigation">
              {workspaceNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#001237] text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#001237]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              {currentRole === 'mkt_buyer' && (
                <Link
                  href="/buyer/rfqs/new"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#4FAAA7] text-[#001237] hover:bg-[#3f9794] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Create RFQ</span>
                </Link>
              )}
              <div className="hidden md:flex flex-col text-right leading-tight pl-2 border-l border-slate-200">
                <span className="text-xs font-semibold text-[#001237] truncate max-w-[150px]">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-slate-500 truncate max-w-[150px]">
                  {currentUser.vendorCode ? `${currentUser.vendorCode} • Vendor` : currentUser.organizationName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  signOut();
                  router.push('/');
                }}
                aria-label="Sign out"
                title="Sign out"
                className="p-2 rounded-lg text-slate-500 hover:text-[#001237] hover:bg-slate-100"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="lg:hidden p-2 rounded-lg text-[#001237] hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {currentRole === 'mkt_buyer' && (
            <div className="xl:hidden border-t border-slate-100 bg-slate-50/80 px-4 py-2">
              <div className="max-w-[1240px] mx-auto flex items-center justify-between gap-2">
                <DeliveryAddressPicker compact />
                <Link
                  href="/buyer/addresses"
                  className="text-[11px] font-semibold text-[#3B68DE] hover:underline shrink-0"
                >
                  Change site
                </Link>
              </div>
            </div>
          )}

          {mobileOpen && (
            <nav
              aria-label="Mobile workspace navigation"
              className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-md"
            >
              {workspaceNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold ${
                      active ? 'bg-[#001237] text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}
        </header>
      )}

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
                <li><Link href="/register?role=vendor" className="hover:text-[#001237]">Become a vendor</Link></li>
                <li>
                  <Link
                    href="/login?role=vendor"
                    className="hover:text-[#001237]"
                  >
                    Vendor sign in
                  </Link>
                </li>
                <li><Link href="/contact" className="hover:text-[#001237]">Contact us</Link></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Middle Utility Hairline Bar */}
        <div className="border-t border-slate-200/80">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Civora. All rights reserved.</p>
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
