"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ClerkAuthSection } from "./clerk-auth-section";

const links = [
  { href: "/", label: "~/home" },
  { href: "/directory", label: "~/directory" },
  { href: "/projects", label: "~/projects" },
];

export function NavBar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
        <Link href="/" className="text-emerald-400 font-mono text-sm font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm">
          crafter-community
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-6" aria-label="navegación principal">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "text-xs font-mono transition-interactive hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm",
                pathname === link.href ? "text-emerald-400" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {/* Hamburger button — mobile only */}
          <button
            type="button"
            aria-label="navegación"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="sm:hidden flex flex-col justify-center items-center w-8 h-8 gap-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span
              className={cn(
                "block h-px w-5 bg-current transition-interactive origin-center",
                menuOpen && "translate-y-[5px] rotate-45"
              )}
            />
            <span
              className={cn(
                "block h-px w-5 bg-current transition-interactive",
                menuOpen && "opacity-0"
              )}
            />
            <span
              className={cn(
                "block h-px w-5 bg-current transition-interactive origin-center",
                menuOpen && "-translate-y-[5px] -rotate-45"
              )}
            />
          </button>

          <ClerkAuthSection />
        </div>
      </div>

      {/* Mobile nav — always in DOM, animated with max-height + opacity */}
      <nav
        id="mobile-menu"
        aria-label="navegación móvil"
        aria-hidden={!menuOpen}
        className={cn(
          "sm:hidden overflow-hidden border-border",
          "transition-[max-height,opacity] duration-200",
          menuOpen ? "max-h-48 opacity-100 border-t" : "max-h-0 opacity-0"
        )}
        style={{ transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }}
      >
        <div className="max-w-6xl mx-auto px-4 py-2 flex flex-col gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className={cn(
                "text-xs font-mono py-2 transition-interactive hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm",
                pathname === link.href ? "text-emerald-400" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
