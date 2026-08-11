"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  const menuRef = useRef<HTMLDivElement>(null);
  const prevPathname = useRef(pathname);

  // Close menu when route changes (no effect dependency needed)
  if (prevPathname.current !== pathname) {
    prevPathname.current = pathname;
    if (menuOpen) setMenuOpen(false);
  }

  // Close menu when clicking outside
  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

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
                "text-xs font-mono transition-colors duration-150 hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm",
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
            className="sm:hidden text-muted-foreground hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm transition-colors duration-150"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <ClerkAuthSection />
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div
          id="mobile-menu"
          ref={menuRef}
          className="sm:hidden border-t border-border bg-background/95 backdrop-blur-sm"
        >
          <nav className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "text-xs font-mono py-2 transition-colors duration-150 hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm",
                  pathname === link.href ? "text-emerald-400" : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
