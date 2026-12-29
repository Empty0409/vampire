import {
  HUNTER_ECONOMY,
  HUNTERS,
  getGachaRate,
  getHunterRecruitCost,
  getHunterUpgradeCost,
  getHuntersByRarity,
  type HunterConfig,
  type HunterId,
  type HunterRarity,
} from "../config/hunters";

export interface OwnedHunter {
  hunterId: HunterId;
  stars: number;
  /** 本局累計招募與升級花費，供撤離返還計算。 */
  cumulativeCost: number;
  copies: number;
}

export type HunterCollection = Partial<Record<HunterId, OwnedHunter>>;

export interface GachaState {
  bounty: number;
  collection: HunterCollection;
}

export interface GachaResult {
  hunter: HunterConfig;
  rarity: HunterRarity;
  isNew: boolean;
  starsBefore: number;
  starsAfter: number;
  convertedToBounty: number;
}

export interface GachaPullResult {
  state: GachaState;
  results: GachaResult[];
  spent: number;
  error?: string;
}

/** 抽卡費用可在此調整；十連提供小幅折扣。 */
export const GACHA_CONFIG = {
  singleCost: 120,
  tenPullCost: 1080,
  maxStars: HUNTER_ECONOMY.maxStars,
  maxPullCount: 10,
  duplicateOverflowRefundRatio: 0.5,
} as const;

export function createInitialGachaState(startingBounty = 350): GachaState {
  return { bounty: Math.max(0, Math.floor(startingBounty)), collection: {} };
}

function rollRarity(random: () => number): HunterRarity {
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new Error("Random function must return a value between 0 and 1.");
  }
  const r = getGachaRate("R");
  const sr = getGachaRate("SR");
  if (value < r) return "R";
  if (value < r + sr) return "SR";
  return "SSR";
}

function pickHunter(rarity: HunterRarity, random: () => number): HunterConfig {
  const pool = getHuntersByRarity(rarity);
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new Error("Random function must return a value between 0 and 1.");
  }
  const index = Math.min(pool.length - 1, Math.floor(value * pool.length));
  const hunter = pool[index];
  if (!hunter) throw new Error(`No hunters configured for rarity ${rarity}.`);
  return hunter;
}

function resolveDuplicate(
  collection: HunterCollection,
  hunter: HunterConfig,
): { owned: OwnedHunter; result: Omit<GachaResult, "hunter" | "rarity"> } {
  const previous = collection[hunter.id];
  if (!previous) {
    const recruitCost = getHunterRecruitCost(hunter, 0);
    const owned: OwnedHunter = {
      hunterId: hunter.id,
      stars: 1,
      cumulativeCost: recruitCost,
      copies: 1,
    };
    return {
      owned,
      result: {
        isNew: true,
        starsBefore: 0,
        starsAfter: 1,
        convertedToBounty: 0,
      },
    };
  }

  const starsBefore = previous.stars;
  const copies = previous.copies + 1;
  if (previous.stars < GACHA_CONFIG.maxStars) {
    const nextStars = previous.stars + 1;
    const upgradeCost = getHunterUpgradeCost(hunter.rarity, Math.min(5, nextStars) as 2 | 3 | 4 | 5);
    const owned: OwnedHunter = {
      ...previous,
      stars: nextStars,
      copies,
      cumulativeCost: previous.cumulativeCost + upgradeCost,
    };
    return {
      owned,
      result: {
        isNew: false,
        starsBefore,
        starsAfter: nextStars,
        convertedToBounty: 0,
      },
    };
  }

  const refund = Math.floor(
    getHunterRecruitCost(hunter, GACHA_CONFIG.maxStars) *
      GACHA_CONFIG.duplicateOverflowRefundRatio,
  );
  return {
    owned: { ...previous, copies },
    result: {
      isNew: false,
      starsBefore,
      starsAfter: previous.stars,
      convertedToBounty: refund,
    },
  };
}

export function pullGacha(
  state: GachaState,
  count: 1 | 10 = 1,
  random: () => number = Math.random,
): GachaPullResult {
  const spent = count === 10 ? GACHA_CONFIG.tenPullCost : GACHA_CONFIG.singleCost;
  if (state.bounty < spent) {
    return {
      state,
      results: [],
      spent: 0,
      error: `賞金不足，需要 ${spent}。`,
    };
  }

  const collection: HunterCollection = { ...state.collection };
  const results: GachaResult[] = [];
  let overflowRefund = 0;

  for (let i = 0; i < count; i += 1) {
    const rarity = rollRarity(random);
    const hunter = pickHunter(rarity, random);
    const resolved = resolveDuplicate(collection, hunter);
    collection[hunter.id] = resolved.owned;
    overflowRefund += resolved.result.convertedToBounty;
    results.push({ hunter, rarity, ...resolved.result });
  }

  return {
    state: {
      bounty: state.bounty - spent + overflowRefund,
      collection,
    },
    results,
    spent,
  };
}

export function getOwnedHunterList(collection: HunterCollection): OwnedHunter[] {
  return Object.values(collection).filter((item): item is OwnedHunter => Boolean(item));
}

export function getOwnedHunter(collection: HunterCollection, id: HunterId): OwnedHunter | undefined {
  return collection[id];
}

export function getCollectionProgress(collection: HunterCollection): { owned: number; total: number } {
  return { owned: getOwnedHunterList(collection).length, total: Object.keys(HUNTERS).length };
}

export function spendBounty(state: GachaState, amount: number): GachaState | null {
  const cost = Math.max(0, Math.floor(amount));
  if (state.bounty < cost) return null;
  return { ...state, bounty: state.bounty - cost };
}

export function grantBounty(state: GachaState, amount: number): GachaState {
  return { ...state, bounty: state.bounty + Math.max(0, Math.floor(amount)) };
}
