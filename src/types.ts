// Core game types and interfaces

export enum Rarity {
    COMMON = 'common',
    RARE = 'rare',
    EPIC = 'epic',
    LEGENDARY = 'legendary'
}

export enum AnimeeSeries {
    DEMON_SLAYER = 'Demon Slayer',
    NARUTO = 'Naruto',
    ONE_PIECE = 'One Piece'
}

export interface Character {
    id: string;
    name: string;
    series: AnimeeSeries;
    rarity: Rarity;
    stats: CharacterStats;
    ability: Ability;
    spriteUrl?: string;
}

export interface CharacterStats {
    hp: number;
    attack: number;
    defense: number;
    speed: number;
}

export interface Ability {
    name: string;
    description: string;
    damage: number;
    cooldown: number;
}

export interface Pet {
    id: string;
    name: string;
    type: string;
    rarity: Rarity;
    powerBonus: PowerBonus;
}

export interface PowerBonus {
    hpBonus: number;
    attackBonus: number;
    defenseBonus: number;
    speedBonus: number;
}

export interface PlayerData {
    level: number;
    experience: number;
    kills: number;
    eggs: number;
    ownedCharacters: string[]; // Character IDs
    selectedCharacterId: string | null;
    ownedPets: string[]; // Pet IDs
    equippedPets: string[]; // Pet IDs (max 3)
    worldPosition: { x: number; y: number };
}

export interface GameState {
    player: PlayerData;
    allCharacters: Character[];
    allPets: Pet[];
}

export interface BattleState {
    playerCharacter: Character;
    enemyCharacter: Character;
    playerHP: number;
    enemyHP: number;
    playerMaxHP: number;
    enemyMaxHP: number;
    turn: 'player' | 'enemy';
    playerDefending: boolean;
    enemyDefending: boolean;
    abilityAvailable: boolean;
    battleLog: string[];
}

// Open World Types
export interface Position {
    x: number;
    y: number;
}

export interface NPC {
    id: string;
    name: string;
    type: 'trainer' | 'shop' | 'gacha' | 'pet_shop' | 'healer';
    position: Position;
    dialogue: string;
    characterId?: string; // For trainers
}

export interface WorldZone {
    id: string;
    name: string;
    bounds: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    theme: 'grass' | 'village' | 'mountain' | 'beach' | 'forest';
}

export interface AnimationFrame {
    x: number;
    y: number;
    width: number;
    height: number;
}

export enum Direction {
    UP = 'up',
    DOWN = 'down',
    LEFT = 'left',
    RIGHT = 'right'
}
