import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

type RoundHeaderProps = {
  /** e.g. "Question 3 of 10". */
  title: string;
  /** 0 to 1. */
  progress: number;
  /**
   * What's being played, e.g. "Make 10" — tapping it calls `onQuit` to go
   * back to setup. Leave both out for a game with no settings.
   */
  settingsLabel?: ReactNode;
  onQuit?: () => void;
};

export function RoundHeader({ title, progress, settingsLabel, onQuit }: RoundHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <p className="text-lg font-bold">{title}</p>
        {settingsLabel && onQuit && (
          <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={onQuit}>
            {settingsLabel}
            <span className="sr-only">: change game</span>
          </Button>
        )}
      </div>
      <Progress value={progress * 100} className="h-3" aria-label="Round progress" />
    </div>
  );
}
