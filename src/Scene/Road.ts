import * as THREE from 'three'

export class Road{
    public group: THREE.Group;

    private markings: THREE.Mesh[] = [];

    private readonly MARKING_COUNT = 22;
    private readonly SPACING = 9
    private readonly TOTAL_LENGTH = 198

    constructor(){
        this.group = new THREE.Group();
        this.createRoad()
        this.createLaneMarkings()
    }

    private createRoad() {
        const geometry = new THREE.PlaneGeometry(9,220)
        geometry.rotateX(-Math.PI/2)

        const material = new THREE.MeshStandardMaterial({
            color: 0x343438,
            roughness: 1
        })

        const road = new THREE.Mesh(geometry, material)

        road.position.set(0,0.01,-50)
        road.receiveShadow = true;

        this.group.add(road);
    }

    private createLaneMarkings() {
        const material = new THREE.MeshBasicMaterial({color: 0xf5d36b})

        for(let i = 0; i< this.MARKING_COUNT;i++) {
            const geometry = new THREE.PlaneGeometry(0.15,4);
            geometry.rotateX(Math.PI/2);

            const line = new THREE.Mesh(geometry,material)

            line.position.set(0,0.025,-140+i*this.SPACING)
            this.markings.push(line)
            this.group.add(line)
        }
    }

    public update(delta: number, speed: number) {
        for (const line of this.markings) {
            line.position.z += speed * delta;

            if (line.position.z > 55) {
                line.position.z -= this.TOTAL_LENGTH
            }
        }
    }
}