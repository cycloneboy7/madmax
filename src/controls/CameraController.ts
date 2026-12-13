import * as THREE from 'three';

export class CameraController {
    private camera: THREE.PerspectiveCamera;
    private car: THREE.Group

    private offset = new THREE.Vector3(0,3.5,8)
    private lookOffset = new THREE.Vector3(0,1,-8)

    constructor(camera: THREE.PerspectiveCamera, car: THREE.Group) {
        this.camera = camera;
        this.car = car;
    }

    public update(delta: number) {
        const targetPosition = this.car.position.clone().add(this.offset)
        const taretLookAt = this.car.position.clone().add(this.lookOffset)

        this.camera.position.lerp(
            targetPosition, 1 - Math.exp(-5*delta)
        )

        this.camera.lookAt(taretLookAt)
    }
}