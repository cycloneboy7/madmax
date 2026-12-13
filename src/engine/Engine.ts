import * as THREE from 'three';
import { Car } from '../Scene/Car.ts'
import { Desert } from '../Scene/Desert.ts'
import { Mountains } from '../Scene/Mountains.ts'
import { Planet } from '../Scene/Planet.ts'
import { DesertProps } from '../Scene/desertProps.ts';

export class Engine{
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private animationFrameId: number | null = null;

    constructor(container: HTMLElement) {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x202030);

        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        this.camera.position.z = 5;

        //light
        const ambient = new THREE.AmbientLight(0xffffff, 1.5)
        this.scene.add(ambient)
        const sunlight = new THREE.DirectionalLight(0xffffff,3)
        sunlight.position.set(5,10,5)
        this.scene.add(sunlight)

        const hemishpere = new THREE.HemisphereLight(0xffffff,0x806050,2)
        this.scene.add(hemishpere)

        this.scene.background = new THREE.Color(0xe9a66e)
        this.scene.fog = new THREE.Fog(0xe9a66e,35,120)

        this.renderer = new THREE.WebGLRenderer({
            antialias: true
        })

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        )

        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;

        container.appendChild(this.renderer.domElement)

        //Mountains
        const mountains = new Mountains()
        this.scene.add(mountains.group)

        //Planets
        const planet = new Planet();
        this.scene.add(planet.group)

        //Desert props
        const props = new DesertProps()
        this.scene.add(props.group)


        //car model
        const car = new Car();

        this.scene.add(car.group);
        this.camera.position.set(5,3,6);
        this.camera.lookAt(0,0.8,0)

        //desert
        const desert = new Desert()
        this.scene.add(desert.group)

        this.animate(car.group)
    }

    private animate(object: THREE.Object3D){
        this.animationFrameId = requestAnimationFrame(() => this.animate(object));
        object.rotation.y += 0.003;
        this.renderer.render(this.scene, this.camera)
    }

    public dispose() {
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
        }
        this.renderer.dispose();
        this.renderer.domElement.remove();
    }
}