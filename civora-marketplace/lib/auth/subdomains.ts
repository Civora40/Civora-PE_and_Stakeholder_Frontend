import { MarketplaceRole } from '@/types';

const DEFAULT_MAIN_HOST = 'civora.ng';

const PORTAL_BASE_URLS: Record<'buyer' | 'vendor' | 'admin', string> = {
  buyer: (process.env.NEXT_PUBLIC_MARKETPLACE_BUYER_URL || '').replace(/\/+$/, ''),
  vendor: (process.env.NEXT_PUBLIC_MARKETPLACE_VENDOR_URL || '').replace(/\/+$/, ''),
  admin: (process.env.NEXT_PUBLIC_MARKETPLACE_ADMIN_URL || '').replace(/\/+$/, ''),
};

export function getPortalBaseUrl(role: 'buyer' | 'vendor' | 'admin'): string {
  return PORTAL_BASE_URLS[role];
}

export function getPortalHref(
  role: 'buyer' | 'vendor' | 'admin',
  path: string = '/'
): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const base = PORTAL_BASE_URLS[role];
  if (base) {
    return `${base}${cleanPath}`;
  }

  // Local development fallback when subdomain env vars are unset
  if (role === 'admin') {
    if (cleanPath === '/login') return '/admin/login';
    return cleanPath.startsWith('/admin') ? cleanPath : `/admin${cleanPath === '/' ? '' : cleanPath}`;
  }
  if (cleanPath === '/login' || cleanPath === '/register') {
    return `${cleanPath}?role=${role}`;
  }
  return cleanPath;
}

export function detectSubdomainRole(hostname: string): MarketplaceRole | null {
  const host = hostname.trim().toLowerCase().split(':')[0];
  if (!host || host === 'localhost' || host === '127.0.0.1') return null;
  if (host.startsWith('admin.')) return 'mkt_admin';
  if (host.startsWith('vendor.')) return 'mkt_vendor';
  if (host.startsWith('buyer.')) return 'mkt_buyer';
  return null;
}

export function getStorefrontHref(path: string, hostname?: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (!hostname) return cleanPath;
  const role = detectSubdomainRole(hostname);
  if (!role) return cleanPath;
  const baseDomain = hostname.trim().toLowerCase().replace(/^(admin|vendor|buyer)\./, '');
  return `https://${baseDomain || DEFAULT_MAIN_HOST}${cleanPath}`;
}
