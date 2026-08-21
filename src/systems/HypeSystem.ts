import { PlayerId } from '../types/game';
import { audioSynthesizer } from '../audio/SoundSynthesizer';

export type CrowdExcitement = 'calm' | 'dancing' | 'cheering' | 'frenzy';

export class HypeSystem {
  private hype: Record<PlayerId, number> = {
    1: 0,
    2: 0
  };

  private maxHype = 100;
  private onVictoryCallback: (winnerId: PlayerId, reason: string) => void;
  private onHypeChangedCallback?: (p1Hype: number, p2Hype: number) => void;

  constructor(
    onVictory: (winnerId: PlayerId, reason: string) => void,
    onHypeChanged?: (p1Hype: number, p2Hype: number) => void
  ) {
    this.onVictoryCallback = onVictory;
    this.onHypeChangedCallback = onHypeChanged;
  }

  public addHype(playerId: PlayerId, amount: number) {
    this.hype[playerId] = Math.min(this.maxHype, this.hype[playerId] + amount);

    if (this.onHypeChangedCallback) {
      this.onHypeChangedCallback(this.hype[1], this.hype[2]);
    }

    // Check audio intensity upgrade
    const highestHype = Math.max(this.hype[1], this.hype[2]);
    if (highestHype >= 75) {
      audioSynthesizer.setIntensity('frenzy');
    } else if (highestHype >= 35) {
      audioSynthesizer.setIntensity('combat');
    }

    // Check Victory
    if (this.hype[playerId] >= this.maxHype) {
      this.onVictoryCallback(playerId, 'Hype da Avenida atingiu 100%!');
    }
  }

  public getHype(playerId: PlayerId): number {
    return this.hype[playerId];
  }

  public getCrowdExcitement(): CrowdExcitement {
    const highest = Math.max(this.hype[1], this.hype[2]);
    if (highest >= 75) return 'frenzy';
    if (highest >= 50) return 'cheering';
    if (highest >= 25) return 'dancing';
    return 'calm';
  }

  public reset() {
    this.hype[1] = 0;
    this.hype[2] = 0;
    audioSynthesizer.setIntensity('normal');
  }
}
