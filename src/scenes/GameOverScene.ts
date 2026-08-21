import Phaser from 'phaser';
import { PlayerId, SCHOOL_THEMES } from '../types/game';
import { audioSynthesizer } from '../audio/SoundSynthesizer';

interface GameOverData {
  winnerId: PlayerId;
  reason: string;
  p1Crowns: number;
  p2Crowns: number;
}

export class GameOverScene extends Phaser.Scene {
  private winnerData!: GameOverData;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: GameOverData) {
    this.winnerData = data;
  }

  create() {
    const { width, height } = this.scale;
    const theme = SCHOOL_THEMES[this.winnerData.winnerId];

    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0814);

    // Celebratory confetti rain
    this.add.particles(0, 0, 'particle_confetti', {
      x: { min: 0, max: width },
      y: -20,
      lifespan: 3500,
      speedY: { min: 80, max: 220 },
      speedX: { min: -50, max: 50 },
      scale: { start: 1.4, end: 0.4 },
      rotate: { start: 0, end: 360 },
      frequency: 35,
      tint: [theme.primaryColor, theme.secondaryColor, theme.accentColor, 0xffffff, 0xffd700]
    });

    // Header
    this.add.text(width / 2, 75, 'APURAÇÃO DAS NOTAS DA SAPUCAÍ', {
      fontFamily: 'Bungee, Arial',
      fontSize: '22px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    // Winner Banner
    this.add.rectangle(width / 2, 205, 780, 140, 0x141026, 0.95)
      .setStrokeStyle(4, theme.primaryColor);

    this.add.text(width / 2, 165, '🏆 ESCOLA GRANDE CAMPEÃ! 🏆', {
      fontFamily: 'Bungee, Arial',
      fontSize: '18px',
      color: '#ffffff'
    }).setOrigin(0.5);

    const winnerName = this.add.text(width / 2, 215, theme.bannerName, {
      fontFamily: 'Bungee, Arial',
      fontSize: '28px',
      color: theme.textColor,
      stroke: '#000000',
      strokeThickness: 5
    }).setOrigin(0.5);

    this.tweens.add({
      targets: winnerName,
      scaleX: 1.06,
      scaleY: 1.06,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.add.text(width / 2, 255, `JOGADOR ${this.winnerData.winnerId} — ${this.winnerData.reason}`, {
      fontFamily: 'Outfit, Arial',
      fontSize: '14px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Crown Score Box
    this.add.rectangle(width / 2, 385, 520, 120, 0x1c1733, 0.9)
      .setStrokeStyle(2, 0xffd700);

    this.add.text(width / 2, 345, 'PLACAR FINAL DE COROAS', {
      fontFamily: 'Bungee, Arial',
      fontSize: '13px',
      color: '#ffd700'
    }).setOrigin(0.5);

    // P1 Crowns display
    this.add.text(width / 2 - 140, 385, 'UNIDOS DA SAFIRA', {
      fontFamily: 'Bungee, Arial',
      fontSize: '12px',
      color: '#82b1ff'
    }).setOrigin(0.5);

    for (let i = 0; i < 3; i++) {
      const tex = i < this.winnerData.p1Crowns ? 'ui_crown' : 'ui_crown_empty';
      this.add.sprite(width / 2 - 165 + i * 26, 415, tex).setScale(1.2);
    }

    // VS Crown numbers
    this.add.text(width / 2, 400, `${this.winnerData.p1Crowns}  x  ${this.winnerData.p2Crowns}`, {
      fontFamily: 'Bungee, Arial',
      fontSize: '26px',
      color: '#ffffff',
      stroke: '#ff0055',
      strokeThickness: 4
    }).setOrigin(0.5);

    // P2 Crowns display
    this.add.text(width / 2 + 140, 385, 'IMPÉRIO DOURADO', {
      fontFamily: 'Bungee, Arial',
      fontSize: '12px',
      color: '#ffd54f'
    }).setOrigin(0.5);

    for (let i = 0; i < 3; i++) {
      const tex = i < this.winnerData.p2Crowns ? 'ui_crown' : 'ui_crown_empty';
      this.add.sprite(width / 2 + 115 + i * 26, 415, tex).setScale(1.2);
    }

    // Rematch prompt
    const rematchPrompt = this.add.text(width / 2, 545, 'PRESSIONE [ ESPAÇO ] OU [ ENTER ] PARA REVANCHE', {
      fontFamily: 'Bungee, Arial',
      fontSize: '19px',
      color: '#00ff66',
      stroke: '#003311',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.tweens.add({
      targets: rematchPrompt,
      alpha: 0.25,
      duration: 450,
      yoyo: true,
      repeat: -1
    });

    const restartAction = () => {
      audioSynthesizer.init();
      audioSynthesizer.playApitoSFX();
      this.time.delayedCall(300, () => {
        this.scene.start('GameScene');
      });
    };

    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE).once('down', restartAction);
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER).once('down', restartAction);
    this.input.once('pointerdown', restartAction);
  }
}
