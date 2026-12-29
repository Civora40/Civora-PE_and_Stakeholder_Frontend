'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Receipt,
  Package,
  Truck,
  MapPin,
  Star,
  Bell,
  Settings,
  Store,
  BarChart3,
  ShieldCheck,
  Users,
  Layers,
  ClipboardList,
  ScrollText,
  Sliders,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
  Info,
  Scale,
  Search,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { DeliveryAddressPicker } from '@/components/ui/DeliveryAddressPicker';
import { MarketplaceRole } from '@/types';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: number;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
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

export function DashboardShell({
  roleScope,
  children,
}: {
  roleScope: MarketplaceRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currentUser,
    adminEmail,
    signOut,
    signOutAdmin,
    notifications,
    kycApplications,
    moderationQueue,
  } = useMarketplace();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileDrawerOpen]);

  const unreadCount = notifications.filter((n) => n.role === roleScope && !n.read).length;
  const pendingKycCount = kycApplications.filter((a) => a.status === 'submitted_pending_review').length;
  const pendingModCount = moderationQueue.filter((m) => m.status === 'pending').length;

  const navGroups: NavGroup[] =
    roleScope === 'mkt_vendor'
      ? [
          {
            heading: 'MAIN MENU',
            items: [
              { label: 'Overview', href: '/vendor', icon: LayoutDashboard, exact: true },
              { label: 'Incoming RFQs', href: '/vendor/rfqs', icon: FileText },
              { label: 'Quotations', href: '/vendor/quotes', icon: Receipt },
              { label: 'Orders & Fulfilment', href: '/vendor/orders', icon: Truck },
              { label: 'Inventory', href: '/vendor/inventory', icon: Package },
            ],
          },
          {
            heading: 'BUSINESS',
            items: [
              { label: 'Products & Services', href: '/vendor/products', icon: Layers },
              { label: 'Storefront', href: '/vendor/storefront', icon: Store },
              { label: 'Locations & Delivery', href: '/vendor/locations', icon: MapPin },
              { label: 'Performance', href: '/vendor/performance', icon: BarChart3 },
            ],
          },
          {
            heading: 'OTHERS',
            items: [
              { label: 'Notifications', href: '/vendor/notifications', icon: Bell, badge: unreadCount || undefined },
              { label: 'Settings', href: '/vendor/settings', icon: Settings },
            ],
          },
        ]
      : roleScope === 'mkt_admin'
        ? [
            {
              heading: 'MAIN MENU',
              items: [
                { label: 'Operations', href: '/admin', icon: LayoutDashboard, exact: true },
                { label: 'Buyers', href: '/admin/buyers', icon: Users },
                { label: 'Vendors', href: '/admin/vendors', icon: Store, badge: pendingKycCount || undefined },
                { label: 'Registry & Brands', href: '/admin/catalogue', icon: Layers, badge: pendingModCount || undefined },
                { label: 'RFQs & Orders', href: '/admin/operations', icon: ClipboardList },
              ],
            },
            {
              heading: 'GOVERNANCE',
              items: [
                { label: 'Audit Logs', href: '/admin/audit', icon: ScrollText },
                { label: 'Marketplace Settings', href: '/admin/settings', icon: Sliders },
              ],
            },
          ]
        : [
            {
              heading: 'MAIN MENU',
              items: [
                { label: 'Overview', href: '/buyer', icon: LayoutDashboard, exact: true },
                { label: 'My RFQs', href: '/buyer/rfqs', icon: FileText },
                { label: 'Quotations', href: '/buyer/quotes', icon: Receipt },
                { label: 'Orders', href: '/buyer/orders', icon: Package },
                { label: 'Track Procurement', href: '/buyer/tracking', icon: Truck },
                { label: 'Compare Vendors', href: '/buyer/vendors', icon: Scale },
              ],
            },
            {
              heading: 'OTHERS',
              items: [
                { label: 'Delivery Addresses', href: '/buyer/addresses', icon: MapPin },
                { label: 'My Reviews', href: '/buyer/reviews', icon: Star },
                { label: 'Notifications', href: '/buyer/notifications', icon: Bell, badge: unreadCount || undefined },
                { label: 'Settings', href: '/buyer/settings', icon: Settings },
              ],
            },
          ];

  const isNavActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const roleLabel =
    roleScope === 'mkt_vendor'
      ? 'Vendor Workspace'
      : roleScope === 'mkt_admin'
        ? 'Marketplace Admin'
        : 'Buyer Workspace';

  const roleSubtitle =
    roleScope === 'mkt_vendor'
      ? 'Effortlessly manage stock, incoming RFQs, and order fulfilments'
      : roleScope === 'mkt_admin'
        ? 'Monitor vendor onboarding, catalogue quality, and procurement governance'
        : 'Effortlessly manage your RFQs, quotations, and site deliveries';

  const displayName =
    roleScope === 'mkt_admin' ? adminEmail || 'Marketplace Admin' : currentUser.name;
  const displaySub =
    roleScope === 'mkt_admin'
      ? 'Operations Console'
      : roleScope === 'mkt_vendor'
        ? currentUser.vendorCode || currentUser.organizationName
        : currentUser.organizationName;

  const notificationsHref =
    roleScope === 'mkt_vendor'
      ? '/vendor/notifications'
      : roleScope === 'mkt_admin'
        ? '/admin/audit'
        : '/buyer/notifications';

  const handleSignOut = () => {
    setMobileDrawerOpen(false);
    if (roleScope === 'mkt_admin') {
      signOutAdmin();
      router.push('/admin/login');
    } else {
      signOut();
      router.push('/');
    }
  };

  const renderSidebarNav = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white text-[#001237]">
      {/* Clean White Brand Header */}
      <div className="h-[72px] px-5 flex items-center justify-between gap-2 shrink-0">
        <Link
          href={roleScope === 'mkt_admin' ? '/admin' : roleScope === 'mkt_vendor' ? '/vendor' : '/buyer'}
          onClick={() => isMobile && setMobileDrawerOpen(false)}
          className="inline-flex items-center gap-2.5 min-w-0"
        >
          <span className="w-8 h-8 rounded-xl bg-[#001237] flex items-center justify-center shrink-0 p-1.5 shadow-xs">
            <Image
              src="/images/brand_mark.png"
              alt="Civora"
              width={20}
              height={22}
              unoptimized
              className="h-4.5 w-auto object-contain brightness-0 invert"
            />
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <span className="font-['Encode_Sans_Condensed',sans-serif] text-lg font-extrabold tracking-[0.06em] text-[#001237] uppercase leading-none block">
                CIVORA
              </span>
              <span className="text-[10px] font-semibold text-[#4FAAA7] tracking-wide truncate block mt-0.5">
                {roleLabel}
              </span>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close sidebar"
            className="p-2 rounded-xl text-slate-500 hover:text-[#001237] hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#001237] hover:bg-slate-100 shrink-0"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Grouped Navigation — Reference-Inspired Clean White Sidebar + #001237 Active Pill */}
      <nav
        aria-label={`${roleLabel} navigation`}
        className="flex-1 overflow-y-auto px-3.5 py-3 space-y-6"
      >
        {navGroups.map((group) => (
          <div key={group.heading} className="space-y-1">
            {(!collapsed || isMobile) && (
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-2">
                {group.heading}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => isMobile && setMobileDrawerOpen(false)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] transition-all ${
                    active
                      ? 'bg-[#001237] text-white font-semibold shadow-sm'
                      : 'text-slate-600 font-medium hover:bg-[#F4F6F9] hover:text-[#001237]'
                  } ${collapsed && !isMobile ? 'justify-center px-0' : ''}`}
                >
                  <span className="inline-flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-[#D8F2F0]' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </span>
                  {(!collapsed || isMobile) && item.badge ? (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                        active ? 'bg-[#4FAAA7] text-[#001237]' : 'bg-[#D8F2F0] text-[#001237]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}

        {/* Link back to public marketplace */}
        <div className="pt-3 border-t border-slate-100">
          <Link
            href={roleScope === 'mkt_buyer' ? '/shop' : '/'}
            onClick={() => isMobile && setMobileDrawerOpen(false)}
            title={collapsed && !isMobile ? 'Back to marketplace' : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-600 hover:bg-[#F4F6F9] hover:text-[#001237] transition-colors ${
              collapsed && !isMobile ? 'justify-center px-0' : ''
            }`}
          >
            <ExternalLink className="w-4 h-4 shrink-0 text-[#4FAAA7]" aria-hidden="true" />
            {(!collapsed || isMobile) && (
              <span className="truncate">
                {roleScope === 'mkt_buyer' ? 'Browse Marketplace' : 'Back to Marketplace'}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {/* Sidebar Footer: Authorized Profile & Sign Out */}
      <div className="p-3.5 border-t border-slate-100 shrink-0">
        <div
          className={`flex items-center gap-2.5 p-2 rounded-2xl bg-[#F4F6F9] ${
            collapsed && !isMobile ? 'justify-center p-1.5' : ''
          }`}
        >
          <span className="w-9 h-9 rounded-full bg-[#001237] text-[#D8F2F0] text-[11px] font-extrabold flex items-center justify-center shrink-0">
            {roleScope === 'mkt_admin' ? (
              <ShieldCheck className="w-4 h-4" />
            ) : (
              getUserInitials(displayName)
            )}
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#001237] truncate">{displayName}</p>
              <p className="text-[10px] text-slate-500 truncate">{displaySub}</p>
            </div>
          )}
          {(!collapsed || isMobile) && (
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#001237] hover:bg-white shrink-0 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6F9] text-[#001237]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#001237] focus:text-white focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Desktop Collapsible Left Sidebar (Pure White Surface) */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-slate-200/75 sticky top-0 h-screen transition-[width] duration-200 ${
          collapsed ? 'w-[78px]' : 'w-[248px]'
        }`}
      >
        {renderSidebarNav(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileDrawerOpen(false);
          }}
        >
          <aside className="w-[272px] max-w-[85vw] bg-white h-full shadow-2xl">
            {renderSidebarNav(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Subtle Preview Data Indicator */}
        <div
          role="status"
          className="bg-[#001237] text-white/90 text-[11px] px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Info className="w-3.5 h-3.5 text-[#4FAAA7] shrink-0" aria-hidden="true" />
            <span className="truncate">
              <strong>Preview data:</strong> Phase 01C review fixtures active. Live payments and external notifications are disabled.
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#D8F2F0] shrink-0">
            WAT • NGN
          </span>
        </div>

        {/* Reference-Style Clean Operational Topbar */}
        <header className="sticky top-0 z-30 bg-[#F4F6F9]/92 backdrop-blur-md border-b border-slate-200/70 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden w-10 h-10 rounded-full bg-white border border-slate-200/80 text-[#001237] hover:bg-slate-50 flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <p className="text-sm sm:text-base font-bold text-[#001237] truncate leading-tight">
                Welcome, {displayName}!
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5 hidden sm:block">
                {roleSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {roleScope === 'mkt_buyer' && (
              <div className="hidden xl:flex items-center bg-white border border-slate-200/80 rounded-full px-3 py-1.5">
                <DeliveryAddressPicker compact />
              </div>
            )}

            <Link
              href="/shop"
              aria-label="Browse marketplace"
              title="Browse marketplace"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-[#001237] hover:border-slate-300 flex items-center justify-center transition-colors shadow-2xs"
            >
              <Search className="w-4 h-4" />
            </Link>

            <Link
              href={notificationsHref}
              aria-label="Notifications"
              title="Notifications"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-[#001237] hover:border-slate-300 flex items-center justify-center transition-colors shadow-2xs"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#4FAAA7] ring-2 ring-white" />
              )}
            </Link>

            <Link
              href="/"
              aria-label="Back to marketplace"
              title="Back to marketplace"
              className="hidden sm:flex w-10 h-10 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-[#001237] hover:border-slate-300 items-center justify-center transition-colors shadow-2xs"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>

            <Link
              href={roleScope === 'mkt_admin' ? '/admin/settings' : roleScope === 'mkt_vendor' ? '/vendor/settings' : '/buyer/settings'}
              title={displayName}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#001237] text-[#D8F2F0] text-xs font-extrabold flex items-center justify-center shadow-xs shrink-0"
            >
              {roleScope === 'mkt_admin' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                getUserInitials(displayName)
              )}
            </Link>
          </div>
        </header>

        {/* Buyer Mobile/Tablet Delivery Site Strip */}
        {roleScope === 'mkt_buyer' && (
          <div className="xl:hidden bg-white/80 border-b border-slate-200/70 px-4 py-2 flex items-center justify-between gap-2">
            <DeliveryAddressPicker compact />
            <Link
              href="/buyer/addresses"
              className="text-[11px] font-bold text-[#001237] hover:text-[#4FAAA7] shrink-0"
            >
              Manage sites
            </Link>
          </div>
        )}

        {/* Workspace Content */}
        <main id="main-content" className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
