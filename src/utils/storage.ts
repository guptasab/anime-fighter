import { PlayerData, GameState } from '../types';
import { CHARACTERS } from '../data/characters';
import { PETS } from '../data/pets';

const STORAGE_KEY = 'anime_fighter_save';

export function getDefaultPlayerData(): PlayerData {
    return {
        level: 1,
        experience: 0,
        kills: 0,
        eggs: 0,
        ownedCharacters: [],
        selectedCharacterId: null,
        ownedPets: [],
        equippedPets: [],
        worldPosition: { x: 300, y: 250 } // Start in village
    };
}

export function loadGameState(): GameState {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
        try {
            const parsed = JSON.parse(savedData);
            return {
                player: parsed.player || getDefaultPlayerData(),
                allCharacters: CHARACTERS,
                allPets: PETS
            };
        } catch (error) {
            console.error('Error loading save data:', error);
            return {
                player: getDefaultPlayerData(),
                allCharacters: CHARACTERS,
                allPets: PETS
            };
        }
    }

    return {
        player: getDefaultPlayerData(),
        allCharacters: CHARACTERS,
        allPets: PETS
    };
}

export function saveGameState(gameState: GameState): void {
    try {
        const dataToSave = {
            player: gameState.player
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
        console.error('Error saving game:', error);
    }
}

export function clearSaveData(): void {
    localStorage.removeItem(STORAGE_KEY);
}
