import * as THREE from 'three'

export class Car {
    public group: THREE.Group
    
    constructor() {
        this.group = new THREE.Group();
        
        this.createBody()
        this.createCabin()
        this.createWindows()
        //this.createWheels()
        //this.createLights()
    }

    private createBody() {
        const profile = new THREE.Shape()
        profile.moveTo(-2.35,0.35)

        //front hood
        profile.lineTo(-2.35,0.82)
        profile.lineTo(-1.0,0.86)

        //middle hood
        profile.lineTo(1.1,0.88)

        //rear deck
        profile.lineTo(2.15,0.82)
        profile.lineTo(2.25,0.60)

        //lower deck
        profile.lineTo(2.05,0.35)
        profile.lineTo(-1.85,0.31)

        profile.closePath()

        const geometry = new THREE.ExtrudeGeometry(
            profile,
            {
                depth: 1.7,
                bevelEnabled: true,
                bevelThickness: 0.08,
                bevelSize: 0.05,
                bevelSegments: 3
            }
        )
        
        geometry.translate(0,0,-0.85)
        geometry.rotateY(-Math.PI/2)

        const material = new THREE.MeshStandardMaterial({
            color: 0x3b4557,
            roughness:0.5,
            metalness:0.2
        })

        const body = new THREE.Mesh(
            geometry,
            material
        )

        body.castShadow = true;
        body.receiveShadow = true

        this.group.add(body)
    }

    private createCabin() {
        const cabinProfile = new THREE.Shape();

        cabinProfile.moveTo(-0.96,0.83)

        // front windsheild slop
        cabinProfile.lineTo(-0.34,1.32)

        //roof
        cabinProfile.lineTo(0.38,1.32)

        // rear windsheild slop
        cabinProfile.lineTo(1.94,0.86)
        
        // lower rear edge
        cabinProfile.lineTo(1.88,0.80)

        cabinProfile.lineTo(-0.92,0.80)

        cabinProfile.closePath()

        // Into 3D

        const cabinGeometry = new THREE.ExtrudeGeometry(
            cabinProfile,
            {
                depth: 1.32,
                bevelEnabled: true,
                bevelThickness: 0.08,
                bevelSegments: 3,
                bevelSize: 0.045
            }
        )

        cabinGeometry.translate(0,0,-0.66)
        cabinGeometry.rotateY(-Math.PI/2)

        //Colour
        const cabinMaterial = new THREE.MeshStandardMaterial({
            color: 0x3b4557,
            roughness: 0.45,
            metalness: 0.2
        })

        // Mesh
        const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial)
        cabin.castShadow = true;
        cabin.receiveShadow = true;

        this.group.add(cabin)
    }

    private createWindows() {
        const windowShape = new THREE.Shape();
        windowShape.moveTo(-0.78,0.90)
        windowShape.lineTo(-0.30,1.27)
        windowShape.lineTo(0.42,1.27)
        windowShape.lineTo(0.84,0.91)

        windowShape.closePath()

        const windowGeometry = new THREE.ShapeGeometry(windowShape)
        windowGeometry.rotateY(-Math.PI/2)

        const glassMaterial = new THREE.MeshStandardMaterial({
            color: 0x263d50,
            roughness:0.2,
            metalness: 0.3,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide
        })

        // LEFT AND RIGHT
        for (const side of [-1,1]) {
            const windowMesh = new THREE.Mesh(windowGeometry, glassMaterial)
            windowMesh.position.set(side*0.755, 0,0)
            this.group.add(windowMesh)
        }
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