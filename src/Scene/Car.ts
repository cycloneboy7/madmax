
import * as THREE from 'three';

export class Car {
  public group: THREE.Group;
  public wheelGroups: THREE.Group[] = []
  public frontWheelPivots: THREE.Group[] = []

  private bodyMat!: THREE.MeshToonMaterial;
  private trimMat!: THREE.MeshToonMaterial;
  private chromeMat!: THREE.MeshToonMaterial;
  private glassMat!: THREE.MeshBasicMaterial;
  private lightMat!: THREE.MeshToonMaterial;
  

  private geometries: THREE.BufferGeometry[] = [];

  constructor() {
    this.group = new THREE.Group();

    this.createMaterials();

    this.createBody();
    this.createCabin();
    this.createBodyDetails();
    this.createWindows();
    this.createRearDetails();
    this.createFrontDetails();
    this.createWheels();
    this.createGroundShadow();
    this.createOutlines();
  }

  private createMaterials() {
    const gradient = new Uint8Array([
      72, 72, 72, 255,
      162, 162, 162, 255,
      245, 245, 245, 255
    ]);

    const gradientTexture = new THREE.DataTexture(
      gradient,
      3,
      1,
      THREE.RGBAFormat
    );

    gradientTexture.minFilter = THREE.NearestFilter;
    gradientTexture.magFilter = THREE.NearestFilter;
    gradientTexture.needsUpdate = true;

    this.bodyMat = new THREE.MeshToonMaterial({
      color: 0x3b4557,
      gradientMap: gradientTexture
    });

    this.trimMat = new THREE.MeshToonMaterial({
      color: 0x1a1718
    });

    this.chromeMat = new THREE.MeshToonMaterial({
      color: 0xe6edf2
    });

    this.glassMat = new THREE.MeshBasicMaterial({
      color: 0x294957,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: THREE.DoubleSide
    });

    this.lightMat = new THREE.MeshToonMaterial({
      color: 0xff3b1f,
      emissive: 0xff2f14,
      emissiveIntensity: 0.9
    });
  }

  private addMesh(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    position: [number, number, number]
  ) {
    this.geometries.push(geometry);

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    this.group.add(mesh);

    return mesh;
  }

  private addBox(
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material
  ) {
    return this.addMesh(
      new THREE.BoxGeometry(...size),
      material,
      position
    );
  }

  private createBody() {
    const shape = new THREE.Shape();

    shape.moveTo(-2.36, 0.34);
    shape.lineTo(-2.46, 0.56);
    shape.lineTo(-2.36, 0.80);
    shape.lineTo(-1.02, 0.86);
    shape.lineTo(1.12, 0.88);
    shape.lineTo(2.14, 0.84);
    shape.lineTo(2.22, 0.66);
    shape.lineTo(2.08, 0.36);
    shape.lineTo(1.66, 0.32);
    shape.lineTo(-1.82, 0.31);

    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(
      shape,
      {
        depth: 1.72,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.055,
        bevelSegments: 3
      }
    );

    geometry.translate(0, 0, -0.86);
    geometry.rotateY(-Math.PI / 2);

    this.addMesh(
      geometry,
      this.bodyMat,
      [0, 0, 0]
    );
  }

  private createCabin() {
    const shape = new THREE.Shape();

    shape.moveTo(-0.96, 0.83);
    shape.lineTo(-0.34, 1.32);
    shape.lineTo(0.38, 1.32);
    shape.lineTo(1.94, 0.86);
    shape.lineTo(1.88, 0.80);
    shape.lineTo(-0.92, 0.80);

    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(
      shape,
      {
        depth: 1.32,
        bevelEnabled: true,
        bevelThickness: 0.08,
        bevelSize: 0.045,
        bevelSegments: 3
      }
    );

    geometry.translate(0, 0, -0.66);
    geometry.rotateY(-Math.PI / 2);

    this.addMesh(
      geometry,
      this.bodyMat,
      [0, 0, 0]
    );
  }

  private createBodyDetails() {

    // Hood power bulge
    const hood = this.addBox(
      [0.78, 0.06, 1.18],
      [0, 0.88, -1.58],
      this.bodyMat
    );

    hood.rotation.x = 0.035;

    // Rear wheel arches and side scoops
    for (const side of [-1, 1]) {

      const haunch = this.addBox(
        [0.15, 0.34, 1.56],
        [side * 0.90, 0.67, 1.18],
        this.bodyMat
      );

      haunch.rotation.z = side * 0.07;

      this.addBox(
        [0.05, 0.13, 0.68],
        [side * 0.955, 0.61, 0.72],
        this.trimMat
      );

      for (const z of [-1.34, 1.30]) {
        const archGeo = new THREE.CylinderGeometry(
          0.47, 0.47, 0.34, 20, 1, false, 0, Math.PI
        );

        archGeo.rotateZ(Math.PI / 2);

        this.addMesh(
          archGeo,
          this.trimMat,
          [side * 0.84, 0.40, z]
        );
      }
    }
  }

