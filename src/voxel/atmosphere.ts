import * as THREE from 'three';
import type { TimePeriod } from '../data/itinerary';

interface MoodPreset {
  bg: number;
  fog: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  starOpacity: number;
  cloudOpacity: number;
  windowGlow: number;
}

const PRESETS: Record<TimePeriod, MoodPreset> = {
  // Busan Northern Hemisphere (35°N): +X = East, -X = West, +Z = South, -Z = North
  morning: {
    bg: 0x8ad2ff,
    fog: 0x9cdbff,
    hemiSky: 0xdff4ff,
    hemiGround: 0x6ca156,
    hemiIntensity: 1.0,
    sunColor: 0xfff5d6,
    sunIntensity: 1.45,
    sunPos: [26, 14, 4], // Sunrise in the East over Haeundae / East Sea
    starOpacity: 0,
    cloudOpacity: 0.92,
    windowGlow: 0.05
  },
  noon: {
    bg: 0x68c3ff,
    fog: 0x82d0ff,
    hemiSky: 0xffffff,
    hemiGround: 0x6e8b5e,
    hemiIntensity: 1.05,
    sunColor: 0xffffff,
    sunIntensity: 1.6,
    sunPos: [0, 34, 14], // High noon due South
    starOpacity: 0,
    cloudOpacity: 0.95,
    windowGlow: 0.02
  },
  afternoon: {
    bg: 0x7bc2f5,
    fog: 0x96cef6,
    hemiSky: 0xfff1dc,
    hemiGround: 0x6b8459,
    hemiIntensity: 0.95,
    sunColor: 0xffe4b5,
    sunIntensity: 1.5,
    sunPos: [-18, 22, 12], // Afternoon in the Southwest
    starOpacity: 0,
    cloudOpacity: 0.9,
    windowGlow: 0.12
  },
  sunset: {
    bg: 0xf08c5b,
    fog: 0xdc7d6c,
    hemiSky: 0xffb38a,
    hemiGround: 0x4b3b55,
    hemiIntensity: 0.85,
    sunColor: 0xff9b54,
    sunIntensity: 1.45,
    sunPos: [-28, 9, 4], // Sunset in the West behind Gimhae / Nakdong River
    starOpacity: 0.35,
    cloudOpacity: 0.72,
    windowGlow: 0.55
  },
  evening: {
    bg: 0x263259,
    fog: 0x2c3963,
    hemiSky: 0x6982c2,
    hemiGround: 0x23263d,
    hemiIntensity: 0.72,
    sunColor: 0xffb599,
    sunIntensity: 0.7,
    sunPos: [24, 14, 6], // Moonrise in the East
    starOpacity: 0.78,
    cloudOpacity: 0.35,
    windowGlow: 0.85
  },
  night: {
    bg: 0x111936,
    fog: 0x162144,
    hemiSky: 0x4a64a8,
    hemiGround: 0x151829,
    hemiIntensity: 0.62,
    sunColor: 0xaad4ff,
    sunIntensity: 0.72,
    sunPos: [8, 26, 12], // Night moon arcing across South-Southeast sky
    starOpacity: 1,
    cloudOpacity: 0.22,
    windowGlow: 1.0
  }
};

type Vec3 = [number, number, number];

function buildDronePatterns(): Vec3[][] {
  const heart: Vec3[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3) * 0.24;
    const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.22;
    heart.push([x, y, 0]);
  }
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * Math.PI * 2;
    heart.push([16 * Math.pow(Math.sin(t), 3) * 0.14, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.13, 0]);
  }

  const star: Vec3[] = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const r = i % 2 === 0 ? 4.2 : 1.9;
    star.push([Math.cos(t) * r, Math.sin(t) * r, Math.sin(t * 2) * 0.4]);
  }

  const wave: Vec3[] = [];
  for (let i = 0; i < 64; i++) {
    const row = Math.floor(i / 16);
    const col = i % 16;
    const x = (col - 7.5) * 0.72;
    const y = (row - 1.5) * 1.15 + Math.sin(col * 0.65 + row * 0.8) * 1.25;
    wave.push([x, y, Math.cos(col * 0.5) * 0.8]);
  }

  // Cute pixel dog face outline
  const dog: Vec3[] = [];
  const raw: [number, number][] = [
    [-3, 3], [-2, 3], [-3, 2], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2], [3, 2], [2, 3], [3, 3],
    [-3, 1], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1],
    [-3, 0], [-1, 0], [0, 0], [1, 0], [3, 0],
    [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1],
    [-2, -2], [2, -2], [-1, -2], [1, -2], [0, -2]
  ];
  for (let i = 0; i < 64; i++) {
    const p = raw[i % raw.length];
    const layer = i >= raw.length ? 0.5 : 0;
    dog.push([p[0] * 1.05, p[1] * 1.05, layer]);
  }

  return [heart, dog, star, wave];
}

