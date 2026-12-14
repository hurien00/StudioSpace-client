import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  // The Better Auth session mirrors into `authToken` (see src/lib/auth-session.ts)
  // and the HTTPOnly JWT issued for the Express API is `studio_token`.
  const sessionCookie = request.cookies.get("authToken")?.value;
  const jwtCookie = request.cookies.get("studio_token")?.value;
  const { pathname } = request.nextUrl;

  // Define all private routes
  const privateRoutes = [
    "/add-studio",
    "/my-listings",
    "/my-bookings",
    "/studios/edit",
    "/dashboard",
    "/profile",
  ];

  const isPrivateRoute = privateRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // Redirect to login if accessing a private route without authentication
  if (isPrivateRoute && !sessionCookie && !jwtCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "callbackUrl",
      `${request.nextUrl.pathname}${request.nextUrl.search}`
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/add-studio/:path*",
    "/my-listings/:path*",
    "/my-bookings/:path*",
    "/studios/edit/:path*",
    "/dashboard/:path*",
    "/profile/:path*",
  ],
};
