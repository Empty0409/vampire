
/* ============================================================
 * 夜幕獵人：都市防線
 * Game Data Configuration
 *
 * File: src/config/gameData.ts
 * Technology: Vite + TypeScript + HTML5 Canvas
 *
 * Contains:
 * 1. Initial game resources
 * 2. Defense line configuration
 * 3. Vampire enemy definitions
 * 4. Standard Wave 1-10 configuration
 * 5. Endless Blood Night generation
 * 6. Special Frenzy configuration
 * 7. Endless Boss generation
 * 8. Roguelike global modifiers
 * 9. Game data helper functions
 * ============================================================ */


/* ============================================================
 * 1. BASIC TYPES
 * ============================================================ */

export type EnemyId =
  | "night_stalker"
  | "blood_bat"
  | "scarlet_knight"
  | "blood_priest"
  | "scarlet_prince"
  | "first_ancestor";

export type EnemyCategory =
  | "normal"
  | "elite"
  | "boss";

export type WaveMode =
  | "standard"
  | "endless";

export type EnemyDamageType =
  | "physical"
  | "magic"
  | "true"
  | "holy"
  | "fire"
  | "ice"
  | "electric"
  | "sonic"
  | "shadow";

export type VampireAbilityType =
  | "aura_healing"
  | "knockback_immunity"
  | "reverse_immunity"
  | "rewind_immunity"
  | "freeze_immunity"
  | "time_stop_resistance"
  | "hp_threshold_dash"
  | "daylight_suppression";

export type RoguelikeId =
  | "blood_moon_sacrifice"
  | "divine_whispers"
  | "saint_mark_resonance"
  | "silver_bullet_overload"
  | "night_fog"
  | "eternal_frost"
  | "greedy_bounty"
  | "forbidden_overclock"
  | "sanctuary_repair"
  | "hellfire_and_poison";


/* ============================================================
 * 2. INITIAL GAME RESOURCES
 * ============================================================ */

export interface InitialGameResources {
  /** 起始賞金 */
  startingBounty: number;

  /** 初始防線生命值 */
  startingDefenseHp: number;

  /** 防線最大生命值 */
  maxDefenseHp: number;

  /** 提前呼叫下一波最低獎勵 */
  earlyWaveMinReward: number;

  /** 提前呼叫下一波最高獎勵 */
  earlyWaveMaxReward: number;

  /** 提前呼叫後，全場技能冷卻縮短秒數 */
  earlyWaveCooldownReduction: number;
}


/**
 * 初始遊戲資源。
 */
export const INITIAL_GAME_RESOURCES: InitialGameResources = {
  startingBounty: 350,

  startingDefenseHp: 20,

  maxDefenseHp: 20,

  earlyWaveMinReward: 15,

  earlyWaveMaxReward: 40,

  earlyWaveCooldownReduction: 3,
};


/* ============================================================
 * 3. DEFENSE LINE CONFIGURATION
 * ============================================================ */

export interface DefenseDamageConfig {
  normalEnemy: number;

  scarletPrince: number;

  firstAncestor: number;
}


/**
 * 防線受損設定。
 */
export const DEFENSE_CONFIG = {
  startingHp: 20,

  maxHp: 20,

  absoluteMaxHp: 30,

  damage: {
    normalEnemy: 1,

    scarletPrince: 3,

    firstAncestor: 10,
  } satisfies DefenseDamageConfig,

  /** 是否允許生命值突破原始上限 */
  allowOverheal: true,

  /** 生命值突破上限 */
  overhealCap: 30,
} as const;


/**
 * 取得敵人突破防線時造成的傷害。
 */
export function getDefenseDamage(
  enemyId: EnemyId
): number {
  switch (enemyId) {
    case "scarlet_prince":
      return DEFENSE_CONFIG.damage.scarletPrince;

    case "first_ancestor":
      return DEFENSE_CONFIG.damage.firstAncestor;

    default:
      return DEFENSE_CONFIG.damage.normalEnemy;
  }
}


/* ============================================================
 * 4. EARLY WAVE CONFIGURATION
 * ============================================================ */

export interface EarlyWaveConfig {
  minReward: number;

  maxReward: number;

  cooldownReduction: number;

  /** 是否縮短全場獵人儀式冷卻 */
  affectsRitualCooldown: boolean;

  /** 是否縮短全場獵人聖痕冷卻 */
  affectsSaintMarkCooldown: boolean;
}


/**
 * 提前呼叫下一波。
 */
export const EARLY_WAVE_CONFIG: EarlyWaveConfig = {
  minReward: 15,

  maxReward: 40,

  cooldownReduction: 3,

  affectsRitualCooldown: true,

  affectsSaintMarkCooldown: true,
};


/**
 * 取得提前呼叫獎勵。
 *
 * amount 為玩家選擇的獎勵金額。
 * 必須介於 15～40。
 */
export function getEarlyWaveReward(
  amount: number
): number {
  if (
    !Number.isFinite(amount) ||
    amount < EARLY_WAVE_CONFIG.minReward ||
    amount > EARLY_WAVE_CONFIG.maxReward
  ) {
    throw new Error(
      `Early wave reward must be between ${
        EARLY_WAVE_CONFIG.minReward
      } and ${EARLY_WAVE_CONFIG.maxReward}.`
    );
  }

  return Math.floor(amount);
}


/* ============================================================
 * 5. VAMPIRE ENEMY TYPE DEFINITIONS
 * ============================================================ */

export interface EnemyStats {
  /** 移動速度 px/s */
  speed: number;

  /** 護甲減傷比例 */
  armor: number;

  /** 基礎生命值 */
  baseHp: number;

  /** 基礎擊殺賞金 */
  bounty: number;
}


export interface EnemySpecialAbility {
  type: VampireAbilityType;

  description: string;

  /** 觸發間隔 */
  interval?: number;

  /** 技能作用範圍 */
  radius?: number;

  /** 回血比例 */
  healMaxHpRatio?: number;

  /** 觸發生命值比例 */
  hpThreshold?: number;

  /** 衝刺持續時間 */
  duration?: number;

  /** 衝刺速度倍率 */
  speedMultiplier?: number;

  /** 時停期間移動速度降低比例 */
  timeStopSlow?: number;

  /** 不受影響的狀態 */
  immuneEffects?: string[];

  /** 受限制的特殊領域 */
  disabledInside?: string[];
}


export interface VampireEnemyConfig {
  id: EnemyId;

