"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useVisibleNavLinks } from "@/components/nav-links";
import { cn } from "@/lib/utils";

/**
 * The main links as a bar along the bottom of the screen, for phones. Wider
 * screens have them in SiteHeader.
 *
 * Game pages don't get the bar: it would sit right under the number pad, where
 * a stray tap would leave the game and lose the round. They have a back button.
 */
export function MobileNav() {
  const pathname = usePathname();
  const navLinks = useVisibleNavLinks();
  if (pathname.startsWith("/games/")) return null;

  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-40 border-t-4 border-brand-sunshine bg-primary pb-[env(safe-area-inset-bottom)] text-primary-foreground sm:hidden"
    >
      <ul className="flex gap-1 p-1.5">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const current = pathname === href;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-base leading-none font-semibold outline-none focus-visible:ring-4 focus-visible:ring-brand-sunshine",
                  current && "bg-brand-cream text-primary",
                )}
              >
                <Icon aria-hidden className="size-6" strokeWidth={2.5} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
