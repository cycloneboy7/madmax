import * as THREE from 'three'

export class Cactus {
    public group: THREE.Group;
    constructor() {
        this.group = new THREE.Group()
        this.createCactus()
    }

    private createCactus() {
        const green = new THREE.MeshToonMaterial({color: 0x477b45})

        //Main
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 3.5,8), green)
        stem.position.y = 1.75
        this.group.add(stem)

        //left
        this.createArm(-0.65,1.7,green)

        //right 
        this.createArm(0.65,2.3,green)
    }

    private createArm(x:number, height:  number,material: THREE.Material) {
        const vertical = new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.25,1.4,8),material)
        vertical.position.set(x,height,0)
        this.group.add(vertical)

        const horizontal = new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.7,8), material)
        horizontal.position.set(x<0?-0.35:0.35, height-0.35, 0)
        this.group.add(horizontal)
    }
}
