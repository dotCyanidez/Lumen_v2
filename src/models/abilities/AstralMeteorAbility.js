import { COLORS } from '../../core/Constants.js';
import { BaseAbility } from './BaseAbility.js';

/**
 * Astral Meteor (`astral_meteor`):
 * Calls down delayed celestial meteors onto nearby shadow clusters with contracting
 * golden-crimson impact reticles, heavy AoE blast damage, and optional Starfire Craters.
 */
export class AstralMeteorAbility extends BaseAbility {
  constructor() {
    super('astral_meteor', { baseDamage: 24, initialDelay: 1.35 });
    this.pendingMeteors = [];
    this.castCount = 0;
  }

  reset(initialDelay = 1.35) {
    super.reset(initialDelay);
    this.pendingMeteors.length = 0;
    this.castCount = 0;
  }

  _queueMeteor(x, y, radius, dmg, { rank, fx, delay = 0.55, isMini = false }) {
    this.pendingMeteors.push({
      x,
      y,
      radius,
      dmg,
      age: 0,
      delay,
      rank,
      fx,
      isMini,
      color: isMini ? 0xff9f5a : 0xff6b52,
    });
  }

  _updatePending(dt, ctx) {
    const { enemies, particles, audio, synergies } = ctx;
    for (let i = this.pendingMeteors.length - 1; i >= 0; i--) {
      const m = this.pendingMeteors[i];
      m.age += dt;

      // Gravity Pull talent gently draws shadows toward the reticle before impact
      if (m.fx?.pullStrength > 0 && enemies?.enemies) {
        const pullR = m.radius * 1.45;
        const pullRSq = pullR * pullR;
        for (let k = 0; k < enemies.enemies.length; k++) {
          const e = enemies.enemies[k];
          if (!e || e._removed || e.invulnerable) continue;
          const dx = m.x - e.x;
          const dy = m.y - e.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > 16 && dSq < pullRSq) {
            const d = Math.sqrt(dSq);
            const f = m.fx.pullStrength * dt;
            e.x += (dx / d) * f;
            e.y += (dy / d) * f;
          }
        }
      }

      if (m.age < m.delay) continue;
      this.pendingMeteors.splice(i, 1);

      const cb = ctx.withSource(this.id);
      const hits = enemies.damageRadius(m.x, m.y, m.radius, m.dmg, m.isMini ? 140 : 240, 0.35, cb);

      // Vulnerability & Boss/Elite bonus from Supernova capstone
      if (m.fx?.vulnBonus > 0 && enemies?.enemies) {
        const rSq = m.radius * m.radius;
        for (let k = 0; k < enemies.enemies.length; k++) {
          const e = enemies.enemies[k];
          if (!e || e._removed || e.invulnerable) continue;
          const dx = e.x - m.x;
          const dy = e.y - m.y;
          if (dx * dx + dy * dy <= rSq) {
            e.markTimer = Math.max(e.markTimer || 0, 3.5);
            e.markBonus = Math.max(e.markBonus || 0, m.fx.vulnBonus);
            if ((e.isElite || e.kind === 'core') && m.fx.bossBonus > 0) {
              enemies.damageEnemyByRef(e, +(m.dmg * m.fx.bossBonus).toFixed(2), 0, 0, cb);
            }
          }
        }
      }

      // Impact VFX & Audio
      particles?.emitShockRing(m.x, m.y, 0.18, m.radius / 52, m.color, 0.52, 0.56);
      particles?.emitPrismBurst(m.x, m.y);
      ctx.addPulse?.({ x: m.x, y: m.y, radius: m.radius, age: 0, life: 0.34, color: m.color });
      if (!m.isMini) {
        audio?.playCoreCrack?.(2);
      }

      // Starfire Crater LightPool (LV 5+ Awakening or Crater talent)
      const craterDps =
        (m.fx?.craterDps || 0) + (m.rank >= 5 ? +(m.dmg * 0.24).toFixed(2) : 0);
      if (craterDps > 0 && !m.isMini) {
        ctx.spawnLightPool?.({
          x: m.x,
          y: m.y,
          radius: m.radius * 0.82,
          duration: 3.4,
          dps: craterDps,
          slow: 0.25,
          tint: 0xff8a4d,
          sourceAbility: this.id,
        });
      }

      // Cataclysm Arc Synergy (`astral_meteor` + `voltaic_chain`): chain lightning from crater!
      if (synergies?.has('meteor_tempest') && hits > 0 && !m.isMini) {
        const hitSet = new Set();
        let ox = m.x;
        let oy = m.y;
        const arcPts = [{ x: ox, y: oy }];
        for (let b = 0; b < 3; b++) {
          const next = enemies.findNearestTarget(ox, oy, 260, hitSet);
          if (!next) break;
          hitSet.add(next.enemy);
          particles?.emitChainSlash?.(ox, oy, next.enemy.x, next.enemy.y);
          enemies.damageEnemyByRef(next.enemy, +(m.dmg * 0.45).toFixed(2), 0, 0, cb);
          ox = next.enemy.x;
          oy = next.enemy.y;
        }
      }
    }
  }

  update(dt, ctx) {
    this._updatePending(dt, ctx);

    const rank = ctx.getRank(this.id);
    if (rank <= 0) return;

    const st = ctx.getBuild(this.id);
    const fx = ctx.getTalentFx(this.id);
    const rateMul = st?.rateMul || 1;
    if (!this.tickCooldown(dt, ctx.hasteMul, rateMul)) return;

    const { player, enemies, globalDmgMul, reachMul } = ctx;
    const lock = enemies.findNearestTarget(player.x, player.y, 620 * reachMul);
    if (!lock) {
      this.timer = 0.16;
      return;
    }

    this.timer = 3.1;
    this.castCount++;

    const dmg = this.computeBaseDamage(st, fx, globalDmgMul, 2.2);
    const evoRadMul = rank >= 5 ? 1.2 : 1;
    const radius = Math.min(260, 112 * (st?.radiusMul || 1) * (fx?.radiusMul || 1) * evoRadMul);
    const extraCount = (st?.countAdd || 0) + (rank >= 10 ? 1 : 0);

    const targeted = new Set([lock.enemy]);
    this._queueMeteor(lock.enemy.x, lock.enemy.y, radius, dmg, { rank, fx, delay: 0.55 });

    for (let c = 0; c < extraCount; c++) {
      const next = enemies.findNearestTarget(player.x, player.y, 640 * reachMul, targeted);
      const tx = next ? next.enemy.x : lock.enemy.x + (Math.random() - 0.5) * 180;
      const ty = next ? next.enemy.y : lock.enemy.y + (Math.random() - 0.5) * 180;
      if (next) targeted.add(next.enemy);
      this._queueMeteor(tx, ty, radius * 0.92, +(dmg * 0.88).toFixed(2), {
        rank,
        fx,
        delay: 0.55 + (c + 1) * 0.14,
      });
    }

    // Cataclysmic Cluster capstone: every Nth cast drops 2 bonus mini-meteors around impact
    if (fx?.clusterEvery > 0 && this.castCount % fx.clusterEvery === 0) {
      for (let m = 0; m < 2; m++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 70 + Math.random() * 55;
        this._queueMeteor(
          lock.enemy.x + Math.cos(ang) * dist,
          lock.enemy.y + Math.sin(ang) * dist,
          radius * 0.65,
          +(dmg * 0.55).toFixed(2),
          { rank, fx, delay: 0.72 + m * 0.12, isMini: true }
        );
      }
    }
  }
}
