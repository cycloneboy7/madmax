import * as THREE from 'three'

export class SkyTitle{
    public group: THREE.Group
    private canvas: HTMLCanvasElement
    private texture: THREE.CanvasTexture
    private material:  THREE.MeshBasicMaterial
    private geometry: THREE.PlaneGeometry
    private mesh: THREE.Mesh;
    private isDriving = false

    constructor(maxAnisotropy = 4){
        this.group = new THREE.Group()

        this.canvas = document.createElement('canvas')
        this.canvas.width = 1600;
        this.canvas.height = 900;
        this.draw('A LOVELY DAY','MAD MAX', 'FURRY ROAD')

        this.texture = new THREE.CanvasTexture(this.canvas);
        this.texture.colorSpace = THREE.SRGBColorSpace;
        this.texture.anisotropy = maxAnisotropy;

        this.geometry = new THREE.PlaneGeometry(15.6,8.8)
        this.material = new THREE.MeshBasicMaterial({
            map: this.texture,
            transparent: true,
            depthWrite: false,
            opacity: 0.97,
            fog: false,
            toneMapped:false,
            side: THREE.FrontSide
        })

        this.mesh = new THREE.Mesh(this.geometry, this.material)
        this.mesh.rotation.order = 'YXZ';

        this.mesh.position.set(4.6,4.9,-15.5)
        const heroYaw = Math.atan2(2.45 - 1.65, 5.55 - -7.2);
        this.mesh.rotation.set(0,heroYaw,0.115)

        this.group.add(this.mesh);
    }

    private draw(kicker: string, line1: string, line2: string){
        const ctx = this.canvas.getContext('2d')!
        const w = this.canvas.width
        const h = this.canvas.height
        ctx.clearRect(0,0,w,h)

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';

        ctx.font = '700 62px "Barlow Condensed", sans-serif';
        const spaced = kicker.split('').join(' ');
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#180c08';
        ctx.strokeText(spaced, w * 0.5, h * 0.18);
        ctx.fillStyle = '#fff0d4';
        ctx.fillText(spaced, w * 0.5, h * 0.18);

        ctx.font = '800 300px "Barlow Condensed", sans-serif';

        ctx.fillStyle = '#180c08';
        ctx.fillText(line1, w * 0.5 + 14, h * 0.47 + 14, w * 0.88);
        ctx.fillText(line2, w * 0.5 + 14, h * 0.78 + 14, w * 0.88);

        ctx.lineWidth = 18;
        ctx.strokeStyle = '#180c08';
        ctx.strokeText(line1, w * 0.5, h * 0.47, w * 0.88);
        ctx.strokeText(line2, w * 0.5, h * 0.78, w * 0.88);

        const grad = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.86);
        grad.addColorStop(0, '#fff3dc');
        grad.addColorStop(0.54, '#fff3dc');
        grad.addColorStop(0.55, '#f2c78c');
        grad.addColorStop(1, '#f2c78c');
        ctx.fillStyle = grad;
        ctx.fillText(line1, w * 0.5, h * 0.47, w * 0.88);
        ctx.fillText(line2, w * 0.5, h * 0.78, w * 0.88);

        ctx.restore();
    }

    public showOnMenu() {
        this.isDriving = false;
        this.mesh.visible = true;
    }

    public redraw() {
        this.draw('A LOVELY DAY','MAD MAX', 'FURRY ROAD')
        this.texture.needsUpdate =true;
    }

    public hideOnDrive() {
        this.isDriving = true;
    }

    public update(delta: number, carX = 0, carY = 0) {

        this.mesh.position.x = carX + 4.6;
        this.mesh.position.y = carY + 4.9

        if (this.isDriving) {
            if(!this.mesh.visible) return;
            this.material.opacity = Math.max(0,this.material.opacity - delta * 2.25)
            if (this.material.opacity <= 0.01) this.mesh.visible = false
        } else if (this.material.opacity < 0.97) {
            this.material.opacity = Math.min(0.97,this.material.opacity + delta * 2.5)
        }
    }

    public dispose() {
        this.geometry.dispose()
        this.material.dispose()
        this.texture.dispose()
    }
}