  name: string;

  category: EnemyCategory;

  description: string;

  stats: EnemyStats;

  /** 失守防線時造成的傷害 */
  defenseDamage: number;

  /** 是否為 Boss */
  isBoss: boolean;

  /** 特殊能力 */
  abilities: EnemySpecialAbility[];

  /** 像素造型代號 */
  spriteId: string;

  /** 可選外部圖片 */
  portraitUrl?: string;
}


/* ============================================================
 * 6. VAMPIRE ENEMY DEFINITIONS
 * ============================================================ */

export const ENEMIES: Record<EnemyId, VampireEnemyConfig> = {


  /* ----------------------------------------------------------
   * 01. 夜行者
   * ---------------------------------------------------------- */

  night_stalker: {
    id: "night_stalker",

    name: "夜行者",

    category: "normal",

    description:
      "最常見的低階吸血鬼，具有穩定的移動速度與基礎戰鬥能力。",

    stats: {
      speed: 65,
      armor: 0,
      baseHp: 120,
      bounty: 12,
    },

    defenseDamage: 1,

    isBoss: false,

    abilities: [],

    spriteId: "enemy_night_stalker",
  },


  /* ----------------------------------------------------------
   * 02. 血蝠群
   * ---------------------------------------------------------- */

  blood_bat: {
    id: "blood_bat",

    name: "血蝠群",

    category: "normal",

    description:
      "以高速飛行接近防線，生命值與防禦力較低。",

    stats: {
      speed: 125,
      armor: 0,
      baseHp: 75,
      bounty: 10,
    },

    defenseDamage: 1,

    isBoss: false,

    abilities: [],

    spriteId: "enemy_blood_bat",
  },


  /* ----------------------------------------------------------
   * 03. 猩紅騎士
   * ---------------------------------------------------------- */

  scarlet_knight: {
    id: "scarlet_knight",

    name: "猩紅騎士",

    category: "elite",

    description:
      "身披猩紅重甲的吸血鬼騎士，具有高護甲與高生命值。",

    stats: {
      speed: 45,
      armor: 0.50,
      baseHp: 360,
      bounty: 25,
    },

    defenseDamage: 1,

    isBoss: false,

    abilities: [],

    spriteId: "enemy_scarlet_knight",
  },


  /* ----------------------------------------------------------
   * 04. 血族祭司
   * ---------------------------------------------------------- */

  blood_priest: {
    id: "blood_priest",

    name: "血族祭司",

    category: "elite",

    description:
      "使用血族秘術治療周圍友軍，人工白晝會使其治療能力失效。",

    stats: {
      speed: 60,
      armor: 0.15,
      baseHp: 240,
      bounty: 22,
    },

    defenseDamage: 1,

    isBoss: false,

    abilities: [
      {
        type: "aura_healing",

        description:
          "每 4 秒為周圍 100px 內友軍回復最大生命值的 8%。",

        interval: 4,

        radius: 100,

        healMaxHpRatio: 0.08,

        disabledInside: [
          "artificial_daylight",
        ],
      },
    ],

    spriteId: "enemy_blood_priest",
  },


  /* ----------------------------------------------------------
   * 05. 猩紅親王
   * ---------------------------------------------------------- */

  scarlet_prince: {
    id: "scarlet_prince",

    name: "猩紅親王",

    category: "boss",

    description:
      "統御血族的高階親王，能抵抗多種控制效果，並在生命值下降時發動高速衝刺。",

    stats: {
      speed: 35,
      armor: 0.40,
      baseHp: 3500,
      bounty: 150,
    },

    defenseDamage: 3,

    isBoss: true,

    abilities: [
      {
        type: "knockback_immunity",

        description: "免疫擊退。",
      },
      {
        type: "reverse_immunity",

        description: "免疫逆行。",
      },
      {
        type: "rewind_immunity",

        description: "免疫時間回溯。",
      },
      {
        type: "freeze_immunity",

        description: "免疫完全凍結。",
      },
      {
        type: "time_stop_resistance",

        description:
          "受到永恆時停影響時，改為降低 70% 移動速度。",

        timeStopSlow: 0.70,
      },
      {
        type: "hp_threshold_dash",

        description:
          "每損失 25% 最大生命值，觸發一次 2 秒加速衝刺。",

        hpThreshold: 0.25,

        duration: 2,

        speedMultiplier: 2,
      },
    ],

    spriteId: "boss_scarlet_prince",
  },


  /* ----------------------------------------------------------
   * 06. 夜之始祖
   * ---------------------------------------------------------- */

  first_ancestor: {
    id: "first_ancestor",

    name: "夜之始祖",

    category: "boss",

    description:
      "血族最古老的始祖，擁有極高生命值與強大的控制抗性。",

    stats: {
      speed: 35,
      armor: 0.40,
      baseHp: 12000,
      bounty: 300,
    },

    defenseDamage: 10,

    isBoss: true,

    abilities: [
      {
        type: "knockback_immunity",

        description: "免疫擊退。",
      },
      {
        type: "reverse_immunity",

        description: "免疫逆行。",
      },
      {
        type: "rewind_immunity",

        description: "免疫時間回溯。",
      },
      {
        type: "freeze_immunity",

        description: "免疫完全凍結。",
      },
      {
        type: "time_stop_resistance",

        description:
          "受到永恆時停影響時，改為降低 70% 移動速度。",

        timeStopSlow: 0.70,
      },
      {
        type: "hp_threshold_dash",

        description:
          "每損失 25% 最大生命值，觸發一次 2 秒加速衝刺。",

        hpThreshold: 0.25,

        duration: 2,

        speedMultiplier: 2,
      },
    ],

    spriteId: "boss_first_ancestor",
  },
};


/* ============================================================
 * 7. ENEMY STAT HELPERS
 * ============================================================ */


/**
 * 取得敵人設定。
 */
export function getEnemyConfig(
  enemyId: EnemyId
): VampireEnemyConfig {
  return ENEMIES[enemyId];
}


/**
 * 取得敵人護甲減傷比例。
 */
export function getEnemyArmor(
  enemyId: EnemyId
): number {
  return ENEMIES[enemyId].stats.armor;
}


/**
 * 取得敵人有效移動速度。
 */
export function getEnemySpeed(
  enemyId: EnemyId
): number {
  return ENEMIES[enemyId].stats.speed;
}


/**
 * 取得敵人基礎生命值。
 */
