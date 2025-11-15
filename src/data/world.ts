import { NPC, WorldZone } from '../types';

export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1600;

export const WORLD_ZONES: WorldZone[] = [
    {
        id: 'starting_village',
        name: 'Starting Village',
        bounds: { x: 100, y: 100, width: 400, height: 400 },
        theme: 'village'
    },
    {
        id: 'grass_fields',
        name: 'Grass Fields',
        bounds: { x: 500, y: 100, width: 600, height: 500 },
        theme: 'grass'
    },
    {
        id: 'demon_mountain',
        name: 'Demon Slayer Mountain',
        bounds: { x: 1200, y: 100, width: 500, height: 600 },
        theme: 'mountain'
    },
    {
        id: 'ninja_forest',
        name: 'Hidden Leaf Forest',
        bounds: { x: 100, y: 700, width: 600, height: 500 },
        theme: 'forest'
    },
    {
        id: 'pirate_beach',
        name: 'Grand Line Beach',
        bounds: { x: 1200, y: 800, width: 700, height: 500 },
        theme: 'beach'
    }
];

export const NPCS: NPC[] = [
    {
        id: 'gacha_master',
        name: 'Gacha Master',
        type: 'gacha',
        position: { x: 250, y: 200 },
        dialogue: 'Try your luck! Roll for powerful anime characters!'
    },
    {
        id: 'pet_shop_owner',
        name: 'Pet Shop Owner',
        type: 'pet_shop',
        position: { x: 350, y: 200 },
        dialogue: 'Hatch your eggs here to get powerful pets!'
    },
    {
        id: 'healer',
        name: 'Village Healer',
        type: 'healer',
        position: { x: 300, y: 300 },
        dialogue: 'Rest up, warrior! I\'ll restore your strength.'
    },
    {
        id: 'trainer_tanjiro',
        name: 'Tanjiro (Trainer)',
        type: 'trainer',
        position: { x: 1400, y: 300 },
        dialogue: 'Face me in battle! Water Breathing techniques await!',
        characterId: 'tanjiro'
    },
    {
        id: 'trainer_nezuko',
        name: 'Nezuko (Trainer)',
        type: 'trainer',
        position: { x: 1500, y: 400 },
        dialogue: 'Mmmph! (Let\'s battle!)',
        characterId: 'nezuko'
    },
    {
        id: 'trainer_naruto',
        name: 'Naruto (Trainer)',
        type: 'trainer',
        position: { x: 300, y: 900 },
        dialogue: 'Believe it! Fight me to test your ninja way!',
        characterId: 'naruto'
    },
    {
        id: 'trainer_sasuke',
        name: 'Sasuke (Trainer)',
        type: 'trainer',
        position: { x: 500, y: 1000 },
        dialogue: 'Hmph. Show me your power.',
        characterId: 'sasuke'
    },
    {
        id: 'trainer_luffy',
        name: 'Luffy (Trainer)',
        type: 'trainer',
        position: { x: 1500, y: 1000 },
        dialogue: 'I\'m gonna be King of the Pirates! Let\'s fight!',
        characterId: 'luffy'
    },
    {
        id: 'trainer_zoro',
        name: 'Zoro (Trainer)',
        type: 'trainer',
        position: { x: 1600, y: 1100 },
        dialogue: 'Three sword style! Come at me!',
        characterId: 'zoro'
    },
    {
        id: 'shop_keeper',
        name: 'Item Shop',
        type: 'shop',
        position: { x: 400, y: 300 },
        dialogue: 'Welcome! (Shop coming soon!)'
    }
];

export function getNPCAtPosition(x: number, y: number, radius: number = 50): NPC | null {
    for (const npc of NPCS) {
        const distance = Math.sqrt(
            Math.pow(npc.position.x - x, 2) + Math.pow(npc.position.y - y, 2)
        );
        if (distance < radius) {
            return npc;
        }
    }
    return null;
}

export function getZoneAtPosition(x: number, y: number): WorldZone | null {
    for (const zone of WORLD_ZONES) {
        if (x >= zone.bounds.x && x <= zone.bounds.x + zone.bounds.width &&
            y >= zone.bounds.y && y <= zone.bounds.y + zone.bounds.height) {
            return zone;
        }
    }
    return null;
}
