import { Pet, Rarity } from '../types';

export const PETS: Pet[] = [
    {
        id: 'phoenix',
        name: 'Phoenix',
        type: 'Legendary Bird',
        rarity: Rarity.LEGENDARY,
        powerBonus: {
            hpBonus: 50,
            attackBonus: 15,
            defenseBonus: 10,
            speedBonus: 12
        }
    },
    {
        id: 'dragon',
        name: 'Dragon',
        type: 'Mythical Beast',
        rarity: Rarity.LEGENDARY,
        powerBonus: {
            hpBonus: 40,
            attackBonus: 20,
            defenseBonus: 15,
            speedBonus: 8
        }
    },
    {
        id: 'kitsune',
        name: 'Nine-Tailed Fox',
        type: 'Spirit Fox',
        rarity: Rarity.EPIC,
        powerBonus: {
            hpBonus: 30,
            attackBonus: 12,
            defenseBonus: 8,
            speedBonus: 15
        }
    },
    {
        id: 'tiger',
        name: 'White Tiger',
        type: 'Sacred Beast',
        rarity: Rarity.EPIC,
        powerBonus: {
            hpBonus: 25,
            attackBonus: 14,
            defenseBonus: 10,
            speedBonus: 10
        }
    },
    {
        id: 'hawk',
        name: 'Sky Hawk',
        type: 'Flying Beast',
        rarity: Rarity.RARE,
        powerBonus: {
            hpBonus: 15,
            attackBonus: 8,
            defenseBonus: 5,
            speedBonus: 12
        }
    },
    {
        id: 'wolf',
        name: 'Shadow Wolf',
        type: 'Dark Beast',
        rarity: Rarity.RARE,
        powerBonus: {
            hpBonus: 20,
            attackBonus: 10,
            defenseBonus: 8,
            speedBonus: 8
        }
    },
    {
        id: 'cat',
        name: 'Lucky Cat',
        type: 'Fortune Beast',
        rarity: Rarity.COMMON,
        powerBonus: {
            hpBonus: 10,
            attackBonus: 5,
            defenseBonus: 3,
            speedBonus: 7
        }
    },
    {
        id: 'rabbit',
        name: 'Spirit Rabbit',
        type: 'Swift Beast',
        rarity: Rarity.COMMON,
        powerBonus: {
            hpBonus: 8,
            attackBonus: 4,
            defenseBonus: 4,
            speedBonus: 10
        }
    }
];

export function getPetById(id: string): Pet | undefined {
    return PETS.find(pet => pet.id === id);
}

export function hatchRandomPet(): Pet {
    const rand = Math.random();
    let filteredPets: Pet[];

    // Rarity weights: Common 50%, Rare 30%, Epic 15%, Legendary 5%
    if (rand < 0.05) {
        filteredPets = PETS.filter(p => p.rarity === Rarity.LEGENDARY);
    } else if (rand < 0.20) {
        filteredPets = PETS.filter(p => p.rarity === Rarity.EPIC);
    } else if (rand < 0.50) {
        filteredPets = PETS.filter(p => p.rarity === Rarity.RARE);
    } else {
        filteredPets = PETS.filter(p => p.rarity === Rarity.COMMON);
    }

    return filteredPets[Math.floor(Math.random() * filteredPets.length)];
}
