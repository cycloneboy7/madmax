import * as THREE from 'three';

export class CarController {
    private car: THREE.Group;
    private speed = 18;

    private readonly MAX_SPEED = 40;
    private readonly MIN_SPEED = 0;
    private readonly ACCELERATION = 12;
    private readonly BRAKING = 20;
    private readonly NATURAL_DECELERATION = 5

    private keys = {
        left: false,
        right: false,
        accelerate: false,
        brake: false
    }

    private targetX = 0;

    private readonly MAX_STEERING = 3.2;
    private readonly STEERING_SPEED = 5;

    constructor(car: THREE.Group) {
        this.car = car;
        window.addEventListener('keydown', this.onKeyDown)
        window.addEventListener('keyup', this.onKeyUp)
    }

    private onKeyDown = (event: KeyboardEvent) => {
        if(event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a'){
            this.keys.left = true;
        }
        if(event.key === 'ArrowRight' || event.key.toLowerCase() === 'd'){
            this.keys.right = true;
        }
        if(event.key === 'ArrowUp' || event.key.toLowerCase() === 'w'){
            this.keys.accelerate = true;
        }
        if(event.key === 'ArrowDown' || event.key.toLowerCase() === 's'){
            this.keys.brake = true;
        }
    }

    private onKeyUp = (event: KeyboardEvent) => {
        if(event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a'){
            this.keys.left = false;
        }
        if(event.key === 'ArrowRight' || event.key.toLowerCase() === 'd'){
            this.keys.right = false;
        }
        if(event.key === 'ArrowUp' || event.key.toLowerCase() === 'w'){
            this.keys.accelerate = false;
        }
        if(event.key === 'ArrowDown' || event.key.toLowerCase() === 's'){
            this.keys.brake = false;
        }
    }

    public update(delta: number) {
        if (this.keys.left) {
            this.targetX -= this.STEERING_SPEED + delta;
        }
        if (this.keys.right) {
            this.targetX += this.STEERING_SPEED + delta;
        }

        if(this.keys.accelerate) {
            this.speed += this.ACCELERATION * delta;
        } else if (this.keys.brake) {
            this.speed -= this.BRAKING * delta
        } else {
            this.speed -= this.NATURAL_DECELERATION * delta
        }

        this.speed = THREE.MathUtils.clamp(
            this.speed,
            this.MIN_SPEED,
            this.MAX_SPEED
        )

        this.targetX = THREE.MathUtils.clamp(
            this.targetX,
            -this.MAX_STEERING,
            this.MAX_STEERING
        )

        this.car.position.x = THREE.MathUtils.damp(
            this.car.position.x,
            this.targetX,
            8,delta
        )
    }

    public getSpeed(): number {
        return this.speed;
    }
}