export class AtmosphereController {
  private scene: THREE.Scene;
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private clouds: THREE.Group;
  private cloudMat: THREE.MeshLambertMaterial;
  private stars: THREE.Group;
  private starMat: THREE.MeshBasicMaterial;
  private dronesGroup: THREE.Group;
  private droneMeshes: THREE.Mesh[] = [];
  private dronePatterns: Vec3[][];
  private droneTargetActive = false;
  private droneTime = 0;

  private currentBg = new THREE.Color(PRESETS.afternoon.bg);
  private targetBg = new THREE.Color(PRESETS.afternoon.bg);
  private currentFog = new THREE.Color(PRESETS.afternoon.fog);
  private targetFog = new THREE.Color(PRESETS.afternoon.fog);
  private currentSunColor = new THREE.Color(PRESETS.afternoon.sunColor);
  private targetSunColor = new THREE.Color(PRESETS.afternoon.sunColor);
  private currentSunPos = new THREE.Vector3(...PRESETS.afternoon.sunPos);
  private targetSunPos = new THREE.Vector3(...PRESETS.afternoon.sunPos);
  private targetMood: MoodPreset = PRESETS.afternoon;
  private moonMesh: THREE.Mesh;
  private sunMesh: THREE.Mesh;
  private elapsed = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.scene.background = this.currentBg;
    this.scene.fog = new THREE.FogExp2(this.currentFog.getHex(), 0.0013);

    this.hemi = new THREE.HemisphereLight(
      PRESETS.afternoon.hemiSky,
      PRESETS.afternoon.hemiGround,
      PRESETS.afternoon.hemiIntensity
    );
    scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(PRESETS.afternoon.sunColor, PRESETS.afternoon.sunIntensity);
    this.sun.position.set(...PRESETS.afternoon.sunPos);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 15;
    this.sun.shadow.camera.far = 560;
    const d = 185;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.sun.shadow.bias = -0.0005;
    scene.add(this.sun);

    // Blocky Minecraft sun & moon
    this.sunMesh = new THREE.Mesh(
      new THREE.BoxGeometry(16, 16, 2.8),
      new THREE.MeshBasicMaterial({ color: 0xffe97d })
    );
    scene.add(this.sunMesh);

    this.moonMesh = new THREE.Mesh(
      new THREE.BoxGeometry(12, 12, 2.8),
      new THREE.MeshBasicMaterial({ color: 0xe6f2ff })
    );
    this.moonMesh.position.set(-115, 96, -138);
    scene.add(this.moonMesh);

    // Voxel clouds
    this.clouds = new THREE.Group();
    this.cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const cloudGeo = new THREE.BoxGeometry(1, 0.7, 1);
    const cloudSpecs = [
      [-84, 74, -54, 26, 14],
      [64, 80, -76, 30, 16],
      [-32, 86, 58, 20, 11],
      [80, 70, 48, 26, 13],
      [0, 90, -12, 22, 14]
    ];
    for (const [x, y, z, w, l] of cloudSpecs) {
      const g = new THREE.Group();
      const main = new THREE.Mesh(cloudGeo, this.cloudMat);
      main.scale.set(w, 5.0, l);
      g.add(main);
      const puff = new THREE.Mesh(cloudGeo, this.cloudMat);
      puff.scale.set(w * 0.55, 4.4, l * 0.7);
      puff.position.set(2.0, 3.2, 0);
      g.add(puff);
      g.position.set(x, y, z);
      this.clouds.add(g);
    }
    scene.add(this.clouds);

    // Pixel starfield
    this.stars = new THREE.Group();
    this.starMat = new THREE.MeshBasicMaterial({
      color: 0xfff8d6,
      transparent: true,
      opacity: 0
    });
    const starGeo = new THREE.BoxGeometry(1.7, 1.7, 1.7);
    for (let i = 0; i < 120; i++) {
      const m = new THREE.Mesh(starGeo, this.starMat);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 190 + Math.random() * 75;
      m.position.set(
        Math.cos(theta) * Math.sin(phi) * r,
        Math.cos(phi) * r * 0.65 + 45,
        Math.sin(theta) * Math.sin(phi) * r
      );
      this.stars.add(m);
    }
    scene.add(this.stars);

