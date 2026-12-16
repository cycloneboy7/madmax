import * as THREE from 'three';
import { getDesertHeight } from './Desert.ts';
import type { EnemyCarState, RaiderArchetype } from '../controls/EnemyPursuit.ts';

interface RaiderMeshBundle {
  root: THREE.Group;
  chassis: THREE.Group;
  frontLeftPivot: THREE.Group;
  frontRightPivot: THREE.Group;
  wheels: THREE.Object3D[];
  flames: THREE.Mesh[];
  headLightMat: THREE.MeshBasicMaterial;
}

function createToonGradientMap(steps: number[]): THREE.DataTexture {
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => {
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  });
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createRaiderRustArmorTexture(baseHex: string, streakHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = baseHex.charCodeAt(1) * 199 + 911;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 95; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 28;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, streakHex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(20, 12, 8, 0.55)';
  ctx.lineWidth = 2;
  for (let y = 32; y < size; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(220, 195, 165, 0.35)';
    for (let x = 12; x < size; x += 24) {
      ctx.fillRect(x, y - 5, 3, 3);
      ctx.fillRect(x, y + 3, 3, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createShadowDiscTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  g.addColorStop(0, 'rgba(18, 6, 3, 0.85)');
  g.addColorStop(0.6, 'rgba(24, 9, 4, 0.48)');
  g.addColorStop(1, 'rgba(24, 9, 4, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class WastelandEnemies {
  public group: THREE.Group;

  private readonly bundles: RaiderMeshBundle[];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  constructor(initialPack: EnemyCarState[], maxAnisotropy = 4) {
    this.group = new THREE.Group();

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };

    const toonGrad3 = createToonGradientMap([76, 170, 255]);
    const toonGrad2 = createToonGradientMap([112, 255]);
    this.textures.push(toonGrad3, toonGrad2);

    const rustTexA = createRaiderRustArmorTexture('#b54b27', 'rgba(72, 22, 12, 0.42)');
    const rustTexB = createRaiderRustArmorTexture('#636145', 'rgba(42, 34, 22, 0.42)');
    const rustTexC = createRaiderRustArmorTexture('#8d3321', 'rgba(34, 14, 10, 0.48)');
    const shadowTex = createShadowDiscTexture();
    [rustTexA, rustTexB, rustTexC, shadowTex].forEach((t) => {
      t.anisotropy = maxAnisotropy;
      this.textures.push(t);
    });

    const armorMats: Record<RaiderArchetype, THREE.MeshToonMaterial> = {
      interceptor: trackMat(
        new THREE.MeshToonMaterial({ color: 0xffffff, map: rustTexA, gradientMap: toonGrad3 })
      ),
      buggy: trackMat(
        new THREE.MeshToonMaterial({ color: 0xffffff, map: rustTexB, gradientMap: toonGrad3 })
      ),
      warrig: trackMat(
        new THREE.MeshToonMaterial({ color: 0xffffff, map: rustTexC, gradientMap: toonGrad3 })
      ),
    };

    const rawSteelMat = trackMat(new THREE.MeshToonMaterial({ color: 0x9aa0a6, gradientMap: toonGrad2 }));
    const darkIronMat = trackMat(new THREE.MeshToonMaterial({ color: 0x2c2524, gradientMap: toonGrad2 }));
    const chromeBlowerMat = trackMat(new THREE.MeshToonMaterial({ color: 0xe6e0d5, gradientMap: toonGrad2 }));
    const tireMat = trackMat(new THREE.MeshToonMaterial({ color: 0x221d1f, gradientMap: toonGrad2 }));
    const tailLightMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xff3b1f }));
    const flameMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xff9224 }));
    const outlineMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x140b08, side: THREE.BackSide }));
    const edgeMat = trackMat(new THREE.LineBasicMaterial({ color: 0x140b08 }));
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 })
    );

    const stdTireGeo = trackGeo(new THREE.CylinderGeometry(0.44, 0.44, 0.36, 20));
    stdTireGeo.rotateZ(Math.PI / 2);
    const bigTireGeo = trackGeo(new THREE.CylinderGeometry(0.5, 0.5, 0.42, 20));
    bigTireGeo.rotateZ(Math.PI / 2);
    const rimGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.39, 16));
    rimGeo.rotateZ(Math.PI / 2);
    const hubSpikeGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.26, 8));
    hubSpikeGeo.rotateZ(Math.PI / 2);
    const plowSpikeGeo = trackGeo(new THREE.ConeGeometry(0.085, 0.52, 8));
    plowSpikeGeo.rotateX(-Math.PI / 2);
    const pipeGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.072, 0.92, 10));
    const flameGeo = trackGeo(new THREE.ConeGeometry(0.095, 0.44, 10));
    flameGeo.translate(0, 0.21, 0);
    const headLightGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 16));
    headLightGeo.rotateX(Math.PI / 2);
    const cageBarGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 1.55, 8));
    const shadowPlaneGeo = trackGeo(new THREE.PlaneGeometry(3.2, 5.4));

    const createWheel = (isLeft: boolean, isBig: boolean): THREE.Group => {
      const w = new THREE.Group();
      w.add(new THREE.Mesh(isBig ? bigTireGeo : stdTireGeo, tireMat));
      w.add(new THREE.Mesh(rimGeo, rawSteelMat));

      const spike = new THREE.Mesh(hubSpikeGeo, rawSteelMat);
      spike.position.x = (isLeft ? -1 : 1) * (isBig ? 0.26 : 0.23);
      if (!isLeft) spike.rotation.z = Math.PI; // points outward +X on right side
      w.add(spike);
      return w;
    };

    const buildRaider = (archetype: RaiderArchetype): RaiderMeshBundle => {
      const root = new THREE.Group();
      const chassis = new THREE.Group();
      root.add(chassis);

      const armorMat = armorMats[archetype];
      const carHeadLightMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      const isRig = archetype === 'warrig';
      const isBuggy = archetype === 'buggy';
      const bodyWidth = isRig ? 2.08 : isBuggy ? 1.64 : 1.88;
      const bodyLen = isRig ? 4.75 : isBuggy ? 3.95 : 4.45;
      const wheelR = isRig ? 0.5 : 0.44;

      const hull = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(bodyWidth, isRig ? 0.72 : 0.56, bodyLen)),
        armorMat
      );
      hull.position.set(0, wheelR + 0.24, 0);
      chassis.add(hull);

      const shell = new THREE.Mesh(trackGeo(hull.geometry.clone()), outlineMat);
      shell.scale.setScalar(1.032);
      shell.userData.noOutline = true;
      hull.add(shell);

      const cabW = bodyWidth * 0.78;
      const cabH = isRig ? 0.74 : 0.54;
      const cabLen = isBuggy ? 1.65 : isRig ? 2.1 : 1.85;
      const cabY = wheelR + 0.54 + cabH * 0.42;
      const cabZ = isRig ? 0.15 : 0.35;

      const cab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cabW, cabH, cabLen)), darkIronMat);
      cab.position.set(0, cabY, cabZ);
      chassis.add(cab);

      const roof = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(cabW + 0.14, 0.09, cabLen + 0.12)),
        armorMat
      );
      roof.position.set(0, cabY + cabH * 0.52, cabZ);
      chassis.add(roof);

      for (const side of [-1, 1]) {
        const frontPost = new THREE.Mesh(cageBarGeo, rawSteelMat);
        frontPost.position.set(side * (cabW * 0.54), cabY - 0.04, cabZ - cabLen * 0.46);
        frontPost.rotation.x = 0.28;
        chassis.add(frontPost);

        const rearPost = new THREE.Mesh(cageBarGeo, rawSteelMat);
        rearPost.position.set(side * (cabW * 0.54), cabY - 0.04, cabZ + cabLen * 0.46);
        rearPost.rotation.x = -0.34;
        chassis.add(rearPost);
      }

      const blower = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.56, 0.34, 0.72)),
        chromeBlowerMat
      );
      blower.position.set(0, wheelR + 0.68, -bodyLen * 0.27);
      chassis.add(blower);

      const intake = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.46, 0.16, 0.42)),
        darkIronMat
      );
      intake.position.set(0, wheelR + 0.88, -bodyLen * 0.3);
      chassis.add(intake);

      const plowBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(bodyWidth + 0.26, 0.38, 0.24)),
        rawSteelMat
      );
      plowBar.position.set(0, wheelR + 0.16, -bodyLen * 0.52);
      plowBar.rotation.x = 0.24;
      chassis.add(plowBar);

      for (let s = -2; s <= 2; s++) {
        const spike = new THREE.Mesh(plowSpikeGeo, rawSteelMat);
        spike.position.set(s * (bodyWidth * 0.22), wheelR + 0.15, -bodyLen * 0.58);
        chassis.add(spike);
      }

      for (const side of [-1, 1]) {
        const hl = new THREE.Mesh(headLightGeo, carHeadLightMat);
        hl.position.set(side * (bodyWidth * 0.34), wheelR + 0.36, -bodyLen * 0.5);
        chassis.add(hl);
      }

      const roofLamp = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.68, 0.11, 0.12)),
        carHeadLightMat
      );
      roofLamp.position.set(0, cabY + cabH * 0.64, cabZ - cabLen * 0.36);
      chassis.add(roofLamp);

      const tailBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(bodyWidth * 0.78, 0.14, 0.08)),
        tailLightMat
      );
      tailBar.position.set(0, wheelR + 0.36, bodyLen * 0.5);
      chassis.add(tailBar);

      const flames: THREE.Mesh[] = [];
      for (const side of [-1, 1]) {
        const stack = new THREE.Mesh(pipeGeo, darkIronMat);
        stack.position.set(side * (bodyWidth * 0.44), wheelR + 0.66, bodyLen * 0.42);
        stack.rotation.set(0.86, 0, -side * 0.16);
        chassis.add(stack);

        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(side * (bodyWidth * 0.49), wheelR + 0.95, bodyLen * 0.51);
        flame.rotation.set(0.88, 0, -side * 0.16);
        flame.userData.noOutline = true;
        chassis.add(flame);
        flames.push(flame);
      }

      const wheels: THREE.Object3D[] = [];
      const trackHalf = bodyWidth * 0.54;
      const frontZ = -bodyLen * 0.31;
      const rearZ = bodyLen * 0.31;

      const frontLeftPivot = new THREE.Group();
      frontLeftPivot.position.set(-trackHalf, wheelR, frontZ);
      const fl = createWheel(true, isRig);
      frontLeftPivot.add(fl);
      root.add(frontLeftPivot);
      wheels.push(fl);

      const frontRightPivot = new THREE.Group();
      frontRightPivot.position.set(trackHalf, wheelR, frontZ);
      const fr = createWheel(false, isRig);
      frontRightPivot.add(fr);
      root.add(frontRightPivot);
      wheels.push(fr);

      const rl = createWheel(true, isRig || isBuggy);
      rl.position.set(-trackHalf, wheelR, rearZ);
      root.add(rl);
      wheels.push(rl);

      const rr = createWheel(false, isRig || isBuggy);
      rr.position.set(trackHalf, wheelR, rearZ);
      root.add(rr);
      wheels.push(rr);

      const shadow = new THREE.Mesh(shadowPlaneGeo, shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(0, 0.04, 0);
      shadow.userData.noOutline = true;
      root.add(shadow);

      // Ink edge outlines + shadow casting
      const targets: THREE.Mesh[] = [];
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh) || obj.userData.noOutline) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        targets.push(obj);
      });
      for (const m of targets) {
        const edges = trackGeo(new THREE.EdgesGeometry(m.geometry, 26));
        m.add(new THREE.LineSegments(edges, edgeMat));
      }

      return { root, chassis, frontLeftPivot, frontRightPivot, wheels, flames, headLightMat: carHeadLightMat };
    };

    this.bundles = initialPack.map((e) => {
      const b = buildRaider(e.archetype);
      this.group.add(b.root);
      return b;
    });
  }

  public update(
    enemies: EnemyCarState[],
    worldX: number,
    worldDistance: number,
    elapsedSeconds: number
  ) {
    for (let i = 0; i < enemies.length && i < this.bundles.length; i++) {
      const e = enemies[i];
      const b = this.bundles[i];
      const groundY = getDesertHeight(e.x + worldX, e.relZ - worldDistance);
      const engineJitter = Math.sin(elapsedSeconds * 16 + e.phase) * 0.018;

      b.root.position.set(e.x, groundY, e.relZ);
      b.root.rotation.set(e.bodyPitch, e.yaw, e.bodyRoll);
      b.chassis.position.y = engineJitter;

      b.frontLeftPivot.rotation.y = e.steerAngle;
      b.frontRightPivot.rotation.y = e.steerAngle;
      for (const w of b.wheels) {
        w.rotation.x = -e.wheelAngle;
      }

      const flameScaleY = 0.25 + e.turboFlame * 0.75;
      const flameScaleXZ = 0.55 + e.turboFlame * 0.5;
      for (const f of b.flames) {
        f.scale.set(flameScaleXZ, flameScaleY, flameScaleXZ);
      }

      if (e.attackPhase === 'telegraph') {
        const blink = Math.sin(elapsedSeconds * 24) > 0;
        b.headLightMat.color.setHex(blink ? 0xff2200 : 0xffe066);
      } else if (e.attackPhase === 'lunge') {
        b.headLightMat.color.setHex(0xff2200);
      } else {
        b.headLightMat.color.setHex(0xffe066);
      }
    }
  }

  public dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
  }
}