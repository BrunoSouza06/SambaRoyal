import Phaser from 'phaser';
import { SCHOOL_THEMES } from '../types/game';
import { audioSynthesizer } from '../audio/SoundSynthesizer';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const { width, height } = this.scale;

    this.add.rectangle(width / 2, height / 2, width, height, 0x0f0b18);

    // Decorative samba confetti particles
    this.add.particles(0, 0, 'particle_confetti', {
      x: { min: 0, max: width },
      y: -20,
      lifespan: 3000,
      speedY: { min: 50, max: 150 },
      speedX: { min: -30, max: 30 },
      scale: { start: 1, end: 0.5 },
      rotate: { start: 0, end: 360 },
      frequency: 80,
      tint: [0x2962ff, 0x7c4dff, 0xd50000, 0xffd700, 0x00e5ff]
    });

    // Game Title
    const title = this.add.text(width / 2, 85, 'SAMBA ROYAL SALUTE', {
      fontFamily: 'Bungee, Arial',
      fontSize: '42px',
      color: '#ffd700',
      stroke: '#ff0055',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.tweens.add({
      targets: title,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.add.text(width / 2, 132, '👑 BATALHA DE TORRES DE CARNAVAL — MULTIPLAYER LOCAL 👑', {
      fontFamily: 'Bungee, Arial',
      fontSize: '14px',
      color: '#00ffff'
    }).setOrigin(0.5);

    // School 1 Card (Left)
    this.createSchoolInfoCard(width / 2 - 300, 305, 1);

    // School 2 Card (Right)
    this.createSchoolInfoCard(width / 2 + 300, 305, 2);

    // Center VS
    this.add.text(width / 2, 305, 'VS', {
      fontFamily: 'Bungee, Arial',
      fontSize: '34px',
      color: '#ffffff',
      stroke: '#ff0055',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Rules / Objective box
    this.add.rectangle(width / 2, 510, 780, 95, 0x1a152e, 0.9)
      .setStrokeStyle(2, 0xffd700);

    this.add.text(width / 2, 480, 'ESTRUTURA DE TORRES & CONDIÇÃO DE VITÓRIA', {
      fontFamily: 'Bungee, Arial',
      fontSize: '13px',
      color: '#ffd700'
    }).setOrigin(0.5);

    this.add.text(
      width / 2,
      522,
      '🥁 2 Torres da Bateria (Norte & Sul) = 1 Coroa cada | 👑 1 Carro Abre-Alas Central = Vitória Imediata (3 Coroas)\n' +
      'Defenda suas estruturas e comande suas alas pelas duas pistas da avenida.\n' +
      'Vence quem conquistar mais Coroas ao fim do tempo ou na Morte Súbita!',
      {
        fontFamily: 'Outfit, Arial',
        fontSize: '13px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 4
      }
    ).setOrigin(0.5);

    // Start Prompt Button
    const startPrompt = this.add.text(width / 2, 625, 'PRESSIONE [ ESPAÇO ] OU [ ENTER ] PARA INICIAR', {
      fontFamily: 'Bungee, Arial',
      fontSize: '19px',
      color: '#00ff66',
      stroke: '#003311',
      strokeThickness: 5
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startPrompt,
      alpha: 0.2,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    const startAction = () => {
      audioSynthesizer.init();
      audioSynthesizer.playApitoSFX();
      this.time.delayedCall(300, () => {
        this.scene.start('GameScene');
      });
    };

    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE).once('down', startAction);
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER).once('down', startAction);
    this.input.once('pointerdown', startAction);
  }

  private createSchoolInfoCard(x: number, y: number, playerId: 1 | 2) {
    const theme = SCHOOL_THEMES[playerId];
    const isP1 = playerId === 1;

    this.add.rectangle(x, y, 270, 235, 0x161224, 0.95)
      .setStrokeStyle(3, theme.primaryColor);

    this.add.rectangle(x, y - 88, 270, 38, theme.primaryColor);
    this.add.text(x, y - 88, `JOGADOR ${playerId}`, {
      fontFamily: 'Bungee, Arial',
      fontSize: '15px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(x, y - 50, theme.name.toUpperCase(), {
      fontFamily: 'Bungee, Arial',
      fontSize: '14px',
      color: theme.textColor
    }).setOrigin(0.5);

    const sprite = this.add.sprite(x, y - 8, `passista_p${playerId}`);
    sprite.setScale(1.4);
    sprite.play(`passista_dance_p${playerId}`);

    this.add.text(x, y + 38, 'CONTROLES:', {
      fontFamily: 'Bungee, Arial',
      fontSize: '11px',
      color: '#ffd700'
    }).setOrigin(0.5);

    const controlsInfo = isP1
      ? 'A / D — Escolher Carta\nW / S — Pista Norte / Sul\nESPAÇO — Lançar Ala'
      : '← / → — Escolher Carta\n↑ / ↓ — Pista Norte / Sul\nENTER — Lançar Ala';

    this.add.text(x, y + 74, controlsInfo, {
      fontFamily: 'Outfit, Arial',
      fontSize: '12px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);
  }
}
