import { useEffect } from "react";
import { AwardBanner } from "@/components/game/AwardBanner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { celebrate, stopCelebrations } from "@/lib/celebrate";
import type { Award } from "@/lib/coins/use-coins";
import { playWinSong } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { OPERATIONS } from "../logic/config";
import { isPerfect } from "../logic/round";
import type { Outcome, Question, Slot } from "../logic/types";

type ResultsScreenProps = {
  questions: Question[];
  outcomes: Outcome[];
  award: Award;
  onPlayAgain: () => void;
  onChangeGame: () => void;
};

const PARTY_EMOJI = ["🎉", "🎊", "⭐", "🌈", "🎈"];
const PERFECT_EMOJI = ["🏆", "⭐", "🎉", "🎊", "🌟"];

const OUTCOME_STYLES: Record<Outcome, { dot: string; mark: string; label: string }> = {
  "first-try": { dot: "bg-emerald-400", mark: "★", label: "First try" },
  "second-try": { dot: "bg-amber-400", mark: "✓", label: "Second try" },
  revealed: { dot: "bg-muted-foreground/30", mark: "•", label: "Shown" },
};

export function ResultsScreen({ questions, outcomes, award, onPlayAgain, onChangeGame }: ResultsScreenProps) {
  const perfect = isPerfect(outcomes);
  const firstTry = outcomes.filter((o) => o === "first-try").length;
  const toPractice = questions.filter((_, i) => outcomes[i] !== "first-try");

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
            title={`Question ${i + 1}: ${OUTCOME_STYLES[outcome].label}`}
            className={cn(
              OUTCOME_STYLES[outcome].dot,
              "grid size-10 place-items-center rounded-full text-lg font-bold text-white",
            )}
          >
            <span aria-hidden>{OUTCOME_STYLES[outcome].mark}</span>
            <span className="sr-only">
              Question {i + 1}: {OUTCOME_STYLES[outcome].label}
            </span>
          </li>
        ))}
      </ol>

      {toPractice.length > 0 && (
        <Card className="w-full gap-3 px-6 py-5 text-left">
          <h3 className="text-lg font-bold">Let&apos;s remember these:</h3>
          <ul className="flex flex-col gap-1 text-2xl font-bold tabular-nums">
            {toPractice.map((q, i) => (
              <li key={i}>
                <SolvedEquation question={q} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <Button size="lg" className="h-14 rounded-full text-xl font-bold sm:flex-1" onClick={onPlayAgain}>
          Play again
        </Button>
        <Button size="lg" variant="outline" className="h-14 rounded-full text-xl font-bold sm:flex-1" onClick={onChangeGame}>
          Change game
        </Button>
      </div>
    </div>
  );
}

/** e.g. "3 + 4 = 7" with the mystery number highlighted. */
function SolvedEquation({ question }: { question: Question }) {
  const num = (slot: Slot) => (
    <span className={cn(slot === question.hidden && "rounded-lg bg-accent px-1.5 text-primary")}>{question[slot]}</span>
  );
  return (
    <>
      {num("left")} {OPERATIONS[question.operation].symbol} {num("right")} = {num("result")}
    </>
  );
}
