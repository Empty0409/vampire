
/* ============================================================
 * 夜幕獵人：都市防線
 * Core Game Engine
 *
 * File: src/engine/GameEngine.ts
 *
 * Features:
 * - HTML5 Canvas rendering
 * - Urban night environment
 * - Hunter and vampire rendering
 * - 3-stage hunter evolution visuals
 * - Ritual cooldown circles
 * - Saint Mark active skill effects
 * - Screen shake
 * - Combat and damage calculations
 * - Control diminishing returns
 * - Execution damage cap
 * - Safe projectile cleanup
 * - Web Audio synthesized sound effects
 * ============================================================ */

import {
  HUNTERS,
  type HunterId,
  type DamageType,
  type SkillEffects,
  type RitualSkillConfig,
  type SaintMarkSkillConfig,
} from "../config/hunters";

import {
  ENEMIES,
  type EnemyId,
  type EnemyDamageType,
  type RoguelikeId,
  type RoguelikeEffectType,
  getEnemyArmor,
  getEnemySpeed,
  getDefenseDamage,
  getModifiedCooldown,
  getRoguelikeBonus,
  getRoguelikeMultiplier,
} from "../config/gameData";

import {
  pixelSprites,
  type AnimationFrame,
} from "../graphics/pixelSprites";


/* ============================================================
 * 1. ENGINE TYPES
 * ============================================================ */

export type EntityId = string;

export type ControlType =
  | "freeze"
  | "stun"
  | "knockback"
  | "reverse"
  | "time_stop";

export type SoftEffectType =
  | "slow"
  | "burn"
  | "poison"
  | "armor_break"
  | "vulnerable"
  | "bleed"
  | "corrosion"
  | "healing_reduction"
  | "attack_suppression"
  | "mark"
  | "reverse"
  | "confusion"
  | "airborne";

export type SkillStage =
  | 1
  | 2
  | 3
  | 4
  | 5;

export interface Vector2 {
  x: number;
  y: number;
}


export interface HunterEntity {
  id: EntityId;

  hunterId: HunterId;

  x: number;

  y: number;

  level: SkillStage;

  hp: number;

  maxHp: number;

  baseAttack: number;

  attack: number;

  attackSpeed: number;

  baseAttackSpeed: number;

  criticalChance: number;

  criticalDamage: number;

  holyDamageBonus: number;

  range: number;

  attackTimer: number;

  ritualCooldown: number;

  ritualTimer: number;

  saintMarkCooldown: number;

  saintMarkTimer: number;

  facing: number;

  targetId: EntityId | null;

  alive: boolean;

  activeSkillReady: boolean;

  animationTime: number;

  themeColor: string;

  ritualColor: string;

  weaponFlash: number;

  muzzleFlash: number;
}


export interface ControlRecord {
  type: ControlType;

  appliedAt: number;

  duration: number;
}


export interface StatusEffect {
  type: SoftEffectType;

  remaining: number;

  duration: number;

  magnitude: number;

  tickTimer: number;

  tickInterval: number;
}


export interface EnemyEntity {
  id: EntityId;

  enemyId: EnemyId;

  x: number;

  y: number;

  hp: number;

  maxHp: number;

  baseHp: number;

  armor: number;

  /** 建立敵人時的原始護甲，用於永久削甲計算。 */
  baseArmor: number;

  /** 永久削甲累積比例，範圍 0～0.95。 */
  permanentArmorReduction: number;

  /** 血族能力計時器。 */
  abilityTimers: Record<string, number>;

  /** 時間回溯技能用的位置歷史。 */
  positionHistory: Array<{ x: number; y: number; at: number }>;

  pendingRewindAt: number;

  rewindSeconds: number;

  /** 受到傷害倍率與治療抑制。 */
  damageTakenMultiplier: number;

  healingReduction: number;

  speed: number;

  baseSpeed: number;

  bounty: number;

  alive: boolean;

  isBoss: boolean;

  facing: number;

  moveProgress: number;

  pathIndex: number;

  controlHistory: ControlRecord[];

  controlImmuneUntil: number;

  hardControlCount: number;

  activeControl: ControlType | null;

  controlRemaining: number;

  slowMultiplier: number;

  statuses: StatusEffect[];

  animationTime: number;

  damageFlash: number;

  hitTimer: number;

  dashThresholdsTriggered: number;

  deathTime: number;

  markedForRemoval: boolean;
}


export interface Projectile {
  id: EntityId;

  x: number;

  y: number;

  targetId: EntityId | null;

  ownerId: EntityId;

  damage: number;

  speed: number;

  radius: number;

  damageType: EnemyDamageType;

  armorPenetration?: number;

  homing: boolean;

  alive: boolean;

  maxLifetime: number;

  lifetime: number;

  onHit?: (
    target: EnemyEntity
  ) => void;
}


export interface Particle {
  x: number;

  y: number;

  vx: number;

  vy: number;

  size: number;

  color: string;

  life: number;

  maxLife: number;

  gravity: number;
}


export interface FloatingText {
  x: number;

  y: number;

  text: string;

  color: string;

  life: number;

  maxLife: number;

  size: number;
}


export interface GamePath {
  points: Vector2[];
}


export interface EngineConfig {
  width: number;

  height: number;

  backgroundColor: string;

  pixelScale: number;

  enableParticles: boolean;

  enableScreenShake: boolean;

  enableAudio: boolean;
}


export interface GameState {
  running: boolean;

  paused: boolean;

  elapsed: number;

  frame: number;

  bounty: number;

  defenseHp: number;

  maxDefenseHp: number;

  wave: number;

  hunters: HunterEntity[];

  enemies: EnemyEntity[];

  projectiles: Projectile[];

  particles: Particle[];

  floatingTexts: FloatingText[];

  ownedRoguelikes: RoguelikeId[];

  requiemAttackStacks: number;

  screenShake: number;

  screenShakeTime: number;

  activeSaintMarkEffect: SaintMarkEffect | null;

  damageAccumulator: Map<EntityId, number>;

  destroyed: boolean;
}


export interface SaintMarkEffect {
  hunterId: EntityId;

  skillId: string;

  remaining: number;

  totalDuration: number;

  x: number;

  y: number;

  color: string;

  radius: number;

  damage: number;

  hitTargets: Set<EntityId>;

  effectType: string;

  /** 直接取自 HunterGrowthConfig.level5.skill.effects。 */
  effects: SkillEffects;

  elapsed: number;

  tickTimer: number;

  activated: boolean;
}


export interface EngineCallbacks {
  onEnemyKilled?: (
    enemy: EnemyEntity,
    bounty: number
  ) => void;

  onDefenseDamaged?: (
    damage: number,
    remainingHp: number
  ) => void;

  onHunterSkillUsed?: (
    hunter: HunterEntity,
    skillId: string
  ) => void;

  onRoguelikeTriggered?: (
    wave: number
  ) => void;

  onGameOver?: () => void;
}


/* ============================================================
 * 2. CONSTANTS
 * ============================================================ */

const MAX_DELTA = 0.05;

const CONTROL_HISTORY_WINDOW = 6;

const CONTROL_IMMUNITY_DURATION = 4;

const EXECUTION_DAMAGE_CAP = 15;

const MAX_REQUIEM_STACKS = 8;

const REQUIEM_ATTACK_PER_STACK = 0.05;

const PROJECTILE_CLEANUP_DISTANCE = 2000;

const PARTICLE_LIMIT = 600;

const FLOATING_TEXT_LIMIT = 100;

const TAU = Math.PI * 2;

const COLORS = {
  night: "#090B21",

  nightLight: "#151635",

  purple: "#272047",

  building: "#11162D",

  buildingLight: "#202747",

  window: "#E7C77D",

  windowBlue: "#6D8FB8",

  road: "#171B30",

  roadLine: "#38405A",

  lamp: "#FFB75D",

  mist: "#8CA5D8",

  white: "#FFFFFF",

  red: "#FF526C",

  green: "#78E7A4",

  gold: "#FFD66D",
};


/* ============================================================
 * 3. ENGINE UTILITIES
 * ============================================================ */

function clamp(
  value: number,
  min: number,
  max: number
): number {
  return Math.max(
    min,
    Math.min(max, value)
  );
}


function lerp(
  a: number,
  b: number,
  t: number
): number {
  return a + (b - a) * t;
}


function distance(
  a: Vector2,
  b: Vector2
): number {
  return Math.hypot(
    a.x - b.x,
    a.y - b.y
  );
}


function randomRange(
  min: number,
  max: number
): number {
  return min + Math.random() * (max - min);
}


function randomInt(
  min: number,
  max: number
): number {
  return Math.floor(
    randomRange(min, max + 1)
  );
}


function safeNumber(
  value: number,
  fallback = 0
): number {
  return Number.isFinite(value)
    ? value
    : fallback;
}


function makeId(): string {
  return (
    Math.random().toString(36).slice(2) +
    Date.now().toString(36)
  );
}


/* ============================================================
 * 4. WEB AUDIO SYNTHESIS
 * ============================================================ */

export class GameAudio {

  private context: AudioContext | null = null;

  private enabled = true;


  constructor(enabled = true) {
    this.enabled = enabled;
  }


  /**
   * 需要由使用者互動觸發，避免瀏覽器自動播放限制。
   */
  initialize(): void {
    if (!this.enabled || this.context) return;

    const AudioContextConstructor =
      window.AudioContext;

    if (!AudioContextConstructor) return;

    this.context = new AudioContextConstructor();

    if (this.context.state === "suspended") {
      void this.context.resume();
    }
  }


  private getContext(): AudioContext | null {
    if (!this.enabled) return null;

    if (!this.context) return null;

    if (this.context.state === "closed") {
      return null;
    }

    return this.context;
  }


  private tone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFrequency?: number
  ): void {

    const ctx = this.getContext();

    if (!ctx) return;

    const oscillator = ctx.createOscillator();

    const gain = ctx.createGain();

    const now = ctx.currentTime;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
      frequency,
      now
    );

    if (endFrequency !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(1, endFrequency),
        now + duration
      );
    }

    gain.gain.setValueAtTime(
      0.0001,
      now
    );

    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, volume),
      now + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + duration
    );

    oscillator.connect(gain);

    gain.connect(ctx.destination);

    oscillator.start(now);

    oscillator.stop(now + duration + 0.02);
  }


  /**
   * 槍械射擊。
   */
  playShot(): void {
    this.tone(
      180,
      0.08,
      "square",
      0.045,
      65
    );
  }


  /**
   * 電擊。
   */
  playElectric(): void {
    this.tone(
      900,
      0.14,
      "sawtooth",
      0.04,
      160
    );

    this.tone(
      1400,
      0.09,
      "square",
      0.02,
      400
    );
  }


  /**
   * 冰凍。
   */
  playFreeze(): void {
    this.tone(
      1200,
      0.35,
      "sine",
      0.035,
      350
    );
  }


  /**
   * 聖痕技能。
   */
  playSaintMark(): void {
    this.tone(
      110,
      0.6,
      "sawtooth",
      0.06,
      800
    );

    this.tone(
      520,
      0.8,
      "sine",
      0.035,
      1300
    );
  }


  /**
   * Boss 登場。
   */
  playBoss(): void {
    this.tone(
      80,
      1.1,
      "triangle",
      0.08,
      35
    );
  }


  /**
   * 敵人死亡。
   */
  playEnemyDeath(): void {
    this.tone(
      280,
      0.16,
      "triangle",
      0.035,
      70
    );
  }


  /**
   * 升級。
   */
  playUpgrade(): void {
    this.tone(
      440,
      0.15,
      "sine",
      0.035,
      880
    );
  }


  /**
   * 關閉音效。
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;

    if (!enabled) {
      void this.context?.suspend();
    } else if (this.context) {
      void this.context.resume();
    }
  }


  destroy(): void {
    if (!this.context) return;

    void this.context.close();

    this.context = null;
  }
}


/* ============================================================
 * 5. CITY ENVIRONMENT
 * ============================================================ */

interface Building {
  x: number;

  width: number;

  height: number;

  windows: Array<{
    x: number;
    y: number;
    color: string;
    phase: number;
  }>;
}


interface Lamp {
  x: number;

  y: number;

  radius: number;
}


export class CityRenderer {

  private buildings: Building[] = [];

  private lamps: Lamp[] = [];

  private dust: Particle[] = [];

  private initialized = false;


