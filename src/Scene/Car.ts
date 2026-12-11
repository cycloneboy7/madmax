import * as THREE from 'three'

export class Car {
    public group: THREE.Group
    
    constructor() {
        this.group = new THREE.Group();
        
        this.createBody()
        this.createCabin()
        this.createWheels()
        this.createLights()
    }

    private createBody() {

        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0xb52d20,
            roughness: 0.45,
            metalness: 0.25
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

    private createCabin() {
        const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(1.4,0.75,1.5),
            new THREE.MeshStandardMaterial({
                color: 0x252d38,
                roughness: 0.3
            })
        )

        cabin.position.set(0,1.3,0.25);
        this.group.add(cabin);

        //roofs
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(1.4,0.12,1.3),
            new THREE.MeshStandardMaterial({
                color: 0xb52d20
            })
        )

        roof.position.set(0,1.75,0.25)
        this.group.add(roof);
    }

    private createWheels() {
        const wheelMaterial = new THREE.MeshStandardMaterial({
            color: 0x151515,
            roughness: 0.9
        })

        const rimMaterial = new THREE.MeshStandardMaterial({
            color: 0xaaaaaa,
            metalness: 0.8,
            roughness: 0.3
        })

        const positions = [
            [-0.95, 0.48,-1.15],
            [0.95, 0.48, -1.15],
            [-0.95, 0.45, 1.15],
            [0.95, 0.48, 1.15]
        ]

        positions.forEach(([x,y,z]) => {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.42,0.42,0.28,24),
                wheelMaterial
            )
            wheel.rotation.z = Math.PI/2;
            wheel.position.set(x,y,z);

            this.group.add(wheel);

            const rim = new THREE.Mesh(
                new THREE.CylinderGeometry(0.2,0.2,0.3,16),
                rimMaterial
            )

            rim.position.z = Math.PI/2;
            rim.position.set(x,y,z);

            this.group.add(rim);
        });
    }

    private createLights() {
        const lightMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffcc,
            emissive: 0xffffaa,
            emissiveIntensity: 2
        });

        [-0.6,0.6].forEach((x) => {
            const light = new THREE.Mesh(
                new THREE.BoxGeometry(0.3,0.18,0.08),
                lightMaterial
            )
            light.position.set(x,0.9,-1.78)
            this.group.add(light)
        })
    }
}