import * as THREE from 'three';

export class Planet {
    public group: THREE.Group;

    constructor() {
        this.group = new THREE.Group();
        this.createPlanet()
    }

    private createPlanet() {
        const geometry = new THREE.SphereGeometry(9,48,48)
        const material = new THREE.MeshBasicMaterial(({color: 0xc66b50}));
        const planet = new THREE.Mesh(geometry, material)

        planet.position.set(20,17,-65)

        this.group.add(planet);
    }
}