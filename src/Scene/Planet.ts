import * as THREE from 'three';

export class Planet {
    public group: THREE.Group;

    constructor() {
        this.group = new THREE.Group();
        this.createPlanet()
    }

    private createPlanet() {
        const geometry = new THREE.SphereGeometry(41.5,48,48)
        const material = new THREE.MeshBasicMaterial(({color: 0xc66b50,fog:false}));
        const planet = new THREE.Mesh(geometry, material)

        planet.position.set(83,74,-320)

        this.group.add(planet);
    }
}