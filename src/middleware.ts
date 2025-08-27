// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) {
  // Public paths that don't require authentication
  const publicPaths = ['/login', '/api/auth/login', '/api/auth/logout', '/_next', '/favicon.ico'];
  
  // Check if the path is public
  const isPublicPath = publicPaths.some(path => 
    request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(path + '/')
  );
  
  // If it's a public path, allow access
  if (isPublicPath) {
    return NextResponse.next();
  }
  
  // For dashboard and other protected routes
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    // Get token from cookies
    const token = request.cookies.get('authToken')?.value;
    
    if (!token) {
      console.log("No auth token found, redirecting to login");
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    try {
      // Use jose for JWT verification (works in Edge Runtime)
      const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
      console.log("Verifying token with secret:", JWT_SECRET);
      console.log("Token to verify:", token);
      
      const secret = new TextEncoder().encode(JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      
      console.log("Token verified successfully:", payload);
      // Token is valid, allow access
      return NextResponse.next();
    } catch (error: any) {
      console.log("Invalid token, redirecting to login");
      console.log("JWT verification error:", error.message);
      // Invalid token, redirect to login
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
  
  return NextResponse.next();
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/login',
    // Add other protected routes here
  ],
};