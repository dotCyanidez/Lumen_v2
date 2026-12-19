import { Container, Graphics, Sprite, Text } from 'pixi.js';
import { clamp, seededRange as randRange } from '../core/MathUtils.js';

export const SHRINE_TYPES = [
  {
    id: 'solar',
    name: 'SOLAR SANCTUM',
    shortLabel: 'HEAL & FRENZY',
    colorHex: 0xffe599,
    cssColor: '#ffe599',
  },
  {
    id: 'magnet',
    name: 'ASTRAL OBELISK',
    shortLabel: 'VACUUM & +30 LUM',
    colorHex: 0x5df7eb,
    cssColor: '#5df7eb',
  },
  {
    id: 'reliquary',
    name: 'TAROT RELIQUARY',
    shortLabel: 'BONUS CARD',
    colorHex: 0xd79cff,
    cssColor: '#d79cff',
  },
];

const CAPTURE_RADIUS = 128;
const CAPTURE_DURATION = 2.6;

/**
 * Interactive map objective: spawns a luminous Celestial Shrine in the arena
 * with a capture ring, off-screen directional pointer, and minimap beacon.
 */
export class CelestialShrineManager {
  constructor(textures) {
    this.textures = textures;
    this.container = new Container();
    this.worldGfx = new Graphics();
    this.glowSprite = new Sprite(textures.glowSoft);
    this.glowSprite.anchor.set(0.5);
    this.glowSprite.blendMode = 'add';
    this.glowSprite.visible = false;
    this.labelText = new Text({
      text: '',
      style: {
        fontFamily: 'Outfit, sans-serif',
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 2.2,
        fill: '#ffffff',
        align: 'center',
        dropShadow: { color: 0x030714, alpha: 0.9, blur: 6, distance: 0 },
      },
    });
    this.labelText.anchor.set(0.5);
    this.labelText.visible = false;
    this.container.addChild(this.glowSprite, this.worldGfx, this.labelText);

    this.pointerContainer = new Container();
    this.pointerGfx = new Graphics();
    this.pointerContainer.addChild(this.pointerGfx);

    this.activeShrine = null;
    this.spawnTimer = 38;
    this.shrineCounter = 0;
    this.time = 0;
  }

  reset() {
    this.activeShrine = null;
    this.spawnTimer = 38;
    this.shrineCounter = 0;
    this.time = 0;
    this.glowSprite.visible = false;
    this.labelText.visible = false;
    this.worldGfx.clear();
    this.pointerGfx.clear();
  }

  spawnShrine(worldW, worldH, playerX, playerY) {
    const type = SHRINE_TYPES[this.shrineCounter % SHRINE_TYPES.length];
    this.shrineCounter++;

    const pad = 260;
    let sx = worldW * 0.5;
    let sy = worldH * 0.5;
    for (let attempt = 0; attempt < 18; attempt++) {
      const cx = randRange(pad, Math.max(pad + 10, worldW - pad));
      const cy = randRange(pad, Math.max(pad + 10, worldH - pad));
      const d = Math.hypot(cx - playerX, cy - playerY);
      if (d >= 520 && d <= 1450) {
        sx = cx;
        sy = cy;
        break;
      }
      sx = cx;
      sy = cy;
    }

    this.activeShrine = {
      id: this.shrineCounter,
      type,
      x: sx,
      y: sy,
      radius: CAPTURE_RADIUS,
      progress: 0,
      life: 52,
      maxLife: 52,
      inZone: false,
      colorHex: type.colorHex,
      cssColor: type.cssColor,
    };
    return this.activeShrine;
  }

  update(dt, { player, worldW, worldH, camX, camY, viewW, viewH, onSpawn, onClaim }) {
    this.time += dt;
    this.worldGfx.clear();
    this.pointerGfx.clear();

    if (!this.activeShrine) {
      this.glowSprite.visible = false;
      this.labelText.visible = false;
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const spawned = this.spawnShrine(worldW, worldH, player.x, player.y);
        onSpawn?.(spawned);
      }
      return;
    }

    const s = this.activeShrine;
    const dx = player.x - s.x;
    const dy = player.y - s.y;
    const dist = Math.hypot(dx, dy);
    s.inZone = dist <= s.radius + 14;

    if (s.inZone) {
      s.progress = Math.min(1, s.progress + dt / CAPTURE_DURATION);
    } else {
      s.progress = Math.max(0, s.progress - dt * 0.12);
      s.life -= dt;
    }

