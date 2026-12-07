import { Delete } from "lucide-react";
import { Button } from "@/components/ui/button";

type NumberPadProps = {
  disabled: boolean;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onClear: () => void;
};

const DIGIT_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

const KEY_CLASS = "h-12 rounded-2xl text-3xl font-bold sm:h-16 md:h-20 md:text-4xl";

/** Number keys are white so they stand out from the cream page. */
const DIGIT_KEY_CLASS = `${KEY_CLASS} bg-white`;

/** Big on-screen number keys, so no phone keyboard pops up over the game. */
export function NumberPad({ disabled, onDigit, onBackspace, onClear }: NumberPadProps) {
  return (
    <div className="grid grid-cols-3 gap-2 md:gap-3" role="group" aria-label="Number pad">
      {DIGIT_ROWS.flat().map((digit) => (
        <Button key={digit} variant="outline" className={DIGIT_KEY_CLASS} disabled={disabled} onClick={() => onDigit(digit)}>
          {digit}
        </Button>
      ))}
      <Button variant="secondary" className={KEY_CLASS} disabled={disabled} onClick={onClear} aria-label="Clear">
        <span className="text-xl">Clear</span>
      </Button>
      <Button variant="outline" className={DIGIT_KEY_CLASS} disabled={disabled} onClick={() => onDigit("0")}>
        0
      </Button>
      <Button variant="secondary" className={KEY_CLASS} disabled={disabled} onClick={onBackspace} aria-label="Delete">
        <Delete className="size-7" />
      </Button>
    </div>
  );
}
