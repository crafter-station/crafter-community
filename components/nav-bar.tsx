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
        <Link
          href="/"
          className="text-emerald-400 font-mono text-sm font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
        >
          crafter-community
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-6">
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
          <ClerkAuthSection />

          {/* Hamburger button — mobile only */}
          <button
            type="button"
            aria-label="navegación"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="sm:hidden flex flex-col justify-center items-center w-8 h-8 gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
          >
            <span
              className={cn(
                "block w-5 h-px bg-current transition-transform duration-150",
                menuOpen && "translate-y-[7px] rotate-45"
              )}
            />
            <span
              className={cn(
                "block w-5 h-px bg-current transition-opacity duration-150",
                menuOpen && "opacity-0"
              )}
            />
            <span
              className={cn(
                "block w-5 h-px bg-current transition-transform duration-150",
                menuOpen && "-translate-y-[7px] -rotate-45"
              )}
            />
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      <nav
        id="mobile-menu"
        aria-hidden={!menuOpen}
        className={cn(
          "sm:hidden border-t border-border bg-background/95 backdrop-blur-sm overflow-hidden transition-[max-height,opacity] duration-200",
          menuOpen ? "max-h-48 opacity-100" : "max-h-0 opacity-0 pointer-events-none border-t-0"
        )}
        style={{ transitionTimingFunction: "cubic-bezier(0.23,1,0.32,1)" }}
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
            tabIndex={menuOpen ? undefined : -1}
            onClick={() => setMenuOpen(false)}
            className={cn(
              "block px-4 py-3 text-xs font-mono transition-interactive hover:text-emerald-400 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              pathname === link.href ? "text-emerald-400" : "text-muted-foreground"
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
