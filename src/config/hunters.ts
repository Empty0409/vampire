
/* ============================================================
 * 夜幕獵人：都市防線
 * Hunter Configuration
 *
 * File: src/config/hunters.ts
 * Technology: Vite + TypeScript + HTML5 Canvas
 *
 * Contains:
 * 1. Hunter type definitions
 * 2. Hunter growth configuration
 * 3. Weapon upgrade configuration
 * 4. Ritual skill configuration
 * 5. Saint Mark active skill configuration
 * 6. Recruitment and economy rules
 * 7. All 16 hunter definitions
 * ============================================================ */


/* ============================================================
 * 1. BASIC TYPES
 * ============================================================ */

export type HunterRarity = "R" | "SR" | "SSR";

export type HunterId =
  | "frost_watchman"
  | "thunder_brawler"
  | "sonic_street"
  | "steel_trapper"
  | "solar_purifier"
  | "holy_exorcist"
  | "blood_alchemist"
  | "mirror_illusionist"
  | "mechanical_watcher"
  | "scarlet_doctor"
  | "silver_executioner"
  | "sky_judge"
  | "eternal_night_devourer"
  | "clocktower_observer"
  | "twilight_requiem"
  | "abyssal_bone_whale";

export type DamageType =
  | "physical"
  | "magic"
  | "true"
  | "holy"
  | "ice"
  | "electric"
  | "fire"
  | "sonic"
  | "shadow"
  | "light"
  | "corrosion";

export type StatusEffectType =
  | "slow"
  | "freeze"
  | "stun"
  | "bleed"
  | "burn"
  | "poison"
  | "armor_break"
  | "vulnerability"
  | "confusion"
  | "reverse"
  | "silence"
  | "knockback"
  | "airborne"
  | "mark"
  | "healing_reduction"
  | "attack_suppression"
  | "damage_amplification"
  | "time_stop"
  | "root"
  | "corrosion";

export type SkillTrigger =
  | "automatic"
  | "manual";

export type SkillCategory =
  | "weapon"
  | "ritual"
  | "saint_mark";

export type TargetType =
  | "single"
  | "multiple"
  | "area"
  | "line"
  | "cone"
  | "global"
  | "random"
  | "highest_hp"
  | "lowest_hp"
  | "nearest"
  | "all_in_range";

export type BossRestriction =
  | "all"
  | "exclude_boss"
  | "boss_only";


/* ============================================================
 * 2. EFFECT CONFIGURATION
 * ============================================================ */

/**
 * 通用狀態效果。
 *
 * value 的意義依 type 而定：
 * slow = 移動速度降低比例
 * freeze = 凍結時間
 * stun = 暈眩時間
 * armor_break = 護甲降低比例
 * damage_amplification = 受到傷害增加比例
 */
export interface StatusEffect {
  type: StatusEffectType;
  value: number;
  duration: number;

  /** 是否可以疊加 */
  stackable?: boolean;

  /** 最大疊加層數 */
  maxStacks?: number;

  /** 是否影響 Boss */
  affectsBoss?: boolean;
}

/**
 * 傷害參數。
 */
export interface DamageConfig {
  type: DamageType;

  /** 攻擊力倍率 */
  multiplier: number;

  /** 額外固定傷害 */
  flatDamage?: number;

  /** 持續傷害持續時間 */
  duration?: number;

  /** 每秒傷害次數 */
  ticksPerSecond?: number;

  /** 是否無視護甲 */
  ignoreArmor?: boolean;

  /** 是否為暴擊 */
  critical?: boolean;
}

/**
 * 通用範圍參數。
 */
export interface RangeConfig {
  radius?: number;
  length?: number;
  width?: number;
  angle?: number;

  /** 是否全地圖 */
  global?: boolean;
}

/**
 * 技能附加效果。
 */
export interface SkillEffects {
  damage?: DamageConfig;

  statusEffects?: StatusEffect[];

  /** 擊退距離 */
  knockbackDistance?: number;

  /** 穿透敵人數量，-1 代表無限 */
  penetration?: number;

  /** 彈射目標數量 */
  bounceTargets?: number;

  /** 彈射傷害衰減比例 */
  bounceDamageMultiplier?: number;

  /** 攻擊速度提升比例 */
  attackSpeedBonus?: number;

  /** 暴擊率提升比例 */
  criticalChanceBonus?: number;

  /** 暴擊傷害提升比例 */
  criticalDamageBonus?: number;

  /** 護甲削減比例 */
  armorReduction?: number;

  /** 額外賞金倍率 */
  bountyMultiplier?: number;

  /** 額外固定賞金 */
  flatBounty?: number;

  /** 傷害承受增加比例 */
  damageTakenMultiplier?: number;

  /** 治療效果降低比例 */
  healingReduction?: number;

  /** 移動速度倍率 */
  movementSpeedMultiplier?: number;

  /** 是否中斷敵人施法 */
  interruptCasting?: boolean;

  /** 是否讓敵人互相攻擊 */
  forceFriendlyFire?: boolean;

  /** 是否強制逆行 */
  reverseMovement?: boolean;

  /** 是否將敵人拉回過去的位置 */
  rewindPosition?: number;

  /** 是否累積傷害後引爆 */
  accumulateDamage?: boolean;

  /** 是否引爆異常狀態 */
  detonateStatusEffects?: boolean;

  /** 異常狀態傷害倍率 */
  statusDamageMultiplier?: number;

  /** 召喚數量 */
  summonCount?: number;

  /** 召喚物持續時間 */
  summonDuration?: number;

  /** 追蹤彈道 */
  homing?: boolean;

  /** 是否永久效果 */
  permanent?: boolean;

  /** 額外永久攻擊力加成 */
  permanentAttackBonus?: number;

  /** 永久攻擊力加成最大層數 */
  maxPermanentStacks?: number;

  /** 擊殺後返還冷卻比例 */
  cooldownRefund?: number;

  /** 每次擊殺額外獲得的賞金 */
  bountyPerKill?: number;

  /** 斬殺生命值門檻 */
  executeHpThreshold?: number;

  /** 斬殺後是否排除 Boss */
  executeBossRestriction?: BossRestriction;

  /** 受到傷害時的特殊處理 */
  special?: Record<string, number | boolean | string>;
}


/* ============================================================
 * 3. SKILL CONFIGURATION
 * ============================================================ */

/**
 * 武器攻擊設定。
 */
export interface WeaponConfig {
  name: string;

  description: string;

  damage: DamageConfig;

  range: RangeConfig;

  attackInterval: number;

  effects?: SkillEffects;
}

/**
 * Lv.1～2 武器成長設定。
 */
export interface WeaponUpgradeConfig {
  level: 1 | 2;

  name: string;

  description: string;

  weapon: WeaponConfig;

  /** 升級後額外效果 */
  additionalEffects?: SkillEffects;
}

/**
 * Lv.3～4 儀式契約。
 */
export interface RitualSkillConfig {
  name: string;

  description: string;

  /** 自動施放 */
  trigger: "automatic";

  /** 每次施放間隔，秒 */
  cooldown: number;

  /** 技能作用範圍 */
  range: RangeConfig;

  /** 技能持續時間 */
  duration: number;

  /** 技能效果 */
  effects: SkillEffects;
}

/**
 * 儀式契約成長設定。
 */
export interface RitualUpgradeConfig {
  level: 3 | 4;

  name: string;

  description: string;

  skill: RitualSkillConfig;
}

/**
 * Lv.5 聖痕覺醒主動技能。
 */