export function getEnemyBaseHp(
  enemyId: EnemyId
): number {
  return ENEMIES[enemyId].stats.baseHp;
}


/**
 * 取得敵人基礎賞金。
 */
export function getEnemyBaseBounty(
  enemyId: EnemyId
): number {
  return ENEMIES[enemyId].stats.bounty;
}


/* ============================================================
 * 8. STANDARD WAVE TYPE DEFINITIONS
 * ============================================================ */

export interface WaveEnemyGroup {
  enemyId: EnemyId;

  count: number;
}


export interface StandardWaveConfig {
  wave: number;

  name: string;

  description: string;

  enemies: WaveEnemyGroup[];

  /** 是否包含 Boss */
  hasBoss: boolean;

  /** Boss 生成時間，可交由波次管理器設定 */
  bossSpawnDelay?: number;

  /** 波次結束額外獎勵 */
  clearBonus?: number;
}


/* ============================================================
 * 9. STANDARD WAVE 1-10
 * ============================================================ */

export const STANDARD_WAVES: StandardWaveConfig[] = [

  /* ----------------------------------------------------------
   * WAVE 1
   * ---------------------------------------------------------- */

  {
    wave: 1,

    name: "夜幕初臨",

    description:
      "第一批夜行者開始接近都市防線。",

    enemies: [
      {
        enemyId: "night_stalker",
        count: 12,
      },
    ],

    hasBoss: false,
  },


  /* ----------------------------------------------------------
   * WAVE 2
   * ---------------------------------------------------------- */

  {
    wave: 2,

    name: "血蝠來襲",

    description:
      "高速血蝠混入夜行者群中。",

    enemies: [
      {
        enemyId: "night_stalker",
        count: 16,
      },
      {
        enemyId: "blood_bat",
        count: 4,
      },
    ],

    hasBoss: false,
  },


  /* ----------------------------------------------------------
   * WAVE 3
   * ---------------------------------------------------------- */

  {
    wave: 3,

    name: "猩紅疾襲",

    description:
      "大量血蝠開始高速衝擊防線。",

    enemies: [
      {
        enemyId: "blood_bat",
        count: 16,
      },
      {
        enemyId: "night_stalker",
        count: 8,
      },
    ],

    hasBoss: false,
  },


  /* ----------------------------------------------------------
   * WAVE 4
   * ---------------------------------------------------------- */

  {
    wave: 4,

    name: "重甲先鋒",

    description:
      "猩紅騎士加入戰場，正面防線受到威脅。",

    enemies: [
      {
        enemyId: "scarlet_knight",
        count: 5,
      },
      {
        enemyId: "night_stalker",
        count: 12,
      },
    ],

    hasBoss: false,
  },


  /* ----------------------------------------------------------
   * WAVE 5
   * ---------------------------------------------------------- */

  {
    wave: 5,

    name: "猩紅親王降臨",

    description:
      "猩紅親王親自率領騎士與血蝠進攻。",

    enemies: [
      {
        enemyId: "scarlet_prince",
        count: 1,
      },
      {
        enemyId: "scarlet_knight",
        count: 3,
      },
      {
        enemyId: "blood_bat",
        count: 8,
      },
    ],

    hasBoss: true,

    bossSpawnDelay: 3,
  },


  /* ----------------------------------------------------------
   * WAVE 6
   * ---------------------------------------------------------- */

  {
    wave: 6,

    name: "血族儀式",

    description:
      "血族祭司加入戰場，開始治療附近的血族士兵。",

    enemies: [
      {
        enemyId: "blood_priest",
        count: 4,
      },
      {
        enemyId: "scarlet_knight",
        count: 6,
      },
      {
        enemyId: "night_stalker",
        count: 12,
      },
    ],

    hasBoss: false,
  },


  /* ----------------------------------------------------------
   * WAVE 7
   * ---------------------------------------------------------- */

  {
    wave: 7,

    name: "血蝠狂潮",

    description:
      "大量血蝠與祭司組成高速治療攻勢。",

    enemies: [
      {
        enemyId: "blood_bat",
        count: 22,
      },
      {
        enemyId: "blood_priest",
        count: 4,
      },
      {
        enemyId: "night_stalker",
        count: 15,
      },
    ],

    hasBoss: false,
  },


  /* ----------------------------------------------------------
   * WAVE 8
   * ---------------------------------------------------------- */

  {
    wave: 8,

    name: "鋼鐵血陣",

    description:
      "大量猩紅騎士在祭司支援下推進。",

    enemies: [
      {
        enemyId: "scarlet_knight",
        count: 10,
      },
      {
        enemyId: "blood_priest",
        count: 6,
      },
      {
        enemyId: "blood_bat",
        count: 15,
      },
    ],

    hasBoss: false,
  },


  /* ----------------------------------------------------------
   * WAVE 9
   * ---------------------------------------------------------- */

  {
    wave: 9,

    name: "血族總攻",

    description:
      "騎士、祭司與夜行者組成完整攻勢。",

    enemies: [
      {
        enemyId: "scarlet_knight",
        count: 14,
      },
      {
        enemyId: "blood_priest",
        count: 8,
      },
      {
        enemyId: "night_stalker",
        count: 20,
      },
    ],

    hasBoss: false,
  },


  /* ----------------------------------------------------------
   * WAVE 10
   * ---------------------------------------------------------- */

  {
    wave: 10,

    name: "夜之始祖",

    description:
      "夜之始祖親自降臨，血族全軍發動最終攻勢。",

    enemies: [
      {
        enemyId: "first_ancestor",
        count: 1,
      },
      {
        enemyId: "scarlet_knight",
        count: 8,
      },
      {
        enemyId: "blood_priest",
        count: 6,
      },
      {
        enemyId: "blood_bat",
        count: 20,
      },
    ],

    hasBoss: true,

    bossSpawnDelay: 3,
  },
];


/* ============================================================
 * 10. STANDARD WAVE HELPERS
 * ============================================================ */


/**
 * 取得標準波次設定。
 */
export function getStandardWave(
  wave: number
): StandardWaveConfig | undefined {
  return STANDARD_WAVES.find(
    item => item.wave === wave
  );
}


/**
 * 計算指定波次敵人總數。
 */
export function getWaveEnemyCount(
  wave: number
): number {
  const config = getStandardWave(wave);

  if (!config) return 0;

  return config.enemies.reduce(
    (total, group) => total + group.count,
    0
  );
}


/**
 * 計算指定波次的敵人總基礎賞金。
 *
 * 不包含波次通關額外獎勵。
 */
