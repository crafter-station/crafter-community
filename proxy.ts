import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const IS_CLERK_CONFIGURED =
  (CLERK_KEY.startsWith("pk_test_") || CLERK_KEY.startsWith("pk_live_")) &&
  CLERK_KEY.length > 30 &&
  !CLERK_KEY.includes("REPLACE_ME");

// Build the actual proxy function based on Clerk config
function buildProxy() {
  if (IS_CLERK_CONFIGURED) {
    // Use full Clerk middleware when properly configured
    const { clerkMiddleware, createRouteMatcher } = require("@clerk/nextjs/server");
    // Note: /me and /claim only — NOT /members
    const isProtectedRoute = createRouteMatcher(["/me", "/me/(.*)", "/claim", "/claim/(.*)"]);
    return clerkMiddleware(async (auth: { protect: () => Promise<void> }, req: NextRequest) => {
      if (isProtectedRoute(req)) {
        await auth.protect();
      }
    });
  }

  // Fallback: simple redirect for protected routes when Clerk isn't configured
  return function proxy(req: NextRequest) {
    const pathname = req.nextUrl.pathname;
    // Exact match for /me and /claim (not /members, not /claiming, etc.)
    const isProtected =
      pathname === "/me" ||
      pathname.startsWith("/me/") ||
      pathname === "/claim" ||
      pathname.startsWith("/claim/");
    if (isProtected) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", pathname);
      return NextResponse.redirect(signInUrl);
    }
    return NextResponse.next();
  };
}

export default buildProxy();

export const config = {
  matcher: [
    // Exact /me and /claim routes (NOT /members)
    "/me",
    "/me/(.*)",
    "/claim",
    "/claim/(.*)",
    "/(api)(.*)",
  ],
};
