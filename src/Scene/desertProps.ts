import * as THREE from 'three';
import { getDesertHeight } from './Desert.ts';

interface BushSpec {
    x: number
    baseZ: number
    yaw: number
    tiltX: number
    tiltZ: number
    scaleX: number
    scaleY: number
    scaleZ: number
    tint: number
    variant: 0 | 1
}

interface CactusSpec {
    x: number;
    baseZ: number;
    yaw: number;
    tiltX: number;
    tiltZ: number;
    scale: number;
    tint: number;
}

const MIN_CORRIDOR_CLEARANCE = 3.2;
const MAX_SCATTER_X = 62
const LOOP_LENGTH = 176
const NEAR_Z = 24

function wrapCoord(value: number, min: number, span: number): number {
    return min + ((((value - min) % span) + span) % span);
}

function createSeededRandom(initialSeed: number) {
    let seed = initialSeed
    return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    }
}

function generateBushSpecs(seed = 2077): BushSpec[] {
    const rand = createSeededRandom(seed);
    const bushes: BushSpec[] = [];

    const curated: [number, number, number, 0 | 1][] = [
        [-9.2, -12, 1.35, 0],
        [-12.6, -24, 1.65, 1],
        [10.2, -18, 1.45, 0],
        [14.8, -32, 1.75, 1],
        [-15.4, -40, 1.55, 0],
        [9.4, -46, 1.25, 1],
        [-10.5, -58, 1.5, 1],
        [16.5, -62, 1.85, 0],
    ];

    for (const [bx, bz, bs, bv] of curated) {
        bushes.push({
            x: bx,
            baseZ: bz,
            yaw: rand() * Math.PI * 2,
            tiltX: (rand() - 0.5) * 0.1,
            tiltZ: (rand() - 0.5) * 0.1,
            scaleX: bs * (0.92 + rand() * 0.2),
            scaleY: bs * (0.85 + rand() * 0.25),
            scaleZ: bs * (0.92 + rand() * 0.2),
            tint: rand(),
            variant: bv,
        });
    }

    for (let i = 0; i < 112; i++) {
        const side = rand() > 0.5 ? 1 : -1;
        const x =
            side * (MIN_CORRIDOR_CLEARANCE + Math.pow(rand(), 1.2) * (MAX_SCATTER_X - MIN_CORRIDOR_CLEARANCE));
        const s = 0.85 + rand() * 1.45;
        bushes.push({
            x,
            baseZ: NEAR_Z - rand() * LOOP_LENGTH,
            yaw: rand() * Math.PI * 2,
            tiltX: (rand() - 0.5) * 0.14,
            tiltZ: (rand() - 0.5) * 0.14,
            scaleX: s * (0.88 + rand() * 0.35),
            scaleY: s * (0.78 + rand() * 0.35),
            scaleZ: s * (0.88 + rand() * 0.35),
            tint: rand(),
            variant: i % 2 === 0 ? 0 : 1,
        });
    }

    return bushes;
}