export function getWaveBaseBounty(
  wave: number
): number {
  const config = getStandardWave(wave);

  if (!config) return 0;

  return config.enemies.reduce(
    (total, group) => {
      return total +
        ENEMIES[group.enemyId].stats.bounty *
        group.count;
    },
    0
  );
}


/* ============================================================
 * 11. ENDLESS BLOOD NIGHT CONFIGURATION
 * ============================================================ */

export interface EndlessWaveConfig {
  /** 無盡模式起始波次 */
  startingWave: number;

  /** 每波生命值成長 */
  hpGrowthPerWave: number;

  /** 每波移速成長 */
  speedGrowthPerWave: number;

  /** 移速成長上限 */
  maxSpeedGrowth: number;

  /** 擊殺賞金遞減率 */
  bountyDecayPerWave: number;

  /** 最低賞金倍率 */
  minBountyMultiplier: number;

  /** 特殊狂潮間隔 */
  frenzyInterval: number;

  /** Boss 波次間隔 */
  bossInterval: number;

  /** Boss 數量成長 */
  bossCountGrowth: number;

  /** 每次 Boss 波次最低 Boss 數量 */
  minimumBossCount: number;
}


/**
 * 無盡血夜規則。
 */
export const ENDLESS_CONFIG: EndlessWaveConfig = {
  startingWave: 11,

  hpGrowthPerWave: 0.18,

  speedGrowthPerWave: 0.02,

  maxSpeedGrowth: 0.50,

  bountyDecayPerWave: 0.06,

  minBountyMultiplier: 0.40,

  frenzyInterval: 3,

  bossInterval: 5,

  bossCountGrowth: 1,

  minimumBossCount: 2,
};


/* ============================================================
 * 12. ENDLESS WAVE SCALING FORMULAS
 * ============================================================ */

/**
 * 計算無盡模式血量倍率。
 *
 * Wave 11 = 1.18
 * Wave 12 = 1.18²
 * Wave 13 = 1.18³
 *
 * 以 Wave 10 作為基準。
 */
export function getEndlessHpMultiplier(
  wave: number
): number {
  if (wave < ENDLESS_CONFIG.startingWave) {
    return 1;
  }

  const endlessIndex =
    wave - ENDLESS_CONFIG.startingWave + 1;

  return Math.pow(
    1 + ENDLESS_CONFIG.hpGrowthPerWave,
    endlessIndex
  );
}


/**
 * 計算無盡模式移動速度倍率。
 *
 * 每波 +2%，最高額外 +50%。
 *
 * Wave 11 = 1.02
 * Wave 12 = 1.04
 * ...
 * 最終上限 = 1.50
 */
export function getEndlessSpeedMultiplier(
  wave: number
): number {
  if (wave < ENDLESS_CONFIG.startingWave) {
    return 1;
  }

  const endlessIndex =
    wave - ENDLESS_CONFIG.startingWave + 1;

  const bonus = Math.min(
    endlessIndex * ENDLESS_CONFIG.speedGrowthPerWave,
    ENDLESS_CONFIG.maxSpeedGrowth
  );

  return 1 + bonus;
}


/**
 * 計算無盡模式賞金倍率。
 *
 * 每波遞減 6%，最低不低於基礎賞金的 40%。
 *
 * Wave 11 = 94%
 * Wave 12 = 88%
 * ...
 */
export function getEndlessBountyMultiplier(
  wave: number
): number {
  if (wave < ENDLESS_CONFIG.startingWave) {
    return 1;
  }

  const endlessIndex =
    wave - ENDLESS_CONFIG.startingWave + 1;

  const multiplier =
    1 -
    endlessIndex *
    ENDLESS_CONFIG.bountyDecayPerWave;

  return Math.max(
    multiplier,
    ENDLESS_CONFIG.minBountyMultiplier
  );
}


/**
 * 計算無盡模式敵人生命值。
 */
export function getEndlessEnemyHp(
  enemyId: EnemyId,
  wave: number
): number {
  const baseHp = ENEMIES[enemyId].stats.baseHp;

  return Math.floor(
    baseHp * getEndlessHpMultiplier(wave)
  );
}


/**
 * 計算無盡模式敵人移動速度。
 */
export function getEndlessEnemySpeed(
  enemyId: EnemyId,
  wave: number
): number {
  const baseSpeed = ENEMIES[enemyId].stats.speed;

  return baseSpeed *
    getEndlessSpeedMultiplier(wave);
}


/**
 * 計算無盡模式敵人擊殺賞金。
 */
export function getEndlessEnemyBounty(
  enemyId: EnemyId,
  wave: number
): number {
  const baseBounty = ENEMIES[enemyId].stats.bounty;

  return Math.floor(
    baseBounty *
    getEndlessBountyMultiplier(wave)
  );
}


/* ============================================================
 * 13. ENDLESS SPECIAL FRENZY
 * ============================================================ */

export interface EndlessFrenzyConfig {
  /** 是否啟用 */
  enabled: boolean;

  /** 每隔幾波觸發 */
  interval: number;

  /** 額外生成敵人倍率 */
  enemyCountMultiplier: number;

  /** 特殊狂潮額外移速 */
  speedBonus: number;

  /** 特殊狂潮持續時間 */
  duration: number;

  /** 是否允許與 Boss 波次重疊 */
  canOverlapBossWave: boolean;
}


/**
 * 無盡模式特殊狂潮。
 *
 * 每 3 波觸發一次。
 */
export const ENDLESS_FRENZY_CONFIG: EndlessFrenzyConfig = {
  enabled: true,

  interval: 3,

  enemyCountMultiplier: 1.5,

  speedBonus: 0.20,

  duration: 20,

  canOverlapBossWave: true,
};


/**
 * 判斷指定波次是否觸發特殊狂潮。
 *
 * Wave 13、16、19、22...
 */
export function isEndlessFrenzyWave(
  wave: number
): boolean {
  if (wave < ENDLESS_CONFIG.startingWave) {
    return false;
  }

  return (
    wave - ENDLESS_CONFIG.startingWave + 1
  ) % ENDLESS_FRENZY_CONFIG.interval === 0;
}


/**
 * 計算狂潮波次的敵人數量倍率。
 */
export function getEndlessFrenzyEnemyMultiplier(
  wave: number
): number {
  return isEndlessFrenzyWave(wave)
    ? ENDLESS_FRENZY_CONFIG.enemyCountMultiplier
    : 1;
}


