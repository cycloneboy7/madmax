import * as THREE from 'three';

export class Mountains {
    public group: THREE.Group;

    constructor() {
        this.group = new THREE.Group()
        this.createMountainLayers()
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
                [-43,12],
                [-32,7],
                [-17,17],
                [-5,8],
                [10,14],
                [23,6],
                [38,15],
                [52,8]
            ]
        )

        this.createLayer(
            -40,
            0xa96340,
            [
                [-55,3],
                [-42,9],
                [-29,5],
                [-16,13],
                [-2,6],
                [12,11],
                [28,5],
                [42,10],
                [55,4]
            ]
        )

        this.createLayer(
            -27,
            0x88472f,
            [
                [-55,2],
                [-40,7],
                [-25,3],
                [-12,9],
                [2,4],
                [18,8],
                [35,3],
                [48,7],
                [55,2]
            ]
        )
    }
}