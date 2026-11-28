import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { isSupabaseConfigured } from '@/lib/store-utils';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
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
  matcher: ['/dashboard/:path*', '/onboarding/:path*', '/admin/:path*', '/login'],
};
