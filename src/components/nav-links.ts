"use client";

import { Download, Gamepad2, House, Shirt, type LucideIcon } from "lucide-react";
import { useIsStandalone } from "@/lib/install/use-is-standalone";

type NavLink = { href: string; label: string; icon: LucideIcon; hideWhenInstalled?: boolean };

/** The site's main links: in SiteHeader on wide screens, in MobileNav on phones. */
export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/dress-up", label: "Dress Up", icon: Shirt },
  // Nothing left to do here once the app is already installed.
  { href: "/install", label: "Install", icon: Download, hideWhenInstalled: true },
];

/** NAV_LINKS, minus anything pointless once Math Games is already installed. */
export function useVisibleNavLinks(): NavLink[] {
  const isStandalone = useIsStandalone();
  return isStandalone ? NAV_LINKS.filter((link) => !link.hideWhenInstalled) : NAV_LINKS;
}
