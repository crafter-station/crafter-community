"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ClerkAuthSection } from "./clerk-auth-section";

const links = [
  { href: "/", label: "~/home" },
  { href: "/directory", label: "~/directory" },
  { href: "/projects", label: "~/projects" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
        <Link href="/" className="text-emerald-400 font-mono text-sm font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm">
          crafter-community
        </Link>

        <nav className="hidden sm:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "text-xs font-mono transition-colors duration-150 hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm",
                pathname === link.href ? "text-emerald-400" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ClerkAuthSection />
        </div>
      </div>
    </header>
  );
}
