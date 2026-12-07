import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto py-6 text-center text-sm text-muted-foreground">
      {site.name} · Made for curious young mathematicians
    </footer>
  );
}
