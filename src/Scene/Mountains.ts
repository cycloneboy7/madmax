import * as THREE from 'three';

interface RidgeConfig {
    z: number;
    width: number;
    segments: number;
    maxHeight: number;
    valleyWidth: number;
    seed:number;
    fillHex:number
    inkHex: number
    inkOpacity: number
    hazeHeight: number;
}

export class Mountains {
    public group: THREE.Group;

    constructor() {
        this.group = new THREE.Group()
        this.createMountainLayers()
        this.createHorizonMist()
    }

    private sampleRidgeHeight(x: number, cfg: RidgeConfig): number {
        const t = x*0.016 + cfg.seed;
        const raw =
            0.55 +
            0.26 * Math.sin(t * 1.1) +
            0.16 * Math.cos(t * 2.3 + cfg.seed) +
            0.09 * Math.sin(t * 4.7 - cfg.seed * 0.7) +
            0.04 * Math.cos(t * 9.1)
        const valleyFactor = cfg.valleyWidth > 0 ? 1 - Math.exp(-(x * x) / (cfg.valleyWidth * cfg.valleyWidth)) : 1

        return Math.max(1.5,raw*cfg.maxHeight * valleyFactor)
    }

    private createLayer(cfg: RidgeConfig) {
        const cols = cfg.segments + 1;
        const positions = new Float32Array(cols * 2 * 3);
        const crestPositions = new Float32Array(cols * 3);
        const indices: number[] = [];

        for (let i = 0; i < cols; i++) {
            const u = i / cfg.segments;
            const x = -cfg.width * 0.5 + u * cfg.width;
            const peakY = this.sampleRidgeHeight(x, cfg);

            const bottomIdx = i * 2 * 3;
            positions[bottomIdx] = x;
            positions[bottomIdx + 1] = -8;
            positions[bottomIdx + 2] = cfg.z;

            const topIdx = (i * 2 + 1) * 3;
            positions[topIdx] = x;
            positions[topIdx + 1] = peakY;
            positions[topIdx + 2] = cfg.z;

            crestPositions[i * 3] = x;
            crestPositions[i * 3 + 1] = peakY + 0.12;
            crestPositions[i * 3 + 2] = cfg.z + 0.08;
        }

        for (let i = 0; i < cfg.segments; i++) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;
            indices.push(a, c, b, b, c, d);
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setIndex(indices);


       const material = new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            fog: false,
            side: THREE.DoubleSide,
            uniforms: {
                uFill: { value: new THREE.Color(cfg.fillHex) },
                uHaze: { value: new THREE.Color(0xe9a66e) },
                uHazeHeight: { value: cfg.hazeHeight },
            },
            vertexShader: `
                varying float vY;
                void main() {
                vY = position.y;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 uFill;
                uniform vec3 uHaze;
                uniform float uHazeHeight;
                varying float vY;
                void main() {
                float blend = smoothstep(0.0, uHazeHeight, vY);
                vec3 col = mix(uHaze, uFill, blend);
                float alpha = smoothstep(-2.0, uHazeHeight * 0.45, vY);
                gl_FragColor = vec4(col, alpha);
                }
            `,
        });
        this.group.add(new THREE.Mesh(geometry, material));

        if (cfg.inkOpacity > 0.02) {
        const crestGeo = new THREE.BufferGeometry();
        crestGeo.setAttribute('position', new THREE.BufferAttribute(crestPositions, 3));
        const crestMat = new THREE.LineBasicMaterial({
            color: cfg.inkHex,
            transparent: true,
            opacity: cfg.inkOpacity,
            fog: false,
        });
        this.group.add(new THREE.Line(crestGeo, crestMat));
    }
}
    private createHorizonMist() {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = 4;
        canvas.height = size;
        const ctx = canvas.getContext('2d')!;
        const grad = ctx.createLinearGradient(0, 0, 0, size);
        grad.addColorStop(0.0, 'rgba(244, 198, 146, 0.0)');
        grad.addColorStop(0.45, 'rgba(244, 198, 146, 0.55)');
        grad.addColorStop(0.75, 'rgba(233, 166, 110, 0.85)');
        grad.addColorStop(1.0, 'rgba(233, 166, 110, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 4, size);

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;

        const mist = new THREE.Mesh(
        new THREE.PlaneGeometry(760, 34),
        new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            depthWrite: false,
            fog: false,
        })
    );
    mist.position.set(0, 7, -162);
    this.group.add(mist);
}

    private createMountainLayers() {
        const layers: RidgeConfig[] = [
            {
                z: -290,
                width: 820,
                segments: 120,
                maxHeight: 58,
                valleyWidth: 0,
                seed: 7.4,
                fillHex: 0xdca16d,
                inkHex: 0x9c6544,
                inkOpacity: 0.25,
                hazeHeight: 28,
            },
            {
                z: -245,
                width: 740,
                segments: 110,
                maxHeight: 48,
                valleyWidth: 0,
                seed: 4.1,
                fillHex: 0xc87f4f,
                inkHex: 0x6b3822,
                inkOpacity: 0.4,
                hazeHeight: 22,
            },
            {
                z: -205,
                width: 660,
                segments: 100,
                maxHeight: 42,
                valleyWidth: 55,
                seed: 2.3,
                fillHex: 0xa65836,
                inkHex: 0x3b190f,
                inkOpacity: 0.65,
                hazeHeight: 16,
            },
            {
                z: -175,
                width: 580,
                segments: 96,
                maxHeight: 36,
                valleyWidth: 95,
                seed: 0.9,
                fillHex: 0x7b3a22,
                inkHex: 0x210d08,
                inkOpacity: 0.85,
                hazeHeight: 11,
            },
        ];

        for (const cfg of layers) {
            this.createLayer(cfg);
        }
    } 

}