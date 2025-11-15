import { GameStateManager } from './game/GameState';
import { CombatEngine } from './game/Combat';
import { OpenWorldUI } from './ui/OpenWorldUI';

// Initialize game on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 Anime Fighter - Open World Edition - Starting...');

    // Initialize game systems
    const gameState = new GameStateManager();
    const combat = new CombatEngine();
    const ui = new OpenWorldUI(gameState, combat);

    console.log('✅ Game initialized successfully!');
    console.log('🗺️ Open world loaded! Use WASD to move, E/Space to interact with NPCs');
    console.log('Player data:', gameState.getPlayer());

    // Make game accessible from console for debugging
    (window as any).game = {
        gameState,
        combat,
        ui
    };
});
