import * as THREE from 'three';

export class Engine{
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;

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

        this.renderer = new THREE.WebGLRenderer({
            antialias: true
        })

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        )

        container.appendChild(this.renderer.domElement)

        //cube

        const geometry = new THREE.BoxGeometry(1,1,1);
        const material = new THREE.MeshStandardMaterial({color:0x4488ff})
        const cube = new THREE.Mesh(geometry,material)

        this.scene.add(cube)

        //lighting
        const light = new THREE.DirectionalLight(0xffffff,3);
        light.position.set(5,5,5);
        this.scene.add(light);

        //animation
        this.animate(cube);
    }

    private animate(cube: THREE.Mesh){
        requestAnimationFrame(() => this.animate(cube));
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01; 
        this.renderer.render(this.scene, this.camera)
    }
}