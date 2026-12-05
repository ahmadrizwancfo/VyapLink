import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { createEdgeClient } from '@/lib/supabase/edge';
import { isSupabaseConfigured } from '@/lib/store-utils';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const host = (request.headers.get('host') || '').split(':')[0].toLowerCase();

  // Host-header routing for Shop Business custom subdomains & custom domains
  if (pathname === '/' && host && isSupabaseConfigured()) {
    const isApexOrWww = host === 'vyaplink.in' || host === 'www.vyaplink.in';
    const isLocalOrPreview =
      host === 'localhost' || host.startsWith('127.0.0.1') || host.endsWith('.vercel.app');

    if (host.endsWith('.vyaplink.in') && !isApexOrWww) {
      const subSlug = host.replace(/\.vyaplink\.in$/, '');
      if (subSlug && !subSlug.includes('.')) {
        try {
          const edge = createEdgeClient();
          const { data } = await edge
            .from('stores')
            .select('slug, plan')
            .eq('slug', subSlug)
            .maybeSingle();
          if (data?.slug && data.plan === 'business') {
            const rewriteUrl = request.nextUrl.clone();
            rewriteUrl.pathname = `/${data.slug}`;
            return NextResponse.rewrite(rewriteUrl);
          }
        } catch {
          // Fall through to normal route
        }
      }
    } else if (!isApexOrWww && !isLocalOrPreview) {
      try {
        const edge = createEdgeClient();
        const { data } = await edge
          .from('stores')
          .select('slug, plan')
          .eq('custom_domain', host)
          .maybeSingle();
        if (data?.slug && data.plan === 'business') {
          const rewriteUrl = request.nextUrl.clone();
          rewriteUrl.pathname = `/${data.slug}`;
          return NextResponse.rewrite(rewriteUrl);
        }
      } catch {
        // Fall through to normal route
      }
    }
  }

  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isOnboardingRoute = pathname.startsWith('/onboarding');
  const isAdminRoute = pathname.startsWith('/admin');
  const isLoginRoute = pathname === '/login';

  // Protect private routes if Supabase env is not yet configured
  if (!isSupabaseConfigured()) {
    if (isDashboardRoute || isOnboardingRoute || isAdminRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      loginUrl.searchParams.set('next', pathname);
      loginUrl.searchParams.set('setup', 'required');
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 1. Unauthenticated access to protected routes -> /login
  if (!user && (isDashboardRoute || isOnboardingRoute || isAdminRoute)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Strict is_admin() server check for /admin/*
  if (user && isAdminRoute) {
    const { data: isAdmin, error: adminErr } = await supabase.rpc('is_admin');
    if (adminErr || !isAdmin) {
      const fallbackUrl = request.nextUrl.clone();
      fallbackUrl.pathname = '/dashboard';
      return NextResponse.redirect(fallbackUrl);
    }
    return supabaseResponse;
  }

  // 3. Authenticated route guards based on store ownership
  if (user && (isDashboardRoute || isOnboardingRoute || isLoginRoute)) {
    const { data: existingStore } = await supabase
      .from('stores')
      .select('id')
      .eq('owner_id', user.id)
      .limit(1)
      .maybeSingle();

    if (isDashboardRoute && !existingStore) {
      const onboardingUrl = request.nextUrl.clone();
      onboardingUrl.pathname = '/onboarding';
      return NextResponse.redirect(onboardingUrl);
    }

    if (isOnboardingRoute && existingStore) {
      const dashUrl = request.nextUrl.clone();
      dashUrl.pathname = '/dashboard';
      return NextResponse.redirect(dashUrl);
    }

    if (isLoginRoute) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname = existingStore ? '/dashboard' : '/onboarding';
      return NextResponse.redirect(targetUrl);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.png|robots.txt|sitemap.xml|api/|auth/).*)',
  ],
};
