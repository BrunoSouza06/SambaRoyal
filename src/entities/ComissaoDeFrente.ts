import Phaser from 'phaser';
import { Unit } from './Unit';
import { PlayerId, LaneIndex, UnitType } from '../types/game';

export class ComissaoDeFrente extends Unit {
  public hasUsedOpeningStun = false;

  constructor(scene: Phaser.Scene, x: number, y: number, playerId: PlayerId, laneIndex: LaneIndex) {
    super(scene, x, y, `comissao_p${playerId}`, playerId, laneIndex, UnitType.COMISSAO_FRENTE);

    this.play(`comissao_dance_p${playerId}`);
  }
}
