import { Unit } from '../entities/Unit';
import { PlayerId } from '../types/game';
import { audioSynthesizer } from '../audio/SoundSynthesizer';

export class RhythmBateriaSystem {
  private lastGrandeViradaTime: Record<PlayerId, number> = {
    1: 0,
    2: 0
  };

  private onGrandeViradaCallback?: (playerId: PlayerId, x: number, y: number) => void;

  constructor(onGrandeVirada?: (playerId: PlayerId, x: number, y: number) => void) {
    this.onGrandeViradaCallback = onGrandeVirada;
  }

  public update(units: Unit[], currentTime: number) {
    // Group units by player
    const p1Units = units.filter((u) => u.active && !u.isDefeated && u.playerId === 1);
    const p2Units = units.filter((u) => u.active && !u.isDefeated && u.playerId === 2);

    this.processPlayerRhythm(1, p1Units, currentTime);
    this.processPlayerRhythm(2, p2Units, currentTime);
  }

  private processPlayerRhythm(playerId: PlayerId, playerUnits: Unit[], currentTime: number) {
    const bateriaUnits = playerUnits.filter((u) => u.stats.isBateria);

    bateriaUnits.forEach((bUnit) => {
      // Find nearby bateria comrades within 180px radius
      const nearbyComrades = bateriaUnits.filter(
        (other) => other !== bUnit && Phaser.Math.Distance.Between(bUnit.x, bUnit.y, other.x, other.y) < 180
      );

      const bateriaDensity = nearbyComrades.length;
      let multiplier = 1.0;

      if (bateriaDensity >= 3) {
        multiplier = 1.6;
        // Trigger Grande Virada if cooldown passed (12 seconds cooldown)
        if (currentTime - this.lastGrandeViradaTime[playerId] > 12000) {
          this.lastGrandeViradaTime[playerId] = currentTime;
          audioSynthesizer.playApitoSFX();
          if (this.onGrandeViradaCallback) {
            this.onGrandeViradaCallback(playerId, bUnit.x, bUnit.y);
          }
        }
      } else if (bateriaDensity === 2) {
        multiplier = 1.4;
      } else if (bateriaDensity === 1) {
        multiplier = 1.2;
      }

      bUnit.setRhythmBuff(multiplier);

      // Also gently buff all nearby non-bateria allies
      playerUnits.forEach((ally) => {
        if (!ally.stats.isBateria && Phaser.Math.Distance.Between(bUnit.x, bUnit.y, ally.x, ally.y) < 140) {
          ally.setRhythmBuff(Math.max(ally.rhythmBuff, 1.0 + (multiplier - 1.0) * 0.6));
        }
      });
    });
  }
}
