import Phaser from 'phaser';
import { PlayerId, SCHOOL_THEMES } from '../types/game';

export class ParticleFXSystem {
  private scene: Phaser.Scene;
  private confettiEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private starEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.setupEmitters();
  }

  private setupEmitters() {
    // Confetti Emitter
    this.confettiEmitter = this.scene.add.particles(0, 0, 'particle_confetti', {
      lifespan: { min: 800, max: 1400 },
      speed: { min: 60, max: 240 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.2, end: 0 },
      rotate: { start: 0, end: 360 },
      gravityY: 180,
      emitting: false
    });
    this.confettiEmitter.setDepth(30);

    // Star Emitter
    this.starEmitter = this.scene.add.particles(0, 0, 'particle_star', {
      lifespan: { min: 600, max: 1100 },
      speed: { min: 40, max: 180 },
      scale: { start: 1.0, end: 0 },
      emitting: false
    });
    this.starEmitter.setDepth(30);
  }

  public emitConfettiBurst(x: number, y: number, playerId?: PlayerId, count = 25) {
    if (playerId) {
      const theme = SCHOOL_THEMES[playerId];
      const colors = [theme.primaryColor, theme.secondaryColor, theme.accentColor, 0xffffff];
      const tint = Phaser.Utils.Array.GetRandom(colors);
      this.confettiEmitter.setParticleTint(tint);
    } else {
      const tint = Phaser.Utils.Array.GetRandom([0xff0055, 0x00e5ff, 0xffea00, 0x76ff03, 0xffd700]);
      this.confettiEmitter.setParticleTint(tint);
    }

    this.confettiEmitter.emitParticleAt(x, y, count);
  }

  public emitStarBurst(x: number, y: number, count = 15) {
    this.starEmitter.emitParticleAt(x, y, count);
  }

  public triggerScreenShake(duration = 200, intensity = 0.01) {
    this.scene.cameras.main.shake(duration, intensity);
  }

  public showFloatingText(x: number, y: number, text: string, color = '#ffd700', fontSize = '16px') {
    const floatingText = this.scene.add.text(x, y, text, {
      fontFamily: 'Bungee, Arial',
      fontSize: fontSize,
      color: color,
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(40);

    this.scene.tweens.add({
      targets: floatingText,
      y: y - 45,
      alpha: 0,
      duration: 1100,
      ease: 'Power2',
      onComplete: () => {
        floatingText.destroy();
      }
    });
  }
}
