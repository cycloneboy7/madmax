import * as THREE from 'three';
import { getDesertSlope } from '../Scene/Desert.ts';

export type RaiderArchetype = 'interceptor' | 'buggy' | 'warrig';
export type AttackPhase = 'chase' | 'telegraph' | 'lunge' | 'recover';

export interface EnemyCarState {
  id: number;
  archetype: RaiderArchetype;
  x: number;
  relZ: number;
  vx: number;
  relVz: number;
  preferredOffsetX: number;
  targetChaseZ: number;
  yaw: number;
  bodyPitch: number;
  bodyRoll: number;
  steerAngle: number;
  wheelAngle: number;
  turboFlame: number;
  phase: number;
  attackPhase: AttackPhase;
  phaseTimer: number;
  lockX: number;
}

export interface EnemyStepContext {
  playerX: number;
  playerSpeed: number;
  playerBoostFactor: number;
  worldX: number;
  worldDistance: number;
  elapsedSeconds: number;
  isDriving: boolean;
}

export interface PursuitDirector {
  nextAttackerIndex: number;
  cooldown: number;
  prevWorldX: number;
}

export interface EnemyStepResult {
  enemies: EnemyCarState[];
  director: PursuitDirector;
  hitPlayerByX: number | null;
  telegraphActive: boolean;
}

function expDamp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

export function createInitialEnemyPack(): EnemyCarState[] {
  return [
    {
      id: 0,
      archetype: 'interceptor',
      x: -3.2,
      relZ: 14.0,
      vx: 0,
      relVz: 0,
      preferredOffsetX: -3.4,
      targetChaseZ: 4.3,
      yaw: 0,
      bodyPitch: 0,
      bodyRoll: 0,
      steerAngle: 0,
      wheelAngle: 0,
      turboFlame: 0.78,
      phase: 0.4,
      attackPhase: 'chase',
      phaseTimer: 0,
      lockX: 0,
    },
    {
      id: 1,
      archetype: 'buggy',
      x: 3.4,
      relZ: 15.2,
      vx: 0,
      relVz: 0,
      preferredOffsetX: 3.4,
      targetChaseZ: 4.8,
      yaw: 0,
      bodyPitch: 0,
      bodyRoll: 0,
      steerAngle: 0,
      wheelAngle: 0,
      turboFlame: 0.72,
      phase: 2.3,
      attackPhase: 'chase',
      phaseTimer: 0,
      lockX: 0,
    },
    {
      id: 2,
      archetype: 'warrig',
      x: 0.2,
      relZ: 17.5,
      vx: 0,
      relVz: 0,
      preferredOffsetX: 0.15,
      targetChaseZ: 6.2,
      yaw: 0,
      bodyPitch: 0,
      bodyRoll: 0,
      steerAngle: 0,
      wheelAngle: 0,
      turboFlame: 0.88,
      phase: 4.5,
      attackPhase: 'chase',
      phaseTimer: 0,
      lockX: 0,
    },
  ];
}

export function createInitialDirector(): PursuitDirector {
  return { nextAttackerIndex: 0, cooldown: 3.2, prevWorldX: 0 };
}

