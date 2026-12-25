import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { celebrate, stopCelebrations } from "@/lib/celebrate";
import type { Award } from "@/lib/coins/use-coins";
import { playWinSong } from "@/lib/sounds";
import { isPerfect, type QuizOutcome } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { AwardBanner } from "./AwardBanner";

type RoundResultsProps = {
  outcomes: QuizOutcome[];
  award: Award;
  /** Answers to look at again (shown under "Let's remember these:"). */
  review?: ReactNode[];
  onPlayAgain: () => void;
  onChangeGame: () => void;
  changeLabel?: string;
};

const PARTY_EMOJI = ["🎉", "🎊", "⭐", "🌈", "🎈"];
const PERFECT_EMOJI = ["🏆", "⭐", "🎉", "🎊", "🌟"];

const OUTCOME_LOOK: Record<QuizOutcome, { dot: string; mark: string; label: string }> = {
  "first-try": { dot: "bg-emerald-400", mark: "★", label: "First try" },
  "second-try": { dot: "bg-amber-400", mark: "✓", label: "Second try" },
  revealed: { dot: "bg-muted-foreground/30", mark: "•", label: "Shown" },
};

/** End-of-round screen: a party, the score, and answers to remember. */
export function RoundResults({ outcomes, award, review = [], onPlayAgain, onChangeGame, changeLabel = "Change game" }: RoundResultsProps) {
  const perfect = isPerfect(outcomes);
  const firstTry = outcomes.filter((o) => o === "first-try").length;
  const emoji = perfect ? PERFECT_EMOJI : PARTY_EMOJI;

  // Finishing a round always gets a party; a perfect round gets a longer one.
  useEffect(() => {
    const stopParty = celebrate("party", { emoji, durationMs: perfect ? 5000 : 3500 });
    const stopSong = playWinSong();
    return () => {
      stopParty();
      stopSong();
      stopCelebrations();
    };
  }, [emoji, perfect]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center">
      <p aria-hidden className="flex gap-2 text-5xl sm:text-6xl">
        {emoji.map((e, i) => (
          <span key={i} className="motion-safe:animate-bounce" style={{ animationDelay: `${i * 120}ms` }}>
            {e}
          </span>
        ))}
      </p>

      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-bold sm:text-4xl">{perfect ? "Perfect score!" : "You did it!"}</h2>
        <p className="text-xl text-muted-foreground">
          {perfect
            ? `You got all ${outcomes.length} right on the first try!`
            : `${firstTry} of ${outcomes.length} right on the first try.`}
        </p>
      </div>

      <AwardBanner award={award} />

      <ol className="flex flex-wrap justify-center gap-2" aria-label="Your answers">
        {outcomes.map((outcome, i) => (
          <li
            key={i}
            title={`Question ${i + 1}: ${OUTCOME_LOOK[outcome].label}`}
            className={cn(OUTCOME_LOOK[outcome].dot, "grid size-10 place-items-center rounded-full text-lg font-bold text-white")}
          >
            <span aria-hidden>{OUTCOME_LOOK[outcome].mark}</span>
            <span className="sr-only">
              Question {i + 1}: {OUTCOME_LOOK[outcome].label}
            </span>
          </li>
        ))}
      </ol>

      {review.length > 0 && (
        <Card className="w-full gap-3 px-6 py-5 text-left">
          <h3 className="text-lg font-bold">Let&apos;s remember these:</h3>
          <ul className="flex flex-col gap-1 text-2xl font-bold tabular-nums">
            {review.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <Button size="lg" className="h-14 rounded-full text-xl font-bold sm:flex-1" onClick={onPlayAgain}>
          Play again
        </Button>
        <Button size="lg" variant="outline" className="h-14 rounded-full text-xl font-bold sm:flex-1" onClick={onChangeGame}>
          {changeLabel}
        </Button>
      </div>
    </div>
  );
}

/** Highlights the answer inside a review line, e.g. 7 + <Answer>3</Answer> = 10. */
export function Answer({ children }: { children: ReactNode }) {
  return <span className="rounded-lg bg-accent px-1.5 text-primary">{children}</span>;
}
