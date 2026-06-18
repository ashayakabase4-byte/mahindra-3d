import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CarDataService, Vehicle, CarColor, WheelOption, AccessoryOption, InteriorOption } from '../../services/car-data.service';
import { UserService } from '../../services/user.service';
import { OFFICIAL_XUV700_COLORS, OFFICIAL_XUV700_WHEELS } from '../../constants/xuv700-official';
import { XUV700_INTERIOR_VIEWS, getInteriorView, InteriorViewId, Xuv700InteriorView } from '../../constants/xuv700-interior';
import { MahindraLogoComponent } from '../../components/mahindra-logo/mahindra-logo';
import { ApiService } from '../../services/api.service';
import { Vehicle3DService, LoadedVehicleModel } from '../../services/vehicle-3d.service';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';

type CameraView = 'front' | 'side' | 'rear' | 'top' | 'driver' | 'passenger' | 'rearSeat' | 'panoramic';
type ViewTab = 'exterior' | 'interior';
type RenderMode = 'official' | 'interactive';
type InteriorMode = 'official' | 'interactive';

@Component({
  selector: 'app-configurator',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MahindraLogoComponent],
  templateUrl: './configurator.html',
  styleUrl: './configurator.css'
})
export class ConfiguratorComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('rendererContainer', { static: false }) rendererContainer!: ElementRef;

  isBrowser = false;
  selectedCar!: Vehicle;

  // Customizer State
  selectedColorName!: string;
  selectedWheelId!: string;
  selectedInteriorId!: string;
  selectedAccessoryIds: string[] = [];
  
  // Controls state
  headlightsOn = false;
  indicatorsOn = false;
  hazardsOn = false;
  mirrorsFolded = false;
  doorsOpen = {
    frontLeft: false,
    frontRight: false,
    rearLeft: false,
    rearRight: false,
    bonnet: false,
    tailgate: false
  };

  // Camera angles & day/night
  activeView: CameraView = 'front';
  autoRotate360 = true;
  isNightMode = true;
  sunroofOpen = false;
  ambientLightColor = '#ef4444'; // default red

  // Price Calculation result
  priceDetails: any = {};
  modelLoadStatus: 'loading' | 'gltf' | 'procedural' = 'loading';

  /** Mahindra 360° reference UX */
  visualizeStarted = false;
  viewTab: ViewTab = 'exterior';
  renderMode: RenderMode = 'interactive';
  officialImageUrl = OFFICIAL_XUV700_COLORS[6].imageUrl;
  officialImageFallback = OFFICIAL_XUV700_COLORS[6].fallbackUrl;
  imageLoading = false;
  imageLoadFailed = false;
  officialRotation = 0;
  private threeInitialized = false;
  private officialDragStartX = 0;
  private officialDragStartRot = 0;
  private isOfficialDragging = false;

  /** Interior cabin viewer (Mahindra-style) */
  interiorMode: InteriorMode = 'official';
  interiorViews = XUV700_INTERIOR_VIEWS;
  activeInteriorViewId: InteriorViewId = 'driver';
  interiorImageUrl = XUV700_INTERIOR_VIEWS[0].imageUrl;
  private interiorFallbackQueue: string[] = [];
  interiorImageLoading = false;
  interiorImageFailed = false;
  interiorPanX = 0;
  interiorPanY = 0;
  interiorZoom = 1;
  private interiorDragStartX = 0;
  private interiorDragStartY = 0;
  private interiorDragStartPanX = 0;
  private interiorDragStartPanY = 0;
  private isInteriorDragging = false;

  // ThreeJS variables
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private carGroup!: THREE.Group;
  private lightsGroup!: THREE.Group;
  private animationFrameId!: number;
  private clock = new THREE.Clock();

  // Highlight points
  hotspots = [
    { name: 'Engine & ADAS', x: 0, y: 0.8, z: 1.5, desc: 'Advanced mHawk/mStallion engine with radar arrays', active: false },
    { name: 'Dual Screen System', x: 0, y: 0.9, z: 0.2, desc: 'Twin 10.25-inch visual panels & AI controls', active: false },
    { name: 'Panoramic Skyroof', x: 0, y: 1.4, z: -0.4, desc: 'Segment-leading wide view skyroof panel', active: false },
    { name: 'Sony 3D Surround', x: 0.8, y: 0.6, z: 0, desc: 'Premium 12-speaker immersive sound acoustics', active: false }
  ];
  activeHotspotDesc = '';

  // Procedural Parts References
  private bodyMesh!: THREE.Mesh;
  private frontLeftDoorGroup!: THREE.Group;
  private frontRightDoorGroup!: THREE.Group;
  private rearLeftDoorGroup!: THREE.Group;
  private rearRightDoorGroup!: THREE.Group;
  private bonnetGroup!: THREE.Group;
  private tailgateGroup!: THREE.Group;
  private mirrorLeftGroup!: THREE.Group;
  private mirrorRightGroup!: THREE.Group;
  private wheelsGroup!: THREE.Group;
  private sunroofMesh!: THREE.Mesh;
  
  // Pointlights / Spotlights
  private cabinLight!: THREE.PointLight;
  private leftHeadlightSpot!: THREE.SpotLight;
  private rightHeadlightSpot!: THREE.SpotLight;

  private gltfModel?: LoadedVehicleModel;
  private useGltf = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    public carDataService: CarDataService,
    public userService: UserService,
    private vehicle3d: Vehicle3DService,
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit() {
    const base = this.carDataService.getShowcaseVehicle();
    this.selectedCar = {
      ...base,
      colors: OFFICIAL_XUV700_COLORS.map(c => ({
        name: c.name, hex: c.hex, type: c.type, price: c.price
      })),
      wheels: OFFICIAL_XUV700_WHEELS
    };
    this.resetSelection();

    this.route.queryParams.subscribe(params => {
      if (params['view'] === 'interior') {
        this.visualizeStarted = true;
        setTimeout(() => {
          this.setViewTab('interior');
          if (!this.threeInitialized && this.isBrowser) {
            setTimeout(() => this.initThreeJs(), 100);
          }
        }, 200);
      }
    });
  }

  startVisualization() {
    this.visualizeStarted = true;
    this.userService.addXP(15);
    if (this.isBrowser && !this.threeInitialized) {
      setTimeout(() => this.initThreeJs(), 100);
    } else if (this.isBrowser && this.renderer) {
      setTimeout(() => this.onWindowResize(), 100);
    }
  }

  setViewTab(tab: ViewTab) {
    this.viewTab = tab;
    if (tab === 'interior') {
      this.interiorMode = 'official';
      this.autoRotate360 = false;
      this.setInteriorView(this.activeInteriorViewId);
    } else {
      this.renderMode = 'interactive';
      this.autoRotate360 = true;
      this.setCameraView('side');
    }
    setTimeout(() => this.onWindowResize(), 50);
  }

  setInteriorMode(mode: InteriorMode) {
    this.interiorMode = mode;
    if (mode === 'interactive') {
      this.autoRotate360 = false;
      this.setCameraView(this.activeInteriorViewId);
    } else {
      this.setInteriorView(this.activeInteriorViewId);
    }
    setTimeout(() => this.onWindowResize(), 50);
  }

  setInteriorView(viewId: InteriorViewId) {
    this.activeInteriorViewId = viewId;
    this.activeView = viewId;
    const view = getInteriorView(viewId);
    this.interiorImageLoading = true;
    this.interiorImageFailed = false;
    this.interiorPanX = 0;
    this.interiorPanY = 0;
    this.interiorZoom = 1;
    this.interiorImageUrl = view.imageUrl;
    this.interiorFallbackQueue = [...view.fallbacks];
    if (this.interiorMode === 'interactive' && this.camera) {
      this.setCameraView(viewId);
    }
    this.userService.addXP(5);
  }

  get activeInteriorView(): Xuv700InteriorView {
    return getInteriorView(this.activeInteriorViewId);
  }

  onInteriorImageLoad() {
    this.interiorImageLoading = false;
    this.interiorImageFailed = false;
  }

  onInteriorImageError() {
    if (this.interiorFallbackQueue.length) {
      this.interiorImageUrl = this.interiorFallbackQueue.shift()!;
      return;
    }
    this.interiorImageLoading = false;
    this.interiorImageFailed = true;
    this.interiorMode = 'interactive';
    this.setCameraView(this.activeInteriorViewId);
    setTimeout(() => this.onWindowResize(), 50);
  }

  onInteriorDragStart(event: MouseEvent | TouchEvent) {
    this.isInteriorDragging = true;
    const pt = 'touches' in event ? event.touches[0] : event;
    this.interiorDragStartX = pt.clientX;
    this.interiorDragStartY = pt.clientY;
    this.interiorDragStartPanX = this.interiorPanX;
    this.interiorDragStartPanY = this.interiorPanY;
  }

  onInteriorDragMove(event: MouseEvent | TouchEvent) {
    if (!this.isInteriorDragging) return;
    const pt = 'touches' in event ? event.touches[0] : event;
    this.interiorPanX = this.interiorDragStartPanX + (pt.clientX - this.interiorDragStartX) * 0.4;
    this.interiorPanY = this.interiorDragStartPanY + (pt.clientY - this.interiorDragStartY) * 0.25;
  }

  onInteriorDragEnd() {
    this.isInteriorDragging = false;
  }

  onInteriorWheel(event: WheelEvent) {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.08 : 0.08;
    this.interiorZoom = Math.min(2.2, Math.max(1, this.interiorZoom + delta));
  }

  resetInteriorView() {
    this.interiorPanX = 0;
    this.interiorPanY = 0;
    this.interiorZoom = 1;
  }

  setRenderMode(mode: RenderMode) {
    this.renderMode = mode;
    if (mode === 'interactive') {
      this.autoRotate360 = true;
      this.setCameraView('side');
      setTimeout(() => this.onWindowResize(), 50);
    }
  }

  ngAfterViewInit() {
    // Three.js initializes in startVisualization() once the canvas is in the DOM
  }

  ngOnDestroy() {
    if (this.isBrowser) {
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
      }
      if (this.renderer) {
        this.renderer.dispose();
      }
    }
  }

  resetSelection() {
    this.selectedColorName = this.selectedCar.colors[6]?.name ?? 'Electric Blue';
    this.selectedWheelId = this.selectedCar.wheels[1]?.id ?? 'wh_r18';
    this.selectedInteriorId = this.selectedCar.interiors[0].id;
    this.selectedAccessoryIds = [];
    this.doorsOpen = { frontLeft: false, frontRight: false, rearLeft: false, rearRight: false, bonnet: false, tailgate: false };
    this.mirrorsFolded = false;
    this.headlightsOn = false;
    this.indicatorsOn = false;
    this.hazardsOn = false;
    this.sunroofOpen = false;
    this.applyPaintColor();
    this.updatePrice();

    if (this.isBrowser && this.scene && !this.useGltf) {
      this.rebuildCar();
    }
  }

  selectColor(color: CarColor) {
    this.selectedColorName = color.name;
    this.updatePrice();
    this.applyPaintColor(color);
  }

  private applyPaintColor(color?: CarColor) {
    const colorObj = color ?? this.selectedCar.colors.find(c => c.name === this.selectedColorName) ?? this.selectedCar.colors[0];
    const official = OFFICIAL_XUV700_COLORS.find(c => c.name === colorObj.name);
    if (official) {
      this.imageLoading = true;
      this.imageLoadFailed = false;
      this.officialImageUrl = official.imageUrl;
      this.officialImageFallback = official.fallbackUrl;
    }
    if (this.useGltf && this.gltfModel) {
      this.vehicle3d.applyBodyColor(this.gltfModel.bodyMeshes, colorObj.hex, colorObj.type);
    } else if (!this.useGltf) {
      this.updateCarMaterial();
    }
  }

  onOfficialImageLoad() {
    this.imageLoading = false;
    this.imageLoadFailed = false;
  }

  onOfficialImageError() {
    if (this.officialImageUrl !== this.officialImageFallback) {
      this.officialImageUrl = this.officialImageFallback;
      return;
    }
    this.imageLoading = false;
    this.imageLoadFailed = true;
    this.renderMode = 'interactive';
    this.autoRotate360 = true;
    setTimeout(() => this.onWindowResize(), 50);
  }

  onOfficialDragStart(event: MouseEvent | TouchEvent) {
    this.isOfficialDragging = true;
    this.officialDragStartX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    this.officialDragStartRot = this.officialRotation;
  }

  onOfficialDragMove(event: MouseEvent | TouchEvent) {
    if (!this.isOfficialDragging) return;
    const x = 'touches' in event ? event.touches[0].clientX : event.clientX;
    this.officialRotation = this.officialDragStartRot + (x - this.officialDragStartX) * 0.35;
  }

  onOfficialDragEnd() {
    if (!this.isOfficialDragging) return;
    this.isOfficialDragging = false;
    if (Math.abs(this.officialRotation - this.officialDragStartRot) > 40) {
      this.renderMode = 'interactive';
      this.autoRotate360 = true;
      this.setCameraView('side');
      setTimeout(() => this.onWindowResize(), 50);
    }
  }

  selectWheel(wheel: WheelOption) {
    this.selectedWheelId = wheel.id;
    this.updatePrice();
    if (this.isBrowser) {
      this.rebuildWheels();
    }
  }

  selectInterior(interior: InteriorOption) {
    this.selectedInteriorId = interior.id;
    this.updatePrice();
    if (this.isBrowser) {
      this.updateInteriorMaterial();
    }
  }

  toggleAccessory(acc: AccessoryOption) {
    const idx = this.selectedAccessoryIds.indexOf(acc.id);
    if (idx > -1) {
      this.selectedAccessoryIds.splice(idx, 1);
    } else {
      this.selectedAccessoryIds.push(acc.id);
    }
    this.updatePrice();
    if (this.isBrowser) {
      this.rebuildCar();
    }
  }

  updatePrice() {
    this.priceDetails = this.carDataService.calculatePrice(
      this.selectedCar.id,
      this.selectedColorName,
      this.selectedWheelId,
      this.selectedInteriorId,
      this.selectedAccessoryIds
    );
  }

  // Camera views with GSAP transitions
  setCameraView(view: CameraView) {
    this.activeView = view;
    this.autoRotate360 = ['front', 'side', 'rear', 'top'].includes(view);
    if (!this.controls || !this.camera) return;

    const isInterior = ['driver', 'passenger', 'rearSeat', 'panoramic'].includes(view);
    let targetCamPos = new THREE.Vector3();
    let targetLookAt = new THREE.Vector3(0, 0.4, 0);

    switch (view) {
      case 'front': targetCamPos.set(0, 0.85, 4.5); break;
      case 'side': targetCamPos.set(-4.5, 0.75, 0); targetLookAt.set(0, 0.5, 0); break;
      case 'rear': targetCamPos.set(0, 0.9, -4.5); break;
      case 'top': targetCamPos.set(0.1, 5, 0.1); targetLookAt.set(0, 0, 0); break;
      case 'driver':
        targetCamPos.set(-0.38, 0.62, 0.35);
        targetLookAt.set(0, 0.55, 0.85);
        break;
      case 'passenger':
        targetCamPos.set(0.38, 0.62, 0.35);
        targetLookAt.set(0, 0.55, 0.85);
        break;
      case 'rearSeat':
        targetCamPos.set(0, 0.58, -0.45);
        targetLookAt.set(0, 0.5, 0.25);
        break;
      case 'panoramic':
        targetCamPos.set(0, 0.82, -0.05);
        targetLookAt.set(0, 0.5, 0.4);
        break;
    }

    this.controls.minDistance = isInterior ? 0.1 : 1.5;
    this.controls.maxDistance = isInterior ? 2.5 : 8;
    this.camera.fov = isInterior ? 55 : 40;
    this.camera.updateProjectionMatrix();

    gsap.to(this.camera.position, {
      x: targetCamPos.x, y: targetCamPos.y, z: targetCamPos.z,
      duration: 1.1, ease: 'power2.inOut',
      onUpdate: () => this.controls.update()
    });
    gsap.to(this.controls.target, {
      x: targetLookAt.x, y: targetLookAt.y, z: targetLookAt.z,
      duration: 1.1, ease: 'power2.inOut',
      onUpdate: () => this.controls.update()
    });

    this.userService.addXP(5);
  }

  toggleAutoRotate() {
    this.autoRotate360 = !this.autoRotate360;
  }

  toggleNightMode() {
    this.isNightMode = !this.isNightMode;
    if (!this.scene) return;
    
    // Reconfigure lighting
    const hemiLight = this.scene.getObjectByName('hemiLight') as THREE.HemisphereLight;
    const dirLight = this.scene.getObjectByName('dirLight') as THREE.DirectionalLight;
    const floorGrid = this.scene.getObjectByName('floorGrid') as THREE.GridHelper;

    if (this.isNightMode) {
      this.scene.background = new THREE.Color('#03040b');
      this.scene.fog = new THREE.FogExp2('#03040b', 0.15);
      if (hemiLight) hemiLight.intensity = 0.2;
      if (dirLight) dirLight.intensity = 0.3;
      if (floorGrid) floorGrid.material.opacity = 0.05;
    } else {
      this.scene.background = new THREE.Color('#1e2030');
      this.scene.fog = new THREE.FogExp2('#1e2030', 0.1);
      if (hemiLight) hemiLight.intensity = 0.8;
      if (dirLight) dirLight.intensity = 1.0;
      if (floorGrid) floorGrid.material.opacity = 0.15;
    }
  }

  // Car Controls Toggles
  toggleDoors(part: 'frontLeft' | 'frontRight' | 'rearLeft' | 'rearRight' | 'bonnet' | 'tailgate') {
    this.doorsOpen[part] = !this.doorsOpen[part];
    this.userService.addXP(2);
  }

  toggleMirrors() {
    this.mirrorsFolded = !this.mirrorsFolded;
  }

  toggleSunroof() {
    this.sunroofOpen = !this.sunroofOpen;
  }

  toggleHeadlights() {
    this.headlightsOn = !this.headlightsOn;
  }

  toggleIndicators() {
    this.indicatorsOn = !this.indicatorsOn;
    if (this.indicatorsOn) {
      this.hazardsOn = false;
    }
  }

  toggleHazards() {
    this.hazardsOn = !this.hazardsOn;
    if (this.hazardsOn) {
      this.indicatorsOn = false;
    }
  }

  changeAmbientColor(colorHex: string) {
    this.ambientLightColor = colorHex;
    if (this.cabinLight) {
      this.cabinLight.color.set(colorHex);
    }
  }

  playHorn() {
    if (this.isBrowser) {
      this.userService.unlockAchievement('Horn Blaster');
      this.userService.addXP(5);
      
      // Browser synth beep
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } catch (e) {
        console.log('Audio synthesization not supported by user interactions.');
      }
    }
  }

  // Raycast/Hotspot actions
  showHotspotDetails(hotspot: any) {
    this.hotspots.forEach(h => h.active = false);
    hotspot.active = true;
    this.activeHotspotDesc = hotspot.name + ': ' + hotspot.desc;
    this.userService.addXP(5);
  }

  closeHotspot() {
    this.hotspots.forEach(h => h.active = false);
    this.activeHotspotDesc = '';
  }

  saveConfiguration() {
    const wheelName = this.selectedCar.wheels.find(w => w.id === this.selectedWheelId)?.name || 'Default Alloys';
    const interiorName = this.selectedCar.interiors.find(i => i.id === this.selectedInteriorId)?.name || 'Default Interior';

    this.userService.saveConfig(
      this.selectedCar.id,
      this.selectedCar.name,
      this.selectedColorName,
      wheelName,
      interiorName,
      this.selectedAccessoryIds.length,
      this.priceDetails.total ?? 0
    );

    this.api.saveConfiguration({
      email: this.userService.email,
      carId: this.selectedCar.id,
      carName: this.selectedCar.name,
      color: this.selectedColorName,
      wheels: wheelName,
      interior: interiorName,
      accessoriesCount: this.selectedAccessoryIds.length,
      totalPrice: this.priceDetails['total'] ?? 0
    }).subscribe();

    alert(`${this.selectedCar.name} configuration saved!\n${this.selectedColorName} · ${wheelName}`);
  }

  downloadPDFQuote() {
    this.userService.addXP(10);
    this.userService.unlockAchievement('Corporate Client');
    
    // Generate detailed text quote summary
    const quoteText = `
---------------------------------------------------------
           MAHINDRA RISE VIRTUAL SHOWROOM QUOTE
---------------------------------------------------------
Booking Config ID: MCFG_${Math.floor(Math.random() * 900000 + 100000)}
Model: ${this.selectedCar.name}
Variant: ${this.selectedCar.tagline}
Paint Scheme: ${this.selectedColorName}
Wheels: ${this.selectedCar.wheels.find(w => w.id === this.selectedWheelId)?.name}
Interior Style: ${this.selectedCar.interiors.find(i => i.id === this.selectedInteriorId)?.name}
Accessories Configured: ${this.selectedAccessoryIds.length} accessories selected.

PRICE BREAKDOWN:
---------------------------------------------------------
Base Vehicle Price:      ₹ ${this.priceDetails.base?.toLocaleString('en-IN')}
Color Choice Cost:       ₹ ${this.priceDetails.color?.toLocaleString('en-IN')}
Wheel Package Cost:      ₹ ${this.priceDetails.wheels?.toLocaleString('en-IN')}
Interior Seating Cost:   ₹ ${this.priceDetails.interior?.toLocaleString('en-IN')}
Accessories Surcharge:   ₹ ${this.priceDetails.accessories?.toLocaleString('en-IN')}
Ex-Showroom Subtotal:    ₹ ${this.priceDetails.exShowroom?.toLocaleString('en-IN')}

TAXES & EXTRA ESTIMATES:
---------------------------------------------------------
Integrated GST (28%):    ₹ ${this.priceDetails.gst?.toLocaleString('en-IN')}
Dealership Insurance:    ₹ ${this.priceDetails.insurance?.toLocaleString('en-IN')}
RTO Registration Tax:    ₹ ${this.priceDetails.rto?.toLocaleString('en-IN')}
---------------------------------------------------------
ESTIMATED ON-ROAD PRICE:  ₹ ${this.priceDetails.total?.toLocaleString('en-IN')}*
---------------------------------------------------------
*Disclaimer: Final pricing will be finalized at the showroom dealership level.
    `;
    
    const blob = new Blob([quoteText], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Mahindra_${this.selectedCar.id}_quote.txt`;
    link.click();
  }

  shareConfig() {
    this.userService.addXP(5);
    const shareUrl = `${window.location.origin}/customizer?car=${this.selectedCar.id}&color=${encodeURIComponent(this.selectedColorName)}&wheels=${this.selectedWheelId}`;
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        alert('Configuration Link Copied to Clipboard!');
      });
    } else {
      alert(`Share this Link:\n${shareUrl}`);
    }
  }

  // THREE JS ENGINE CODES
  private initThreeJs() {
    if (!this.rendererContainer?.nativeElement || this.threeInitialized) return;
    this.threeInitialized = true;
    const width = this.rendererContainer.nativeElement.clientWidth || window.innerWidth;
    const height = this.rendererContainer.nativeElement.clientHeight || window.innerHeight;

    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#03040b');
    this.scene.fog = new THREE.FogExp2('#03040b', 0.15);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.set(0, 0.8, 4.2);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.vehicle3d.setupEnvironment(this.scene, this.renderer);

    // Append canvas
    this.rendererContainer.nativeElement.innerHTML = '';
    this.rendererContainer.nativeElement.appendChild(this.renderer.domElement);

    // 4. OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevent camera going underground
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 8;
    this.controls.target.set(0, 0.4, 0);

    // 5. Environment Lighting
    const hemiLight = new THREE.HemisphereLight('#ffffff', '#0a0d1a', 0.2);
    hemiLight.name = 'hemiLight';
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 0.3);
    dirLight.position.set(5, 8, 5);
    dirLight.name = 'dirLight';
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.bias = -0.001;
    this.scene.add(dirLight);

    // Car Spotlights
    const spotlightRing = new THREE.Group();
    spotlightRing.name = 'spotlightRing';
    
    const colors = ['#ef4444', '#3b82f6', '#10b981'];
    for (let i = 0; i < 3; i++) {
      const spot = new THREE.SpotLight('#ffffff', 4, 10, Math.PI / 6, 0.5, 1);
      const angle = (i / 3) * Math.PI * 2;
      spot.position.set(Math.cos(angle) * 3, 4.5, Math.sin(angle) * 3);
      spot.castShadow = true;
      spotlightRing.add(spot);
    }
    this.scene.add(spotlightRing);

    // 6. Showroom Floor & Grid
    const floorGeo = new THREE.PlaneGeometry(30, 30);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#080911',
      roughness: 0.15,
      metalness: 0.8,
      dithering: true
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(30, 60, '#ef4444', '#1e293b');
    grid.name = 'floorGrid';
    (grid.material as THREE.Material).opacity = 0.05;
    (grid.material as THREE.Material).transparent = true;
    this.scene.add(grid);

    // 7. Assemble the Car
    this.carGroup = new THREE.Group();
    this.scene.add(this.carGroup);

    this.loadVehicleModel();

    // 8. Handle window resize
    window.addEventListener('resize', this.onWindowResize.bind(this));

    // 9. Animation render loop
    this.animate();
  }

  private async loadVehicleModel() {
    try {
      this.gltfModel = await this.vehicle3d.loadVehicleModel();
      this.carGroup.add(this.gltfModel.root);
      this.useGltf = true;
      this.modelLoadStatus = 'gltf';
      this.applyPaintColor();
      this.hideLoadingOverlay();
    } catch {
      console.warn('[Configurator] GLB unavailable — using procedural XUV700');
      this.useGltf = false;
      this.modelLoadStatus = 'procedural';
      this.rebuildCar();
      this.hideLoadingOverlay();
    }
  }

  private hideLoadingOverlay() {
    const el = this.rendererContainer?.nativeElement?.querySelector('.loading-overlay');
    if (el) (el as HTMLElement).style.display = 'none';
  }

  private onWindowResize() {
    if (!this.rendererContainer || !this.rendererContainer.nativeElement) return;
    const width = this.rendererContainer.nativeElement.clientWidth;
    const height = this.rendererContainer.nativeElement.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private animate() {
    this.animationFrameId = requestAnimationFrame(this.animate.bind(this));

    const delta = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // Auto 360° exterior rotation (exterior tab only)
    if (this.autoRotate360 && this.viewTab === 'exterior' && ['front', 'side', 'rear', 'top'].includes(this.activeView)) {
      const target = this.useGltf && this.gltfModel ? this.gltfModel.root : this.carGroup;
      target.rotation.y = elapsedTime * 0.25;
    }

    // Door animations only for procedural model
    if (!this.useGltf) {
      this.animateCarDoorPivots(delta);
    }

    // Bouncing float effect for rotating logo banner or ambient effects
    const spotRing = this.scene.getObjectByName('spotlightRing');
    if (spotRing) {
      spotRing.rotation.y = elapsedTime * 0.03;
    }

    // Blinking hazards
    if (this.hazardsOn || this.indicatorsOn) {
      const flash = Math.floor(elapsedTime * 2.5) % 2 === 0;
      const leftFrontIndicator = this.carGroup.getObjectByName('leftFrontIndicator') as THREE.Mesh;
      const rightFrontIndicator = this.carGroup.getObjectByName('rightFrontIndicator') as THREE.Mesh;
      const leftRearIndicator = this.carGroup.getObjectByName('leftRearIndicator') as THREE.Mesh;
      const rightRearIndicator = this.carGroup.getObjectByName('rightRearIndicator') as THREE.Mesh;

      if (this.hazardsOn) {
        if (leftFrontIndicator) (leftFrontIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 3.0 : 0;
        if (rightFrontIndicator) (rightFrontIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 3.0 : 0;
        if (leftRearIndicator) (leftRearIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 3.0 : 0;
        if (rightRearIndicator) (rightRearIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 3.0 : 0;
      } else if (this.indicatorsOn) {
        // Blinks left side indicator only
        if (leftFrontIndicator) (leftFrontIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 3.0 : 0;
        if (leftRearIndicator) (leftRearIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 3.0 : 0;
        if (rightFrontIndicator) (rightFrontIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
        if (rightRearIndicator) (rightRearIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
      }
    } else {
      // Clear indicator lighting
      const leftFrontIndicator = this.carGroup.getObjectByName('leftFrontIndicator') as THREE.Mesh;
      const rightFrontIndicator = this.carGroup.getObjectByName('rightFrontIndicator') as THREE.Mesh;
      const leftRearIndicator = this.carGroup.getObjectByName('leftRearIndicator') as THREE.Mesh;
      const rightRearIndicator = this.carGroup.getObjectByName('rightRearIndicator') as THREE.Mesh;
      if (leftFrontIndicator) (leftFrontIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
      if (rightFrontIndicator) (rightFrontIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
      if (leftRearIndicator) (leftRearIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
      if (rightRearIndicator) (rightRearIndicator.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
    }

    // Headlight glowing beams
    const leftHeadlight = this.carGroup.getObjectByName('leftHeadlight') as THREE.Mesh;
    const rightHeadlight = this.carGroup.getObjectByName('rightHeadlight') as THREE.Mesh;
    if (leftHeadlight && rightHeadlight) {
      const headlightMat = leftHeadlight.material as THREE.MeshStandardMaterial;
      headlightMat.emissiveIntensity = this.headlightsOn ? 2.5 : 0;
      (rightHeadlight.material as THREE.MeshStandardMaterial).emissiveIntensity = this.headlightsOn ? 2.5 : 0;
      
      if (this.leftHeadlightSpot && this.rightHeadlightSpot) {
        this.leftHeadlightSpot.intensity = this.headlightsOn ? 10 : 0;
        this.rightHeadlightSpot.intensity = this.headlightsOn ? 10 : 0;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  // Smooth lerp animations of car body parts based on state
  private animateCarDoorPivots(delta: number) {
    const lerpSpeed = 5 * delta;

    // Doors open/close lerp
    if (this.frontLeftDoorGroup) {
      const targetY = this.doorsOpen.frontLeft ? -0.8 : 0;
      this.frontLeftDoorGroup.rotation.y = THREE.MathUtils.lerp(this.frontLeftDoorGroup.rotation.y, targetY, lerpSpeed);
    }
    if (this.frontRightDoorGroup) {
      const targetY = this.doorsOpen.frontRight ? 0.8 : 0;
      this.frontRightDoorGroup.rotation.y = THREE.MathUtils.lerp(this.frontRightDoorGroup.rotation.y, targetY, lerpSpeed);
    }
    if (this.rearLeftDoorGroup) {
      const targetY = this.doorsOpen.rearLeft ? -0.7 : 0;
      this.rearLeftDoorGroup.rotation.y = THREE.MathUtils.lerp(this.rearLeftDoorGroup.rotation.y, targetY, lerpSpeed);
    }
    if (this.rearRightDoorGroup) {
      const targetY = this.doorsOpen.rearRight ? 0.7 : 0;
      this.rearRightDoorGroup.rotation.y = THREE.MathUtils.lerp(this.rearRightDoorGroup.rotation.y, targetY, lerpSpeed);
    }

    // Bonnet opening (rotates on X)
    if (this.bonnetGroup) {
      const targetX = this.doorsOpen.bonnet ? -0.6 : 0;
      this.bonnetGroup.rotation.x = THREE.MathUtils.lerp(this.bonnetGroup.rotation.x, targetX, lerpSpeed);
    }

    // Tailgate/Boot opening
    if (this.tailgateGroup) {
      const targetX = this.doorsOpen.tailgate ? 0.8 : 0;
      this.tailgateGroup.rotation.x = THREE.MathUtils.lerp(this.tailgateGroup.rotation.x, targetX, lerpSpeed);
    }

    // Mirrors folding
    if (this.mirrorLeftGroup) {
      const targetY = this.mirrorsFolded ? 1.2 : 0;
      this.mirrorLeftGroup.rotation.y = THREE.MathUtils.lerp(this.mirrorLeftGroup.rotation.y, targetY, lerpSpeed);
    }
    if (this.mirrorRightGroup) {
      const targetY = this.mirrorsFolded ? -1.2 : 0;
      this.mirrorRightGroup.rotation.y = THREE.MathUtils.lerp(this.mirrorRightGroup.rotation.y, targetY, lerpSpeed);
    }

    // Sunroof open sliding (slides back on Z axis)
    if (this.sunroofMesh) {
      const targetZ = this.sunroofOpen ? -0.5 : 0;
      this.sunroofMesh.position.z = THREE.MathUtils.lerp(this.sunroofMesh.position.z, targetZ, lerpSpeed);
    }
  }

  private rebuildCar() {
    if (this.useGltf) return;
    // Clear old car models
    while (this.carGroup.children.length > 0) {
      this.carGroup.remove(this.carGroup.children[0]);
    }

    const colorObj = this.selectedCar.colors.find(c => c.name === this.selectedColorName) || this.selectedCar.colors[0];
    const colorHex = colorObj.hex;
    const isDualTone = colorObj.type === 'Dual-Tone';

    // Materials
    const bodyPaintMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      roughness: colorObj.type === 'Matte' ? 0.6 : 0.1,
      metalness: colorObj.type === 'Matte' ? 0.1 : 0.9,
      name: 'bodyPaint'
    });

    const roofPaintMat = new THREE.MeshStandardMaterial({
      color: isDualTone ? '#0a0a0c' : new THREE.Color(colorHex),
      roughness: colorObj.type === 'Matte' && !isDualTone ? 0.6 : 0.1,
      metalness: colorObj.type === 'Matte' && !isDualTone ? 0.1 : 0.9,
      name: 'roofPaint'
    });

    const trimMat = new THREE.MeshStandardMaterial({ color: '#17171a', roughness: 0.8, metalness: 0.2 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#cccccc', roughness: 0.1, metalness: 0.95 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#090a0f', roughness: 0.05, metalness: 0.95, transparent: true, opacity: 0.6 });
    const lightGlassMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.1, metalness: 0.1, emissive: '#ffffff', emissiveIntensity: 0 });
    const redLightGlassMat = new THREE.MeshStandardMaterial({ color: '#ff0000', roughness: 0.1, metalness: 0.1, emissive: '#ff0000', emissiveIntensity: 0 });
    const orangeIndicatorMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.2, metalness: 0.1, emissive: '#f59e0b', emissiveIntensity: 0 });

    // Establish scale/shape metrics based on carId
    let isCompact = this.selectedCar.id === 'xuv_3xo';
    let isOffroad = this.selectedCar.id === 'thar';
    let isElectricCoupe = this.selectedCar.id === 'be_6';

    let length = isCompact ? 1.8 : (isOffroad ? 1.7 : 2.2);
    let width = isCompact ? 0.95 : (isOffroad ? 0.9 : 1.0);
    let height = isCompact ? 0.65 : (isOffroad ? 0.85 : 0.7);

    // 1. Core Lower Chassis Box
    const chassisGeo = new THREE.BoxGeometry(width * 2, 0.2, length * 2);
    const chassis = new THREE.Mesh(chassisGeo, trimMat);
    chassis.position.y = 0.2;
    chassis.receiveShadow = true;
    this.carGroup.add(chassis);

    // 2. Main Cabin Shell
    const bodyGeo = new THREE.BoxGeometry(width * 1.96, height, length * 1.4);
    this.bodyMesh = new THREE.Mesh(bodyGeo, bodyPaintMat);
    this.bodyMesh.position.set(0, 0.2 + height / 2, -length * 0.1);
    this.bodyMesh.castShadow = true;
    this.bodyMesh.receiveShadow = true;
    this.carGroup.add(this.bodyMesh);

    // Roof (custom block for dual tone coloring)
    const roofGeo = new THREE.BoxGeometry(width * 1.94, 0.06, length * 1.38);
    const roof = new THREE.Mesh(roofGeo, roofPaintMat);
    roof.position.set(0, 0.2 + height + 0.03, -length * 0.1);
    this.carGroup.add(roof);

    // Sunroof Glass Mesh
    const sunroofGeo = new THREE.BoxGeometry(width * 1.2, 0.02, length * 0.4);
    this.sunroofMesh = new THREE.Mesh(sunroofGeo, glassMat);
    this.sunroofMesh.position.set(0, 0.2 + height + 0.06, -length * 0.05);
    this.carGroup.add(this.sunroofMesh);

    // 3. Front End / Engine Compartment Group (Bonnet)
    this.bonnetGroup = new THREE.Group();
    // Move pivot to back of engine bay (near firewall)
    this.bonnetGroup.position.set(0, 0.2 + height * 0.6, length * 0.6);
    this.carGroup.add(this.bonnetGroup);

    const bonnetLidGeo = new THREE.BoxGeometry(width * 1.96, 0.06, length * 0.65);
    // Offset lid so it hinges from the back of the group
    const bonnetLid = new THREE.Mesh(bonnetLidGeo, bodyPaintMat);
    bonnetLid.position.set(0, 0.03, length * 0.28);
    bonnetLid.castShadow = true;
    this.bonnetGroup.add(bonnetLid);

    // Inside Engine compartment (shows when bonnet is open)
    const engineBoxGeo = new THREE.BoxGeometry(width * 1.8, 0.35, length * 0.6);
    const engineBox = new THREE.Mesh(engineBoxGeo, new THREE.MeshStandardMaterial({ color: '#26262a', roughness: 0.7 }));
    engineBox.position.set(0, 0.05, length * 0.95);
    this.carGroup.add(engineBox);

    // Programmatic Engine Cylinder Head block
    const engineBlockGeo = new THREE.BoxGeometry(width * 0.8, 0.15, length * 0.35);
    const engineBlock = new THREE.Mesh(engineBlockGeo, chromeMat);
    engineBlock.position.set(0, 0.25, length * 0.95);
    this.carGroup.add(engineBlock);

    // 4. Rear Tailgate Gate (pivot at top or bottom)
    this.tailgateGroup = new THREE.Group();
    this.tailgateGroup.position.set(0, 0.2 + height * 0.9, -length * 0.8);
    this.carGroup.add(this.tailgateGroup);

    const tailgateLidGeo = new THREE.BoxGeometry(width * 1.94, height * 0.9, 0.06);
    const tailgateLid = new THREE.Mesh(tailgateLidGeo, bodyPaintMat);
    tailgateLid.position.set(0, -height * 0.45, -0.03);
    tailgateLid.castShadow = true;
    this.tailgateGroup.add(tailgateLid);

    // 5. Doors Hinged Assembly
    // Front Left Door
    this.frontLeftDoorGroup = new THREE.Group();
    this.frontLeftDoorGroup.position.set(-width * 0.98, 0.2 + height * 0.45, length * 0.4);
    const flDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, height * 0.8, length * 0.45), bodyPaintMat);
    flDoorPanel.position.set(0, 0, -length * 0.22);
    flDoorPanel.castShadow = true;
    this.frontLeftDoorGroup.add(flDoorPanel);
    
    const flDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, height * 0.4, length * 0.43), glassMat);
    flDoorGlass.position.set(0, height * 0.4, -length * 0.22);
    this.frontLeftDoorGroup.add(flDoorGlass);
    
    this.carGroup.add(this.frontLeftDoorGroup);

    // Front Right Door
    this.frontRightDoorGroup = new THREE.Group();
    this.frontRightDoorGroup.position.set(width * 0.98, 0.2 + height * 0.45, length * 0.4);
    const frDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, height * 0.8, length * 0.45), bodyPaintMat);
    frDoorPanel.position.set(0, 0, -length * 0.22);
    frDoorPanel.castShadow = true;
    this.frontRightDoorGroup.add(frDoorPanel);

    const frDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, height * 0.4, length * 0.43), glassMat);
    frDoorGlass.position.set(0, height * 0.4, -length * 0.22);
    this.frontRightDoorGroup.add(frDoorGlass);

    this.carGroup.add(this.frontRightDoorGroup);

    // Rear Left Door
    this.rearLeftDoorGroup = new THREE.Group();
    this.rearLeftDoorGroup.position.set(-width * 0.98, 0.2 + height * 0.45, -length * 0.05);
    const rlDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, height * 0.8, length * 0.45), bodyPaintMat);
    rlDoorPanel.position.set(0, 0, -length * 0.22);
    rlDoorPanel.castShadow = true;
    this.rearLeftDoorGroup.add(rlDoorPanel);

    const rlDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, height * 0.4, length * 0.43), glassMat);
    rlDoorGlass.position.set(0, height * 0.4, -length * 0.22);
    this.rearLeftDoorGroup.add(rlDoorGlass);

    this.carGroup.add(this.rearLeftDoorGroup);

    // Rear Right Door
    this.rearRightDoorGroup = new THREE.Group();
    this.rearRightDoorGroup.position.set(width * 0.98, 0.2 + height * 0.45, -length * 0.05);
    const rrDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, height * 0.8, length * 0.45), bodyPaintMat);
    rrDoorPanel.position.set(0, 0, -length * 0.22);
    rrDoorPanel.castShadow = true;
    this.rearRightDoorGroup.add(rrDoorPanel);

    const rrDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, height * 0.4, length * 0.43), glassMat);
    rrDoorGlass.position.set(0, height * 0.4, -length * 0.22);
    this.rearRightDoorGroup.add(rrDoorGlass);

    this.carGroup.add(this.rearRightDoorGroup);

    // 6. Side Mirrors
    this.mirrorLeftGroup = new THREE.Group();
    this.mirrorLeftGroup.position.set(-width * 1.01, 0.2 + height * 0.75, length * 0.45);
    const mirrorLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.1), trimMat);
    mirrorLeft.position.set(-0.09, 0, 0);
    this.mirrorLeftGroup.add(mirrorLeft);
    this.carGroup.add(this.mirrorLeftGroup);

    this.mirrorRightGroup = new THREE.Group();
    this.mirrorRightGroup.position.set(width * 1.01, 0.2 + height * 0.75, length * 0.45);
    const mirrorRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.1), trimMat);
    mirrorRight.position.set(0.09, 0, 0);
    this.mirrorRightGroup.add(mirrorRight);
    this.carGroup.add(this.mirrorRightGroup);

    // 7. Headlights, Taillights & Glowing Elements
    // Front headlights
    const hlGeo = new THREE.BoxGeometry(0.2, 0.08, 0.04);
    const leftHl = new THREE.Mesh(hlGeo, lightGlassMat);
    leftHl.name = 'leftHeadlight';
    leftHl.position.set(-width * 0.75, 0.2 + height * 0.5, length * 1.25);
    this.carGroup.add(leftHl);

    const rightHl = new THREE.Mesh(hlGeo, lightGlassMat.clone());
    rightHl.name = 'rightHeadlight';
    rightHl.position.set(width * 0.75, 0.2 + height * 0.5, length * 1.25);
    this.carGroup.add(rightHl);

    // Front Indicators
    const indGeo = new THREE.BoxGeometry(0.15, 0.03, 0.02);
    const leftFrontInd = new THREE.Mesh(indGeo, orangeIndicatorMat);
    leftFrontInd.name = 'leftFrontIndicator';
    leftFrontInd.position.set(-width * 0.75, 0.2 + height * 0.42, length * 1.26);
    this.carGroup.add(leftFrontInd);

    const rightFrontInd = new THREE.Mesh(indGeo, orangeIndicatorMat.clone());
    rightFrontInd.name = 'rightFrontIndicator';
    rightFrontInd.position.set(width * 0.75, 0.2 + height * 0.42, length * 1.26);
    this.carGroup.add(rightFrontInd);

    // Rear Taillights
    const tlGeo = new THREE.BoxGeometry(0.25, 0.1, 0.02);
    const leftTl = new THREE.Mesh(tlGeo, redLightGlassMat);
    leftTl.name = 'leftTaillight';
    leftTl.position.set(-width * 0.75, 0.2 + height * 0.5, -length * 0.81);
    this.carGroup.add(leftTl);

    const rightTl = new THREE.Mesh(tlGeo, redLightGlassMat.clone());
    rightTl.name = 'rightTaillight';
    rightTl.position.set(width * 0.75, 0.2 + height * 0.5, -length * 0.81);
    this.carGroup.add(rightTl);

    // Rear Indicators
    const leftRearInd = new THREE.Mesh(indGeo.clone(), orangeIndicatorMat.clone());
    leftRearInd.name = 'leftRearIndicator';
    leftRearInd.position.set(-width * 0.75, 0.2 + height * 0.42, -length * 0.82);
    this.carGroup.add(leftRearInd);

    const rightRearInd = new THREE.Mesh(indGeo.clone(), orangeIndicatorMat.clone());
    rightRearInd.name = 'rightRearIndicator';
    rightRearInd.position.set(width * 0.75, 0.2 + height * 0.42, -length * 0.82);
    this.carGroup.add(rightRearInd);

    // Twin Peaks Front Grille Logo representation
    const peaksGeo = new THREE.BoxGeometry(0.12, 0.08, 0.02);
    const logoMesh = new THREE.Mesh(peaksGeo, chromeMat);
    logoMesh.position.set(0, 0.2 + height * 0.45, length * 1.26);
    this.carGroup.add(logoMesh);

    // Exterior Accessories Visual additions
    const hasRoofRails = this.selectedAccessoryIds.includes('acc_roof');
    const hasSpoiler = this.selectedAccessoryIds.includes('acc_spoiler');
    const hasSideSteps = this.selectedAccessoryIds.includes('acc_side');
    const hasWinch = this.selectedAccessoryIds.includes('acc_winch');
    const hasSnorkel = this.selectedAccessoryIds.includes('acc_snorkel');

    if (hasRoofRails) {
      const railGeo = new THREE.BoxGeometry(0.04, 0.05, length * 1.1);
      const leftRail = new THREE.Mesh(railGeo, trimMat);
      leftRail.position.set(-width * 0.8, 0.2 + height + 0.06, -length * 0.05);
      const rightRail = new THREE.Mesh(railGeo, trimMat);
      rightRail.position.set(width * 0.8, 0.2 + height + 0.06, -length * 0.05);
      this.carGroup.add(leftRail);
      this.carGroup.add(rightRail);
    }

    if (hasSpoiler) {
      const spoilerGeo = new THREE.BoxGeometry(width * 1.9, 0.05, 0.22);
      const spoiler = new THREE.Mesh(spoilerGeo, roofPaintMat);
      spoiler.position.set(0, 0.2 + height + 0.03, -length * 0.75);
      spoiler.rotation.x = -0.15;
      this.carGroup.add(spoiler);
    }

    if (hasSideSteps) {
      const stepGeo = new THREE.BoxGeometry(0.15, 0.03, length * 1.3);
      const leftStep = new THREE.Mesh(stepGeo, chromeMat);
      leftStep.position.set(-width * 1.05, 0.16, -length * 0.05);
      const rightStep = new THREE.Mesh(stepGeo, chromeMat);
      rightStep.position.set(width * 1.05, 0.16, -length * 0.05);
      this.carGroup.add(leftStep);
      this.carGroup.add(rightStep);
    }

    if (hasWinch && isOffroad) {
      const winchGeo = new THREE.BoxGeometry(0.35, 0.15, 0.2);
      const winch = new THREE.Mesh(winchGeo, trimMat);
      winch.position.set(0, 0.2, length * 1.3);
      this.carGroup.add(winch);
      const winchRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25), chromeMat);
      winchRoller.rotation.z = Math.PI / 2;
      winchRoller.position.set(0, 0.2, length * 1.4);
      this.carGroup.add(winchRoller);
    }

    if (hasSnorkel && isOffroad) {
      const snorkelGeo = new THREE.Group();
      snorkelGeo.position.set(width * 0.98, 0.2 + height * 0.5, length * 0.5);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, height * 0.9), trimMat);
      pipe.position.set(0.05, height * 0.45, 0);
      snorkelGeo.add(pipe);
      this.carGroup.add(snorkelGeo);
    }

    // 8. Headlight Raycast light helpers
    this.leftHeadlightSpot = new THREE.SpotLight('#ffffff', 0, 15, Math.PI / 8, 0.4, 1);
    this.leftHeadlightSpot.position.set(-width * 0.75, 0.2 + height * 0.5, length * 1.25);
    this.leftHeadlightSpot.target.position.set(-width * 0.75, 0, length * 5);
    this.carGroup.add(this.leftHeadlightSpot);
    this.carGroup.add(this.leftHeadlightSpot.target);

    this.rightHeadlightSpot = new THREE.SpotLight('#ffffff', 0, 15, Math.PI / 8, 0.4, 1);
    this.rightHeadlightSpot.position.set(width * 0.75, 0.2 + height * 0.5, length * 1.25);
    this.rightHeadlightSpot.target.position.set(width * 0.75, 0, length * 5);
    this.carGroup.add(this.rightHeadlightSpot);
    this.carGroup.add(this.rightHeadlightSpot.target);

    // 9. Cabin Interior Elements
    this.buildInterior(width, height, length);

    // 10. Wheels Setup
    this.wheelsGroup = new THREE.Group();
    this.carGroup.add(this.wheelsGroup);
    this.rebuildWheels();
  }

  private buildInterior(width: number, height: number, length: number) {
    const selectedInterior = this.selectedCar.interiors.find(i => i.id === this.selectedInteriorId) || this.selectedCar.interiors[0];
    const seatColorHex = selectedInterior.hex;

    // Materials
    const seatMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(seatColorHex),
      roughness: selectedInterior.material === 'Fabric' ? 0.8 : 0.4,
      metalness: 0.1
    });

    const dashMat = new THREE.MeshStandardMaterial({ color: '#17171a', roughness: 0.7 });
    const consoleMat = new THREE.MeshStandardMaterial({ color: '#090a0f', roughness: 0.2, metalness: 0.9 });
    const screenGlowMat = new THREE.MeshStandardMaterial({
      color: '#1e1b4b',
      emissive: '#3b82f6',
      emissiveIntensity: 1.2,
      roughness: 0.1
    });

    // Dashboard Base
    const dash = new THREE.Mesh(new THREE.BoxGeometry(width * 1.85, 0.25, 0.35), dashMat);
    dash.position.set(0, 0.2 + height * 0.6, length * 0.45);
    this.carGroup.add(dash);

    // Infotainment screen preview
    const screen = new THREE.Mesh(new THREE.BoxGeometry(width * 0.6, 0.12, 0.02), screenGlowMat);
    screen.position.set(0, 0.2 + height * 0.68, length * 0.48);
    this.carGroup.add(screen);

    // Flat bottom Steering Wheel
    const steeringGroup = new THREE.Group();
    steeringGroup.position.set(-width * 0.4, 0.2 + height * 0.58, length * 0.33);
    steeringGroup.rotation.x = -0.3; // Tilted towards driver
    
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 24), dashMat);
    steeringGroup.add(ring);
    const center = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02), dashMat);
    center.rotation.x = Math.PI / 2;
    steeringGroup.add(center);

    this.carGroup.add(steeringGroup);

    // Cabin Seats (driver, passenger, rear)
    // Driver Seat
    const driverSeat = this.createSeatMesh(seatMat);
    driverSeat.position.set(-width * 0.4, 0.2 + height * 0.15, length * 0.05);
    this.carGroup.add(driverSeat);

    // Passenger Seat
    const passengerSeat = this.createSeatMesh(seatMat);
    passengerSeat.position.set(width * 0.4, 0.2 + height * 0.15, length * 0.05);
    this.carGroup.add(passengerSeat);

    // Rear bench seat
    const rearBench = new THREE.Group();
    rearBench.position.set(0, 0.2 + height * 0.15, -length * 0.4);
    const benchBase = new THREE.Mesh(new THREE.BoxGeometry(width * 1.7, 0.2, 0.4), seatMat);
    benchBase.castShadow = true;
    rearBench.add(benchBase);
    const benchBack = new THREE.Mesh(new THREE.BoxGeometry(width * 1.7, 0.5, 0.1), seatMat);
    benchBack.position.set(0, 0.3, -0.2);
    benchBack.castShadow = true;
    rearBench.add(benchBack);
    this.carGroup.add(rearBench);

    // Interior Ambient Point Light
    this.cabinLight = new THREE.PointLight(this.ambientLightColor, 2, 3);
    this.cabinLight.position.set(0, 0.2 + height * 0.8, -length * 0.15);
    this.carGroup.add(this.cabinLight);
  }

  private createSeatMesh(material: THREE.Material): THREE.Group {
    const seatGroup = new THREE.Group();
    // Cushion
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.15, 0.45), material);
    cushion.castShadow = true;
    seatGroup.add(cushion);
    // Backrest
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.12), material);
    back.position.set(0, 0.3, -0.2);
    back.castShadow = true;
    seatGroup.add(back);
    return seatGroup;
  }

  private rebuildWheels() {
    // Clear old wheels
    while (this.wheelsGroup.children.length > 0) {
      this.wheelsGroup.remove(this.wheelsGroup.children[0]);
    }

    const wheelConfig = this.selectedCar.wheels.find(w => w.id === this.selectedWheelId) || this.selectedCar.wheels[0];

    const isCompact = this.selectedCar.id === 'xuv_3xo';
    const isOffroad = this.selectedCar.id === 'thar';
    const isElectricCoupe = this.selectedCar.id === 'be_6';

    let length = isCompact ? 1.8 : (isOffroad ? 1.7 : 2.2);
    let width = isCompact ? 0.95 : (isOffroad ? 0.9 : 1.0);

    let radius = isOffroad ? 0.42 : (isElectricCoupe ? 0.38 : 0.35);
    let thickness = isOffroad ? 0.32 : 0.26;

    // Materials
    const tireMat = new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.9 });
    
    let rimColor = '#88888b'; // standard alloys
    if (wheelConfig.type === 'Sport Pack') rimColor = '#1c1c1f'; // matte black sport
    if (wheelConfig.type === 'Premium Pack' || wheelConfig.type === 'Premium') rimColor = '#bbbbbf';

    const rimMat = new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.15, metalness: 0.85 });

    // Helper to generate wheel
    const createWheelMesh = () => {
      const wGroup = new THREE.Group();
      
      // Rubber Tire
      const tireGeo = new THREE.CylinderGeometry(radius, radius, thickness, 24);
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.rotation.z = Math.PI / 2; // Lie cylinder flat
      tire.castShadow = true;
      wGroup.add(tire);

      // Alloy Rim
      const rimGeo = new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, thickness * 1.02, 16);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.z = Math.PI / 2;
      rim.castShadow = true;
      wGroup.add(rim);

      // Procedural spokes
      const spokeGeo = new THREE.BoxGeometry(radius * 0.05, thickness * 1.04, radius * 0.7);
      const spokeCount = wheelConfig.type === 'Sport Pack' ? 8 : 5;
      for (let i = 0; i < spokeCount; i++) {
        const spoke = new THREE.Mesh(spokeGeo, rimMat);
        spoke.rotation.x = (i / spokeCount) * Math.PI * 2;
        wGroup.add(spoke);
      }

      return wGroup;
    };

    // Position 4 wheels
    const flWheel = createWheelMesh();
    flWheel.position.set(-width * 1.01, radius, length * 0.75);
    this.wheelsGroup.add(flWheel);

    const frWheel = createWheelMesh();
    frWheel.position.set(width * 1.01, radius, length * 0.75);
    // Rotate 180 degrees so spokes align facing outward
    frWheel.rotation.y = Math.PI;
    this.wheelsGroup.add(frWheel);

    const rlWheel = createWheelMesh();
    rlWheel.position.set(-width * 1.01, radius, -length * 0.55);
    this.wheelsGroup.add(rlWheel);

    const rrWheel = createWheelMesh();
    rrWheel.position.set(width * 1.01, radius, -length * 0.55);
    rrWheel.rotation.y = Math.PI;
    this.wheelsGroup.add(rrWheel);
  }

  private updateCarMaterial() {
    if (!this.carGroup) return;

    const colorObj = this.selectedCar.colors.find(c => c.name === this.selectedColorName) || this.selectedCar.colors[0];
    const colorHex = colorObj.hex;
    const isDualTone = colorObj.type === 'Dual-Tone';

    this.carGroup.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        if (node.material && (node.material as THREE.Material).name === 'bodyPaint') {
          const mat = node.material as THREE.MeshStandardMaterial;
          mat.color.set(colorHex);
          mat.roughness = colorObj.type === 'Matte' ? 0.6 : 0.1;
          mat.metalness = colorObj.type === 'Matte' ? 0.1 : 0.9;
        }
        if (node.material && (node.material as THREE.Material).name === 'roofPaint') {
          const mat = node.material as THREE.MeshStandardMaterial;
          mat.color.set(isDualTone ? '#0a0a0c' : colorHex);
          mat.roughness = colorObj.type === 'Matte' && !isDualTone ? 0.6 : 0.1;
          mat.metalness = colorObj.type === 'Matte' && !isDualTone ? 0.1 : 0.9;
        }
      }
    });
  }

  private updateInteriorMaterial() {
    if (!this.carGroup) return;
    const selectedInterior = this.selectedCar.interiors.find(i => i.id === this.selectedInteriorId) || this.selectedCar.interiors[0];
    const seatColorHex = selectedInterior.hex;

    // Traverses and updates seats
    // Simple way is to rebuild the cabin or rebuild the interior
    let isCompact = this.selectedCar.id === 'xuv_3xo';
    let isOffroad = this.selectedCar.id === 'thar';
    let isElectricCoupe = this.selectedCar.id === 'be_6';
    let length = isCompact ? 1.8 : (isOffroad ? 1.7 : 2.2);
    let width = isCompact ? 0.95 : (isOffroad ? 0.9 : 1.0);
    let height = isCompact ? 0.65 : (isOffroad ? 0.85 : 0.7);

    // Let's remove dash, steering, seats, and rebuild them.
    // For simplicity, we can do rebuildCar() which runs very fast!
    this.rebuildCar();
  }
}