/* ============================================================
 * 14. ENDLESS BOSS GENERATION
 * ============================================================ */

export interface EndlessBossConfig {
  /** Boss 生成間隔 */
  interval: number;

  /** 首次 Boss 波次 */
  firstWave: number;

  /** 初始 Boss 數量 */
  initialCount: number;

  /** 每次 Boss 波次增加數量 */
  countGrowth: number;

  /** 可生成的 Boss 類型 */
  bossPool: EnemyId[];

  /** Boss 生命值額外倍率 */
  bossHpMultiplier: number;

  /** Boss 賞金倍率 */
  bossBountyMultiplier: number;
}


/**
 * 無盡 Boss 生成設定。
 *
 * 以 Wave 10 為起點：
 * Wave 15 = 2 名 Boss
 * Wave 20 = 3 名 Boss
 * Wave 25 = 4 名 Boss
 */
export const ENDLESS_BOSS_CONFIG: EndlessBossConfig = {
  interval: 5,

  firstWave: 15,

  initialCount: 2,

  countGrowth: 1,

  bossPool: [
    "scarlet_prince",
    "first_ancestor",
  ],

  bossHpMultiplier: 1,

  bossBountyMultiplier: 1,
};


/**
 * 判斷是否為無盡 Boss 波次。
 */
export function isEndlessBossWave(
  wave: number
): boolean {
  if (wave < ENDLESS_BOSS_CONFIG.firstWave) {
    return false;
  }

  return (
    (wave - ENDLESS_BOSS_CONFIG.firstWave) %
    ENDLESS_BOSS_CONFIG.interval
  ) === 0;
}


/**
 * 計算指定波次 Boss 數量。
 */
export function getEndlessBossCount(
  wave: number
): number {
  if (!isEndlessBossWave(wave)) {
    return 0;
  }

  const bossCycle =
    Math.floor(
      (wave - ENDLESS_BOSS_CONFIG.firstWave) /
      ENDLESS_BOSS_CONFIG.interval
    );

  return (
    ENDLESS_BOSS_CONFIG.initialCount +
    bossCycle * ENDLESS_BOSS_CONFIG.countGrowth
  );
}


/**
 * 取得無盡模式 Boss 類型。
 *
 * 交替生成親王與始祖。
 */
export function getEndlessBossType(
  index: number
): EnemyId {
  const pool = ENDLESS_BOSS_CONFIG.bossPool;

  return pool[index % pool.length];
}


/* ============================================================
 * 15. ENDLESS WAVE GENERATION
 * ============================================================ */

export interface GeneratedEnemyGroup extends WaveEnemyGroup {
  hpMultiplier: number;

  speedMultiplier: number;

  bountyMultiplier: number;

  frenzyMultiplier: number;
}


export interface GeneratedEndlessWave {
  wave: number;

  mode: "endless";

  enemies: GeneratedEnemyGroup[];

  isFrenzy: boolean;

  isBossWave: boolean;

  bossCount: number;
}


/**
 * 無盡模式普通敵人生成基礎配置。
 *
 * 以 Wave 10 的敵人組成作為基礎比例。
 *
 * 後續波次逐步增加敵人數量。
 */
export const ENDLESS_ENEMY_COMPOSITION: WaveEnemyGroup[] = [
  {
    enemyId: "night_stalker",
    count: 20,
  },
  {
    enemyId: "blood_bat",
    count: 20,
  },
  {
    enemyId: "scarlet_knight",
    count: 8,
  },
  {
    enemyId: "blood_priest",
    count: 6,
  },
];


/**
 * 計算無盡模式普通敵人數量倍率。
 *
 * 每波增加 10%。
 */
export function getEndlessEnemyCountMultiplier(
  wave: number
): number {
  if (wave < ENDLESS_CONFIG.startingWave) {
    return 1;
  }

  const endlessIndex =
    wave - ENDLESS_CONFIG.startingWave + 1;

  return 1 + endlessIndex * 0.10;
}


/**
 * 生成無盡模式波次。
 *
 * 本函式只負責生成配置。
 * 實際敵人生成時間與路徑由 Wave Manager 負責。
 */
export function generateEndlessWave(
  wave: number
): GeneratedEndlessWave {
  if (wave < ENDLESS_CONFIG.startingWave) {
    throw new Error(
      `Endless mode starts at Wave ${ENDLESS_CONFIG.startingWave}.`
    );
  }

  const isFrenzy = isEndlessFrenzyWave(wave);

  const isBossWave = isEndlessBossWave(wave);

  const hpMultiplier =
    getEndlessHpMultiplier(wave);

  const speedMultiplier =
    getEndlessSpeedMultiplier(wave);

  const bountyMultiplier =
    getEndlessBountyMultiplier(wave);

  const frenzyMultiplier =
    getEndlessFrenzyEnemyMultiplier(wave);

  const countMultiplier =
    getEndlessEnemyCountMultiplier(wave);

  const enemies: GeneratedEnemyGroup[] =
    ENDLESS_ENEMY_COMPOSITION.map(group => ({
      enemyId: group.enemyId,

      count: Math.max(
        1,
        Math.floor(
          group.count *
          countMultiplier *
          frenzyMultiplier
        )
      ),

      hpMultiplier,

      speedMultiplier:
        speedMultiplier *
        (isFrenzy
          ? 1 + ENDLESS_FRENZY_CONFIG.speedBonus
          : 1),

      bountyMultiplier,

      frenzyMultiplier,
    }));


  const bossCount = getEndlessBossCount(wave);

  if (bossCount > 0) {
    const princeCount = Math.ceil(bossCount / 2);

    const ancestorCount = Math.floor(bossCount / 2);

    if (princeCount > 0) {
      enemies.push({
        enemyId: "scarlet_prince",
        count: princeCount,
        hpMultiplier,
        speedMultiplier,
        bountyMultiplier,
        frenzyMultiplier: 1,
      });
    }

    if (ancestorCount > 0) {
      enemies.push({
        enemyId: "first_ancestor",
        count: ancestorCount,
        hpMultiplier,
        speedMultiplier,
        bountyMultiplier,
        frenzyMultiplier: 1,
      });
    }
  }


  return {
    wave,

    mode: "endless",

    enemies,

    isFrenzy,

    isBossWave,

    bossCount,
  };
}


/* ============================================================
 * 16. ROGUELIKE TYPE DEFINITIONS
 * ============================================================ */

