import { GameState, PlayerData, Character, Pet } from '../types';
import { loadGameState, saveGameState, getDefaultPlayerData } from '../utils/storage';
import { getCharacterById } from '../data/characters';
import { getPetById } from '../data/pets';

export class GameStateManager {
    private state: GameState;

    constructor() {
        this.state = loadGameState();

        // Migration: Add worldPosition if it doesn't exist
        if (!this.state.player.worldPosition) {
            this.state.player.worldPosition = { x: 300, y: 250 };
            this.save();
        }
    }

    getState(): GameState {
        return this.state;
    }

    getPlayer(): PlayerData {
        return this.state.player;
    }

    save(): void {
        saveGameState(this.state);
    }

    // Character Management
    addCharacter(characterId: string): boolean {
        if (!this.state.player.ownedCharacters.includes(characterId)) {
            this.state.player.ownedCharacters.push(characterId);

            // If no character is selected, select this one
            if (!this.state.player.selectedCharacterId) {
                this.state.player.selectedCharacterId = characterId;
            }

            this.save();
            return true;
        }
        return false;
    }

    selectCharacter(characterId: string): boolean {
        if (this.state.player.ownedCharacters.includes(characterId)) {
            this.state.player.selectedCharacterId = characterId;
            this.save();
            return true;
        }
        return false;
    }

    getSelectedCharacter(): Character | null {
        if (this.state.player.selectedCharacterId) {
            return getCharacterById(this.state.player.selectedCharacterId) || null;
        }
        return null;
    }

    getOwnedCharacters(): Character[] {
        return this.state.player.ownedCharacters
            .map(id => getCharacterById(id))
            .filter(char => char !== undefined) as Character[];
    }

    // Pet Management
    addPet(petId: string): void {
        if (!this.state.player.ownedPets.includes(petId)) {
            this.state.player.ownedPets.push(petId);
        }
        this.save();
    }

    equipPet(petId: string): boolean {
        if (!this.state.player.ownedPets.includes(petId)) {
            return false;
        }

        if (this.state.player.equippedPets.includes(petId)) {
            return true; // Already equipped
        }

        if (this.state.player.equippedPets.length >= 3) {
            return false; // Max 3 pets equipped
        }

        this.state.player.equippedPets.push(petId);
        this.save();
        return true;
    }

    unequipPet(petId: string): void {
        this.state.player.equippedPets = this.state.player.equippedPets.filter(id => id !== petId);
        this.save();
    }

    getEquippedPets(): Pet[] {
        return this.state.player.equippedPets
            .map(id => getPetById(id))
            .filter(pet => pet !== undefined) as Pet[];
    }

    getOwnedPets(): Pet[] {
        return this.state.player.ownedPets
            .map(id => getPetById(id))
            .filter(pet => pet !== undefined) as Pet[];
    }

    // Calculate total pet bonuses
    getTotalPetBonuses() {
        const equippedPets = this.getEquippedPets();
        return equippedPets.reduce((total, pet) => {
            return {
                hpBonus: total.hpBonus + pet.powerBonus.hpBonus,
                attackBonus: total.attackBonus + pet.powerBonus.attackBonus,
                defenseBonus: total.defenseBonus + pet.powerBonus.defenseBonus,
                speedBonus: total.speedBonus + pet.powerBonus.speedBonus
            };
        }, { hpBonus: 0, attackBonus: 0, defenseBonus: 0, speedBonus: 0 });
    }

    // Eggs and Rewards
    addEggs(amount: number): void {
        this.state.player.eggs += amount;
        this.save();
    }

    useEgg(): boolean {
        if (this.state.player.eggs > 0) {
            this.state.player.eggs--;
            this.save();
            return true;
        }
        return false;
    }

    // Combat Rewards
    addKill(): void {
        this.state.player.kills++;
        this.addEggs(1); // Reward 1 egg per kill
        this.addExperience(50);
        this.save();
    }

    // Experience and Leveling
    addExperience(amount: number): void {
        this.state.player.experience += amount;

        // Level up system: level up every 100 exp
        const expForNextLevel = this.state.player.level * 100;
        if (this.state.player.experience >= expForNextLevel) {
            this.state.player.level++;
            this.state.player.experience = 0;
        }

        this.save();
    }

    // Reset game
    reset(): void {
        this.state.player = getDefaultPlayerData();
        this.save();
    }
}
