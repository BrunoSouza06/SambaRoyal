import Phaser from 'phaser';
import { Unit } from './Unit';
import { PlayerId, LaneIndex, UnitType } from '../types/game';

export class Passista extends Unit {
  constructor(scene: Phaser.Scene, x: number, y: number, playerId: PlayerId, laneIndex: LaneIndex) {
    super(scene, x, y, `passista_p${playerId}`, playerId, laneIndex, UnitType.PASSISTA);

    this.play(`passista_dance_p${playerId}`);
  }
}
