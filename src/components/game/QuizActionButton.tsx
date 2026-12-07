import { Button } from "@/components/ui/button";
import { canAnswer, isLastQuestion, type QuizState } from "@/lib/quiz";

type QuizActionButtonProps = {
  state: QuizState;
  onClick: () => void;
  /** Label while answering. Choice games pass e.g. "Pick an answer" with canCheck false. */
  checkLabel?: string;
  /** Whether there's something to check right now. */
  canCheck: boolean;
};

/** The big button under the answer: Check → Next → See my score. */
export function QuizActionButton({ state, onClick, checkLabel = "Check ✓", canCheck }: QuizActionButtonProps) {
  const answering = canAnswer(state);
  return (
    <Button
      size="lg"
      className="h-16 rounded-2xl text-2xl font-bold shadow-md short:h-14 md:h-20 md:text-3xl"
      disabled={answering && !canCheck}
      onClick={onClick}
    >
      {answering ? checkLabel : isLastQuestion(state) ? "See my score" : "Next →"}
    </Button>
  );
}
