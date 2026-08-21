import Phaser from 'phaser';
import { Unit } from '../entities/Unit';
import { Tower } from '../entities/Tower';
import { Ritmista } from '../entities/Ritmista';
import { ComissaoDeFrente } from '../entities/ComissaoDeFrente';
import { MestreSalaPortaBandeira } from '../entities/MestreSalaPortaBandeira';
import { CarroAlegorico } from '../entities/CarroAlegorico';
import { PlayerId, LaneIndex, TowerType } from '../types/game';
import { CrownSystem } from './CrownSystem';
import { ParticleFXSystem } from './ParticleFXSystem';
import { audioSynthesizer } from '../audio/SoundSynthesizer';

export class CombatCollisionSystem {
  private scene: Phaser.Scene;
  private crownSystem: CrownSystem;
  private particleFX: ParticleFXSystem;

  constructor(
    scene: Phaser.Scene,
    crownSystem: CrownSystem,
    particleFX: ParticleFXSystem
  ) {
    this.scene = scene;
    this.crownSystem = crownSystem;
    this.particleFX = particleFX;
  }

  public update(units: Unit[], towers: Tower[], time: number, delta: number) {
    // 1. Update all towers attack & health
    towers.forEach((tower) => {
      const enemyUnits = units.filter((u) => u.active && !u.isDefeated && u.playerId !== tower.playerId);
      tower.updateTower(enemyUnits, time);
    });

    // 2. Process units combat by lane (Lane 0: Norte, Lane 1: Sul)
    for (let lane = 0; lane < 2; lane++) {
      const laneUnits = units.filter((u) => u.active && !u.isDefeated && u.laneIndex === lane);
      const p1Units = laneUnits.filter((u) => u.playerId === 1).sort((a, b) => b.x - a.x);
      const p2Units = laneUnits.filter((u) => u.playerId === 2).sort((a, b) => a.x - b.x);

      // Target towers for this lane
      const p2TargetTower = this.getTargetTowerForLane(2, lane as LaneIndex, towers);
      const p1TargetTower = this.getTargetTowerForLane(1, lane as LaneIndex, towers);

      // Process P1 Units
      p1Units.forEach((u1) => {
        // Special Mestre-Sala pulse
        if (u1 instanceof MestreSalaPortaBandeira) {
          if (time - u1.lastHypePulseTime > 2200) {
            u1.lastHypePulseTime = time;
            this.particleFX.emitStarBurst(u1.x, u1.y - 15, 8);
          }
        }

        // Check if unit targets buildings only (Carro Alegórico)
        if (u1.stats.targetsBuildingsOnly) {
          if (p2TargetTower && !p2TargetTower.isDestroyed) {
            const dist = Phaser.Math.Distance.Between(u1.x, u1.y, p2TargetTower.x, p2TargetTower.y);
            if (dist <= u1.stats.range + 20) {
              u1.setVelocityX(0);
              this.executeTowerAttack(u1, p2TargetTower, towers, time);
            }
          }
          return;
        }

        // Normal unit: check if enemy unit is ahead in range
        const enemyUnit = p2Units.find((u2) => u2.x > u1.x && u2.x - u1.x <= u1.stats.range);

        if (enemyUnit) {
          u1.setVelocityX(0);
          this.executeUnitAttack(u1, enemyUnit, time);
        } else if (p2TargetTower && !p2TargetTower.isDestroyed) {
          const dist = Phaser.Math.Distance.Between(u1.x, u1.y, p2TargetTower.x, p2TargetTower.y);
          if (dist <= u1.stats.range + 20 || u1.x >= p2TargetTower.x - 30) {
            u1.setVelocityX(0);
            this.executeTowerAttack(u1, p2TargetTower, towers, time);
          }
        }
      });

      // Process P2 Units
      p2Units.forEach((u2) => {
        // Special Mestre-Sala pulse
        if (u2 instanceof MestreSalaPortaBandeira) {
          if (time - u2.lastHypePulseTime > 2200) {
            u2.lastHypePulseTime = time;
            this.particleFX.emitStarBurst(u2.x, u2.y - 15, 8);
          }
        }

        // Check if unit targets buildings only (Carro Alegórico)
        if (u2.stats.targetsBuildingsOnly) {
          if (p1TargetTower && !p1TargetTower.isDestroyed) {
            const dist = Phaser.Math.Distance.Between(u2.x, u2.y, p1TargetTower.x, p1TargetTower.y);
            if (dist <= u2.stats.range + 20) {
              u2.setVelocityX(0);
              this.executeTowerAttack(u2, p1TargetTower, towers, time);
            }
          }
          return;
        }

        // Normal unit: check if enemy unit is ahead in range
        const enemyUnit = p1Units.find((u1) => u1.x < u2.x && u2.x - u1.x <= u2.stats.range);

        if (enemyUnit) {
          u2.setVelocityX(0);
          this.executeUnitAttack(u2, enemyUnit, time);
        } else if (p1TargetTower && !p1TargetTower.isDestroyed) {
          const dist = Phaser.Math.Distance.Between(u2.x, u2.y, p1TargetTower.x, p1TargetTower.y);
          if (dist <= u2.stats.range + 20 || u2.x <= p1TargetTower.x + 30) {
            u2.setVelocityX(0);
            this.executeTowerAttack(u2, p1TargetTower, towers, time);
          }
        }
      });
    }
  }