export type RoguelikeEffectType =
  | "hunter_attack"
  | "ritual_cooldown"
  | "saint_mark_cooldown"
  | "saint_mark_damage"
  | "weapon_critical"
  | "weapon_critical_damage"
  | "hunter_range"
  | "ritual_range"
  | "control_duration"
  | "damage_to_controlled"
  | "bounty"
  | "early_wave_reward"
  | "hunter_attack_speed"
  | "all_special_cooldown"
  | "defense_heal"
  | "bounty_bonus"
  | "status_tick_rate"
  | "armor_penetration"
  | "enemy_speed";


export interface RoguelikeEffect {
  type: RoguelikeEffectType;

  /** 效果數值 */
  value: number;

  /** 效果目標 */
  target:
    | "all_hunters"
    | "weapon"
    | "ritual"
    | "saint_mark"
    | "all_enemies"
    | "controlled_enemies"
    | "all_damage"
    | "burn_and_poison"
    | "defense"
    | "economy";

  /** 百分比效果是否以加法疊加 */
  additive?: boolean;

  /** 是否乘算 */
  multiplicative?: boolean;
}


export interface RoguelikeModifier {
  id: RoguelikeId;

  name: string;

  description: string;

  /** 詞條顯示顏色 */
  themeColor: string;

  /** 是否可重複選取 */
  stackable: boolean;

  /** 效果參數 */
  effects: RoguelikeEffect[];

  /** 特殊效果 */
  special?: {
    /** 立即回復防線生命值 */
    defenseHeal?: number;

    /** 防線生命值可突破上限 */
    defenseOverhealCap?: number;

    /** 立即增加賞金 */
    immediateBounty?: number;

    /** 提前呼叫獎勵倍率 */
    earlyWaveRewardMultiplier?: number;
  };
}


/* ============================================================
 * 17. ROGUELIKE GLOBAL MODIFIERS
 * ============================================================ */

export const ROGUELIKE_MODIFIERS: Record<
  RoguelikeId,
  RoguelikeModifier
> = {


  /* ----------------------------------------------------------
   * 01. 血月獻祭
   * ---------------------------------------------------------- */

  blood_moon_sacrifice: {
    id: "blood_moon_sacrifice",

    name: "血月獻祭",

    description:
      "全場獵人攻擊力 +22%，但敵人移動速度額外 +5%。",

    themeColor: "#C62845",

    stackable: true,

    effects: [
      {
        type: "hunter_attack",
        value: 0.22,
        target: "all_hunters",
        additive: true,
      },
      {
        type: "enemy_speed",
        value: 0.05,
        target: "all_enemies",
        additive: true,
      },
    ],
  },


  /* ----------------------------------------------------------
   * 02. 神明低語
   * ---------------------------------------------------------- */

  divine_whispers: {
    id: "divine_whispers",

    name: "神明低語",

    description:
      "所有 Lv.3～4 儀式自動技能冷卻時間 -20%。",

    themeColor: "#8B78D6",

    stackable: true,

    effects: [
      {
        type: "ritual_cooldown",
        value: -0.20,
        target: "ritual",
        multiplicative: true,
      },
    ],
  },


  /* ----------------------------------------------------------
   * 03. 聖痕共鳴
   * ---------------------------------------------------------- */

  saint_mark_resonance: {
    id: "saint_mark_resonance",

    name: "聖痕共鳴",

    description:
      "所有 Lv.5 聖痕主動技能冷卻 -25%，傷害 +20%。",

    themeColor: "#F2D77A",

    stackable: true,

    effects: [
      {
        type: "saint_mark_cooldown",
        value: -0.25,
        target: "saint_mark",
        multiplicative: true,
      },
      {
        type: "saint_mark_damage",
        value: 0.20,
        target: "saint_mark",
        additive: true,
      },
    ],
  },


  /* ----------------------------------------------------------
   * 04. 銀彈超載
   * ---------------------------------------------------------- */

  silver_bullet_overload: {
    id: "silver_bullet_overload",

    name: "銀彈超載",

    description:
      "所有 Lv.1～2 武器階段獲得 15% 物理暴擊率，暴擊傷害提升至 2.5 倍。",

    themeColor: "#B9D6E9",

    stackable: true,

    effects: [
      {
        type: "weapon_critical",
        value: 0.15,
        target: "weapon",
        additive: true,
      },
      {
        type: "weapon_critical_damage",
        value: 2.5,
        target: "weapon",
        multiplicative: true,
      },
    ],

    special: {
      // 暴擊傷害倍率採用 2.5 倍固定值。
    },
  },


  /* ----------------------------------------------------------
   * 05. 夜霧擴散
   * ---------------------------------------------------------- */

  night_fog: {
    id: "night_fog",

    name: "夜霧擴散",

    description:
      "全場獵人攻擊射程與儀式光環半徑 +15%。",

    themeColor: "#78859D",

    stackable: true,

    effects: [
      {
        type: "hunter_range",
        value: 0.15,
        target: "all_hunters",
        additive: true,
      },
      {
        type: "ritual_range",
        value: 0.15,
        target: "ritual",
        additive: true,
      },
    ],
  },


  /* ----------------------------------------------------------
   * 06. 永夜霜寒
   * ---------------------------------------------------------- */

  eternal_frost: {
    id: "eternal_frost",

    name: "永夜霜寒",

    description:
      "所有緩速與控制持續時間 +35%，對被控場目標傷害 +15%。",

    themeColor: "#71C9E8",

    stackable: true,

    effects: [
      {
        type: "control_duration",
        value: 0.35,
        target: "all_enemies",
        additive: true,
      },
      {
        type: "damage_to_controlled",
        value: 0.15,
        target: "controlled_enemies",
        additive: true,
      },
    ],
  },


  /* ----------------------------------------------------------
   * 07. 貪婪賞金
   * ---------------------------------------------------------- */

  greedy_bounty: {
    id: "greedy_bounty",

    name: "貪婪賞金",

    description:
      "擊殺賞金 +25%，提前呼叫下一波獎勵金幣翻倍。",

    themeColor: "#F0B84D",

    stackable: true,

    effects: [
      {
        type: "bounty",
        value: 0.25,
        target: "economy",
        additive: true,
      },
      {
        type: "early_wave_reward",
        value: 2,
        target: "economy",
        multiplicative: true,
      },
    ],

    special: {
      earlyWaveRewardMultiplier: 2,
    },
  },


  /* ----------------------------------------------------------
   * 08. 禁忌超頻
   * ---------------------------------------------------------- */

  forbidden_overclock: {
    id: "forbidden_overclock",

    name: "禁忌超頻",

    description:
      "全場獵人攻擊速度 +20%，但儀式與聖痕冷卻時間延長 12%。",

    themeColor: "#FF7043",

    stackable: true,

    effects: [
      {
        type: "hunter_attack_speed",
        value: 0.20,
        target: "all_hunters",
        additive: true,
      },
      {
        type: "all_special_cooldown",
        value: 0.12,
        target: "all_hunters",
        multiplicative: true,
      },
    ],
  },


  /* ----------------------------------------------------------
   * 09. 聖堂修復
   * ---------------------------------------------------------- */

  sanctuary_repair: {
    id: "sanctuary_repair",

    name: "聖堂修復",

    description:
      "立即回復防線生命值 5 點，可突破原始上限至 30 點，並獲得 250 賞金。",

    themeColor: "#F5E7A3",

    stackable: true,

    effects: [
      {
        type: "defense_heal",
        value: 5,
        target: "defense",
      },
      {
        type: "bounty_bonus",
        value: 250,
        target: "economy",
      },
    ],

    special: {
      defenseHeal: 5,

      defenseOverhealCap: 30,

      immediateBounty: 250,
    },
  },


  /* ----------------------------------------------------------
   * 10. 業火與劇毒
   * ---------------------------------------------------------- */

  hellfire_and_poison: {
    id: "hellfire_and_poison",

    name: "業火與劇毒",

    description:
      "灼傷與血毒跳動頻率加快 30%，且額外無視目標 20% 護甲。",

    themeColor: "#D94A36",

    stackable: true,

    effects: [
      {
        type: "status_tick_rate",
        value: 0.30,
        target: "burn_and_poison",
        additive: true,
      },
      {
        type: "armor_penetration",
        value: 0.20,
        target: "all_damage",
        additive: true,
      },
    ],
  },
};


