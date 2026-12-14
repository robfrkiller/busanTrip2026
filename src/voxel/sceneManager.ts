import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DayItinerary } from '../data/itinerary';
import { AtmosphereController } from './atmosphere';
import { DogDuo, type DogId } from './dogs';
import { buildIsland, type IslandHandle } from './islandBuilder';

export interface SceneCallbacks {
  onDogClick: (dogId: DogId) => void;
  onStopBeaconClick: (stopIndex: number) => void;
  onFrame: () => void;
}

export class SceneManager {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private atmosphere: AtmosphereController;
  private dogs: DogDuo;
  private island: IslandHandle | null = null;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private callbacks: SceneCallbacks;

  private activeStopIndex = 0;
  private camGoalPos = new THREE.Vector3(18, 14, 20);
  private camGoalTarget = new THREE.Vector3(0, 1, 0);
  private camTransitioning = false;
  private elapsed = 0;
  private lastTime = performance.now();
  private rafId = 0;

  constructor(container: HTMLElement, callbacks: SceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      140
    );
    this.camera.position.set(18, 14, 22);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 44;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.target.set(0, 1, 0);
    this.controls.addEventListener('start', () => {
      this.camTransitioning = false;
    });

    this.atmosphere = new AtmosphereController(this.scene);
    this.dogs = new DogDuo();
    this.scene.add(this.dogs.group);

    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('resize', this.handleResize);

    this.animate();
  }

  setDay(day: DayItinerary, initialStopIndex = 0) {
    if (this.island) {
      this.scene.remove(this.island.group);
      this.island.dispose();
    }
    this.island = buildIsland(day);
    this.scene.add(this.island.group);
    this.activeStopIndex = initialStopIndex;
    this.island.setActiveStop(initialStopIndex);

    const stop = day.stops[initialStopIndex];
    this.dogs.setTarget(stop.position, true);
    this.atmosphere.setPeriod(stop.period);
    this.atmosphere.setDroneShow(Boolean(stop.droneShow));

    this.camGoalTarget.set(stop.position[0] * 0.55, 1.2, stop.position[2] * 0.55);
    this.camGoalPos.set(...day.defaultCamera);
    this.camTransitioning = true;
  }

  focusStop(day: DayItinerary, stopIndex: number) {
    this.activeStopIndex = stopIndex;
    this.island?.setActiveStop(stopIndex);
    const stop = day.stops[stopIndex];
    this.dogs.setTarget(stop.position, false);
    this.atmosphere.setPeriod(stop.period);
    this.atmosphere.setDroneShow(Boolean(stop.droneShow));

    this.camGoalTarget.set(stop.position[0], stop.position[1] + 0.6, stop.position[2]);
    this.camGoalPos.set(
      stop.position[0] + stop.cameraOffset[0],
      stop.position[1] + stop.cameraOffset[1],
      stop.position[2] + stop.cameraOffset[2]
    );
    this.camTransitioning = true;
  }

  celebrateDogs(dogId?: DogId) {
    this.dogs.triggerHappy(dogId);
  }

  getDogScreenPosition(dogId: DogId): { x: number; y: number; visible: boolean } {
    const world = this.dogs.getHeadWorldPosition(dogId);
    const projected = world.project(this.camera);
    const visible = projected.z >= -1 && projected.z <= 1;
    const x = (projected.x * 0.5 + 0.5) * this.container.clientWidth;
    const y = (-projected.y * 0.5 + 0.5) * this.container.clientHeight;
    return { x, y, visible };
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (moved > 6) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const targets: THREE.Object3D[] = [...this.dogs.getClickables()];
    if (this.island) targets.push(...this.island.beaconMeshes);

    const hits = this.raycaster.intersectObjects(targets, true);
    if (hits.length === 0) return;

    const data = hits[0].object.userData;
    if (data.kind === 'dog') {
      this.dogs.triggerHappy(data.dogId as DogId);
      this.callbacks.onDogClick(data.dogId as DogId);
    } else if (data.kind === 'stop' && typeof data.stopIndex === 'number') {
      this.callbacks.onStopBeaconClick(data.stopIndex);
    }
  };

  private handleResize = () => {
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private animate = () => {
    this.rafId = requestAnimationFrame(this.animate);
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    if (this.camTransitioning) {
      const k = Math.min(1, dt * 4.2);
      this.camera.position.lerp(this.camGoalPos, k);
      this.controls.target.lerp(this.camGoalTarget, k);
      if (this.camera.position.distanceTo(this.camGoalPos) < 0.08) {
        this.camTransitioning = false;
      }
    }

    this.atmosphere.update(dt);
    this.dogs.update(dt);
    if (this.island) {
      this.island.update(dt, this.elapsed, this.activeStopIndex);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.callbacks.onFrame();
    }
  };

  dispose() {
    cancelAnimationFrame(this.rafId);
    if (this.island) {
      this.scene.remove(this.island.group);
      this.island.dispose();
      this.island = null;
    }
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
