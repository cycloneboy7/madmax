import * as THREE from 'three';
import { Car } from '../Scene/Car.ts'
import { Desert } from '../Scene/Desert.ts'
import { Mountains } from '../Scene/Mountains.ts'
import { Planet } from '../Scene/Planet.ts'
import { DesertProps } from '../Scene/desertProps.ts';
import { Sun } from '../Scene/Sun.ts'
import { CarController } from '../controls/CarController.ts';
import { CameraController } from '../controls/CameraController.ts';
import { SkyTitle } from '../Scene/skyTitle.ts'
import { TireTrails } from '../Scene/TireTrails.ts';
import {
    createInitialDirector,
    createInitialEnemyPack,
    stepEnemyPack,
    type EnemyCarState,
    type PursuitDirector,
} from '../controls/EnemyPursuit.ts';
import { WastelandEnemies } from '../Scene/WastelandEnemies.ts';
import { SoundEngine } from '../Scene/audio/SoundEngine.ts';

export interface GameHudState {
  armor: number;
  maxArmor: number;
  distanceMeters: number;
  warning: boolean;
  hitFlash: boolean;
  gameOver: boolean;
}

export class Engine{
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private animationFrameId: number | null = null;
    private clock: THREE.Clock = new THREE.Clock();
    private desertProps!: DesertProps
    private desert!: Desert;
    private carController!: CarController
    private cameraController !: CameraController
    private resizeObserver: ResizeObserver | null = null
    private skyTitle!: SkyTitle
    private disposed = false
    private car!: Car
    private tireTrails!: TireTrails
    private isDriving = false
    private enemyPack: EnemyCarState[] = createInitialEnemyPack();
    private wastelandEnemies!: WastelandEnemies;
    private elapsedSeconds = 0;

    private director: PursuitDirector = createInitialDirector();
    private armor = 3;
    private readonly maxArmor = 3;
    private invulnTimer = 0;
    private gameOver = false;
    private onHudChange?: (hud: GameHudState) => void;


    private sound: SoundEngine;
    private prevWarning = false;
    constructor(container: HTMLElement, onHudChange?: (hud: GameHudState) => void) {
        this.onHudChange = onHudChange;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x202030);

