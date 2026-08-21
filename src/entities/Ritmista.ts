import Phaser from 'phaser';
import { Unit } from './Unit';
import { PlayerId, LaneIndex, UnitType } from '../types/game';

export class Ritmista extends Unit {
  constructor(scene: Phaser.Scene, x: number, y: number, playerId: PlayerId, laneIndex: LaneIndex) {
    super(scene, x, y, `ritmista_p${playerId}`, playerId, laneIndex, UnitType.RITMISTA);

    this.play(`ritmista_play_p${playerId}`);
  }
}
