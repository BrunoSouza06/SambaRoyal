import Phaser from 'phaser';
import { PlayerId, SCHOOL_THEMES, ALL_CARDS, UnitType } from '../types/game';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    const { width, height } = this.scale;
    const progressBg = this.add.rectangle(width / 2, height / 2, 400, 24, 0x1e1233);
    const progressBar = this.add.rectangle(width / 2 - 196, height / 2, 0, 18, 0xffd700).setOrigin(0, 0.5);
    this.add.text(width / 2, height / 2 - 40, 'AFINANDO OS INSTRUMENTOS DA BATERIA...', {
      fontFamily: 'Bungee, Arial',
      fontSize: '18px',
      color: '#ffd700'
    }).setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      progressBar.width = 392 * value;
    });
  }

  create() {
    this.generateAllTextures();
    this.createAllAnimations();
    this.scene.start('MenuScene');
  }

  private generateAllTextures() {
    // 1. Generate School Units & Towers (P1 and P2)
    [1, 2].forEach((playerId) => {
      const theme = SCHOOL_THEMES[playerId as PlayerId];
      this.generatePassistaTexture(playerId as PlayerId, theme.primaryColor, theme.secondaryColor, theme.accentColor);
      this.generateRitmistaTexture(playerId as PlayerId, theme.primaryColor, theme.secondaryColor, theme.accentColor);
      this.generateBaianaTexture(playerId as PlayerId, theme.primaryColor, theme.secondaryColor, theme.accentColor);
      this.generateMestreSalaTexture(playerId as PlayerId, theme.primaryColor, theme.secondaryColor, theme.accentColor);
      this.generateComissaoTexture(playerId as PlayerId, theme.primaryColor, theme.secondaryColor, theme.accentColor);
      this.generateCarroAlegoricoTexture(playerId as PlayerId, theme.primaryColor, theme.secondaryColor, theme.accentColor);

      // Towers
      this.generateTorreBateriaTexture(playerId as PlayerId, theme.primaryColor, theme.secondaryColor, theme.accentColor);
      this.generateCarroAbreAlasTexture(playerId as PlayerId, theme.primaryColor, theme.secondaryColor, theme.accentColor);
    });

    // 2. Arena Background & Crowd
    this.generateAvenidaTextures();
    this.generateCrowdTextures();

    // 3. Projectiles & FX
    this.generateFXTextures();

    // 4. UI Textures & Crowns
    this.generateUITextures();
  }

  // --- UNIT SPRITES ---

  private generatePassistaTexture(playerId: PlayerId, c1: number, c2: number, c3: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;

    for (let f = 0; f < 4; f++) {
      const ox = f * 32;
      const bounce = f % 2 === 0 ? 0 : 2;
      const legOffset = (f === 1 ? -3 : f === 3 ? 3 : 0);

      // Feathers headpiece
      ctx.fillStyle = f % 2 === 0 ? hexToString(c1) : hexToString(c2);
      ctx.beginPath();
      ctx.arc(ox + 16, 8 - bounce, 7, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = hexToString(c3);
      ctx.fillRect(ox + 13, 2 - bounce, 6, 4);

      // Head & Face
      ctx.fillStyle = '#ffccaa';
      ctx.fillRect(ox + 13, 8 - bounce, 6, 6);
      ctx.fillStyle = '#221100';
      ctx.fillRect(ox + (playerId === 1 ? 16 : 14), 10 - bounce, 2, 2);

      // Body & Bikini
      ctx.fillStyle = hexToString(c2);
      ctx.fillRect(ox + 13, 14 - bounce, 6, 6);
      ctx.fillStyle = hexToString(c3);
      ctx.fillRect(ox + 14, 15 - bounce, 4, 3);

      // Arms
      ctx.fillStyle = '#ffccaa';
      if (f % 2 === 0) {
        ctx.fillRect(ox + 10, 13 - bounce, 3, 5);
        ctx.fillRect(ox + 19, 13 - bounce, 3, 5);
      } else {
        ctx.fillRect(ox + 9, 11 - bounce, 4, 4);
        ctx.fillRect(ox + 19, 15 - bounce, 4, 4);
      }

      // Legs
      ctx.fillStyle = '#ffccaa';
      ctx.fillRect(ox + 12 + legOffset, 20 - bounce, 3, 8);
      ctx.fillRect(ox + 17 - legOffset, 20 - bounce, 3, 8);

      // Shoes
      ctx.fillStyle = hexToString(c3);
      ctx.fillRect(ox + 12 + legOffset, 28 - bounce, 3, 3);
      ctx.fillRect(ox + 17 - legOffset, 28 - bounce, 3, 3);
    }

    const tex = this.textures.addCanvas(`passista_p${playerId}`, canvas);
    if (tex) {
      for (let f = 0; f < 4; f++) {
        tex.add(f, 0, f * 32, 0, 32, 32);
      }
    }
  }

  private generateRitmistaTexture(playerId: PlayerId, c1: number, c2: number, c3: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;

    for (let f = 0; f < 4; f++) {
      const ox = f * 32;
      const bounce = f % 2 === 1 ? 1 : 0;
      const armBeat = (f === 1 || f === 3) ? 3 : 0;

      // Cap
      ctx.fillStyle = hexToString(c1);
      ctx.fillRect(ox + 12, 5 - bounce, 9, 4);
      ctx.fillStyle = hexToString(c3);
      ctx.fillRect(ox + 11, 8 - bounce, 11, 2);

      // Face
      ctx.fillStyle = '#e0a370';
      ctx.fillRect(ox + 13, 9 - bounce, 7, 5);
      ctx.fillStyle = '#111';
      ctx.fillRect(ox + (playerId === 1 ? 17 : 14), 10 - bounce, 2, 2);

      // Shirt
      ctx.fillStyle = hexToString(c2);
      ctx.fillRect(ox + 12, 14 - bounce, 9, 7);
      ctx.fillStyle = hexToString(c3);
      ctx.fillRect(ox + 15, 14 - bounce, 3, 7);

      // Drum
      ctx.fillStyle = '#b0bec5';
      ctx.fillRect(ox + (playerId === 1 ? 16 : 8), 16 - bounce, 8, 9);
      ctx.fillStyle = hexToString(c1);
      ctx.fillRect(ox + (playerId === 1 ? 15 : 7), 15 - bounce, 10, 2);
      ctx.fillRect(ox + (playerId === 1 ? 15 : 7), 24 - bounce, 10, 2);

      // Sticks
      ctx.fillStyle = '#e0a370';
      ctx.fillRect(ox + (playerId === 1 ? 12 : 18), 15 - bounce + armBeat, 4, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + (playerId === 1 ? 15 : 15), 16 - bounce + armBeat, 3, 2);

      // Pants
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 13, 21 - bounce, 3, 8);
      ctx.fillRect(ox + 17, 21 - bounce, 3, 8);
    }

    const tex = this.textures.addCanvas(`ritmista_p${playerId}`, canvas);
    if (tex) {
      for (let f = 0; f < 4; f++) {
        tex.add(f, 0, f * 32, 0, 32, 32);
      }
    }
  }

  private generateBaianaTexture(playerId: PlayerId, c1: number, c2: number, c3: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 40;
    const ctx = canvas.getContext('2d')!;

    for (let f = 0; f < 4; f++) {
      const ox = f * 40;
      const spinAngle = (f * Math.PI) / 2;

      // Turban
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox + 20, 10, 8, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = hexToString(c3);
      ctx.fillRect(ox + 18, 4, 4, 4);

      // Face
      ctx.fillStyle = '#8d5524';
      ctx.fillRect(ox + 17, 10, 6, 6);
      ctx.fillStyle = '#222';
      ctx.fillRect(ox + (playerId === 1 ? 19 : 17), 11, 2, 2);

      // Spinning Skirt
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ox + 20, 29, 18, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Skirt Details
      ctx.strokeStyle = hexToString(c1);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ox + 20, 29, 14, 7, spinAngle, 0, Math.PI * 2);
      ctx.stroke();
    }

    const tex = this.textures.addCanvas(`baiana_p${playerId}`, canvas);
    if (tex) {
      for (let f = 0; f < 4; f++) {
        tex.add(f, 0, f * 40, 0, 40, 40);
      }
    }
  }

  private generateMestreSalaTexture(playerId: PlayerId, c1: number, c2: number, c3: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 40;
    const ctx = canvas.getContext('2d')!;

    for (let f = 0; f < 4; f++) {
      const ox = f * 48;
      const wave = Math.sin((f * Math.PI) / 2) * 3;

      // Mestre-Sala
      ctx.fillStyle = hexToString(c1);
      ctx.fillRect(ox + 8, 6, 8, 8);
      ctx.fillStyle = '#e0ac69';
      ctx.fillRect(ox + 9, 14, 6, 5);
      ctx.fillStyle = hexToString(c2);
      ctx.fillRect(ox + 8, 19, 8, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 9, 28, 7, 9);

      // Porta-Bandeira
      ctx.fillStyle = hexToString(c3);
      ctx.fillRect(ox + 30, 6, 7, 5);
      ctx.fillStyle = '#ffdbac';
      ctx.fillRect(ox + 30, 11, 6, 5);
      ctx.fillStyle = hexToString(c1);
      ctx.fillRect(ox + 29, 16, 8, 6);
      ctx.fillStyle = hexToString(c2);
      ctx.beginPath();
      ctx.ellipse(ox + 33, 29, 11, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flag
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(ox + 26, 4, 3, 28);
      ctx.fillStyle = hexToString(c1);
      ctx.beginPath();
      ctx.moveTo(ox + 29, 5);
      ctx.lineTo(ox + 44 + wave, 10);
      ctx.lineTo(ox + 44 + wave, 22);
      ctx.lineTo(ox + 29, 18);
      ctx.closePath();
      ctx.fill();
    }

    const tex = this.textures.addCanvas(`mestresala_p${playerId}`, canvas);
    if (tex) {
      for (let f = 0; f < 4; f++) {
        tex.add(f, 0, f * 48, 0, 48, 40);
      }
    }
  }

  private generateComissaoTexture(playerId: PlayerId, c1: number, c2: number, c3: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 40;
    const ctx = canvas.getContext('2d')!;

    for (let f = 0; f < 4; f++) {
      const ox = f * 40;
      const maskGlow = f % 2 === 0 ? c3 : 0xffffff;

      // Mask
      ctx.fillStyle = hexToString(maskGlow);
      ctx.fillRect(ox + 14, 4, 12, 10);
      ctx.fillStyle = '#111';
      ctx.fillRect(ox + 16, 8, 3, 3);
      ctx.fillRect(ox + 21, 8, 3, 3);

      // Cape & Armor
      ctx.fillStyle = hexToString(c1);
      ctx.fillRect(ox + 12, 14, 16, 20);
      ctx.fillStyle = hexToString(c2);
      ctx.fillRect(ox + 16, 14, 8, 12);
    }

    const tex = this.textures.addCanvas(`comissao_p${playerId}`, canvas);
    if (tex) {
      for (let f = 0; f < 4; f++) {
        tex.add(f, 0, f * 40, 0, 40, 40);
      }
    }
  }

  private generateCarroAlegoricoTexture(playerId: PlayerId, c1: number, c2: number, c3: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 70;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#22222b';
    ctx.fillRect(10, 45, 100, 18);

    // Wheels
    [24, 50, 76, 96].forEach((wx) => {
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(wx, 58, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexToString(c3);
      ctx.beginPath();
      ctx.arc(wx, 58, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Body
    ctx.fillStyle = hexToString(c1);
    ctx.fillRect(15, 20, 90, 26);
    ctx.fillStyle = hexToString(c2);
    ctx.fillRect(25, 12, 70, 16);

    // Crown
    ctx.fillStyle = hexToString(c3);
    ctx.beginPath();
    ctx.moveTo(40, 12);
    ctx.lineTo(50, 0);
    ctx.lineTo(60, 8);
    ctx.lineTo(70, 0);
    ctx.lineTo(80, 12);
    ctx.closePath();
    ctx.fill();

    this.textures.addCanvas(`carro_p${playerId}`, canvas);
  }

  // --- TOWER STRUCTURES ---

  private generateTorreBateriaTexture(playerId: PlayerId, c1: number, c2: number, c3: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    // Tower Fortified Stage Base
    ctx.fillStyle = '#1a162b';
    ctx.fillRect(6, 36, 52, 24);
    ctx.fillStyle = hexToString(c1);
    ctx.fillRect(10, 40, 44, 6);

    // Lateral Drum Columns
    ctx.fillStyle = '#b0bec5';
    ctx.fillRect(8, 20, 14, 18);
    ctx.fillRect(42, 20, 14, 18);
    ctx.fillStyle = hexToString(c2);
    ctx.fillRect(6, 18, 18, 3);
    ctx.fillRect(40, 18, 18, 3);

    // Central Giant Surdo Cannon
    ctx.fillStyle = hexToString(c1);
    ctx.beginPath();
    ctx.arc(32, 24, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hexToString(c3);
    ctx.beginPath();
    ctx.arc(32, 24, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111122';
    ctx.beginPath();
    ctx.arc(32, 24, 6, 0, Math.PI * 2);
    ctx.fill();

    // Crest Label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText(`🥁 P${playerId}`, 18, 55);

    this.textures.addCanvas(`torre_bateria_p${playerId}`, canvas);
  }

  private generateCarroAbreAlasTexture(playerId: PlayerId, c1: number, c2: number, c3: number) {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 84;
    const ctx = canvas.getContext('2d')!;

    // Monumental Chassis
    ctx.fillStyle = '#120f1f';
    ctx.fillRect(8, 54, 80, 24);

    // Heavy Golden Wheels
    [22, 48, 74].forEach((wx) => {
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(wx, 70, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexToString(c3);
      ctx.beginPath();
      ctx.arc(wx, 70, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Castle Structure
    ctx.fillStyle = hexToString(c1);
    ctx.fillRect(12, 26, 72, 30);
    ctx.fillStyle = hexToString(c2);
    ctx.fillRect(20, 18, 56, 14);

    // King Crown on Top
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.moveTo(28, 18);
    ctx.lineTo(34, 4);
    ctx.lineTo(48, 12);
    ctx.lineTo(62, 4);
    ctx.lineTo(68, 18);
    ctx.closePath();
    ctx.fill();

    // Red Ruby in Crown
    ctx.fillStyle = '#ff1744';
    ctx.fillRect(45, 8, 6, 6);

    // Giant Speaker Sound Canons
    ctx.fillStyle = '#263238';
    ctx.beginPath();
    ctx.arc(32, 42, 9, 0, Math.PI * 2);
    ctx.arc(64, 42, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hexToString(c3);
    ctx.beginPath();
    ctx.arc(32, 42, 4, 0, Math.PI * 2);
    ctx.arc(64, 42, 4, 0, Math.PI * 2);
    ctx.fill();

    this.textures.addCanvas(`carro_abre_alas_p${playerId}`, canvas);
  }

  // --- ARENA TEXTURES ---

  private generateAvenidaTextures() {
    // 2-Lane Sambadrome Arena Asphalt
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 360;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#1e1f26';
    ctx.fillRect(0, 0, 1280, 360);

    // Lane divider lines (Golden glitter dash)
    ctx.strokeStyle = '#3e4460';
    ctx.lineWidth = 4;
    ctx.setLineDash([24, 16]);

    // Center divider between Pista Norte and Pista Sul
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.lineTo(1280, 180);
    ctx.stroke();

    // Curbs
    ctx.setLineDash([]);
    for (let x = 0; x < 1280; x += 32) {
      ctx.fillStyle = (x / 32) % 2 === 0 ? '#ffcc00' : '#00aa55';
      ctx.fillRect(x, 0, 32, 6);
      ctx.fillRect(x, 354, 32, 6);
    }

    this.textures.addCanvas('avenida_asphalt', canvas);
  }

  private generateCrowdTextures() {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 80;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#141220';
    ctx.fillRect(0, 0, 1280, 80);
    ctx.fillStyle = '#241c38';
    ctx.fillRect(0, 0, 1280, 24);
    ctx.fillRect(0, 32, 1280, 24);

    const shirtColors = ['#ff0055', '#00e5ff', '#ffea00', '#76ff03', '#d500f9', '#ffffff'];
    for (let row = 0; row < 2; row++) {
      const y = row * 34 + 14;
      for (let x = 12; x < 1270; x += 18) {
        ctx.fillStyle = '#ffccaa';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = shirtColors[(x + row * 7) % shirtColors.length];
        ctx.fillRect(x - 4, y + 4, 8, 8);
      }
    }

    this.textures.addCanvas('crowd_stands', canvas);
  }

  // --- FX TEXTURES ---

  private generateFXTextures() {
    // Confetti
    const confettiCanvas = document.createElement('canvas');
    confettiCanvas.width = 8;
    confettiCanvas.height = 8;
    const cctx = confettiCanvas.getContext('2d')!;
    cctx.fillStyle = '#ffffff';
    cctx.fillRect(0, 0, 8, 8);
    this.textures.addCanvas('particle_confetti', confettiCanvas);

    // Star
    const starCanvas = document.createElement('canvas');
    starCanvas.width = 16;
    starCanvas.height = 16;
    const sctx = starCanvas.getContext('2d')!;
    sctx.fillStyle = '#ffd700';
    sctx.beginPath();
    sctx.moveTo(8, 0);
    sctx.lineTo(10, 6);
    sctx.lineTo(16, 8);
    sctx.lineTo(10, 10);
    sctx.lineTo(8, 16);
    sctx.lineTo(6, 10);
    sctx.lineTo(0, 8);
    sctx.lineTo(6, 6);
    sctx.closePath();
    sctx.fill();
    this.textures.addCanvas('particle_star', starCanvas);

    // Sonic wave
    const waveCanvas = document.createElement('canvas');
    waveCanvas.width = 32;
    waveCanvas.height = 32;
    const wctx = waveCanvas.getContext('2d')!;
    wctx.strokeStyle = '#00ffff';
    wctx.lineWidth = 3;
    wctx.beginPath();
    wctx.arc(16, 16, 12, -Math.PI / 3, Math.PI / 3);
    wctx.stroke();
    this.textures.addCanvas('projectile_wave', waveCanvas);
  }

  // --- UI & CARDS ---

  private generateUITextures() {
    // 1. Cards
    ALL_CARDS.forEach((card) => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 76;
      const ctx = canvas.getContext('2d')!;

      ctx.fillStyle = '#141226';
      ctx.fillRect(0, 0, 64, 76);
      ctx.strokeStyle = hexToString(card.previewColor);
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, 60, 72);

      // Cost badge
      ctx.fillStyle = '#ffaa00';
      ctx.beginPath();
      ctx.arc(14, 14, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(`${card.cost}`, 10, 18);

      ctx.fillStyle = '#aaaaaa';
      ctx.font = '7px sans-serif';
      ctx.fillText(card.category.toUpperCase(), 28, 14);

      let emoji = '💃';
      if (card.id === UnitType.RITMISTA) emoji = '🥁';
      if (card.id === UnitType.BAIANA) emoji = '⚪';
      if (card.id === UnitType.MESTRE_SALA) emoji = '👑';
      if (card.id === UnitType.COMISSAO_FRENTE) emoji = '🎭';
      if (card.id === UnitType.CARRO_ALEGORICO) emoji = '🚛';

      ctx.font = '24px sans-serif';
      ctx.fillText(emoji, 18, 48);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 7px sans-serif';
      ctx.fillText(card.name.substring(0, 11), 6, 66);

      this.textures.addCanvas(card.iconTexture, canvas);
    });

    // 2. Crown Icon
    const crownCanvas = document.createElement('canvas');
    crownCanvas.width = 24;
    crownCanvas.height = 24;
    const crctx = crownCanvas.getContext('2d')!;
    crctx.fillStyle = '#ffd700';
    crctx.beginPath();
    crctx.moveTo(3, 20);
    crctx.lineTo(21, 20);
    crctx.lineTo(21, 8);
    crctx.lineTo(16, 14);
    crctx.lineTo(12, 4);
    crctx.lineTo(8, 14);
    crctx.lineTo(3, 8);
    crctx.closePath();
    crctx.fill();
    crctx.strokeStyle = '#b8860b';
    crctx.lineWidth = 1.5;
    crctx.stroke();
    this.textures.addCanvas('ui_crown', crownCanvas);

    // Empty Crown Slot
    const crownEmptyCanvas = document.createElement('canvas');
    crownEmptyCanvas.width = 24;
    crownEmptyCanvas.height = 24;
    const erecttx = crownEmptyCanvas.getContext('2d')!;
    erecttx.strokeStyle = '#555566';
    erecttx.lineWidth = 2;
    erecttx.beginPath();
    erecttx.moveTo(3, 20);
    erecttx.lineTo(21, 20);
    erecttx.lineTo(21, 8);
    erecttx.lineTo(16, 14);
    erecttx.lineTo(12, 4);
    erecttx.lineTo(8, 14);
    erecttx.lineTo(3, 8);
    erecttx.closePath();
    erecttx.stroke();
    this.textures.addCanvas('ui_crown_empty', crownEmptyCanvas);

    // 3. Cursor
    const cursorCanvas = document.createElement('canvas');
    cursorCanvas.width = 48;
    cursorCanvas.height = 48;
    const cctx = cursorCanvas.getContext('2d')!;
    cctx.strokeStyle = '#ffffff';
    cctx.lineWidth = 3;
    cctx.strokeRect(4, 4, 40, 40);
    this.textures.addCanvas('ui_cursor', cursorCanvas);
  }

  private createAllAnimations() {
    [1, 2].forEach((playerId) => {
      this.anims.create({
        key: `passista_dance_p${playerId}`,
        frames: this.anims.generateFrameNumbers(`passista_p${playerId}`, { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1
      });

      this.anims.create({
        key: `ritmista_play_p${playerId}`,
        frames: this.anims.generateFrameNumbers(`ritmista_p${playerId}`, { start: 0, end: 3 }),
        frameRate: 6,
        repeat: -1
      });

      this.anims.create({
        key: `baiana_spin_p${playerId}`,
        frames: this.anims.generateFrameNumbers(`baiana_p${playerId}`, { start: 0, end: 3 }),
        frameRate: 6,
        repeat: -1
      });

      this.anims.create({
        key: `mestresala_dance_p${playerId}`,
        frames: this.anims.generateFrameNumbers(`mestresala_p${playerId}`, { start: 0, end: 3 }),
        frameRate: 6,
        repeat: -1
      });

      this.anims.create({
        key: `comissao_dance_p${playerId}`,
        frames: this.anims.generateFrameNumbers(`comissao_p${playerId}`, { start: 0, end: 3 }),
        frameRate: 5,
        repeat: -1
      });
    });
  }
}

function hexToString(hex: number): string {
  return '#' + hex.toString(16).padStart(6, '0');
}
