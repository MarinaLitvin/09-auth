import { NextRequest, NextResponse } from 'next/server';
import { parseSetCookie } from 'cookie';

import { checkSession } from '@/lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

function updateCookies(response: NextResponse, setCookies: string[]) {
  for (const cookieString of setCookies) {
    const parsed = parseSetCookie(cookieString);

    if (parsed.value !== undefined) {
      const { name, value, ...options } = parsed;

      response.cookies.set(name, value, options);
    }
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get('accessToken')?.value;
  const refreshToken = request.cookies.get('refreshToken')?.value;

  const isPrivateRoute = privateRoutes.some(
    route => pathname === route || pathname.startsWith(`${route}/`)
  );

  const isPublicRoute = publicRoutes.some(
    route => pathname === route || pathname.startsWith(`${route}/`)
  );

  let isAuthenticated = Boolean(accessToken);
  let setCookies: string[] = [];

  if (!accessToken && refreshToken) {
    try {
      const cookieHeader = request.headers.get('cookie') ?? '';
      const session = await checkSession(cookieHeader);

      const sessionData = session.data;

      if (
        sessionData &&
        typeof sessionData === 'object' &&
        'success' in sessionData
      ) {
        isAuthenticated = sessionData.success === true;
      } else {
        isAuthenticated = Boolean(sessionData);
      }

      const responseCookies = session.headers['set-cookie'];

      setCookies = responseCookies
        ? Array.isArray(responseCookies)
          ? responseCookies
          : [responseCookies]
        : [];
    } catch (error) {
      console.error('PROXY checkSession ERROR:', error);
      isAuthenticated = false;
    }
  }

  let response: NextResponse;

  if (isPrivateRoute && !isAuthenticated) {
    response = NextResponse.redirect(new URL('/sign-in', request.url));
  } else if (isPublicRoute && isAuthenticated) {
    response = NextResponse.redirect(new URL('/profile', request.url));
  } else {
    response = NextResponse.next();
  }

  if (setCookies.length > 0) {
    updateCookies(response, setCookies);
  }

  return response;
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
