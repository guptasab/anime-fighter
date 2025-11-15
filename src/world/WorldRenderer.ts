import { Direction, Position, NPC, WorldZone } from '../types';
import { SpriteManager } from './SpriteManager';
import { NPCS, WORLD_ZONES, WORLD_WIDTH, WORLD_HEIGHT } from '../data/world';

export class WorldRenderer {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private spriteManager: SpriteManager;
    private camera: Position = { x: 0, y: 0 };
    private animationFrame: number = 0;

    constructor(canvas: HTMLCanvasElement, spriteManager: SpriteManager) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.spriteManager = spriteManager;

        // Set canvas size
        this.canvas.width = 1200;
        this.canvas.height = 700;
    }

    render(playerPos: Position, playerDirection: Direction, isMoving: boolean): void {
        this.animationFrame++;

        // Update camera to follow player
        this.updateCamera(playerPos);

        // Clear canvas
        this.ctx.fillStyle = '#87CEEB'; // Sky blue background
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw world zones
        this.drawZones();

        // Draw grid for debugging
        // this.drawGrid();

        // Draw NPCs
        this.drawNPCs();

        // Draw player
        this.drawPlayer(playerPos, playerDirection, isMoving);

        // Draw zone name overlay
        this.drawZoneOverlay(playerPos);

        // Draw minimap
        this.drawMinimap(playerPos);
    }

    private updateCamera(playerPos: Position): void {
        // Center camera on player
        this.camera.x = playerPos.x - this.canvas.width / 2;
        this.camera.y = playerPos.y - this.canvas.height / 2;

        // Clamp camera to world bounds
        this.camera.x = Math.max(0, Math.min(this.camera.x, WORLD_WIDTH - this.canvas.width));
        this.camera.y = Math.max(0, Math.min(this.camera.y, WORLD_HEIGHT - this.canvas.height));
    }

    private drawZones(): void {
        WORLD_ZONES.forEach(zone => {
            const screenX = zone.bounds.x - this.camera.x;
            const screenY = zone.bounds.y - this.camera.y;

            // Draw zone background
            this.ctx.fillStyle = this.getZoneColor(zone.theme);
            this.ctx.fillRect(
                screenX,
                screenY,
                zone.bounds.width,
                zone.bounds.height
            );

            // Draw zone border
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(
                screenX,
                screenY,
                zone.bounds.width,
                zone.bounds.height
            );

            // Draw zone name
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 3;
            this.ctx.strokeText(
                zone.name,
                screenX + zone.bounds.width / 2,
                screenY + 30
            );
            this.ctx.fillText(
                zone.name,
                screenX + zone.bounds.width / 2,
                screenY + 30
            );
        });
    }

    private getZoneColor(theme: string): string {
        const colors: { [key: string]: string } = {
            'grass': '#90EE90',
            'village': '#DEB887',
            'mountain': '#A9A9A9',
            'beach': '#F4A460',
            'forest': '#228B22'
        };
        return colors[theme] || '#90EE90';
    }

    private drawNPCs(): void {
        NPCS.forEach(npc => {
            const screenX = npc.position.x - this.camera.x;
            const screenY = npc.position.y - this.camera.y;

            // Only draw if on screen
            if (screenX > -100 && screenX < this.canvas.width + 100 &&
                screenY > -100 && screenY < this.canvas.height + 100) {

                // Draw NPC sprite
                const spriteKey = npc.characterId || 'npc';
                this.spriteManager.drawAnimatedSprite(
                    this.ctx,
                    spriteKey,
                    screenX,
                    screenY,
                    Direction.DOWN,
                    this.animationFrame
                );

                // Draw NPC name
                this.ctx.fillStyle = '#fff';
                this.ctx.font = 'bold 14px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.strokeStyle = '#000';
                this.ctx.lineWidth = 3;
                this.ctx.strokeText(npc.name, screenX, screenY - 40);
                this.ctx.fillText(npc.name, screenX, screenY - 40);

                // Draw NPC type indicator
                const indicator = this.getNPCIndicator(npc.type);
                this.ctx.fillStyle = this.getNPCIndicatorColor(npc.type);
                this.ctx.font = 'bold 20px Arial';
                this.ctx.strokeText(indicator, screenX, screenY - 55);
                this.ctx.fillText(indicator, screenX, screenY - 55);
            }
        });
    }

    private getNPCIndicator(type: string): string {
        const indicators: { [key: string]: string } = {
            'trainer': '⚔️',
            'gacha': '🎰',
            'pet_shop': '🥚',
            'healer': '💚',
            'shop': '🏪'
        };
        return indicators[type] || '❓';
    }

    private getNPCIndicatorColor(type: string): string {
        const colors: { [key: string]: string } = {
            'trainer': '#ff4444',
            'gacha': '#ffaa00',
            'pet_shop': '#ff69b4',
            'healer': '#44ff44',
            'shop': '#4444ff'
        };
        return colors[type] || '#ffffff';
    }

    private drawPlayer(pos: Position, direction: Direction, isMoving: boolean): void {
        const screenX = pos.x - this.camera.x;
        const screenY = pos.y - this.camera.y;

        // Draw player sprite with animation
        this.spriteManager.drawAnimatedSprite(
            this.ctx,
            'player',
            screenX,
            screenY,
            direction,
            isMoving ? this.animationFrame : 0
        );

        // Draw player name
        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 3;
        this.ctx.strokeText('You', screenX, screenY - 40);
        this.ctx.fillText('You', screenX, screenY - 40);
    }

    private drawZoneOverlay(playerPos: Position): void {
        // Find current zone
        const currentZone = WORLD_ZONES.find(zone =>
            playerPos.x >= zone.bounds.x && playerPos.x <= zone.bounds.x + zone.bounds.width &&
            playerPos.y >= zone.bounds.y && playerPos.y <= zone.bounds.y + zone.bounds.height
        );

        if (currentZone) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(10, 10, 250, 40);

            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 18px Arial';
            this.ctx.textAlign = 'left';
            this.ctx.fillText(`📍 ${currentZone.name}`, 20, 35);
        }
    }

    private drawMinimap(playerPos: Position): void {
        const minimapWidth = 200;
        const minimapHeight = 133; // Maintain aspect ratio
        const minimapX = this.canvas.width - minimapWidth - 10;
        const minimapY = 10;

        // Draw minimap background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(minimapX, minimapY, minimapWidth, minimapHeight);

        // Draw zones on minimap
        const scaleX = minimapWidth / WORLD_WIDTH;
        const scaleY = minimapHeight / WORLD_HEIGHT;

        WORLD_ZONES.forEach(zone => {
            this.ctx.fillStyle = this.getZoneColor(zone.theme);
            this.ctx.globalAlpha = 0.6;
            this.ctx.fillRect(
                minimapX + zone.bounds.x * scaleX,
                minimapY + zone.bounds.y * scaleY,
                zone.bounds.width * scaleX,
                zone.bounds.height * scaleY
            );
            this.ctx.globalAlpha = 1.0;
        });

        // Draw NPCs on minimap
        NPCS.forEach(npc => {
            this.ctx.fillStyle = this.getNPCIndicatorColor(npc.type);
            this.ctx.fillRect(
                minimapX + npc.position.x * scaleX - 2,
                minimapY + npc.position.y * scaleY - 2,
                4,
                4
            );
        });

        // Draw player on minimap
        this.ctx.fillStyle = '#00ff00';
        this.ctx.beginPath();
        this.ctx.arc(
            minimapX + playerPos.x * scaleX,
            minimapY + playerPos.y * scaleY,
            4,
            0,
            Math.PI * 2
        );
        this.ctx.fill();

        // Draw minimap border
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(minimapX, minimapY, minimapWidth, minimapHeight);
    }

    private drawGrid(): void {
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.lineWidth = 1;

        // Vertical lines
        for (let x = 0; x < WORLD_WIDTH; x += 100) {
            const screenX = x - this.camera.x;
            this.ctx.beginPath();
            this.ctx.moveTo(screenX, 0);
            this.ctx.lineTo(screenX, this.canvas.height);
            this.ctx.stroke();
        }

        // Horizontal lines
        for (let y = 0; y < WORLD_HEIGHT; y += 100) {
            const screenY = y - this.camera.y;
            this.ctx.beginPath();
            this.ctx.moveTo(0, screenY);
            this.ctx.lineTo(this.canvas.width, screenY);
            this.ctx.stroke();
        }
    }

    getCanvas(): HTMLCanvasElement {
        return this.canvas;
    }
}
