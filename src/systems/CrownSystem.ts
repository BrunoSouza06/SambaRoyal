import { PlayerId } from '../types/game';
import { audioSynthesizer } from '../audio/SoundSynthesizer';

export class CrownSystem {
  private crowns: Record<PlayerId, number> = {
    1: 0,
    2: 0
  };

  private isSuddenDeath = false;
  private onVictoryCallback: (winnerId: PlayerId, reason: string) => void;
  private onCrownsChangedCallback?: (p1Crowns: number, p2Crowns: number) => void;

  constructor(
    onVictory: (winnerId: PlayerId, reason: string) => void,
    onCrownsChanged?: (p1Crowns: number, p2Crowns: number) => void
  ) {
    this.onVictoryCallback = onVictory;
    this.onCrownsChangedCallback = onCrownsChanged;
  }

  public awardCrown(playerId: PlayerId, count = 1, isKingDestroyed = false) {
    this.crowns[playerId] = Math.min(3, this.crowns[playerId] + count);

    if (this.onCrownsChangedCallback) {
      this.onCrownsChangedCallback(this.crowns[1], this.crowns[2]);
    }

    // King Tower destroyed -> Immediate 3-Crown Knockout Victory!
    if (isKingDestroyed || this.crowns[playerId] >= 3) {
      this.crowns[playerId] = 3;
      this.onVictoryCallback(playerId, 'Destruição do Carro Abre-Alas! (Nocaute 3 Coroas)');
      return;
    }

    // Sudden Death Golden Goal -> First structure destroyed ends match immediately
    if (this.isSuddenDeath) {
      this.onVictoryCallback(playerId, 'Vitória na Morte Súbita!');
      return;
    }

    // Standard intensity ramp up when towers fall
    const totalCrowns = this.crowns[1] + this.crowns[2];
    if (totalCrowns >= 2) {
      audioSynthesizer.setIntensity('frenzy');
    } else if (totalCrowns >= 1) {
      audioSynthesizer.setIntensity('combat');
    }
  }

  public getCrowns(playerId: PlayerId): number {
    return this.crowns[playerId];
  }

  public setSuddenDeath(enabled: boolean) {
    this.isSuddenDeath = enabled;
  }

  public getIsSuddenDeath(): boolean {
    return this.isSuddenDeath;
  }

  public reset() {
    this.crowns[1] = 0;
    this.crowns[2] = 0;
    this.isSuddenDeath = false;
    audioSynthesizer.setIntensity('normal');
  }
}
