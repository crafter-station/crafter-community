import Link from "next/link";

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const IS_CLERK_CONFIGURED =
  (CLERK_KEY.startsWith("pk_test_") || CLERK_KEY.startsWith("pk_live_")) &&
  CLERK_KEY.length > 30 &&
  !CLERK_KEY.includes("REPLACE_ME");

export default function SignInPage() {
  if (!IS_CLERK_CONFIGURED) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <div className="bg-card border border-border rounded p-8 max-w-sm w-full text-center">
          <div className="text-xs text-emerald-400 font-mono mb-4">// sign_in</div>
          <p className="text-sm font-mono text-muted-foreground mb-4">
            Auth no configurada en este entorno.
          </p>
          <p className="text-xs font-mono text-muted-foreground/60">
            Configurá <code className="text-emerald-400">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> en{" "}
            <code className="text-emerald-400">.env.local</code>
          </p>
          <Link
            href="/"
            className="mt-6 inline-block text-xs font-mono text-emerald-400 hover:underline"
          >
            ← volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  // Dynamic import of Clerk SignIn when configured
  const { SignIn } = require("@clerk/nextjs");
  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <div>
        <div className="text-xs text-emerald-400 font-mono mb-4 text-center">// sign_in</div>
        <SignIn
          appearance={{
            elements: {
              rootBox: "font-mono",
              card: "bg-card border border-border shadow-none rounded",
              headerTitle: "font-mono font-bold",
              headerSubtitle: "font-mono text-muted-foreground",
              formButtonPrimary:
                "bg-emerald-400 text-black font-mono font-bold hover:bg-emerald-300",
              formFieldInput:
                "bg-background border-border font-mono text-sm focus:border-emerald-400",
              footerActionLink: "text-emerald-400 hover:text-emerald-300",
            },
          }}
        />
      </div>
    </div>
  );
}