/* ============================================================
 * 18. ROGUELIKE SELECTION CONFIGURATION
 * ============================================================ */

export interface RoguelikeSelectionConfig {
  /** 每隔幾波選擇一次 */
  selectionInterval: number;

  /** 每次提供幾個選項 */
  choicesPerSelection: number;

  /** 可選詞條數量 */
  totalModifiers: number;

  /** 是否允許重複選取 */
  allowDuplicate: boolean;

  /** 是否可疊加 */
  allowStacking: boolean;

  /** 首次選擇波次 */
  firstSelectionWave: number;
}


/**
 * 無盡模式 Roguelike 選擇規則。
 */
export const ROGUELIKE_SELECTION_CONFIG: RoguelikeSelectionConfig = {
  selectionInterval: 5,

  choicesPerSelection: 3,

  totalModifiers: 10,

  allowDuplicate: false,

  allowStacking: true,

  firstSelectionWave: 15,
};


/**
 * 判斷指定波次是否觸發 Roguelike 選擇。
 *
 * Wave 15、20、25、30...
 *
 * 第一次選擇發生於進入無盡模式後的第五波。
 */
export function isRoguelikeSelectionWave(
  wave: number
): boolean {
  if (
    wave < ROGUELIKE_SELECTION_CONFIG.firstSelectionWave
  ) {
    return false;
  }

  return (
    (wave - ROGUELIKE_SELECTION_CONFIG.firstSelectionWave) %
    ROGUELIKE_SELECTION_CONFIG.selectionInterval
  ) === 0;
}


/**
 * 取得所有可用詞條。
 */
export function getAllRoguelikeModifiers(): RoguelikeModifier[] {
  return Object.values(ROGUELIKE_MODIFIERS);
}


/**
 * 取得指定詞條。
 */
export function getRoguelikeModifier(
  id: RoguelikeId
): RoguelikeModifier {
  return ROGUELIKE_MODIFIERS[id];
}


/**
 * 從候選池抽取三個不重複的詞條。
 *
 * ownedIds 是玩家已經持有的詞條。
 * 若詞條允許疊加，仍然可以再次出現。
 */
export function drawRoguelikeChoices(
  ownedIds: RoguelikeId[] = [],
  random: () => number = Math.random
): RoguelikeModifier[] {

  const ownedCounts = new Map<RoguelikeId, number>();

  for (const id of ownedIds) {
    ownedCounts.set(
      id,
      (ownedCounts.get(id) ?? 0) + 1
    );
  }

  const pool = getAllRoguelikeModifiers().filter(
    modifier => {
      if (!ownedCounts.has(modifier.id)) {
        return true;
      }

      return (
        ROGUELIKE_SELECTION_CONFIG.allowStacking &&
        modifier.stackable
      );
    }
  );

  const choices: RoguelikeModifier[] = [];

  while (
    choices.length <
      ROGUELIKE_SELECTION_CONFIG.choicesPerSelection &&
    pool.length > 0
  ) {
    const randomValue = random();

    if (
      !Number.isFinite(randomValue) ||
      randomValue < 0 ||
      randomValue >= 1
    ) {
      throw new Error(
        "Random function must return a value between 0 and 1."
      );
    }

    const index = Math.floor(
      randomValue * pool.length
    );

    const selected = pool.splice(index, 1)[0];

    choices.push(selected);
  }

  return choices;
}


/* ============================================================
 * 19. ROGUELIKE EFFECT HELPERS
 * ============================================================ */


/**
 * 計算詞條效果的乘算倍率。
 *
 * 例如：
 * 冷卻 -20% => 0.8
 * 冷卻 +12% => 1.12
 */
export function getRoguelikeMultiplier(
  type: RoguelikeEffectType,
  ownedIds: RoguelikeId[]
): number {
  let multiplier = 1;

  for (const id of ownedIds) {
    const modifier = ROGUELIKE_MODIFIERS[id];

    for (const effect of modifier.effects) {
      if (
        effect.type === type &&
        effect.multiplicative
      ) {
        multiplier *= 1 + effect.value;
      }
    }
  }

  return multiplier;
}


/**
 * 計算可加算的詞條效果總和。
 *
 * 例如：
 * 攻擊力 +22% + +22% = +44%。
 */
export function getRoguelikeBonus(
  type: RoguelikeEffectType,
  ownedIds: RoguelikeId[]
): number {
  let bonus = 0;

  for (const id of ownedIds) {
    const modifier = ROGUELIKE_MODIFIERS[id];

    for (const effect of modifier.effects) {
      if (
        effect.type === type &&
        effect.additive
      ) {
        bonus += effect.value;
      }
    }
  }

  return bonus;
}


