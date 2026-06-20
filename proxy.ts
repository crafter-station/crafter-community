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

  // Fallback: simple redirect/guard for protected routes when Clerk isn't configured
  return function proxy(req: NextRequest) {
    const pathname = req.nextUrl.pathname;
    // API routes that call auth() must return 401 here — without clerkMiddleware running,
    // auth() throws "Clerk can't detect usage of clerkMiddleware()" causing a 500.
    const isProtectedApi =
      pathname === "/api/claim" ||
      pathname.startsWith("/api/claim/") ||
      pathname === "/api/profile" ||
      pathname.startsWith("/api/profile/");
    if (isProtectedApi) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }
    // Exact match for /me and /claim (not /members, not /claiming, etc.)
    const isProtectedPage =
      pathname === "/me" ||
      pathname.startsWith("/me/") ||
      pathname === "/claim" ||
      pathname.startsWith("/claim/");
    if (isProtectedPage) {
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