export interface SaintMarkSkillConfig {
  name: string;

  description: string;

  trigger: "manual";

  /** 主動技能冷卻，秒 */
  cooldown: number;

  /** 技能持續時間 */
  duration: number;

  /** 技能作用範圍 */
  range: RangeConfig;

  /** 技能效果 */
  effects: SkillEffects;

  /** 快捷欄顯示名稱 */
  buttonName: string;

  /** 快捷欄圖示代號 */
  iconId: string;

  /** 是否解鎖快捷欄按鈕 */
  unlocksShortcut: true;
}

/**
 * Lv.5 聖痕覺醒。
 */
export interface SaintMarkConfig {
  level: 5;

  name: string;

  description: string;

  skill: SaintMarkSkillConfig;
}


/* ============================================================
 * 4. GROWTH CONFIGURATION
 * ============================================================ */

/**
 * 完整五級成長路線。
 */
export interface HunterGrowthConfig {
  level1: WeaponUpgradeConfig;

  level2: WeaponUpgradeConfig;

  level3: RitualUpgradeConfig;

  level4: RitualUpgradeConfig;

  level5: SaintMarkConfig;
}


/* ============================================================
 * 5. HUNTER DATA
 * ============================================================ */

export interface HunterConfig {
  id: HunterId;

  name: string;

  rarity: HunterRarity;

  /** 基礎招募價格 */
  recruitCost: number;

  /** 專屬霓虹主題色 */
  themeColor: string;

  /** 像素造型代號 */
  spriteId: string;

  /** 外部立繪 */
  portraitUrl?: string;

  /** 技能演出立繪 */
  cutInUrl?: string;

  /** 基礎攻擊力 */
  baseAttack: number;

  /** 基礎攻擊距離 */
  baseRange: number;

  /** 基礎攻擊間隔 */
  baseAttackInterval: number;

  /** 基礎攻擊類型 */
  baseDamageType: DamageType;

  /** 成長資料 */
  growth: HunterGrowthConfig;
}


/* ============================================================
 * 6. ECONOMY CONFIGURATION
 * ============================================================ */

export const HUNTER_ECONOMY = {
  /** 招募抽卡機率 */
  gachaRates: {
    R: 0.60,
    SR: 0.30,
    SSR: 0.10,
  },

  /** 升級價格 */
  upgradeCosts: {
    2: 140,
    3: 240,
    4: 320,
    5: 500,
  },

  /** R 級升級折扣 */
  rarityUpgradeMultiplier: {
    R: 0.75,
    SR: 1.00,
    SSR: 1.00,
  },

  /** 滿五星招募折扣 */
  maxStarRecruitMultiplier: 0.80,

  /** 撤離返還比例 */
  extractionRefundRate: 0.75,

  /** 星級上限 */
  maxStars: 5,
} as const;


/**
 * 計算獵人升級價格。
 *
 * R 級所有升級費用打 75 折。
 */
export function getHunterUpgradeCost(
  rarity: HunterRarity,
  targetLevel: 2 | 3 | 4 | 5
): number {
  const baseCost = HUNTER_ECONOMY.upgradeCosts[targetLevel];

  const multiplier =
    HUNTER_ECONOMY.rarityUpgradeMultiplier[rarity];

  return Math.floor(baseCost * multiplier);
}


/**
 * 計算招募價格。
 *
 * 五星時招募價格再打 8 折。
 */
export function getHunterRecruitCost(
  hunter: HunterConfig,
  stars: number = 0
): number {
  const multiplier =
    stars >= HUNTER_ECONOMY.maxStars
      ? HUNTER_ECONOMY.maxStarRecruitMultiplier
      : 1;

  return Math.floor(hunter.recruitCost * multiplier);
}


/**
 * 計算撤離返還金額。
 *
 * cumulativeCost 必須包含該獵人本局累計招募與升級花費。
 */
export function getExtractionRefund(
  cumulativeCost: number
): number {
  return Math.floor(
    cumulativeCost * HUNTER_ECONOMY.extractionRefundRate
  );
}


/* ============================================================
 * 7. HELPER FUNCTIONS
 * ============================================================ */

/**
 * 建立武器成長設定。
 */
function weaponUpgrade(
  level: 1 | 2,
  name: string,
  description: string,
  weapon: WeaponConfig,
  additionalEffects?: SkillEffects
): WeaponUpgradeConfig {
  return {
    level,
    name,
    description,
    weapon,
    additionalEffects,
  };
}


/**
 * 建立儀式契約設定。
 */
function ritualUpgrade(
  level: 3 | 4,
  name: string,
  description: string,
  cooldown: number,
  duration: number,
  range: RangeConfig,
  effects: SkillEffects
): RitualUpgradeConfig {
  return {
    level,
    name,
    description,
    skill: {
      name,
      description,
      trigger: "automatic",
      cooldown,
      duration,
      range,
      effects,
    },
  };
}


/**
 * 建立聖痕覺醒設定。
 */
function saintMark(
  name: string,
  description: string,
  cooldown: number,
  duration: number,
  range: RangeConfig,
  effects: SkillEffects,
  iconId: string
): SaintMarkConfig {
  return {
    level: 5,
    name: "聖痕覺醒",
    description: "解鎖終極形態與主動特殊能力。",
    skill: {
      name,
      description,
      trigger: "manual",
      cooldown,
      duration,
      range,
      effects,
      buttonName: name,
      iconId,
      unlocksShortcut: true,
    },
  };
}


/* ============================================================
 * 8. HUNTER DEFINITIONS
 * ============================================================ */

