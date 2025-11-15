import { GameStateManager } from '../game/GameState';
import { WorldRenderer } from './WorldRenderer';
import { PlayerController } from './PlayerController';
import { SpriteManager } from './SpriteManager';
import { getNPCAtPosition } from '../data/world';
import { NPC } from '../types';

export class WorldManager {
    private gameState: GameStateManager;
    private renderer: WorldRenderer;
    private player: PlayerController;
    private spriteManager: SpriteManager;
    private animationId: number | null = null;
    private isRunning: boolean = false;
    private onNPCInteract?: (npc: NPC) => void;
    private interactionKey: boolean = false;

    constructor(
        canvas: HTMLCanvasElement,
        gameState: GameStateManager,
        onNPCInteract: (npc: NPC) => void
    ) {
        this.gameState = gameState;
        this.onNPCInteract = onNPCInteract;

        console.log('🌍 Initializing WorldManager...');
        console.log('Canvas:', canvas);

        // Initialize sprite manager
        this.spriteManager = new SpriteManager();

        // Initialize renderer
        this.renderer = new WorldRenderer(canvas, this.spriteManager);
        console.log('✅ Renderer initialized');

        // Initialize player at saved position
        const savedPosition = gameState.getPlayer().worldPosition;
        this.player = new PlayerController(savedPosition);
        console.log('✅ Player initialized at:', savedPosition);

        // Setup interaction key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
                this.interactionKey = true;
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
                this.interactionKey = false;
            }
        });

        // Wait for sprites to load before starting
        this.spriteManager.onAllLoaded(() => {
            console.log('✅ All sprites loaded!');
            console.log('🎮 Starting world rendering...');
        });
    }

    start(): void {
        if (this.isRunning) {
            console.log('⚠️ World already running');
            return;
        }
        console.log('▶️ Starting world game loop');
        this.isRunning = true;
        this.gameLoop();
    }

    stop(): void {
        this.isRunning = false;
        if (this.animationId !== null) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    private gameLoop = (): void => {
        if (!this.isRunning) return;

        // Update player position
        this.player.update();

        // Save player position
        const playerPos = this.player.getPosition();
        this.gameState.getPlayer().worldPosition = playerPos;

        // Check for NPC interaction
        if (this.interactionKey) {
            this.checkNPCInteraction();
            this.interactionKey = false; // Prevent repeated interactions
        }

        // Render world
        this.renderer.render(
            playerPos,
            this.player.getDirection(),
            this.player.getIsMoving()
        );

        // Continue loop
        this.animationId = requestAnimationFrame(this.gameLoop);
    };

    private checkNPCInteraction(): void {
        const playerPos = this.player.getPosition();
        const nearbyNPC = getNPCAtPosition(playerPos.x, playerPos.y, 80);

        if (nearbyNPC && this.onNPCInteract) {
            this.onNPCInteract(nearbyNPC);
        }
    }

    getPlayerPosition() {
        return this.player.getPosition();
    }

    cleanup(): void {
        this.stop();
        this.player.cleanup();
    }
}
