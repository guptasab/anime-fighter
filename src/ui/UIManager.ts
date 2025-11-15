import { GameStateManager } from '../game/GameState';
import { CombatEngine } from '../game/Combat';
import { getRandomCharacter } from '../data/characters';
import { hatchRandomPet } from '../data/pets';

export class UIManager {
    private gameState: GameStateManager;
    private combat: CombatEngine;
    private currentScreen: string = 'main-menu';

    constructor(gameState: GameStateManager, combat: CombatEngine) {
        this.gameState = gameState;
        this.combat = combat;
        this.initializeEventListeners();
        this.updateUI();
    }

    private initializeEventListeners(): void {
        // Main menu buttons
        document.getElementById('btn-my-characters')?.addEventListener('click', () => {
            this.showScreen('character-screen');
            this.renderCharacterList();
        });

        document.getElementById('btn-gacha')?.addEventListener('click', () => {
            this.showScreen('gacha-screen');
        });

        document.getElementById('btn-pet-store')?.addEventListener('click', () => {
            this.showScreen('pet-store-screen');
            this.renderPetList();
        });

        document.getElementById('btn-arena')?.addEventListener('click', () => {
            if (!this.gameState.getSelectedCharacter()) {
                alert('Please select a character first!');
                return;
            }
            this.showScreen('arena-screen');
            this.startBattle();
        });

        // Gacha button
        document.getElementById('btn-roll-gacha')?.addEventListener('click', () => {
            this.rollGacha();
        });

        // Pet store button
        document.getElementById('btn-hatch-egg')?.addEventListener('click', () => {
            this.hatchEgg();
        });

        // Battle buttons
        document.getElementById('btn-attack')?.addEventListener('click', () => {
            this.performAttack();
        });

        document.getElementById('btn-special')?.addEventListener('click', () => {
            this.performSpecialAbility();
        });

        document.getElementById('btn-defend')?.addEventListener('click', () => {
            this.performDefend();
        });

        // Battle result modal
        document.getElementById('btn-continue')?.addEventListener('click', () => {
            this.closeBattleResult();
        });

        // Back buttons
        document.querySelectorAll('.back-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showScreen('main-menu');
            });
        });
    }

    private showScreen(screenId: string): void {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('active');
            this.currentScreen = screenId;
        }
    }

    private updateUI(): void {
        const player = this.gameState.getPlayer();

        // Update header stats
        const levelEl = document.getElementById('player-level');
        const killsEl = document.getElementById('player-kills');
        const eggsEl = document.getElementById('player-eggs');

        if (levelEl) levelEl.textContent = `Level: ${player.level}`;
        if (killsEl) killsEl.textContent = `Kills: ${player.kills}`;
        if (eggsEl) eggsEl.textContent = `Eggs: ${player.eggs}`;

        // Update current character display
        const currentChar = this.gameState.getSelectedCharacter();
        const charInfoEl = document.getElementById('current-char-info');

        if (charInfoEl) {
            if (currentChar) {
                charInfoEl.innerHTML = `
                    <strong>${currentChar.name}</strong> (${currentChar.series})<br>
                    ATK: ${currentChar.stats.attack} | DEF: ${currentChar.stats.defense} | SPD: ${currentChar.stats.speed}
                `;
            } else {
                charInfoEl.textContent = 'No character selected';
            }
        }
    }

    private renderCharacterList(): void {
        const container = document.getElementById('character-list');
        if (!container) return;

        const ownedCharacters = this.gameState.getOwnedCharacters();
        const selectedId = this.gameState.getPlayer().selectedCharacterId;

        if (ownedCharacters.length === 0) {
            container.innerHTML = '<p>No characters yet. Try the gacha!</p>';
            return;
        }

        container.innerHTML = '';

        ownedCharacters.forEach(char => {
            const card = document.createElement('div');
            card.className = `character-card ${char.id === selectedId ? 'selected' : ''}`;
            card.innerHTML = `
                <h4>${char.name}</h4>
                <span class="rarity rarity-${char.rarity}">${char.rarity.toUpperCase()}</span>
                <p>${char.series}</p>
                <p><strong>${char.ability.name}</strong></p>
                <p>HP: ${char.stats.hp} | ATK: ${char.stats.attack}</p>
                <p>DEF: ${char.stats.defense} | SPD: ${char.stats.speed}</p>
            `;

            card.addEventListener('click', () => {
                this.gameState.selectCharacter(char.id);
                this.renderCharacterList();
                this.updateUI();
            });

            container.appendChild(card);
        });
    }

    private rollGacha(): void {
        const resultEl = document.getElementById('gacha-result');
        if (!resultEl) return;

        const newCharacter = getRandomCharacter();
        const isNew = this.gameState.addCharacter(newCharacter.id);

        resultEl.innerHTML = `
            <div class="result-card">
                <h3>${isNew ? 'NEW!' : 'DUPLICATE'}</h3>
                <h2>${newCharacter.name}</h2>
                <span class="rarity rarity-${newCharacter.rarity}">${newCharacter.rarity.toUpperCase()}</span>
                <p>${newCharacter.series}</p>
                <p><strong>${newCharacter.ability.name}</strong></p>
                <p>${newCharacter.ability.description}</p>
            </div>
        `;

        this.updateUI();
    }

    private renderPetList(): void {
        const container = document.getElementById('pet-list');
        if (!container) return;

        const ownedPets = this.gameState.getOwnedPets();
        const equippedIds = this.gameState.getPlayer().equippedPets;

        if (ownedPets.length === 0) {
            container.innerHTML = '<p>No pets yet. Hatch some eggs!</p>';
            return;
        }

        container.innerHTML = '';

        ownedPets.forEach(pet => {
            const isEquipped = equippedIds.includes(pet.id);
            const card = document.createElement('div');
            card.className = `pet-card ${isEquipped ? 'selected' : ''}`;
            card.innerHTML = `
                <h4>${pet.name}</h4>
                <span class="rarity rarity-${pet.rarity}">${pet.rarity.toUpperCase()}</span>
                <p>${pet.type}</p>
                <p><small>HP: +${pet.powerBonus.hpBonus} | ATK: +${pet.powerBonus.attackBonus}</small></p>
                <p><small>DEF: +${pet.powerBonus.defenseBonus} | SPD: +${pet.powerBonus.speedBonus}</small></p>
                <p>${isEquipped ? '✓ EQUIPPED' : 'Click to equip'}</p>
            `;

            card.addEventListener('click', () => {
                if (isEquipped) {
                    this.gameState.unequipPet(pet.id);
                } else {
                    if (!this.gameState.equipPet(pet.id)) {
                        alert('Maximum 3 pets can be equipped!');
                    }
                }
                this.renderPetList();
            });

            container.appendChild(card);
        });
    }

    private hatchEgg(): void {
        const resultEl = document.getElementById('hatch-result');
        if (!resultEl) return;

        if (!this.gameState.useEgg()) {
            resultEl.innerHTML = '<p style="color: #ff6b6b;">Not enough eggs! Win battles to earn eggs.</p>';
            return;
        }

        const newPet = hatchRandomPet();
        this.gameState.addPet(newPet.id);

        resultEl.innerHTML = `
            <div class="result-card">
                <h3>HATCHED!</h3>
                <h2>${newPet.name}</h2>
                <span class="rarity rarity-${newPet.rarity}">${newPet.rarity.toUpperCase()}</span>
                <p>${newPet.type}</p>
                <p><small>HP: +${newPet.powerBonus.hpBonus} | ATK: +${newPet.powerBonus.attackBonus}</small></p>
                <p><small>DEF: +${newPet.powerBonus.defenseBonus} | SPD: +${newPet.powerBonus.speedBonus}</small></p>
            </div>
        `;

        this.updateUI();
        this.renderPetList();
    }

    private startBattle(): void {
        const playerChar = this.gameState.getSelectedCharacter();
        if (!playerChar) {
            alert('No character selected!');
            return;
        }

        const petBonuses = this.gameState.getTotalPetBonuses();
        const battleState = this.combat.startBattle(playerChar, petBonuses);

        this.renderBattleUI(battleState);
        this.enableBattleButtons();
    }

    private renderBattleUI(battleState: any): void {
        // Player
        document.getElementById('player-char-name')!.textContent = battleState.playerCharacter.name;
        document.getElementById('player-char-stats')!.textContent =
            `ATK: ${battleState.playerCharacter.stats.attack} | DEF: ${battleState.playerCharacter.stats.defense}`;

        // Enemy
        document.getElementById('enemy-char-name')!.textContent = battleState.enemyCharacter.name;
        document.getElementById('enemy-char-stats')!.textContent =
            `ATK: ${battleState.enemyCharacter.stats.attack} | DEF: ${battleState.enemyCharacter.stats.defense}`;

        this.updateBattleHP();
        this.updateBattleLog();
    }

    private updateBattleHP(): void {
        const battleState = this.combat.getBattleState();
        if (!battleState) return;

        // Player HP
        const playerHPPercent = (battleState.playerHP / battleState.playerMaxHP) * 100;
        document.getElementById('player-health')!.style.width = `${playerHPPercent}%`;
        document.getElementById('player-hp-text')!.textContent =
            `HP: ${battleState.playerHP}/${battleState.playerMaxHP}`;

        // Enemy HP
        const enemyHPPercent = (battleState.enemyHP / battleState.enemyMaxHP) * 100;
        document.getElementById('enemy-health')!.style.width = `${enemyHPPercent}%`;
        document.getElementById('enemy-hp-text')!.textContent =
            `HP: ${battleState.enemyHP}/${battleState.enemyMaxHP}`;
    }

    private updateBattleLog(): void {
        const battleState = this.combat.getBattleState();
        if (!battleState) return;

        const logEl = document.getElementById('battle-log');
        if (!logEl) return;

        const lastFiveMessages = battleState.battleLog.slice(-5);
        logEl.innerHTML = lastFiveMessages.map(msg =>
            `<div class="log-entry">${msg}</div>`
        ).join('');

        logEl.scrollTop = logEl.scrollHeight;
    }

    private performAttack(): void {
        const result = this.combat.playerAttack();
        if (!result) return;

        this.disableBattleButtons();
        this.updateBattleHP();
        this.updateBattleLog();

        if (result === 'player_win') {
            this.handleBattleEnd('player');
        } else {
            setTimeout(() => {
                this.checkBattleStatus();
            }, 1500);
        }
    }

    private performSpecialAbility(): void {
        const result = this.combat.playerSpecialAbility();
        if (!result) {
            alert('Special ability not available!');
            return;
        }

        document.getElementById('btn-special')!.setAttribute('disabled', 'true');
        this.disableBattleButtons();
        this.updateBattleHP();
        this.updateBattleLog();

        if (result === 'player_win') {
            this.handleBattleEnd('player');
        } else {
            setTimeout(() => {
                this.checkBattleStatus();
            }, 1500);
        }
    }

    private performDefend(): void {
        const result = this.combat.playerDefend();
        if (!result) return;

        this.disableBattleButtons();
        this.updateBattleLog();

        setTimeout(() => {
            this.checkBattleStatus();
        }, 1500);
    }

    private checkBattleStatus(): void {
        const { isOver, winner } = this.combat.isBattleOver();

        if (isOver && winner) {
            this.handleBattleEnd(winner);
        } else {
            this.enableBattleButtons();
            this.updateBattleHP();
            this.updateBattleLog();
        }
    }

    private handleBattleEnd(winner: 'player' | 'enemy'): void {
        if (winner === 'player') {
            this.gameState.addKill();
        }

        this.showBattleResult(winner);
        this.combat.endBattle();
        this.updateUI();
    }

    private showBattleResult(winner: 'player' | 'enemy'): void {
        const modal = document.getElementById('battle-result-modal');
        const titleEl = document.getElementById('result-title');
        const messageEl = document.getElementById('result-message');

        if (!modal || !titleEl || !messageEl) return;

        if (winner === 'player') {
            titleEl.textContent = '🎉 VICTORY! 🎉';
            titleEl.style.color = '#4ade80';
            messageEl.textContent = 'You won the battle and earned 1 egg!';
        } else {
            titleEl.textContent = '💀 DEFEAT 💀';
            titleEl.style.color = '#ff6b6b';
            messageEl.textContent = 'You were defeated. Train harder and try again!';
        }

        modal.classList.add('active');
    }

    private closeBattleResult(): void {
        const modal = document.getElementById('battle-result-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.showScreen('main-menu');
    }

    private enableBattleButtons(): void {
        ['btn-attack', 'btn-special', 'btn-defend'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.removeAttribute('disabled');
        });
    }

    private disableBattleButtons(): void {
        ['btn-attack', 'btn-special', 'btn-defend'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.setAttribute('disabled', 'true');
        });
    }
}
