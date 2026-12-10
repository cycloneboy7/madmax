import * as THREE from 'three'

export class Car {
    public group: THREE.Group
    
    constructor() {
        this.group = new THREE.Group();
        
        this.createBody()
    }

    private createBody() {

        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0xb52d20,
            roughness: 0.65
        })
        const chassis = new THREE.Mesh(
            new THREE.BoxGeometry(1.8,0.45,3.5),
            bodyMaterial
        )

        chassis.position.y = 0.7;
        this.group.add(chassis)

        //front hood
        const hood = new THREE.Mesh(
            new THREE.BoxGeometry(1.8,0.25,1.1),
            bodyMaterial
        )

        hood.position.set(0,0.98,-1.05)
        this.group.add(hood)

        //Front Bumper
        const bumper = new THREE.Mesh(
            new THREE.BoxGeometry(1.9,0.18,0.2),
            new THREE.MeshStandardMaterial({
                color: 0x222222
            })
        )
        bumper.position.set(0,0.55,-1.85)
        this.group.add(bumper)
    }
}