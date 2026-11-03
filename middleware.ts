import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEVICE_COOKIE_NAME } from "./lib/device";

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  let deviceId = request.cookies.get(DEVICE_COOKIE_NAME)?.value;

  if (!deviceId) {
    deviceId = crypto.randomUUID();
    response.cookies.set({
      name: DEVICE_COOKIE_NAME,
      value: deviceId,
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 365, // 1 year
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for static files, _next, etc.
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
