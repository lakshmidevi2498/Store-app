import { NextResponse } from 'next/server';

export function middleware(request) {
  const authCookie = request.cookies.get('auth');
  const { pathname } = request.nextUrl;

  // 1. If trying to access dashboard/home without auth, redirect to login
  if (!authCookie && pathname === '/') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. If trying to access login page while already authenticated, redirect to home
  if (authCookie && pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ['/', '/login'],
};
