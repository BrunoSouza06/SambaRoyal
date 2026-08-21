import Phaser from 'phaser';
import { Unit } from './Unit';
import { PlayerId, LaneIndex, UnitType } from '../types/game';

export class MestreSalaPortaBandeira extends Unit {
  public lastHypePulseTime = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, playerId: PlayerId, laneIndex: LaneIndex) {
    super(scene, x, y, `mestresala_p${playerId}`, playerId, laneIndex, UnitType.MESTRE_SALA);

    this.play(`mestresala_dance_p${playerId}`);
  }
}
