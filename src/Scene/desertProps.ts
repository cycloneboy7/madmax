import * as THREE from 'three';
import { Cactus } from './Cactus';

export class DesertProps {
    public group: THREE.Group;
    private movingProps: THREE.Group[] = [];

    private readonly RECYCLE_DISTANCE = 100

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

            const prop = new THREE.Group()
            prop.add(rock)

            this.movingProps.push(prop)
            this.group.add(prop)
            rock.castShadow = true;
            rock.receiveShadow = true;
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

            this.movingProps.push(cactus.group)
            this.group.add(cactus.group)
        }
    }

    public update(delta: number, speed: number) {
        for (const prop of this.movingProps) {
            prop.position.z += speed * delta

            if (prop.position.z>15){
                prop.position.z -= this.RECYCLE_DISTANCE
            }
        }
    }
}