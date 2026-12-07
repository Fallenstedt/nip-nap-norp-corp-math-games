import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-7xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-bold">Oops! That page doesn&apos;t add up.</h1>
      <Button asChild size="lg" className="rounded-full text-lg font-bold">
        <Link href="/">Go home</Link>
      </Button>
    </div>
  );
}
