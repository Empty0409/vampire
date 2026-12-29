import { HUNTERS, type HunterId } from "../config/hunters";
import { ENEMIES, type EnemyId } from "../config/gameData";

export interface AnimationFrame {
  frame: 0 | 1;
}

export interface SpriteDrawOptions {
  x: number;
  y: number;
  scale: number;
  frame: AnimationFrame;
  flipX: boolean;
}

type SpriteCanvas = OffscreenCanvas | HTMLCanvasElement;

interface SpriteSheet {
  frames: [CanvasImageSource, CanvasImageSource];
}

const SIZE = 32;
const TRANSPARENT = "rgba(0,0,0,0)";
const HUNTER_IDS = Object.keys(HUNTERS) as HunterId[];
const ENEMY_IDS = Object.keys(ENEMIES) as EnemyId[];

const PALETTES: Record<string, { coat: string; dark: string; trim: string; hair: string; weapon: string }> = {
  frost_watchman: { coat: "#243C58", dark: "#101C31", trim: "#75DFFF", hair: "#D7F4FF", weapon: "#B7F7FF" },
  thunder_brawler: { coat: "#59402C", dark: "#241D25", trim: "#FFD05C", hair: "#F4D69A", weapon: "#FFF0A8" },
  sonic_street: { coat: "#3B285C", dark: "#19162F", trim: "#E68BFF", hair: "#D9B8FF", weapon: "#FFB8F5" },
  steel_trapper: { coat: "#3C4652", dark: "#171D27", trim: "#A8C2D4", hair: "#B9C8D5", weapon: "#D8E7EF" },
  solar_purifier: { coat: "#76512D", dark: "#32241F", trim: "#FFC95C", hair: "#FFE5A3", weapon: "#FFF2B5" },
  holy_exorcist: { coat: "#D6D4C7", dark: "#34364C", trim: "#F6E9A7", hair: "#F4F0DF", weapon: "#FFF5C8" },
  blood_alchemist: { coat: "#652B43", dark: "#291A2B", trim: "#F05E83", hair: "#E5B5C5", weapon: "#FF8CA4" },
  mirror_illusionist: { coat: "#34445E", dark: "#1C2237", trim: "#9BD7F3", hair: "#D8ECFF", weapon: "#B7F0FF" },
  mechanical_watcher: { coat: "#4B5660", dark: "#202A35", trim: "#8ED6C6", hair: "#B8C9C7", weapon: "#A9F4E2" },
  scarlet_doctor: { coat: "#6A3340", dark: "#2B202B", trim: "#FF8795", hair: "#E7D3D2", weapon: "#FFB2B8" },
  silver_executioner: { coat: "#4B4B5C", dark: "#20202E", trim: "#D4D9F0", hair: "#DDE3F0", weapon: "#F3F5FF" },
  sky_judge: { coat: "#36536B", dark: "#172A40", trim: "#8CE1FF", hair: "#D2F5FF", weapon: "#BDEEFF" },
  eternal_night_devourer: { coat: "#30233F", dark: "#130F22", trim: "#B57BDF", hair: "#D5B6EE", weapon: "#D7A4FF" },
  clocktower_observer: { coat: "#65503A", dark: "#2B2630", trim: "#E5C27C", hair: "#E6D5B0", weapon: "#FFE1A1" },
  twilight_requiem: { coat: "#49364F", dark: "#201827", trim: "#D58CBE", hair: "#E7C4DC", weapon: "#F0B5E1" },
  abyssal_bone_whale: { coat: "#31505C", dark: "#172A36", trim: "#8BD9D5", hair: "#D2F5ED", weapon: "#B5F6F1" },
};

function createSurface(): SpriteCanvas {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(SIZE, SIZE);
  }
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  return canvas;
}

function contextOf(surface: SpriteCanvas): CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D {
  const context = surface.getContext("2d");
  if (!context) throw new Error("Unable to create pixel sprite canvas context.");
  return context as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
}

