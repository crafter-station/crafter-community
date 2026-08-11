"use client";

import Link from "next/link";

// Check if Clerk is properly configured (has real keys, not placeholders)
const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const IS_CLERK_CONFIGURED =
  (CLERK_KEY.startsWith("pk_test_") || CLERK_KEY.startsWith("pk_live_")) &&
  CLERK_KEY.length > 30 &&
  !CLERK_KEY.includes("REPLACE_ME");

// Only import Clerk UI components when Clerk is actually configured
let Show: React.ComponentType<{
  when: string;
  fallback?: React.ReactNode;
  children?: React.ReactNode;
}> | null = null;
let SignInButton: React.ComponentType<{
  mode?: string;
  children?: React.ReactNode;
}> | null = null;
let UserButton: React.ComponentType<{
  appearance?: { elements?: { avatarBox?: string } };
}> | null = null;

if (IS_CLERK_CONFIGURED) {
  // Dynamic require is safe here since this is client-only and Clerk is configured
  const clerk = require("@clerk/nextjs");
  Show = clerk.Show;
  SignInButton = clerk.SignInButton;
  UserButton = clerk.UserButton;
}

export function ClerkAuthSection() {
  if (!IS_CLERK_CONFIGURED || !Show || !SignInButton || !UserButton) {
    // Fallback when Clerk isn't configured (local dev without real keys)
    return (
      <Link
        href="/sign-in"
        className="text-xs font-mono text-muted-foreground hover:text-emerald-400 transition-interactive border border-border px-3 py-1.5 rounded hover:border-emerald-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
      >
        sign_in
      </Link>
    );
  }

  const S = Show;
  const SIB = SignInButton;
  const UB = UserButton;

  return (
    <S
      when="signed-out"
      fallback={
        <div className="flex items-center gap-3">
          <Link
            href="/claim"
            className="text-xs font-mono text-muted-foreground hover:text-emerald-400 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
          >
            claim_profile
          </Link>
          <UB
            appearance={{
              elements: {
                avatarBox: "w-7 h-7",
              },
            }}
          />
        </div>
      }
    >
      <SIB mode="modal">
        <button
          type="button"
          className="text-xs font-mono text-muted-foreground hover:text-emerald-400 transition-interactive border border-border px-3 py-1.5 rounded hover:border-emerald-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
        >
          sign_in
        </button>
      </SIB>
    </S>
  );
}
