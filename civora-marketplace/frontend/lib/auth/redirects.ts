/**
 * Safe internal redirect utility for Civora Marketplace Authentication.
 * Prevents open redirects by allowing only relative same-origin paths.
 */
export function sanitizeRedirectPath(
  raw: string | null | undefined,
  fallback: string
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  // Must start with a single '/' and never '//' or protocol schemes
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('://')) {
    return fallback;
  }
  // Never redirect back into auth loop
  if (trimmed.startsWith('/login') || trimmed.startsWith('/register')) {
    return fallback;
  }
  return trimmed;
}

export function buildLoginRedirectHref(
  targetPath: string,
  role: 'buyer' | 'vendor' = 'buyer'
): string {
  const safeTarget = sanitizeRedirectPath(targetPath, role === 'vendor' ? '/vendor' : '/buyer/rfqs');
  const qs = new URLSearchParams({
    redirect: safeTarget,
    role,
  });
  return `/login?${qs.toString()}`;
}
