"use client";

import Image from "next/image";
import Link from "next/link";
import { CoinBalance } from "@/components/CoinBalance";
import { useVisibleNavLinks } from "@/components/nav-links";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export function SiteHeader() {
  const navLinks = useVisibleNavLinks();

  return (
    <header className="border-b-4 border-brand-sunshine bg-primary text-primary-foreground shadow-md">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-2">
        <Link href="/" className="mr-auto flex items-center gap-2 text-xl font-bold">
          <Image src={site.logo} alt="" width={44} height={44} priority className="size-11 shrink-0 drop-shadow-sm" />
          <span className="hidden lg:inline">{site.name}</span>
          <span className="lg:hidden">{site.shortName}</span>
        </Link>
        {/* Phones have these links in MobileNav. */}
        <nav aria-label="Main" className="hidden sm:block">
          <ul className="flex gap-1">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Button
                  asChild
                  variant="ghost"
                  className="px-2 text-lg font-semibold hover:bg-white/15 hover:text-primary-foreground md:px-4"
                >
                  <Link href={href}>{label}</Link>
                </Button>
              </li>
            ))}
          </ul>
        </nav>
        <CoinBalance />
      </div>
    </header>
  );
}