  private createWindows() {

    // Front windshield
    const frontAngle = Math.atan2(0.49, 0.62);

    const windshield = this.addMesh(
      new THREE.PlaneGeometry(1.18, 0.72),
      this.glassMat,
      [0, 1.125, -0.715]
    );

    windshield.rotation.x = -Math.PI / 2 - frontAngle;

    // Rear fastback glass
    const rearAngle = Math.atan2(0.46, 1.56);

    const rearGlass = this.addMesh(
      new THREE.PlaneGeometry(1.18, 1.38),
      this.glassMat,
      [0, 1.135, 1.16]
    );

    rearGlass.rotation.x = -Math.PI / 2 + rearAngle;

    // Side windows
    const shape = new THREE.Shape();

    shape.moveTo(-0.78, 0.90);
    shape.lineTo(-0.30, 1.27);
    shape.lineTo(0.42, 1.27);
    shape.lineTo(0.84, 0.91);

    shape.closePath();

    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateY(-Math.PI / 2);

    for (const side of [-1, 1]) {
      this.addMesh(
        geometry,
        this.glassMat,
        [side * 0.765, 0, 0]
      );

      // C-pillar louvers
      for (let i = 0; i < 3; i++) {
        const louver = this.addBox(
          [0.03, 0.055, 0.22],
          [
            side * 0.755,
            1.12 - i * 0.075,
            0.92 + i * 0.14
          ],
          this.trimMat
        );

        louver.rotation.x = 0.26;
      }

      // Side mirrors
      this.addBox(
        [0.14, 0.035, 0.035],
        [side * 0.91, 0.91, -0.58],
        this.chromeMat
      );

      this.addBox(
        [0.14, 0.085, 0.10],
        [side * 0.97, 0.93, -0.56],
        this.bodyMat
      );
    }
  }

  private createRearDetails() {

    this.addBox(
      [1.72, 0.30, 0.08],
      [0, 0.67, 2.21],
      this.trimMat
    );

    this.addBox(
      [1.76, 0.025, 0.04],
      [0, 0.84, 2.20],
      this.chromeMat
    );

    // Six vertical taillight sections
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = side * (0.44 + i * 0.155);

        const bezel = this.addBox(
          [0.135, 0.23, 0.055],
          [x, 0.67, 2.24],
          this.chromeMat
        );

        bezel.rotation.x = 0.18;

        const lens = this.addBox(
          [0.092, 0.19, 0.065],
          [x, 0.67, 2.25],
          this.lightMat
        );

        lens.rotation.x = 0.18;
      }
    }

    // Rear bumper
    this.addBox(
      [1.94, 0.105, 0.15],
      [0, 0.46, 2.24],
      this.chromeMat
    );

    // Rear license plate
    this.addBox(
      [0.36, 0.15, 0.03],
      [0, 0.35, 2.15],
      this.chromeMat
    );

    // Exhaust pipes
    for (const side of [-1, 1]) {
      const exhaust = this.addMesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.30, 16),
        this.chromeMat,
        [side * 0.56, 0.29, 2.18]
      );

      exhaust.rotation.x = Math.PI / 2;
    }
  }

  private createFrontDetails() {

    // Front grille
    this.addBox(
      [1.54, 0.25, 0.08],
      [0, 0.62, -2.44],
      this.trimMat
    );

    // Front chrome bumper
    this.addBox(
      [1.90, 0.11, 0.16],
      [0, 0.43, -2.48],
      this.chromeMat
    );

    // Headlights
    for (const side of [-1, 1]) {
      const light = this.addMesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.06, 18),
        new THREE.MeshBasicMaterial({
          color: 0xfff3c4
        }),
        [side * 0.64, 0.63, -2.47]
      );

      light.rotation.x = Math.PI / 2;
    }
  }

  private createWheel(
    x: number,
    z: number,
    isRear: boolean
  ) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.42, z);

    const wheel = new THREE.Group();

    const width = isRear ? 0.37 : 0.31;

    // Tire
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.42, 0.42, width, 26
      ),
      this.trimMat
    );

    tire.rotation.z = Math.PI / 2;
    wheel.add(tire);

    // Chrome rim
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.042, 10, 24),
      this.chromeMat
    );

    rim.rotation.y = Math.PI / 2;
    rim.position.x = Math.sign(x) * width * 0.47;

    wheel.add(rim);

    // Five spokes
    for (let i = 0; i < 5; i++) {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.46, 0.072),
        this.chromeMat
      );

      spoke.rotation.x = (i * Math.PI * 2) / 5;
      spoke.position.x = Math.sign(x) * width * 0.40;

      wheel.add(spoke);
    }

    // Center hub
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.078, 0.088, 0.08, 16),
      this.chromeMat
    );

    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);

    pivot.add(wheel);
    this.group.add(pivot)
    this.wheelGroups.push(wheel)
    if(!isRear) {
      this.frontWheelPivots.push(pivot)
    }
  }

  private createWheels() {

    // Front wheels
    this.createWheel(-0.92, -1.34, false);
    this.createWheel(0.92, -1.34, false);

    // Rear wheels
    this.createWheel(-0.95, 1.30, true);
    this.createWheel(0.95, 1.30, true);
  }

  private createGroundShadow() {
    const canvas = document.createElement('canvas');

    canvas.width = 256;
    canvas.height = 256;

    const ctx = canvas.getContext('2d')!;

    const gradient = ctx.createRadialGradient(
      128, 128, 10,
      128, 128, 120
    );

    gradient.addColorStop(0, 'rgba(20,6,3,0.8)');
    gradient.addColorStop(1, 'rgba(20,6,3,0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.3, 5.8),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false
      })
    );

    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.04, -0.05);

    this.group.add(shadow);
  }

  private createOutlines() {

    const outlineMaterial = new THREE.MeshBasicMaterial({
      color: 0x120b09,
      side: THREE.BackSide
    });

    // Outline the main body and cabin using
    // slightly enlarged inverted geometry shells.
    this.group.children.forEach((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      const shell = new THREE.Mesh(
        object.geometry,
        outlineMaterial
      );

      shell.scale.setScalar(1.025);
      object.add(shell);
    });
  }
}
