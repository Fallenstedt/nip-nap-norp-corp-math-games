/** Clock times and the "which time is it?" questions built from them. */
import type { LevelId } from "@/components/game/levels";
import { randomInt, shuffle, uniqueItems, type Random } from "@/lib/random";
import { CHOICE_COUNT, LEVELS, QUESTIONS_PER_ROUND } from "./config";

/** hour is 1–12, minute is 0–59. */
export type Time = { hour: number; minute: number };

export type Question = {
  time: Time;
  /** Formatted times to pick from, one of them right. */
  choices: string[];
};

/** "3:05". */
export function formatTime({ hour, minute }: Time): string {
  return `${hour}:${String(minute).padStart(2, "0")}`;
}

const nextHour = (hour: number) => (hour % 12) + 1;
const prevHour = (hour: number) => ((hour + 10) % 12) + 1;

/** How you'd say it: "3 o'clock", "half past 3", "quarter to 4", or "3:25". */
export function sayTime(time: Time): string {
  const { hour, minute } = time;
  if (minute === 0) return `${hour} o'clock`;
  if (minute === 15) return `quarter past ${hour}`;
  if (minute === 30) return `half past ${hour}`;
  if (minute === 45) return `quarter to ${nextHour(hour)}`;
  return formatTime(time);
}

/** Angles in degrees clockwise from 12, for drawing the hands. */
export function handAngles({ hour, minute }: Time): { hour: number; minute: number } {
  return { hour: ((hour % 12) + minute / 60) * 30, minute: minute * 6 };
}

export function randomTime(level: LevelId, random: Random = Math.random): Time {
  const step = LEVELS[level].minuteStep;
  return { hour: randomInt(1, 12, random), minute: randomInt(0, 60 / step - 1, random) * step };
}

/**
 * Wrong answers kids really give: the hour next door (the hour hand sits
 * between two numbers), and the hands swapped. Random times fill any gaps.
 */
export function trickyTimes({ hour, minute }: Time): Time[] {
  const tricky: Time[] = [
    { hour: nextHour(hour), minute },
    { hour: prevHour(hour), minute },
  ];
  // Hands swapped: read the minute hand as the hour and the hour hand as minutes.
  const swappedHour = minute === 0 ? 12 : minute / 5;
  if (Number.isInteger(swappedHour)) tricky.push({ hour: swappedHour, minute: (hour % 12) * 5 });
  return tricky;
}

export function generateQuestion(level: LevelId, random: Random = Math.random): Question {
  const time = randomTime(level, random);
  const answer = formatTime(time);
  const wrong = new Set<string>();
  for (const t of shuffle(trickyTimes(time), random)) {
    if (wrong.size < CHOICE_COUNT - 1 && formatTime(t) !== answer) wrong.add(formatTime(t));
  }
  while (wrong.size < CHOICE_COUNT - 1) {
    const t = formatTime(randomTime(level, random));
    if (t !== answer) wrong.add(t);
  }
  return { time, choices: shuffle([answer, ...wrong], random) };
}

export function generateRound(level: LevelId, count = QUESTIONS_PER_ROUND, random: Random = Math.random): Question[] {
  return uniqueItems(count, () => generateQuestion(level, random), (q) => formatTime(q.time));
}