function createCartoonBushTexture(variant: 0 | 1): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, size, size);

    const cx = size * 0.5;
    const baseY = size * 0.94;

    const darkFill = variant === 0 ? '#4e4c28' : '#694624';
    const midFill = variant === 0 ? '#747038' : '#966936';
    const lightFill = variant === 0 ? '#a19852' : '#c99754';
    const ink = '#1a0d08';

    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    const branches: [number, number, number, number][] =
        variant === 0
            ? [
                [cx, baseY, cx - 54, baseY - 102],
                [cx, baseY, cx - 22, baseY - 138],
                [cx, baseY, cx + 16, baseY - 146],
                [cx, baseY, cx + 58, baseY - 106],
                [cx - 8, baseY - 14, cx - 78, baseY - 62],
                [cx + 8, baseY - 14, cx + 80, baseY - 64],
            ]
            : [
                [cx, baseY, cx - 64, baseY - 94],
                [cx, baseY, cx - 28, baseY - 134],
                [cx, baseY, cx + 4, baseY - 152],
                [cx, baseY, cx + 38, baseY - 128],
                [cx, baseY, cx + 70, baseY - 88],
                [cx, baseY - 12, cx - 86, baseY - 52],
                [cx, baseY - 12, cx + 88, baseY - 54],
            ];

    for (const [x0, y0, x1, y1] of branches) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 12, x1, y1);
        ctx.stroke();
    }

    const tufts: [number, number, number, number][] =
        variant === 0
            ? [
                [cx - 64, baseY - 60, 38, 28],
                [cx + 66, baseY - 62, 40, 28],
                [cx - 46, baseY - 104, 44, 34],
                [cx + 48, baseY - 106, 44, 34],
                [cx - 12, baseY - 136, 46, 36],
                [cx + 20, baseY - 134, 44, 34],
                [cx, baseY - 82, 58, 42],
            ]
            : [
                [cx - 72, baseY - 52, 34, 24],
                [cx + 74, baseY - 54, 34, 24],
                [cx - 52, baseY - 92, 38, 30],
                [cx + 56, baseY - 90, 38, 30],
                [cx - 20, baseY - 128, 38, 30],
                [cx + 26, baseY - 124, 38, 30],
                [cx + 4, baseY - 146, 34, 28],
                [cx, baseY - 78, 56, 38],
            ];

    const drawSpikyTuft = (tx: number, ty: number, rx: number, ry: number, expand: number) => {
        const spikes = 9;
        ctx.beginPath();
        for (let i = 0; i <= spikes * 2; i++) {
            const ang = (i / (spikes * 2)) * Math.PI * 2;
            const radMul = i % 2 === 0 ? 1.06 : 0.78;
            const px = tx + Math.cos(ang) * (rx + expand) * radMul;
            const py = ty + Math.sin(ang) * (ry + expand) * radMul;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
    };

    ctx.fillStyle = ink;
    for (const [tx, ty, rx, ry] of tufts) {
        drawSpikyTuft(tx, ty, rx, ry, 6);
        ctx.fill();
    }

    ctx.fillStyle = darkFill;
    for (const [tx, ty, rx, ry] of tufts) {
        drawSpikyTuft(tx, ty, rx, ry, 0);
        ctx.fill();
    }

    ctx.fillStyle = midFill;
    for (const [tx, ty, rx, ry] of tufts) {
        drawSpikyTuft(tx + 3, ty - 6, rx * 0.86, ry * 0.82, 0);
        ctx.fill();
    }

    ctx.fillStyle = lightFill;
    for (const [tx, ty, rx, ry] of tufts) {
        drawSpikyTuft(tx + 6, ty - 13, rx * 0.56, ry * 0.46, 0);
        ctx.fill();
    }

    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    for (const [tx, ty, rx, ry] of tufts) {
        ctx.beginPath();
        ctx.moveTo(tx - rx * 0.35, ty + ry * 0.15);
        ctx.lineTo(tx - rx * 0.05, ty - ry * 0.12);
        ctx.moveTo(tx + rx * 0.1, ty + ry * 0.2);
        ctx.lineTo(tx + rx * 0.34, ty - ry * 0.05);
        ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createCrossedBushGeometry(width: number, height: number): THREE.BufferGeometry {
    const planes = 3;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let p = 0; p < planes; p++) {
        const ang = (p * Math.PI) / planes;
        const dx = Math.cos(ang) * (width * 0.5);
        const dz = Math.sin(ang) * (width * 0.5);
        const base = p * 4;

        positions.push(-dx, -0.1, -dz, dx, -0.1, dz, -dx, height, -dz, dx, height, dz);
        uvs.push(0, 0, 1, 0, 0, 1, 1, 1);
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
}

function generateCatcusSpecs(seed = 4099): CactusSpec[] {
    const rand = createSeededRandom(seed)
    const cacti: CactusSpec[] = []

    const curated: [number, number, number][] = [
        [-11.8, -20, 1.05],
        [12.8, -28, 1.15],
        [-17.5, -48, 1.25],
        [16.2, -56, 1.1],
    ]

    for (const [cx, cz, cs] of curated) {
        cacti.push({
            x: cx,
            baseZ: cz,
            yaw: (rand() - 0.5) * 0.7,
            tiltX: (rand() - 0.5) * 0.06,
            tiltZ: (rand() - 0.5) * 0.06,
            scale: cs,
            tint: rand(),
        })
    }

    for (let i = 0; i < 24; i++) {
        const side = rand() > 0.5 ? 1 : -1
        const x = side * (3.8 + Math.pow(rand(), 1.25) * (MAX_SCATTER_X - 3.8))
        cacti.push({
            x,
            baseZ: NEAR_Z - rand() * LOOP_LENGTH,
            yaw: (rand() - 0.5) * 0.45,
            tiltX: (rand() - 0.5) * 0.08,
            tiltZ: (rand() - 0.5) * 0.08,
            scale: 0.8 + rand() * 0.6,
            tint: rand(),
        })
    }

    return cacti
}

function createCartoonCactusTexture(): THREE.CanvasTexture {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size;
    canvas.height = size
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, size, size)

    const ink = '#1a0d08'
    const darkGreen = '#2e572d'
    const midGreen = '#477b45'
    const lightGreen = '#7bb567'

    const strokeSaguro = (offsetX: number, extraWidth: number, color: string) => {
        ctx.strokeStyle = color;
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        //centre
        ctx.lineWidth = 34 + extraWidth
        ctx.beginPath()
        ctx.moveTo(128 + offsetX, 246)
        ctx.lineTo(128 + offsetX, 34)
        ctx.stroke()

        //lower-left arm
        ctx.lineWidth = 22 + extraWidth
        ctx.beginPath()
        ctx.moveTo(128 + offsetX, 168)
        ctx.quadraticCurveTo(74 + offsetX, 168, 74 + offsetX, 144)
        ctx.lineTo(74 + offsetX, 94)
        ctx.stroke()

        // Higher-right arm
        ctx.beginPath()
        ctx.moveTo(128 + offsetX, 134)
        ctx.quadraticCurveTo(182 + offsetX, 134, 182 + offsetX, 110)
        ctx.lineTo(182 + offsetX, 64)
        ctx.stroke();
    }

    strokeSaguro(0, 12, ink)
    strokeSaguro(0, 0, darkGreen)
    strokeSaguro(3, -10, midGreen)

    ctx.strokeStyle = lightGreen;
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(137, 232);
    ctx.lineTo(137, 34);
    ctx.moveTo(79, 138);
    ctx.lineTo(79, 94);
    ctx.moveTo(187, 108);
    ctx.lineTo(187, 64);
    ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(124, 236);
    ctx.lineTo(124, 48);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createCrossedCactusGeometry(width: number, height: number): THREE.BufferGeometry {
    const planes = 1
    const positions: number[] = []
    const uvs: number[] = []
    const indices: number[] = []

    for (let p = 0; p < planes; p++) {
        const ang = (p * Math.PI) / planes;
        const dx = Math.cos(ang) * (width * 0.5)
        const dz = Math.sin(ang) * (width * 0.5)
        const base = p * 4

        positions.push(-dx, -0.08, -dz, dx, -0.08, dz, -dx, height, -dz, dx, height, dz)
        uvs.push(0, 0, 1, 0, 0, 1, 1, 1)
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return geo
}
function createDustSpriteTexture(): THREE.CanvasTexture {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 224, 184, 0.95)');
    g.addColorStop(0.45, 'rgba(232, 168, 112, 0.48)');
    g.addColorStop(1, 'rgba(232, 168, 112, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

export class DesertProps {
    public group: THREE.Group;

    private worldX = 0;
    private worldDistance = 0;
    private elapsedSeconds = 0;

    private readonly specs0: BushSpec[];
    private readonly specs1: BushSpec[];
    private readonly bushesInst0: THREE.InstancedMesh;
    private readonly bushesInst1: THREE.InstancedMesh;
    private readonly dummy = new THREE.Object3D();

    private readonly cactusSpecs: CactusSpec[];
    private readonly cactusInst: THREE.InstancedMesh;
    private readonly cactusHit: Uint8Array;
    private readonly cactusScreenX: Float32Array;
    private readonly cactusScreenZ: Float32Array;

    private readonly dustCount = 100;
    private readonly dustGeo: THREE.BufferGeometry;
    private readonly dustPhases: Float32Array;

    private readonly geometries: THREE.BufferGeometry[] = [];
    private readonly materials: THREE.Material[] = [];
    private readonly textures: THREE.Texture[] = [];

    constructor(maxAnisotropy = 4) {
        this.group = new THREE.Group()
        const allSpecs = generateBushSpecs(2077);
        this.specs0 = allSpecs.filter((b) => b.variant === 0)
        this.specs1 = allSpecs.filter((b) => b.variant === 1)

        const tex0 = createCartoonBushTexture(0)
        const tex1 = createCartoonBushTexture(1)
        tex0.anisotropy = maxAnisotropy
        tex1.anisotropy = maxAnisotropy
        this.textures.push(tex0, tex1)

        const bushGeo = createCrossedBushGeometry(2.15, 1.55);
        this.geometries.push(bushGeo)

        const mat0 = new THREE.MeshBasicMaterial({
            map: tex0,
            alphaTest: 0.42,
            side: THREE.DoubleSide
        })
        const mat1 = new THREE.MeshBasicMaterial({
            map: tex1,
            alphaTest: 0.42,
            side: THREE.DoubleSide,
        })
        this.materials.push(mat0, mat1)

        this.bushesInst0 = new THREE.InstancedMesh(bushGeo, mat0, this.specs0.length)
        this.bushesInst1 = new THREE.InstancedMesh(bushGeo, mat1, this.specs1.length)

        this.bushesInst0.frustumCulled = false
        this.bushesInst1.frustumCulled = false

        const tint = new THREE.Color()
        this.specs0.forEach((b, i) => {
            tint.setRGB(0.88 + b.tint * 0.2, 0.82 + b.tint * 0.18, 0.76 + b.tint * 0.16);
            this.bushesInst0.setColorAt(i, tint);
        })
        this.specs1.forEach((b, i) => {
            tint.setRGB(0.88 + b.tint * 0.2, 0.82 + b.tint * 0.18, 0.76 + b.tint * 0.16);
            this.bushesInst1.setColorAt(i, tint);
        })

        if (this.bushesInst0.instanceColor)
            this.bushesInst0.instanceColor.needsUpdate = true
        if (this.bushesInst1.instanceColor)
            this.bushesInst1.instanceColor.needsUpdate = true

        this.group.add(this.bushesInst0, this.bushesInst1)

        this.cactusSpecs = generateCatcusSpecs(4099)
        this.cactusHit = new Uint8Array(this.cactusSpecs.length)
        this.cactusScreenX = new Float32Array(this.cactusSpecs.length)
        this.cactusScreenZ = new Float32Array(this.cactusSpecs.length)

        const cactusTex = createCartoonCactusTexture()
        cactusTex.anisotropy = maxAnisotropy
        this.textures.push(cactusTex)

        const cactusGeo = createCrossedCactusGeometry(2.4, 3.5)
        this.geometries.push(cactusGeo)

        const cactusMat = new THREE.MeshBasicMaterial({
            map: cactusTex,
            alphaTest: 0.42,
            side: THREE.DoubleSide
        })
        this.materials.push(cactusMat)

        this.cactusInst = new THREE.InstancedMesh(cactusGeo,cactusMat,this.cactusSpecs.length)
        this.cactusInst.frustumCulled = false

        this.cactusSpecs.forEach((c,i) => {
            tint.setRGB(0.88 + c.tint * 0.18, 0.9 + c.tint * 0.15, 0.85 + c.tint * 0.16)
            this.cactusInst.setColorAt(i,tint)
        })

        if(this.cactusInst.instanceColor) {
            this.cactusInst.instanceColor.needsUpdate = true
        }

        this.group.add(this.cactusInst)

        const dustPositions = new Float32Array(this.dustCount * 3)
        this.dustPhases = new Float32Array(this.dustCount)
        for (let i = 0; i < this.dustCount; i++) {
            dustPositions[i * 3] = ((i * 37.3) % 44) - 22;
            dustPositions[i * 3 + 1] = 0.4 + ((i * 19.1) % 8.0);
            dustPositions[i * 3 + 2] = 10 - ((i * 29.7) % 48);
            this.dustPhases[i] = i * 1.73;
        }

        this.dustGeo = new THREE.BufferGeometry()

        this.dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
        this.geometries.push(this.dustGeo)

        const dustSprite = createDustSpriteTexture()
        this.textures.push(dustSprite)

        const dustMat = new THREE.PointsMaterial({
            color: 0xf4be84,
            map: dustSprite,
            size: 0.24,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.5,
            depthWrite: false,
        })

        this.materials.push(dustMat)

        const dustPoints = new THREE.Points(this.dustGeo, dustMat)
        dustPoints.frustumCulled = false
        this.group.add(dustPoints)

        this.updateBatch(this.bushesInst0, this.specs0)
        this.updateBatch(this.bushesInst1, this.specs1)

        this.updateCactusBatch()
    }


    private updateCactusBatch() {
        const minZ = NEAR_Z - LOOP_LENGTH;
        const spanX = MAX_SCATTER_X * 2;
        for (let i = 0; i < this.cactusSpecs.length; i++) {
            const c = this.cactusSpecs[i];
            const x = wrapCoord(c.x - this.worldX, -MAX_SCATTER_X, spanX);
            const z = wrapCoord(c.baseZ + this.worldDistance, minZ, LOOP_LENGTH);
            this.cactusScreenX[i] = x;
            this.cactusScreenZ[i] = z;

            // Respawn smashed cacti once they wrap back into the far horizon
            if (this.cactusHit[i] && z < -40) {
                this.cactusHit[i] = 0;
            }

            const y = getDesertHeight(x + this.worldX, z - this.worldDistance) - 0.06;

            this.dummy.position.set(x, y, z);
            this.dummy.rotation.set(c.tiltX, c.yaw, c.tiltZ);
            this.dummy.scale.setScalar(this.cactusHit[i] ? 0 : c.scale);
            this.dummy.updateMatrix();
            this.cactusInst.setMatrixAt(i, this.dummy.matrix);
        }
        this.cactusInst.instanceMatrix.needsUpdate = true;
    }

    public checkCactusCollision(playerX: number): number | null {
        for (let i = 0; i < this.cactusSpecs.length; i++) {
            if (this.cactusHit[i]) continue;
            const x = this.cactusScreenX[i];
            const z = this.cactusScreenZ[i];
            const hitHalfWidth = 1.05 + 0.35 * this.cactusSpecs[i].scale;

            if (z > -2.3 && z < 1.8 && Math.abs(x - playerX) < hitHalfWidth) {
                this.cactusHit[i] = 1;
                return x;
            }
        }
        return null;
    }

    public resetCacti() {
        this.cactusHit.fill(0);
        this.updateCactusBatch();
    }
    private updateBatch(inst: THREE.InstancedMesh, specs: BushSpec[]) {
        const minZ = NEAR_Z - LOOP_LENGTH;
        const spanX = MAX_SCATTER_X * 2;
        for (let i = 0; i < specs.length; i++) {
            const b = specs[i];
            const x = wrapCoord(b.x - this.worldX, -MAX_SCATTER_X, spanX);
            const z = wrapCoord(b.baseZ + this.worldDistance, minZ, LOOP_LENGTH);
            const y = getDesertHeight(x + this.worldX, z - this.worldDistance) - 0.04;

            this.dummy.position.set(x, y, z);
            this.dummy.rotation.set(b.tiltX, b.yaw, b.tiltZ);
            this.dummy.scale.set(b.scaleX, b.scaleY, b.scaleZ);
            this.dummy.updateMatrix();
            inst.setMatrixAt(i, this.dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
    }
    public update(
        delta: number,
        speed: number,
        lateralSpeed = 0,
        worldX?: number,
        worldDistance?: number
    ) {
        this.worldDistance = worldDistance ?? this.worldDistance + speed * delta;
        this.worldX = worldX ?? this.worldX + lateralSpeed * delta;
        this.elapsedSeconds += delta

        this.updateBatch(this.bushesInst0, this.specs0)
        this.updateBatch(this.bushesInst1, this.specs1)
        this.updateCactusBatch()

        const pos = this.dustGeo.attributes.position as THREE.BufferAttribute

        for (let i = 0; i < this.dustCount; i++) {
            let x = pos.getX(i) + (5.2 - lateralSpeed) * delta
            let y = pos.getY(i) + Math.sin(this.elapsedSeconds * 1.6 + this.dustPhases[i]) * delta * 0.45;
            let z = pos.getZ(i) + delta * Math.max(8, speed * 0.5)

            if (x > 22) x -= 44
            if (x < -22) x += 44
            if (z > 12) z -= 48
            if (y < 0.25) y = 7.5
            if (y > 8.5) y = 0.6

            pos.setXYZ(i, x, y, z)
        }
        pos.needsUpdate = true
    }

    public dispose() {
        this.geometries.forEach((g) => g.dispose());
        this.materials.forEach((m) => m.dispose());
        this.textures.forEach((t) => t.dispose());
    }
}