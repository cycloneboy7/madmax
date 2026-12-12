import * as THREE from 'three';

export class Desert {
    public group: THREE.Group

    constructor() {
        this.group = new THREE.Group()
        this.createGround()
    }

    private createGround() {
        const geometry = new THREE.PlaneGeometry(80,80,120,120) // w,h,hs,vs

        geometry.rotateX(-Math.PI/2)

        const positions = geometry.attributes.position;

        const smoothStep = (min: number, max: number,value: number) => {
            const t = THREE.MathUtils.clamp((value-min)/(max - min), 0,1)
            return t * t *(3-2*t) 
        }

        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const z = positions.getZ(i)

            const distanceFromRoad = Math.abs(x);

            const duneFade = smoothStep(4,17,distanceFromRoad)
            //change dunes
            const wave1 = Math.sin(z*0.31+x*0.035) *2.4
            const wave2 = Math.sin(z *0.32 - x*0.06) * 0.8

            const height = (wave1 + wave2) * duneFade;

            positions.setY(i,height)
        }
        
        positions.needsUpdate = true;
        geometry.computeVertexNormals();
        const material = new THREE.MeshStandardMaterial({
            color: 0xc98b4a,
            roughness: 1,
            metalness: 0,
            flatShading: false
        })

        const ground = new THREE.Mesh(geometry,material)
        ground.position.y = -0.02
        ground.receiveShadow = true

        this.group.add(ground);
    }

}