function rect(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawHunter(id: HunterId, frame: 0 | 1): SpriteCanvas {
  const surface = createSurface();
  const ctx = contextOf(surface);
  const palette = PALETTES[id];
  const step = frame === 0 ? 0 : 1;
  ctx.clearRect(0, 0, SIZE, SIZE);

  // Ground shadow and long hunter coat.
  rect(ctx, 8, 28, 17, 2, "#080B16");
  rect(ctx, 11, 15, 11, 10, palette.dark);
  rect(ctx, 9, 17, 15, 8, palette.coat);
  rect(ctx, 10, 21, 13, 5, palette.coat);
  rect(ctx, 12, 16, 2, 9, palette.trim);
  rect(ctx, 19, 16, 2, 9, palette.dark);
  rect(ctx, 13, 24, 4, 5 + step, palette.dark);
  rect(ctx, 19, 24, 4, 5 - step, palette.dark);
  rect(ctx, 12, 29 + step, 5, 2, "#111522");
  rect(ctx, 19, 29 - step, 5, 2, "#111522");

  // Head, hair and face.
  rect(ctx, 13, 7, 8, 8, "#E8B99B");
  rect(ctx, 12, 6, 10, 4, palette.hair);
  rect(ctx, 11, 8, 3, 6, palette.hair);
  rect(ctx, 20, 8, 3, 5, palette.dark);
  rect(ctx, 14, 11, 1, 1, "#263047");
  rect(ctx, 19, 11, 1, 1, "#263047");
  rect(ctx, 15, 14, 4, 1, "#B87972");
  rect(ctx, 10, 15, 13, 2, palette.trim);

  // Arms and distinctive weapon silhouette.
  rect(ctx, 8, 17, 3, 7, palette.coat);
  rect(ctx, 22, 16, 3, 7, palette.coat);
  rect(ctx, 8, 22, 3, 2, "#E8B99B");
  rect(ctx, 23, 21, 3, 2, "#E8B99B");
  const weaponX = id === "abyssal_bone_whale" ? 25 : 26;
  rect(ctx, weaponX, 10 + step, 2, 14, palette.weapon);
  rect(ctx, weaponX - 1, 9 + step, 4, 3, palette.trim);
  rect(ctx, weaponX - 2, 23, 5, 2, palette.dark);

  if (id === "abyssal_bone_whale") {
    // A curved bone-whale longbow silhouette.
    rect(ctx, 27, 4, 1, 4, "#F4F0D7");
    rect(ctx, 28, 7, 1, 14, "#D4F0E9");
    rect(ctx, 27, 20, 1, 5, "#F4F0D7");
    rect(ctx, 25, 12, 3, 1, palette.trim);
  } else if (id === "thunder_brawler") {
    rect(ctx, 25, 18, 5, 4, palette.trim);
    rect(ctx, 26, 16, 3, 2, palette.weapon);
  } else if (id === "mechanical_watcher") {
    rect(ctx, 25, 12, 4, 7, "#526D79");
    rect(ctx, 26, 13, 2, 2, palette.weapon);
  } else if (id === "silver_executioner") {
    rect(ctx, 25, 5, 2, 18, palette.weapon);
    rect(ctx, 23, 8, 6, 2, palette.trim);
  }

  // Neon insignia and tiny pixel highlights.
  rect(ctx, 15, 18, 3, 3, palette.trim);
  rect(ctx, 14, 26, 2, 1, palette.weapon);
  rect(ctx, 21, 26, 2, 1, palette.weapon);
  return surface;
}

function drawEnemy(id: EnemyId, frame: 0 | 1): SpriteCanvas {
  const surface = createSurface();
  const ctx = contextOf(surface);
  const bob = frame === 0 ? 0 : 1;
  ctx.clearRect(0, 0, SIZE, SIZE);
  const isBoss = id === "scarlet_prince" || id === "first_ancestor";
  const body = id === "blood_bat" ? "#633A79" : id === "scarlet_knight" ? "#8D3348" : id === "blood_priest" ? "#5A315D" : isBoss ? "#711D3B" : "#4B334D";
  const trim = id === "blood_bat" ? "#D6A9FF" : id === "scarlet_knight" ? "#E9A0A8" : id === "blood_priest" ? "#E7A6D1" : isBoss ? "#FF647F" : "#B98AAE";
  const scale = isBoss ? 1 : 0;
  rect(ctx, 8, 28, 17, 2, "#080914");

  if (id === "blood_bat") {
    rect(ctx, 13, 13 + bob, 7, 8, body);
    rect(ctx, 4, 10 + bob, 9, 5, body);
    rect(ctx, 2, 7 + bob, 7, 3, trim);
    rect(ctx, 20, 10 + bob, 9, 5, body);
    rect(ctx, 24, 7 + bob, 6, 3, trim);
    rect(ctx, 14, 11 + bob, 5, 5, "#D9B4D5");
    rect(ctx, 15, 13 + bob, 1, 1, "#21182A");
    rect(ctx, 18, 13 + bob, 1, 1, "#21182A");
    rect(ctx, 15, 21, 2, 4, body);
    return surface;
  }

  // Humanoid vampires: armor, robe, or boss mantle.
  rect(ctx, 11 - scale, 15 + bob, 12 + scale * 2, 11, body);
  rect(ctx, 9 - scale, 17 + bob, 4, 7, body);
  rect(ctx, 22, 17 + bob, 4, 7, body);
  rect(ctx, 13 - scale, 7, 8 + scale * 2, 9, "#D4A0A5");
  rect(ctx, 11 - scale, 6, 12 + scale * 2, 4, isBoss ? "#26162B" : "#302035");
  rect(ctx, 13, 11, 2, 2, "#FF536D");
  rect(ctx, 19, 11, 2, 2, "#FF536D");
  rect(ctx, 14, 15, 4, 2, trim);
  rect(ctx, 13, 19 + bob, 3, 7, trim);
  rect(ctx, 18, 19 + bob, 3, 7, "#2B1C31");
  rect(ctx, 12, 26, 5, 3, "#171522");
  rect(ctx, 19, 26, 5, 3, "#171522");

  if (id === "scarlet_knight" || isBoss) {
    rect(ctx, 8 - scale, 14, 16 + scale * 2, 3, trim);
    rect(ctx, 10 - scale, 17, 3, 7, "#B9A4A5");
    rect(ctx, 21, 17, 3, 7, "#B9A4A5");
    rect(ctx, 15, 3, 2, 4, trim);
    rect(ctx, 12, 5, 3, 2, trim);
    rect(ctx, 18, 5, 3, 2, trim);
  } else if (id === "blood_priest") {
    rect(ctx, 10, 17, 12, 2, "#E7C5DB");
    rect(ctx, 15, 18, 2, 8, trim);
    rect(ctx, 25, 8, 2, 18, "#D8B9E9");
    rect(ctx, 23, 8, 6, 2, trim);
  } else {
    rect(ctx, 24, 15, 3, 11, trim);
  }
  return surface;
}

class PixelSpriteAtlas {
  private readonly sprites = new Map<string, SpriteSheet>();
  private initialized = false;

  initialize(): void {
    if (this.initialized) return;
    for (const id of HUNTER_IDS) {
      const frames: [CanvasImageSource, CanvasImageSource] = [drawHunter(id, 0), drawHunter(id, 1)];
      this.sprites.set(id, { frames });
      this.sprites.set(HUNTERS[id].spriteId, { frames });
    }
    for (const id of ENEMY_IDS) {
      const frames: [CanvasImageSource, CanvasImageSource] = [drawEnemy(id, 0), drawEnemy(id, 1)];
      this.sprites.set(id, { frames });
      this.sprites.set(ENEMIES[id].spriteId, { frames });
    }
    this.initialized = true;
  }

  getAnimationFrame(time: number): AnimationFrame {
    return { frame: (Math.floor(Math.max(0, time) * 7) % 2) as 0 | 1 };
  }

  draw(ctx: CanvasRenderingContext2D, id: string, options: SpriteDrawOptions): void {
    this.initialize();
    const sprite = this.sprites.get(id);
    if (!sprite) return;
    const image = sprite.frames[options.frame.frame];
    const scale = Math.max(0.25, options.scale);
    const width = SIZE * scale;
    const height = SIZE * scale;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (options.flipX) {
      ctx.translate(options.x, options.y);
      ctx.scale(-1, 1);
      ctx.drawImage(image, -width / 2, -height / 2, width, height);
    } else {
      ctx.drawImage(image, options.x - width / 2, options.y - height / 2, width, height);
    }
    ctx.restore();
  }
}

export const pixelSprites = new PixelSpriteAtlas();