  private getTargetTowerForLane(defendingPlayerId: PlayerId, laneIndex: LaneIndex, towers: Tower[]): Tower | undefined {
    const targetType = laneIndex === 0 ? TowerType.BATERIA_NORTE : TowerType.BATERIA_SUL;
    const lateralTower = towers.find(
      (t) => t.playerId === defendingPlayerId && t.towerType === targetType && !t.isDestroyed
    );

    if (lateralTower) {
      return lateralTower;
    }

    // If lateral tower is destroyed, target the Carro Abre-Alas (King Tower)
    return towers.find(
      (t) => t.playerId === defendingPlayerId && t.towerType === TowerType.CARRO_ABRE_ALAS && !t.isDestroyed
    );
  }

  private executeUnitAttack(attacker: Unit, target: Unit, time: number) {
    if (attacker.isStunned || attacker.isDefeated) return;

    const interval = attacker.stats.attackIntervalMs / attacker.rhythmBuff;
    if (time - attacker.lastAttackTime < interval) return;

    attacker.lastAttackTime = time;

    // Special: Comissão de Frente opening stun & knockback
    if (attacker instanceof ComissaoDeFrente && !attacker.hasUsedOpeningStun) {
      attacker.hasUsedOpeningStun = true;
      target.applyStun(1200);
      const knockbackDir = attacker.playerId === 1 ? 1 : -1;
      target.x += knockbackDir * 40;
      this.particleFX.showFloatingText(attacker.x, attacker.y - 25, 'COREOGRAFIA!', '#76ff03', '14px');
      this.particleFX.emitConfettiBurst(target.x, target.y, attacker.playerId, 15);
      audioSynthesizer.playApitoSFX();
    }

    // Special: Ritmista soundwave projectile effect
    if (attacker instanceof Ritmista) {
      this.spawnSonicWave(attacker, target);
    } else {
      audioSynthesizer.playHitSFX();
    }

    // Apply Damage
    const defeated = target.takeDamage(attacker.stats.damage);
    this.particleFX.emitStarBurst(target.x, target.y, 6);

    // Carro Alegórico impact
    if (attacker instanceof CarroAlegorico) {
      this.particleFX.triggerScreenShake(150, 0.008);
      audioSynthesizer.playSurdoWaveSFX();
    }

    if (defeated) {
      this.particleFX.emitConfettiBurst(target.x, target.y, target.playerId, 25);
      audioSynthesizer.playConfettiExplosionSFX();
    }
  }

  private executeTowerAttack(attacker: Unit, targetTower: Tower, allTowers: Tower[], time: number) {
    if (attacker.isStunned || attacker.isDefeated || targetTower.isDestroyed) return;

    const interval = attacker.stats.attackIntervalMs / attacker.rhythmBuff;
    if (time - attacker.lastAttackTime < interval) return;

    attacker.lastAttackTime = time;

    audioSynthesizer.playHitSFX();
    this.particleFX.emitStarBurst(targetTower.x, targetTower.y, 10);

    const isKing = targetTower.towerType === TowerType.CARRO_ABRE_ALAS;
    const destroyed = targetTower.takeDamage(attacker.stats.damage);

    if (attacker instanceof CarroAlegorico) {
      this.particleFX.triggerScreenShake(200, 0.012);
      audioSynthesizer.playSurdoWaveSFX();
    }

    if (destroyed) {
      this.handleTowerDestruction(targetTower, attacker.playerId, allTowers);
    }
  }

  private handleTowerDestruction(tower: Tower, attackingPlayerId: PlayerId, allTowers: Tower[]) {
    const isKing = tower.towerType === TowerType.CARRO_ABRE_ALAS;

    // FX
    if (isKing) {
      this.particleFX.triggerScreenShake(600, 0.025);
      this.particleFX.emitConfettiBurst(tower.x, tower.y, attackingPlayerId, 100);
      this.particleFX.showFloatingText(
        this.scene.scale.width / 2,
        290,
        '👑 NOCAUTE! CARRO ABRE-ALAS DESTRUÍDO! 👑',
        attackingPlayerId === 1 ? '#82b1ff' : '#ffd54f',
        '22px'
      );
      this.crownSystem.awardCrown(attackingPlayerId, 3, true);
    } else {
      this.particleFX.triggerScreenShake(300, 0.015);
      this.particleFX.emitConfettiBurst(tower.x, tower.y, attackingPlayerId, 45);
      audioSynthesizer.playConfettiExplosionSFX();
      audioSynthesizer.playApitoSFX();

      this.particleFX.showFloatingText(
        tower.x,
        tower.y - 30,
        '👑 TORRE DA BATERIA DESTRUÍDA! +1 COROA',
        attackingPlayerId === 1 ? '#82b1ff' : '#ffd54f',
        '16px'
      );

      // Wake up defender's King Tower if not active
      const defenderKing = allTowers.find(
        (t) => t.playerId === tower.playerId && t.towerType === TowerType.CARRO_ABRE_ALAS
      );
      if (defenderKing) {
        defenderKing.activateKingTower();
      }

      this.crownSystem.awardCrown(attackingPlayerId, 1, false);
    }
  }

  private spawnSonicWave(attacker: Unit, target: Unit) {
    const wave = this.scene.add.sprite(attacker.x, attacker.y, 'projectile_wave').setDepth(22);
    if (attacker.playerId === 2) {
      wave.setFlipX(true);
    }

    audioSynthesizer.playSurdoWaveSFX();

    this.scene.tweens.add({
      targets: wave,
      x: target.x,
      y: target.y,
      duration: 180,
      ease: 'Linear',
      onComplete: () => {
        wave.destroy();
      }
    });
  }
}
