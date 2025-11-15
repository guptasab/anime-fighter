import { Direction } from '../types';

export class SpriteManager {
    private sprites: Map<string, HTMLImageElement> = new Map();
    private loadedCount: number = 0;
    private totalCount: number = 0;
    private onAllLoadedCallback?: () => void;

    constructor() {
        this.initializeSprites();
    }

    private initializeSprites(): void {
        // Character sprite URLs - using placeholder images that represent anime characters
        const characterSprites = {
            'player': 'https://i.imgur.com/placeholder-player.png', // Will create procedural sprites
            'tanjiro': 'https://via.placeholder.com/64x64/4a90e2/ffffff?text=T',
            'nezuko': 'https://via.placeholder.com/64x64/ff69b4/ffffff?text=N',
            'zenitsu': 'https://via.placeholder.com/64x64/ffd700/ffffff?text=Z',
            'naruto': 'https://via.placeholder.com/64x64/ff8c00/ffffff?text=N',
            'sasuke': 'https://via.placeholder.com/64x64/000080/ffffff?text=S',
            'luffy': 'https://via.placeholder.com/64x64/dc143c/ffffff?text=L',
            'zoro': 'https://via.placeholder.com/64x64/228b22/ffffff?text=Z',
            'npc': 'https://via.placeholder.com/64x64/9370db/ffffff?text=NPC'
        };

        this.totalCount = Object.keys(characterSprites).length;

        // Load all sprites
        Object.entries(characterSprites).forEach(([key, url]) => {
            this.loadSprite(key, url);
        });
    }

    private loadSprite(key: string, url: string): void {
        const img = new Image();
        img.crossOrigin = 'anonymous'; // For CORS

        img.onload = () => {
            this.sprites.set(key, img);
            this.loadedCount++;
            if (this.loadedCount === this.totalCount && this.onAllLoadedCallback) {
                this.onAllLoadedCallback();
            }
        };

        img.onerror = () => {
            // If image fails to load, create a procedural canvas sprite
            console.log(`Failed to load ${key}, creating procedural sprite`);
            this.sprites.set(key, this.createProceduralSprite(key));
            this.loadedCount++;
            if (this.loadedCount === this.totalCount && this.onAllLoadedCallback) {
                this.onAllLoadedCallback();
            }
        };

        img.src = url;
    }

    private createProceduralSprite(key: string): HTMLImageElement {
        // Create a canvas to draw a simple character sprite
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d')!;

        // Color based on character
        const colors: { [key: string]: string } = {
            'player': '#4a90e2',
            'tanjiro': '#228b22',
            'nezuko': '#ff69b4',
            'zenitsu': '#ffd700',
            'naruto': '#ff8c00',
            'sasuke': '#000080',
            'luffy': '#dc143c',
            'zoro': '#006400',
            'npc': '#9370db'
        };

        const color = colors[key] || '#808080';

        // Draw simple character (head + body)
        // Body
        ctx.fillStyle = color;
        ctx.fillRect(20, 35, 24, 25);

        // Head
        ctx.beginPath();
        ctx.arc(32, 25, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#ffdbac'; // Skin color
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(27, 22, 3, 3);
        ctx.fillRect(34, 22, 3, 3);

        // Mouth
        ctx.beginPath();
        ctx.arc(32, 28, 5, 0, Math.PI);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Hair (character-specific color)
        ctx.fillStyle = color;
        ctx.fillRect(20, 15, 24, 8);

        // Arms
        ctx.fillStyle = color;
        ctx.fillRect(15, 35, 5, 15);
        ctx.fillRect(44, 35, 5, 15);

        // Legs
        ctx.fillRect(22, 58, 8, 6);
        ctx.fillRect(34, 58, 8, 6);

        // Convert canvas to image
        const img = new Image();
        img.src = canvas.toDataURL();
        return img;
    }

    getSprite(key: string): HTMLImageElement | undefined {
        return this.sprites.get(key);
    }

    onAllLoaded(callback: () => void): void {
        this.onAllLoadedCallback = callback;
        if (this.loadedCount === this.totalCount) {
            callback();
        }
    }

    isLoaded(): boolean {
        return this.loadedCount === this.totalCount;
    }

    // Draw animated sprite with direction
    drawAnimatedSprite(
        ctx: CanvasRenderingContext2D,
        spriteKey: string,
        x: number,
        y: number,
        direction: Direction,
        animationFrame: number
    ): void {
        const sprite = this.sprites.get(spriteKey);
        if (!sprite) return;

        // Simple animation by slightly moving the sprite
        const offset = Math.sin(animationFrame * 0.2) * 2;

        ctx.save();

        // Flip sprite horizontally if moving left
        if (direction === Direction.LEFT) {
            ctx.scale(-1, 1);
            ctx.drawImage(sprite, -x - 32, y + offset, 64, 64);
        } else {
            ctx.drawImage(sprite, x - 32, y + offset, 64, 64);
        }

        ctx.restore();
    }
}