    if (s.progress >= 1) {
      const claimed = s;
      this.activeShrine = null;
      this.spawnTimer = 50;
      this.glowSprite.visible = false;
      this.labelText.visible = false;
      onClaim?.(claimed);
      return;
    }

    if (s.life <= 0) {
      this.activeShrine = null;
      this.spawnTimer = 42;
      this.glowSprite.visible = false;
      this.labelText.visible = false;
      return;
    }

    this._drawShrine(s);
    this._drawOffscreenPointer(s, camX, camY, viewW, viewH);
  }

  _drawShrine(s) {
    const g = this.worldGfx;
    const pulse = 0.85 + Math.sin(this.time * 3.2) * 0.15;
    const fadeAlpha = s.life < 6 ? clamp(s.life / 6, 0.25, 1) : 1;

    this.glowSprite.visible = true;
    this.glowSprite.x = s.x;
    this.glowSprite.y = s.y;
    this.glowSprite.tint = s.colorHex;
    this.glowSprite.alpha = (s.inZone ? 0.42 : 0.24) * pulse * fadeAlpha;
    this.glowSprite.scale.set((s.inZone ? 1.55 : 1.15) * (0.95 + s.progress * 0.35));

    // Outer capture zone fill + dashed celestial ring
    g.circle(s.x, s.y, s.radius).fill({
      color: s.colorHex,
      alpha: (s.inZone ? 0.12 : 0.045) * fadeAlpha,
    });
    g.circle(s.x, s.y, s.radius).stroke({
      width: s.inZone ? 2.4 : 1.5,
      color: s.colorHex,
      alpha: (s.inZone ? 0.65 : 0.32) * fadeAlpha,
    });

    // Rotating astrolabe tick marks around the perimeter
    const rot = this.time * (s.inZone ? 1.2 : 0.45);
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4;
      const rIn = s.radius - 7;
      const rOut = s.radius + 7;
      g.moveTo(s.x + Math.cos(a) * rIn, s.y + Math.sin(a) * rIn)
        .lineTo(s.x + Math.cos(a) * rOut, s.y + Math.sin(a) * rOut)
        .stroke({ width: 1.6, color: s.colorHex, alpha: 0.48 * fadeAlpha });
    }

    // Capture progress arc
    if (s.progress > 0.005) {
      const startA = -Math.PI * 0.5;
      const endA = startA + Math.PI * 2 * s.progress;
      g.arc(s.x, s.y, s.radius + 5, startA, endA).stroke({
        width: 4.5,
        color: 0xffffff,
        alpha: 0.92 * fadeAlpha,
        cap: 'round',
      });
      g.arc(s.x, s.y, s.radius + 5, startA, endA).stroke({
        width: 9,
        color: s.colorHex,
        alpha: 0.35 * fadeAlpha,
        cap: 'round',
      });
    }

    // Center hovering celestial obelisk diamond
    const bobY = Math.sin(this.time * 2.8) * 5;
    const cy = s.y + bobY;
    const sz = 16 + s.progress * 6;
    g.moveTo(s.x, cy - sz * 1.45)
      .lineTo(s.x + sz * 0.85, cy)
      .lineTo(s.x, cy + sz * 1.45)
      .lineTo(s.x - sz * 0.85, cy)
      .closePath()
      .fill({ color: s.colorHex, alpha: 0.28 * fadeAlpha })
      .stroke({ width: 2.2, color: 0xffffff, alpha: 0.9 * fadeAlpha });

    g.circle(s.x, cy, 4.5 + s.progress * 3).fill({ color: 0xffffff, alpha: 0.95 * fadeAlpha });

    // Diegetic hovering Shrine title & charge progress
    const pct = Math.round(s.progress * 100);
    this.labelText.visible = true;
    this.labelText.x = s.x;
    this.labelText.y = s.y - s.radius - 20;
    this.labelText.alpha = (s.inZone ? 0.98 : 0.8) * fadeAlpha;
    this.labelText.style.fill = s.cssColor;
    const nextStr = s.inZone
      ? `✦ ${s.type.name} · ${pct}%`
      : `✦ ${s.type.name} · ${s.type.shortLabel}`;
    if (this.labelText.text !== nextStr) {
      this.labelText.text = nextStr;
    }
  }

  _drawOffscreenPointer(s, camX, camY, viewW, viewH) {
    const sx = s.x - camX + viewW * 0.5;
    const sy = s.y - camY + viewH * 0.5;
    const margin = 46;
    if (sx >= margin && sx <= viewW - margin && sy >= margin && sy <= viewH - margin) {
      return;
    }

    const angle = Math.atan2(sy - viewH * 0.5, sx - viewW * 0.5);
    const halfW = viewW * 0.5 - 52;
    const halfH = viewH * 0.5 - 64;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const scale = Math.min(
      Math.abs(cos) > 0.001 ? halfW / Math.abs(cos) : 9999,
      Math.abs(sin) > 0.001 ? halfH / Math.abs(sin) : 9999
    );
    const px = viewW * 0.5 + cos * scale;
    const py = viewH * 0.5 + sin * scale;

    const g = this.pointerGfx;
    const pulse = 0.72 + Math.sin(this.time * 5.2) * 0.28;
    const tipX = px + cos * 14;
    const tipY = py + sin * 14;
    const leftX = px + Math.cos(angle + 2.45) * 12;
    const leftY = py + Math.sin(angle + 2.45) * 12;
    const rightX = px + Math.cos(angle - 2.45) * 12;
    const rightY = py + Math.sin(angle - 2.45) * 12;

    g.circle(px, py, 14).fill({ color: s.colorHex, alpha: 0.16 * pulse });
    g.moveTo(tipX, tipY)
      .lineTo(leftX, leftY)
      .lineTo(rightX, rightY)
      .closePath()
      .fill({ color: s.colorHex, alpha: 0.92 * pulse })
      .stroke({ width: 1.5, color: 0xffffff, alpha: 0.85 * pulse });
  }

  /** Draws a luminous golden orbiting aura around Lumen during Solar Frenzy. */
  drawFrenzyAura(px, py, frenzyTimer = 0) {
    if (!(frenzyTimer > 0.05)) return;
    const g = this.worldGfx;
    const fade = clamp(frenzyTimer / 0.8, 0, 1);
    const pulse = 0.88 + Math.sin(this.time * 9.5) * 0.12;
    const r = 34 * pulse;
    g.circle(px, py, r).stroke({ width: 2.4, color: 0xffe599, alpha: 0.72 * fade });
    g.circle(px, py, r + 6).stroke({ width: 1.2, color: 0xffb347, alpha: 0.36 * fade });
    for (let i = 0; i < 4; i++) {
      const a = this.time * 3.8 + (i * Math.PI) / 2;
      g.circle(px + Math.cos(a) * r, py + Math.sin(a) * r, 3.2).fill({
        color: 0xffffff,
        alpha: 0.9 * fade,
      });
    }
  }

  /** Draws subtle edge chevrons for off-screen Eclipse Core / Elites. */
  drawBossPointers(enemies, camX, camY, viewW, viewH) {
    if (!enemies || enemies.length === 0) return;
    const g = this.pointerGfx;
    const margin = 44;
    const halfW = viewW * 0.5 - 48;
    const halfH = viewH * 0.5 - 60;
    const pulse = 0.72 + Math.sin(this.time * 6.4) * 0.28;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.dead || (e.kind !== 'core' && !e.isElite)) continue;
      const sx = e.x - camX + viewW * 0.5;
      const sy = e.y - camY + viewH * 0.5;
      if (sx >= margin && sx <= viewW - margin && sy >= margin && sy <= viewH - margin) {
        continue;
      }

      const angle = Math.atan2(sy - viewH * 0.5, sx - viewW * 0.5);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const scale = Math.min(
        Math.abs(cos) > 0.001 ? halfW / Math.abs(cos) : 9999,
        Math.abs(sin) > 0.001 ? halfH / Math.abs(sin) : 9999
      );
      const px = viewW * 0.5 + cos * scale;
      const py = viewH * 0.5 + sin * scale;
      const col = e.kind === 'core' ? 0xffbe55 : e.kind === 'harbinger' ? 0xe07aff : 0xff5a82;

      const tipX = px + cos * 12;
      const tipY = py + sin * 12;
      const leftX = px + Math.cos(angle + 2.4) * 10;
      const leftY = py + Math.sin(angle + 2.4) * 10;
      const rightX = px + Math.cos(angle - 2.4) * 10;
      const rightY = py + Math.sin(angle - 2.4) * 10;

      g.circle(px, py, 11).fill({ color: col, alpha: 0.16 * pulse });
      g.moveTo(tipX, tipY)
        .lineTo(leftX, leftY)
        .lineTo(rightX, rightY)
        .closePath()
        .fill({ color: col, alpha: 0.9 * pulse })
        .stroke({ width: 1.3, color: 0xffffff, alpha: 0.8 * pulse });
    }
  }
}
