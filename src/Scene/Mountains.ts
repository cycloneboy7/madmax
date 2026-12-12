import * as THREE from 'three';

export class Mountains {
    public group: THREE.Group;

    constructor() {
        this.group = new THREE.Group()



    }

    private createLayer(z:number, color: number, peaks: [number,number][]) {
        const shape = new THREE.Shape()

        // bottom-left
        shape.moveTo(-65,-1)

        for(const [x,y] of peaks) {
            shape.lineTo(x,y)
        }

        shape.lineTo(65,-1)
        shape.lineTo(-65,-1)
        shape.closePath()

        const geometry = new THREE.ShapeGeometry(shape)
        const material = new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide})
        const mountain = new THREE.Mesh(geometry, material)

        mountain.position.set(0,0,z)
        this.group.add(mountain)
    }

    private createMountainLayers() {
        this.createLayer(
            -55,
            0xb87954,
            [
                [-55,4],
            ]
        )
    }
}