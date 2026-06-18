import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  Input,
  Inject,
  PLATFORM_ID,
  NgZone,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { VIKRAM_SINGH_MODEL_URL } from '../../constants/showcase';

const MODEL_URL = VIKRAM_SINGH_MODEL_URL;

@Component({
  selector: 'app-animated-sales-executive',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="avatar-root" [class.speaking]="speaking || isTyping">
      <div class="avatar-canvas-wrap" #canvasWrap>
        <canvas #canvas class="avatar-canvas"></canvas>
        <div class="avatar-loading" *ngIf="loading">Loading Vikram Singh…</div>
        <div class="avatar-fallback" *ngIf="loadFailed">
          <img src="/images/sales-executive.png" alt="Vikram Singh, Mahindra Virtual Showroom Executive" />
        </div>
      </div>
      <div class="avatar-shadow"></div>
    </div>
  `,
  styles: [`
    .avatar-root {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .avatar-canvas-wrap {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 320px;
      background: #0a0a0e;
    }
    .avatar-canvas {
      display: block;
      width: 100%;
      height: 100%;
      outline: none;
      background: #0a0a0e;
    }
    .avatar-loading {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: rgba(255,255,255,0.45);
    }
    .avatar-fallback {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .avatar-fallback img {
      max-height: 100%;
      object-fit: contain;
      mix-blend-mode: multiply;
      filter: drop-shadow(0 20px 40px rgba(0,0,0,0.7));
    }
    .avatar-shadow {
      position: absolute;
      bottom: 2%;
      left: 50%;
      transform: translateX(-50%);
      width: 50%;
      height: 16px;
      background: radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 72%);
      pointer-events: none;
    }
    .avatar-root.speaking .avatar-canvas-wrap {
      filter: drop-shadow(0 0 28px rgba(39, 85, 177, 0.35));
    }
  `]
})
export class AnimatedSalesExecutiveComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('canvasWrap') wrapRef?: ElementRef<HTMLDivElement>;

  @Input() speaking = false;
  @Input() isTyping = false;
  @Input() modelUrl = MODEL_URL;

  loading = true;
  loadFailed = false;

  private readonly isBrowser: boolean;
  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();
  private mixer?: THREE.AnimationMixer;
  private idleAction?: THREE.AnimationAction;
  private model?: THREE.Group;
  private headBone?: THREE.Bone;
  private neckBone?: THREE.Bone;
  private leftArm?: THREE.Bone;
  private rightArm?: THREE.Bone;
  private leftForeArm?: THREE.Bone;
  private rightForeArm?: THREE.Bone;
  private jawBone?: THREE.Bone;
  private leftEyeLid?: THREE.Mesh;
  private rightEyeLid?: THREE.Mesh;
  private blinkPhase = 0;
  private blinkTimer = 0;
  private nextBlink = 2.4;
  private gestureTime = 0;
  private modelBaseY = 0;
  private frameId = 0;
  private resizeObserver?: ResizeObserver;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit() {
    if (!this.isBrowser) {
      this.loading = false;
      return;
    }
    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => this.initScene());
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.frameId);
    this.resizeObserver?.disconnect();
    this.mixer?.stopAllAction();
    this.renderer?.dispose();
  }

  private async initScene() {
    const canvas = this.canvasRef?.nativeElement;
    const wrap = this.wrapRef?.nativeElement;
    if (!canvas || !wrap) return;

    const w = wrap.clientWidth || 320;
    const h = wrap.clientHeight || 480;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0a0e);
    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false
    });
    this.renderer.setClearColor(0x0a0a0e, 1);
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
    pmrem.dispose();

    const key = new THREE.DirectionalLight('#e8eef8', 1.4);
    key.position.set(1.5, 4, 3.5);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight('#2755B1', 0.35);
    fill.position.set(-2.5, 2, 2);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight('#7742C6', 0.28);
    rim.position.set(0, 2.5, -3);
    this.scene.add(rim);

    this.scene.add(new THREE.AmbientLight('#3a3a50', 0.55));

    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(this.modelUrl);
      this.setupModel(gltf.scene, gltf.animations);
      this.finishLoading(false);
    } catch {
      this.finishLoading(true);
      return;
    }

    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(wrap);
    this.animate();
  }

  private finishLoading(failed: boolean) {
    this.ngZone.run(() => {
      this.loading = false;
      this.loadFailed = failed;
      this.cdr.markForCheck();
    });
  }

  private setupModel(root: THREE.Group, animations: THREE.AnimationClip[]) {
    this.model = root;
    root.rotation.y = 0.12;

    const targetHeight = 1.42;
    let box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const scale = targetHeight / Math.max(size.y, 0.01);
    root.scale.setScalar(scale);

    root.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    root.position.set(-center.x, -box.min.y, -center.z);
    this.modelBaseY = root.position.y;

    root.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(root);
    this.frameCameraToModel(box);

    const useOriginalMaterials = this.modelUrl.includes('vikram') || this.modelUrl.includes('executive');

    root.traverse(obj => {
      if (!(obj instanceof THREE.Mesh)) return;
      const n = obj.name.toLowerCase();
      if (
        n.includes('floor') || n.includes('ground') || n.includes('plane') ||
        n.includes('backdrop') || n.includes('studio') || n.includes('shadow_plane') ||
        n.includes('circle') || n.includes('platform')
      ) {
        obj.visible = false;
        return;
      }
      if (obj.geometry instanceof THREE.PlaneGeometry || obj.geometry instanceof THREE.CircleGeometry) {
        obj.visible = false;
        return;
      }
      if (useOriginalMaterials) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        return;
      }
      if (
        n.includes('wep') || n.includes('gun') || n.includes('weapon') ||
        n.includes('helmet') || n.includes('visor') || n.includes('ammo') ||
        n.includes('pack') || n.includes('holster')
      ) {
        obj.visible = false;
      }
      obj.castShadow = true;
    });

    if (!useOriginalMaterials) {
      this.applyPlaceholderMaterials(root);
      this.addBusinessTie(root);
    }

    this.scene!.add(root);

    root.traverse(obj => {
      if (!(obj instanceof THREE.Bone)) return;
      const name = obj.name.toLowerCase();
      if (name.endsWith('head') || name === 'head') this.headBone = obj;
      if (name.includes('neck')) this.neckBone = obj;
      if (name.includes('leftarm') && !name.includes('fore')) this.leftArm = obj;
      if (name.includes('rightarm') && !name.includes('fore')) this.rightArm = obj;
      if (name.includes('leftforearm')) this.leftForeArm = obj;
      if (name.includes('rightforearm')) this.rightForeArm = obj;
      if (name.includes('jaw') || name.includes('mouth') || name.includes('lowerjaw')) this.jawBone = obj;
    });

    if (!useOriginalMaterials) {
      this.attachEyelids();
    }

    this.mixer = new THREE.AnimationMixer(root);
    const idleClip =
      animations.find(c => /idle|stand|breath/i.test(c.name)) ?? animations[0];
    if (idleClip) {
      this.idleAction = this.mixer.clipAction(idleClip);
      this.idleAction.play();
    }
  }

  /** Fit the full body (head to feet) inside the canvas. */
  private frameCameraToModel(box: THREE.Box3) {
    if (!this.camera || !this.wrapRef) return;

    const size = box.getSize(new THREE.Vector3());
    const centerY = size.y * 0.5;
    const wrap = this.wrapRef.nativeElement;
    const aspect = (wrap.clientWidth || 320) / (wrap.clientHeight || 480);

    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const distV = (size.y / 2) / Math.tan(vFov / 2);
    const distH = (size.x / 2) / Math.tan(hFov / 2);
    const distance = Math.max(distV, distH) * 1.18;

    this.camera.position.set(0, centerY, distance);
    this.camera.lookAt(0, centerY, 0);
    this.camera.updateProjectionMatrix();
  }

  private applyPlaceholderMaterials(root: THREE.Object3D) {
    const suitMat = new THREE.MeshStandardMaterial({
      color: '#131a26',
      roughness: 0.38,
      metalness: 0.2
    });
    const shirtMat = new THREE.MeshStandardMaterial({
      color: '#f4f7fb',
      roughness: 0.75,
      metalness: 0.02
    });
    const tieMat = new THREE.MeshStandardMaterial({
      color: '#1e4a8a',
      roughness: 0.3,
      metalness: 0.15
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: '#d6a676',
      roughness: 0.60,
      metalness: 0.03
    });

    root.traverse(obj => {
      if (!(obj instanceof THREE.Mesh)) return;
      const n = obj.name.toLowerCase();
      if (n.includes('tie') || n.includes('necktie')) {
        obj.material = tieMat;
      } else if (n.includes('shirt') || n.includes('undershirt') || n.includes('collar')) {
        obj.material = shirtMat;
      } else if (n.includes('head') || n.includes('face') || n.includes('skin') || n.includes('hand') || n.includes('neck')) {
        obj.material = skinMat;
      } else if (n.includes('suit') || n.includes('jacket') || n.includes('coat') || n.includes('trouser') || n.includes('pant')) {
        obj.material = suitMat;
      } else {
        obj.material = suitMat;
      }
    });
  }

  private addBusinessTie(parent: THREE.Object3D) {
    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.38, 0.02),
      new THREE.MeshStandardMaterial({ color: '#1e4a8a', roughness: 0.35, metalness: 0.1 })
    );
    tie.position.set(0, 1.22, 0.18);
    tie.rotation.x = -0.08;
    parent.add(tie);
  }

  private attachEyelids() {
    if (!this.headBone) return;
    const lidMat = new THREE.MeshBasicMaterial({
      color: '#2a1810',
      transparent: true,
      opacity: 0.94,
      depthWrite: false
    });
    const geo = new THREE.PlaneGeometry(0.052, 0.026);
    this.leftEyeLid = new THREE.Mesh(geo, lidMat);
    this.rightEyeLid = new THREE.Mesh(geo.clone(), lidMat.clone());
    this.leftEyeLid.position.set(-0.032, 0.055, 0.11);
    this.rightEyeLid.position.set(0.032, 0.055, 0.11);
    this.leftEyeLid.rotation.y = 0.1;
    this.rightEyeLid.rotation.y = -0.1;
    this.leftEyeLid.scale.y = 0.015;
    this.rightEyeLid.scale.y = 0.015;
    this.headBone.add(this.leftEyeLid, this.rightEyeLid);
  }

  private onResize() {
    const wrap = this.wrapRef?.nativeElement;
    if (!wrap || !this.renderer || !this.camera) return;
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (w < 1 || h < 1) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  private animate = () => {
    this.frameId = requestAnimationFrame(this.animate);
    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();
    this.mixer?.update(delta);

    const active = this.speaking || this.isTyping;
    this.updateBlink(delta, active);
    this.updateGestures(delta, elapsed, active);
    this.updateMouth(delta, active);

    if (this.model) {
      this.model.position.y = this.modelBaseY + Math.sin(elapsed * 1.5) * 0.012;
    }

    this.renderer?.render(this.scene!, this.camera!);
  };

  private updateBlink(delta: number, speaking: boolean) {
    if (!this.leftEyeLid || !this.rightEyeLid) return;
    this.blinkTimer += delta;

    if (this.blinkPhase <= 0 && this.blinkTimer >= this.nextBlink) {
      this.blinkPhase = 1;
      this.blinkTimer = 0;
    }

    if (this.blinkPhase > 0) {
      this.blinkPhase -= delta * 11;
      const t = 1 - Math.max(0, this.blinkPhase);
      const close = t < 0.5 ? t * 2 : (1 - t) * 2;
      const scale = 0.015 + close * 1.18;
      this.leftEyeLid.scale.y = scale;
      this.rightEyeLid.scale.y = scale;
      if (this.blinkPhase <= 0) {
        this.leftEyeLid.scale.y = 0.015;
        this.rightEyeLid.scale.y = 0.015;
        this.nextBlink = speaking ? 1.0 + Math.random() * 0.8 : 2.8 + Math.random() * 2.4;
      }
    }
  }

  private updateGestures(delta: number, t: number, speaking: boolean) {
    if (!speaking) {
      this.gestureTime = THREE.MathUtils.lerp(this.gestureTime, 0, delta * 5);
    } else {
      this.gestureTime = THREE.MathUtils.lerp(this.gestureTime, 1, delta * 7);
    }
    const g = this.gestureTime;
    if (g < 0.01) return;

    const wave = Math.sin(t * 5.2);
    const wave2 = Math.sin(t * 3.8 + 0.8);

    if (this.leftArm) {
      this.leftArm.rotation.x = THREE.MathUtils.lerp(this.leftArm.rotation.x, -0.42 + wave * 0.28 * g, delta * 8);
      this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, 0.52 + wave2 * 0.2 * g, delta * 8);
    }
    if (this.rightArm) {
      this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, -0.35 + wave2 * 0.26 * g, delta * 8);
      this.rightArm.rotation.z = THREE.MathUtils.lerp(this.rightArm.rotation.z, -0.48 - wave * 0.18 * g, delta * 8);
    }
    if (this.leftForeArm) {
      this.leftForeArm.rotation.x = THREE.MathUtils.lerp(this.leftForeArm.rotation.x, -0.65 + Math.abs(wave) * 0.42 * g, delta * 10);
    }
    if (this.rightForeArm) {
      this.rightForeArm.rotation.x = THREE.MathUtils.lerp(this.rightForeArm.rotation.x, -0.58 + Math.abs(wave2) * 0.38 * g, delta * 10);
    }
    if (this.headBone) {
      this.headBone.rotation.y = THREE.MathUtils.lerp(this.headBone.rotation.y, wave * 0.07 * g, delta * 6);
      this.headBone.rotation.x = THREE.MathUtils.lerp(this.headBone.rotation.x, Math.sin(t * 2.4) * 0.035 * g, delta * 6);
    }
    if (this.neckBone) {
      this.neckBone.rotation.x = THREE.MathUtils.lerp(this.neckBone.rotation.x, Math.sin(t * 3) * 0.02 * g, delta * 5);
    }
  }

  private updateMouth(delta: number, speaking: boolean) {
    const talkIntensity = speaking ? 0.06 + Math.abs(Math.sin(this.clock.getElapsedTime() * 13)) * 0.035 : 0;
    if (this.jawBone) {
      this.jawBone.rotation.x = THREE.MathUtils.lerp(this.jawBone.rotation.x, talkIntensity * 0.28, delta * 10);
    } else if (this.headBone) {
      this.headBone.rotation.z = THREE.MathUtils.lerp(this.headBone.rotation.z, talkIntensity * 0.22, delta * 10);
    }
    if (this.headBone) {
      this.headBone.rotation.x = THREE.MathUtils.lerp(this.headBone.rotation.x, speaking ? 0.008 : 0, delta * 5);
    }
  }
}
