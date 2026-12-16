import * as THREE from 'three';

type CameraMode = 'menu' | 'driving'

export class CameraController {
    private camera: THREE.PerspectiveCamera;
    private car: THREE.Group

    private mode: CameraMode = 'menu'

    private menuOffset = new THREE.Vector3(2.45, 1.32, 5.55)
    private drivingOffset = new THREE.Vector3(0,4.4,13.5)

    private menuLookOffset = new THREE.Vector3(1.65,1.48,-7.2)
    private drivinglookOffset = new THREE.Vector3(0,0.8,-4.0)

    private menuRoll = 0.115
    private currentRoll = 0.115

    private shake = 0;

    public triggerShake(amount = 0.5) {
        this.shake = amount;
    }

    constructor(camera: THREE.PerspectiveCamera, car: THREE.Group) {
        this.camera = camera;
        this.car = car;

        this.camera.position.copy(
            this.car.position.clone().add(this.menuOffset)
        )

        this.camera.lookAt(
            this.car.position.clone().add(this.menuLookOffset)
        )
    }

    public setMode(mode:CameraMode) {
        this.mode = mode;
    }

    public update(delta: number) {

        const targetOffset = this.mode === 'menu'?this.menuOffset:this.drivingOffset
        const targetLookOffset = this.mode === 'menu'?this.menuLookOffset:this.drivinglookOffset
        const targetPosition = this.car.position.clone().add(targetOffset)
        const targetLookAt = this.car.position.clone().add(targetLookOffset)

        const smoothness = 1 - Math.exp(-4 * delta);

        this.camera.position.lerp(targetPosition, smoothness);

        if (this.shake > 0.005) {
            const t = performance.now() * 0.05;    
            this.camera.position.x += Math.sin(t * 1.7) * this.shake;
            this.camera.position.y += Math.cos(t * 2.3) * this.shake * 0.6;
            this.shake = THREE.MathUtils.damp(this.shake, 0, 8, delta);
        }

        const currentLook = new THREE.Vector3();
        this.camera.getWorldDirection(currentLook);

        const desiredLook = targetLookAt
            .clone()
            .sub(this.camera.position)
            .normalize();

        currentLook.lerp(desiredLook, smoothness);

        this.camera.lookAt(
            this.camera.position.clone().add(currentLook)
        );

        const targetRoll = this.mode === 'menu' ? this.menuRoll:0
        this.currentRoll = THREE.MathUtils.lerp(this.currentRoll, targetRoll,smoothness)
        this.camera.rotateZ(this.currentRoll)
    }
}