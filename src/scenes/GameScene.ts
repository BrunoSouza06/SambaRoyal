import Phaser from 'phaser';
import { PlayerId, LaneIndex, UnitType, TowerType, ALL_CARDS, SCHOOL_THEMES } from '../types/game';
import { Unit } from '../entities/Unit';
import { Tower } from '../entities/Tower';
import { Passista } from '../entities/Passista';
import { Ritmista } from '../entities/Ritmista';
import { Baiana } from '../entities/Baiana';
import { MestreSalaPortaBandeira } from '../entities/MestreSalaPortaBandeira';
import { ComissaoDeFrente } from '../entities/ComissaoDeFrente';
import { CarroAlegorico } from '../entities/CarroAlegorico';

import { EnergySystem } from '../systems/EnergySystem';
import { DeckSystem } from '../systems/DeckSystem';
import { InputSystem } from '../systems/InputSystem';
import { RhythmBateriaSystem } from '../systems/RhythmBateriaSystem';
import { CrownSystem } from '../systems/CrownSystem';
import { CombatCollisionSystem } from '../systems/CombatCollisionSystem';
import { ParticleFXSystem } from '../systems/ParticleFXSystem';
import { audioSynthesizer } from '../audio/SoundSynthesizer';

export class GameScene extends Phaser.Scene {
  private energySystem!: EnergySystem;
  private deckSystem!: DeckSystem;
  private inputSystem!: InputSystem;
  private rhythmSystem!: RhythmBateriaSystem;
  private crownSystem!: CrownSystem;
  private combatSystem!: CombatCollisionSystem;
  private particleFX!: ParticleFXSystem;

  private activeUnits: Unit[] = [];
  private towers: Tower[] = [];
  private isGameOver = false;

  // Match time (seconds) - 3:00 min normal time
  private matchTimeSeconds = 180;
  private isClimaxTriggered = false;
  private isSuddenDeath = false;

  // UI Elements
  private timerText!: Phaser.GameObjects.Text;
  private matchStateText!: Phaser.GameObjects.Text;

  private p1CrownIcons: Phaser.GameObjects.Sprite[] = [];
  private p2CrownIcons: Phaser.GameObjects.Sprite[] = [];

  private p1EnergyBarGraphics!: Phaser.GameObjects.Graphics;
  private p2EnergyBarGraphics!: Phaser.GameObjects.Graphics;
  private p1EnergyText!: Phaser.GameObjects.Text;
  private p2EnergyText!: Phaser.GameObjects.Text;

  private p1CardSprites: Phaser.GameObjects.Sprite[] = [];
  private p2CardSprites: Phaser.GameObjects.Sprite[] = [];
  private p1CardSelectionBox!: Phaser.GameObjects.Rectangle;
  private p2CardSelectionBox!: Phaser.GameObjects.Rectangle;

  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this.isGameOver = false;
    this.activeUnits = [];
    this.towers = [];
    this.matchTimeSeconds = 180;
    this.isClimaxTriggered = false;
    this.isSuddenDeath = false;

    audioSynthesizer.startMusic();
    audioSynthesizer.setIntensity('normal');

    // 1. Build Sambódromo Arena & Towers
    this.buildSambadromoArena();
    this.createTowers();

    // 2. Systems Setup
    this.energySystem = new EnergySystem();
    this.deckSystem = new DeckSystem();
    this.particleFX = new ParticleFXSystem(this);

    this.crownSystem = new CrownSystem(
      (winnerId, reason) => this.handleVictory(winnerId, reason),
      (p1Crowns, p2Crowns) => this.updateCrownsDisplay(p1Crowns, p2Crowns)
    );

    this.combatSystem = new CombatCollisionSystem(
      this,
      this.crownSystem,
      this.particleFX
    );

    this.rhythmSystem = new RhythmBateriaSystem((playerId, x, y) => {
      this.handleGrandeVirada(playerId, x, y);
    });

    this.inputSystem = new InputSystem(this, this.deckSystem, (playerId, laneIndex) => {
      this.handleDeployRequest(playerId, laneIndex);
    });

    // 3. HUD Display
    this.buildHUD();