/**
 * 計算套用詞條後的數值。
 *
 * baseValue 為原始數值。
 */
export function applyRoguelikeEffects(
  baseValue: number,
  type: RoguelikeEffectType,
  ownedIds: RoguelikeId[]
): number {
  const bonus = getRoguelikeBonus(type, ownedIds);

  const multiplier = getRoguelikeMultiplier(
    type,
    ownedIds
  );

  return baseValue * (1 + bonus) * multiplier;
}


/**
 * 計算套用詞條後的技能冷卻。
 */
export function getModifiedCooldown(
  baseCooldown: number,
  type: "ritual_cooldown" | "saint_mark_cooldown",
  ownedIds: RoguelikeId[]
): number {
  let cooldown = baseCooldown;

  cooldown *= getRoguelikeMultiplier(
    type,
    ownedIds
  );

  cooldown *= getRoguelikeMultiplier(
    "all_special_cooldown",
    ownedIds
  );

  return Math.max(0, cooldown);
}


/**
 * 計算套用詞條後的攻擊力。
 */
export function getModifiedHunterAttack(
  baseAttack: number,
  ownedIds: RoguelikeId[]
): number {
  return applyRoguelikeEffects(
    baseAttack,
    "hunter_attack",
    ownedIds
  );
}


/**
 * 計算套用詞條後的攻擊速度。
 *
 * 回傳攻擊速度倍率。
 */
export function getModifiedAttackSpeed(
  baseAttackSpeed: number,
  ownedIds: RoguelikeId[]
): number {
  return applyRoguelikeEffects(
    baseAttackSpeed,
    "hunter_attack_speed",
    ownedIds
  );
}


/**
 * 計算套用詞條後的敵人移動速度。
 */
export function getModifiedEnemySpeed(
  baseSpeed: number,
  ownedIds: RoguelikeId[]
): number {
  return applyRoguelikeEffects(
    baseSpeed,
    "enemy_speed",
    ownedIds
  );
}


/**
 * 計算套用詞條後的擊殺賞金。
 */
export function getModifiedBounty(
  baseBounty: number,
  ownedIds: RoguelikeId[]
): number {
  return Math.floor(
    applyRoguelikeEffects(
      baseBounty,
      "bounty",
      ownedIds
    )
  );
}


/* ============================================================
 * 20. DEFENSE REPAIR HELPERS
 * ============================================================ */


/**
 * 計算聖堂修復後的防線生命值。
 *
 * 允許突破 20 點原始上限。
 * 最高不超過 30 點。
 */
export function applyDefenseRepair(
  currentHp: number,
  repairAmount: number = 5
): number {
  return Math.min(
    currentHp + repairAmount,
    DEFENSE_CONFIG.absoluteMaxHp
  );
}


/* ============================================================
 * 21. GAME DATA VALIDATION
 * ============================================================ */


/**
 * 檢查遊戲設定完整性。
 */
export function validateGameData(): boolean {

  /* 初始資源檢查 */

  if (
    INITIAL_GAME_RESOURCES.startingBounty !== 350 ||
    INITIAL_GAME_RESOURCES.startingDefenseHp !== 20
  ) {
    throw new Error(
      "Invalid initial game resources."
    );
  }


  /* 敵人檢查 */

  const enemyIds = Object.keys(ENEMIES);

  if (enemyIds.length !== 6) {
    throw new Error(
      `Expected 6 enemy configurations, got ${enemyIds.length}.`
    );
  }


  /* 標準波次檢查 */

  if (STANDARD_WAVES.length !== 10) {
    throw new Error(
      "Standard mode must contain exactly 10 waves."
    );
  }

  for (let i = 0; i < STANDARD_WAVES.length; i++) {
    const wave = STANDARD_WAVES[i];

    if (wave.wave !== i + 1) {
      throw new Error(
        `Invalid standard wave sequence at index ${i}.`
      );
    }

    if (wave.enemies.length === 0) {
      throw new Error(
        `Wave ${wave.wave} has no enemy configuration.`
      );
    }

    for (const group of wave.enemies) {
      if (!ENEMIES[group.enemyId]) {
        throw new Error(
          `Unknown enemy ID in Wave ${wave.wave}.`
        );
      }

      if (group.count <= 0) {
        throw new Error(
          `Invalid enemy count in Wave ${wave.wave}.`
        );
      }
    }
  }


  /* 無盡模式檢查 */

  if (
    ENDLESS_CONFIG.startingWave !== 11 ||
    ENDLESS_CONFIG.hpGrowthPerWave !== 0.18 ||
    ENDLESS_CONFIG.speedGrowthPerWave !== 0.02 ||
    ENDLESS_CONFIG.maxSpeedGrowth !== 0.50 ||
    ENDLESS_CONFIG.minBountyMultiplier !== 0.40
  ) {
    throw new Error(
      "Invalid endless mode scaling configuration."
    );
  }


  /* Roguelike 檢查 */

  const modifierIds = Object.keys(
    ROGUELIKE_MODIFIERS
  );

  if (modifierIds.length !== 10) {
    throw new Error(
      `Expected 10 Roguelike modifiers, got ${modifierIds.length}.`
    );
  }


  /* Boss 檢查 */

  if (
    ENEMIES.scarlet_prince.stats.baseHp !== 3500 ||
    ENEMIES.first_ancestor.stats.baseHp !== 12000
  ) {
    throw new Error(
      "Invalid Boss HP configuration."
    );
  }

  return true;
}


/* ============================================================
 * 22. DEFAULT GAME DATA EXPORT
 * ============================================================ */

export const GAME_DATA = {
  resources: INITIAL_GAME_RESOURCES,

  defense: DEFENSE_CONFIG,

  earlyWave: EARLY_WAVE_CONFIG,

  enemies: ENEMIES,

  standardWaves: STANDARD_WAVES,

  endless: ENDLESS_CONFIG,

  endlessFrenzy: ENDLESS_FRENZY_CONFIG,

  endlessBoss: ENDLESS_BOSS_CONFIG,

  endlessComposition: ENDLESS_ENEMY_COMPOSITION,

  roguelike: ROGUELIKE_MODIFIERS,

  roguelikeSelection: ROGUELIKE_SELECTION_CONFIG,
} as const;

