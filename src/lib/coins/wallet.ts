/**
 * Coins for finishing rounds and what they buy, as pure functions. Saving them
 * and using them in React is in use-coins.ts.
 *
 * Every level pays on its own: once it has paid, it pays again COOLDOWN_MS
 * later. Other levels don't have to wait for it.
 */

/** Same ids as the levels in components/game/levels.ts. */
export type Difficulty = "easy" | "medium" | "hard";

/** Coins for one round. */
export const COINS_PER_ROUND: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

/**
 * Right answers a round needs to pay. Second tries count, answers the game had
 * to show don't. No round can be shorter than this.
 *
 * It's 8 because of Odd or Even and What Time Is It?: tapping at random gets 7
 * of 10 right in about 1 round out of 6, but 8 in only 1 out of 18.
 */
export const MIN_RIGHT_ANSWERS = 8;

/** How long a level waits before it pays again. */
export const COOLDOWN_MS = 24 * 60 * 60 * 1000;

/** What one level of one game pays. */
export type Reward = {
  /**
   * Different for every level, e.g. "coin-counter:easy". It's saved on the
   * player's device, so a level that gets a new id forgets it has paid.
   */
  id: string;
  difficulty: Difficulty;
};

/** Something that costs coins. */
export type ForSale = {
  /** Saved on the player's device: everyone who bought it loses it if it gets a new id. */
  id: string;
  /** 0 is free: everyone has it from the start. */
  price: number;
};

/**
 * Coins and what they bought are saved together, so buying is one write:
 * nobody can lose coins without getting the thing.
 */
export type Wallet = {
  /** Coins the player has now. */
  coins: number;
  /** When each reward last paid (ms since 1970), by reward id. */
  paidAt: Record<string, number>;
  /** Ids of the things the player bought. */
  owned: string[];
};

export const EMPTY_WALLET: Wallet = { coins: 0, paidAt: {}, owned: [] };

export function coinsFor(reward: Reward): number {
  return COINS_PER_ROUND[reward.difficulty];
}

/** How long until `reward` pays again: 0 when it's ready. */
export function msUntilReady(wallet: Wallet, reward: Reward, now: number): number {
  const paidAt = wallet.paidAt[reward.id];
  // Paid "in the future" means the device's clock has been moved back since.
  // Without this check the level would stay locked until the clock caught up.
  if (paidAt === undefined || paidAt > now) return 0;
  return Math.max(0, paidAt + COOLDOWN_MS - now);
}

/** The wallet after `reward` pays: the same one if it isn't ready yet. */
export function collect(wallet: Wallet, reward: Reward, now: number): Wallet {
  if (msUntilReady(wallet, reward, now) > 0) return wallet;
  return {
    ...wallet,
    coins: wallet.coins + coinsFor(reward),
    paidAt: { ...wallet.paidAt, [reward.id]: now },
  };
}

export function owns(wallet: Wallet, { id, price }: ForSale): boolean {
  return price === 0 || wallet.owned.includes(id);
}

/** The wallet after buying `thing`: the same one if it costs too much or the player has it already. */
export function buy(wallet: Wallet, thing: ForSale): Wallet {
  if (owns(wallet, thing) || wallet.coins < thing.price) return wallet;
  return { ...wallet, coins: wallet.coins - thing.price, owned: [...wallet.owned, thing.id] };
}

/** Reads a saved wallet. A missing or damaged one starts empty. */
export function parseWallet(saved: string | null): Wallet {
  if (saved === null) return EMPTY_WALLET;
  try {
    // Wallets saved before there was anything to buy have no `owned`.
    const data: unknown = { owned: [], ...JSON.parse(saved) };
    return isWallet(data) ? data : EMPTY_WALLET;
  } catch {
    return EMPTY_WALLET;
  }
}

function isWallet(data: unknown): data is Wallet {
  if (typeof data !== "object" || data === null) return false;
  const { coins, paidAt, owned } = data as Partial<Record<keyof Wallet, unknown>>;
  return (
    Number.isInteger(coins) &&
    typeof paidAt === "object" &&
    paidAt !== null &&
    Object.values(paidAt).every(Number.isFinite) &&
    Array.isArray(owned) &&
    owned.every((id) => typeof id === "string")
  );
}

const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;

/** "1 coin" or "3 coins". */
export function formatCoins(coins: number): string {
  return count(coins, "coin");
}

/** "24 hours", "1 hour" or "12 minutes". Rounds up, so nobody comes back too early. */
export function formatWait(minutes: number): string {
  return minutes >= 60 ? count(Math.ceil(minutes / 60), "hour") : count(minutes, "minute");
}