export const HUNTERS: Record<HunterId, HunterConfig> = {


  /* ==========================================================
   * R RARITY
   * ========================================================== */


  /* 01. 寒霜守夜人 */
  frost_watchman: {
    id: "frost_watchman",
    name: "寒霜守夜人",
    rarity: "R",
    recruitCost: 100,
    themeColor: "#63D9FF",
    spriteId: "hunter_frost_watchman",

    baseAttack: 35,
    baseRange: 180,
    baseAttackInterval: 1.2,
    baseDamageType: "ice",

    growth: {
      level1: weaponUpgrade(
        1,
        "液氮霰彈",
        "發射液氮霰彈，降低敵人移動速度 25%。",
        {
          name: "液氮霰彈",
          description: "液氮散射攻擊。",
          damage: { type: "ice", multiplier: 1 },
          range: { radius: 180, angle: 45 },
          attackInterval: 1.2,
          effects: {
            statusEffects: [
              {
                type: "slow",
                value: 0.25,
                duration: 2,
              },
            ],
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "冰晶穿透",
        "緩速提升至 40%，霰彈形成冰晶穿透敵人。",
        {
          name: "冰晶穿透液氮霰彈",
          description: "穿透敵人的強化冰霜霰彈。",
          damage: { type: "ice", multiplier: 1.4 },
          range: { radius: 200, angle: 50 },
          attackInterval: 1.1,
          effects: {
            penetration: -1,
            statusEffects: [
              {
                type: "slow",
                value: 0.40,
                duration: 2.5,
              },
            ],
          },
        },
        {
          penetration: -1,
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·冥河之息",
        "釋放冰霜波，緩速範圍內敵人。",
        9,
        0,
        { radius: 150 },
        {
          damage: { type: "ice", multiplier: 0.6 },
          statusEffects: [
            {
              type: "slow",
              value: 0.60,
              duration: 3,
            },
          ],
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·冥河之息",
        "強化冰霜波，並有 35% 機率凍結敵人 1.5 秒。",
        7,
        0,
        { radius: 180 },
        {
          damage: { type: "ice", multiplier: 0.8 },
          statusEffects: [
            {
              type: "slow",
              value: 0.60,
              duration: 3,
            },
            {
              type: "freeze",
              value: 1.5,
              duration: 1.5,
              special: undefined,
            } as StatusEffect,
          ],
          special: {
            freezeChance: 0.35,
          },
        }
      ),

      level5: saintMark(
        "聖痕·絕對零度",
        "凍結射程內所有敵人 3.5 秒，隨後引爆碎冰造成額外傷害。",
        28,
        3.5,
        { radius: 220 },
        {
          damage: {
            type: "ice",
            multiplier: 4,
          },
          statusEffects: [
            {
              type: "freeze",
              value: 3.5,
              duration: 3.5,
            },
          ],
          special: {
            shatterDamage: 2,
            shatterAfterFreeze: true,
          },
        },
        "skill_absolute_zero"
      ),
    },
  },


  /* 02. 雷霆械鬥家 */
  thunder_brawler: {
    id: "thunder_brawler",
    name: "雷霆械鬥家",
    rarity: "R",
    recruitCost: 100,
    themeColor: "#B56BFF",
    spriteId: "hunter_thunder_brawler",

    baseAttack: 30,
    baseRange: 165,
    baseAttackInterval: 0.45,
    baseDamageType: "electric",

    growth: {
      level1: weaponUpgrade(
        1,
        "電弧雙槍",
        "使用雙槍進行高速電弧連射。",
        {
          name: "電弧雙槍",
          description: "高速雙槍電擊。",
          damage: { type: "electric", multiplier: 0.5 },
          range: { radius: 165 },
          attackInterval: 0.45,
        }
      ),

      level2: weaponUpgrade(
        2,
        "連鎖電弧",
        "電擊命中後彈射至另外 2 名敵人。",
        {
          name: "連鎖電弧雙槍",
          description: "具有彈射效果的雙槍電擊。",
          damage: { type: "electric", multiplier: 0.65 },
          range: { radius: 180 },
          attackInterval: 0.4,
          effects: {
            bounceTargets: 2,
            bounceDamageMultiplier: 0.8,
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·雷神過載",
        "隨機電擊 4 名敵人，造成微暈眩。",
        7,
        0.4,
        { radius: 220 },
        {
          damage: { type: "electric", multiplier: 1.2 },
          statusEffects: [
            {
              type: "stun",
              value: 0.4,
              duration: 0.4,
            },
          ],
          special: {
            targetCount: 4,
            randomTarget: true,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·雷神過載",
        "電擊目標提升至 6 名。",
        7,
        0.4,
        { radius: 240 },
        {
          damage: { type: "electric", multiplier: 1.5 },
          statusEffects: [
            {
              type: "stun",
              value: 0.4,
              duration: 0.4,
            },
          ],
          special: {
            targetCount: 6,
            randomTarget: true,
          },
        }
      ),

      level5: saintMark(
        "聖痕·萬雷天牢",
        "召喚持續 4 秒的雷暴風眼，高頻劈落閃電並壓制敵人移速。",
        26,
        4,
        { radius: 250 },
        {
          damage: {
            type: "electric",
            multiplier: 0.9,
            duration: 4,
            ticksPerSecond: 4,
          },
          statusEffects: [
            {
              type: "slow",
              value: 0.50,
              duration: 4,
            },
          ],
          special: {
            lightningInterval: 0.25,
            lightningRandomTargets: true,
          },
        },
        "skill_thunder_prison"
      ),
    },
  },


  /* 03. 音爆街頭客 */
  sonic_street: {
    id: "sonic_street",
    name: "音爆街頭客",
    rarity: "R",
    recruitCost: 95,
    themeColor: "#45FFD6",
    spriteId: "hunter_sonic_street",

    baseAttack: 32,
    baseRange: 175,
    baseAttackInterval: 1,
    baseDamageType: "sonic",

    growth: {
      level1: weaponUpgrade(
        1,
        "扇形聲波",
        "發射扇形聲波擊退敵人，震碎 15% 護甲。",
        {
          name: "扇形聲波",
          description: "扇形範圍聲波衝擊。",
          damage: { type: "sonic", multiplier: 1 },
          range: { radius: 175, angle: 70 },
          attackInterval: 1,
          effects: {
            knockbackDistance: 20,
            armorReduction: 0.15,
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "高頻震碎",
        "強化聲波震盪與擊退效果。",
        {
          name: "高頻震碎聲波",
          description: "強化扇形聲波攻擊。",
          damage: { type: "sonic", multiplier: 1.35 },
          range: { radius: 190, angle: 85 },
          attackInterval: 0.9,
          effects: {
            knockbackDistance: 30,
            armorReduction: 0.15,
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·無聲共鳴",
        "範圍震盪使敵人暈眩並打斷施法。",
        8,
        0.6,
        { radius: 160 },
        {
          damage: { type: "sonic", multiplier: 0.8 },
          statusEffects: [
            {
              type: "stun",
              value: 0.6,
              duration: 0.6,
            },
          ],
          interruptCasting: true,
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·無聲共鳴",
        "縮短施放間隔，增強共鳴範圍。",
        6.5,
        0.6,
        { radius: 200 },
        {
          damage: { type: "sonic", multiplier: 1.1 },
          statusEffects: [
            {
              type: "stun",
              value: 0.6,
              duration: 0.6,
            },
          ],
          interruptCasting: true,
        }
      ),

      level5: saintMark(
        "聖痕·終焉音爆",
        "釋放貫穿全街的巨大音浪，大幅擊退所有非 Boss 敵人。",
        24,
        0,
        { global: true },
        {
          damage: { type: "sonic", multiplier: 5 },
          knockbackDistance: 220,
          penetration: -1,
          special: {
            excludeBoss: true,
            fullStreet: true,
          },
        },
        "skill_final_sonic_boom"
      ),
    },
  },


  /* 04. 鋼索陷陣者 */
  steel_trapper: {
    id: "steel_trapper",
    name: "鋼索陷陣者",
    rarity: "R",
    recruitCost: 100,
    themeColor: "#FF914D",
    spriteId: "hunter_steel_trapper",

    baseAttack: 38,
    baseRange: 155,
    baseAttackInterval: 1.3,
    baseDamageType: "physical",

    growth: {
      level1: weaponUpgrade(
        1,
        "鋼絲切割",
        "使用鋼絲切割敵人並造成流血。",
        {
          name: "鋼絲切割",
          description: "鋼索切割攻擊。",
          damage: { type: "physical", multiplier: 1 },
          range: { radius: 155 },
          attackInterval: 1.3,
          effects: {
            statusEffects: [
              {
                type: "bleed",
                value: 0.15,
                duration: 3,
              },
            ],
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "微型光雷",
        "攻擊時有 25% 機率埋設微型光雷。",
        {
          name: "鋼索光雷",
          description: "鋼索攻擊附加光雷陷阱。",
          damage: { type: "physical", multiplier: 1.35 },
          range: { radius: 165 },
          attackInterval: 1.2,
          effects: {
            statusEffects: [
              {
                type: "bleed",
                value: 0.15,
                duration: 3,
              },
            ],
            special: {
              trapChance: 0.25,
              trapDamageMultiplier: 2,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·獵殺封鎖線",
        "在道路佈下持續 4 秒的電網，降低 45% 移速。",
        9,
        4,
        { length: 240, width: 35 },
        {
          damage: {
            type: "electric",
            multiplier: 0.25,
            duration: 4,
            ticksPerSecond: 1,
          },
          statusEffects: [
            {
              type: "slow",
              value: 0.45,
              duration: 4,
            },
          ],
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·獵殺封鎖線",
        "強化封鎖線，縮短施放間隔。",
        7,
        4,
        { length: 280, width: 45 },
        {
          damage: {
            type: "electric",
            multiplier: 0.35,
            duration: 4,
            ticksPerSecond: 1,
          },
          statusEffects: [
            {
              type: "slow",
              value: 0.45,
              duration: 4,
            },
          ],
        }
      ),

      level5: saintMark(
        "聖痕·天羅地網",
        "在全地圖路徑轉角佈滿高壓光刃陷阱，持續 6 秒。",
        26,
        6,
        { global: true },
        {
          damage: {
            type: "electric",
            multiplier: 2,
          },
          statusEffects: [
            {
              type: "bleed",
              value: 0.3,
              duration: 4,
            },
          ],
          special: {
            trapAtEveryCorner: true,
            trapDuration: 6,
            highVoltage: true,
          },
        },
        "skill_web_trap"
      ),
    },
  },


  /* ==========================================================
   * SR RARITY
   * ========================================================== */


  /* 05. 曜光淨化者 */
  solar_purifier: {
    id: "solar_purifier",
    name: "曜光淨化者",
    rarity: "SR",
    recruitCost: 110,
    themeColor: "#FFB84D",
    spriteId: "hunter_solar_purifier",

    baseAttack: 40,
    baseRange: 185,
    baseAttackInterval: 1.1,
    baseDamageType: "light",

    growth: {
      level1: weaponUpgrade(
        1,
        "紫外光濺射",
        "釋放紫外光攻擊並濺射周圍敵人。",
        {
          name: "紫外光砲",
          description: "具有濺射效果的紫外光攻擊。",
          damage: { type: "light", multiplier: 1 },
          range: { radius: 185 },
          attackInterval: 1.1,
          effects: {
            special: {
              splashRadius: 45,
              splashDamageMultiplier: 0.5,
            },
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "聚能日輪砲",
        "將紫外光凝聚為日輪砲，附加持續灼傷。",
        {
          name: "聚能日輪砲",
          description: "聚能光砲附加持續灼傷。",
          damage: { type: "light", multiplier: 1.6 },
          range: { radius: 210 },
          attackInterval: 1.2,
          effects: {
            statusEffects: [
              {
                type: "burn",
                value: 0.25,
                duration: 4,
              },
            ],
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·借日之儀",
        "展開灼熱光環，持續灼燒附近敵人。",
        10,
        3,
        { radius: 135 },
        {
          damage: {
            type: "fire",
            multiplier: 0.45,
            duration: 3,
            ticksPerSecond: 1,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·借日之儀",
        "光環範圍增加 30%，敵人承受所有傷害增加 15%。",
        10,
        3,
        { radius: 175.5 },
        {
          damage: {
            type: "fire",
            multiplier: 0.6,
            duration: 3,
            ticksPerSecond: 1,
          },
          damageTakenMultiplier: 1.15,
        }
      ),

      level5: saintMark(
        "聖痕·白晝降臨",
        "展開持續 5 秒的人工白晝領域，造成高額光傷並封印敵人加速與回血。",
        30,
        5,
        { radius: 300 },
        {
          damage: {
            type: "light",
            multiplier: 6,
          },
          statusEffects: [
            {
              type: "attack_suppression",
              value: 1,
              duration: 5,
            },
            {
              type: "healing_reduction",
              value: 1,
              duration: 5,
            },
          ],
          special: {
            disableEnemyAcceleration: true,
            disableEnemyHealing: true,
          },
        },
        "skill_daylight"
      ),
    },
  },


  /* 06. 聖契驅魔師 */
  holy_exorcist: {
    id: "holy_exorcist",
    name: "聖契驅魔師",
    rarity: "SR",
    recruitCost: 110,
    themeColor: "#FFD76A",
    spriteId: "hunter_holy_exorcist",

    baseAttack: 42,
    baseRange: 190,
    baseAttackInterval: 1.25,
    baseDamageType: "holy",

    growth: {
      level1: weaponUpgrade(
        1,
        "聖水弩",
        "聖水弩箭無視目標 30% 護甲。",
        {
          name: "聖水弩",
          description: "穿透部分護甲的神聖弩箭。",
          damage: { type: "holy", multiplier: 1 },
          range: { radius: 190 },
          attackInterval: 1.25,
          effects: {
            armorReduction: 0.30,
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "永久聖痕",
        "每次命中永久削減目標 10% 護甲。",
        {
          name: "永久聖痕弩箭",
          description: "命中永久削減敵人護甲。",
          damage: { type: "holy", multiplier: 1.5 },
          range: { radius: 200 },
          attackInterval: 1.15,
          effects: {
            armorReduction: 0.30,
            special: {
              permanentArmorReductionPerHit: 0.10,
              maxArmorReduction: 1,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·貪婪天平",
        "施加血契烙印，擊殺目標可獲得額外 30% 賞金。",
        12,
        6,
        { radius: 220 },
        {
          bountyMultiplier: 1.30,
          statusEffects: [
            {
              type: "mark",
              value: 1,
              duration: 6,
            },
          ],
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·貪婪天平",
        "縮短施放間隔，並連結 3 名敵人共享 25% 傷害。",
        9,
        6,
        { radius: 240 },
        {
          bountyMultiplier: 1.30,
          special: {
            linkedTargetCount: 3,
            sharedDamageRatio: 0.25,
          },
          statusEffects: [
            {
              type: "mark",
              value: 1,
              duration: 6,
            },
          ],
        }
      ),

      level5: saintMark(
        "聖痕·神罰共鳴",
        "使自身與鄰近獵人 6 秒內攻速提升 60%，攻擊附帶無視護甲的神聖傷害。",
        25,
        6,
        { radius: 180 },
        {
          attackSpeedBonus: 0.60,
          damage: {
            type: "holy",
            multiplier: 0.4,
            ignoreArmor: true,
          },
          special: {
            affectsSelf: true,
            affectsNearbyHunters: true,
            grantHolyDamage: true,
          },
        },
        "skill_divine_resonance"
      ),
    },
  },


  /* 07. 咒血鍊金師 */
  blood_alchemist: {
    id: "blood_alchemist",
    name: "咒血鍊金師",
    rarity: "SR",
    recruitCost: 125,
    themeColor: "#FF365F",
    spriteId: "hunter_blood_alchemist",

    baseAttack: 45,
    baseRange: 180,
    baseAttackInterval: 1.4,
    baseDamageType: "corrosion",

    growth: {
      level1: weaponUpgrade(
        1,
        "腐蝕酸液",
        "對敵人造成持續腐蝕毒傷。",
        {
          name: "腐蝕酸液",
          description: "持續腐蝕敵人。",
          damage: {
            type: "corrosion",
            multiplier: 0.35,
            duration: 4,
            ticksPerSecond: 1,
          },
          range: { radius: 180 },
          attackInterval: 1.4,
          effects: {
            statusEffects: [
              {
                type: "poison",
                value: 0.25,
                duration: 4,
                stackable: true,
                maxStacks: 5,
              },
            ],
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "腐蝕榴彈",
        "榴彈爆炸後留下持續 3 秒的腐蝕地面。",
        {
          name: "腐蝕榴彈",
          description: "爆炸後形成腐蝕區域。",
          damage: { type: "corrosion", multiplier: 1.8 },
          range: { radius: 190 },
          attackInterval: 1.6,
          effects: {
            statusEffects: [
              {
                type: "poison",
                value: 0.25,
                duration: 4,
                stackable: true,
                maxStacks: 5,
              },
            ],
            special: {
              groundCorrosionDuration: 3,
              groundCorrosionRadius: 55,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·深淵瘟疫",
        "引爆中毒敵人當前生命值 12% 的法術傷害，並傳染毒素。",
        10,
        0,
        { radius: 220 },
        {
          damage: {
            type: "magic",
            multiplier: 0,
          },
          special: {
            currentHpDamageRatio: 0.12,
            damageBasedOnCurrentHp: true,
            spreadPoison: true,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·深淵瘟疫",
        "縮短施放間隔，強化瘟疫傳播。",
        8,
        0,
        { radius: 250 },
        {
          damage: {
            type: "magic",
            multiplier: 0,
          },
          special: {
            currentHpDamageRatio: 0.12,
            damageBasedOnCurrentHp: true,
            spreadPoison: true,
            spreadRadius: 100,
          },
        }
      ),

      level5: saintMark(
        "聖痕·原罪沸騰",
        "引爆全場異常狀態層數，並使目標 5 秒內承受持續傷害翻倍。",
        30,
        5,
        { global: true },
        {
          detonateStatusEffects: true,
          statusDamageMultiplier: 2,
          damage: {
            type: "corrosion",
            multiplier: 3,
          },
          special: {
            detonateAllStacks: true,
            doubleDamageOverTime: true,
          },
        },
        "skill_original_sin"
      ),
    },
  },


  /* 08. 鏡像幻術師 */
  mirror_illusionist: {
    id: "mirror_illusionist",
    name: "鏡像幻術師",
    rarity: "SR",
    recruitCost: 115,
    themeColor: "#BA72FF",
    spriteId: "hunter_mirror_illusionist",

    baseAttack: 38,
    baseRange: 190,
    baseAttackInterval: 1.2,
    baseDamageType: "magic",

    growth: {
      level1: weaponUpgrade(
        1,
        "稜鏡光束",
        "光束在 2 名敵人之間折射。",
        {
          name: "稜鏡光束",
          description: "折射光束攻擊。",
          damage: { type: "magic", multiplier: 1 },
          range: { radius: 190 },
          attackInterval: 1.2,
          effects: {
            bounceTargets: 2,
            bounceDamageMultiplier: 0.75,
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "多重稜鏡",
        "折射目標增加至 3 名，並提升傷害。",
        {
          name: "多重稜鏡光束",
          description: "強化三重折射光束。",
          damage: { type: "magic", multiplier: 1.35 },
          range: { radius: 210 },
          attackInterval: 1.1,
          effects: {
            bounceTargets: 3,
            bounceDamageMultiplier: 0.85,
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·迷途幻境",
        "投射幻影，使接觸敵人混亂逆行 1.5 秒。",
        10,
        1.5,
        { radius: 180 },
        {
          statusEffects: [
            {
              type: "confusion",
              value: 1,
              duration: 1.5,
            },
            {
              type: "reverse",
              value: 1,
              duration: 1.5,
            },
          ],
          reverseMovement: true,
          special: {
            illusionDuration: 1.5,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·迷途幻境",
        "縮短施放間隔並擴大幻影範圍。",
        8,
        1.5,
        { radius: 220 },
        {
          statusEffects: [
            {
              type: "confusion",
              value: 1,
              duration: 1.5,
            },
            {
              type: "reverse",
              value: 1,
              duration: 1.5,
            },
          ],
          reverseMovement: true,
          special: {
            illusionDuration: 1.5,
          },
        }
      ),

      level5: saintMark(
        "聖痕·鏡界反轉",
        "展開持續 4 秒的鏡像領域，使領域內敵人強制逆行並互相攻擊。",
        30,
        4,
        { radius: 260 },
        {
          reverseMovement: true,
          statusEffects: [
            {
              type: "reverse",
              value: 1,
              duration: 4,
            },
            {
              type: "confusion",
              value: 1,
              duration: 4,
            },
          ],
          forceFriendlyFire: true,
          special: {
            mirrorField: true,
            fieldDuration: 4,
          },
        },
        "skill_mirror_reversal"
      ),
    },
  },


  /* 09. 機巧守望者 */
  mechanical_watcher: {
    id: "mechanical_watcher",
    name: "機巧守望者",
    rarity: "SR",
    recruitCost: 120,
    themeColor: "#C99B54",
    spriteId: "hunter_mechanical_watcher",

    baseAttack: 22,
    baseRange: 210,
    baseAttackInterval: 0.2,
    baseDamageType: "physical",

    growth: {
      level1: weaponUpgrade(
        1,
        "高速機槍",
        "以高速機槍持續掃射敵人。",
        {
          name: "高速機槍",
          description: "高速連射機槍。",
          damage: { type: "physical", multiplier: 0.2 },
          range: { radius: 210 },
          attackInterval: 0.2,
        }
      ),

      level2: weaponUpgrade(
        2,
        "追蹤微型飛彈",
        "每 4 次攻擊發射一枚追蹤飛彈。",
        {
          name: "高速機槍與追蹤飛彈",
          description: "每四次射擊觸發追蹤飛彈。",
          damage: { type: "physical", multiplier: 0.25 },
          range: { radius: 230 },
          attackInterval: 0.18,
          effects: {
            homing: true,
            special: {
              missileEveryHits: 4,
              missileDamageMultiplier: 2.5,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·自律獵殺蜂",
        "召喚 2 架巡邏無人機，沿街追擊敵人。",
        11,
        5,
        { radius: 300 },
        {
          summonCount: 2,
          summonDuration: 5,
          special: {
            droneDamageMultiplier: 0.7,
            droneHoming: true,
            dronePatrol: true,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·自律獵殺蜂",
        "召喚無人機數量提升至 3 架。",
        9,
        5,
        { radius: 320 },
        {
          summonCount: 3,
          summonDuration: 5,
          special: {
            droneDamageMultiplier: 0.8,
            droneHoming: true,
            dronePatrol: true,
          },
        }
      ),

      level5: saintMark(
        "聖痕·天基軌道砲",
        "鎖定敵群密集區，進行持續 3 秒的衛星雷射追蹤掃射。",
        28,
        3,
        { global: true },
        {
          damage: {
            type: "light",
            multiplier: 1.2,
            duration: 3,
            ticksPerSecond: 5,
          },
          penetration: -1,
          special: {
            targetDensityLock: true,
            satelliteLaser: true,
            trackingDuration: 3,
          },
        },
        "skill_orbital_cannon"
      ),
    },
  },


  /* 10. 猩紅醫師 */
  scarlet_doctor: {
    id: "scarlet_doctor",
    name: "猩紅醫師",
    rarity: "SR",
    recruitCost: 115,
    themeColor: "#D94355",
    spriteId: "hunter_scarlet_doctor",

    baseAttack: 35,
    baseRange: 175,
    baseAttackInterval: 1.1,
    baseDamageType: "physical",

    growth: {
      level1: weaponUpgrade(
        1,
        "銀針注射",
        "銀針降低目標 50% 受治療量，並標記脆弱。",
        {
          name: "銀針",
          description: "造成脆弱標記的銀針攻擊。",
          damage: { type: "physical", multiplier: 1 },
          range: { radius: 175 },
          attackInterval: 1.1,
          effects: {
            healingReduction: 0.5,
            statusEffects: [
              {
                type: "vulnerability",
                value: 0.25,
                duration: 4,
              },
            ],
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "強效銀針",
        "強化銀針，維持受治療抑制與暴擊易傷效果。",
        {
          name: "強效銀針",
          description: "強化脆弱標記。",
          damage: { type: "physical", multiplier: 1.4 },
          range: { radius: 190 },
          attackInterval: 1,
          effects: {
            healingReduction: 0.5,
            criticalDamageBonus: 0.25,
            statusEffects: [
              {
                type: "vulnerability",
                value: 0.25,
                duration: 5,
              },
            ],
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·腎上腺素",
        "提升鄰近獵人 4 秒攻速 35%，並榨取額外賞金。",
        10,
        4,
        { radius: 180 },
        {
          attackSpeedBonus: 0.35,
          bountyMultiplier: 1.15,
          special: {
            affectsNearbyHunters: true,
            adrenaline: true,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·腎上腺素",
        "縮短施放間隔，維持腎上腺素效果。",
        8,
        4,
        { radius: 200 },
        {
          attackSpeedBonus: 0.35,
          bountyMultiplier: 1.15,
          special: {
            affectsNearbyHunters: true,
            adrenaline: true,
          },
        }
      ),

      level5: saintMark(
        "聖痕·禁忌超載",
        "全場獵人 6 秒內攻速提升 50%，暴擊率提升 25%。",
        30,
        6,
        { global: true },
        {
          attackSpeedBonus: 0.50,
          criticalChanceBonus: 0.25,
          special: {
            affectsAllHunters: true,
            adrenalineOverload: true,
          },
        },
        "skill_forbidden_overload"
      ),
    },
  },


  /* ==========================================================
   * SSR RARITY
   * ========================================================== */


  /* 11. 銀彈處刑者 */
  silver_executioner: {
    id: "silver_executioner",
    name: "銀彈處刑者",
    rarity: "SSR",
    recruitCost: 120,
    themeColor: "#E9F5FF",
    spriteId: "hunter_silver_executioner",

    baseAttack: 65,
    baseRange: 420,
    baseAttackInterval: 2,
    baseDamageType: "physical",

    growth: {
      level1: weaponUpgrade(
        1,
        "改裝左輪",
        "使用高威力改裝左輪射擊敵人。",
        {
          name: "改裝左輪",
          description: "高威力左輪射擊。",
          damage: { type: "physical", multiplier: 1.5 },
          range: { radius: 300 },
          attackInterval: 2,
        }
      ),

      level2: weaponUpgrade(
        2,
        "退魔狙擊槍",
        "改裝為超遠射程狙擊槍，暴擊造成真實傷害。",
        {
          name: "退魔狙擊槍",
          description: "超遠距離狙擊。",
          damage: { type: "physical", multiplier: 2 },
          range: { radius: 420 },
          attackInterval: 2.2,
          effects: {
            criticalDamageBonus: 0.5,
            special: {
              criticalDealsTrueDamage: true,
              longRangeBonus: 0.5,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·血月準星",
        "每 8 秒必定命中最高血量目標，發射貫穿彈。",
        8,
        0,
        { global: true },
        {
          damage: {
            type: "true",
            multiplier: 3,
            ignoreArmor: true,
          },
          penetration: -1,
          special: {
            target: "highest_hp",
            guaranteedHit: true,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·血月準星",
        "縮短施放間隔，對生命值低於 30% 的敵人造成雙倍傷害。",
        6,
        0,
        { global: true },
        {
          damage: {
            type: "true",
            multiplier: 3,
            ignoreArmor: true,
          },
          penetration: -1,
          special: {
            target: "highest_hp",
            guaranteedHit: true,
            executeHpThreshold: 0.30,
            lowHpDamageMultiplier: 2,
          },
        }
      ),

      level5: saintMark(
        "聖痕·終末審判",
        "天罰光束對全場最高血量敵人造成巨額真實傷害，擊殺返還 50% 冷卻。",
        25,
        0,
        { global: true },
        {
          damage: {
            type: "true",
            multiplier: 12,
            ignoreArmor: true,
          },
          cooldownRefund: 0.5,
          special: {
            target: "highest_hp",
            guaranteedHit: true,
            executeOnKill: true,
          },
        },
        "skill_final_judgment"
      ),
    },
  },


  /* 12. 蒼穹審判官 */
  sky_judge: {
    id: "sky_judge",
    name: "蒼穹審判官",
    rarity: "SSR",
    recruitCost: 140,
    themeColor: "#F4F1D5",
    spriteId: "hunter_sky_judge",

    baseAttack: 48,
    baseRange: 250,
    baseAttackInterval: 0.65,
    baseDamageType: "holy",

    growth: {
      level1: weaponUpgrade(
        1,
        "雙槍與浮游光刃",
        "雙槍搭配浮游光刃進行高頻連射。",
        {
          name: "雙槍與浮游光刃",
          description: "雙武器協同攻擊。",
          damage: { type: "holy", multiplier: 0.65 },
          range: { radius: 250 },
          attackInterval: 0.65,
          effects: {
            special: {
              floatingBlades: 2,
              bladeDamageMultiplier: 0.35,
            },
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "天穹雙槍",
        "提升光刃協同攻擊效率。",
        {
          name: "天穹雙槍與光刃",
          description: "強化浮游光刃。",
          damage: { type: "holy", multiplier: 0.9 },
          range: { radius: 280 },
          attackInterval: 0.55,
          effects: {
            special: {
              floatingBlades: 3,
              bladeDamageMultiplier: 0.45,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·天穹光矛",
        "每 8 秒降下光矛，貫穿直線敵人並留下灼熱軌跡。",
        8,
        3,
        { length: 420, width: 45 },
        {
          damage: { type: "light", multiplier: 2.5 },
          penetration: -1,
          special: {
            trailDamageMultiplier: 0.35,
            trailDuration: 3,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·天穹光矛",
        "強化光矛傷害與灼熱軌跡。",
        8,
        3,
        { length: 460, width: 55 },
        {
          damage: { type: "light", multiplier: 3 },
          penetration: -1,
          special: {
            trailDamageMultiplier: 0.45,
            trailDuration: 3,
          },
        }
      ),

      level5: saintMark(
        "聖痕·聖劍天罰雨",
        "全地圖隨機落下 15 道高傷聖劍光束轟炸。",
        28,
        0,
        { global: true },
        {
          damage: {
            type: "holy",
            multiplier: 5,
          },
          special: {
            strikeCount: 15,
            randomGlobalTargets: true,
            explosionRadius: 65,
          },
        },
        "skill_sword_rain"
      ),
    },
  },


  /* 13. 永夜噬神者 */
  eternal_night_devourer: {
    id: "eternal_night_devourer",
    name: "永夜噬神者",
    rarity: "SSR",
    recruitCost: 150,
    themeColor: "#8E245B",
    spriteId: "hunter_eternal_night_devourer",

    baseAttack: 58,
    baseRange: 190,
    baseAttackInterval: 1.15,
    baseDamageType: "shadow",

    growth: {
      level1: weaponUpgrade(
        1,
        "暗影鐮刀",
        "使用暗影鐮刀斬擊敵人，對殘血敵人具有暴擊能力。",
        {
          name: "暗影鐮刀",
          description: "殘血特攻鐮刀。",
          damage: { type: "shadow", multiplier: 1.5 },
          range: { radius: 190 },
          attackInterval: 1.15,
          effects: {
            criticalDamageBonus: 0.5,
            special: {
              lowHpCriticalThreshold: 0.30,
              lowHpCriticalChance: 0.5,
            },
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "深夜收割",
        "強化鐮刀斬擊與殘血暴擊。",
        {
          name: "深夜收割鐮刀",
          description: "強化暗影斬擊。",
          damage: { type: "shadow", multiplier: 2 },
          range: { radius: 210 },
          attackInterval: 1,
          effects: {
            criticalDamageBonus: 0.75,
            special: {
              lowHpCriticalThreshold: 0.35,
              lowHpCriticalChance: 0.6,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·深淵漩渦",
        "展開暗影漩渦，微幅聚集敵人並造成真實傷害。",
        9,
        2,
        { radius: 160 },
        {
          damage: {
            type: "true",
            multiplier: 0.8,
            ignoreArmor: true,
          },
          special: {
            pullStrength: 0.3,
            pullEnemies: true,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·深淵漩渦",
        "強化暗影漩渦的聚怪能力與傷害。",
        9,
        2.5,
        { radius: 190 },
        {
          damage: {
            type: "true",
            multiplier: 1.1,
            ignoreArmor: true,
          },
          special: {
            pullStrength: 0.4,
            pullEnemies: true,
          },
        }
      ),

      level5: saintMark(
        "聖痕·深淵吞噬",
        "處決射程內生命值低於 25% 的非 Boss 敵人，每處決一隻獲得 30 賞金。",
        30,
        0,
        { radius: 240 },
        {
          executeHpThreshold: 0.25,
          executeBossRestriction: "exclude_boss",
          bountyPerKill: 30,
          special: {
            instantExecute: true,
            targetRestriction: "non_boss",
          },
        },
        "skill_abyss_devour"
      ),
    },
  },


  /* 14. 時鐘塔觀測者 */
  clocktower_observer: {
    id: "clocktower_observer",
    name: "時鐘塔觀測者",
    rarity: "SSR",
    recruitCost: 150,
    themeColor: "#75BFFF",
    spriteId: "hunter_clocktower_observer",

    baseAttack: 44,
    baseRange: 230,
    baseAttackInterval: 1.3,
    baseDamageType: "magic",

    growth: {
      level1: weaponUpgrade(
        1,
        "重力波",
        "釋放重力波，降低敵人移動速度 30%。",
        {
          name: "重力波",
          description: "重力場攻擊。",
          damage: { type: "magic", multiplier: 1 },
          range: { radius: 230 },
          attackInterval: 1.3,
          effects: {
            statusEffects: [
              {
                type: "slow",
                value: 0.30,
                duration: 3,
              },
            ],
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "五層時痕",
        "重力波累積 5 層時痕後觸發無甲爆炸。",
        {
          name: "五層時痕重力波",
          description: "累積時間印記並引爆。",
          damage: { type: "magic", multiplier: 1.4 },
          range: { radius: 250 },
          attackInterval: 1.2,
          effects: {
            statusEffects: [
              {
                type: "slow",
                value: 0.30,
                duration: 3,
              },
            ],
            special: {
              timeMarkPerHit: 1,
              maxTimeMarks: 5,
              explosionAtMaxStacks: true,
              explosionDamageMultiplier: 3,
              explosionIgnoresArmor: true,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·時間膨脹力場",
        "展開鐘錶法陣，降低敵人移速 65%，結束時拉回 3.5 秒前的位置。",
        11,
        3,
        { radius: 200 },
        {
          statusEffects: [
            {
              type: "slow",
              value: 0.65,
              duration: 3,
            },
          ],
          rewindPosition: 3.5,
          special: {
            recordEnemyPositions: true,
            rewindAfterField: true,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·時間膨脹力場",
        "縮短施放間隔，強化時間力場。",
        9,
        3,
        { radius: 240 },
        {
          statusEffects: [
            {
              type: "slow",
              value: 0.65,
              duration: 3,
            },
          ],
          rewindPosition: 3.5,
          special: {
            recordEnemyPositions: true,
            rewindAfterField: true,
          },
        }
      ),

      level5: saintMark(
        "聖痕·永恆時停",
        "全地圖時間靜止 4 秒，期間累積所有傷害並在結束瞬間引爆。",
        35,
        4,
        { global: true },
        {
          accumulateDamage: true,
          damage: {
            type: "true",
            multiplier: 1,
            ignoreArmor: true,
          },
          special: {
            stopGlobalTime: true,
            accumulateAllDamage: true,
            detonateAfterTimeStop: true,
          },
        },
        "skill_eternal_time_stop"
      ),
    },
  },


  /* 15. 黃昏鎮魂曲 */
  twilight_requiem: {
    id: "twilight_requiem",
    name: "黃昏鎮魂曲",
    rarity: "SSR",
    recruitCost: 145,
    themeColor: "#B45A91",
    spriteId: "hunter_twilight_requiem",

    baseAttack: 52,
    baseRange: 270,
    baseAttackInterval: 1.2,
    baseDamageType: "sonic",

    growth: {
      level1: weaponUpgrade(
        1,
        "穿透音刃",
        "發射直線穿透音刃，造成連鎖共振法術傷害。",
        {
          name: "穿透音刃",
          description: "直線音波穿透攻擊。",
          damage: { type: "magic", multiplier: 1.2 },
          range: { length: 270, width: 35 },
          attackInterval: 1.2,
          effects: {
            penetration: -1,
            bounceTargets: 2,
            bounceDamageMultiplier: 0.7,
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "黃昏共振",
        "提升音刃穿透與連鎖共振傷害。",
        {
          name: "黃昏共振音刃",
          description: "強化穿透音刃。",
          damage: { type: "magic", multiplier: 1.7 },
          range: { length: 300, width: 45 },
          attackInterval: 1.1,
          effects: {
            penetration: -1,
            bounceTargets: 3,
            bounceDamageMultiplier: 0.8,
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·亡靈安魂曲",
        "靈魂綁定 5 名敵人，共享 40% 真實傷害。",
        9,
        5,
        { radius: 260 },
        {
          damage: {
            type: "true",
            multiplier: 0,
            ignoreArmor: true,
          },
          special: {
            linkedTargetCount: 5,
            sharedDamageRatio: 0.40,
            sharedDamageType: "true",
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·亡靈安魂曲",
        "靈魂綁定目標提升至 7 名。",
        7.5,
        5,
        { radius: 280 },
        {
          damage: {
            type: "true",
            multiplier: 0,
            ignoreArmor: true,
          },
          special: {
            linkedTargetCount: 7,
            sharedDamageRatio: 0.40,
            sharedDamageType: "true",
          },
        }
      ),

      level5: saintMark(
        "聖痕·諸神黃昏交響曲",
        "全屏五線譜音波震盪，斬殺 20% 血量以下非 Boss 敵人，永久提升全場獵人 5% 攻擊力，最多疊加 8 層。",
        32,
        0,
        { global: true },
        {
          damage: {
            type: "true",
            multiplier: 5,
            ignoreArmor: true,
          },
          executeHpThreshold: 0.20,
          executeBossRestriction: "exclude_boss",
          permanent: true,
          permanentAttackBonus: 0.05,
          maxPermanentStacks: 8,
          special: {
            fullScreenWave: true,
            staffLines: 5,
            permanentBuffAffectsAllHunters: true,
          },
        },
        "skill_gods_requiem"
      ),
    },
  },


  /* 16. 深淵骨鯨使徒 */
  abyssal_bone_whale: {
    id: "abyssal_bone_whale",
    name: "深淵骨鯨使徒",
    rarity: "SSR",
    recruitCost: 155,
    themeColor: "#A9D6E8",
    spriteId: "hunter_abyssal_bone_whale",

    baseAttack: 68,
    baseRange: 300,
    baseAttackInterval: 1.6,
    baseDamageType: "physical",

    growth: {
      level1: weaponUpgrade(
        1,
        "鯨骨重弩",
        "使用鯨骨重弩貫穿敵人，附帶潮汐泡沫震碎 20% 護甲。",
        {
          name: "鯨骨重弩",
          description: "高穿透鯨骨弩箭。",
          damage: { type: "physical", multiplier: 1.6 },
          range: { radius: 300 },
          attackInterval: 1.6,
          effects: {
            penetration: -1,
            armorReduction: 0.20,
            special: {
              tidalFoam: true,
              foamDamageMultiplier: 0.3,
            },
          },
        }
      ),

      level2: weaponUpgrade(
        2,
        "幽海鯨骨重弩",
        "強化鯨骨弩箭，增加穿透與潮汐泡沫傷害。",
        {
          name: "幽海鯨骨重弩",
          description: "強化穿透重弩。",
          damage: { type: "physical", multiplier: 2 },
          range: { radius: 330 },
          attackInterval: 1.5,
          effects: {
            penetration: -1,
            armorReduction: 0.20,
            special: {
              tidalFoam: true,
              foamDamageMultiplier: 0.5,
            },
          },
        }
      ),

      level3: ritualUpgrade(
        3,
        "儀式·幽海鯨鳴",
        "釋放深海聲納波紋，造成法術傷害、降低 40% 回血並使敵人承受範圍傷害增加 20%。",
        9,
        4,
        { radius: 220 },
        {
          damage: {
            type: "magic",
            multiplier: 1.2,
          },
          healingReduction: 0.40,
          damageTakenMultiplier: 1.20,
          special: {
            sonarWave: true,
            areaDamageTakenBonus: 0.20,
          },
        }
      ),

      level4: ritualUpgrade(
        4,
        "儀式·幽海鯨鳴",
        "縮短施放間隔，強化聲納波紋。",
        7.5,
        4,
        { radius: 250 },
        {
          damage: {
            type: "magic",
            multiplier: 1.5,
          },
          healingReduction: 0.40,
          damageTakenMultiplier: 1.20,
          special: {
            sonarWave: true,
            areaDamageTakenBonus: 0.20,
          },
        }
      ),

      level5: saintMark(
        "聖痕·利維坦巨骸降臨",
        "召喚巨型幽藍骨鯨虛影沿整條街道反向衝撞，造成巨額真實傷害並使敵人浮空暈眩 1.2 秒。",
        32,
        1.2,
        { length: 9999, width: 180 },
        {
          damage: {
            type: "true",
            multiplier: 10,
            ignoreArmor: true,
          },
          statusEffects: [
            {
              type: "airborne",
              value: 1,
              duration: 1.2,
            },
            {
              type: "stun",
              value: 1.2,
              duration: 1.2,
            },
          ],
          knockbackDistance: 100,
          penetration: -1,
          special: {
            summonBoneWhale: true,
            reverseStreetDirection: true,
            giantWhale: true,
          },
        },
        "skill_leviathan_bone_whale"
      ),
    },
  },

};


/* ============================================================
 * 9. HUNTER COLLECTION HELPERS
 * ============================================================ */


/**
 * 取得全部獵人。
 */
export function getAllHunters(): HunterConfig[] {
  return Object.values(HUNTERS);
}


/**
 * 依照 ID 取得獵人。
 */
export function getHunterById(
  id: HunterId
): HunterConfig {
  return HUNTERS[id];
}


/**
 * 依照稀有度取得獵人。
 */
export function getHuntersByRarity(
  rarity: HunterRarity
): HunterConfig[] {
  return Object.values(HUNTERS).filter(
    hunter => hunter.rarity === rarity
  );
}


/**
 * 取得獵人的指定等級成長資料。
 */
export function getHunterGrowth(
  hunter: HunterConfig,
  level: 1 | 2 | 3 | 4 | 5
): WeaponUpgradeConfig | RitualUpgradeConfig | SaintMarkConfig {

  switch (level) {
    case 1:
      return hunter.growth.level1;

    case 2:
      return hunter.growth.level2;

    case 3:
      return hunter.growth.level3;

    case 4:
      return hunter.growth.level4;

    case 5:
      return hunter.growth.level5;
  }
}


/**
 * 取得指定等級的自動技能。
 *
 * Lv.3、Lv.4 才會有自動儀式技能。
 */
export function getHunterRitual(
  hunter: HunterConfig,
  level: 3 | 4
): RitualSkillConfig {
  return hunter.growth[
    level === 3 ? "level3" : "level4"
  ].skill;
}


/**
 * 取得 Lv.5 主動技能。
 *
 * 可直接用於底部快捷欄。
 */
export function getHunterActiveSkill(
  hunter: HunterConfig
): SaintMarkSkillConfig {
  return hunter.growth.level5.skill;
}


/**
 * 取得目前獵人的自動技能冷卻。
 */
export function getHunterAutoSkillCooldown(
  hunter: HunterConfig,
  level: 3 | 4
): number {
  return getHunterRitual(hunter, level).cooldown;
}


/**
 * 取得稀有度抽卡機率。
 */
export function getGachaRate(
  rarity: HunterRarity
): number {
  return HUNTER_ECONOMY.gachaRates[rarity];
}


/**
 * 確認指定等級是否解鎖主動技能。
 */
export function hasUnlockedActiveSkill(
  level: number
): boolean {
  return level >= 5;
}


/* ============================================================
 * 10. CONFIG VALIDATION
 * ============================================================ */

/**
 * 檢查獵人設定是否完整。
 *
 * 可於遊戲初始化時呼叫。
 */
export function validateHunterConfig(): boolean {
  const hunters = Object.values(HUNTERS);

  if (hunters.length !== 16) {
    throw new Error(
      `Hunter count error: expected 16, got ${hunters.length}`
    );
  }

  const rarityCounts = {
    R: 0,
    SR: 0,
    SSR: 0,
  };

  for (const hunter of hunters) {
    rarityCounts[hunter.rarity]++;

    const levels = [
      hunter.growth.level1,
      hunter.growth.level2,
      hunter.growth.level3,
      hunter.growth.level4,
      hunter.growth.level5,
    ];

    if (levels.some((item, index) => item.level !== index + 1)) {
      throw new Error(
        `Invalid growth levels: ${hunter.name}`
      );
    }

    if (
      hunter.growth.level3.skill.trigger !== "automatic" ||
      hunter.growth.level4.skill.trigger !== "automatic"
    ) {
      throw new Error(
        `Invalid ritual trigger: ${hunter.name}`
      );
    }

    if (
      hunter.growth.level5.skill.trigger !== "manual" ||
      !hunter.growth.level5.skill.unlocksShortcut
    ) {
      throw new Error(
        `Invalid Saint Mark skill: ${hunter.name}`
      );
    }

    if (!hunter.themeColor || !hunter.spriteId) {
      throw new Error(
        `Missing visual configuration: ${hunter.name}`
      );
    }
  }

  if (
    rarityCounts.R !== 4 ||
    rarityCounts.SR !== 6 ||
    rarityCounts.SSR !== 6
  ) {
    throw new Error(
      `Invalid rarity distribution: ${JSON.stringify(rarityCounts)}`
    );
  }

  return true;
}
