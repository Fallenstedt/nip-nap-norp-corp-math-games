import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="border-b-4 border-brand-sunshine bg-primary text-primary-foreground shadow-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold">
          <Image src={site.logo} alt="" width={44} height={44} priority className="size-11 shrink-0 drop-shadow-sm" />
          <span className="hidden sm:inline">{site.name}</span>
          <span className="sm:hidden">{site.shortName}</span>
        </Link>
        <ul className="flex gap-1">
          <li>
            <Button asChild variant="ghost" className="text-lg font-semibold hover:bg-white/15 hover:text-primary-foreground">
              <Link href="/">Home</Link>
            </Button>
          </li>
          <li>
            <Button asChild variant="ghost" className="text-lg font-semibold hover:bg-white/15 hover:text-primary-foreground">
              <Link href="/games">Games</Link>
            </Button>
          </li>
          <li>
            <Button asChild variant="ghost" className="text-lg font-semibold hover:bg-white/15 hover:text-primary-foreground">
              <Link href="/install">Install</Link>
            </Button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