    // Gwangalli M Drone Light Show positioned directly over Suyeong Bay / Gwangan Bridge (scaled with MAP_SCALE = 8.0)
    this.dronePatterns = buildDronePatterns();
    this.dronesGroup = new THREE.Group();
    this.dronesGroup.position.set(52, 61, 18.4);
    this.dronesGroup.scale.setScalar(6.4);
    this.dronesGroup.visible = false;
    const droneGeo = new THREE.BoxGeometry(0.36, 0.36, 0.36);
    const palette = [0x59e6ff, 0xff70c6, 0xffe066, 0x80ffdb, 0xffffff];
    for (let i = 0; i < 64; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length]
      });
      const mesh = new THREE.Mesh(droneGeo, mat);
      mesh.position.set((Math.random() - 0.5) * 10, -4, (Math.random() - 0.5) * 4);
      this.dronesGroup.add(mesh);
      this.droneMeshes.push(mesh);
    }
    scene.add(this.dronesGroup);
  }

  setPeriod(period: TimePeriod) {
    this.targetMood = PRESETS[period];
    this.targetBg.setHex(this.targetMood.bg);
    this.targetFog.setHex(this.targetMood.fog);
    this.targetSunColor.setHex(this.targetMood.sunColor);
    this.targetSunPos.set(...this.targetMood.sunPos);
  }

  setDroneShow(active: boolean) {
    this.droneTargetActive = active;
    if (active) {
      this.dronesGroup.visible = true;
    }
  }

  update(dt: number) {
    this.elapsed += dt;
    const k = Math.min(1, dt * 3.2);

    this.currentBg.lerp(this.targetBg, k);
    this.currentFog.lerp(this.targetFog, k);
    this.currentSunColor.lerp(this.targetSunColor, k);
    this.currentSunPos.lerp(this.targetSunPos, k);

    this.scene.background = this.currentBg;
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.currentFog);
    }

    this.hemi.color.lerp(new THREE.Color(this.targetMood.hemiSky), k);
    this.hemi.groundColor.lerp(new THREE.Color(this.targetMood.hemiGround), k);
    this.hemi.intensity = THREE.MathUtils.lerp(this.hemi.intensity, this.targetMood.hemiIntensity, k);

    this.sun.color.copy(this.currentSunColor);
    this.sun.intensity = THREE.MathUtils.lerp(this.sun.intensity, this.targetMood.sunIntensity, k);
    this.sun.position.copy(this.currentSunPos);

    this.sunMesh.position.copy(this.currentSunPos).normalize().multiplyScalar(200);
    this.sunMesh.lookAt(0, 0, 0);
    this.sunMesh.visible = this.starMat.opacity < 0.72;

    this.moonMesh.position.copy(this.currentSunPos).normalize().multiplyScalar(200);
    this.moonMesh.lookAt(0, 0, 0);
    this.moonMesh.visible = this.starMat.opacity > 0.28;

    this.starMat.opacity = THREE.MathUtils.lerp(
      this.starMat.opacity,
      this.targetMood.starOpacity * (0.85 + Math.sin(this.elapsed * 2.5) * 0.15),
      k
    );
    this.cloudMat.opacity = THREE.MathUtils.lerp(this.cloudMat.opacity, this.targetMood.cloudOpacity, k);

    // Drift voxel clouds slowly
    for (const child of this.clouds.children) {
      child.position.x += dt * 2.2;
      if (child.position.x > 125) child.position.x = -125;
    }

    // Animate Gwangalli drone show
    if (this.droneTargetActive) {
      this.droneTime += dt;
      const patternIndex = Math.floor(this.droneTime / 4.5) % this.dronePatterns.length;
      const pattern = this.dronePatterns[patternIndex];
      const palette = [0x59e6ff, 0xff70c6, 0xffe066, 0x80ffdb, 0xffffff];
      this.dronesGroup.rotation.y = Math.sin(this.droneTime * 0.5) * 0.28;

      for (let i = 0; i < this.droneMeshes.length; i++) {
        const m = this.droneMeshes[i];
        const p = pattern[i];
        const bob = Math.sin(this.droneTime * 3 + i * 0.4) * 0.12;
        m.position.x = THREE.MathUtils.lerp(m.position.x, p[0], Math.min(1, dt * 3.8));
        m.position.y = THREE.MathUtils.lerp(m.position.y, p[1] + bob, Math.min(1, dt * 3.8));
        m.position.z = THREE.MathUtils.lerp(m.position.z, p[2], Math.min(1, dt * 3.8));
        const mat = m.material as THREE.MeshBasicMaterial;
        const nextHex = palette[(i + patternIndex) % palette.length];
        mat.color.lerp(new THREE.Color(nextHex), Math.min(1, dt * 2.5));
      }
    } else if (this.dronesGroup.visible) {
      let anyHigh = false;
      for (const m of this.droneMeshes) {
        m.position.y = THREE.MathUtils.lerp(m.position.y, -7, dt * 4);
        if (m.position.y > -6.5) anyHigh = true;
      }
      if (!anyHigh) this.dronesGroup.visible = false;
    }
  }
}
