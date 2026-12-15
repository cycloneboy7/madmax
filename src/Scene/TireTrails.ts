import * as THREE from 'three';
import { getDesertHeight } from './Desert.ts';

interface TrailSample {
    wx: number;
    wz: number;
    yaw: number;
}

function createTrailRibbonTexture(): THREE.CanvasTexture {
    const w = 128;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#381b12';
    ctx.fillRect(10, 0, w - 20, h);
    ctx.fillStyle = '#f4dec2';
    ctx.fillRect(18, 0, w - 36, h);
    ctx.fillStyle = '#e2be96';
    ctx.fillRect(38, 0, w - 76, h);

    ctx.globalCompositeOperation = 'destination-in';
    const vGrad = ctx.createLinearGradient(0, 0, 0, h);
    vGrad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    vGrad.addColorStop(0.82, 'rgba(255,255,255,1.0)');
    vGrad.addColorStop(0.96, 'rgba(255,255,255,0.35)');
    vGrad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, w, h);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createRibbonGeometry(segmentCount: number): THREE.BufferGeometry {
    const positions = new Float32Array(segmentCount * 2 * 3);
    const uvs = new Float32Array(segmentCount * 2 * 2);
    const indices: number[] = [];

    for (let i = 0; i < segmentCount; i++) {
        const v = i / (segmentCount - 1);
        uvs[i * 4] = 0;
        uvs[i * 4 + 1] = v;
        uvs[i * 4 + 2] = 1;
        uvs[i * 4 + 3] = v;

        if (i < segmentCount - 1) {
            const a = i * 2;
            indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
}

export class TireTrails {
    public group: THREE.Group;

    private readonly sampleCount = 56;
    private readonly zStep = 0.72;
    private samples: TrailSample[] = [];
    private accumDist = 0;
    private worldX = 0;
    private worldDistance = 0;
    private currentOpacity = 1;

    private readonly ribbonTex: THREE.CanvasTexture;
    private readonly ribbonMat: THREE.MeshBasicMaterial;
    private readonly leftGeo: THREE.BufferGeometry;
    private readonly rightGeo: THREE.BufferGeometry;
    private readonly leftRibbon: THREE.Mesh;
    private readonly rightRibbon: THREE.Mesh;

    constructor() {
        this.group = new THREE.Group();

        for (let i = 0; i < this.sampleCount; i++) {
            this.samples.push({ wx: 0, wz: i * this.zStep, yaw: 0 });
        }

        this.ribbonTex = createTrailRibbonTexture();
        this.ribbonMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            map: this.ribbonTex,
            transparent: true,
            opacity: 1,
            depthWrite: false,
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -4,
            polygonOffsetUnits: -4,
            fog: false,
        });

        this.leftGeo = createRibbonGeometry(this.sampleCount);
        this.rightGeo = createRibbonGeometry(this.sampleCount);

        this.leftRibbon = new THREE.Mesh(this.leftGeo, this.ribbonMat);
        this.rightRibbon = new THREE.Mesh(this.rightGeo, this.ribbonMat);
        this.leftRibbon.frustumCulled = false;
        this.rightRibbon.frustumCulled = false;
        this.leftRibbon.renderOrder = 3;
        this.rightRibbon.renderOrder = 3;
        this.group.add(this.leftRibbon, this.rightRibbon);
    }

    private advanceHistory(carX: number, carYaw: number) {
        for (let i = this.samples.length - 1; i >= 1; i--) {
            const prev = this.samples[i - 1];
            this.samples[i].wx = prev.wx;
            this.samples[i].wz = prev.wz;
            this.samples[i].yaw = prev.yaw;
        }
        this.samples[0].wx = carX + this.worldX;
        this.samples[0].wz = -this.worldDistance;
        this.samples[0].yaw = carYaw;
    }

    private updateRibbon(geo: THREE.BufferGeometry, wheelSideOffset: number) {
        const pos = geo.attributes.position as THREE.BufferAttribute;
        const baseHalfWidth = 0.24;

        for (let i = 0; i < this.samples.length; i++) {
            const s = this.samples[i];
            const frac = i / (this.samples.length - 1);
            const halfW = baseHalfWidth * (0.9 + frac * 0.7);
            const cosY = Math.cos(s.yaw);
            const sinY = Math.sin(s.yaw);

            const cx = s.wx - this.worldX + wheelSideOffset * cosY;
            const cz = s.wz + this.worldDistance + 1.3 - wheelSideOffset * sinY;

            const yLeft = getDesertHeight(cx - halfW + this.worldX, cz - this.worldDistance) + 0.05;
            const yRight = getDesertHeight(cx + halfW + this.worldX, cz - this.worldDistance) + 0.05;

            pos.setXYZ(i * 2, cx - halfW, yLeft, cz);
            pos.setXYZ(i * 2 + 1, cx + halfW, yRight, cz);
        }
        pos.needsUpdate = true;
    }

    public update(
        delta: number,
        speed: number,
        carX: number,
        carYaw: number,
        steer: number,
        isMenu = false,
        worldX?: number,
        worldDistance?: number
    ) {
        const distDelta = speed * delta;
        this.worldDistance = worldDistance ?? this.worldDistance + distDelta;
        if (worldX !== undefined) {
            this.worldX = worldX;
        }
        this.accumDist += distDelta;

        while (this.accumDist >= this.zStep) {
            this.accumDist -= this.zStep;
            this.advanceHistory(carX, carYaw);
        }

        this.samples[0].wx = carX + this.worldX;
        this.samples[0].wz = -this.worldDistance;
        this.samples[0].yaw = carYaw;

        const steerMag = Math.abs(steer);
        const targetOpacity = isMenu
            ? 1
            : steerMag > 0.05
              ? THREE.MathUtils.clamp(steerMag * 1.4, 0, 1)
              : 0;
        const dampSpeed = targetOpacity > this.currentOpacity ? 10 : 4;
        this.currentOpacity = THREE.MathUtils.damp(this.currentOpacity, targetOpacity, dampSpeed, delta);

        const isVisible = this.currentOpacity > 0.01;
        this.leftRibbon.visible = isVisible;
        this.rightRibbon.visible = isVisible;
        this.ribbonMat.opacity = this.currentOpacity;

        if (!isVisible) return;

        this.updateRibbon(this.leftGeo, -0.95);
        this.updateRibbon(this.rightGeo, 0.95);
    }

    public dispose() {
        this.leftGeo.dispose();
        this.rightGeo.dispose();
        this.ribbonMat.dispose();
        this.ribbonTex.dispose();
    }
}
