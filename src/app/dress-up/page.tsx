import type { Metadata } from "next";
import { DressUpGame } from "@/games/dress-up";

export const metadata: Metadata = {
  title: "Dress up Bill",
  description: "Spend your coins on hats, poses and places for Bill.",
};

export default function DressUpPage() {
  return (
    // Small screens need the space for Bill: no title, and closer to the header.
    <div className="flex flex-col gap-2 max-sm:-mt-4 sm:short:-mt-6">
      <h1 className="text-3xl font-bold max-sm:sr-only short:sr-only">Dress up Bill</h1>
      <DressUpGame />
    </div>
  );
}
