import { useEffect } from "react";
import { AwardBanner } from "@/components/game/AwardBanner";
import { Button } from "@/components/ui/button";
import { celebrate, stopCelebrations } from "@/lib/celebrate";
import type { Award } from "@/lib/coins/use-coins";
import { playWinSong } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { isPerfect } from "../logic/round";
import type { Outcome } from "../logic/types";
import { OUTCOME_STYLES, plural } from "./styles";

type ResultsScreenProps = {
  countBy: number;
  sequence: number[];
  outcomes: Outcome[];
  award: Award;
  onPlayAgain: () => void;
  onChangeGame: () => void;
};

const PARTY_EMOJI = ["🎉", "🎊", "⭐", "🌈", "🎈"];
const PERFECT_EMOJI = ["🏆", "⭐", "🎉", "🎊", "🌟"];

export function ResultsScreen({ countBy, sequence, outcomes, award, onPlayAgain, onChangeGame }: ResultsScreenProps) {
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
        <h2 className="text-3xl font-bold sm:text-4xl">{perfect ? "Perfect counting!" : "You did it!"}</h2>
        <p className="text-xl text-muted-foreground">
          You counted by {plural(countBy)} all the way to {sequence.at(-1)}!
          {!perfect && ` ${firstTry} of ${outcomes.length} on the first try.`}
        </p>
      </div>

      <AwardBanner award={award} />

      <ol className="grid w-full grid-cols-6 gap-2" aria-label="Your numbers">
        {sequence.map((n, i) => (
          <li
            key={i}
            className={cn(
              OUTCOME_STYLES[outcomes[i]].cell,
              "grid h-12 place-items-center rounded-xl border-4 text-xl font-bold tabular-nums",
            )}
          >
            {n}
            <span className="sr-only">: {OUTCOME_STYLES[outcomes[i]].label}</span>
          </li>
        ))}
      </ol>

      {!perfect && (
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground" aria-hidden>
          {(Object.keys(OUTCOME_STYLES) as Outcome[]).map((o) => (
            <li key={o} className="flex items-center gap-1.5">
              <span className={cn(OUTCOME_STYLES[o].cell, "size-3.5 rounded border-2")} />
              {OUTCOME_STYLES[o].label}
            </li>
          ))}
        </ul>
      )}

      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <Button size="lg" className="h-14 rounded-full text-xl font-bold sm:flex-1" onClick={onPlayAgain}>
          Play again
        </Button>
        <Button size="lg" variant="outline" className="h-14 rounded-full text-xl font-bold sm:flex-1" onClick={onChangeGame}>
          Change number
        </Button>
      </div>
    </div>
  );
}
