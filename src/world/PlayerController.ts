import { Direction, Position } from '../types';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../data/world';

export class PlayerController {
    private position: Position;
    private direction: Direction = Direction.DOWN;
    private isMoving: boolean = false;
    private speed: number = 4;
    private keys: Set<string> = new Set();

    constructor(initialPosition: Position) {
        this.position = { ...initialPosition };
        this.setupInputHandlers();
    }

    private setupInputHandlers(): void {
        window.addEventListener('keydown', (e) => {
            this.keys.add(e.key.toLowerCase());
            e.preventDefault();
        });

        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.key.toLowerCase());
        });
    }

    update(): void {
        this.isMoving = false;
        let dx = 0;
        let dy = 0;

        // Check movement keys
        if (this.keys.has('w') || this.keys.has('arrowup')) {
            dy -= this.speed;
            this.direction = Direction.UP;
            this.isMoving = true;
        }
        if (this.keys.has('s') || this.keys.has('arrowdown')) {
            dy += this.speed;
            this.direction = Direction.DOWN;
            this.isMoving = true;
        }
        if (this.keys.has('a') || this.keys.has('arrowleft')) {
            dx -= this.speed;
            this.direction = Direction.LEFT;
            this.isMoving = true;
        }
        if (this.keys.has('d') || this.keys.has('arrowright')) {
            dx += this.speed;
            this.direction = Direction.RIGHT;
            this.isMoving = true;
        }

        // Normalize diagonal movement
        if (dx !== 0 && dy !== 0) {
            dx *= 0.707;
            dy *= 0.707;
        }

        // Update position with world bounds checking
        this.position.x = Math.max(50, Math.min(WORLD_WIDTH - 50, this.position.x + dx));
        this.position.y = Math.max(50, Math.min(WORLD_HEIGHT - 50, this.position.y + dy));
    }

    getPosition(): Position {
        return { ...this.position };
    }

    setPosition(pos: Position): void {
        this.position = { ...pos };
    }

    getDirection(): Direction {
        return this.direction;
    }

    getIsMoving(): boolean {
        return this.isMoving;
    }

    cleanup(): void {
        this.keys.clear();
    }
}
