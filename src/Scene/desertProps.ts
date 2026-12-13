import * as THREE from 'three';
import { Cactus } from './Cactus';

export class DesertProps {
    public group: THREE.Group;

    constructor() {
        this.group = new THREE.Group()
        this.createRocks()    
        this.createCacti()
    }

    private createRocks() {
        for (let i = 0; i < 50; i++) {
            const geometry = new THREE.DodecahedronGeometry(
                Math.random() * 0.8 + 0.4,
                0
            )

            const material = new THREE.MeshToonMaterial({color: 0x76513c})
            const rock = new THREE.Mesh(geometry,material)

            const x = (Math.random() - 0.5) * 65
            const z = (Math.random() - 0.5) * 65

            if (Math.abs(x) < 5) continue;

            rock.position.set(x,0.2,z)
            rock.rotation.set(
                Math.random(),
                Math.random() * Math.PI,
                Math.random()
            )

            rock.scale.y = Math.random() * 0.8 + 0.5

            this.group.add(rock)
        }
    }

    private createCacti() {
        for (let i = 0; i<12;i++) {
            const cactus = new Cactus()
            
            const x = (Math.random() - 0.5) * 65;
            const z = (Math.random() - 0.5) * 65;

            if (Math.abs(x) < 7) continue;

            cactus.group.position.set(x,0,z);
            const scale = Math.random()*0.5+0.7;
            cactus.group.scale.setScalar(scale)

            this.group.add(cactus.group)
        }
    }
}