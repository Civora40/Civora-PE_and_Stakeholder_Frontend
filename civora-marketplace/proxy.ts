import { NextRequest, NextResponse } from 'next/server';

const MAIN_HOST = process.env.MARKETPLACE_MAIN_HOST || 'civora.ng';
const ADMIN_HOST = process.env.MARKETPLACE_ADMIN_HOST || 'admin.civora.ng';
const VENDOR_HOST = process.env.MARKETPLACE_VENDOR_HOST || 'vendor.civora.ng';
const BUYER_HOST = process.env.MARKETPLACE_BUYER_HOST || 'buyer.civora.ng';

const ENFORCE_ADMIN_SUBDOMAIN = process.env.MARKETPLACE_ENFORCE_ADMIN_SUBDOMAIN === 'true';
const ENFORCE_ROLE_SUBDOMAINS = process.env.MARKETPLACE_ENFORCE_ROLE_SUBDOMAINS === 'true';

function normalizeHost(rawHost: string | null): string {
  if (!rawHost) return '';
  return rawHost.split(',')[0].trim().split(':')[0].toLowerCase();
}

function isSharedAuthPath(pathname: string): boolean {
  return (
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/kyc' ||
    pathname.startsWith('/kyc/')
  );
}

export function proxy(request: NextRequest) {
  const host = normalizeHost(
    request.headers.get('x-forwarded-host') || request.headers.get('host')
  );
  const { pathname, search } = request.nextUrl;

  // Always allow Next internals, static assets, and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/images') ||
    pathname === '/favicon.ico' ||
    pathname === '/icon.png' ||
    pathname === '/apple-touch-icon.png' ||
    pathname === '/robots.txt'
  ) {
    return NextResponse.next();
  }

  const isAdminSubdomain = host === ADMIN_HOST || host.startsWith('admin.');
  const isVendorSubdomain = host === VENDOR_HOST || host.startsWith('vendor.');
  const isBuyerSubdomain = host === BUYER_HOST || host.startsWith('buyer.');
  const isMainDomain = host === MAIN_HOST || host === `www.${MAIN_HOST}`;

  // 1. Admin Portal Subdomain (admin.civora.ng)
  if (isAdminSubdomain) {
    if (pathname === '/' || pathname === '') {
      const url = request.nextUrl.clone();
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }

    if (pathname === '/login') {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }

    if (pathname !== '/admin' && !pathname.startsWith('/admin/')) {
      return NextResponse.redirect(`https://${MAIN_HOST}${pathname}${search}`);
    }

    return NextResponse.next();
  }

  // 2. Vendor Portal Subdomain (vendor.civora.ng)
  if (isVendorSubdomain) {
    if (pathname === '/' || pathname === '') {
      const url = request.nextUrl.clone();
      url.pathname = '/vendor';
      return NextResponse.redirect(url);
    }

    if (pathname === '/vendor' || pathname.startsWith('/vendor/') || isSharedAuthPath(pathname)) {
      return NextResponse.next();
    }

    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      return NextResponse.redirect(`https://${ADMIN_HOST}${pathname}${search}`);
    }

    if (pathname === '/buyer' || pathname.startsWith('/buyer/')) {
      const targetHost = ENFORCE_ROLE_SUBDOMAINS ? BUYER_HOST : MAIN_HOST;
      return NextResponse.redirect(`https://${targetHost}${pathname}${search}`);
    }

    return NextResponse.redirect(`https://${MAIN_HOST}${pathname}${search}`);
  }

  // 3. Buyer Portal Subdomain (buyer.civora.ng)
  if (isBuyerSubdomain) {
    if (pathname === '/' || pathname === '') {
      const url = request.nextUrl.clone();
      url.pathname = '/buyer';
      return NextResponse.redirect(url);
    }

    if (pathname === '/buyer' || pathname.startsWith('/buyer/') || isSharedAuthPath(pathname)) {
      return NextResponse.next();
    }

    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      return NextResponse.redirect(`https://${ADMIN_HOST}${pathname}${search}`);
    }

    if (pathname === '/vendor' || pathname.startsWith('/vendor/')) {
      const targetHost = ENFORCE_ROLE_SUBDOMAINS ? VENDOR_HOST : MAIN_HOST;
      return NextResponse.redirect(`https://${targetHost}${pathname}${search}`);
    }

    return NextResponse.redirect(`https://${MAIN_HOST}${pathname}${search}`);
  }

  // 4. Public Storefront Domain (civora.ng / www.civora.ng)
  if (isMainDomain) {
    if (ENFORCE_ADMIN_SUBDOMAIN && (pathname === '/admin' || pathname.startsWith('/admin/'))) {
      return NextResponse.redirect(`https://${ADMIN_HOST}${pathname}${search}`);
    }

    if (ENFORCE_ROLE_SUBDOMAINS) {
      if (pathname === '/vendor' || pathname.startsWith('/vendor/')) {
        return NextResponse.redirect(`https://${VENDOR_HOST}${pathname}${search}`);
      }
      if (pathname === '/buyer' || pathname.startsWith('/buyer/')) {
        return NextResponse.redirect(`https://${BUYER_HOST}${pathname}${search}`);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
