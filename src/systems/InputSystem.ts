import Phaser from 'phaser';
import { PlayerId, LaneIndex } from '../types/game';
import { DeckSystem } from './DeckSystem';

export interface PlayerCursorState {
  laneIndex: LaneIndex;
}

export class InputSystem {
  private scene: Phaser.Scene;
  private deckSystem: DeckSystem;
  private onDeployCallback: (playerId: PlayerId, laneIndex: LaneIndex) => void;

  public cursorStates: Record<PlayerId, PlayerCursorState> = {
    1: { laneIndex: 0 },
    2: { laneIndex: 0 }
  };

  // Keyboard keys
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;

  private keyUp!: Phaser.Input.Keyboard.Key;
  private keyLeft!: Phaser.Input.Keyboard.Key;
  private keyDown!: Phaser.Input.Keyboard.Key;
  private keyRight!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;

  // Visual reticles / cursors
  private reticleP1!: Phaser.GameObjects.Rectangle;
  private reticleP2!: Phaser.GameObjects.Rectangle;

  // 2 Lane Y positions: Pista Norte (190), Pista Sul (390)
  public static readonly LANE_Y_POSITIONS: number[] = [190, 390];

  constructor(
    scene: Phaser.Scene,
    deckSystem: DeckSystem,
    onDeploy: (playerId: PlayerId, laneIndex: LaneIndex) => void
  ) {
    this.scene = scene;
    this.deckSystem = deckSystem;
    this.onDeployCallback = onDeploy;

    this.setupKeys();
    this.setupVisualReticles();
  }

  private setupKeys() {
    if (!this.scene.input.keyboard) return;

    // Player 1 Keys
    this.keyW = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyA = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyS = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyD = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keySpace = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Player 2 Keys
    this.keyUp = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.keyLeft = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
    this.keyDown = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    this.keyRight = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
    this.keyEnter = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    // Key Down listeners for P1
    this.keyA.on('down', () => {
      this.deckSystem.selectPrev(1);
    });

    this.keyD.on('down', () => {
      this.deckSystem.selectNext(1);
    });

    this.keyW.on('down', () => {
      this.cursorStates[1].laneIndex = 0;
      this.updateReticlePositions();
    });

    this.keyS.on('down', () => {
      this.cursorStates[1].laneIndex = 1;
      this.updateReticlePositions();
    });

    this.keySpace.on('down', () => {
      this.onDeployCallback(1, this.cursorStates[1].laneIndex);
    });

    // Key Down listeners for P2
    this.keyLeft.on('down', () => {
      this.deckSystem.selectPrev(2);
    });

    this.keyRight.on('down', () => {
      this.deckSystem.selectNext(2);
    });

    this.keyUp.on('down', () => {
      this.cursorStates[2].laneIndex = 0;
      this.updateReticlePositions();
    });

    this.keyDown.on('down', () => {
      this.cursorStates[2].laneIndex = 1;
      this.updateReticlePositions();
    });

    this.keyEnter.on('down', () => {
      this.onDeployCallback(2, this.cursorStates[2].laneIndex);
    });
  }

  private setupVisualReticles() {
    // P1 spawn indicator (Left side of avenue, X = 160)
    this.reticleP1 = this.scene.add.rectangle(160, InputSystem.LANE_Y_POSITIONS[0], 75, 75)
      .setStrokeStyle(3, 0x2962ff, 0.9)
      .setFillStyle(0x7c4dff, 0.25)
      .setDepth(15);

    // P2 spawn indicator (Right side of avenue, X = 1120)
    this.reticleP2 = this.scene.add.rectangle(1120, InputSystem.LANE_Y_POSITIONS[0], 75, 75)
      .setStrokeStyle(3, 0xd50000, 0.9)
      .setFillStyle(0xffab00, 0.25)
      .setDepth(15);

    // Gentle pulsing animation for reticles
    this.scene.tweens.add({
      targets: [this.reticleP1, this.reticleP2],
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  public updateReticlePositions() {
    if (this.reticleP1) {
      this.reticleP1.y = InputSystem.LANE_Y_POSITIONS[this.cursorStates[1].laneIndex];
    }
    if (this.reticleP2) {
      this.reticleP2.y = InputSystem.LANE_Y_POSITIONS[this.cursorStates[2].laneIndex];
    }
  }

  public getLaneY(laneIndex: LaneIndex): number {
    return InputSystem.LANE_Y_POSITIONS[laneIndex];
  }

  public destroy() {
    if (this.reticleP1) this.reticleP1.destroy();
    if (this.reticleP2) this.reticleP2.destroy();
  }
}
