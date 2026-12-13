import * as THREE from 'three';

export class Sun{
    public group: THREE.Group;
    constructor(){
        this.group = new THREE.Group();        
        const geometry = new THREE.SphereGeometry(4,32,32)
        const material = new THREE.MeshBasicMaterial({color: 0xffd18a})
        const sun = new THREE.Mesh(geometry, material)

        sun.position.set(-25,24,-65)

        this.group.add(sun)
    }
}