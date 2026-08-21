import Phaser from 'phaser';
import { Unit } from './Unit';
import { PlayerId, LaneIndex, UnitType } from '../types/game';

export class Baiana extends Unit {
  constructor(scene: Phaser.Scene, x: number, y: number, playerId: PlayerId, laneIndex: LaneIndex) {
    super(scene, x, y, `baiana_p${playerId}`, playerId, laneIndex, UnitType.BAIANA);

    this.play(`baiana_spin_p${playerId}`);
  }

  // Baianas have a 25% damage reduction trait due to swirling skirt armor
  public override takeDamage(amount: number): boolean {
    const reducedAmount = Math.max(1, Math.round(amount * 0.75));
    return super.takeDamage(reducedAmount);
  }
}