        this.camera = new THREE.PerspectiveCamera(
            44,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        this.camera.position.z = 5; 

        //sound
        const savedMuted = localStorage.getItem('madmax_muted') === '1'
        this.sound = new SoundEngine(savedMuted);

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
        this.scene.fog = new THREE.Fog(0xe9a66e,45,140)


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
        this.desertProps = new DesertProps(this.renderer.capabilities.getMaxAnisotropy())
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
        this.car = new Car();

        this.scene.add(this.car.group);
        this.camera.position.set(5,3,6);
        this.camera.lookAt(0,0.8,0)

        this.car.group.traverse((object) => {
            if(object instanceof THREE.Mesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        })

        this.carController = new CarController(this.car.group,this.car.wheelGroups,this.car.frontWheelPivots)
        this.cameraController = new CameraController(this.camera, this.car.group)

        this.tireTrails = new TireTrails()
        this.scene.add(this.tireTrails.group)

        this.wastelandEnemies = new WastelandEnemies(
            this.enemyPack,
            this.renderer.capabilities.getMaxAnisotropy()
        );
        this.scene.add(this.wastelandEnemies.group);

        //desert
        this.desert = new Desert(this.renderer.capabilities.getMaxAnisotropy())
        this.scene.add(this.desert.group)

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
        this.animationFrameId = requestAnimationFrame(this.animate)
        const delta = this.clock.getDelta()
        this.carController.update(delta)

        const speed = this.carController.getSpeed()
        const vx = this.carController.getLateralSpeed()
        const worldX = this.carController.getWorldX()
        const worldDistance = this.carController.getWorldDistance()

        this.desert.update(worldX, worldDistance)
        this.desertProps.update(delta, speed, vx, worldX, worldDistance);
        this.cameraController.update(delta)
        this.skyTitle.update(delta, this.car.group.position.x,this.car.group.position.y);
        this.tireTrails.update(
            delta,
            speed,
            this.car.group.position.x,
            this.carController.getYaw(),
            this.carController.getSteer(),
            !this.isDriving,
            worldX,
            worldDistance
        )
        this.elapsedSeconds += delta;
        if (this.invulnTimer > 0) {
            this.invulnTimer = Math.max(0, this.invulnTimer - delta);
        }

        this.sound.updateLoop(
            speed,
            this.carController.getBoostFactor(),
            this.carController.getSteer(),
            this.isDriving && !this.gameOver
        );

        const wasLunging = this.enemyPack.some((e) => e.attackPhase === 'lunge');
        const stepRes = stepEnemyPack(
            this.enemyPack,
            this.director,
            {
                playerX: this.car.group.position.x,
                playerSpeed: speed,
                playerBoostFactor: this.carController.getBoostFactor(),
                worldX,
                worldDistance,
                elapsedSeconds: this.elapsedSeconds,
                isDriving: this.isDriving,
            },
            delta
        );
        this.enemyPack = stepRes.enemies;
        this.director = stepRes.director;

        if (stepRes.telegraphActive && !this.prevWarning && !this.gameOver) {
            this.sound.playWarningHorn();
        }
        this.prevWarning = stepRes.telegraphActive;

        if (stepRes.hitPlayerByX !== null) {
            this.applyPlayerDamage(stepRes.hitPlayerByX);
        } else if (
            wasLunging &&
            !stepRes.enemies.some((e) => e.attackPhase === 'lunge')
        ) {
            this.sound.playDodgeWhoosh();
        }

        const cactusHitX =
            this.isDriving && !this.gameOver
                ? this.desertProps.checkCactusCollision(this.car.group.position.x)
                : null;
        if (cactusHitX !== null) {
            this.applyPlayerDamage(cactusHitX);
        }

        this.wastelandEnemies.update(this.enemyPack, worldX, worldDistance, this.elapsedSeconds);
        this.renderer.render(this.scene, this.camera);

        this.onHudChange?.({
            armor: this.armor,
            maxArmor: this.maxArmor,
            distanceMeters: Math.floor(worldDistance),
            warning: stepRes.telegraphActive && !this.gameOver,
            hitFlash: this.invulnTimer > 1.15,
            gameOver: this.gameOver,
        });

    }

    private applyPlayerDamage(impactX: number) {
        if (this.invulnTimer > 0 || this.gameOver || !this.isDriving) return;
        this.armor = Math.max(0, this.armor - 1);
        this.invulnTimer = 1.4;
        this.cameraController.triggerShake(0.55);
        this.carController.applyImpact(impactX);

        const isFatal = this.armor <= 0;
        this.sound.playHit(isFatal);

        if (isFatal) {
            this.gameOver = true;
            this.isDriving = false;
            this.carController.setEnabled(false);
            this.carController.setStopped(true);
        }
    }

    public startDriving() {
        this.isDriving = true;
        this.cameraController.setMode('driving');
        this.carController.setStopped(false);
        this.carController.setEnabled(true);
        this.skyTitle.hideOnDrive();
        this.sound.unlock()
        this.sound.playUiClick()
    }

    public returnToMenu() {
        this.isDriving = false;
        this.cameraController.setMode('menu');
        this.carController.setEnabled(false);
        this.carController.setStopped(true);
        this.skyTitle.showOnMenu();
        this.sound.playUiClick()
        this.prevWarning = false
    }

    public restartGame() {
        this.armor = this.maxArmor;
        this.invulnTimer = 0;
        this.gameOver = false;
        this.isDriving = true;
        this.enemyPack = createInitialEnemyPack();
        this.director = createInitialDirector();
        this.desertProps.resetCacti();
        this.carController.reset();
        this.cameraController.setMode('driving');
        this.skyTitle.hideOnDrive();
        this.sound.unlock();
        this.sound.playUiClick();
        this.prevWarning = false;
    }

    public setMuted(muted: boolean) {
        this.sound.unlock();
        this.sound.setMuted(muted);
        localStorage.setItem('madmax_muted', muted ? '1' : '0');
    }

    public isMuted(): boolean {
        return this.sound.isMuted();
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

        this.desert.dispose()
        this.desertProps.dispose()

        this.carController.dispose()
        this.tireTrails.dispose()
        this.wastelandEnemies.dispose()

        this.sound.dispose()
    }
}