import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DayItinerary } from '../data/itinerary';
import { AtmosphereController } from './atmosphere';
import { DogDuo, type DogId } from './dogs';
import { buildBusanMap, MAP_SCALE, type IslandHandle } from './islandBuilder';

export interface SceneCallbacks {
  onDogClick: (dogId: DogId) => void;
  onStopBeaconClick: (stopIndex: number) => void;
  onElevatorStart?: (goingUp: boolean) => void;
  onElevatorArrive?: () => void;
  onRideBoard?: (ride: 'cableCar' | 'ferris' | 'capsule' | 'luge') => void;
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
  private activeStopId = '';
  private topDownMode = false;
  private followDogs = false;
  private onFollowChange?: (following: boolean) => void;
  private camGoalPos = new THREE.Vector3(18, 14, 20);
  private camGoalTarget = new THREE.Vector3(0, 1, 0);
  private camTransitioning = false;
  private keys = new Set<string>();
  private panForward = new THREE.Vector3();
  private panRight = new THREE.Vector3();
  private panMove = new THREE.Vector3();
  private followMid = new THREE.Vector3();
  private followOffset = new THREE.Vector3();
  private followDelta = new THREE.Vector3();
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
      0.8,
      980
    );
    this.camera.position.set(88, 66, 104);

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
    this.controls.minDistance = 18;
    this.controls.maxDistance = 420;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.target.set(0, 1, 0);
    this.controls.addEventListener('start', () => {
      this.camTransitioning = false;
      this.setFollowDogs(false);
    });

    this.atmosphere = new AtmosphereController(this.scene);
    this.dogs = new DogDuo();
    this.dogs.onElevatorStart = (goingUp) => this.callbacks.onElevatorStart?.(goingUp);
    this.dogs.onElevatorArrive = () => this.callbacks.onElevatorArrive?.();
    this.dogs.onRideBoard = (ride) => this.callbacks.onRideBoard?.(ride);
    this.scene.add(this.dogs.group);

    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('resize', this.handleResize);

    this.animate();
  }

  private toWorld(pos: [number, number, number]): [number, number, number] {
    return [pos[0] * MAP_SCALE, (pos[1] - 0.5) * MAP_SCALE, pos[2] * MAP_SCALE];
  }

  private isAirportFlight(fromId: string, toId: string): boolean {
    const aKhh = fromId.includes('khh');
    const aPus = fromId.includes('pus');
    const bKhh = toId.includes('khh');
    const bPus = toId.includes('pus');
    return (aKhh && bPus) || (aPus && bKhh);
  }

  private applyTopDownCamera() {
    this.camGoalTarget.set(1.5 * MAP_SCALE, 4.0, 0.8 * MAP_SCALE);
    this.camGoalPos.set(1.5 * MAP_SCALE, 315, 0.8 * MAP_SCALE + 11.0);
    this.camTransitioning = true;
  }

  setTopDownMode(enabled: boolean, day: DayItinerary, stopIndex: number) {
    this.topDownMode = enabled;
    this.island?.setTopDownMode(enabled);
    const stop = day.stops[stopIndex];
    const worldPos = this.toWorld(stop.position);
    if (enabled) {
      this.dogs.setTarget(worldPos, true, false);
      this.applyTopDownCamera();
    } else {
      if (stop.id === 'd4-songdo' && this.island) {
        const islandRef = this.island;
        this.dogs.startCableCarRide(worldPos, () => islandRef.getSongdoGondolaWorldPos(), true, 'cableCar');
      } else if (stop.id === 'd3-lotte' && this.island) {
        const islandRef = this.island;
        this.dogs.startCableCarRide(worldPos, () => islandRef.getLotteFerrisPodWorldPos(), true, 'ferris');
      } else if (stop.id === 'd3-capsule' && this.island) {
        const islandRef = this.island;
        this.dogs.startCableCarRide(worldPos, () => islandRef.getSkyCapsulePodWorldPos(), true, 'capsule');
      } else if (stop.id === 'd3-luge' && this.island) {
        const islandRef = this.island;
        this.dogs.startCableCarRide(worldPos, () => islandRef.getLugeCartWorldPos(), true, 'luge');
      }
      this.camGoalTarget.set(worldPos[0], worldPos[1] + 3.2, worldPos[2] - 2.0);
      this.camGoalPos.set(
        worldPos[0] + stop.cameraOffset[0] * 2.5,
        worldPos[1] + stop.cameraOffset[1] * 2.8,
        worldPos[2] + Math.max(30, stop.cameraOffset[2] * 3.1)
      );
      this.camTransitioning = true;
    }
  }

  setDay(day: DayItinerary, initialStopIndex = 0) {
    if (!this.island) {
      this.island = buildBusanMap();
      this.scene.add(this.island.group);
    }
    this.island.setTopDownMode(this.topDownMode);
    this.activeStopIndex = initialStopIndex;
    this.island.setDayRoute(day, initialStopIndex);

    const stop = day.stops[initialStopIndex];
    this.activeStopId = stop.id;
    const worldPos = this.toWorld(stop.position);
    let focusPos: [number, number, number] = worldPos;
    if (!this.topDownMode && stop.id === 'd3-capsule' && this.island) {
      const islandRef = this.island;
      this.dogs.startCableCarRide(worldPos, () => islandRef.getSkyCapsulePodWorldPos(), true, 'capsule');
      const p = islandRef.getSkyCapsulePodWorldPos();
      focusPos = [p.x, p.y, p.z];
    } else if (!this.topDownMode && stop.id === 'd3-lotte' && this.island) {
      const islandRef = this.island;
      this.dogs.startCableCarRide(worldPos, () => islandRef.getLotteFerrisPodWorldPos(), true, 'ferris');
      const p = islandRef.getLotteFerrisPodWorldPos();
      focusPos = [p.x, p.y, p.z];
    } else if (!this.topDownMode && stop.id === 'd3-luge' && this.island) {
      const islandRef = this.island;
      this.dogs.startCableCarRide(worldPos, () => islandRef.getLugeCartWorldPos(), true, 'luge');
      const p = islandRef.getLugeCartWorldPos();
      focusPos = [p.x, p.y, p.z];
    } else if (!this.topDownMode && stop.id === 'd4-songdo' && this.island) {
      const islandRef = this.island;
      this.dogs.startCableCarRide(worldPos, () => islandRef.getSongdoGondolaWorldPos(), true, 'cableCar');
      const p = islandRef.getSongdoGondolaWorldPos();
      focusPos = [p.x, p.y, p.z];
    } else {
      this.dogs.setTarget(worldPos, true, false);
    }
    this.atmosphere.setPeriod(stop.period);
    this.atmosphere.setDroneShow(Boolean(stop.droneShow));

    if (this.topDownMode) {
      this.applyTopDownCamera();
    } else {
      this.camGoalTarget.set(focusPos[0], focusPos[1] + 3.0, focusPos[2]);
      this.camGoalPos.set(
        focusPos[0] + stop.cameraOffset[0] * 3.1,
        focusPos[1] + stop.cameraOffset[1] * 3.1,
        focusPos[2] + stop.cameraOffset[2] * 3.2
      );
      this.camTransitioning = true;
    }
  }

  private isSkyTowerStop(id: string): boolean {
    return id === 'd3-xthesky' || id === 'd3-starbucks';
  }

  private getSkyTowerShaft(): { bottom: [number, number, number]; top: [number, number, number] } {
    // Matches X the SKY (LCT) tower in islandBuilder.ts: local (9.4, _, -1.6), top = 9.175
    const x = 9.4 * MAP_SCALE;
    const zBottom = -0.35 * MAP_SCALE; // South facade glass elevator shaft
    const zTop = -1.6 * MAP_SCALE;     // Center of golden 100F rooftop deck
    return {
      bottom: [x, 0.5 * MAP_SCALE, zBottom],
      top: [x, 9.175 * MAP_SCALE, zTop]
    };
  }

  focusStop(day: DayItinerary, stopIndex: number) {
    const prevId = this.activeStopId;
    this.activeStopIndex = stopIndex;
    this.island?.setActiveStop(stopIndex);
    const stop = day.stops[stopIndex];
    this.activeStopId = stop.id;
    const worldPos = this.toWorld(stop.position);
    const viaPlane = this.isAirportFlight(prevId, stop.id);

    const prevOnSky = this.isSkyTowerStop(prevId);
    const nextOnSky = this.isSkyTowerStop(stop.id);

    if (!this.topDownMode && stop.id === 'd4-songdo' && this.island) {
      // Walk to the Songdo boarding pier first, then hop on the moving cable car happily!
      const islandRef = this.island;
      this.dogs.startCableCarRide(worldPos, () => islandRef.getSongdoGondolaWorldPos(), false, 'cableCar');
    } else if (!this.topDownMode && stop.id === 'd3-lotte' && this.island) {
      // Walk to the Lotte World plaza first, then hop on the rotating Ferris wheel!
      const islandRef = this.island;
      this.dogs.startCableCarRide(worldPos, () => islandRef.getLotteFerrisPodWorldPos(), false, 'ferris');
    } else if (!this.topDownMode && stop.id === 'd3-capsule' && this.island) {
      // Walk to Mipo station first, then hop on the moving coastal Sky Capsule!
      const islandRef = this.island;
      this.dogs.startCableCarRide(worldPos, () => islandRef.getSkyCapsulePodWorldPos(), false, 'capsule');
    } else if (!this.topDownMode && stop.id === 'd3-luge' && this.island) {
      // Walk to the Skyline Luge hill first, then zoom down the luge slide happily!
      const islandRef = this.island;
      this.dogs.startCableCarRide(worldPos, () => islandRef.getLugeCartWorldPos(), false, 'luge');
    } else if (!this.topDownMode && !prevOnSky && nextOnSky) {
      const { bottom, top } = this.getSkyTowerShaft();
      this.dogs.startElevatorTo(bottom, top, true);
    } else if (!this.topDownMode && prevOnSky && !nextOnSky) {
      const { bottom, top } = this.getSkyTowerShaft();
      this.dogs.startElevatorTo(bottom, top, false, worldPos);
    } else if (!this.topDownMode && prevOnSky && nextOnSky) {
      // Stay up on the golden rooftop when switching between X the SKY (100F) & Starbucks (99F)!
      const { top } = this.getSkyTowerShaft();
      this.dogs.setTarget(top, false, false);
    } else {
      this.dogs.setTarget(worldPos, false, viaPlane);
    }

    this.atmosphere.setPeriod(stop.period);
    this.atmosphere.setDroneShow(Boolean(stop.droneShow));
  }

  setFollowChangeCallback(cb: (following: boolean) => void) {
    this.onFollowChange = cb;
  }

  private setFollowDogs(following: boolean) {
    if (this.followDogs === following) return;
    this.followDogs = following;
    this.onFollowChange?.(following);
  }

  private getDogsMidpoint(out: THREE.Vector3) {
    const c = this.dogs.getHeadWorldPosition('corgi');
    const f = this.dogs.getHeadWorldPosition('frenchie');
    out.set((c.x + f.x) / 2, (c.y + f.y) / 2 - 1.2, (c.z + f.z) / 2);
  }

  setKeyState(code: string, pressed: boolean) {
    if (pressed) this.keys.add(code);
    else this.keys.delete(code);
  }

  private applyKeyboardPan(dt: number) {
    const moveZ = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
    const moveX = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    if (moveX === 0 && moveZ === 0) return;

    this.camTransitioning = false;
    this.setFollowDogs(false);
    this.camera.getWorldDirection(this.panForward);
    this.panForward.y = 0;
    if (this.panForward.lengthSq() < 1e-4) {
      this.panForward.set(0, 0, -1);
    } else {
      this.panForward.normalize();
    }
    this.panRight.crossVectors(this.panForward, THREE.Object3D.DEFAULT_UP).normalize();

    const dist = this.camera.position.distanceTo(this.controls.target);
    const speed = Math.max(30, Math.min(195, dist * 0.95));

    this.panMove
      .set(0, 0, 0)
      .addScaledVector(this.panForward, moveZ)
      .addScaledVector(this.panRight, moveX);
    if (this.panMove.lengthSq() > 1) this.panMove.normalize();
    this.panMove.multiplyScalar(speed * dt);

    this.camera.position.add(this.panMove);
    this.controls.target.add(this.panMove);
  }

  focusDogs() {
    this.getDogsMidpoint(this.followMid);
    // Preserve exact current zoom distance and viewing angle!
    this.followOffset.subVectors(this.camera.position, this.controls.target);
    this.camGoalTarget.copy(this.followMid);
    this.camGoalPos.copy(this.followMid).add(this.followOffset);
    this.camTransitioning = false;
    this.setFollowDogs(true);
    this.dogs.triggerHappy();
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

    this.applyKeyboardPan(dt);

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
    if (this.followDogs) {
      this.getDogsMidpoint(this.followMid);
      const k = Math.min(1, dt * 6.5);
      // Translate both target and camera by the exact same delta to lock zoom & angle
      this.followDelta.subVectors(this.followMid, this.controls.target).multiplyScalar(k);
      this.controls.target.add(this.followDelta);
      this.camera.position.add(this.followDelta);
    }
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
