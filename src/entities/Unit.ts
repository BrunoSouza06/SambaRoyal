import Phaser from 'phaser';
import { PlayerId, LaneIndex, UnitType, UnitStats, UNIT_CONFIGS } from '../types/game';

export class Unit extends Phaser.Physics.Arcade.Sprite {
  public playerId: PlayerId;
  public laneIndex: LaneIndex;
  public unitType: UnitType;
  public stats: UnitStats;

  public hp: number;
  public maxHp: number;
  public isDefeated = false;
  public isStunned = false;
  public stunnedUntil = 0;

  public rhythmBuff = 1.0; // Multiplier from Bateria synergy (1.0 to 1.6)
  public lastAttackTime = 0;

  protected healthBarGraphics: Phaser.GameObjects.Graphics;
  protected auraGraphics?: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    playerId: PlayerId,
    laneIndex: LaneIndex,
    unitType: UnitType
  ) {
    super(scene, x, y, texture);

    this.playerId = playerId;
    this.laneIndex = laneIndex;
    this.unitType = unitType;
    this.stats = { ...UNIT_CONFIGS[unitType] };
    this.maxHp = this.stats.maxHp;
    this.hp = this.maxHp;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Setup health bar graphics
    this.healthBarGraphics = scene.add.graphics();
    this.setDepth(10 + laneIndex * 5);
    this.healthBarGraphics.setDepth(25);

    // Flip sprite based on player direction
    if (this.playerId === 2) {
      this.setFlipX(true);
    }
  }

  public takeDamage(amount: number): boolean {
    if (this.isDefeated) return true;
    this.hp -= amount;

    // Flash white on hit
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => {
      if (this.active) {
        this.clearTint();
      }
    });

    if (this.hp <= 0) {
      this.hp = 0;
      this.isDefeated = true;
      return true; // Unit is destroyed
    }
    return false;
  }

  public applyStun(durationMs: number) {
    this.isStunned = true;
    this.stunnedUntil = this.scene.time.now + durationMs;
    this.setVelocityX(0);
    this.setTint(0x76ff03);
  }

  public setRhythmBuff(multiplier: number) {
    this.rhythmBuff = multiplier;
  }

  public updateUnit(time: number, delta: number) {
    if (!this.active || this.isDefeated) return;

    // Check stun expiry
    if (this.isStunned) {
      if (time >= this.stunnedUntil) {
        this.isStunned = false;
        this.clearTint();
      } else {
        this.setVelocityX(0);
        this.drawHealthBar();
        return;
      }
    }

    // Default marching velocity
    const direction = this.playerId === 1 ? 1 : -1;
    const currentSpeed = this.stats.speed * this.rhythmBuff;
    this.setVelocityX(direction * currentSpeed);

    this.drawHealthBar();
  }

  public drawHealthBar() {
    if (!this.healthBarGraphics) return;
    this.healthBarGraphics.clear();

    if (this.isDefeated || !this.active) return;

    const barWidth = 32;
    const barHeight = 4;
    const x = this.x - barWidth / 2;
    const y = this.y - this.displayHeight / 2 - 8;

    // Background
    this.healthBarGraphics.fillStyle(0x000000, 0.75);
    this.healthBarGraphics.fillRect(x - 1, y - 1, barWidth + 2, barHeight + 2);

    // HP Fill
    const hpRatio = Math.max(0, this.hp / this.maxHp);
    const color = hpRatio > 0.5 ? 0x00e676 : hpRatio > 0.25 ? 0xffea00 : 0xff1744;
    this.healthBarGraphics.fillStyle(color, 1.0);
    this.healthBarGraphics.fillRect(x, y, barWidth * hpRatio, barHeight);

    // Bateria Rhythm aura outline indicator
    if (this.rhythmBuff > 1.1) {
      this.healthBarGraphics.lineStyle(1, 0xffd700, 0.9);
      this.healthBarGraphics.strokeCircle(this.x, this.y, 20);
    }
  }

  public destroyUnit() {
    if (this.healthBarGraphics) {
      this.healthBarGraphics.destroy();
    }
    if (this.auraGraphics) {
      this.auraGraphics.destroy();
    }
    this.destroy();
  }
}
