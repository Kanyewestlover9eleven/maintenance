// src/app/api/auth/logout/route.ts
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const response = NextResponse.json({ success: true });
    // Remove the auth cookie
    response.cookies.delete('authToken');
    return response;
  } catch (error) {
    return NextResponse.json(
      { message: "Error logging out" },
      { status: 500 }
    );
  }
}