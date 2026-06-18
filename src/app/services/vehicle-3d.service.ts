import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const MODEL_PATHS = {
  primary: '/models/xuv700.glb'
};

export interface LoadedVehicleModel {
  root: THREE.Group;
  bodyMeshes: THREE.Mesh[];
  isGltf: boolean;
}

@Injectable({ providedIn: 'root' })
export class Vehicle3DService {
  private loader = new GLTFLoader();

  setupEnvironment(scene: THREE.Scene, renderer: THREE.WebGLRenderer): void {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }

  async loadVehicleModel(): Promise<LoadedVehicleModel> {
    try {
      const gltf = await this.loader.loadAsync(MODEL_PATHS.primary);
      return this.prepareGltfModel(gltf.scene);
    } catch {
      console.warn(`[Vehicle3D] Could not load ${MODEL_PATHS.primary}`);
    }
    throw new Error('No GLB model available');
  }

  private prepareGltfModel(model: THREE.Group): LoadedVehicleModel {
    const root = new THREE.Group();

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    model.position.sub(center);
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 4.2 / maxDim;
    model.scale.setScalar(scale);
    model.position.y += (-box.min.y + center.y) * scale;

    root.add(model);

    const bodyMeshes: THREE.Mesh[] = [];
    root.traverse(obj => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      const name = obj.name.toLowerCase();
      const skipPaint = /glass|window|tire|tyre|wheel|rim|light|lamp|mirror|interior|chrome|black|caliper/.test(name);
      if (!skipPaint) {
        bodyMeshes.push(obj);
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(m => {
          if (m instanceof THREE.MeshStandardMaterial) {
            m.metalness = Math.min(m.metalness + 0.2, 0.92);
            m.roughness = Math.max(m.roughness - 0.08, 0.1);
          }
        });
      }
    });

    return { root, bodyMeshes, isGltf: true };
  }

  applyBodyColor(
    bodyMeshes: THREE.Mesh[],
    hex: string,
    finish: 'Metallic' | 'Matte' | 'Dual-Tone' = 'Metallic'
  ): void {
    const color = new THREE.Color(hex);
    const roughness = finish === 'Matte' ? 0.55 : 0.1;
    const metalness = finish === 'Matte' ? 0.12 : 0.9;

    bodyMeshes.forEach(mesh => {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach(mat => {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.color.copy(color);
          mat.roughness = roughness;
          mat.metalness = metalness;
          mat.needsUpdate = true;
        }
      });
    });
  }
}
