import { Download, Gamepad2, House, Shirt, type LucideIcon } from "lucide-react";

type NavLink = { href: string; label: string; icon: LucideIcon };

/** The site's main links: in SiteHeader on wide screens, in MobileNav on phones. */
export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/dress-up", label: "Dress Up", icon: Shirt },
  { href: "/install", label: "Install", icon: Download },
];