export function stepEnemyPack(
  enemies: EnemyCarState[],
  director: PursuitDirector,
  ctx: EnemyStepContext,
  rawDt: number
): EnemyStepResult {
  const dt = THREE.MathUtils.clamp(rawDt, 0.001, 0.1);
  const next: EnemyCarState[] = [];
  const deltaWorldX = ctx.worldX - director.prevWorldX;
  const nextDirector: PursuitDirector = { ...director, prevWorldX: ctx.worldX };
  let hitPlayerByX: number | null = null;

  const someoneAttacking = enemies.some((e) => e.attackPhase !== 'chase');
  let triggerIndex = -1;

  if (ctx.isDriving && !someoneAttacking) {
    nextDirector.cooldown -= dt;
    if (nextDirector.cooldown <= 0) {
      triggerIndex = nextDirector.nextAttackerIndex % enemies.length;
      nextDirector.nextAttackerIndex = (nextDirector.nextAttackerIndex + 1) % enemies.length;
      const speedUp = Math.min(1.8, ctx.worldDistance / 1200);
      nextDirector.cooldown = Math.max(1.8, 3.6 - speedUp);
    }
  }

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];

    let attackPhase: AttackPhase = !ctx.isDriving ? 'chase' : e.attackPhase;
    let phaseTimer = !ctx.isDriving ? 0 : e.phaseTimer + dt;
    let lockX = e.lockX;

    if (i === triggerIndex) {
      attackPhase = 'telegraph';
      phaseTimer = 0;
      lockX = ctx.playerX + ctx.worldX;
    }

    const surgeZ = Math.sin(ctx.elapsedSeconds * 0.75 + e.phase) * 0.65;
    const weaveX = Math.sin(ctx.elapsedSeconds * 1.1 + e.phase * 1.7) * 0.55;
    const menuRetreat = ctx.isDriving ? 0 : 9.0;
    const boostLag = ctx.playerBoostFactor * 3.5;

    let desiredZ = Math.max(3.6, e.targetChaseZ + surgeZ + boostLag + menuRetreat);
    let desiredX = THREE.MathUtils.clamp(ctx.playerX + e.preferredOffsetX + weaveX, -7.5, 7.5);
    let maxCatchupVel = 7.5;
    let worldLocked = false;

    if (attackPhase === 'telegraph') {
      // Track player's world lane for the first 0.55s, then lock it for the final 0.50s
      if (phaseTimer < 0.55) {
        lockX = expDamp(lockX, ctx.playerX + ctx.worldX, 6.5, dt);
      } else {
        worldLocked = true;
      }
      desiredX = lockX - ctx.worldX;
      desiredZ = 5.4;
      maxCatchupVel = 9.0;

      if (phaseTimer >= 1.05) {
        attackPhase = 'lunge';
        phaseTimer = 0;
      }
    } else if (attackPhase === 'lunge') {
      worldLocked = true;
      desiredX = lockX - ctx.worldX;
      // Boosting (W) helps outrun the lunge; steering (A/D) dodges out of the locked world lane
      desiredZ = ctx.playerBoostFactor > 0.6 ? 5.8 : -5.2;
      const baseLungeVel = e.archetype === 'warrig' ? 16.5 : 19.5;
      maxCatchupVel = Math.max(2.0, baseLungeVel - ctx.playerBoostFactor * 14.5);

      if (Math.abs(e.relZ) < 2.0 && Math.abs(e.x - ctx.playerX) < 1.35) {
        hitPlayerByX = e.x;
        attackPhase = 'recover';
        phaseTimer = 0;
      } else if (e.relZ <= -4.0 || phaseTimer >= 1.25) {
        attackPhase = 'recover';
        phaseTimer = 0;
      }
    } else if (attackPhase === 'recover') {
      desiredX = THREE.MathUtils.clamp(
        ctx.playerX + (e.preferredOffsetX === 0.15 ? 2.8 : e.preferredOffsetX),
        -7.5,
        7.5
      );
      desiredZ = e.targetChaseZ + 2.5;
      if (phaseTimer >= 1.4 && e.relZ >= e.targetChaseZ - 0.5) {
        attackPhase = 'chase';
        phaseTimer = 0;
      }
    }

    const zError = desiredZ - e.relZ;
    const desiredRelVz = THREE.MathUtils.clamp(zError * 2.2, -maxCatchupVel, 9.0);
    const relVz = expDamp(e.relVz, desiredRelVz, attackPhase === 'lunge' ? 6.5 : 2.9, dt);

    const baseX = worldLocked ? e.x - deltaWorldX : e.x;
    const xError = desiredX - baseX;
    const vx = expDamp(e.vx, THREE.MathUtils.clamp(xError * 3.0, -7.5, 7.5), 4.5, dt);

    let x = baseX + vx * dt;
    let relZ = e.relZ + relVz * dt;

    if (attackPhase !== 'lunge') {
      for (let j = 0; j < next.length; j++) {
        const other = next[j];
        const dxE = x - other.x;
        const dzE = relZ - other.relZ;
        const eNormX = dxE / 2.75;
        const eNormZ = dzE / 4.8;
        const dSq = eNormX * eNormX + eNormZ * eNormZ;
        if (dSq < 1.0) {
          const d = Math.max(0.001, Math.sqrt(dSq));
          const push = (1.0 - d) * 0.7;
          x += (eNormX / d) * push * 2.75;
          relZ += (eNormZ / d) * push * 4.8;
        }
      }
    }

    const wideBounds = worldLocked || attackPhase === 'recover';
    x = THREE.MathUtils.clamp(x, wideBounds ? -18.0 : -8.5, wideBounds ? 18.0 : 8.5);
    relZ = THREE.MathUtils.clamp(relZ, -5.0, 22.0);

    const enemyForwardSpeed = Math.max(0, ctx.playerSpeed - relVz);
    const wheelRadius = e.archetype === 'warrig' ? 0.5 : 0.44;
    const wheelAngle = e.wheelAngle + (enemyForwardSpeed * dt) / wheelRadius;

    const targetYaw = THREE.MathUtils.clamp(-vx * 0.058, -0.34, 0.34);
    const yaw = expDamp(e.yaw, targetYaw, 6.2, dt);
    const steerAngle = expDamp(
      e.steerAngle,
      THREE.MathUtils.clamp(-vx * 0.09, -0.38, 0.38),
      7.0,
      dt
    );

    const slope = getDesertSlope(x + ctx.worldX, relZ - ctx.worldDistance);
    const targetRoll = THREE.MathUtils.clamp(slope.roll * 0.78 - vx * 0.018, -0.3, 0.3);
    const targetPitch = THREE.MathUtils.clamp(
      slope.pitch * 0.75 + Math.max(0, -relVz) * 0.012,
      -0.24,
      0.24
    );
    const bodyRoll = expDamp(e.bodyRoll, targetRoll, 6.5, dt);
    const bodyPitch = expDamp(e.bodyPitch, targetPitch, 6.5, dt);

    const isSurging = attackPhase === 'telegraph' || attackPhase === 'lunge';
    const catchupEffort = isSurging ? 1.0 : THREE.MathUtils.clamp((-relVz + 1.0) / 5.5, 0.2, 1.0);
    const turboFlame = expDamp(
      e.turboFlame,
      catchupEffort * (0.75 + 0.25 * Math.sin(ctx.elapsedSeconds * 22 + e.phase)),
      8.0,
      dt
    );

    next.push({
      ...e,
      x,
      relZ,
      vx,
      relVz,
      yaw,
      bodyPitch,
      bodyRoll,
      steerAngle,
      wheelAngle,
      turboFlame,
      attackPhase,
      phaseTimer,
      lockX,
    });
  }

  const telegraphActive = next.some((e) => e.attackPhase === 'telegraph');
  return { enemies: next, director: nextDirector, hitPlayerByX, telegraphActive };
}
