import * as THREE from 'three';
import { getDesertHeight } from '../Scene/Desert.ts';

export class CarController {
    private car: THREE.Group;
    private wheelGroups: THREE.Group[];
    private frontPivots: THREE.Group[];
    private speed = 18;

    private readonly MAX_SPEED = 40;
    private readonly MIN_SPEED = 0;
    private readonly CRUISE_SPEED = 18;
    private readonly ACCELERATION = 12;
    private readonly BRAKING = 20;
    private readonly RETURN_DAMP = 2.5;

    private worldX = 0
    private worldDistance = 0
    private lateralSpeed = 0

    private keys = {
        left: false,
        right: false,
        accelerate: false,
        brake: false
    }

    private steer = 0;
    private lateralX = 0;
    private yaw = 0;
    private bodyRoll = 0;
    private bodyPitch = 0;
    private boostFactor = 0;
    private wheelAngle = 0;
    private elapsed = 0;
    private enabled = false;
    private stopped = false;

    constructor(car: THREE.Group,
        wheelGroups: THREE.Group[] = [],
        frontPivots: THREE.Group[] = []
    ) {
        this.car = car;
        this.wheelGroups = wheelGroups
        this.frontPivots = frontPivots
        this.car.position.y = getDesertHeight(0, 0) + 0.03;
        window.addEventListener('keydown', this.onKeyDown)
        window.addEventListener('keyup', this.onKeyUp)
    }

    public setEnabled(enabled:boolean) {
        this.enabled = enabled
        if(!enabled) {
            this.keys = {left:false, right: false, accelerate: false, brake:false}
        }
    }

    public setStopped(stopped: boolean) {
        this.stopped = stopped;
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
        const dt = Math.min(Math.max(delta,0.001), 0.1)
        this.elapsed += dt

        if (this.stopped) {
            this.speed = THREE.MathUtils.damp(this.speed,0,6.0,dt)
            if(this.speed < 0.05) this.speed = 0
        } else if (this.enabled && this.keys.accelerate) {
            this.speed += this.ACCELERATION * dt
        } else if (this.enabled && this.keys.brake) {
            this.speed -= this.BRAKING * dt
        } else {
            this.speed = THREE.MathUtils.damp(this.speed,this.CRUISE_SPEED, this.RETURN_DAMP,dt)
        }

        this.speed = THREE.MathUtils.clamp(this.speed,this.MIN_SPEED, this.MAX_SPEED)
        const boostTarget = this.enabled && this.keys.accelerate ? 1 : 0;
        this.boostFactor = THREE.MathUtils.damp(this.boostFactor, boostTarget, 4.5, dt);

        const rawSteer = this.enabled? (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0): 0;
        this.steer = THREE.MathUtils.damp(this.steer, rawSteer, 5.5, dt);

        this.worldDistance += this.speed * dt;
        this.lateralSpeed = this.enabled ? this.steer * this.speed * 0.55 : 0;
        this.worldX += this.lateralSpeed * dt;

        const targetScreenX = this.steer * 1.4;
        this.lateralX = THREE.MathUtils.damp(this.lateralX, targetScreenX, 3.5, dt);

        const sampleX = this.lateralX + this.worldX;
        const sampleZ = -this.worldDistance;
        const hc = getDesertHeight(sampleX, sampleZ);
        const fl = getDesertHeight(sampleX - 0.94, sampleZ - 1.32);
        const fr = getDesertHeight(sampleX + 0.94, sampleZ - 1.32);
        const rl = getDesertHeight(sampleX - 0.94, sampleZ + 1.32);
        const rr = getDesertHeight(sampleX + 0.94, sampleZ + 1.32);

        const hFront = (fl + fr) * 0.5;
        const hRear = (rl + rr) * 0.5;
        const hLeft = (fl + rl) * 0.5;
        const hRight = (fr + rr) * 0.5;

        const pitchSlope = Math.atan2(hFront - hRear, 2.64);
        const rollSlope = Math.atan2(hRight - hLeft, 1.88);
        const supportY = Math.max(hc, (hFront + hRear) * 0.5) + 0.03;

        const targetYaw = THREE.MathUtils.clamp(-this.steer * 0.24, -0.35, 0.35);
        this.yaw = THREE.MathUtils.damp(this.yaw, targetYaw, 6.5, dt);

        const targetRoll = THREE.MathUtils.clamp(rollSlope * 0.85 - this.steer * 0.085, -0.28, 0.28);
        this.bodyRoll = THREE.MathUtils.damp(this.bodyRoll, targetRoll, 8.5, dt);

        const brakeSquat = this.enabled && this.keys.brake ? -0.025 : 0;
        const targetPitch = THREE.MathUtils.clamp(
            pitchSlope * 0.85 + this.boostFactor * 0.028 + brakeSquat,
            -0.28,
            0.28
        );
        this.bodyPitch = THREE.MathUtils.damp(this.bodyPitch, targetPitch, 8.5, dt);

        const microBounce = Math.sin(this.elapsed * 22) * 0.006 * (this.speed / this.MAX_SPEED);

        this.car.position.x = this.lateralX;
        const smoothedY = THREE.MathUtils.damp(this.car.position.y, supportY + microBounce, 20, dt);
        this.car.position.y = Math.max(smoothedY, supportY);
        this.car.rotation.set(this.bodyPitch, this.yaw, this.bodyRoll);
        
        const wheelRadius = 0.42;
        this.wheelAngle -= (this.speed * dt) / wheelRadius;
        for (const w of this.wheelGroups) {
            w.rotation.x = this.wheelAngle;
        }
        for (const pivot of this.frontPivots) {
            pivot.rotation.y = -this.steer * 0.35;
        }
    }

    public applyImpact(attackerX: number) {
        const pushDir = this.lateralX >= attackerX? 1:-1
        this.lateralX = THREE.MathUtils.clamp(this.lateralX + pushDir * 1.15, -1.8,1.8)
        this.bodyRoll += pushDir * 0.18 
    }

    public reset() {
        this.speed = this.CRUISE_SPEED
        this.steer = 0;
        this.lateralX = 0
        this.worldX = 0
        this.worldDistance = 0
        this.stopped = false;
        this.enabled = true;
        this.car.position.set(0, getDesertHeight(0,0) + 0.03,0)
    }

    public getWorldX(): number {
        return this.worldX;
    }

    public getWorldDistance(): number {
        return this.worldDistance;
    }

    public getLateralSpeed(): number {
        return this.lateralSpeed;
    }

    public getSpeed(): number {
        return this.speed;
    }

    public getYaw():number {
        return this.yaw
    }

    public getSteer(): number {
        return this.steer;
    }

    public getBoostFactor(): number {
        return this.boostFactor
    }

    public dispose() {
        window.removeEventListener('keydown',this.onKeyDown)
        window.removeEventListener('keyup', this.onKeyUp)
    }
}