import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/nav-bar";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "crafter-community · Who builds",
  description:
    "El hub de la comunidad Crafter Station. 250+ builders. Proyectos reales. Directorio navegable.",
  keywords: ["crafter station", "builders", "community", "dev", "latam"],
};

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
// A valid Clerk publishable key has format pk_test_<base64> or pk_live_<base64>
// The placeholder "pk_test_REPLACE_ME" is invalid; real keys have 50+ chars total
const isClerkConfigured =
  (CLERK_KEY.startsWith("pk_test_") || CLERK_KEY.startsWith("pk_live_")) &&
  CLERK_KEY.length > 30 &&
  !CLERK_KEY.includes("REPLACE_ME");

function ConditionalClerkProvider({ children }: { children: React.ReactNode }) {
  if (!isClerkConfigured) {
    return <>{children}</>;
  }
  return <ClerkProvider>{children}</ClerkProvider>;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ConditionalClerkProvider>
      <html lang="es" className={`${geistMono.variable} h-full`}>
        <body className="min-h-full flex flex-col bg-background text-foreground font-mono">
          <NavBar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-border py-6 px-4 mt-16">
            <div className="max-w-6xl mx-auto flex items-center justify-between text-xs text-muted-foreground">
              <span className="text-emerald-400">crafter-community</span>
              <span>
                built by{" "}
                <a
                  href="https://crafter.run"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
                >
                  crafter station
                </a>
              </span>
            </div>
          </footer>
        </body>
      </html>
    </ConditionalClerkProvider>
  );
}
