import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

type PlayLayoutProps = {
  header: ReactNode;
  /** The question, inside the main card. */
  children: ReactNode;
  /** Feedback line under the question (read out by screen readers). */
  feedback: string;
  /** Number pad / answer buttons. Beside the card on wide screens, under it on narrow ones. */
  controls: ReactNode;
};

export function PlayLayout({ header, children, feedback, controls }: PlayLayoutProps) {
  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-2 lg:items-center lg:gap-10">
      <section className="flex flex-col gap-3 sm:gap-4">
        {header}
        <Card className="items-center gap-2 px-4 py-4 sm:gap-4 sm:py-8">
          {children}
          <p aria-live="polite" className="min-h-8 text-center text-xl font-semibold">
            {feedback}
          </p>
        </Card>
      </section>
      <section className="mx-auto flex w-full max-w-sm flex-col gap-2 sm:gap-3 md:max-w-md">{controls}</section>
    </div>
  );
}
