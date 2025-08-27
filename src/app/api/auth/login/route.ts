// src/app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import { SignJWT } from "jose";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;
    
    console.log("Login API called with:", { email, password });
    
    // Single credential authentication
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
    const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
    
    // Check if environment variables are set
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      console.error("Missing environment variables");
      return NextResponse.json(
        { success: false, message: "Server configuration error" },
        { status: 500 }
      );
    }
    
    console.log("Comparing with env vars:", { ADMIN_EMAIL, ADMIN_PASSWORD });
    console.log("Using JWT secret:", JWT_SECRET);
    
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      console.log("Credentials match, generating token");
      
      // Generate a simple JWT token using jose
      const secret = new TextEncoder().encode(JWT_SECRET);
      const token = await new SignJWT({ email, role: "admin" })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(secret);
      
      console.log("Token generated:", token);
      
      // Create response and set cookie
      const response = NextResponse.json({ 
        success: true, 
        message: "Login successful",
        token
      });
      
      // Set the auth token in a cookie
      response.cookies.set('authToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24, // 24 hours
        path: '/',
      });
      
      console.log("Cookie set in response");
      return response;
    } else {
      console.log("Credentials do not match");
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}