  initialize(
    width: number,
    height: number
  ): void {

    if (this.initialized) return;

    const buildingCount = 16;

    for (let i = 0; i < buildingCount; i++) {

      const buildingWidth =
        randomInt(50, 130);

      const x =
        i * (width / buildingCount);

      const buildingHeight =
        randomInt(height * 0.22, height * 0.52);

      const windows: Building["windows"] = [];

      for (
        let wx = 8;
        wx < buildingWidth - 8;
        wx += 12
      ) {
        for (
          let wy = 12;
          wy < buildingHeight - 10;
          wy += 14
        ) {

          if (Math.random() > 0.45) continue;

          windows.push({
            x: wx,
            y: wy,
            color:
              Math.random() > 0.65
                ? COLORS.window
                : COLORS.windowBlue,
            phase: Math.random() * TAU,
          });
        }
      }

      this.buildings.push({
        x,
        width: buildingWidth,
        height: buildingHeight,
        windows,
      });
    }


    for (let i = 0; i < 5; i++) {

      this.lamps.push({
        x: width * (i + 0.5) / 5,
        y: height * 0.72,
        radius: randomRange(120, 190),
      });
    }


    for (let i = 0; i < 120; i++) {

      this.dust.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: randomRange(-4, 4),
        vy: randomRange(-5, 2),
        size: randomRange(1, 2.5),
        color: COLORS.mist,
        life: randomRange(2, 8),
        maxLife: 8,
        gravity: 0,
      });
    }

    this.initialized = true;
  }


  update(delta: number, width: number, height: number): void {

    for (const particle of this.dust) {

      particle.x += particle.vx * delta;

      particle.y += particle.vy * delta;

      particle.life -= delta;

      if (
        particle.life <= 0 ||
        particle.x < 0 ||
        particle.x > width ||
        particle.y < 0 ||
        particle.y > height
      ) {

        particle.x = Math.random() * width;

        particle.y = height * Math.random();

        particle.life = particle.maxLife;
      }
    }
  }


  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    elapsed: number
  ): void {

    this.initialize(width, height);

    this.drawSky(ctx, width, height);

    this.drawStars(ctx, width, height, elapsed);

    this.drawBuildings(ctx, width, height, elapsed);

    this.drawRoad(ctx, width, height);

    this.drawStreetLamps(ctx, width, height);

    this.drawDust(ctx);
  }


  private drawSky(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {

    const gradient = ctx.createLinearGradient(
      0,
      0,
      0,
      height
    );

    gradient.addColorStop(0, "#080A20");

    gradient.addColorStop(0.45, "#171632");

    gradient.addColorStop(0.78, "#24203F");

    gradient.addColorStop(1, "#111426");

    ctx.fillStyle = gradient;

    ctx.fillRect(
      0,
      0,
      width,
      height
    );
  }


  private drawStars(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    elapsed: number
  ): void {

    for (let i = 0; i < 65; i++) {

      const x = (i * 97) % width;

      const y = (i * 43) % (height * 0.4);

      const alpha =
        0.2 + Math.abs(Math.sin(elapsed + i)) * 0.65;

      ctx.globalAlpha = alpha;

      ctx.fillStyle = "#D9E4FF";

      ctx.fillRect(
        x,
        y,
        2,
        2
      );
    }

    ctx.globalAlpha = 1;
  }


  private drawBuildings(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    elapsed: number
  ): void {

    for (const building of this.buildings) {

      const y =
        height * 0.52 - building.height * 0.45;

      ctx.fillStyle = COLORS.building;

      ctx.fillRect(
        building.x,
        y,
        building.width,
        building.height
      );

      ctx.fillStyle = COLORS.buildingLight;

      ctx.fillRect(
        building.x,
        y,
        building.width,
        3
      );


      for (const window of building.windows) {

        const flicker =
          Math.sin(elapsed * 1.5 + window.phase);

        if (flicker < -0.65) continue;

        ctx.globalAlpha =
          0.55 + flicker * 0.15;

        ctx.fillStyle = window.color;

        ctx.fillRect(
          building.x + window.x,
          y + window.y,
          4,
          6
        );
      }
    }

    ctx.globalAlpha = 1;
  }


  private drawRoad(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {

    const roadY = height * 0.67;

    const gradient = ctx.createLinearGradient(
      0,
      roadY,
      0,
      height
    );

    gradient.addColorStop(0, "#171B32");

    gradient.addColorStop(1, "#0A0D1D");

    ctx.fillStyle = gradient;

    ctx.fillRect(
      0,
      roadY,
      width,
      height - roadY
    );


    ctx.strokeStyle = COLORS.roadLine;

    ctx.lineWidth = 2;

    ctx.setLineDash([30, 25]);

    ctx.beginPath();

    ctx.moveTo(0, height * 0.84);

    ctx.lineTo(width, height * 0.84);

    ctx.stroke();

    ctx.setLineDash([]);
  }


  private drawStreetLamps(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {

    for (const lamp of this.lamps) {

      const gradient = ctx.createRadialGradient(
        lamp.x,
        lamp.y,
        5,
        lamp.x,
        lamp.y,
        lamp.radius
      );

      gradient.addColorStop(
        0,
        "rgba(255,177,82,0.22)"
      );

      gradient.addColorStop(
        1,
        "rgba(255,177,82,0)"
      );

      ctx.save();

      ctx.globalCompositeOperation = "lighter";

      ctx.fillStyle = gradient;

      ctx.beginPath();

      ctx.moveTo(
        lamp.x - 15,
        lamp.y - lamp.radius * 0.7
      );

      ctx.lineTo(
        lamp.x + 15,
        lamp.y - lamp.radius * 0.7
      );

      ctx.lineTo(
        lamp.x + lamp.radius * 0.75,
        height
      );

      ctx.lineTo(
        lamp.x - lamp.radius * 0.75,
        height
      );

      ctx.closePath();

      ctx.fill();

      ctx.restore();


      /* Lamp pole */

      ctx.fillStyle = "#272A3A";

      ctx.fillRect(
        lamp.x - 2,
        lamp.y - 100,
        4,
        100
      );


      /* Lamp head */

      ctx.fillStyle = COLORS.lamp;

      ctx.fillRect(
        lamp.x - 9,
        lamp.y - 104,
        18,
        5
      );
    }
  }


  private drawDust(
    ctx: CanvasRenderingContext2D
  ): void {

    ctx.save();

    ctx.globalCompositeOperation = "screen";

    for (const p of this.dust) {

      ctx.globalAlpha =
        clamp(p.life / p.maxLife, 0, 1) * 0.4;

      ctx.fillStyle = p.color;

      ctx.fillRect(
        p.x,
        p.y,
        p.size,
        p.size
      );
    }

    ctx.restore();
  }


  destroy(): void {

    this.buildings = [];

    this.lamps = [];

    this.dust = [];

    this.initialized = false;
  }
}


/* ============================================================
 * 6. HUNTER CONFIG ADAPTER
 * ============================================================ */

/**
 * 直接使用 hunters.ts 的正式結構。
 * 技能路徑固定為 growth.level3/4.skill 與 growth.level5.skill。
 */
function getHunterBaseAttack(id: HunterId): number {
  return HUNTERS[id].baseAttack;
}

function getHunterRange(id: HunterId): number {
  return HUNTERS[id].baseRange;
}

function getHunterTheme(id: HunterId): string {
  return HUNTERS[id].themeColor;
}

function getHunterRitualSkill(
  id: HunterId,
  level: 3 | 4
): RitualSkillConfig {
  const growth = HUNTERS[id].growth;
  return level === 3
    ? growth.level3.skill
    : growth.level4.skill;
}

function getHunterSaintMarkSkill(
  id: HunterId
): SaintMarkSkillConfig {
  return HUNTERS[id].growth.level5.skill;
}

function toEnemyDamageType(type: DamageType): EnemyDamageType {
  switch (type) {
    case "corrosion":
      return "magic";
    case "shadow":
      return "shadow";
    case "light":
      return "holy";
    case "holy":
      return "holy";
    case "ice":
    case "electric":
    case "fire":
    case "sonic":
    case "physical":
    case "magic":
    case "true":
      return type;
    default:
      return "magic";
  }
}

function readSpecialNumber(
  effects: SkillEffects,
  key: string,
  fallback = 0
): number {
  const value = effects.special?.[key];
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : fallback;
}

function readSpecialBoolean(
  effects: SkillEffects,
  key: string
): boolean {
  return effects.special?.[key] === true;
}

/* ============================================================
 * 7. COMBAT SYSTEM
 * ============================================================ */

export class CombatSystem {

  private engine: GameEngine;

  private sharingLinkedDamage = false;


  constructor(engine: GameEngine) {
    this.engine = engine;
  }


  /**
   * 計算一般傷害。
   */
  calculateDamage(
    damage: number,
    armor: number,
    armorPenetration = 0
  ): number {

    const effectiveArmor = clamp(
      armor - armorPenetration,
      0,
      0.95
    );

    return Math.max(
      0,
      damage * (1 - effectiveArmor)
    );
  }


  /**
   * 取得獵人的實際攻擊力。
   */
  getHunterAttack(
    hunter: HunterEntity
  ): number {

    const stacks =
      this.engine.state.requiemAttackStacks;

    const requiemMultiplier =
      1 + stacks * REQUIEM_ATTACK_PER_STACK;

    const rogueBonus = getRoguelikeBonus(
      "hunter_attack",
      this.engine.state.ownedRoguelikes
    );

    const rogueMultiplier = getRoguelikeMultiplier(
      "hunter_attack",
      this.engine.state.ownedRoguelikes
    );

    return (
      hunter.attack *
      requiemMultiplier *
      (1 + rogueBonus) *
      rogueMultiplier
    );
  }


  /**
   * 所有百分比扣血、直接處決技能共用。
   *
   * 單次單目標傷害不能超過基礎攻擊力 15 倍。
   */
  capExecutionDamage(
    rawDamage: number,
    caster: HunterEntity
  ): number {

    const maximum =
      caster.baseAttack * EXECUTION_DAMAGE_CAP;

    return Math.min(
      Math.max(0, rawDamage),
      maximum
    );
  }


  /**
   * 百分比生命傷害。
   */
  applyPercentageDamage(
    target: EnemyEntity,
    caster: HunterEntity,
    percentage: number,
    damageType: EnemyDamageType = "true"
  ): number {

    if (!this.isValidTarget(target)) {
      return 0;
    }

    const rawDamage =
      target.maxHp *
      clamp(percentage, 0, 1);

    const damage = this.capExecutionDamage(
      rawDamage,
      caster
    );

    return this.applyDamage(
      target,
      damage,
      damageType
    );
  }


  /**
   * 直接處決。
   *
   * 這裡的處決不是無條件秒殺。
   * 仍然受到基礎攻擊力 15 倍傷害上限限制。
   */
  executeTarget(
    target: EnemyEntity,
    caster: HunterEntity,
    damage: number
  ): boolean {

    if (!this.isValidTarget(target)) {
      return false;
    }

    if (target.isBoss) {
      return false;
    }

    const cappedDamage = this.capExecutionDamage(
      damage,
      caster
    );

    this.applyDamage(
      target,
      cappedDamage,
      "true"
    );

    return !target.alive;
  }


  /**
   * 實際套用傷害。
   */
  applyDamage(
    target: EnemyEntity,
    rawDamage: number,
    damageType: EnemyDamageType,
    options: {
      ignoreArmor?: boolean;
      armorPenetration?: number;
      critical?: boolean;
    } = {}
  ): number {

    if (!this.isValidTarget(target)) {
      return 0;
    }

    let damage = Math.max(
      0,
      safeNumber(rawDamage)
    );

    if (options.critical) {
      damage *= 2;
    }

    if (!options.ignoreArmor && damageType !== "true") {
      const armor = target.armor;
      const penetration = options.armorPenetration ?? 0;
      damage = this.calculateDamage(damage, armor, penetration);
    }

    const vulnerability = target.statuses
      .filter(status => status.type === "vulnerable")
      .reduce((bonus, status) => Math.max(bonus, status.magnitude), 0);

    damage *= Math.max(0, target.damageTakenMultiplier);
    damage *= 1 + Math.max(0, vulnerability);

    if (!Number.isFinite(damage)) {
      return 0;
    }

    target.hp = Math.max(
      0,
      target.hp - damage
    );

    target.damageFlash = 0.12;

    this.engine.recordDamage(
      target.id,
      damage
    );

    if (!this.sharingLinkedDamage) {
      this.sharingLinkedDamage = true;
      try {
        this.engine.shareLinkedDamage(target, damage);
      } finally {
        this.sharingLinkedDamage = false;
      }
    }

    this.engine.spawnFloatingText(
      target.x,
      target.y - 20,
      `-${Math.floor(damage)}`,
      damageType === "true"
        ? "#D7C4FF"
        : "#FFFFFF"
    );

    if (target.hp <= 0) {
      this.engine.killEnemy(target);
    }

    return damage;
  }


  /**
   * 檢查目標是否有效。
   */
  isValidTarget(
    target: EnemyEntity | null | undefined
  ): target is EnemyEntity {

    return Boolean(
      target &&
      target.alive &&
      !target.markedForRemoval &&
      this.engine.state.enemies.includes(target)
    );
  }


  /* ----------------------------------------------------------
   * CONTROL DIMINISHING RETURNS
   * ---------------------------------------------------------- */

  /**
   * 套用硬控場遞減。
   *
   * 六秒內：
   * 1. 第一次：100%
   * 2. 第二次：50%
   * 3. 第三次：免疫硬控 4 秒
   */
  applyHardControl(
    target: EnemyEntity,
    type: ControlType,
    duration: number
  ): number {

    if (!this.isValidTarget(target)) {
      return 0;
    }


    /* Boss special immunity */

    if (target.isBoss) {

      const config = ENEMIES[target.enemyId];

      const immune = config.abilities.some(
        ability => {
          return (
            (
              type === "freeze" &&
              ability.type === "freeze_immunity"
            ) ||
            (
              type === "reverse" &&
              ability.type === "reverse_immunity"
            ) ||
            (
              type === "knockback" &&
              ability.type === "knockback_immunity"
            ) ||
            (
              type === "time_stop" &&
              ability.type === "time_stop_resistance"
            )
          );
        }
      );

      if (immune) {

        if (type === "time_stop") {

          target.slowMultiplier = Math.min(
            target.slowMultiplier,
            0.30
          );

          return duration;
        }

        return 0;
      }
    }


    const now = this.engine.state.elapsed;


    /* Remove records older than 6 seconds */

    target.controlHistory =
      target.controlHistory.filter(
        record => {
          return now - record.appliedAt <=
            CONTROL_HISTORY_WINDOW;
        }
      );


    /* Temporary hard-control immunity */

    if (now < target.controlImmuneUntil) {
      return 0;
    }


    const previousCount =
      target.controlHistory.length;


    /* Third or later control */

    if (previousCount >= 2) {

      target.controlImmuneUntil =
        now + CONTROL_IMMUNITY_DURATION;

      target.hardControlCount = 3;

      target.controlHistory = [];

      target.activeControl = null;

      target.controlRemaining = 0;

      this.engine.spawnFloatingText(
        target.x,
        target.y - 28,
        "CONTROL IMMUNE",
        "#FFB0A0"
      );

      return 0;
    }


    /* First control: 100%, second: 50% */

    const actualDuration =
      previousCount === 0
        ? duration
        : duration * 0.5;


    target.controlHistory.push({
      type,
      appliedAt: now,
      duration: actualDuration,
    });


    target.hardControlCount =
      previousCount + 1;

    target.activeControl = type;

    target.controlRemaining = Math.max(
      target.controlRemaining,
      actualDuration
    );


    if (type === "freeze") {
      this.engine.audio.playFreeze();
    }

    return actualDuration;
  }


  /**
   * 套用一般緩速，不計入硬控遞減。
   */
  applySlow(
    target: EnemyEntity,
    multiplier: number,
    duration: number
  ): void {

    if (!this.isValidTarget(target)) return;

    target.slowMultiplier = Math.min(
      target.slowMultiplier,
      clamp(multiplier, 0.05, 1)
    );

    this.applyStatus(
      target,
      "slow",
      duration,
      1 - multiplier
    );
  }


  /**
   * 套用一般狀態效果。
   */
  applyStatus(
    target: EnemyEntity,
    type: SoftEffectType,
    duration: number,
    magnitude: number,
    tickInterval = 1
  ): void {

    if (!this.isValidTarget(target)) return;

    const existing = target.statuses.find(
      status => status.type === type
    );

    if (existing) {

      existing.remaining = Math.max(
        existing.remaining,
        duration
      );

      existing.duration = Math.max(
        existing.duration,
        duration
      );

      existing.magnitude = Math.max(
        existing.magnitude,
        magnitude
      );

      return;
    }

    target.statuses.push({
      type,
      remaining: duration,
      duration,
      magnitude,
      tickTimer: tickInterval,
      tickInterval,
    });
  }
}


/* ============================================================
 * 8. GAME ENGINE
 * ============================================================ */

export class GameEngine {

  public readonly canvas: HTMLCanvasElement;

  public readonly ctx: CanvasRenderingContext2D;

  public readonly state: GameState;

  public readonly audio: GameAudio;

  public readonly combat: CombatSystem;

  private readonly config: EngineConfig;

  private readonly city: CityRenderer;

  private animationFrame = 0;

  private lastTimestamp = 0;

  private rafId = 0;

  private callbacks: EngineCallbacks;

  private attackSpeedBuffs = new Map<
    EntityId,
    Map<string, { bonus: number; criticalBonus: number; holyDamageBonus: number; remaining: number }>
  >;

  private linkedDamageGroups: Array<{
    targetIds: Set<EntityId>;
    ratio: number;
    expiresAt: number;
  }> = [];

  private path: GamePath;

  private pointer: Vector2 = {
    x: 0,
    y: 0,
  };

  private boundLoop: (
    timestamp: number
  ) => void;


  constructor(
    canvas: HTMLCanvasElement,
    config: Partial<EngineConfig> = {},
    callbacks: EngineCallbacks = {}
  ) {

    this.canvas = canvas;

    const ctx = canvas.getContext("2d", {
      alpha: false,
      desynchronized: true,
    });

    if (!ctx) {
      throw new Error(
        "Unable to initialize Canvas 2D context."
      );
    }

    this.ctx = ctx;

    this.config = {
      width: canvas.width || 1280,
      height: canvas.height || 720,
      backgroundColor: COLORS.night,
      pixelScale: 2,
      enableParticles: true,
      enableScreenShake: true,
      enableAudio: true,
      ...config,
    };

    this.callbacks = callbacks;

    this.canvas.width = this.config.width;

    this.canvas.height = this.config.height;

    this.ctx.imageSmoothingEnabled = false;

    pixelSprites.initialize();

    this.city = new CityRenderer();

    this.audio = new GameAudio(
      this.config.enableAudio
    );

    this.state = this.createInitialState();

    this.combat = new CombatSystem(this);

    this.path = {
      points: [
        {
          x: 0,
          y: this.config.height * 0.80,
        },
        {
          x: this.config.width * 0.25,
          y: this.config.height * 0.80,
        },
        {
          x: this.config.width * 0.45,
          y: this.config.height * 0.72,
        },
        {
          x: this.config.width * 0.65,
          y: this.config.height * 0.80,
        },
        {
          x: this.config.width,
          y: this.config.height * 0.80,
        },
      ],
    };

    this.boundLoop = this.loop.bind(this);

    this.canvas.addEventListener(
      "pointerdown",
      this.handlePointerDown
    );

    this.canvas.addEventListener(
      "pointermove",
      this.handlePointerMove
    );
  }


  /* ==========================================================
   * 9. INITIAL STATE
   * ========================================================== */

  private createInitialState(): GameState {

    return {
      running: false,

      paused: false,

      elapsed: 0,

      frame: 0,

      bounty: 350,

      defenseHp: 20,

      maxDefenseHp: 20,

      wave: 1,

      hunters: [],

      enemies: [],

      projectiles: [],

      particles: [],

      floatingTexts: [],

      ownedRoguelikes: [],

      requiemAttackStacks: 0,

      screenShake: 0,

      screenShakeTime: 0,

      activeSaintMarkEffect: null,

      damageAccumulator: new Map(),

      destroyed: false,
    };
  }


  /* ==========================================================
   * 10. GAME LIFECYCLE
   * ========================================================== */

  start(): void {

    if (this.state.destroyed) {
      throw new Error(
        "Cannot start a destroyed GameEngine."
      );
    }

    if (this.state.running) return;

    this.state.running = true;

    this.state.paused = false;

    this.lastTimestamp = 0;

    this.audio.initialize();

    this.rafId = requestAnimationFrame(
      this.boundLoop
    );
  }


  pause(): void {

    this.state.paused = true;
  }


  resume(): void {

    if (!this.state.running) return;

    this.state.paused = false;

    this.lastTimestamp = 0;
  }


  stop(): void {

    this.state.running = false;

    cancelAnimationFrame(this.rafId);
  }


  destroy(): void {

    if (this.state.destroyed) return;

    this.stop();

    this.state.destroyed = true;

    this.canvas.removeEventListener(
      "pointerdown",
      this.handlePointerDown
    );

    this.canvas.removeEventListener(
      "pointermove",
      this.handlePointerMove
    );

    this.audio.destroy();

    this.city.destroy();

    this.state.hunters = [];

    this.state.enemies = [];

    this.state.projectiles = [];

    this.state.particles = [];

    this.state.floatingTexts = [];

    this.state.activeSaintMarkEffect = null;

    this.state.damageAccumulator.clear();
    this.attackSpeedBuffs.clear();
    this.linkedDamageGroups = [];
  }


  /* ==========================================================
   * 11. MAIN LOOP
   * ========================================================== */

  private loop(timestamp: number): void {

    if (
      !this.state.running ||
      this.state.destroyed
    ) {
      return;
    }

    if (this.lastTimestamp === 0) {
      this.lastTimestamp = timestamp;
    }

    const delta = clamp(
      (timestamp - this.lastTimestamp) / 1000,
      0,
      MAX_DELTA
    );

    this.lastTimestamp = timestamp;

    if (!this.state.paused) {

      this.update(delta);

      this.state.elapsed += delta;

      this.state.frame++;
    }

    this.render();

    this.rafId = requestAnimationFrame(
      this.boundLoop
    );
  }


  /* ==========================================================
   * 12. UPDATE
   * ========================================================== */

  private update(delta: number): void {

    this.updateHunters(delta);

    this.updateTemporaryBuffs(delta);

    this.updateEnemies(delta);

    this.updateProjectiles(delta);

    this.updateParticles(delta);

    this.updateFloatingTexts(delta);

    this.updateSaintMarkEffect(delta);

    this.updateScreenShake(delta);

    this.city.update(
      delta,
      this.config.width,
      this.config.height
    );

    this.cleanupEntities();
  }


  /* ==========================================================
   * 13. HUNTER MANAGEMENT
   * ========================================================== */

  addHunter(
    hunterId: HunterId,
    x: number,
    y: number,
    level: SkillStage = 1
  ): HunterEntity {

    if (!HUNTERS[hunterId]) {
      throw new Error(
        `Unknown hunter ID: ${hunterId}`
      );
    }

    const baseAttack =
      getHunterBaseAttack(hunterId);

    const hunter: HunterEntity = {

      id: makeId(),

      hunterId,

      x,

      y,

      level,

      hp: 100,

      maxHp: 100,

      baseAttack,

      attack: baseAttack,

      attackSpeed: 1 / HUNTERS[hunterId].baseAttackInterval,

      baseAttackSpeed: 1 / HUNTERS[hunterId].baseAttackInterval,

      criticalChance: 0,

      criticalDamage: 2,

      holyDamageBonus: 0,

      range: getHunterRange(hunterId),

      attackTimer: 0,

      ritualCooldown: 0,

      ritualTimer: 0,

      saintMarkCooldown: 0,

      saintMarkTimer: 0,

      facing: 1,

      targetId: null,

      alive: true,

      activeSkillReady: level === 5,

      animationTime: Math.random(),

      themeColor: getHunterTheme(hunterId),

      ritualColor: getHunterTheme(hunterId),

      weaponFlash: 0,

      muzzleFlash: 0,
    };

    this.state.hunters.push(hunter);

    return hunter;
  }


  getHunter(
    id: EntityId
  ): HunterEntity | undefined {

    return this.state.hunters.find(
      hunter => hunter.id === id
    );
  }


  upgradeHunter(
    id: EntityId,
    newLevel: SkillStage
  ): boolean {

    const hunter = this.getHunter(id);

    if (!hunter || !hunter.alive) {
      return false;
    }

    if (
      newLevel !== hunter.level + 1 ||
      newLevel > 5
    ) {
      return false;
    }

    hunter.level = newLevel;

    if (newLevel === 5) {
      hunter.activeSkillReady = true;
    }

    this.audio.playUpgrade();

    return true;
  }


  /* ==========================================================
   * 14. ENEMY MANAGEMENT
   * ========================================================== */

  spawnEnemy(
    enemyId: EnemyId,
    x: number,
    y: number,
    wave = this.state.wave
  ): EnemyEntity {

    const config = ENEMIES[enemyId];

    if (!config) {
      throw new Error(
        `Unknown enemy ID: ${enemyId}`
      );
    }

    const endless =
      wave >= 11;

    const endlessIndex =
      endless ? wave - 10 : 0;

    const hpMultiplier = endless
      ? Math.pow(1.18, endlessIndex)
      : 1;

    const speedMultiplier = endless
      ? Math.min(
          1.5,
          1 + endlessIndex * 0.02
        )
      : 1;

    const bountyMultiplier = endless
      ? Math.max(
          0.4,
          1 - endlessIndex * 0.06
        )
      : 1;

    const enemy: EnemyEntity = {

      id: makeId(),

      enemyId,

      x,

      y,

      hp: Math.floor(
        config.stats.baseHp * hpMultiplier
      ),

      maxHp: Math.floor(
        config.stats.baseHp * hpMultiplier
      ),

      baseHp: config.stats.baseHp,

      armor: config.stats.armor,

      baseArmor: config.stats.armor,

      permanentArmorReduction: 0,

      abilityTimers: {},

      positionHistory: [],

      pendingRewindAt: 0,

      rewindSeconds: 0,

      damageTakenMultiplier: 1,

      healingReduction: 0,

      speed:
        config.stats.speed * speedMultiplier,

      baseSpeed: config.stats.speed,

      bounty: Math.floor(
        config.stats.bounty * bountyMultiplier
      ),

      alive: true,

      isBoss: config.isBoss,

      facing: -1,

      moveProgress: 0,

      pathIndex: 0,

      controlHistory: [],

      controlImmuneUntil: 0,

      hardControlCount: 0,

      activeControl: null,

      controlRemaining: 0,

      slowMultiplier: 1,

      statuses: [],

      animationTime: Math.random(),

      damageFlash: 0,

      hitTimer: 0,

      dashThresholdsTriggered: 0,

      deathTime: 0,

      markedForRemoval: false,
    };

    this.state.enemies.push(enemy);

    if (enemy.isBoss) {
      this.audio.playBoss();
    }

    return enemy;
  }


  getEnemy(
    id: EntityId
  ): EnemyEntity | undefined {

    return this.state.enemies.find(
      enemy => enemy.id === id
    );
  }


  killEnemy(
    enemy: EnemyEntity
  ): void {

    if (!enemy.alive) return;

    enemy.alive = false;

    enemy.markedForRemoval = true;

    enemy.deathTime = this.state.elapsed;

    this.audio.playEnemyDeath();

    this.spawnParticles(
      enemy.x,
      enemy.y,
      14,
      enemy.isBoss ? "#D66EFF" : "#C84E75"
    );

    const bountyMark = enemy.statuses
      .filter(status => status.type === "mark")
      .reduce((bonus, status) => Math.max(bonus, status.magnitude), 0);

    const reward = Math.floor(
      enemy.bounty *
      (1 + bountyMark) *
      getRoguelikeMultiplier(
        "bounty",
        this.state.ownedRoguelikes
      ) *
      (
        1 +
        getRoguelikeBonus(
          "bounty",
          this.state.ownedRoguelikes
        )
      )
    );

    this.state.bounty += reward;

    this.spawnFloatingText(
      enemy.x,
      enemy.y - 30,
      `+${reward} BOUNTY`,
      COLORS.gold
    );

    this.callbacks.onEnemyKilled?.(
      enemy,
      reward
    );

    for (const projectile of this.state.projectiles) {

      if (projectile.targetId === enemy.id) {

        projectile.targetId = null;

        projectile.alive = false;
      }
    }
  }


  /* ==========================================================
   * 15. ENEMY MOVEMENT
   * ========================================================== */

  private updateEnemies(delta: number): void {

    for (const enemy of this.state.enemies) {

      if (!enemy.alive) continue;

      enemy.animationTime += delta;

      enemy.damageFlash = Math.max(
        0,
        enemy.damageFlash - delta
      );

      enemy.hitTimer = Math.max(
        0,
        enemy.hitTimer - delta
      );


      this.updateEnemyAbilities(enemy, delta);

      enemy.positionHistory.push({
        x: enemy.x,
        y: enemy.y,
        at: this.state.elapsed,
      });
      while (
        enemy.positionHistory.length > 0 &&
        this.state.elapsed - enemy.positionHistory[0].at > 5
      ) {
        enemy.positionHistory.shift();
      }

      /* Control timers */

      if (enemy.controlRemaining > 0) {

        enemy.controlRemaining = Math.max(
          0,
          enemy.controlRemaining - delta
        );

        if (enemy.controlRemaining === 0) {
          enemy.activeControl = null;
        }
      }


      /* Status effects */

      this.updateEnemyStatuses(
        enemy,
        delta
      );


      if (enemy.activeControl) {
        continue;
      }


      /* Move along fixed path */

      const current =
        this.path.points[enemy.pathIndex];

      const next =
        this.path.points[enemy.pathIndex + 1];

      if (!next) {
        this.reachDefense(enemy);
        continue;
      }

      const dx = next.x - enemy.x;

      const dy = next.y - enemy.y;

      const len = Math.hypot(dx, dy);

      if (len < 2) {

        enemy.pathIndex++;

        continue;
      }


      const speed =
        enemy.speed *
        enemy.slowMultiplier;

      const movement =
        speed * delta;

      enemy.x += dx / len * movement;

      enemy.y += dy / len * movement;

      enemy.facing = dx >= 0 ? 1 : -1;

      enemy.moveProgress += movement;


      if (movement >= len) {

        enemy.x = next.x;

        enemy.y = next.y;

        enemy.pathIndex++;

        if (
          enemy.pathIndex >=
          this.path.points.length - 1
        ) {
          this.reachDefense(enemy);
        }
      }

      void current;
    }
  }


  private updateEnemyStatuses(
    enemy: EnemyEntity,
    delta: number
  ): void {

    for (
      let i = enemy.statuses.length - 1;
      i >= 0;
      i--
    ) {

      const status = enemy.statuses[i];

      status.remaining -= delta;

      if (
        status.type === "burn" ||
        status.type === "poison" ||
        status.type === "bleed" ||
        status.type === "corrosion"
      ) {

        status.tickTimer -= delta;

        if (status.tickTimer <= 0) {

          const intervalMultiplier =
            getRoguelikeMultiplier(
              "status_tick_rate",
              this.state.ownedRoguelikes
            ) *
            (
              1 +
              getRoguelikeBonus(
                "status_tick_rate",
                this.state.ownedRoguelikes
              )
            );

          const tickDamage =
            status.magnitude * intervalMultiplier;

          this.combat.applyDamage(
            enemy,
            tickDamage,
            status.type === "burn" ? "fire" :
            status.type === "bleed" ? "physical" :
            status.type === "corrosion" ? "magic" : "magic"
          );

          status.tickTimer =
            status.tickInterval /
            intervalMultiplier;
        }
      }

      if (status.type === "slow") {

        enemy.slowMultiplier = clamp(
          1 - status.magnitude,
          0.05,
          1
        );
      }

      if (status.remaining <= 0) {
        enemy.statuses.splice(i, 1);
      }
    }

    if (
      !enemy.statuses.some(
        status => status.type === "slow"
      )
    ) {
      enemy.slowMultiplier = 1;
    }

    const healingSuppression = enemy.statuses
      .filter(status => status.type === "healing_reduction")
      .reduce((value, status) => Math.max(value, status.magnitude), 0);
    enemy.healingReduction = clamp(healingSuppression, 0, 1);

    const vulnerability = enemy.statuses
      .filter(status => status.type === "vulnerable")
      .reduce((value, status) => Math.max(value, status.magnitude), 0);
    enemy.damageTakenMultiplier = Math.max(1, 1 + vulnerability);


    /* Boss threshold dash */

    if (
      enemy.isBoss &&
      !enemy.statuses.some(status =>
        status.type === "attack_suppression" && status.magnitude >= 1
      )
    ) {

      const thresholdCount =
        Math.floor(
          (1 - enemy.hp / enemy.maxHp) / 0.25
        );

      if (
        thresholdCount >
        enemy.dashThresholdsTriggered
      ) {

        enemy.dashThresholdsTriggered =
          thresholdCount;

        enemy.speed =
          enemy.baseSpeed * 2;

        enemy.hitTimer = 2;
      }

      if (enemy.hitTimer <= 0) {

        const endlessMultiplier =
          enemy.speed / enemy.baseSpeed;

        if (endlessMultiplier < 2) {
          enemy.speed = enemy.baseSpeed;
        }
      }
    }
  }


  private reachDefense(
    enemy: EnemyEntity
  ): void {

    if (!enemy.alive) return;

    const damage =
      getDefenseDamage(enemy.enemyId);

    this.state.defenseHp = Math.max(
      0,
      this.state.defenseHp - damage
    );

    this.callbacks.onDefenseDamaged?.(
      damage,
      this.state.defenseHp
    );

    enemy.alive = false;

    enemy.markedForRemoval = true;

    if (this.state.defenseHp <= 0) {

      this.state.defenseHp = 0;

      this.stop();

      this.callbacks.onGameOver?.();
    }
  }


  /* ==========================================================
   * 16. HUNTER UPDATE
   * ========================================================== */

  private updateHunters(delta: number): void {

    for (const hunter of this.state.hunters) {

      if (!hunter.alive) continue;

      hunter.animationTime += delta;

      hunter.attackTimer = Math.max(
        0,
        hunter.attackTimer - delta
      );

      hunter.ritualTimer = Math.max(
        0,
        hunter.ritualTimer - delta
      );

      hunter.saintMarkTimer = Math.max(
        0,
        hunter.saintMarkTimer - delta
      );

      hunter.weaponFlash = Math.max(
        0,
        hunter.weaponFlash - delta
      );

      hunter.muzzleFlash = Math.max(
        0,
        hunter.muzzleFlash - delta
      );


      const target = this.findNearestEnemy(
        hunter.x,
        hunter.y,
        hunter.range
      );

      hunter.targetId = target?.id ?? null;

      if (!target) continue;

      hunter.facing =
        target.x >= hunter.x ? 1 : -1;


      /* Basic attack */

      if (hunter.attackTimer <= 0) {

        this.fireHunterWeapon(
          hunter,
          target
        );
      }


      /* Automatic ritual */

      if (
        hunter.level >= 3 &&
        hunter.level <= 4 &&
        hunter.ritualTimer <= 0
      ) {

        this.castAutomaticRitual(
          hunter,
          target
        );
      }
    }
  }


  private findNearestEnemy(
    x: number,
    y: number,
    range: number
  ): EnemyEntity | undefined {

    let closest: EnemyEntity | undefined;

    let closestDistance = range;

    for (const enemy of this.state.enemies) {

      if (!enemy.alive) continue;

      const d = distance(
        { x, y },
        { x: enemy.x, y: enemy.y }
      );

      if (d <= closestDistance) {

        closestDistance = d;

        closest = enemy;
      }
    }

    return closest;
  }


  /* ==========================================================
   * 17. BASIC WEAPON ATTACKS
   * ========================================================== */

  private fireHunterWeapon(
    hunter: HunterEntity,
    target: EnemyEntity
  ): void {
    if (!this.combat.isValidTarget(target)) return;

    const config = HUNTERS[hunter.hunterId];
    const weaponUpgrade = hunter.level === 2
      ? config.growth.level2
      : config.growth.level1;
    const weapon = weaponUpgrade.weapon;
    const effects = weapon.effects ?? weaponUpgrade.additionalEffects ?? {};

    const attackSpeed = Math.max(
      0.1,
      hunter.attackSpeed *
      getRoguelikeMultiplier("hunter_attack_speed", this.state.ownedRoguelikes) *
      (1 + getRoguelikeBonus("hunter_attack_speed", this.state.ownedRoguelikes))
    );

    hunter.attackTimer = weapon.attackInterval / Math.max(0.1, attackSpeed / hunter.baseAttackSpeed);
    hunter.weaponFlash = 0.12;
    hunter.muzzleFlash = 0.08;
    this.audio.playShot();

    const dx = target.x - hunter.x;
    const dy = target.y - hunter.y;
    const angle = Math.atan2(dy, dx);
    const damageType = toEnemyDamageType(weapon.damage.type);
    let damage = this.combat.getHunterAttack(hunter) *
      weapon.damage.multiplier +
      (weapon.damage.flatDamage ?? 0);
    const critical = Math.random() < hunter.criticalChance;
    if (critical) damage *= hunter.criticalDamage;

    this.addProjectile({
      x: hunter.x + Math.cos(angle) * 18,
      y: hunter.y + Math.sin(angle) * 18,
      targetId: target.id,
      ownerId: hunter.id,
      damage,
      speed: 650,
      radius: 3,
      damageType,
      armorPenetration: effects.armorReduction ?? 0,
      homing: false,
      alive: true,
      maxLifetime: 2,
      lifetime: 0,
      onHit: enemy => {
        const permanentPerHit = readSpecialNumber(
          effects,
          "permanentArmorReductionPerHit",
          0
        );
        if (permanentPerHit > 0) {
          this.applyPermanentArmorReduction(
            enemy,
            permanentPerHit,
            readSpecialNumber(effects, "maxArmorReduction", 0.95)
          );
        }

        if (effects.knockbackDistance && !enemy.isBoss) {
          const push = effects.knockbackDistance;
          enemy.x += Math.cos(angle) * push;
          enemy.y += Math.sin(angle) * push;
        }

        if (effects.statusEffects) {
          for (const status of effects.statusEffects) {
            if (status.type === "slow") {
              this.combat.applySlow(enemy, 1 - status.value, status.duration);
            } else if (status.type === "burn" || status.type === "poison") {
              this.combat.applyStatus(enemy, status.type, status.duration, damage * 0.2);
            } else if (status.type === "stun" || status.type === "freeze") {
              this.combat.applyHardControl(enemy, status.type, status.duration);
            }
          }
        }

        if (effects.special?.tidalFoam === true) {
          this.combat.applyStatus(enemy, "vulnerable", 3,
            readSpecialNumber(effects, "foamDamageMultiplier", 0.3));
        }

        if (hunter.holyDamageBonus > 0) {
          this.combat.applyDamage(
            enemy,
            this.combat.getHunterAttack(hunter) * hunter.holyDamageBonus,
            "holy",
            { ignoreArmor: true }
          );
        }
      },
    });
  }

  /* ==========================================================
   * 18. AUTOMATIC RITUALS
   * ========================================================== */

  private getRitualCooldown(hunter: HunterEntity): number {
    const skill = getHunterRitualSkill(
      hunter.hunterId,
      hunter.level === 4 ? 4 : 3
    );
    return getModifiedCooldown(
      skill.cooldown,
      "ritual_cooldown",
      this.state.ownedRoguelikes
    );
  }

  private castAutomaticRitual(
    hunter: HunterEntity,
    target: EnemyEntity
  ): void {
    if (!this.combat.isValidTarget(target)) return;

    const skill = getHunterRitualSkill(
      hunter.hunterId,
      hunter.level === 4 ? 4 : 3
    );
    const cooldown = this.getRitualCooldown(hunter);
    hunter.ritualCooldown = cooldown;
    hunter.ritualTimer = cooldown;

    this.spawnParticles(
      hunter.x,
      hunter.y + 12,
      12,
      hunter.ritualColor
    );
    this.callbacks.onHunterSkillUsed?.(hunter, skill.name);

    this.applyConfiguredSkill(
      hunter,
      skill.effects,
      skill.range,
      target,
      skill.duration,
      `ritual:${hunter.hunterId}:${hunter.level}`
    );
  }

  private getConfiguredTargets(
    hunter: HunterEntity,
    range: { radius?: number; length?: number; width?: number; angle?: number; global?: boolean },
    target?: EnemyEntity,
    special?: SkillEffects["special"]
  ): EnemyEntity[] {
    const alive = this.state.enemies.filter(enemy => enemy.alive);
    if (range.global || special?.target === "highest_hp") {
      if (special?.target === "highest_hp") {
        const highest = [...alive].sort((a, b) => b.hp - a.hp)[0];
        return highest ? [highest] : [];
      }
      return alive;
    }

    const center = target ?? this.findNearestEnemy(
      hunter.x,
      hunter.y,
      hunter.range
    );
    if (!center) return [];

    if (range.length !== undefined && range.width !== undefined) {
      const dx = center.x - hunter.x;
      const dy = center.y - hunter.y;
      const length = Math.hypot(dx, dy) || 1;
      const nx = dx / length;
      const ny = dy / length;
      const maxLength = range.length;
      return alive.filter(enemy => {
        const ex = enemy.x - hunter.x;
        const ey = enemy.y - hunter.y;
        const along = ex * nx + ey * ny;
        const across = Math.abs(ex * ny - ey * nx);
        return along >= 0 && along <= maxLength && across <= range.width! / 2;
      });
    }

    const radius = range.radius ?? hunter.range;
    const angle = range.angle;
    return alive.filter(enemy => {
      const dx = enemy.x - (range.global ? 0 : center.x);
      const dy = enemy.y - (range.global ? 0 : center.y);
      if (Math.hypot(dx, dy) > radius) return false;
      if (angle === undefined) return true;
      const direction = Math.atan2(center.y - hunter.y, center.x - hunter.x);
      let delta = Math.atan2(dy, dx) - direction;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      return Math.abs(delta) <= (angle * Math.PI / 360);
    });
  }

  private applyConfiguredSkill(
    hunter: HunterEntity,
    effects: SkillEffects,
    range: { radius?: number; length?: number; width?: number; angle?: number; global?: boolean },
    anchor?: EnemyEntity,
    duration = 0,
    source = "skill"
  ): void {
    let targets = this.getConfiguredTargets(
      hunter,
      range,
      anchor,
      effects.special
    );

    const special = effects.special;
    const targetCount = readSpecialNumber(
      effects,
      "targetCount",
      readSpecialNumber(effects, "linkedTargetCount", 0)
    );
    if (special?.randomTarget === true && targetCount > 0) {
      targets = [...targets].sort(() => Math.random() - 0.5);
    }
    if (targetCount > 0) targets = targets.slice(0, targetCount);
    if (special?.excludeBoss === true) {
      targets = targets.filter(enemy => !enemy.isBoss);
    }

    const damageConfig = effects.damage;
    const damageType = damageConfig
      ? toEnemyDamageType(damageConfig.type)
      : "magic";
    const multiplier = damageConfig?.multiplier ?? 0;
    const rawDamage = this.combat.getHunterAttack(hunter) * multiplier;

    if (readSpecialBoolean(effects, "damageBasedOnCurrentHp")) {
      const ratio = readSpecialNumber(effects, "currentHpDamageRatio", 0.12);
      for (const enemy of targets) {
        if (enemy.statuses.some(status => status.type === "poison")) {
          this.combat.applyDamage(
            enemy,
            this.combat.capExecutionDamage(enemy.hp * ratio, hunter),
            "magic"
          );
          if (readSpecialBoolean(effects, "spreadPoison")) {
            const spreadRadius = readSpecialNumber(effects, "spreadRadius", 100);
            for (const nearby of this.getEnemiesInRange(enemy.x, enemy.y, spreadRadius)) {
              if (nearby.id !== enemy.id) {
                this.combat.applyStatus(
                  nearby,
                  "poison",
                  5,
                  this.combat.getHunterAttack(hunter) * 0.3
                );
              }
            }
          }
        }
      }
    }

    for (const enemy of targets) {
      if (!enemy.alive) continue;

      if (rawDamage > 0) {
        if (damageConfig?.duration && damageConfig.ticksPerSecond) {
          const dotType: SoftEffectType =
            damageConfig.type === "fire" ? "burn" :
            damageConfig.type === "corrosion" ? "corrosion" :
            "poison";
          this.combat.applyStatus(
            enemy,
            dotType,
            damageConfig.duration,
            rawDamage / Math.max(1, damageConfig.duration * damageConfig.ticksPerSecond),
            1 / damageConfig.ticksPerSecond
          );
        } else {
          const damage = effects.executeHpThreshold !== undefined
            ? this.combat.capExecutionDamage(rawDamage, hunter)
            : rawDamage;
          this.combat.applyDamage(
            enemy,
            damage,
            damageType,
            { ignoreArmor: damageConfig?.ignoreArmor }
          );
        }
      }

      const permanentArmorPerHit = readSpecialNumber(
        effects,
        "permanentArmorReductionPerHit",
        0
      );
      if (effects.armorReduction && permanentArmorPerHit > 0) {
        this.applyPermanentArmorReduction(
          enemy,
          permanentArmorPerHit,
          readSpecialNumber(effects, "maxArmorReduction", 0.95)
        );
      }

      if (effects.statusEffects) {
        for (const status of effects.statusEffects) {
          const statusDuration = status.duration || duration || 1;
          if (status.type === "slow") {
            this.combat.applySlow(
              enemy,
              1 - clamp(status.value, 0, 1),
              statusDuration
            );
          } else if (status.type === "freeze" || status.type === "stun") {
            if (
              status.type !== "freeze" ||
              Math.random() < readSpecialNumber(effects, "freezeChance", 1)
            ) {
              this.combat.applyHardControl(
                enemy,
                status.type,
                statusDuration
              );
            }
          } else if (status.type === "reverse") {
            this.combat.applyHardControl(enemy, "reverse", statusDuration);
            this.combat.applyStatus(enemy, "reverse", statusDuration, status.value);
          } else {
            const mapped: SoftEffectType =
              status.type === "healing_reduction" ? "healing_reduction" :
              status.type === "attack_suppression" ? "attack_suppression" :
              status.type === "bleed" ? "bleed" :
              status.type === "poison" ? "poison" :
              status.type === "burn" ? "burn" :
              status.type === "corrosion" ? "corrosion" :
              status.type === "mark" ? "mark" :
              status.type === "confusion" ? "confusion" :
              status.type === "airborne" ? "airborne" :
              status.type === "armor_break" ? "armor_break" : "vulnerable";
            this.combat.applyStatus(
              enemy,
              mapped,
              statusDuration,
              status.value
            );
          }
        }
      }

      if (effects.healingReduction !== undefined) {
        this.combat.applyStatus(
          enemy,
          "healing_reduction",
          duration || 4,
          effects.healingReduction
        );
      }

      if (effects.damageTakenMultiplier !== undefined) {
        this.combat.applyStatus(
          enemy,
          "vulnerable",
          duration || 4,
          Math.max(0, effects.damageTakenMultiplier - 1)
        );
      }

      if (effects.reverseMovement) {
        this.combat.applyHardControl(enemy, "reverse", duration || 1.5);
      }

      if (effects.knockbackDistance && !enemy.isBoss) {
        const dx = enemy.x - hunter.x;
        const dy = enemy.y - hunter.y;
        const len = Math.hypot(dx, dy) || 1;
        enemy.x += dx / len * effects.knockbackDistance;
        enemy.y += dy / len * effects.knockbackDistance;
      }

      if (effects.executeHpThreshold !== undefined) {
        const allowed = effects.executeBossRestriction !== "boss_only";
        if (
          allowed &&
          (!enemy.isBoss || effects.executeBossRestriction !== "exclude_boss") &&
          enemy.hp / enemy.maxHp <= effects.executeHpThreshold
        ) {
          const executed = this.combat.executeTarget(
            enemy,
            hunter,
            this.combat.getHunterAttack(hunter) * 15
          );
          if (executed && effects.bountyPerKill) {
            const reward = effects.bountyPerKill;
            this.state.bounty += reward;
            this.spawnFloatingText(enemy.x, enemy.y - 35, `+${reward}`, COLORS.gold);
          }
        }
      }
    }

    const trailMultiplier = readSpecialNumber(
      effects,
      "trailDamageMultiplier",
      0
    );
    const trailDuration = readSpecialNumber(
      effects,
      "trailDuration",
      0
    );
    if (trailMultiplier > 0 && trailDuration > 0) {
      for (const enemy of targets) {
        this.combat.applyStatus(
          enemy,
          "burn",
          trailDuration,
          this.combat.getHunterAttack(hunter) * trailMultiplier
        );
      }
    }

    if (effects.attackSpeedBonus || effects.criticalChanceBonus) {
      const affectsAll = readSpecialBoolean(effects, "affectsAllHunters");
      const affectsNearby = readSpecialBoolean(effects, "affectsNearbyHunters");
      const affectsSelf = readSpecialBoolean(effects, "affectsSelf");
      if (affectsAll || affectsNearby || affectsSelf) {
        this.buffNearbyHunters(
          hunter,
          effects.attackSpeedBonus ?? 0,
          duration || 4,
          range.radius ?? 180,
          affectsSelf || affectsAll,
          affectsAll,
          effects.criticalChanceBonus ?? 0,
          readSpecialBoolean(effects, "grantHolyDamage")
            ? (effects.damage?.multiplier ?? 0)
            : 0
        );
      }
    }

    if (effects.summonCount && effects.summonCount > 0) {
      this.spawnDroneAttack(
        hunter,
        effects.summonCount,
        readSpecialNumber(effects, "droneDamageMultiplier", 1)
      );
    }

    if (readSpecialBoolean(effects, "pullEnemies")) {
      const strength = readSpecialNumber(effects, "pullStrength", 0.3);
      const center = anchor ?? { x: hunter.x, y: hunter.y };
      for (const enemy of targets) {
        const dx = center.x - enemy.x;
        const dy = center.y - enemy.y;
        enemy.x += dx * clamp(strength, 0, 1);
        enemy.y += dy * clamp(strength, 0, 1);
      }
    }

    if (effects.rewindPosition) {
      for (const enemy of targets) {
        enemy.pendingRewindAt = this.state.elapsed + Math.max(0, duration);
        enemy.rewindSeconds = effects.rewindPosition;
      }
    }

    if (effects.bountyMultiplier) {
      for (const enemy of targets) {
        this.combat.applyStatus(
          enemy,
          "mark",
          duration || 5,
          effects.bountyMultiplier - 1
        );
      }
    }

    const linkedCount = readSpecialNumber(effects, "linkedTargetCount", 0);
    const sharedRatio = readSpecialNumber(effects, "sharedDamageRatio", 0);
    if (linkedCount > 0 && sharedRatio > 0) {
      const linked = targets.slice(0, linkedCount);
      this.linkedDamageGroups.push({
        targetIds: new Set(linked.map(enemy => enemy.id)),
        ratio: clamp(sharedRatio, 0, 1),
        expiresAt: this.state.elapsed + (duration || 5),
      });
    }

    if (special?.interruptCasting) {
      for (const enemy of targets) {
        this.combat.applyStatus(enemy, "attack_suppression", duration || 1, 1);
      }
    }

    this.spawnParticles(
      anchor?.x ?? hunter.x,
      anchor?.y ?? hunter.y,
      18,
      hunter.ritualColor
    );
    void source;
  }

  /* ==========================================================
   * 19. RITUAL HELPERS
   * ========================================================== */

  private spawnDroneAttack(
    hunter: HunterEntity,
    count: number,
    damageMultiplier = 1
  ): void {
    const targets = this.state.enemies
      .filter(enemy => enemy.alive)
      .sort((a, b) => a.hp - b.hp)
      .slice(0, count);

    for (const enemy of targets) {
      this.addProjectile({
        x: hunter.x,
        y: hunter.y - 20,
        targetId: enemy.id,
        ownerId: hunter.id,
        damage: this.combat.getHunterAttack(hunter) * damageMultiplier,
        speed: 500,
        radius: 4,
        damageType: "physical",
        homing: true,
        alive: true,
        maxLifetime: 3,
        lifetime: 0,
      });
    }
  }

  private getEnemiesInRange(
    x: number,
    y: number,
    radius: number
  ): EnemyEntity[] {
    return this.state.enemies.filter(enemy =>
      enemy.alive &&
      distance({ x, y }, { x: enemy.x, y: enemy.y }) <= radius
    );
  }

  /* ==========================================================
   * 20. PROJECTILE SYSTEM
   * ========================================================== */

  shareLinkedDamage(source: EnemyEntity, damage: number): void {
    this.linkedDamageGroups = this.linkedDamageGroups.filter(
      group => group.expiresAt > this.state.elapsed
    );
    for (const group of this.linkedDamageGroups) {
      if (!group.targetIds.has(source.id)) continue;
      const recipients = [...group.targetIds]
        .filter(id => id !== source.id)
        .map(id => this.getEnemy(id))
        .filter((enemy): enemy is EnemyEntity => Boolean(enemy && enemy.alive));
      if (!recipients.length) continue;
      const shared = damage * group.ratio / recipients.length;
      for (const enemy of recipients) {
        this.combat.applyDamage(enemy, shared, "true", { ignoreArmor: true });
      }
    }
  }

  addProjectile(
    projectile: Omit<Projectile, "id">
  ): Projectile {

    const created: Projectile = {
      ...projectile,
      id: makeId(),
    };

    this.state.projectiles.push(created);

    return created;
  }


  private updateProjectiles(
    delta: number
  ): void {

    for (const projectile of this.state.projectiles) {

      if (!projectile.alive) continue;

      projectile.lifetime += delta;

      if (
        projectile.lifetime >=
        projectile.maxLifetime
      ) {

        projectile.alive = false;

        continue;
      }


      /* Resolve target safely */

      const target = projectile.targetId
        ? this.getEnemy(projectile.targetId)
        : undefined;


      /* Target dead or missing */

      if (
        projectile.homing &&
        (
          !target ||
          !target.alive ||
          target.markedForRemoval
        )
      ) {

        projectile.targetId = null;

        projectile.alive = false;

        continue;
      }


      if (projectile.targetId && !target) {

        projectile.targetId = null;

        projectile.alive = false;

        continue;
      }


      if (target && target.alive) {

        const dx = target.x - projectile.x;

        const dy = target.y - projectile.y;

        const len = Math.hypot(dx, dy);

        if (len <= projectile.radius + 8) {

          this.hitProjectile(
            projectile,
            target
          );

          continue;
        }

        const move = projectile.speed * delta;

        projectile.x += dx / len * move;

        projectile.y += dy / len * move;

      } else {

        projectile.x += projectile.speed * delta;
      }


      if (
        Math.abs(projectile.x) >
          PROJECTILE_CLEANUP_DISTANCE ||
        Math.abs(projectile.y) >
          PROJECTILE_CLEANUP_DISTANCE
      ) {

        projectile.alive = false;
      }
    }
  }


  private hitProjectile(
    projectile: Projectile,
    target: EnemyEntity
  ): void {

    if (!projectile.alive) return;

    if (!this.combat.isValidTarget(target)) {

      projectile.alive = false;

      return;
    }

    this.combat.applyDamage(
      target,
      projectile.damage,
      projectile.damageType,
      { armorPenetration: projectile.armorPenetration }
    );

    projectile.onHit?.(target);

    projectile.alive = false;
  }


  private cleanupEntities(): void {

    this.state.projectiles =
      this.state.projectiles.filter(
        projectile => projectile.alive
      );

    this.state.enemies =
      this.state.enemies.filter(
        enemy => !enemy.markedForRemoval
      );

    this.state.particles =
      this.state.particles.filter(
        particle => particle.life > 0
      );

    this.state.floatingTexts =
      this.state.floatingTexts.filter(
        text => text.life > 0
      );
  }


  /* ==========================================================
   * 21. TEMPORARY BUFF UPDATE
   * ========================================================== */

  private updateTemporaryBuffs(delta: number): void {
    for (const [hunterId, sources] of this.attackSpeedBuffs) {
      const hunter = this.getHunter(hunterId);
      for (const [sourceId, buff] of sources) {
        buff.remaining -= delta;
        if (buff.remaining <= 0) sources.delete(sourceId);
      }

      if (hunter) {
        const totalBonus = [...sources.values()]
          .reduce((sum, buff) => sum + buff.bonus, 0);
        const criticalBonus = [...sources.values()]
          .reduce((sum, buff) => sum + buff.criticalBonus, 0);
        hunter.attackSpeed = Math.max(
          0.1,
          hunter.baseAttackSpeed * (1 + totalBonus)
        );
        hunter.criticalChance = clamp(criticalBonus, 0, 1);
        hunter.holyDamageBonus = [...sources.values()]
          .reduce((sum, buff) => sum + buff.holyDamageBonus, 0);
      }

      if (sources.size === 0) this.attackSpeedBuffs.delete(hunterId);
    }
  }

  private applyTemporaryAttackBuff(
    hunter: HunterEntity,
    bonus: number,
    duration: number,
    sourceId: string,
    criticalBonus = 0,
    holyDamageBonus = 0
  ): void {
    if (!hunter.alive || bonus <= 0 || duration <= 0) return;

    let sources = this.attackSpeedBuffs.get(hunter.id);
    if (!sources) {
      sources = new Map();
      this.attackSpeedBuffs.set(hunter.id, sources);
    }

    const previous = sources.get(sourceId);
    sources.set(sourceId, {
      bonus: Math.max(previous?.bonus ?? 0, bonus),
      criticalBonus: Math.max(previous?.criticalBonus ?? 0, criticalBonus),
      holyDamageBonus: Math.max(previous?.holyDamageBonus ?? 0, holyDamageBonus),
      remaining: Math.max(previous?.remaining ?? 0, duration),
    });

    const totalBonus = [...sources.values()]
      .reduce((sum, buff) => sum + buff.bonus, 0);
    const totalCriticalBonus = [...sources.values()]
      .reduce((sum, buff) => sum + buff.criticalBonus, 0);

    hunter.attackSpeed = Math.max(
      0.1,
      hunter.baseAttackSpeed * (1 + totalBonus)
    );
    hunter.criticalChance = clamp(totalCriticalBonus, 0, 1);
    hunter.holyDamageBonus = [...sources.values()]
      .reduce((sum, buff) => sum + buff.holyDamageBonus, 0);
  }

  private buffNearbyHunters(
    source: HunterEntity,
    attackSpeedBonus: number,
    duration: number,
    radius = 180,
    includeSelf = true,
    affectAll = false,
    criticalChanceBonus = 0,
    holyDamageBonus = 0
  ): void {
    const castId = `${source.id}:buff:${attackSpeedBonus}:${criticalChanceBonus}`;
    for (const hunter of this.state.hunters) {
      if (!hunter.alive || (!includeSelf && hunter.id === source.id)) continue;
      if (
        !affectAll &&
        distance(
          { x: source.x, y: source.y },
          { x: hunter.x, y: hunter.y }
        ) > radius
      ) continue;

      this.applyTemporaryAttackBuff(
        hunter,
        attackSpeedBonus,
        duration,
        castId,
        criticalChanceBonus,
        holyDamageBonus
      );

      this.spawnFloatingText(
        hunter.x,
        hunter.y - 25,
        `ATK SPEED +${Math.round(attackSpeedBonus * 100)}%`,
        "#FF7F9C"
      );
    }
  }

  private applyPermanentArmorReduction(
    enemy: EnemyEntity,
    ratio: number,
    maximum = 0.95
  ): void {
    if (!enemy.alive || ratio <= 0) return;
    enemy.permanentArmorReduction = clamp(
      enemy.permanentArmorReduction + ratio,
      0,
      clamp(maximum, 0, 0.95)
    );
    enemy.armor = Math.max(
      0,
      enemy.baseArmor * (1 - enemy.permanentArmorReduction)
    );
    this.spawnFloatingText(
      enemy.x,
      enemy.y - 18,
      `ARMOR -${Math.round(ratio * 100)}%`,
      "#8FEAFF"
    );
  }

  private updateEnemyAbilities(
    enemy: EnemyEntity,
    delta: number
  ): void {
    if (
      enemy.pendingRewindAt > 0 &&
      this.state.elapsed >= enemy.pendingRewindAt
    ) {
      const old = [...enemy.positionHistory]
        .reverse()
        .find(point =>
          this.state.elapsed - point.at >= enemy.rewindSeconds
        );
      if (old) {
        enemy.x = old.x;
        enemy.y = old.y;
      }
      enemy.pendingRewindAt = 0;
      enemy.rewindSeconds = 0;
    }

    const config = ENEMIES[enemy.enemyId];
    for (const ability of config.abilities) {
      if (ability.type !== "aura_healing") continue;

      const key = ability.type;
      const interval = Math.max(0.1, ability.interval ?? 4);
      if (enemy.abilityTimers[key] === undefined) {
        enemy.abilityTimers[key] = interval;
      }
      enemy.abilityTimers[key] -= delta;
      if (enemy.abilityTimers[key] > 0) continue;
      enemy.abilityTimers[key] = interval;

      if (enemy.healingReduction >= 1) continue;

      const radius = ability.radius ?? 100;
      const healRatio = ability.healMaxHpRatio ?? 0.08;
      for (const ally of this.state.enemies) {
        if (
          !ally.alive ||
          distance(
            { x: enemy.x, y: enemy.y },
            { x: ally.x, y: ally.y }
          ) > radius
        ) continue;

        const suppression = ally.healingReduction;
        const healing = ally.maxHp * healRatio * (1 - suppression);
        if (healing <= 0) continue;
        ally.hp = Math.min(ally.maxHp, ally.hp + healing);
        this.spawnFloatingText(
          ally.x,
          ally.y - 22,
          `+${Math.ceil(healing)}`,
          "#8DE7A5"
        );
      }
    }
  }

  /* ==========================================================
   * 22. PARTICLES
   * ========================================================== */

  spawnParticles(
    x: number,
    y: number,
    count: number,
    color: string
  ): void {

    if (!this.config.enableParticles) return;

    for (let i = 0; i < count; i++) {

      if (
        this.state.particles.length >=
        PARTICLE_LIMIT
      ) {
        break;
      }

      const angle =
        Math.random() * TAU;

      const speed =
        randomRange(20, 120);

      const life =
        randomRange(0.25, 0.9);

      this.state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: randomRange(2, 5),
        color,
        life,
        maxLife: life,
        gravity: 25,
      });
    }
  }


  private updateParticles(
    delta: number
  ): void {

    for (const particle of this.state.particles) {

      particle.x += particle.vx * delta;

      particle.y += particle.vy * delta;

      particle.vy += particle.gravity * delta;

      particle.life -= delta;
    }
  }


  private renderParticles(
    ctx: CanvasRenderingContext2D
  ): void {

    for (const particle of this.state.particles) {

      ctx.globalAlpha = clamp(
        particle.life / particle.maxLife,
        0,
        1
      );

      ctx.fillStyle = particle.color;

      ctx.fillRect(
        particle.x,
        particle.y,
        particle.size,
        particle.size
      );
    }

    ctx.globalAlpha = 1;
  }


  /* ==========================================================
   * 23. FLOATING TEXT
   * ========================================================== */

  spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color = COLORS.white
  ): void {

    if (
      this.state.floatingTexts.length >=
      FLOATING_TEXT_LIMIT
    ) {
      this.state.floatingTexts.shift();
    }

    this.state.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1,
      maxLife: 1,
      size: 12,
    });
  }


  private updateFloatingTexts(
    delta: number
  ): void {

    for (const text of this.state.floatingTexts) {

      text.y -= 22 * delta;

      text.life -= delta;
    }
  }


  private renderFloatingTexts(
    ctx: CanvasRenderingContext2D
  ): void {

    ctx.textAlign = "center";

    ctx.font = "bold 12px monospace";

    for (const text of this.state.floatingTexts) {

      ctx.globalAlpha = clamp(
        text.life / text.maxLife,
        0,
        1
      );

      ctx.fillStyle = "#10101B";

      ctx.fillText(
        text.text,
        text.x + 1,
        text.y + 1
      );

      ctx.fillStyle = text.color;

      ctx.fillText(
        text.text,
        text.x,
        text.y
      );
    }

    ctx.globalAlpha = 1;
  }


  /* ==========================================================
   * 24. HUNTER VISUAL RENDERING
   * ========================================================== */

  private renderHunterEvolution(
    ctx: CanvasRenderingContext2D,
    hunter: HunterEntity
  ): void {
    const x = hunter.x;
    const y = hunter.y + 20;
    const pulse = 0.5 + Math.sin(this.state.elapsed * 3.2 + hunter.animationTime) * 0.12;

    ctx.save();
    ctx.translate(x, y);

    if (hunter.level <= 2) {
      // Lv.1-2: compact weapon plinth with a neon rim and a level-specific core.
      const radius = hunter.level === 1 ? 17 : 21;
      ctx.globalAlpha = 0.28 + pulse * 0.25;
      ctx.fillStyle = "#050817";
      ctx.beginPath();
      ctx.ellipse(0, 2, radius + 5, 7, 0, 0, TAU);
      ctx.fill();

      ctx.globalAlpha = 0.82;
      ctx.strokeStyle = hunter.themeColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, 6, 0, 0, TAU);
      ctx.stroke();

      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = hunter.level === 2 ? "#F5E8FF" : hunter.themeColor;
      ctx.lineWidth = 1;
      ctx.setLineDash(hunter.level === 2 ? [2, 2] : []);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius - 5, 3.5, 0, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);

      // The center glyph reads as a small weapon stand, not another character sprite.
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = hunter.themeColor;
      ctx.fillRect(-2, -3, 4, 7);
      ctx.fillRect(-6, 1, 12, 2);
      if (hunter.level === 2) {
        ctx.fillStyle = "#FFFFFF";
        ctx.globalAlpha = 0.75;
        ctx.fillRect(-1, -7, 2, 3);
        ctx.fillRect(-8, -1, 3, 2);
        ctx.fillRect(5, -1, 3, 2);
      }
      ctx.restore();
      return;
    }

    ctx.restore();

    if (hunter.level === 3 || hunter.level === 4) {
      // The ritual renderer draws two counter-rotating gothic seals and the outer cooldown arc.
      this.renderRitualCircle(ctx, hunter);
      return;
    }

    // Lv.5: awakened saint-mark wings behind the hunter sprite.
    this.renderSaintMarkWings(ctx, hunter);
  }

  private renderHunters(
    ctx: CanvasRenderingContext2D
  ): void {

    for (const hunter of this.state.hunters) {

      if (!hunter.alive) continue;

      const frame = pixelSprites.getAnimationFrame(
        hunter.animationTime
      );

      this.renderHunterEvolution(
        ctx,
        hunter
      );

      pixelSprites.draw(
        ctx,
        hunter.hunterId,
        {
          x: hunter.x,
          y: hunter.y,
          scale: this.config.pixelScale,
          frame,
          flipX: hunter.facing < 0,
        }
      );


      if (hunter.level <= 2) {

        this.renderMuzzleFlash(
          ctx,
          hunter
        );

        this.renderAimLine(
          ctx,
          hunter
        );
      }

    }
  }


  /* ==========================================================
   * 25. LEVEL 1-2: WEAPON VISUALS
   * ========================================================== */

  private renderMuzzleFlash(
    ctx: CanvasRenderingContext2D,
    hunter: HunterEntity
  ): void {

    if (hunter.muzzleFlash <= 0) return;

    const x =
      hunter.x + hunter.facing * 32;

    const y =
      hunter.y - 5;

    ctx.save();

    ctx.globalCompositeOperation = "lighter";

    ctx.globalAlpha = clamp(
      hunter.muzzleFlash / 0.08,
      0,
      1
    );

    ctx.fillStyle = "#FFD77C";

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      10,
      0,
      TAU
    );

    ctx.fill();

    ctx.fillStyle = "#FFFFFF";

    ctx.fillRect(
      x - 3,
      y - 3,
      6,
      6
    );

    ctx.restore();
  }


  private renderAimLine(
    ctx: CanvasRenderingContext2D,
    hunter: HunterEntity
  ): void {

    const target = hunter.targetId
      ? this.getEnemy(hunter.targetId)
      : undefined;

    if (!target || !target.alive) return;

    ctx.save();

    ctx.globalAlpha = 0.18;

    ctx.strokeStyle = hunter.themeColor;

    ctx.lineWidth = 1;

    ctx.setLineDash([5, 6]);

    ctx.beginPath();

    ctx.moveTo(
      hunter.x,
      hunter.y
    );

    ctx.lineTo(
      target.x,
      target.y
    );

    ctx.stroke();

    ctx.setLineDash([]);

    ctx.restore();
  }


  /* ==========================================================
   * 26. LEVEL 3-4: RITUAL CIRCLE
   * ========================================================== */

  private renderRitualCircle(
    ctx: CanvasRenderingContext2D,
    hunter: HunterEntity
  ): void {

    const cooldown = Math.max(
      0.01,
      hunter.ritualCooldown
    );

    const progress = clamp(
      1 - hunter.ritualTimer / cooldown,
      0,
      1
    );

    const rotation =
      this.state.elapsed * 0.8;

    const radius = 34;


    ctx.save();

    ctx.translate(
      hunter.x,
      hunter.y + 18
    );


    /* Outer circle */

    ctx.strokeStyle = hunter.ritualColor;

    ctx.lineWidth = 1.5;

    ctx.globalAlpha = 0.65;

    ctx.beginPath();

    ctx.arc(
      0,
      0,
      radius,
      0,
      TAU
    );

    ctx.stroke();


    /* Cooldown progress */

    ctx.strokeStyle = "#FFFFFF";

    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.arc(
      0,
      0,
      radius + 4,
      -Math.PI / 2,
      -Math.PI / 2 + TAU * progress
    );

    ctx.stroke();


    /* Outer rotating rune */

    ctx.save();

    ctx.rotate(rotation);

    this.drawGothicStar(
      ctx,
      radius - 4,
      hunter.themeColor
    );

    ctx.restore();


    /* Inner counter-rotating rune */

    ctx.save();

    ctx.rotate(-rotation * 1.6);

    this.drawGothicStar(
      ctx,
      radius * 0.62,
      "#F1D7FF"
    );

    ctx.restore();


    /* Center mark */

    ctx.fillStyle = hunter.themeColor;

    ctx.globalAlpha = 0.85;

    ctx.fillRect(
      -3,
      -3,
      6,
      6
    );

    ctx.restore();
  }


  private drawGothicStar(
    ctx: CanvasRenderingContext2D,
    radius: number,
    color: string
  ): void {

    ctx.save();

    ctx.strokeStyle = color;

    ctx.lineWidth = 1.2;

    ctx.beginPath();

    for (let i = 0; i < 8; i++) {

      const angle =
        i * TAU / 8;

      const x =
        Math.cos(angle) * radius;

      const y =
        Math.sin(angle) * radius;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.closePath();

    ctx.stroke();


    for (let i = 0; i < 8; i++) {

      const a = i * TAU / 8;

      const b = a + Math.PI;

      ctx.beginPath();

      ctx.moveTo(
        Math.cos(a) * radius,
        Math.sin(a) * radius
      );

      ctx.lineTo(
        Math.cos(b) * radius,
        Math.sin(b) * radius
      );

      ctx.stroke();
    }

    ctx.restore();
  }


  /* ==========================================================
   * 27. LEVEL 5: SAINT MARK WINGS
   * ========================================================== */

  private renderSaintMarkWings(
    ctx: CanvasRenderingContext2D,
    hunter: HunterEntity
  ): void {

    const pulse =
      0.6 + Math.sin(
        this.state.elapsed * 2.5
      ) * 0.2;

    ctx.save();

    ctx.globalCompositeOperation = "lighter";

    ctx.globalAlpha = pulse;

    ctx.strokeStyle = hunter.themeColor;

    ctx.lineWidth = 2;


    /* Left wing */

    ctx.beginPath();

    ctx.moveTo(
      hunter.x - 10,
      hunter.y - 12
    );

    ctx.quadraticCurveTo(
      hunter.x - 42,
      hunter.y - 48,
      hunter.x - 32,
      hunter.y - 68
    );

    ctx.quadraticCurveTo(
      hunter.x - 18,
      hunter.y - 48,
      hunter.x - 12,
      hunter.y - 28
    );

    ctx.stroke();


    /* Right wing */

    ctx.beginPath();

    ctx.moveTo(
      hunter.x + 10,
      hunter.y - 12
    );

    ctx.quadraticCurveTo(
      hunter.x + 42,
      hunter.y - 48,
      hunter.x + 32,
      hunter.y - 68
    );

    ctx.quadraticCurveTo(
      hunter.x + 18,
      hunter.y - 48,
      hunter.x + 12,
      hunter.y - 28
    );

    ctx.stroke();


    /* Feather-like particles */

    for (let i = 0; i < 5; i++) {

      const offset = i * 5;

      ctx.globalAlpha = pulse * (1 - i * 0.12);

      ctx.fillStyle = hunter.themeColor;

      ctx.fillRect(
        hunter.x - 25 - offset * 0.2,
        hunter.y - 32 - offset,
        3,
        6
      );

      ctx.fillRect(
        hunter.x + 22 + offset * 0.2,
        hunter.y - 32 - offset,
        3,
        6
      );
    }

    ctx.restore();
  }


  /* ==========================================================
   * 28. ENEMY RENDERING
   * ========================================================== */

  private renderEnemies(
    ctx: CanvasRenderingContext2D
  ): void {

    for (const enemy of this.state.enemies) {

      if (!enemy.alive) continue;

      const frame = pixelSprites.getAnimationFrame(
        enemy.animationTime
      );

      if (enemy.damageFlash > 0) {

        ctx.save();

        ctx.globalCompositeOperation = "lighter";

        ctx.globalAlpha = 0.65;

        ctx.fillStyle = "#FFFFFF";

        ctx.fillRect(
          enemy.x - 32,
          enemy.y - 32,
          64,
          64
        );

        ctx.restore();
      }


      pixelSprites.draw(
        ctx,
        enemy.enemyId,
        {
          x: enemy.x,
          y: enemy.y,
          scale: enemy.isBoss ? 2.8 : 2,
          frame,
          flipX: enemy.facing < 0,
        }
      );


      this.renderEnemyHealth(
        ctx,
        enemy
      );


      if (enemy.isBoss) {

        this.renderBossAura(
          ctx,
          enemy
        );
      }


      if (enemy.activeControl) {

        this.renderControlIndicator(
          ctx,
          enemy
        );
      }
    }
  }


  private renderEnemyHealth(
    ctx: CanvasRenderingContext2D,
    enemy: EnemyEntity
  ): void {

    const width = enemy.isBoss ? 70 : 40;

    const ratio = clamp(
      enemy.hp / enemy.maxHp,
      0,
      1
    );

    const y =
      enemy.y - (enemy.isBoss ? 54 : 38);

    ctx.fillStyle = "#151426";

    ctx.fillRect(
      enemy.x - width / 2,
      y,
      width,
      5
    );

    ctx.fillStyle = ratio > 0.5
      ? "#E65D76"
      : "#FF9D50";

    ctx.fillRect(
      enemy.x - width / 2,
      y,
      width * ratio,
      5
    );
  }


  private renderBossAura(
    ctx: CanvasRenderingContext2D,
    enemy: EnemyEntity
  ): void {

    const pulse =
      0.5 + Math.sin(
        this.state.elapsed * 2
      ) * 0.2;

    ctx.save();

    ctx.globalAlpha = pulse;

    ctx.strokeStyle =
      enemy.enemyId === "first_ancestor"
        ? "#70DFFF"
        : "#F04470";

    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.arc(
      enemy.x,
      enemy.y,
      42,
      0,
      TAU
    );

    ctx.stroke();

    ctx.restore();
  }


  private renderControlIndicator(
    ctx: CanvasRenderingContext2D,
    enemy: EnemyEntity
  ): void {

    ctx.fillStyle = "#BDEEFF";

    ctx.font = "12px monospace";

    ctx.textAlign = "center";

    ctx.fillText(
      enemy.activeControl === "freeze"
        ? "❄"
        : enemy.activeControl === "stun"
          ? "✦"
          : "◈",
      enemy.x,
      enemy.y - 44
    );
  }


  /* ==========================================================
   * 29. PROJECTILE RENDERING
   * ========================================================== */

  private renderProjectiles(
    ctx: CanvasRenderingContext2D
  ): void {

    for (const projectile of this.state.projectiles) {

      if (!projectile.alive) continue;

      ctx.save();

      ctx.globalCompositeOperation = "lighter";

      ctx.fillStyle =
        projectile.damageType === "ice"
          ? "#9CEBFF"
          : projectile.damageType === "electric"
            ? "#B88CFF"
            : "#FFD58C";

      ctx.beginPath();

      ctx.arc(
        projectile.x,
        projectile.y,
        projectile.radius,
        0,
        TAU
      );

      ctx.fill();

      ctx.restore();
    }
  }


  /* ==========================================================
   * 30. SAINT MARK ACTIVE SKILL
   * ========================================================== */

  /**
   * 由底部快捷欄點擊時呼叫。
   */
  activateSaintMark(
    hunterId: EntityId,
    skillId: string,
    duration: number,
    damage: number,
    radius: number,
    effectType: string
  ): boolean {
    const hunter = this.getHunter(hunterId);
    if (!hunter || !hunter.alive || hunter.level !== 5) return false;
    if (hunter.saintMarkTimer > 0) return false;

    const skill = getHunterSaintMarkSkill(hunter.hunterId);
    const cooldown = getModifiedCooldown(
      skill.cooldown,
      "saint_mark_cooldown",
      this.state.ownedRoguelikes
    );

    hunter.saintMarkCooldown = cooldown;
    hunter.saintMarkTimer = cooldown;
    hunter.activeSkillReady = false;

    const actualDuration = skill.duration;
    const actualRadius = skill.range.radius ??
      Math.max(this.config.width, this.config.height);
    const actualDamage = this.combat.getHunterAttack(hunter) *
      (skill.effects.damage?.multiplier ?? 0);

    this.state.activeSaintMarkEffect = {
      hunterId,
      skillId: skill.iconId || skillId,
      remaining: actualDuration,
      totalDuration: actualDuration,
      x: hunter.x,
      y: hunter.y,
      color: hunter.themeColor,
      radius: actualRadius,
      damage: actualDamage || damage,
      hitTargets: new Set(),
      effectType: this.getSaintMarkEffectType(hunter.hunterId, effectType),
      effects: skill.effects,
      elapsed: 0,
      tickTimer: 0,
      activated: false,
    };

    this.triggerScreenShake(5, 0.22);
    this.audio.playSaintMark();
    this.callbacks.onHunterSkillUsed?.(hunter, skill.name);
    this.spawnParticles(hunter.x, hunter.y, 50, hunter.themeColor);
    return true;
  }

  private getSaintMarkEffectType(
    hunterId: HunterId,
    fallback: string
  ): string {
    const map: Record<HunterId, string> = {
      frost_watchman: "absolute_zero",
      thunder_brawler: "thunder_prison",
      sonic_street: "terminal_sonic",
      steel_trapper: "web_trap",
      solar_purifier: "daylight",
      holy_exorcist: "divine_resonance",
      blood_alchemist: "original_sin",
      mirror_illusionist: "mirror_reversal",
      mechanical_watcher: "orbital",
      scarlet_doctor: "blood_surge",
      silver_executioner: "execution",
      sky_judge: "sword_rain",
      eternal_night_devourer: "abyss",
      clocktower_observer: "eternal_time_stop",
      twilight_requiem: "requiem",
      abyssal_bone_whale: "deep_whale",
    };
    return map[hunterId] ?? fallback;
  }

  private updateSaintMarkEffect(delta: number): void {
    const effect = this.state.activeSaintMarkEffect;
    if (!effect) return;

    effect.elapsed += delta;
    effect.remaining = Math.max(0, effect.remaining - delta);
    const hunter = this.getHunter(effect.hunterId);
    if (!hunter) {
      this.state.activeSaintMarkEffect = null;
      return;
    }

    if (!effect.activated) {
      effect.activated = true;
      this.executeSaintMark(effect, hunter);
    }

    const special = effect.effects.special;
    const tickRate = effect.effects.damage?.ticksPerSecond ??
      (typeof special?.lightningInterval === "number"
        ? 1 / Math.max(0.05, special.lightningInterval)
        : 0);
    if (effect.totalDuration > 0 && tickRate > 0) {
      effect.tickTimer -= delta;
      const interval = 1 / tickRate;
      while (effect.tickTimer <= 0 && effect.remaining > 0) {
        effect.tickTimer += interval;
        this.executeSaintMarkTick(effect, hunter);
      }
    }

    if (effect.remaining <= 0) this.finishSaintMarkEffect();
  }

  private executeSaintMark(
    effect: SaintMarkEffect,
    hunter: HunterEntity
  ): void {
    const skill = getHunterSaintMarkSkill(hunter.hunterId);
    const effects = skill.effects;
    const special = effects.special;
    const all = this.state.enemies.filter(enemy => enemy.alive);
    const radius = skill.range.radius ?? Math.max(this.config.width, this.config.height);
    let targets = skill.range.global
      ? all
      : this.getEnemiesInRange(effect.x, effect.y, radius);

    if (special?.excludeBoss === true ||
        effects.executeBossRestriction === "exclude_boss") {
      targets = targets.filter(enemy => !enemy.isBoss);
    }

    switch (hunter.hunterId) {
      case "thunder_brawler": {
        // 雷暴持續期間由 executeSaintMarkTick 依 lightningInterval 隨機落雷。
        for (const enemy of targets) {
          this.combat.applySlow(enemy, 0.5, effect.totalDuration || 4);
        }
        break;
      }

      case "mechanical_watcher": {
        // 軌道雷射在持續期間依 ticksPerSecond 追蹤掃射。
        break;
      }

      case "sky_judge": {
        const count = readSpecialNumber(effects, "strikeCount", 15);
        for (let i = 0; i < count; i++) {
          const target = all.length
            ? all[randomInt(0, all.length - 1)]
            : undefined;
          if (target) this.applySaintMarkHit(effect, hunter, target);
        }
        break;
      }

      case "silver_executioner": {
        const target = [...all].sort((a, b) => b.hp - a.hp)[0];
        if (target) {
          const before = target.alive;
          this.applySaintMarkHit(effect, hunter, target);
          if (before && !target.alive && effects.cooldownRefund) {
            hunter.saintMarkTimer *= 1 - clamp(effects.cooldownRefund, 0, 1);
          }
        }
        break;
      }

      case "eternal_night_devourer": {
        for (const enemy of targets) {
          if (enemy.hp / enemy.maxHp <= (effects.executeHpThreshold ?? 0.25)) {
            const killed = this.combat.executeTarget(
              enemy,
              hunter,
              effect.damage
            );
            if (killed && effects.bountyPerKill) {
              this.state.bounty += effects.bountyPerKill;
            }
          } else {
            this.applySaintMarkHit(effect, hunter, enemy);
          }
        }
        break;
      }

      case "twilight_requiem": {
        for (const enemy of targets) {
          if (!enemy.isBoss &&
              enemy.hp / enemy.maxHp <= (effects.executeHpThreshold ?? 0.2)) {
            this.combat.executeTarget(enemy, hunter, effect.damage);
          } else {
            this.applySaintMarkHit(effect, hunter, enemy);
          }
        }
        break;
      }

      case "abyssal_bone_whale": {
        this.renderWhaleCharge(effect);
        for (const enemy of all) this.applySaintMarkHit(effect, hunter, enemy);
        break;
      }

      case "steel_trapper": {
        // 在路徑轉角建立陷阱；敵人踏入轉角範圍時受到一次傷害與流血。
        for (const enemy of all) {
          const onCorner = this.path.points.some(point =>
            distance(point, { x: enemy.x, y: enemy.y }) <= 72
          );
          if (onCorner) {
            this.applySaintMarkHit(effect, hunter, enemy);
            effect.hitTargets.add(enemy.id);
          }
        }
        break;
      }

      case "clocktower_observer": {
        for (const enemy of all) {
          this.combat.applyHardControl(enemy, "time_stop", effect.remaining || 4);
          this.combat.applySlow(enemy, 0.3, effect.remaining || 4);
          this.combat.applyStatus(enemy, "vulnerable", effect.remaining || 4, 0);
        }
        break;
      }

      case "scarlet_doctor":
      case "holy_exorcist": {
        const affectsAll = readSpecialBoolean(effects, "affectsAllHunters");
        const affectsNearby = readSpecialBoolean(effects, "affectsNearbyHunters");
        const affectsSelf = readSpecialBoolean(effects, "affectsSelf");
        if (effects.attackSpeedBonus || effects.criticalChanceBonus) {
          this.buffNearbyHunters(
            hunter,
            effects.attackSpeedBonus ?? 0,
            effect.totalDuration || 4,
            radius,
            affectsSelf || affectsAll,
            affectsAll,
            effects.criticalChanceBonus ?? 0,
            readSpecialBoolean(effects, "grantHolyDamage")
              ? (effects.damage?.multiplier ?? 0)
              : 0
          );
        }
        for (const enemy of targets) this.applySaintMarkHit(effect, hunter, enemy);
        break;
      }

      case "blood_alchemist": {
        for (const enemy of targets) {
          for (const status of enemy.statuses) {
            if (status.type === "burn" || status.type === "poison" ||
                status.type === "bleed" || status.type === "corrosion") {
              this.combat.applyDamage(
                enemy,
                this.combat.capExecutionDamage(
                  status.magnitude * Math.max(1, status.remaining) *
                    (effects.statusDamageMultiplier ?? 2),
                  hunter
                ),
                "magic"
              );
              status.remaining = 0;
            }
          }
          this.applySaintMarkHit(effect, hunter, enemy);
        }
        break;
      }

      case "mirror_illusionist": {
        for (const enemy of targets) {
          this.combat.applyHardControl(enemy, "reverse", effect.totalDuration);
          this.combat.applyStatus(enemy, "confusion", effect.totalDuration, 1);
          this.combat.applyStatus(enemy, "reverse", effect.totalDuration, 1);
        }
        break;
      }

      default: {
        for (const enemy of targets) this.applySaintMarkHit(effect, hunter, enemy);
        break;
      }
    }

    this.spawnParticles(effect.x, effect.y, 35, effect.color);
  }

  private executeSaintMarkTick(
    effect: SaintMarkEffect,
    hunter: HunterEntity
  ): void {
    const skill = getHunterSaintMarkSkill(hunter.hunterId);
    const effects = skill.effects;
    const special = effects.special;
    const radius = skill.range.radius ?? Math.max(this.config.width, this.config.height);
    let targets = skill.range.global
      ? this.state.enemies.filter(enemy => enemy.alive)
      : this.getEnemiesInRange(effect.x, effect.y, radius);

    if (special?.excludeBoss === true) {
      targets = targets.filter(enemy => !enemy.isBoss);
    }

    if (hunter.hunterId === "thunder_brawler" ||
        special?.lightningRandomTargets === true ||
        special?.randomGlobalTargets === true) {
      if (targets.length) {
        const count = special?.randomGlobalTargets === true
          ? 15
          : Math.max(1, readSpecialNumber(effects, "targetCount", 1));
        for (let i = 0; i < count; i++) {
          const target = targets[randomInt(0, targets.length - 1)];
          this.applySaintMarkHit(effect, hunter, target);
        }
      }
      return;
    }

    for (const enemy of targets) {
      if (hunter.hunterId === "clocktower_observer") {
        enemy.slowMultiplier = Math.min(enemy.slowMultiplier, 0.3);
      } else if (hunter.hunterId === "steel_trapper") {
        if (effect.hitTargets.has(enemy.id)) continue;
        const onCorner = this.path.points.some(point =>
          distance(point, { x: enemy.x, y: enemy.y }) <= 72
        );
        if (onCorner) {
          this.applySaintMarkHit(effect, hunter, enemy);
          effect.hitTargets.add(enemy.id);
        }
      } else {
        this.applySaintMarkHit(effect, hunter, enemy);
      }
    }
  }

  private applySaintMarkHit(
    effect: SaintMarkEffect,
    hunter: HunterEntity,
    enemy: EnemyEntity
  ): void {
    if (!enemy.alive) return;
    const effects = effect.effects;
    const damageConfig = effects.damage;
    const damageType = damageConfig
      ? toEnemyDamageType(damageConfig.type)
      : "true";

    let damage = effect.damage;
    if (damageConfig?.duration && damageConfig.ticksPerSecond) {
      damage /= Math.max(1, damageConfig.duration * damageConfig.ticksPerSecond);
    }

    if (effects.executeHpThreshold !== undefined &&
        !enemy.isBoss &&
        enemy.hp / enemy.maxHp <= effects.executeHpThreshold) {
      this.combat.executeTarget(enemy, hunter, damage);
      return;
    }

    if (damage > 0) {
      this.combat.applyDamage(
        enemy,
        this.combat.capExecutionDamage(damage, hunter),
        damageType,
        { ignoreArmor: damageConfig?.ignoreArmor }
      );
    }

    if (effects.statusEffects) {
      for (const status of effects.statusEffects) {
        const duration = status.duration || effect.totalDuration || 1;
        if (status.type === "freeze" || status.type === "stun") {
          this.combat.applyHardControl(enemy, status.type, duration);
        } else if (status.type === "slow") {
          this.combat.applySlow(enemy, 1 - status.value, duration);
        } else {
          const mapped: SoftEffectType =
            status.type === "healing_reduction" ? "healing_reduction" :
            status.type === "attack_suppression" ? "attack_suppression" :
            status.type === "bleed" ? "bleed" :
            status.type === "reverse" ? "reverse" :
            status.type === "confusion" ? "confusion" :
            status.type === "airborne" ? "airborne" :
            status.type === "poison" ? "poison" :
            status.type === "burn" ? "burn" :
            status.type === "corrosion" ? "corrosion" :
            status.type === "mark" ? "mark" :
            status.type === "armor_break" ? "armor_break" : "vulnerable";
          this.combat.applyStatus(enemy, mapped, duration, status.value);
        }
      }
    }

    if (effects.knockbackDistance && !enemy.isBoss) {
      enemy.x += enemy.facing * effects.knockbackDistance;
    }

    if (effects.healingReduction !== undefined) {
      this.combat.applyStatus(
        enemy,
        "healing_reduction",
        effect.totalDuration || 4,
        effects.healingReduction
      );
    }

    if (effects.damageTakenMultiplier !== undefined) {
      this.combat.applyStatus(
        enemy,
        "vulnerable",
        effect.totalDuration || 4,
        effects.damageTakenMultiplier - 1
      );
    }

    if (effects.permanent && effects.permanentAttackBonus) {
      // 永久攻擊力只在交響曲結束時統一疊加，避免每個目標重複計數。
      void effects.permanentAttackBonus;
    }

    if (effects.bountyPerKill && !enemy.alive) {
      this.state.bounty += effects.bountyPerKill;
    }

    effect.hitTargets.add(enemy.id);
  }

  /**
   * 深淵骨鯨專屬衝撞效果。
   */
  private renderWhaleCharge(
    effect: SaintMarkEffect
  ): void {

    const ctx = this.ctx;

    const y =
      effect.y;

    ctx.save();

    ctx.globalCompositeOperation = "lighter";

    ctx.globalAlpha = 0.85;

    ctx.fillStyle = "#76DFFF";

    ctx.beginPath();

    ctx.ellipse(
      this.config.width / 2,
      y,
      this.config.width * 0.45,
      35,
      0,
      0,
      TAU
    );

    ctx.fill();

    ctx.strokeStyle = "#D7FFFF";

    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.moveTo(
      0,
      y
    );

    ctx.lineTo(
      this.config.width,
      y
    );

    ctx.stroke();

    ctx.restore();
  }


  private finishSaintMarkEffect(): void {
    const effect = this.state.activeSaintMarkEffect;
    if (!effect) return;

    const hunter = this.getHunter(effect.hunterId);
    if (hunter) {
      const effects = effect.effects;

      if (effect.effectType === "absolute_zero") {
        const shatterMultiplier = readSpecialNumber(
          effects,
          "shatterDamage",
          0
        );
        if (shatterMultiplier > 0) {
          for (const enemyId of effect.hitTargets) {
            const enemy = this.getEnemy(enemyId);
            if (enemy?.alive) {
              this.combat.applyDamage(
                enemy,
                this.combat.capExecutionDamage(
                  this.combat.getHunterAttack(hunter) * shatterMultiplier,
                  hunter
                ),
                "ice"
              );
            }
          }
        }
      }

      if (effects.permanent && effects.permanentAttackBonus) {
        const maximum = Math.min(
          MAX_REQUIEM_STACKS,
          effects.maxPermanentStacks ?? MAX_REQUIEM_STACKS
        );
        if (this.state.requiemAttackStacks < maximum) {
          this.state.requiemAttackStacks = Math.min(
            maximum,
            this.state.requiemAttackStacks + 1
          );
          this.spawnFloatingText(
            this.config.width / 2,
            this.config.height * 0.3,
            `HUNTER ATK +${this.state.requiemAttackStacks * 5}%`,
            "#E9B5FF"
          );
        }
      }

      if (effects.cooldownRefund) {
        const target = [...this.state.enemies]
          .sort((a, b) => a.hp - b.hp)[0];
        if (target && !target.alive) {
          hunter.saintMarkTimer *= 1 - clamp(effects.cooldownRefund, 0, 1);
        }
      }
    }

    if (effect.effects.accumulateDamage) {
      for (const [enemyId, amount] of this.state.damageAccumulator) {
        const enemy = this.getEnemy(enemyId);
        if (enemy && enemy.alive) {
          const caster = hunter;
          if (caster) {
            this.combat.applyDamage(
              enemy,
              this.combat.capExecutionDamage(amount, caster),
              "true",
              { ignoreArmor: true }
            );
          }
        }
      }
      this.state.damageAccumulator.clear();
    }

    this.state.activeSaintMarkEffect = null;
  }

  /* ==========================================================
   * 31. SCREEN SHAKE
   * ========================================================== */

  triggerScreenShake(
    intensity: number,
    duration: number
  ): void {

    if (!this.config.enableScreenShake) return;

    this.state.screenShake = Math.max(
      this.state.screenShake,
      intensity
    );

    this.state.screenShakeTime = Math.max(
      this.state.screenShakeTime,
      duration
    );
  }


  private updateScreenShake(
    delta: number
  ): void {

    if (this.state.screenShakeTime <= 0) {

      this.state.screenShake = 0;

      return;
    }

    this.state.screenShakeTime -= delta;

    this.state.screenShake = lerp(
      this.state.screenShake,
      0,
      delta * 10
    );
  }


  /* ==========================================================
   * 32. ROGUELIKE MANAGEMENT
   * ========================================================== */

  addRoguelike(
    id: RoguelikeId
  ): void {

    this.state.ownedRoguelikes.push(id);

    if (id === "sanctuary_repair") {

      this.state.defenseHp = Math.min(
        this.state.defenseHp + 5,
        30
      );

      this.state.maxDefenseHp = Math.min(
        30,
        Math.max(
          this.state.maxDefenseHp,
          this.state.defenseHp
        )
      );

      this.state.bounty += 250;
    }

    if (id === "greedy_bounty") {

      this.spawnFloatingText(
        this.config.width / 2,
        100,
        "GREEDY BOUNTY",
        COLORS.gold
      );
    }
  }


  getRoguelikeEffectMultiplier(
    type: RoguelikeEffectType
  ): number {

    return (
      1 +
      getRoguelikeBonus(
        type,
        this.state.ownedRoguelikes
      )
    ) *
    getRoguelikeMultiplier(
      type,
      this.state.ownedRoguelikes
    );
  }


  /* ==========================================================
   * 33. DAMAGE TRACKING
   * ========================================================== */

  recordDamage(
    targetId: EntityId,
    damage: number
  ): void {

    const previous =
      this.state.damageAccumulator.get(targetId) ?? 0;

    this.state.damageAccumulator.set(
      targetId,
      previous + damage
    );
  }


  getAccumulatedDamage(
    targetId: EntityId
  ): number {

    return (
      this.state.damageAccumulator.get(targetId) ?? 0
    );
  }


  /* ==========================================================
   * 34. RENDER MAIN
   * ========================================================== */

  render(): void {

    const ctx = this.ctx;

    const width = this.config.width;

    const height = this.config.height;

    ctx.save();


    /* Screen shake */

    if (
      this.state.screenShake > 0 &&
      this.state.screenShakeTime > 0
    ) {

      const intensity =
        this.state.screenShake;

      ctx.translate(
        randomRange(-intensity, intensity),
        randomRange(-intensity, intensity)
      );
    }


    /* Background */

    this.city.render(
      ctx,
      width,
      height,
      this.state.elapsed
    );


    /* Path */

    this.renderPath(ctx);


    /* Effects behind characters */

    this.renderSaintMarkBackdrop(ctx);


    /* Hunters */

    this.renderHunters(ctx);


    /* Enemies */

    this.renderEnemies(ctx);


    /* Projectiles */

    this.renderProjectiles(ctx);


    /* Particles */

    this.renderParticles(ctx);


    /* Saint Mark foreground */

    this.renderSaintMarkForeground(ctx);


    /* Damage numbers */

    this.renderFloatingTexts(ctx);


    ctx.restore();
  }


  private renderPath(
    ctx: CanvasRenderingContext2D
  ): void {

    ctx.save();

    ctx.strokeStyle = "rgba(110,120,170,0.12)";

    ctx.lineWidth = 55;

    ctx.lineCap = "round";

    ctx.lineJoin = "round";

    ctx.beginPath();

    this.path.points.forEach(
      (point, index) => {

        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      }
    );

    ctx.stroke();


    ctx.strokeStyle = "rgba(170,190,255,0.12)";

    ctx.lineWidth = 1;

    ctx.stroke();

    ctx.restore();
  }


  private renderSaintMarkBackdrop(
    ctx: CanvasRenderingContext2D
  ): void {

    const effect =
      this.state.activeSaintMarkEffect;

    if (!effect) return;

    ctx.save();

    ctx.globalCompositeOperation = "lighter";

    ctx.globalAlpha = 0.18;

    ctx.fillStyle = effect.color;

    ctx.beginPath();

    ctx.arc(
      effect.x,
      effect.y,
      effect.radius,
      0,
      TAU
    );

    ctx.fill();

    ctx.restore();
  }


  private renderSaintMarkForeground(
    ctx: CanvasRenderingContext2D
  ): void {

    const effect =
      this.state.activeSaintMarkEffect;

    if (!effect) return;

    const progress =
      effect.remaining /
      effect.totalDuration;

    const alpha = clamp(
      Math.sin(progress * Math.PI),
      0,
      1
    );

    ctx.save();

    ctx.globalCompositeOperation = "lighter";

    ctx.globalAlpha = alpha;

    ctx.translate(
      this.config.width / 2,
      this.config.height / 2
    );

    const size = 100;

    ctx.strokeStyle = effect.color;

    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.arc(
      0,
      0,
      size,
      0,
      TAU
    );

    ctx.stroke();


    ctx.rotate(
      this.state.elapsed * 1.5
    );

    this.drawGothicEmblem(
      ctx,
      size * 0.7
    );

    ctx.restore();
  }


  private drawGothicEmblem(
    ctx: CanvasRenderingContext2D,
    size: number
  ): void {

    ctx.strokeStyle = "#FFFFFF";

    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(0, -size);

    ctx.lineTo(size * 0.3, 0);

    ctx.lineTo(0, size);

    ctx.lineTo(-size * 0.3, 0);

    ctx.closePath();

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(-size, 0);

    ctx.lineTo(size, 0);

    ctx.moveTo(0, -size);

    ctx.lineTo(0, size);

    ctx.stroke();
  }


  /* ==========================================================
   * 35. INPUT
   * ========================================================== */

  private handlePointerMove = (
    event: PointerEvent
  ): void => {

    const rect =
      this.canvas.getBoundingClientRect();

    this.pointer.x =
      (event.clientX - rect.left) *
      this.config.width /
      rect.width;

    this.pointer.y =
      (event.clientY - rect.top) *
      this.config.height /
      rect.height;
  };


  private handlePointerDown = (
    event: PointerEvent
  ): void => {

    if (this.state.paused) return;

    this.handlePointerMove(event);

    const hit = this.state.hunters.find(
      hunter => {

        return (
          hunter.level === 5 &&
          distance(
            this.pointer,
            { x: hunter.x, y: hunter.y }
          ) < 36
        );
      }
    );

    if (hit) {

      this.spawnFloatingText(
        hit.x,
        hit.y - 45,
        "SAINT MARK",
        hit.themeColor
      );
    }
  };


  /* ==========================================================
   * 36. PUBLIC GAME ACCESSORS
   * ========================================================== */

  setWave(wave: number): void {

    if (!Number.isInteger(wave) || wave < 1) {
      throw new Error("Wave must be a positive integer.");
    }

    this.state.wave = wave;
  }


  setPath(points: Vector2[]): void {

    if (points.length < 2) {
      throw new Error(
        "Path requires at least two points."
      );
    }

    this.path = {
      points: points.map(point => ({
        x: point.x,
        y: point.y,
      })),
    };
  }


  getDefenseHp(): number {
    return this.state.defenseHp;
  }


  getBounty(): number {
    return this.state.bounty;
  }


  getWave(): number {
    return this.state.wave;
  }


  getHunters(): HunterEntity[] {
    return this.state.hunters;
  }


  getEnemies(): EnemyEntity[] {
    return this.state.enemies;
  }


  getCanvasSize(): Vector2 {
    return {
      x: this.config.width,
      y: this.config.height,
    };
  }


  resize(
    width: number,
    height: number
  ): void {

    if (width <= 0 || height <= 0) return;

    this.config.width = width;

    this.config.height = height;

    this.canvas.width = width;

    this.canvas.height = height;

    this.ctx.imageSmoothingEnabled = false;
  }
}


/* ============================================================
 * 37. FACTORY
 * ============================================================ */

export function createGameEngine(
  canvas: HTMLCanvasElement,
  config: Partial<EngineConfig> = {},
  callbacks: EngineCallbacks = {}
): GameEngine {

  return new GameEngine(
    canvas,
    config,
    callbacks
  );
}
