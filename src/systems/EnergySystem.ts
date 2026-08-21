import { PlayerId } from '../types/game';

export type EnergySpeedMode = 'normal' | 'climax' | 'sudden_death';

export class EnergySystem {
  private energy: Record<PlayerId, number> = {
    1: 4,
    2: 4
  };

  private maxEnergy = 10;
  private speedMode: EnergySpeedMode = 'normal';

  public update(deltaSeconds: number) {
    let rate = 0.72; // Normal: ~1 energy per 1.4s

    if (this.speedMode === 'climax') {
      rate = 1.44; // Clímax: 2x
    } else if (this.speedMode === 'sudden_death') {
      rate = 2.16; // Sudden Death: 3x
    }

    [1, 2].forEach((pid) => {
      const id = pid as PlayerId;
      this.energy[id] = Math.min(this.maxEnergy, this.energy[id] + rate * deltaSeconds);
    });
  }

  public getEnergy(playerId: PlayerId): number {
    return this.energy[playerId];
  }

  public canAfford(playerId: PlayerId, cost: number): boolean {
    return this.energy[playerId] >= cost;
  }

  public spend(playerId: PlayerId, cost: number): boolean {
    if (this.canAfford(playerId, cost)) {
      this.energy[playerId] -= cost;
      return true;
    }
    return false;
  }

  public setSpeedMode(mode: EnergySpeedMode) {
    this.speedMode = mode;
  }

  public getSpeedMode(): EnergySpeedMode {
    return this.speedMode;
  }

  public reset() {
    this.energy[1] = 4;
    this.energy[2] = 4;
    this.speedMode = 'normal';
  }
}
