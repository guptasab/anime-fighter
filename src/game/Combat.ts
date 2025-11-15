import { Character, BattleState, CharacterStats } from '../types';
import { getRandomCharacter } from '../data/characters';

export class CombatEngine {
    private battle: BattleState | null = null;

    startBattle(playerCharacter: Character, petBonuses: any): BattleState {
        const enemyCharacter = getRandomCharacter();

        // Apply pet bonuses to player character
        const playerStats: CharacterStats = {
            hp: playerCharacter.stats.hp + petBonuses.hpBonus,
            attack: playerCharacter.stats.attack + petBonuses.attackBonus,
            defense: playerCharacter.stats.defense + petBonuses.defenseBonus,
            speed: playerCharacter.stats.speed + petBonuses.speedBonus
        };

        const playerMaxHP = playerStats.hp;
        const enemyMaxHP = enemyCharacter.stats.hp;

        // Determine who goes first based on speed
        const playerGoesFirst = playerStats.speed >= enemyCharacter.stats.speed;

        this.battle = {
            playerCharacter: { ...playerCharacter, stats: playerStats },
            enemyCharacter,
            playerHP: playerMaxHP,
            enemyHP: enemyMaxHP,
            playerMaxHP,
            enemyMaxHP,
            turn: playerGoesFirst ? 'player' : 'enemy',
            playerDefending: false,
            enemyDefending: false,
            abilityAvailable: true,
            battleLog: [`Battle started! ${playerCharacter.name} vs ${enemyCharacter.name}`]
        };

        return this.battle;
    }

    getBattleState(): BattleState | null {
        return this.battle;
    }

    playerAttack(): string | null {
        if (!this.battle || this.battle.turn !== 'player') return null;

        const damage = this.calculateDamage(
            this.battle.playerCharacter.stats.attack,
            this.battle.enemyCharacter.stats.defense,
            this.battle.enemyDefending
        );

        this.battle.enemyHP = Math.max(0, this.battle.enemyHP - damage);
        this.battle.playerDefending = false;

        const logMessage = `${this.battle.playerCharacter.name} attacks for ${damage} damage!`;
        this.battle.battleLog.push(logMessage);

        if (this.battle.enemyHP <= 0) {
            this.battle.battleLog.push(`${this.battle.enemyCharacter.name} has been defeated!`);
            return 'player_win';
        }

        this.battle.turn = 'enemy';
        setTimeout(() => this.enemyTurn(), 1000);

        return logMessage;
    }

    playerSpecialAbility(): string | null {
        if (!this.battle || this.battle.turn !== 'player' || !this.battle.abilityAvailable) {
            return null;
        }

        const ability = this.battle.playerCharacter.ability;
        let damage = ability.damage;

        // Reduce damage if enemy is defending
        if (this.battle.enemyDefending) {
            damage = Math.floor(damage * 0.5);
        }

        this.battle.enemyHP = Math.max(0, this.battle.enemyHP - damage);
        this.battle.playerDefending = false;
        this.battle.abilityAvailable = false;

        const logMessage = `${this.battle.playerCharacter.name} uses ${ability.name} for ${damage} damage!`;
        this.battle.battleLog.push(logMessage);

        if (this.battle.enemyHP <= 0) {
            this.battle.battleLog.push(`${this.battle.enemyCharacter.name} has been defeated!`);
            return 'player_win';
        }

        this.battle.turn = 'enemy';
        setTimeout(() => this.enemyTurn(), 1000);

        return logMessage;
    }

    playerDefend(): string | null {
        if (!this.battle || this.battle.turn !== 'player') return null;

        this.battle.playerDefending = true;
        const logMessage = `${this.battle.playerCharacter.name} takes a defensive stance!`;
        this.battle.battleLog.push(logMessage);

        this.battle.turn = 'enemy';
        setTimeout(() => this.enemyTurn(), 1000);

        return logMessage;
    }

    private enemyTurn(): void {
        if (!this.battle || this.battle.turn !== 'enemy') return;

        // Simple AI: 70% attack, 20% special, 10% defend
        const action = Math.random();
        let damage = 0;
        let logMessage = '';

        if (action < 0.7) {
            // Normal attack
            damage = this.calculateDamage(
                this.battle.enemyCharacter.stats.attack,
                this.battle.playerCharacter.stats.defense,
                this.battle.playerDefending
            );
            this.battle.playerHP = Math.max(0, this.battle.playerHP - damage);
            logMessage = `${this.battle.enemyCharacter.name} attacks for ${damage} damage!`;
        } else if (action < 0.9) {
            // Special ability
            damage = this.battle.enemyCharacter.ability.damage;
            if (this.battle.playerDefending) {
                damage = Math.floor(damage * 0.5);
            }
            this.battle.playerHP = Math.max(0, this.battle.playerHP - damage);
            logMessage = `${this.battle.enemyCharacter.name} uses ${this.battle.enemyCharacter.ability.name} for ${damage} damage!`;
        } else {
            // Defend
            this.battle.enemyDefending = true;
            logMessage = `${this.battle.enemyCharacter.name} takes a defensive stance!`;
        }

        this.battle.battleLog.push(logMessage);
        this.battle.playerDefending = false;

        if (this.battle.playerHP <= 0) {
            this.battle.battleLog.push(`${this.battle.playerCharacter.name} has been defeated!`);
            return;
        }

        this.battle.turn = 'player';
    }

    private calculateDamage(attack: number, defense: number, defending: boolean): number {
        let damage = Math.max(1, attack - Math.floor(defense * 0.5));

        if (defending) {
            damage = Math.floor(damage * 0.5);
        }

        // Add some randomness (±20%)
        const variance = 0.8 + Math.random() * 0.4;
        damage = Math.floor(damage * variance);

        return Math.max(1, damage);
    }

    isBattleOver(): { isOver: boolean; winner: 'player' | 'enemy' | null } {
        if (!this.battle) {
            return { isOver: false, winner: null };
        }

        if (this.battle.playerHP <= 0) {
            return { isOver: true, winner: 'enemy' };
        }

        if (this.battle.enemyHP <= 0) {
            return { isOver: true, winner: 'player' };
        }

        return { isOver: false, winner: null };
    }

    endBattle(): void {
        this.battle = null;
    }
}
