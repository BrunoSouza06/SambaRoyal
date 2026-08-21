export type PlayerId = 1 | 2;

export type LaneIndex = 0 | 1; // 0 = Pista Norte (Superior), 1 = Pista Sul (Inferior)

export enum UnitType {
  PASSISTA = 'passista',
  RITMISTA = 'ritmista',
  BAIANA = 'baiana',
  MESTRE_SALA = 'mestre_sala',
  COMISSAO_FRENTE = 'comissao_frente',
  CARRO_ALEGORICO = 'carro_alegorico'
}

export enum TowerType {
  BATERIA_NORTE = 'bateria_norte',
  BATERIA_SUL = 'bateria_sul',
  CARRO_ABRE_ALAS = 'carro_abre_alas' // King Tower
}

export interface CardData {
  id: UnitType;
  name: string;
  category: 'Ala' | 'Bateria' | 'Defesa' | 'Especial' | 'Pesado';
  cost: number;
  description: string;
  iconTexture: string;
  previewColor: number;
  targetsBuildingsOnly?: boolean;
}

export interface UnitStats {
  maxHp: number;
  damage: number;
  speed: number;
  range: number;
  attackIntervalMs: number;
  cost: number;
  isBateria: boolean;
  targetsBuildingsOnly?: boolean;
}

export const UNIT_CONFIGS: Record<UnitType, UnitStats> = {
  [UnitType.PASSISTA]: {
    maxHp: 90,
    damage: 22,
    speed: 130,
    range: 40,
    attackIntervalMs: 600,
    cost: 1,
    isBateria: false
  },
  [UnitType.RITMISTA]: {
    maxHp: 130,
    damage: 18,
    speed: 75,
    range: 190,
    attackIntervalMs: 850,
    cost: 2,
    isBateria: true
  },
  [UnitType.BAIANA]: {
    maxHp: 320,
    damage: 12,
    speed: 45,
    range: 45,
    attackIntervalMs: 1100,
    cost: 3,
    isBateria: false
  },
  [UnitType.MESTRE_SALA]: {
    maxHp: 190,
    damage: 16,
    speed: 90,
    range: 65,
    attackIntervalMs: 750,
    cost: 4,
    isBateria: false
  },
  [UnitType.COMISSAO_FRENTE]: {
    maxHp: 240,
    damage: 26,
    speed: 70,
    range: 95,
    attackIntervalMs: 1000,
    cost: 5,
    isBateria: false
  },
  [UnitType.CARRO_ALEGORICO]: {
    maxHp: 750,
    damage: 55,
    speed: 35,
    range: 75,
    attackIntervalMs: 1400,
    cost: 7,
    isBateria: false,
    targetsBuildingsOnly: true
  }
};

export const ALL_CARDS: CardData[] = [
  {
    id: UnitType.PASSISTA,
    name: 'Passista',
    category: 'Ala',
    cost: 1,
    description: 'Rápida e ágil. Avança com samba no pé.',
    iconTexture: 'card_passista',
    previewColor: 0x00ffff
  },
  {
    id: UnitType.RITMISTA,
    name: 'Ritmista',
    category: 'Bateria',
    cost: 2,
    description: 'Ataque sonoro à distância. Bateria unida dá buff.',
    iconTexture: 'card_ritmista',
    previewColor: 0xffaa00
  },
  {
    id: UnitType.BAIANA,
    name: 'Baiana',
    category: 'Defesa',
    cost: 3,
    description: 'Tanque resistente. Reduz 25% de dano com a saia.',
    iconTexture: 'card_baiana',
    previewColor: 0xffffff
  },
  {
    id: UnitType.MESTRE_SALA,
    name: 'M. Sala & P. Bandeira',
    category: 'Especial',
    cost: 4,
    description: 'Acelera aliados e lidera as alas com o pavilhão.',
    iconTexture: 'card_mestresala',
    previewColor: 0xe040fb
  },
  {
    id: UnitType.COMISSAO_FRENTE,
    name: 'Comissão de Frente',
    category: 'Especial',
    cost: 5,
    description: 'Apresentação mágica que empurra e atordoa.',
    iconTexture: 'card_comissao',
    previewColor: 0x76ff03
  },
  {
    id: UnitType.CARRO_ALEGORICO,
    name: 'Carro Alegórico',
    category: 'Pesado',
    cost: 7,
    description: 'Win Condition! Foco total nas Torres e Abre-Alas.',
    iconTexture: 'card_carro',
    previewColor: 0xffd700,
    targetsBuildingsOnly: true
  }
];

export interface SchoolTheme {
  id: PlayerId;
  name: string;
  primaryColor: number;
  secondaryColor: number;
  accentColor: number;
  textColor: string;
  bannerName: string;
}

export const SCHOOL_THEMES: Record<PlayerId, SchoolTheme> = {
  1: {
    id: 1,
    name: 'Unidos da Safira',
    primaryColor: 0x2962ff, // Deep Sapphire Blue
    secondaryColor: 0x7c4dff, // Royal Purple
    accentColor: 0xe0e0e0, // Silver
    textColor: '#82b1ff',
    bannerName: 'G.R.E.S. UNIDOS DA SAFIRA'
  },
  2: {
    id: 2,
    name: 'Império Dourado',
    primaryColor: 0xd50000, // Vibrant Red
    secondaryColor: 0xffab00, // Rich Yellow
    accentColor: 0xffd700, // Gold
    textColor: '#ffd54f',
    bannerName: 'G.R.E.S. IMPÉRIO DOURADO'
  }
};
