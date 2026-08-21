import Phaser from 'phaser';
import { PlayerId, TowerType } from '../types/game';
import { Unit } from './Unit';
import { audioSynthesizer } from '../audio/SoundSynthesizer';

export class Tower extends Phaser.GameObjects.Sprite {
  public playerId: PlayerId;
  public towerType: TowerType;
  public hp: number;
  public maxHp: number;
  public range: number;
  public damage: number;
  public attackIntervalMs: number;
  public lastAttackTime = 0;

  public isActive: boolean;
  public isDestroyed = false;

  private healthBarGraphics: Phaser.GameObjects.Graphics;
  private rangeCircleGraphics?: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    playerId: PlayerId,
    towerType: TowerType
  ) {
    super(scene, x, y, texture);

    this.playerId = playerId;
    this.towerType = towerType;

    const isKing = towerType === TowerType.CARRO_ABRE_ALAS;
    this.maxHp = isKing ? 1300 : 600;
    this.hp = this.maxHp;
    this.range = isKing ? 280 : 230;
    this.damage = isKing ? 30 : 16;
    this.attackIntervalMs = isKing ? 850 : 750;

    // King Tower starts inactive until triggered
    this.isActive = !isKing;

    scene.add.existing(this);
    this.healthBarGraphics = scene.add.graphics();
    this.setDepth(15);
    this.healthBarGraphics.setDepth(26);

    if (this.playerId === 2) {
      this.setFlipX(true);
    }
  }

  public activateKingTower() {
    if (!this.isActive && !this.isDestroyed) {
      this.isActive = true;
      this.setTint(0xffd700);
      this.scene.time.delayedCall(400, () => {
        if (this.active) this.clearTint();
      });
    }
  }

  public takeDamage(amount: number): boolean {
    if (this.isDestroyed) return true;

    this.hp -= amount;

    // Wake up King Tower upon receiving damage
    if (this.towerType === TowerType.CARRO_ABRE_ALAS && !this.isActive) {
      this.activateKingTower();
    }

    // Hit flash
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => {
      if (this.active) {
        this.clearTint();
      }
    });

    if (this.hp <= 0) {
      this.hp = 0;
      this.isDestroyed = true;
      this.setVisible(false);
      this.healthBarGraphics.clear();
      return true; // Destroyed
    }

    return false;
  }

  public updateTower(enemyUnits: Unit[], time: number) {
    if (this.isDestroyed || !this.active) {
      this.healthBarGraphics.clear();
      return;
    }

    this.drawHealthBar();

    if (!this.isActive) return;

    // Find closest enemy unit within firing range
    const validTargets = enemyUnits.filter(
      (unit) => unit.active && !unit.isDefeated && Phaser.Math.Distance.Between(this.x, this.y, unit.x, unit.y) <= this.range
    );

    if (validTargets.length === 0) return;

    // Target closest enemy
    validTargets.sort((a, b) => {
      const distA = Phaser.Math.Distance.Between(this.x, this.y, a.x, a.y);
      const distB = Phaser.Math.Distance.Between(this.x, this.y, b.x, b.y);
      return distA - distB;
    });

    const target = validTargets[0];

    if (time - this.lastAttackTime >= this.attackIntervalMs) {
      this.lastAttackTime = time;
      this.fireProjectileAt(target);
    }
  }

  private fireProjectileAt(target: Unit) {
    const isKing = this.towerType === TowerType.CARRO_ABRE_ALAS;
    const wave = this.scene.add.sprite(this.x, this.y, 'projectile_wave').setDepth(24);
    wave.setScale(isKing ? 1.5 : 1.0);
    wave.setTint(this.playerId === 1 ? 0x82b1ff : 0xffd54f);

    if (this.playerId === 2) {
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
        if (target.active && !target.isDefeated) {
          target.takeDamage(this.damage);
          audioSynthesizer.playHitSFX();
        }
      }
    });
  }

  private drawHealthBar() {
    this.healthBarGraphics.clear();
    if (this.isDestroyed || !this.active) return;

    const isKing = this.towerType === TowerType.CARRO_ABRE_ALAS;
    const barWidth = isKing ? 68 : 44;
    const barHeight = isKing ? 6 : 5;
    const x = this.x - barWidth / 2;
    const y = this.y - this.displayHeight / 2 - 12;

    // Background
    this.healthBarGraphics.fillStyle(0x000000, 0.85);
    this.healthBarGraphics.fillRect(x - 2, y - 2, barWidth + 4, barHeight + 4);

    // HP Fill
    const ratio = Math.max(0, this.hp / this.maxHp);
    const color = ratio > 0.5 ? 0x00e676 : ratio > 0.25 ? 0xffea00 : 0xff1744;
    this.healthBarGraphics.fillStyle(color, 1.0);
    this.healthBarGraphics.fillRect(x, y, barWidth * ratio, barHeight);

    // Border
    const borderColor = this.playerId === 1 ? 0x2962ff : 0xd50000;
    this.healthBarGraphics.lineStyle(1, borderColor, 1.0);
    this.healthBarGraphics.strokeRect(x - 2, y - 2, barWidth + 4, barHeight + 4);
  }

  public destroyTower() {
    this.healthBarGraphics.destroy();
    if (this.rangeCircleGraphics) this.rangeCircleGraphics.destroy();
    this.destroy();
  }
}
