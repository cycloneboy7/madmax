import * as THREE from 'three';

export class Sun{
    public group: THREE.Group;
    constructor(){
        this.group = new THREE.Group();        
        const geometry = new THREE.SphereGeometry(18.5,32,32)
        const material = new THREE.MeshBasicMaterial({color: 0xffd18a, fog: false})
        const sun = new THREE.Mesh(geometry, material)

        sun.position.set(-124,106,-320)

        this.group.add(sun)
    }
}