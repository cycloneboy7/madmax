import * as THREE from 'three';
import { Car } from '../Scene/Car.ts'
import { Desert } from '../Scene/Desert.ts'
import { Mountains } from '../Scene/Mountains.ts'
import { Planet } from '../Scene/Planet.ts'
import { DesertProps } from '../Scene/desertProps.ts';
import { Sun } from '../Scene/Sun.ts'
import { Road } from '../Scene/Road.ts';
import { CarController } from '../controls/CarController.ts';
import { CameraController } from '../controls/CameraController.ts';
import { SkyTitle } from '../Scene/skyTitle.ts'

export class Engine{
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private animationFrameId: number | null = null;
    private clock: THREE.Clock = new THREE.Clock();
    private road: Road;
    private desertProps!: DesertProps
    private carController!: CarController
    private cameraController !: CameraController
    private resizeObserver: ResizeObserver | null = null
    private skyTitle!: SkyTitle
    private disposed = false

    constructor(container: HTMLElement) {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x202030);

        this.camera = new THREE.PerspectiveCamera(
            44,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        this.camera.position.z = 5;

        //light
        const ambient = new THREE.AmbientLight(0xffffff, 1.5)
        this.scene.add(ambient)
        const sunlight = new THREE.DirectionalLight(0xffc58a,3)
        sunlight.position.set(-20,30,-10)
        sunlight.castShadow = true;
        sunlight.shadow.mapSize.set(2048,2048)

        sunlight.shadow.camera.left = -50
        sunlight.shadow.camera.right = 50
        sunlight.shadow.camera.top = 50
        sunlight.shadow.camera.bottom = -50

        this.scene.add(sunlight)

        const hemisphereLight= new THREE.HemisphereLight(0xffd9b0,0x70452e,2)
        this.scene.add(hemisphereLight)

        this.scene.background = new THREE.Color(0xe9a66e)
        this.scene.fog = new THREE.Fog(0xe9a66e,35,120)


        //renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: true
        })

        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))

        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;
        this.renderer.shadowMap.enabled = true;

        this.renderer.shadowMap.type = THREE.PCFShadowMap;

        container.appendChild(this.renderer.domElement)
        this.resizeObserver = new ResizeObserver(this.handleResize)
        this.resizeObserver.observe(container)

        this.handleResize()

        //Mountains
        const mountains = new Mountains()
        this.scene.add(mountains.group)

        //Planets
        const planet = new Planet();
        this.scene.add(planet.group)

        //Desert props
        this.desertProps = new DesertProps();
        this.scene.add(this.desertProps.group)

        //sun
        const sun = new Sun()
        this.scene.add(sun.group)

        //Text
        this.skyTitle = new SkyTitle(this.renderer.capabilities.getMaxAnisotropy());
        this.scene.add(this.skyTitle.group);

        document.fonts?.ready.then(() => {
            if (!this.disposed) this.skyTitle.redraw();
        });

        //car model
        const car = new Car();

        this.scene.add(car.group);
        this.camera.position.set(5,3,6);
        this.camera.lookAt(0,0.8,0)

        car.group.traverse((object) => {
            if(object instanceof THREE.Mesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        })

        this.carController = new CarController(car.group)
        this.cameraController = new CameraController(this.camera, car.group)

        //desert
        const desert = new Desert()
        this.scene.add(desert.group)

        //road
        this.road = new Road();
        this.scene.add(this.road.group)

        this.animate()
    }
    private handleResize = () => {
        const canvas = this.renderer.domElement
        const container = canvas.parentElement

        if(!container) return;

        const width = container.clientWidth;
        const height = container.clientHeight;

        if(width === 0 || height === 0) return

        this.camera.aspect= width/height
        this.camera.updateProjectionMatrix()

        this.renderer.setSize(width,height,false)
    }
    private animate = () => {
        const speed = this.carController.getSpeed()
        this.animationFrameId = requestAnimationFrame(this.animate)
        const delta = this.clock.getDelta()
        this.road.update(delta,speed)
        this.desertProps.update(delta,speed);
        this.carController.update(delta)
        this.cameraController.update(delta)
        this.skyTitle.update(delta);
        this.renderer.render(this.scene, this.camera)
    }

    public startDriving() {
        this.cameraController.setMode('driving');
        this.skyTitle.hideOnDrive();
    }

    public dispose() {
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
        }

        this.resizeObserver?.disconnect()
        this.resizeObserver = null
        this.renderer.dispose();
        this.renderer.domElement.remove();

        this.disposed = true;
        this.skyTitle.dispose();
    }
}