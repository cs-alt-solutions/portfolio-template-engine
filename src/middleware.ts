/* src/middleware.ts */
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const rawHost =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    '';

  const hostname = rawHost.split(',')[0].trim().toLowerCase().split(':')[0];

  // 1. Let core platform/Vercel/local domains pass straight through to the directory
  const isPlatformDomain =
    !hostname ||
    hostname.includes('vercel.app') ||
    hostname.includes('localhost') ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('alternativesolutions.io');

  if (isPlatformDomain) {
    return NextResponse.next();
  }

  // 2. Normalize custom domain (strip leading www.) and query Supabase
  const cleanHostname = hostname.replace(/^www\./, '');
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('[Middleware] Missing Supabase env vars for custom domain:', cleanHostname);
    const res = NextResponse.next();
    res.headers.set('x-storefront-route', 'missing-supabase-env');
    return res;
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Match either bare root or www. so a legacy row never fails lookup
  const { data: storeData, error } = await supabase
    .from('storefronts')
    .select('slug')
    .in('custom_domain', [cleanHostname, `www.${cleanHostname}`])
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('[Middleware] Supabase lookup error:', cleanHostname, error.message);
    const res = NextResponse.next();
    res.headers.set('x-storefront-route', `supabase-error:${error.code || 'unknown'}`);
    return res;
  }

  if (storeData?.slug) {
    const slugPrefix = `/${storeData.slug}`;
    const alreadyPrefixed =
      url.pathname === slugPrefix || url.pathname.startsWith(`${slugPrefix}/`);

    const targetPath = alreadyPrefixed
      ? url.pathname
      : url.pathname === '/'
        ? slugPrefix
        : `${slugPrefix}${url.pathname}`;

    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = targetPath;

    const res = NextResponse.rewrite(rewriteUrl);
    res.headers.set('x-storefront-route', `rewritten:${storeData.slug}`);
    return res;
  }

  const res = NextResponse.next();
  res.headers.set('x-storefront-route', `not-found:${cleanHostname}`);
  return res;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)',
  ],
};