import * as THREE from 'three';

export function getDesertHeight(x: number, z:number):number {
    const wave1 = Math.sin(z * 0.055 + x * 0.04) * 1.15;
    const wave2 = Math.cos(z * 0.032 - x * 0.055) * 0.75;
    const wave3 = Math.sin(z * 0.11 - x * 0.085) * 0.25;
    return wave1 + wave2 + wave3;
}

export function getDesertSlope(x: number,z:number): {pitch:number; roll: number} {
  const eps = 0.7
  const hL = getDesertHeight(x - eps, z)
  const hR = getDesertHeight(x + eps, z)
  const hB = getDesertHeight(x, z + eps)
  const hF = getDesertHeight(x, z - eps)

  return {
    roll: Math.atan2(hR - hL, eps * 2),
    pitch: Math.atan2(hF - hB, eps * 2)
  }
}

function createToonGradientMap(steps: number[]): THREE.DataTexture{
    const data = new Uint8Array(steps.length * 4)
    steps.forEach((v,i) => {
        data[i*4] = v;
        data[i*4+1] = v
        data[i*4+2] = v
        data[i*4+3] = 255
    })
    const tex = new THREE.DataTexture(data,steps.length,1,THREE.RGBAFormat)
    tex.minFilter = THREE.NearestFilter
    tex.magFilter = THREE.NearestFilter
    tex.needsUpdate = true;
    return tex
}

function createCartoonSandTexture(repeatX: number, repeatY: number): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#d47c4a'
  ctx.fillRect(0, 0, size, size)

  ctx.fillStyle = '#bc6439';
  for (let y = 0; y < size; y += 64) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    for (let x = 0; x <= size; x += 32) {
      const dy = Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 10
      ctx.lineTo(x, y + dy)
    }
    ctx.lineTo(size, y + 26)
    for (let x = size; x >= 0; x -= 32) {
      const dy = Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 10
      ctx.lineTo(x, y + 26 + dy)
    }
    ctx.closePath()
    ctx.fill()
  }

  ctx.strokeStyle = 'rgba(252, 206, 156, 0.45)'
  ctx.lineWidth = 2.5
  for (let y = 12; y < size; y += 64) {
    ctx.beginPath()
    for (let x = 0; x <= size; x += 32) {
      const dy = Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 10
      if (x === 0) ctx.moveTo(x, y + dy)
      else ctx.lineTo(x, y + dy)
    }
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  return tex;
}

export class Desert {
    public group: THREE.Group
    private readonly depth = 240;
    private readonly repeatY = 18;
    private worldDistance = 0;

    private geometry!: THREE.PlaneGeometry;
    private material!: THREE.MeshToonMaterial;
    private colorMap!: THREE.CanvasTexture;
    private toonGrad!: THREE.DataTexture;
    private baseX!: Float32Array;
    private baseZ!: Float32Array;
    private readonly width = 260;
    private readonly repeatX = 17;
    private worldX = 0;

    constructor(maxAnisotropy = 4) {
        this.group = new THREE.Group()
        this.createGround(maxAnisotropy)
    }

    private createGround(maxAnisotropy:number) {
        this.colorMap = createCartoonSandTexture(this.repeatX, this.repeatY)
        this.colorMap.anisotropy = maxAnisotropy
        this.toonGrad = createToonGradientMap([118, 188, 255])

        this.geometry = new THREE.PlaneGeometry(this.width, this.depth, 84, 84)
        this.geometry.rotateX(-Math.PI / 2)
        this.geometry.translate(0, 0, -75)

        const posAttr = this.geometry.attributes.position as THREE.BufferAttribute
        this.baseX = new Float32Array(posAttr.count)
        this.baseZ = new Float32Array(posAttr.count)
        for (let i = 0; i < posAttr.count; i++) {
        this.baseX[i] = posAttr.getX(i)
        this.baseZ[i] = posAttr.getZ(i)
        }

        this.material = new THREE.MeshToonMaterial({color: 0xe39662,map: this.colorMap,gradientMap: this.toonGrad,})

        const ground = new THREE.Mesh(this.geometry, this.material);
        ground.position.y = 0;
        ground.receiveShadow = true;
        this.group.add(ground);

        this.updateDunes();
    }

    private updateDunes() {
        const posAttr = this.geometry.attributes.position as THREE.BufferAttribute;
        const normAttr = this.geometry.attributes.normal as THREE.BufferAttribute;
        const eps = 0.85

        for (let i = 0; i < posAttr.count; i++) {
        const wx = this.baseX[i] + this.worldX
        const wz = this.baseZ[i] - this.worldDistance
        const h = getDesertHeight(wx, wz)
        posAttr.setY(i, h)

        const hx = getDesertHeight(wx + eps, wz) - h
        const hz = getDesertHeight(wx, wz + eps) - h
        const nx = -hx / eps
        const ny = 1.0
        const nz = -hz / eps
        const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz)
        normAttr.setXYZ(i, nx * invLen, ny * invLen, nz * invLen)
        }

        posAttr.needsUpdate = true
        normAttr.needsUpdate = true
    }

    public update(delta: number, speed: number, lateralSpeed = 0) {
        this.worldDistance += speed * delta;
        this.worldX += lateralSpeed * delta
        this.updateDunes()

        this.colorMap.offset.x = (this.worldX * (this.repeatX/this.width))%1
        this.colorMap.offset.y = (this.worldDistance * (this.repeatY/this.depth))%1
    }

    public dispose() {
        this.geometry.dispose()
        this.material.dispose()
        this.colorMap.dispose()
        this.toonGrad.dispose()
    }

}