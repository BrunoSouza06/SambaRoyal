import Phaser from 'phaser';
import { Unit } from './Unit';
import { PlayerId, LaneIndex, UnitType } from '../types/game';

export class CarroAlegorico extends Unit {
  constructor(scene: Phaser.Scene, x: number, y: number, playerId: PlayerId, laneIndex: LaneIndex) {
    super(scene, x, y, `carro_p${playerId}`, playerId, laneIndex, UnitType.CARRO_ALEGORICO);

    // Large hitbox
    this.body?.setSize(100, 50);
    this.body?.setOffset(10, 10);
  }

  public override drawHealthBar() {
    if (!this.healthBarGraphics) return;
    this.healthBarGraphics.clear();

    if (this.isDefeated || !this.active) return;

    const barWidth = 64;
    const barHeight = 6;
    const x = this.x - barWidth / 2;
    const y = this.y - this.displayHeight / 2 - 12;

    // Background
    this.healthBarGraphics.fillStyle(0x000000, 0.85);
    this.healthBarGraphics.fillRect(x - 2, y - 2, barWidth + 4, barHeight + 4);

    // HP Fill
    const hpRatio = Math.max(0, this.hp / this.maxHp);
    const color = hpRatio > 0.5 ? 0xffd700 : hpRatio > 0.25 ? 0xff9100 : 0xff1744;
    this.healthBarGraphics.fillStyle(color, 1.0);
    this.healthBarGraphics.fillRect(x, y, barWidth * hpRatio, barHeight);

    // Gold border around Carro Alegórico health bar
    this.healthBarGraphics.lineStyle(1, 0xffd700, 1.0);
    this.healthBarGraphics.strokeRect(x - 2, y - 2, barWidth + 4, barHeight + 4);
  }
}
