import { PlayerId, CardData, ALL_CARDS } from '../types/game';

export class DeckSystem {
  private hands: Record<PlayerId, CardData[]> = {
    1: [],
    2: []
  };

  private drawPiles: Record<PlayerId, CardData[]> = {
    1: [],
    2: []
  };

  private selectedIndices: Record<PlayerId, number> = {
    1: 0,
    2: 0
  };

  constructor() {
    this.reset();
  }

  public reset() {
    [1, 2].forEach((pid) => {
      const id = pid as PlayerId;
      // Shuffle 6 cards
      const fullDeck = Phaser.Utils.Array.Shuffle([...ALL_CARDS]);
      // Hand gets first 4 cards
      this.hands[id] = fullDeck.slice(0, 4);
      // Draw pile gets remaining 2
      this.drawPiles[id] = fullDeck.slice(4);
      this.selectedIndices[id] = 0;
    });
  }

  public getHand(playerId: PlayerId): CardData[] {
    return this.hands[playerId];
  }

  public getSelectedIndex(playerId: PlayerId): number {
    return this.selectedIndices[playerId];
  }

  public getSelectedCard(playerId: PlayerId): CardData {
    return this.hands[playerId][this.selectedIndices[playerId]];
  }

  public selectNext(playerId: PlayerId) {
    this.selectedIndices[playerId] = (this.selectedIndices[playerId] + 1) % this.hands[playerId].length;
  }

  public selectPrev(playerId: PlayerId) {
    this.selectedIndices[playerId] =
      (this.selectedIndices[playerId] - 1 + this.hands[playerId].length) % this.hands[playerId].length;
  }

  public playSelectedCard(playerId: PlayerId): CardData {
    const cardIdx = this.selectedIndices[playerId];
    const playedCard = this.hands[playerId][cardIdx];

    // Cycle card: take one from draw pile to hand, push played card to draw pile
    if (this.drawPiles[playerId].length > 0) {
      const nextCard = this.drawPiles[playerId].shift()!;
      this.hands[playerId][cardIdx] = nextCard;
      this.drawPiles[playerId].push(playedCard);
    }

    return playedCard;
  }
}
