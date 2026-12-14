import * as THREE from 'three';
import type { DayItinerary } from '../data/itinerary';
import { getGrassBlockMaterials, getPixelMaterial } from './textures';

export interface IslandHandle {
  group: THREE.Group;
  beaconMeshes: THREE.Mesh[];
  update: (dt: number, elapsed: number, activeStopIndex: number) => void;
  setActiveStop: (stopIndex: number) => void;
  dispose: () => void;
}

class VoxelHelper {
  public group: THREE.Group;
  private geoCache = new Map<string, THREE.BoxGeometry>();

  constructor(group: THREE.Group) {
    this.group = group;
  }

  private getGeo(w: number, h: number, d: number) {
    const key = `${w}_${h}_${d}`;
    let geo = this.geoCache.get(key);
    if (!geo) {
      geo = new THREE.BoxGeometry(w, h, d);
      this.geoCache.set(key, geo);
    }
    return geo;
  }

  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material | THREE.Material[],
    castShadow = true,
    receiveShadow = true
  ) {
    const mesh = new THREE.Mesh(this.getGeo(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    this.group.add(mesh);
    return mesh;
  }

  block(x: number, y: number, z: number, type: string, color?: number, emissive?: number, emissiveIntensity = 0.6) {
    const mat =
      type === 'grass'
        ? getGrassBlockMaterials()
        : getPixelMaterial(type, { color, emissive, emissiveIntensity });
    return this.box(x, y, z, 1, 1, 1, mat);
  }

  tree(x: number, y: number, z: number, height = 2) {
    const wood = getPixelMaterial('wood');
    const leaves = getPixelMaterial('leaves');
    this.box(x, y + height / 2, z, 0.7, height, 0.7, wood);
    this.box(x, y + height + 0.5, z, 2.2, 1.1, 2.2, leaves);
    this.box(x, y + height + 1.35, z, 1.3, 0.9, 1.3, leaves);
  }

  lamp(x: number, y: number, z: number) {
    const pole = getPixelMaterial('solidPixel', { color: 0x3b414c });
    const glow = getPixelMaterial('solidPixel', { color: 0xffe88c, emissive: 0xffd152, emissiveIntensity: 0.95 });
    this.box(x, y + 1, z, 0.22, 2, 0.22, pole);
    this.box(x, y + 2.15, z, 0.52, 0.45, 0.52, glow, false, false);
  }
}

export function buildIsland(day: DayItinerary): IslandHandle {
  const group = new THREE.Group();
  const v = new VoxelHelper(group);
  const animatedObjects: ((dt: number, elapsed: number) => void)[] = [];

  // Shared floating Minecraft base island (28 x 16)
  const islandW = 28;
  const islandD = 16;
  const stoneMat = getPixelMaterial('stone');
  const dirtMat = getPixelMaterial('dirt');
  const grassTopMats = getGrassBlockMaterials();
  const sandMat = getPixelMaterial('sand');
  const waterMat = getPixelMaterial('water', { transparent: true, opacity: 0.84 });
  const roadMat = getPixelMaterial('road');
  const windowMat = getPixelMaterial('window', { emissive: 0xffcb66, emissiveIntensity: 0.65 });

  // Under-island tapered floating rock core
  v.box(0, -1.5, 0, islandW - 2, 2, islandD - 2, stoneMat, false, true);
  v.box(0, -3.1, 0, islandW - 8, 1.4, islandD - 6, stoneMat, false, false);
  v.box(0, -4.2, 0, islandW - 14, 1, islandD - 10, dirtMat, false, false);

  // Top grass slab
  v.box(0, 0, 0, islandW, 1, islandD, grassTopMats, false, true);

  // Helper to build a cute mini voxel house/building
  const building = (
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    wallColor: number,
    roofColor: number,
    withWindows = true
  ) => {
    const wall = getPixelMaterial('solidPixel', { color: wallColor });
    const roof = getPixelMaterial('solidPixel', { color: roofColor });
    v.box(x, 0.5 + h / 2, z, w, h, d, wall);
    v.box(x, 0.5 + h + 0.35, z, w + 0.4, 0.7, d + 0.4, roof);
    if (withWindows && w >= 2 && h >= 2) {
      v.box(x, 0.5 + h * 0.55, z + d / 2 + 0.04, w * 0.65, Math.min(h * 0.45, 1.4), 0.1, windowMat, false, false);
    }
  };

  if (day.islandType === 'day1') {
    // Airport tarmac & runway strip
    const runway = getPixelMaterial('runway');
    v.box(-6, 0.54, 4, 12, 0.12, 3.6, runway, false, true);
    // KHH airport mini terminal
    building(-9, 1.2, 4.2, 2.2, 2.2, 0xf2f4f8, 0x3f88c5);
    // Control tower
    building(-12, -2.5, 1.4, 4.8, 1.4, 0xdfe7ee, 0xe85d75, true);
    // Voxel airplane that gently bobs on runway
    const plane = new THREE.Group();
    const pWhite = getPixelMaterial('solidPixel', { color: 0xffffff });
    const pBlue = getPixelMaterial('solidPixel', { color: 0x3f88c5 });
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.9), pWhite);
    plane.add(pBody);
    const pWing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 3.8), pBlue);
    pWing.position.set(0.2, -0.05, 0);
    plane.add(pWing);
    const pTail = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.1, 0.25), pBlue);
    pTail.position.set(-1.35, 0.65, 0);
    plane.add(pTail);
    plane.position.set(-6.5, 1.35, 4);
    group.add(plane);
    animatedObjects.push((_dt, t) => {
      plane.position.y = 1.35 + Math.sin(t * 2.2) * 0.12;
      plane.position.x = -6.5 + Math.sin(t * 0.6) * 2.2;
    });

    // Gimhae terminal
    building(-2, -3.5, 4.6, 2.4, 2.8, 0xeef3f7, 0x457b9d);
    // City road
    v.box(5.5, 0.54, 0.5, 11, 0.12, 3, roadMat, false, true);
    // Hotel skyscraper
    building(4.2, -4.5, 3.2, 6.0, 2.8, 0x6c7b95, 0x9b72cf);
    // 83 BBQ glowing restaurant
    building(9.2, 4.2, 3.6, 2.6, 2.6, 0x4a2c2a, 0xef5b5b);
    const sign = getPixelMaterial('solidPixel', { color: 0xffd166, emissive: 0xff9f1c, emissiveIntensity: 1.0 });
    v.box(9.2, 3.8, 5.5, 2.6, 0.7, 0.2, sign, false, false);

    v.tree(-1, 0.5, 6.2, 2);
    v.tree(12, 0.5, -5.2, 2);
    v.lamp(2, 0.5, 2.2);
    v.lamp(7.2, 0.5, 2.2);
    v.lamp(11.4, 0.5, 2.2);
  } else if (day.islandType === 'day2') {
    // Seomyeon shopping district on the left
    v.box(-6, 0.54, 0.5, 11, 0.12, 3.5, roadMat, false, true);
    building(-9.5, -3.6, 3.8, 4.2, 3.0, 0xe9eef2, 0x5ad1a0);
    building(-4.2, -4.6, 3.4, 2.6, 2.6, 0xfff1d6, 0xf7b267); // Pork soup shop
    const soupSteam = getPixelMaterial('solidPixel', { color: 0xffffff, transparent: true, opacity: 0.75 });
    const steam = v.box(-4.2, 4.1, -4.6, 0.6, 0.6, 0.6, soupSteam, false, false);
    animatedObjects.push((_dt, t) => {
      steam.position.y = 4.1 + ((t * 1.1) % 2.0);
    });
    building(-9.5, 5.2, 3.6, 2.8, 2.4, 0xf6d8ae, 0xff70a6);

    // Gwangalli sandy beach & sparkling sea on the right
    v.box(5.5, 0.45, 2.8, 15, 0.3, 6.2, sandMat, false, true);
    v.box(5.5, 0.36, -4.2, 16, 0.32, 7.6, waterMat, false, true);

    // Iconic Gwangan Bridge spanning across the sea!
    const bridgeMat = getPixelMaterial('solidPixel', { color: 0xdce6f2, emissive: 0x3b82f6, emissiveIntensity: 0.45 });
    const bridgeGlow = getPixelMaterial('solidPixel', { color: 0x7ae8ff, emissive: 0x38bdf8, emissiveIntensity: 0.95 });
    v.box(5.8, 2.2, -4.8, 14.5, 0.5, 1.3, bridgeMat);
    // Two suspension towers
    for (const tx of [2.0, 9.6]) {
      v.box(tx, 3.4, -4.2, 0.6, 5.2, 0.6, bridgeMat);
      v.box(tx, 3.4, -5.4, 0.6, 5.2, 0.6, bridgeMat);
      v.box(tx, 5.7, -4.8, 0.6, 0.5, 1.6, bridgeGlow, false, false);
      v.box(tx, 3.6, -4.8, 0.5, 0.4, 1.4, bridgeGlow, false, false);
    }
    // Glowing cable accents
    for (let i = 0; i < 9; i++) {
      const lx = 2.6 + i * 0.8;
      const ly = 5.1 - Math.sin((i / 8) * Math.PI) * 2.1;
      v.box(lx, ly, -4.2, 0.25, 0.25, 0.25, bridgeGlow, false, false);
    }

    // Beach parasols
    v.box(3.2, 1.1, 4.6, 0.18, 1.2, 0.18, getPixelMaterial('wood'));
    v.box(3.2, 1.8, 4.6, 1.7, 0.35, 1.7, getPixelMaterial('solidPixel', { color: 0xff6b6b }));
    v.box(8.8, 1.1, 4.4, 0.18, 1.2, 0.18, getPixelMaterial('wood'));
    v.box(8.8, 1.8, 4.4, 1.7, 0.35, 1.7, getPixelMaterial('solidPixel', { color: 0x4cc9f0 }));

    v.lamp(-1.8, 0.5, 1.2);
    v.lamp(1.8, 0.5, 1.2);
    v.lamp(6.5, 0.5, 1.2);
    v.lamp(11.0, 0.5, 1.2);
    v.tree(-12, 0.5, 1.5, 2);
  } else if (day.islandType === 'day3') {
    // Sea along front edge
    v.box(0, 0.38, 6.2, 28, 0.28, 3.6, waterMat, false, true);
    v.box(0, 0.44, 3.8, 28, 0.22, 2.2, sandMat, false, true);

    // Elevated Sky Capsule track + moving colorful capsule pods
    const railMat = getPixelMaterial('solidPixel', { color: 0x5c6773 });
    v.box(-6.5, 2.2, 4.2, 12.5, 0.35, 1.1, railMat);
    for (const px of [-11.5, -7.5, -3.5, -0.5]) {
      v.box(px, 1.3, 4.2, 0.45, 1.8, 0.45, railMat);
    }
    const podA = v.box(-9, 2.95, 4.2, 1.5, 1.1, 1.1, getPixelMaterial('solidPixel', { color: 0xff595e }));
    const podB = v.box(-5, 2.95, 4.2, 1.5, 1.1, 1.1, getPixelMaterial('solidPixel', { color: 0xffca3a }));
    animatedObjects.push((_dt, t) => {
      podA.position.x = -6.5 + Math.sin(t * 0.55) * 4.8;
      podB.position.x = -6.5 + Math.sin(t * 0.55 + Math.PI) * 4.8;
    });

    // Slam Dunk crossing marker (red & white pole)
    v.box(-6.2, 1.6, 2.2, 0.24, 2.2, 0.24, getPixelMaterial('solidPixel', { color: 0xffca3a }));
    v.box(-6.2, 2.2, 2.2, 1.5, 0.22, 0.22, getPixelMaterial('solidPixel', { color: 0x222222 }));

    // Skyline Luge hill & track
    v.box(-2.2, 1.0, -4.6, 5.2, 1.0, 4.0, grassTopMats);
    v.box(-2.2, 1.8, -5.4, 3.8, 0.8, 2.2, grassTopMats);
    const lugeRoad = getPixelMaterial('solidPixel', { color: 0x4ecdc4 });
    v.box(-2.2, 0.56, -2.1, 3.2, 0.14, 2.6, lugeRoad, false, true);

    // Brick Campus colorful tower
    building(1.2, -3.5, 2.4, 2.2, 2.4, 0xffd166, 0xef476f, false);
    v.box(1.2, 3.1, -3.5, 1.2, 0.8, 1.2, getPixelMaterial('solidPixel', { color: 0x06d6a0 }));

    // Lotte World castle!
    building(4.8, -4.8, 3.6, 3.2, 3.0, 0xfdf0d5, 0xff70a6, true);
    v.box(3.4, 4.8, -4.8, 1.0, 2.2, 1.0, getPixelMaterial('solidPixel', { color: 0x5aa9e6 }));
    v.box(6.2, 4.8, -4.8, 1.0, 2.2, 1.0, getPixelMaterial('solidPixel', { color: 0x5aa9e6 }));
    v.box(4.8, 5.4, -4.8, 1.2, 2.8, 1.2, getPixelMaterial('solidPixel', { color: 0xff70a6 }));

    // Iconic tall Busan X the SKY tower (LCT)
    const towerMat = getPixelMaterial('glass', { emissive: 0x3b82f6, emissiveIntensity: 0.28 });
    v.box(8.8, 5.2, -0.5, 2.5, 9.4, 2.5, towerMat);
    v.box(8.8, 9.9, -0.5, 2.9, 0.7, 2.9, getPixelMaterial('solidPixel', { color: 0xf4a261, emissive: 0xf4a261, emissiveIntensity: 0.6 }));
    // Starbucks green accent band near top & terrace deck for dogs
    v.box(8.8, 8.6, 0.8, 2.2, 0.5, 0.2, getPixelMaterial('solidPixel', { color: 0x00704a, emissive: 0x009966, emissiveIntensity: 0.6 }));
    v.box(9.0, 0.53, 2.0, 2.8, 0.12, 2.2, getPixelMaterial('wood'), false, true);

    // Club D Oasis sparkling pool
    v.box(11.6, 0.56, 3.2, 3.4, 0.2, 2.6, waterMat, false, true);
    building(12.2, 0.8, 2.4, 2.0, 2.2, 0xffffff, 0x48cae4);

    v.tree(-12, 0.5, -2.5, 2);
    v.tree(-9, 0.5, -4.5, 3);
    v.lamp(6.5, 0.5, 2.2);
  } else if (day.islandType === 'day4') {
    // Sea on bottom edge for Songdo Cable Car & Huinnyeoul
    v.box(2, 0.36, 4.6, 22, 0.28, 6.4, waterMat, false, true);

    // Gamcheon Culture Village terraced pastel houses (top-left hill)
    v.box(-8.5, 1.0, -4.2, 8.5, 1.0, 6.2, stoneMat);
    const gamcheonColors = [0xff9f1c, 0x56cfe1, 0xff70a6, 0xffe066, 0x9b72cf, 0x72efdd];
    let ci = 0;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const hx = -11.2 + col * 2.5;
        const hz = -5.6 + row * 2.5;
        const hh = row === 0 ? 2.6 : 1.7;
        building(hx, hz, 2.0, hh, 1.9, gamcheonColors[ci % gamcheonColors.length], 0x3b82f6, true);
        ci++;
      }
    }

    // Songdo Marine Cable Car towers + wooden boarding pier + moving gondola!
    const towerSteel = getPixelMaterial('solidPixel', { color: 0xe2e8f0 });
    v.box(-2.0, 0.52, 4.0, 4.2, 0.16, 2.4, getPixelMaterial('wood'), false, true);
    v.box(-5.8, 2.6, 3.8, 0.65, 4.2, 0.65, towerSteel);
    v.box(1.8, 2.6, 3.8, 0.65, 4.2, 0.65, towerSteel);
    v.box(-2.0, 4.4, 3.8, 8.0, 0.14, 0.14, towerSteel, false, false);
    const gondola = new THREE.Group();
    const gBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.0, 1.0),
      getPixelMaterial('glass', { emissive: 0x00b4d8, emissiveIntensity: 0.4 })
    );
    gBody.position.y = -0.8;
    gondola.add(gBody);
    const gRoof = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.25, 1.1),
      getPixelMaterial('solidPixel', { color: 0x0077b6 })
    );
    gRoof.position.y = -0.25;
    gondola.add(gRoof);
    gondola.position.set(-2.0, 4.4, 3.8);
    group.add(gondola);
    animatedObjects.push((_dt, t) => {
      gondola.position.x = -2.0 + Math.sin(t * 0.7) * 3.1;
    });

    // ARTE MUSEUM sleek dark glowing box
    building(2.8, -3.5, 4.2, 3.2, 3.2, 0x24193a, 0x9d4edd, false);
    const arteGlow = getPixelMaterial('solidPixel', { color: 0xc77dff, emissive: 0x9d4edd, emissiveIntensity: 0.9 });
    v.box(2.8, 2.2, -1.86, 2.6, 1.2, 0.12, arteGlow, false, false);

    // Huinnyeoul white-and-blue cliffside village
    building(7.6, 1.8, 2.2, 2.1, 2.0, 0xffffff, 0x0096c7);
    building(9.8, 2.4, 1.8, 1.7, 1.8, 0xf8f9fa, 0x48cae4);

    // Nampo underground shopping arch
    building(10.2, -3.8, 4.2, 3.4, 2.8, 0x3b3556, 0xf15bb5);
    v.lamp(8.5, 0.5, -1.4);
    v.lamp(11.8, 0.5, -1.4);
    v.tree(-12.5, 0.5, 2.5, 2);
  } else {
    // Day 5: Departure airport & cozy return home
    const runway = getPixelMaterial('runway');
    v.box(2, 0.54, 1.2, 18, 0.12, 3.8, runway, false, true);
    building(-8.8, -2.5, 3.6, 3.8, 2.8, 0xffe8d6, 0xffb703); // Hotel
    building(-1.0, -4.0, 5.2, 2.8, 3.0, 0xeef3f7, 0x5aa9e6); // Gimhae departure hall
    building(8.5, -4.2, 4.0, 2.5, 2.6, 0xf2f9e8, 0x8ac926); // Home KHH gate

    // Departing airplane flying gently up and looping
    const plane = new THREE.Group();
    const pWhite = getPixelMaterial('solidPixel', { color: 0xffffff });
    const pGold = getPixelMaterial('solidPixel', { color: 0xffb703 });
    plane.add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 1.0), pWhite));
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 4.0), pGold);
    plane.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.25), pGold);
    tail.position.set(-1.4, 0.65, 0);
    plane.add(tail);
    plane.position.set(1.5, 2.2, 1.2);
    group.add(plane);
    animatedObjects.push((_dt, t) => {
      const p = (t * 0.25) % 1;
      plane.position.x = -5 + p * 14;
      plane.position.y = 1.6 + Math.sin(p * Math.PI) * 2.4;
      plane.rotation.z = Math.cos(p * Math.PI) * 0.18;
    });

    v.tree(-11.5, 0.5, 4.8, 2);
    v.tree(11.5, 0.5, 4.8, 2);
    v.lamp(-5, 0.5, -1.6);
    v.lamp(4, 0.5, -1.6);
  }

  // Stop path dotted stepping stones
  const stoneStepMat = getPixelMaterial('solidPixel', { color: 0xe2e8f0, emissive: 0xffffff, emissiveIntensity: 0.15 });
  for (let i = 0; i < day.stops.length - 1; i++) {
    const a = day.stops[i].position;
    const b = day.stops[i + 1].position;
    const steps = 6;
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const sx = a[0] + (b[0] - a[0]) * t;
      const sz = a[2] + (b[2] - a[2]) * t;
      v.box(sx, 0.56, sz, 0.42, 0.1, 0.42, stoneStepMat, false, true);
    }
  }

  // Waypoint beacons for each stop
  const beaconMeshes: THREE.Mesh[] = [];
  const beamMeshes: THREE.Mesh[] = [];
  day.stops.forEach((stop, index) => {
    const colorHex = parseInt(stop.badgeColor.replace('#', ''), 16) || 0x4cc9f0;
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9
    });
    const ring = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.5), ringMat);
    ring.position.set(stop.position[0], stop.position[1] - 0.42, stop.position[2]);
    ring.userData = { kind: 'stop', stopIndex: index };
    group.add(ring);
    beaconMeshes.push(ring);

    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.28
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.5, 0.45), beamMat);
    beam.position.set(stop.position[0], stop.position[1] + 3.5, stop.position[2]);
    beam.visible = false;
    group.add(beam);
    beamMeshes.push(beam);
  });

  const setActiveStop = (stopIndex: number) => {
    beaconMeshes.forEach((m, i) => {
      const scale = i === stopIndex ? 1.25 : 0.95;
      m.scale.set(scale, 1, scale);
    });
    beamMeshes.forEach((b, i) => {
      b.visible = i === stopIndex;
    });
  };

  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        geometries.add(obj.geometry);
        // Dispose per-stop MeshBasicMaterial beacons/beams created inside buildIsland
        if (obj.material instanceof THREE.MeshBasicMaterial) {
          obj.material.dispose();
        }
      }
    });
    geometries.forEach((geo) => geo.dispose());
  };

  setActiveStop(0);

  return {
    group,
    beaconMeshes,
    setActiveStop,
    dispose,
    update: (dt: number, elapsed: number, activeStopIndex: number) => {
      for (const fn of animatedObjects) fn(dt, elapsed);
      beaconMeshes.forEach((m, i) => {
        const pulse = i === activeStopIndex ? 1.18 + Math.sin(elapsed * 4.5) * 0.12 : 0.92;
        m.scale.set(pulse, 1, pulse);
        m.rotation.y = elapsed * (i === activeStopIndex ? 1.4 : 0.4);
      });
      if (beamMeshes[activeStopIndex]) {
        const mat = beamMeshes[activeStopIndex].material as THREE.MeshBasicMaterial;
        mat.opacity = 0.22 + Math.sin(elapsed * 3.5) * 0.1;
      }
    }
  };
}
