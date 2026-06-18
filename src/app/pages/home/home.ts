import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { ApiService } from '../../services/api.service';
import { CarDataService, Vehicle } from '../../services/car-data.service';
import { XUV700_360_ROUTE } from '../../constants/showcase';
import { MahindraLogoComponent } from '../../components/mahindra-logo/mahindra-logo';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MahindraLogoComponent],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('showroomCanvasContainer', { static: false }) canvasContainer!: ElementRef;
  @ViewChild('welcomeSplash', { static: false }) welcomeSplashRef?: ElementRef;

  isBrowser = false;
  showcaseVehicle!: Vehicle;

  showLoginPortal = true;
  showWelcomeSplash = false;
  loginUsername = '';
  loginEmail = '';
  loginMobile = '';
  loginOtp = '';
  rememberMe = false;
  otpSent = false;
  otpSending = false;
  otpHint = '';
  validationError = '';
  isSignUpMode = true;
  isDayMode = false;
  readonly xuv360Route = XUV700_360_ROUTE;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private animationFrameId!: number;
  private clock = new THREE.Clock();
  private heroCarGroup = new THREE.Group();
  private turntable = new THREE.Group();
  private doorLeft!: THREE.Mesh;
  private doorRight!: THREE.Mesh;
  private doorsOpening = false;
  private doorOffset = 0;
  private isEntering = false;
  private entryProgress = 0;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    public userService: UserService,
    public carDataService: CarDataService,
    private api: ApiService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.showcaseVehicle = this.carDataService.getShowcaseVehicle();
  }

  ngOnInit() {
    if (this.userService.isLoggedIn) this.showLoginPortal = false;
  }

  ngAfterViewInit() {
    if (this.isBrowser) setTimeout(() => this.initShowroom(), 50);
  }

  ngOnDestroy() {
    if (this.isBrowser) {
      cancelAnimationFrame(this.animationFrameId);
      if (this.renderer) {
        this.renderer.domElement.removeEventListener('mousemove', this.onMouseMove);
        this.renderer.domElement.removeEventListener('click', this.onMouseClick);
        this.renderer.dispose();
      }
    }
  }

  toggleSignUp() {
    this.isSignUpMode = !this.isSignUpMode;
    this.loginOtp = '';
    this.otpSent = false;
    this.otpHint = '';
    this.validationError = '';
  }

  sendOtp() {
    if (!this.loginEmail || !this.loginEmail.trim()) {
      this.validationError = 'Email Address is required to send OTP.';
      return;
    }
    if (!this.loginEmail.includes('@') || !this.loginEmail.includes('.')) {
      this.validationError = 'Please enter a valid Email Address.';
      return;
    }
    this.validationError = '';
    this.otpSending = true;
    this.api.sendOtp(this.loginEmail).subscribe(res => {
      this.otpSent = true;
      this.otpSending = false;
      this.otpHint = res.demoOtp
        ? `OTP sent! Use: ${res.demoOtp}`
        : 'Check your email for the OTP';
    });
  }

  loginWithGoogle() {
    this.loginUsername = 'Mahindra Explorer';
    this.loginEmail = 'explorer@gmail.com';
    this.loginMobile = '+91 99999 99999';
    this.completeLogin();
  }

  submitLogin(event: Event) {
    event.preventDefault();
    this.validationError = '';

    if (this.isSignUpMode) {
      if (!this.loginUsername || !this.loginUsername.trim()) {
        this.validationError = 'Full Name is required.';
        return;
      }
      if (!this.loginEmail || !this.loginEmail.trim()) {
        this.validationError = 'Email Address is required.';
        return;
      }
      if (!this.loginEmail.includes('@') || !this.loginEmail.includes('.')) {
        this.validationError = 'Please enter a valid Email Address.';
        return;
      }
      if (!this.loginMobile || !this.loginMobile.trim()) {
        this.validationError = 'Mobile Number is required.';
        return;
      }
      const mobileRegex = /^[+]?[0-9\s-]{10,15}$/;
      if (!mobileRegex.test(this.loginMobile.replace(/\s+/g, ''))) {
        this.validationError = 'Please enter a valid Mobile Number (minimum 10 digits).';
        return;
      }
      this.completeLogin();
    } else {
      if (!this.loginEmail || !this.loginEmail.trim()) {
        this.validationError = 'Email Address is required.';
        return;
      }
      if (!this.loginEmail.includes('@') || !this.loginEmail.includes('.')) {
        this.validationError = 'Please enter a valid Email Address.';
        return;
      }
      if (!this.otpSent) {
        this.sendOtp();
        return;
      }
      if (!this.loginOtp || !this.loginOtp.trim()) {
        this.validationError = 'Please enter the 6-digit OTP.';
        return;
      }
      if (!/^\d{6}$/.test(this.loginOtp.trim())) {
        this.validationError = 'OTP must be exactly 6 digits.';
        return;
      }
      this.api.verifyOtp(this.loginEmail, this.loginOtp).subscribe(res => {
        if (res.success) {
          this.completeLogin();
        } else {
          this.validationError = res.message || 'Invalid OTP';
        }
      });
    }
  }

  private completeLogin() {
    this.userService.login(this.loginUsername || 'Guest', this.loginEmail, this.loginMobile);
    this.userService.rememberMe = this.rememberMe;
    this.showLoginPortal = false;
    this.showWelcomeSplash = true;
    this.userService.unlockAchievement('Showroom Explorer');

    setTimeout(() => {
      const inner = this.welcomeSplashRef?.nativeElement?.querySelector('.welcome-splash-inner');
      if (inner) gsap.fromTo(inner, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
    }, 50);

    setTimeout(() => {
      this.showWelcomeSplash = false;
      this.doorsOpening = true;
      this.isEntering = true;
    }, 2600);
  }

  toggleDayNight() {
    this.isDayMode = !this.isDayMode;
    if (!this.scene) return;
    const hemi = this.scene.getObjectByName('showroomHemi') as THREE.HemisphereLight;
    const dir = this.scene.getObjectByName('showroomDir') as THREE.DirectionalLight;
    if (this.isDayMode) {
      this.scene.background = new THREE.Color('#87ceeb');
      this.scene.fog = new THREE.FogExp2('#87ceeb', 0.04);
      if (hemi) hemi.intensity = 0.9;
      if (dir) dir.intensity = 1.2;
    } else {
      this.scene.background = new THREE.Color('#0a0f29');
      this.scene.fog = new THREE.FogExp2('#0a0f29', 0.08);
      if (hemi) hemi.intensity = 0.3;
      if (dir) dir.intensity = 0.5;
    }
  }

  resetCamera() {
    if (!this.controls || !this.camera) return;
    this.controls.target.set(0, 0.5, -1);
    gsap.to(this.camera.position, { x: 0, y: 1.1, z: 5.5, duration: 1.2, ease: 'power2.inOut' });
    this.controls.update();
  }

  private onMouseMove = (event: MouseEvent) => {
    if (this.showLoginPortal || this.showWelcomeSplash || !this.renderer) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);
    const intersects = raycaster.intersectObject(this.heroCarGroup, true);
    if (intersects.length > 0) {
      this.renderer.domElement.style.cursor = 'pointer';
    } else {
      this.renderer.domElement.style.cursor = 'default';
    }
  };

  private onMouseClick = (event: MouseEvent) => {
    if (this.showLoginPortal || this.showWelcomeSplash || !this.renderer) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);
    const intersects = raycaster.intersectObject(this.heroCarGroup, true);
    if (intersects.length > 0) {
      window.open('https://auto.mahindra.com/360-view?cid=XUV700', '_blank');
    }
  };

  private initShowroom() {
    const el = this.canvasContainer.nativeElement;
    const w = el.clientWidth || window.innerWidth;
    const h = el.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0a0f29');
    this.scene.fog = new THREE.FogExp2('#0a0f29', 0.06);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    this.camera.position.set(0, this.userService.isLoggedIn ? 1.1 : 1.4, this.userService.isLoggedIn ? 5.5 : 7);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.innerHTML = '';
    el.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 0.5, -1);
    this.controls.minDistance = 3;
    this.controls.maxDistance = 12;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
    if (!this.userService.isLoggedIn) this.controls.enabled = false;

    const hemi = new THREE.HemisphereLight('#ffffff', '#1e293b', 0.45);
    hemi.name = 'showroomHemi';
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight('#fff8e7', 1.4);
    dir.name = 'showroomDir';
    dir.position.set(8, 14, 6);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    this.scene.add(dir);

    const spot = new THREE.SpotLight('#ffffff', 18, 25, Math.PI / 5, 0.3);
    spot.position.set(2, 9, 4);
    spot.target.position.set(0, 0.5, -1);
    spot.castShadow = true;
    this.scene.add(spot, spot.target);

    const rimLight = new THREE.PointLight('#ef4444', 2, 12);
    rimLight.position.set(-4, 2, 2);
    this.scene.add(rimLight);

    this.buildFloor();
    this.buildShowroom();
    this.buildHeroXUV700();
    this.buildTrees();

    this.renderer.domElement.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('click', this.onMouseClick);

    window.addEventListener('resize', () => {
      const nw = el.clientWidth, nh = el.clientHeight;
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh);
    });

    this.animate();
  }

  private buildFloor() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(8, 64),
      new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.1, metalness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.turntable.add(floor);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.03, 8, 64),
      new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.4 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    this.turntable.add(ring);
    this.turntable.position.set(0, 0, -1);
    this.scene.add(this.turntable);
  }

  private buildShowroom() {
    const metal = new THREE.MeshStandardMaterial({ color: '#55555c', roughness: 0.3, metalness: 0.85 });
    const glass = new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.35, metalness: 0.9, roughness: 0.05 });
    const glow = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 2 });

    const back = new THREE.Mesh(new THREE.BoxGeometry(14, 4.5, 0.1), metal);
    back.position.set(0, 2.25, -7);
    this.scene.add(back);

    const sideGeo = new THREE.BoxGeometry(0.1, 4.5, 14);
    const left = new THREE.Mesh(sideGeo, metal);
    left.position.set(-7, 2.25, -1);
    const right = new THREE.Mesh(sideGeo, metal);
    right.position.set(7, 2.25, -1);
    this.scene.add(left, right);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.1, 14), metal);
    roof.position.set(0, 4.5, -1);
    this.scene.add(roof);

    const lg = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.5, 0.05), glass);
    lg.position.set(-3.5, 2.25, 3.5);
    const rg = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.5, 0.05), glass);
    rg.position.set(3.5, 2.25, 3.5);
    this.scene.add(lg, rg);

    this.doorLeft = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.5, 0.04), glass);
    this.doorLeft.position.set(-0.6, 1.75, 3.51);
    this.doorRight = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.5, 0.04), glass);
    this.doorRight.position.set(0.6, 1.75, 3.51);
    this.scene.add(this.doorLeft, this.doorRight);

    const logo = new THREE.Group();
    logo.position.set(0, 4.1, 3.55);
    const lp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.03), glow);
    lp.rotation.z = 0.3; lp.position.x = -0.06;
    const rp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.03), glow);
    rp.rotation.z = -0.3; rp.position.x = 0.06;
    logo.add(lp, rp);
    this.scene.add(logo);

    const banner = new THREE.Mesh(new THREE.BoxGeometry(5, 0.5, 0.05),
      new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#b91c1c', emissiveIntensity: 0.4 }));
    banner.position.set(0, 3.5, -6.95);
    this.scene.add(banner);
  }

  private buildHeroXUV700() {
    const color = '#1e4a7a';
    const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.05, metalness: 0.95, emissive: '#0a2040', emissiveIntensity: 0.15 });
    const trim = new THREE.MeshStandardMaterial({ color: '#17171a', roughness: 0.8 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#111', transparent: true, opacity: 0.55, metalness: 0.95 });
    const chrome = new THREE.MeshStandardMaterial({ color: '#ccc', metalness: 0.95, roughness: 0.1 });

    const w = 1.0, h = 0.72, l = 2.2;
    this.heroCarGroup.position.set(0, 0, 0);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(w * 2.05, 0.18, l * 2), trim);
    chassis.position.y = 0.2;
    this.heroCarGroup.add(chassis);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w * 1.98, h, l * 1.45), paint);
    body.position.set(0, 0.2 + h / 2, -l * 0.08);
    body.castShadow = true;
    this.heroCarGroup.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 1.95, 0.05, l * 1.4), paint);
    roof.position.set(0, 0.2 + h + 0.025, -l * 0.08);
    this.heroCarGroup.add(roof);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(w * 1.85, h * 0.55, l * 1.05), glassMat);
    cabin.position.set(0, 0.2 + h + h * 0.28, -l * 0.15);
    this.heroCarGroup.add(cabin);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(w * 1.4, 0.35, 0.08), trim);
    grille.position.set(0, 0.2 + h * 0.35, l * 0.95);
    this.heroCarGroup.add(grille);

    const drl = new THREE.Mesh(new THREE.BoxGeometry(w * 1.5, 0.04, 0.02),
      new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: 1.5 }));
    drl.position.set(0, 0.2 + h * 0.42, l * 1.02);
    this.heroCarGroup.add(drl);

    [[-0.72, 0.55], [0.72, 0.55], [-0.72, -0.55], [0.72, -0.55]].forEach(([x, z]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20), trim);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x * w, 0.34, z * l * 0.55);
      wheel.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 12), chrome);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(x * w, 0.34, z * l * 0.55);
      this.heroCarGroup.add(wheel, rim);
    });

    this.turntable.add(this.heroCarGroup);
  }

  private buildTrees() {
    const trunkGeo = new THREE.CylinderGeometry(0.07, 0.09, 1.4, 8);
    const tm = new THREE.MeshStandardMaterial({ color: '#78350f' });
    const lm = new THREE.MeshStandardMaterial({ color: '#15803d' });
    [[-5, 5], [5, 5], [-4, 6], [4, 6]].forEach(([x, z]) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, tm);
      trunk.position.y = 0.7;
      const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), lm);
      leaves.position.y = 1.6;
      g.add(trunk, leaves);
      g.position.set(x, 0, z);
      this.scene.add(g);
    });
  }

  private animate() {
    this.animationFrameId = requestAnimationFrame(this.animate.bind(this));
    const delta = this.clock.getDelta();
    const t = this.clock.getElapsedTime();

    if (!this.userService.isLoggedIn && this.showLoginPortal && !this.isEntering) {
      const r = 9, a = t * 0.06;
      this.camera.position.set(Math.sin(a) * r, 1.9 + Math.sin(t * 0.2) * 0.2, Math.cos(a) * r + 2);
      this.camera.lookAt(0, 0.8, 0);
    }

    this.turntable.rotation.y = t * 0.15;

    if (this.doorsOpening) {
      this.doorOffset = THREE.MathUtils.lerp(this.doorOffset, 1.3, 3 * delta);
      this.doorLeft.position.x = -0.6 - this.doorOffset;
      this.doorRight.position.x = 0.6 + this.doorOffset;
      if (this.doorOffset >= 1.25) this.doorsOpening = false;
    }

    if (this.isEntering) {
      this.entryProgress += 1.8 * delta;
      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, 0, this.entryProgress * 0.07);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, 1.1, this.entryProgress * 0.07);
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, 5.5, this.entryProgress * 0.07);
      this.controls.target.set(0, 0.5, -1);
      if (this.entryProgress >= 1) { this.isEntering = false; this.controls.enabled = true; }
    }

    if (this.controls?.enabled) this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
