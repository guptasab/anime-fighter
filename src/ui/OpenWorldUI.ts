import { GameStateManager } from '../game/GameState';
import { CombatEngine } from '../game/Combat';
import { WorldManager } from '../world/WorldManager';
import { getRandomCharacter } from '../data/characters';
import { hatchRandomPet } from '../data/pets';
import { NPC } from '../types';
import { getCharacterById } from '../data/characters';

export class OpenWorldUI {
    private gameState: GameStateManager;
    private combat: CombatEngine;
    private worldManager: WorldManager | null = null;
    private currentScreen: string = 'world-screen';

    constructor(gameState: GameStateManager, combat: CombatEngine) {
        this.gameState = gameState;
        this.combat = combat;
        this.initializeWorld();
        this.initializeEventListeners();
        this.updateUI();
    }

    private initializeWorld(): void {
        console.log('🎨 Initializing world canvas...');
        const canvas = document.getElementById('world-canvas') as HTMLCanvasElement;

        if (!canvas) {
            console.error('❌ Canvas not found! DOM might not be ready.');
            return;
        }

        console.log('✅ Canvas found:', canvas);

        this.worldManager = new WorldManager(canvas, this.gameState, (npc) => {
            this.handleNPCInteraction(npc);
        });

        console.log('🚀 Starting world manager...');
        this.worldManager.start();
    }

    private initializeEventListeners(): void {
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

        // NPC modal close
        document.getElementById('btn-close-npc')?.addEventListener('click', () => {
            this.closeNPCModal();
        });

        // Back buttons
        document.querySelectorAll('.back-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showScreen('world-screen');
                if (this.worldManager) {
                    this.worldManager.start();
                }
            });
        });
    }

    private handleNPCInteraction(npc: NPC): void {
        // Pause world
        if (this.worldManager) {
            this.worldManager.stop();
        }

        switch (npc.type) {
            case 'gacha':
                this.showGachaScreen(npc);
                break;
            case 'pet_shop':
                this.showPetStoreScreen(npc);
                break;
            case 'trainer':
                this.startTrainerBattle(npc);
                break;
            case 'healer':
                this.showHealerScreen(npc);
                break;
            case 'shop':
                this.showShopScreen(npc);
                break;
        }
    }

    private showGachaScreen(npc: NPC): void {
        this.showNPCModal(npc, [
            { text: 'Roll Character Gacha', action: () => {
                this.closeNPCModal();
                this.showScreen('gacha-screen');
            }}
        ]);
    }

    private showPetStoreScreen(npc: NPC): void {
        this.showNPCModal(npc, [
            { text: 'Open Pet Store', action: () => {
                this.closeNPCModal();
                this.showScreen('pet-store-screen');
                this.renderPetList();
            }},
            { text: 'View My Characters', action: () => {
                this.closeNPCModal();
                this.showScreen('character-screen');
                this.renderCharacterList();
            }}
        ]);
    }

    private startTrainerBattle(npc: NPC): void {
        if (!this.gameState.getSelectedCharacter()) {
            this.showNPCModal(npc, [], 'You need to get a character first! Visit the Gacha Master!');
            return;
        }

        this.showNPCModal(npc, [
            { text: 'Accept Battle Challenge', action: () => {
                this.closeNPCModal();
                this.startBattleWithCharacter(npc.characterId!);
            }},
            { text: 'Not now', action: () => {
                this.closeNPCModal();
                if (this.worldManager) this.worldManager.start();
            }}
        ]);
    }

    private showHealerScreen(npc: NPC): void {
        this.showNPCModal(npc, [
            { text: 'Thanks!', action: () => {
                this.closeNPCModal();
                if (this.worldManager) this.worldManager.start();
            }}
        ], 'Your health has been restored!');
    }

    private showShopScreen(npc: NPC): void {
        this.showNPCModal(npc, []);
    }

    private showNPCModal(npc: NPC, actions: Array<{text: string, action: () => void}>, customDialogue?: string): void {
        const modal = document.getElementById('npc-modal');
        const nameEl = document.getElementById('npc-name');
        const dialogueEl = document.getElementById('npc-dialogue');
        const actionsEl = document.getElementById('npc-actions');

        if (!modal || !nameEl || !dialogueEl || !actionsEl) return;

        nameEl.textContent = npc.name;
        dialogueEl.textContent = customDialogue || npc.dialogue;

        actionsEl.innerHTML = '';
        actions.forEach(action => {
            const btn = document.createElement('button');
            btn.className = 'action-btn';
            btn.textContent = action.text;
            btn.addEventListener('click', action.action);
            actionsEl.appendChild(btn);
        });

        modal.classList.add('active');
    }

    private closeNPCModal(): void {
        const modal = document.getElementById('npc-modal');
        if (modal) {
            modal.classList.remove('active');
        }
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

        // Stop world rendering when not on world screen
        if (this.worldManager) {
            if (screenId === 'world-screen') {
                this.worldManager.start();
            } else {
                this.worldManager.stop();
            }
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
                <h3>${isNew ? '🎉 NEW!' : '⚠️ DUPLICATE'}</h3>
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
                <p>${isEquipped ? '✅ EQUIPPED' : 'Click to equip'}</p>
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
            resultEl.innerHTML = '<p style="color: #ff6b6b;">❌ Not enough eggs! Win battles to earn eggs.</p>';
            return;
        }

        const newPet = hatchRandomPet();
        this.gameState.addPet(newPet.id);

        resultEl.innerHTML = `
            <div class="result-card">
                <h3>🥚 HATCHED!</h3>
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

    private startBattleWithCharacter(characterId: string): void {
        const playerChar = this.gameState.getSelectedCharacter();
        if (!playerChar) {
            alert('No character selected!');
            return;
        }

        const enemyChar = getCharacterById(characterId);
        if (!enemyChar) return;

        this.showScreen('arena-screen');

        const petBonuses = this.gameState.getTotalPetBonuses();
        const battleState = this.combat.startBattle(playerChar, petBonuses);

        // Override enemy with the trainer's character
        battleState.enemyCharacter = enemyChar;
        battleState.enemyHP = enemyChar.stats.hp;
        battleState.enemyMaxHP = enemyChar.stats.hp;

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
        this.showScreen('world-screen');
        if (this.worldManager) {
            this.worldManager.start();
        }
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
