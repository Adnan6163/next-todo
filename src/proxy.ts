import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// This secret key should be kept secure in your .env file
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

/**
 * Middleware function that runs on every request matched by the config below.
 * It checks if the user is authenticated and authorized to access protected routes.
 */
export default async function middleware(request: NextRequest) {
    // Get the auth token from cookies
    const token = request.cookies.get('token')?.value;
    const { pathname } = request.nextUrl;

    // Log the current path being checked (useful for debugging)
    console.log(`Middleware checking path: ${pathname}`);

    // Routes that require a logged-in user
    const protectedPaths = ['/dashboard', '/profile'];
    // Routes that strictly require an 'admin' role
    const adminPaths = ['/admin'];

    const isProtected = protectedPaths.some((path) => pathname.startsWith(path));
    const isAdmin = adminPaths.some((path) => pathname.startsWith(path));

    // If the path needs protection or admin access
    if (isProtected || isAdmin) {
        // 1. Check if token exists
        if (!token) {
            console.log('No token found, redirecting to login');
            const url = new URL('/auth/login', request.url);
            // Save the attempted URL so we can redirect back after login
            url.searchParams.set('callbackUrl', encodeURI(request.url));
            return NextResponse.redirect(url);
        }

        try {
            // 2. Verify the JWT token
            const secret = new TextEncoder().encode(JWT_SECRET);
            const { payload } = await jwtVerify(token, secret);

            // 3. Admin Check: If path starts with /admin, user MUST have 'admin' role
            if (isAdmin && payload.role !== 'admin') {
                console.log('User is not admin, redirecting to dashboard');
                return NextResponse.redirect(new URL('/dashboard', request.url));
            }

            // Authentication successful, allow the request to proceed
            return NextResponse.next();

        } catch (error) {
            console.error('Token verification failed:', error);
            // If token is invalid or expired, redirect to login and clear the cookie
            const response = NextResponse.redirect(new URL('/auth/login', request.url));
            response.cookies.delete('token');
            return response;
        }
    }

    // For all other routes, let them pass
    return NextResponse.next();
}

/**
 * Configure which paths the middleware should run on.
 * Next.js uses these patterns to decide which requests trigger the middleware above.
 */
export const config = {
    matcher: ['/dashboard/:path*', '/profile/:path*', '/admin/:path*'],
};