    // 4. Timer Clock
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => this.tickMatchTimer()
    });
  }

  private buildSambadromoArena() {
    const { width } = this.scale;

    // Top Grandstand
    this.add.image(width / 2, 35, 'crowd_stands').setDepth(2);

    // 2-Lane Asphalt Track
    this.add.image(width / 2, 290, 'avenida_asphalt').setDepth(1);

    // Bottom Grandstand
    this.add.image(width / 2, 535, 'crowd_stands').setDepth(2);

    // Lane divider indicator labels
    this.add.text(width / 2, 190, 'PISTA NORTE', {
      fontFamily: 'Bungee, Arial',
      fontSize: '12px',
      color: '#3d405b'
    }).setOrigin(0.5).setAlpha(0.35).setDepth(2);

    this.add.text(width / 2, 390, 'PISTA SUL', {
      fontFamily: 'Bungee, Arial',
      fontSize: '12px',
      color: '#3d405b'
    }).setOrigin(0.5).setAlpha(0.35).setDepth(2);
  }

  private createTowers() {
    // Player 1 Towers (Left side)
    const p1TorreNorte = new Tower(this, 110, 190, 'torre_bateria_p1', 1, TowerType.BATERIA_NORTE);
    const p1TorreSul = new Tower(this, 110, 390, 'torre_bateria_p1', 1, TowerType.BATERIA_SUL);
    const p1AbreAlas = new Tower(this, 48, 290, 'carro_abre_alas_p1', 1, TowerType.CARRO_ABRE_ALAS);

    // Player 2 Towers (Right side)
    const p2TorreNorte = new Tower(this, 1170, 190, 'torre_bateria_p2', 2, TowerType.BATERIA_NORTE);
    const p2TorreSul = new Tower(this, 1170, 390, 'torre_bateria_p2', 2, TowerType.BATERIA_SUL);
    const p2AbreAlas = new Tower(this, 1232, 290, 'carro_abre_alas_p2', 2, TowerType.CARRO_ABRE_ALAS);

    this.towers = [p1TorreNorte, p1TorreSul, p1AbreAlas, p2TorreNorte, p2TorreSul, p2AbreAlas];
  }

  private buildHUD() {
    const { width } = this.scale;

    // --- TOP CENTER: MATCH TIMER & CROWNS ---
    // Timer Box
    this.add.rectangle(width / 2, 26, 170, 34, 0x110e20, 0.95)
      .setStrokeStyle(2, 0xffd700)
      .setDepth(35);

    this.timerText = this.add.text(width / 2, 26, '03:00', {
      fontFamily: 'Bungee, Arial',
      fontSize: '18px',
      color: '#ffffff'
    }).setOrigin(0.5).setDepth(36);

    this.matchStateText = this.add.text(width / 2, 52, 'TEMPO REGULAMENTAR', {
      fontFamily: 'Outfit, Arial',
      fontSize: '11px',
      color: '#ffd700'
    }).setOrigin(0.5).setDepth(36);

    // Player 1 Crown Box (Top Left of Center)
    this.add.rectangle(width / 2 - 180, 26, 150, 34, 0x161228, 0.9)
      .setStrokeStyle(2, 0x2962ff)
      .setDepth(35);

    this.add.text(width / 2 - 245, 26, 'SAFIRA', {
      fontFamily: 'Bungee, Arial',
      fontSize: '11px',
      color: '#82b1ff'
    }).setOrigin(0, 0.5).setDepth(36);

    this.p1CrownIcons = [];
    for (let i = 0; i < 3; i++) {
      const icon = this.add.sprite(width / 2 - 160 + i * 24, 26, 'ui_crown_empty').setDepth(36);
      this.p1CrownIcons.push(icon);
    }

    // Player 2 Crown Box (Top Right of Center)
    this.add.rectangle(width / 2 + 180, 26, 150, 34, 0x161228, 0.9)
      .setStrokeStyle(2, 0xd50000)
      .setDepth(35);

    this.add.text(width / 2 + 245, 26, 'OURO', {
      fontFamily: 'Bungee, Arial',
      fontSize: '11px',
      color: '#ffd54f'
    }).setOrigin(1, 0.5).setDepth(36);

    this.p2CrownIcons = [];
    for (let i = 0; i < 3; i++) {
      const icon = this.add.sprite(width / 2 + 115 + i * 24, 26, 'ui_crown_empty').setDepth(36);
      this.p2CrownIcons.push(icon);
    }

    // --- BOTTOM HUD: DECK & ENERGY ---
    this.add.rectangle(width / 2, 640, width, 160, 0x0e0b1a, 0.95)
      .setStrokeStyle(2, 0x2b2244)
      .setDepth(34);

    // 1. P1 DECK (Left)
    this.add.text(140, 570, 'G.R.E.S. UNIDOS DA SAFIRA (P1 - WASD)', {
      fontFamily: 'Bungee, Arial',
      fontSize: '11px',
      color: '#82b1ff'
    }).setOrigin(0.5).setDepth(36);

    this.p1EnergyBarGraphics = this.add.graphics().setDepth(36);
    this.p1EnergyText = this.add.text(140, 592, '⚡ ENERGIA: 4/10', {
      fontFamily: 'Bungee, Arial',
      fontSize: '12px',
      color: '#82b1ff'
    }).setOrigin(0.5).setDepth(37);

    this.p1CardSprites = [];
    const p1Hand = this.deckSystem.getHand(1);
    p1Hand.forEach((card, idx) => {
      const cardX = 60 + idx * 76;
      const cardY = 655;
      const sprite = this.add.sprite(cardX, cardY, card.iconTexture).setDepth(36);
      this.p1CardSprites.push(sprite);
    });

    this.p1CardSelectionBox = this.add.rectangle(60, 655, 68, 80)
      .setStrokeStyle(3, 0x00ffff, 1)
      .setDepth(38);

    // 2. P2 DECK (Right)
    this.add.text(width - 140, 570, 'G.R.E.S. IMPÉRIO DOURADO (P2 - SETAS)', {
      fontFamily: 'Bungee, Arial',
      fontSize: '11px',
      color: '#ffd54f'
    }).setOrigin(0.5).setDepth(36);

    this.p2EnergyBarGraphics = this.add.graphics().setDepth(36);
    this.p2EnergyText = this.add.text(width - 140, 592, '⚡ ENERGIA: 4/10', {
      fontFamily: 'Bungee, Arial',
      fontSize: '12px',
      color: '#ffd54f'
    }).setOrigin(0.5).setDepth(37);

    this.p2CardSprites = [];
    const p2Hand = this.deckSystem.getHand(2);
    p2Hand.forEach((card, idx) => {
      const cardX = width - 290 + idx * 76;
      const cardY = 655;
      const sprite = this.add.sprite(cardX, cardY, card.iconTexture).setDepth(36);
      this.p2CardSprites.push(sprite);
    });

    this.p2CardSelectionBox = this.add.rectangle(width - 290, 655, 68, 80)
      .setStrokeStyle(3, 0xffd700, 1)
      .setDepth(38);

    // Center Controls Guide
    this.add.text(width / 2, 635, 'P1: [A/D] Carta | [W/S] Pista Norte/Sul | [ESPAÇO] Lançar\nP2: [←/→] Carta | [↑/↓] Pista Norte/Sul | [ENTER] Lançar', {
      fontFamily: 'Outfit, Arial',
      fontSize: '12px',
      color: '#aaaaaa',
      align: 'center'
    }).setOrigin(0.5).setDepth(36);
  }

  private handleDeployRequest(playerId: PlayerId, laneIndex: LaneIndex) {
    if (this.isGameOver) return;

    const selectedCard = this.deckSystem.getSelectedCard(playerId);
    if (!this.energySystem.canAfford(playerId, selectedCard.cost)) {
      const selectionBox = playerId === 1 ? this.p1CardSelectionBox : this.p2CardSelectionBox;
      this.tweens.add({
        targets: selectionBox,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 80,
        yoyo: true
      });
      return;
    }

    this.energySystem.spend(playerId, selectedCard.cost);

    const spawnX = playerId === 1 ? 170 : 1110;
    const spawnY = InputSystem.LANE_Y_POSITIONS[laneIndex];

    const newUnit = this.createUnit(selectedCard.id, playerId, laneIndex, spawnX, spawnY);
    this.activeUnits.push(newUnit);

    this.deckSystem.playSelectedCard(playerId);

    if (selectedCard.id === UnitType.CARRO_ALEGORICO) {
      audioSynthesizer.playCarroEntranceSFX();
      this.particleFX.triggerScreenShake(300, 0.015);
      this.particleFX.emitConfettiBurst(spawnX, spawnY, playerId, 50);
      this.particleFX.showFloatingText(spawnX, spawnY - 35, 'CARRO ALEGÓRICO NA AVENIDA!', '#ffd700', '16px');
    } else {
      audioSynthesizer.playCardSpawnSFX();
      this.particleFX.emitConfettiBurst(spawnX, spawnY, playerId, 15);
    }
  }

  private createUnit(
    unitType: UnitType,
    playerId: PlayerId,
    laneIndex: LaneIndex,
    x: number,
    y: number
  ): Unit {
    switch (unitType) {
      case UnitType.PASSISTA:
        return new Passista(this, x, y, playerId, laneIndex);
      case UnitType.RITMISTA:
        return new Ritmista(this, x, y, playerId, laneIndex);
      case UnitType.BAIANA:
        return new Baiana(this, x, y, playerId, laneIndex);
      case UnitType.MESTRE_SALA:
        return new MestreSalaPortaBandeira(this, x, y, playerId, laneIndex);
      case UnitType.COMISSAO_FRENTE:
        return new ComissaoDeFrente(this, x, y, playerId, laneIndex);
      case UnitType.CARRO_ALEGORICO:
        return new CarroAlegorico(this, x, y, playerId, laneIndex);
    }
  }

  private handleGrandeVirada(playerId: PlayerId, x: number, y: number) {
    this.particleFX.triggerScreenShake(200, 0.01);
    this.particleFX.emitConfettiBurst(x, y, playerId, 40);
    this.particleFX.emitStarBurst(x, y, 20);
    this.particleFX.showFloatingText(x, y - 30, '⚡ GRANDE VIRADA DA BATERIA! ⚡', '#ffd700', '15px');
  }

  private tickMatchTimer() {
    if (this.isGameOver) return;

    this.matchTimeSeconds--;
    const mins = Math.floor(Math.max(0, this.matchTimeSeconds) / 60);
    const secs = Math.max(0, this.matchTimeSeconds) % 60;
    this.timerText.setText(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);

    // Climax (Last 60 seconds of normal time)
    if (!this.isSuddenDeath && this.matchTimeSeconds <= 60 && !this.isClimaxTriggered) {
      this.isClimaxTriggered = true;
      this.energySystem.setSpeedMode('climax');
      audioSynthesizer.setIntensity('frenzy');
      audioSynthesizer.playApitoSFX();
      this.timerText.setColor('#ff1744');
      this.matchStateText.setText('🔥 CLÍMAX: ENERGIA 2X! 🔥');
      this.matchStateText.setColor('#ff1744');

      this.particleFX.showFloatingText(
        this.scale.width / 2,
        290,
        '🔥 CLÍMAX! ENERGIA DUPLA! 🔥',
        '#ff0055',
        '24px'
      );
      this.particleFX.triggerScreenShake(300, 0.015);
    }

    // Time's up
    if (this.matchTimeSeconds <= 0) {
      const p1Crowns = this.crownSystem.getCrowns(1);
      const p2Crowns = this.crownSystem.getCrowns(2);

      if (p1Crowns > p2Crowns) {
        this.handleVictory(1, 'Maior número de Coroas no tempo regulamentar!');
      } else if (p2Crowns > p1Crowns) {
        this.handleVictory(2, 'Maior número de Coroas no tempo regulamentar!');
      } else if (!this.isSuddenDeath) {
        // Empate -> Inicia Morte Súbita
        this.triggerSuddenDeath();
      } else {
        // Fim da Morte Súbita sem destruição: decide por menor vida total de torres
        this.decideSuddenDeathTieBreaker();
      }
    }
  }

  private triggerSuddenDeath() {
    this.isSuddenDeath = true;
    this.matchTimeSeconds = 60; // 1 min extra
    this.crownSystem.setSuddenDeath(true);
    this.energySystem.setSpeedMode('sudden_death');
    audioSynthesizer.setIntensity('frenzy');
    audioSynthesizer.playApitoSFX();

    this.timerText.setColor('#ff0055');
    this.matchStateText.setText('⚡ MORTE SÚBITA — ENERGIA 3X! ⚡');
    this.matchStateText.setColor('#ffd700');

    this.particleFX.showFloatingText(
      this.scale.width / 2,
      290,
      '⚡ MORTE SÚBITA! ⚡\nPRIMEIRA TORRE DESTRUÍDA VENCE!',
      '#ffd700',
      '22px'
    );
    this.particleFX.triggerScreenShake(400, 0.02);
  }

  private decideSuddenDeathTieBreaker() {
    const p1TotalHp = this.towers.filter((t) => t.playerId === 1).reduce((acc, t) => acc + t.hp, 0);
    const p2TotalHp = this.towers.filter((t) => t.playerId === 2).reduce((acc, t) => acc + t.hp, 0);

    if (p1TotalHp >= p2TotalHp) {
      this.handleVictory(1, 'Maior durabilidade de torres na Morte Súbita!');
    } else {
      this.handleVictory(2, 'Maior durabilidade de torres na Morte Súbita!');
    }
  }

  override update(time: number, delta: number) {
    if (this.isGameOver) return;

    const deltaSeconds = delta / 1000;

    this.energySystem.update(deltaSeconds);
    this.rhythmSystem.update(this.activeUnits, time);

    this.activeUnits.forEach((unit) => {
      unit.updateUnit(time, delta);
    });

    this.combatSystem.update(this.activeUnits, this.towers, time, delta);

    this.activeUnits = this.activeUnits.filter((u) => {
      if (u.isDefeated) {
        u.destroyUnit();
        return false;
      }
      return true;
    });

    this.refreshHUD();
  }

  private refreshHUD() {
    const { width } = this.scale;

    const p1Energy = this.energySystem.getEnergy(1);
    const p2Energy = this.energySystem.getEnergy(2);

    this.p1EnergyText.setText(`⚡ ENERGIA: ${Math.floor(p1Energy)}/10`);
    this.p2EnergyText.setText(`⚡ ENERGIA: ${Math.floor(p2Energy)}/10`);

    // P1 Energy Bar
    this.p1EnergyBarGraphics.clear();
    this.p1EnergyBarGraphics.fillStyle(0x1a152e, 1);
    this.p1EnergyBarGraphics.fillRect(28, 608, 224, 10);
    this.p1EnergyBarGraphics.fillStyle(0x2962ff, 1);
    this.p1EnergyBarGraphics.fillRect(28, 608, (p1Energy / 10) * 224, 10);

    // P2 Energy Bar
    this.p2EnergyBarGraphics.clear();
    this.p2EnergyBarGraphics.fillStyle(0x1a152e, 1);
    this.p2EnergyBarGraphics.fillRect(width - 252, 608, 224, 10);
    this.p2EnergyBarGraphics.fillStyle(0xd50000, 1);
    this.p2EnergyBarGraphics.fillRect(width - 252, 608, (p2Energy / 10) * 224, 10);

    // Card Selection
    const p1Hand = this.deckSystem.getHand(1);
    const p1Selected = this.deckSystem.getSelectedIndex(1);
    this.p1CardSprites.forEach((sprite, idx) => {
      if (p1Hand[idx]) {
        sprite.setTexture(p1Hand[idx].iconTexture);
      }
    });
    this.p1CardSelectionBox.x = 60 + p1Selected * 76;

    const p2Hand = this.deckSystem.getHand(2);
    const p2Selected = this.deckSystem.getSelectedIndex(2);
    this.p2CardSprites.forEach((sprite, idx) => {
      if (p2Hand[idx]) {
        sprite.setTexture(p2Hand[idx].iconTexture);
      }
    });
    this.p2CardSelectionBox.x = width - 290 + p2Selected * 76;
  }

  private updateCrownsDisplay(p1Crowns: number, p2Crowns: number) {
    this.p1CrownIcons.forEach((icon, idx) => {
      icon.setTexture(idx < p1Crowns ? 'ui_crown' : 'ui_crown_empty');
    });

    this.p2CrownIcons.forEach((icon, idx) => {
      icon.setTexture(idx < p2Crowns ? 'ui_crown' : 'ui_crown_empty');
    });
  }

  private handleVictory(winnerId: PlayerId, reason: string) {
    if (this.isGameOver) return;
    this.isGameOver = true;

    audioSynthesizer.stopMusic();
    audioSynthesizer.playVictoryFanfare();

    this.particleFX.triggerScreenShake(500, 0.02);
    this.particleFX.emitConfettiBurst(this.scale.width / 2, this.scale.height / 2, winnerId, 100);

    this.time.delayedCall(1200, () => {
      this.scene.start('GameOverScene', {
        winnerId: winnerId,
        reason: reason,
        p1Crowns: this.crownSystem.getCrowns(1),
        p2Crowns: this.crownSystem.getCrowns(2)
      });
    });
  }
}
