import * as THREE from 'three';
import type { DayItinerary } from '../data/itinerary';
import { getGrassBlockMaterials, getPixelMaterial } from './textures';

export interface IslandHandle {
  group: THREE.Group;
  beaconMeshes: THREE.Mesh[];
  setDayRoute: (day: DayItinerary, activeStopIndex: number) => void;
  setActiveStop: (stopIndex: number) => void;
  update: (dt: number, elapsed: number, activeStopIndex: number) => void;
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

  tree(x: number, y: number, z: number, height = 1.6) {
    const wood = getPixelMaterial('wood');
    const leaves = getPixelMaterial('leaves');
    this.box(x, y + height / 2, z, 0.52, height, 0.52, wood);
    this.box(x, y + height + 0.42, z, 1.5, 0.85, 1.5, leaves);
    this.box(x, y + height + 1.05, z, 0.9, 0.65, 0.9, leaves);
  }

  lamp(x: number, y: number, z: number) {
    const pole = getPixelMaterial('solidPixel', { color: 0x3b414c });
    const glow = getPixelMaterial('solidPixel', { color: 0xffe88c, emissive: 0xffd152, emissiveIntensity: 0.95 });
    this.box(x, y + 0.85, z, 0.16, 1.7, 0.16, pole);
    this.box(x, y + 1.8, z, 0.38, 0.34, 0.38, glow, false, false);
  }

  building(
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    wallColor: number,
    roofColor: number,
    baseY = 0.5,
    withWindows = true
  ) {
    const wall = getPixelMaterial('solidPixel', { color: wallColor });
    const roof = getPixelMaterial('solidPixel', { color: roofColor });
    const windowMat = getPixelMaterial('window', { emissive: 0xffcb66, emissiveIntensity: 0.65 });
    this.box(x, baseY + h / 2, z, w, h, d, wall);
    this.box(x, baseY + h + 0.25, z, w + 0.25, 0.5, d + 0.25, roof);
    if (withWindows && w >= 1.5 && h >= 1.5) {
      this.box(x, baseY + h * 0.55, z + d / 2 + 0.04, w * 0.62, Math.min(h * 0.45, 1.3), 0.08, windowMat, false, false);
    }
  }
}

export function buildBusanMap(): IslandHandle {
  const group = new THREE.Group();
  const v = new VoxelHelper(group);
  const animatedObjects: ((dt: number, elapsed: number) => void)[] = [];

  const stoneMat = getPixelMaterial('stone');
  const dirtMat = getPixelMaterial('dirt');
  const grassMats = getGrassBlockMaterials();
  const sandMat = getPixelMaterial('sand');
  const waterMat = getPixelMaterial('water', { transparent: true, opacity: 0.86 });
  const deepWaterMat = getPixelMaterial('solidPixel', { color: 0x1b65a6, transparent: true, opacity: 0.92 });
  const runwayMat = getPixelMaterial('runway');

  // --- 1. Surrounding sea & floating voxel base ---
  v.box(1.5, -1.6, 0.8, 36, 2.2, 24, stoneMat, false, true);
  v.box(1.5, -3.2, 0.8, 28, 1.3, 18, dirtMat, false, false);
  // Wide ocean plane around Busan peninsula (south/east/bay)
  v.box(1.5, 0.12, 0.8, 36, 0.5, 24, waterMat, false, true);
  v.box(1.5, -0.22, 0.8, 36, 0.2, 24, deepWaterMat, false, false);

  // --- 2. Real Busan landmass silhouettes (North=-Z, South=+Z, West=-X, East=+X) ---
  // West Busan (Gangseo / Gimhae Airport plain west of Nakdong River)
  v.box(-13.6, 0.0, -2.5, 5.2, 1.0, 9.8, grassMats, false, true);
  // Nakdong River channel runs north-south around x = -10.3 (leaves water visible!)
  // Central & North Busan mainland (Sasang -> Seomyeon -> Dongnae -> Geumjeongsan)
  v.box(-1.6, 0.0, -5.2, 16.0, 1.0, 9.8, grassMats, false, true);
  // Geumjeongsan / Hwangnyeongsan green mountain ridges for authentic Busan skyline
  v.box(-5.2, 0.85, -8.4, 7.2, 0.8, 3.0, grassMats, false, true);
  v.box(-4.8, 1.45, -8.8, 4.4, 0.6, 1.8, grassMats, false, true);
  v.box(2.0, 0.8, -4.6, 4.2, 0.7, 2.6, grassMats, false, true); // Hwangnyeongsan peak between Seomyeon & Gwangalli

  // Southwest peninsula (Saha / Gamcheon / Songdo / Jung-gu Nampo)
  v.box(-6.0, 0.0, 2.2, 7.2, 1.0, 7.6, grassMats, false, true);
  v.box(-3.0, 0.0, 3.2, 3.6, 1.0, 4.8, grassMats, false, true); // Nampo / Jagalchi waterfront

  // Suyeong / Gwangalli peninsula curving around Suyeong Bay
  v.box(4.6, 0.0, -1.6, 4.8, 1.0, 4.4, grassMats, false, true);
  v.box(4.6, 0.44, 0.35, 4.6, 0.16, 1.4, sandMat, false, true); // Gwangalli sandy beach!

  // Haeundae & East Busan / Gijang coastline curving northeast
  v.box(10.8, 0.0, -2.6, 6.2, 1.0, 4.2, grassMats, false, true);
  v.box(9.6, 0.44, -0.3, 4.8, 0.16, 1.4, sandMat, false, true); // Haeundae Beach!
  v.box(14.5, 0.0, -5.6, 5.2, 1.0, 6.6, grassMats, false, true); // Gijang / Lotte / Luge
  v.box(13.6, 0.0, -2.2, 2.8, 1.0, 2.6, grassMats, false, true); // Cheongsapo headland

  // Yeongdo Island (separated from Nampo by the harbor channel!)
  v.box(-0.7, 0.0, 7.9, 4.0, 1.0, 4.4, grassMats, false, true);
  v.box(-1.1, 0.55, 7.8, 2.2, 0.4, 2.2, stoneMat, false, true);

  // Cute mini floating Kaohsiung (KHH) island off the southwest corner
  v.box(-14.2, 0.0, 8.8, 4.6, 1.0, 3.8, grassMats, false, true);
  v.box(-14.2, -1.2, 8.8, 3.4, 1.4, 2.6, stoneMat, false, false);
  v.box(-14.2, 0.53, 8.8, 3.8, 0.12, 1.6, runwayMat, false, true);
  v.building(-14.2, 7.6, 2.4, 1.4, 1.4, 0xf2f4f8, 0x3f88c5);
  // Dotted sky flight arc connecting KHH <-> PUS
  const flightDotMat = getPixelMaterial('solidPixel', { color: 0xffffff, emissive: 0xffe066, emissiveIntensity: 0.7 });
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const fx = -14.2 + (-13.2 - -14.2) * t;
    const fz = 8.8 + (-1.6 - 8.8) * t;
    const fy = 1.1 + Math.sin(t * Math.PI) * 3.2;
    v.box(fx, fy, fz, 0.28, 0.28, 0.28, flightDotMat, false, false);
  }

  // --- 3. Real Busan Metro line guides on the terrain ---
  const line1 = getPixelMaterial('solidPixel', { color: 0xff7b00 }); // Line 1 (Orange)
  const line2 = getPixelMaterial('solidPixel', { color: 0x00a86b }); // Line 2 (Green)
  const lrt = getPixelMaterial('solidPixel', { color: 0x8338ec });   // Busan-Gimhae LRT (Purple)
  // LRT: Gimhae Airport -> Sasang
  v.box(-10.4, 0.56, -1.8, 4.6, 0.1, 0.32, lrt, false, true);
  // Line 2: Sasang -> Seomyeon -> Gwangalli -> Haeundae
  v.box(-5.2, 0.55, -1.8, 6.2, 0.1, 0.32, line2, false, true);
  v.box(1.5, 0.55, -1.0, 6.8, 0.1, 0.32, line2, false, true);
  v.box(7.2, 0.55, -1.0, 5.2, 0.1, 0.32, line2, false, true);
  // Line 1: Nampo -> Seomyeon -> North
  v.box(-2.4, 0.56, 1.4, 0.32, 0.1, 7.6, line1, false, true);

  // --- 4. Real-position Busan landmarks ---

  // [WEST] Gimhae International Airport
  v.box(-13.6, 0.53, -3.6, 2.0, 0.12, 6.2, runwayMat, false, true);
  v.building(-12.2, -1.6, 2.0, 1.8, 2.4, 0xeef3f7, 0x457b9d);
  v.building(-14.8, -0.8, 1.0, 3.6, 1.0, 0xdfe7ee, 0xe85d75); // Control tower
  const plane = new THREE.Group();
  const pWhite = getPixelMaterial('solidPixel', { color: 0xffffff });
  const pBlue = getPixelMaterial('solidPixel', { color: 0x3f88c5 });
  plane.add(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 2.5), pWhite));
  const pWing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.7), pBlue);
  plane.add(pWing);
  const pTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 0.55), pBlue);
  pTail.position.set(0, 0.5, -1.05);
  plane.add(pTail);
  plane.position.set(-13.6, 1.3, -3.8);
  group.add(plane);
  animatedObjects.push((_dt, t) => {
    const p = (t * 0.18) % 1;
    plane.position.y = 1.45 + Math.sin(p * Math.PI) * 3.0;
    plane.position.z = 8.4 + p * -11.5;
    plane.position.x = -14.2 + p * 0.8;
  });

  // [CENTER] Seomyeon hub (Hotel, Underground Mall, Pork Soup, 83 BBQ)
  v.building(-2.8, -3.4, 2.2, 4.4, 2.0, 0x6c7b95, 0x9b72cf); // Hotel
  v.building(-3.1, -1.2, 2.2, 2.2, 1.8, 0xe9eef2, 0x5ad1a0); // Seomyeon Underground
  v.building(-0.9, -3.3, 1.9, 1.7, 1.7, 0xfff1d6, 0xf7b267); // Songjeong 3-dae Pork Soup
  const steamMat = getPixelMaterial('solidPixel', { color: 0xffffff, transparent: true, opacity: 0.72 });
  const steam = v.box(-0.9, 2.6, -3.3, 0.45, 0.45, 0.45, steamMat, false, false);
  animatedObjects.push((_dt, t) => {
    steam.position.y = 2.6 + ((t * 1.0) % 1.6);
  });
  v.building(0.3, -1.4, 1.8, 1.8, 1.6, 0x4a2c2a, 0xef5b5b); // 83 BBQ
  v.box(0.3, 2.8, -0.58, 1.3, 0.4, 0.12, getPixelMaterial('solidPixel', { color: 0xffd166, emissive: 0xff9f1c, emissiveIntensity: 1.0 }), false, false);

  // [SOUTHEAST] Gwangalli Beach & iconic Gwangan Bridge spanning Suyeong Bay!
  const bridgeMat = getPixelMaterial('solidPixel', { color: 0xdce6f2, emissive: 0x3b82f6, emissiveIntensity: 0.42 });
  const bridgeGlow = getPixelMaterial('solidPixel', { color: 0x7ae8ff, emissive: 0x38bdf8, emissiveIntensity: 0.95 });
  v.box(6.6, 1.45, 2.4, 6.8, 0.36, 0.85, bridgeMat);
  for (const tx of [4.6, 8.6]) {
    v.box(tx, 2.25, 2.0, 0.42, 3.6, 0.42, bridgeMat);
    v.box(tx, 2.25, 2.8, 0.42, 3.6, 0.42, bridgeMat);
    v.box(tx, 3.85, 2.4, 0.45, 0.34, 1.1, bridgeGlow, false, false);
  }
  for (let i = 0; i < 7; i++) {
    const lx = 5.0 + i * 0.54;
    const ly = 3.55 - Math.sin((i / 6) * Math.PI) * 1.4;
    v.box(lx, ly, 2.0, 0.2, 0.2, 0.2, bridgeGlow, false, false);
  }
  // Parasols on Gwangalli beach
  v.box(3.8, 0.9, 0.5, 0.14, 0.8, 0.14, getPixelMaterial('wood'));
  v.box(3.8, 1.35, 0.5, 1.1, 0.25, 1.1, getPixelMaterial('solidPixel', { color: 0xff6b6b }));
  v.box(5.9, 0.9, 0.6, 0.14, 0.8, 0.14, getPixelMaterial('wood'));
  v.box(5.9, 1.35, 0.6, 1.1, 0.25, 1.1, getPixelMaterial('solidPixel', { color: 0x4cc9f0 }));

  // [EAST] Haeundae LCT (X the SKY + Starbucks + Club D Oasis)
  const towerMat = getPixelMaterial('glass', { emissive: 0x3b82f6, emissiveIntensity: 0.28 });
  v.box(9.4, 4.6, -1.6, 1.8, 8.2, 1.8, towerMat);
  v.box(9.4, 8.9, -1.6, 2.1, 0.55, 2.1, getPixelMaterial('solidPixel', { color: 0xf4a261, emissive: 0xf4a261, emissiveIntensity: 0.65 }));
  v.box(9.4, 7.6, -0.68, 1.6, 0.38, 0.14, getPixelMaterial('solidPixel', { color: 0x00704a, emissive: 0x009966, emissiveIntensity: 0.65 }));
  v.box(9.9, 0.53, 0.4, 2.0, 0.12, 1.6, getPixelMaterial('wood'), false, true); // Starbucks terrace deck
  v.box(11.1, 0.56, 0.3, 1.8, 0.18, 1.4, waterMat, false, true); // Club D Oasis pool

  // [EAST COAST] Blueline Park Sky Capsule (Mipo -> Cheongsapo / Slam Dunk crossing)
  const railMat = getPixelMaterial('solidPixel', { color: 0x5c6773 });
  v.box(12.4, 1.8, -1.8, 3.8, 0.28, 0.72, railMat);
  v.box(11.2, 1.15, -1.5, 0.3, 1.4, 0.3, railMat);
  v.box(13.6, 1.15, -2.1, 0.3, 1.4, 0.3, railMat);
  const podA = v.box(11.6, 2.35, -1.8, 0.95, 0.75, 0.75, getPixelMaterial('solidPixel', { color: 0xff595e }));
  const podB = v.box(13.2, 2.35, -1.8, 0.95, 0.75, 0.75, getPixelMaterial('solidPixel', { color: 0xffca3a }));
  animatedObjects.push((_dt, t) => {
    podA.position.x = 12.4 + Math.sin(t * 0.65) * 1.4;
    podB.position.x = 12.4 + Math.sin(t * 0.65 + Math.PI) * 1.4;
  });
  // Slam Dunk railroad crossing marker
  v.box(14.1, 1.25, -2.6, 0.16, 1.6, 0.16, getPixelMaterial('solidPixel', { color: 0xffca3a }));
  v.box(14.1, 1.75, -2.6, 1.0, 0.16, 0.16, getPixelMaterial('solidPixel', { color: 0x222222 }));

  // [NORTHEAST / GIJANG] Skyline Luge, Brick Campus, Lotte World Castle
  v.box(13.6, 0.95, -7.2, 3.4, 0.9, 2.8, grassMats);
  v.box(13.6, 0.56, -6.2, 2.0, 0.12, 1.8, getPixelMaterial('solidPixel', { color: 0x4ecdc4 }), false, true);
  v.building(14.2, -4.6, 1.6, 1.6, 1.6, 0xffd166, 0xef476f, 0.5, false); // Brick Campus
  v.building(16.0, -6.4, 2.6, 2.4, 2.2, 0xfdf0d5, 0xff70a6); // Lotte World Castle
  v.box(16.0, 3.8, -6.4, 0.9, 2.0, 0.9, getPixelMaterial('solidPixel', { color: 0x5aa9e6 }));

  // [SOUTHWEST] Gamcheon Culture Village terraced pastel houses
  v.box(-6.8, 1.0, 4.4, 4.4, 1.0, 3.8, stoneMat);
  const gColors = [0xff9f1c, 0x56cfe1, 0xff70a6, 0xffe066, 0x9b72cf, 0x72efdd];
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    v.building(-8.1 + col * 1.35, 3.4 + row * 1.35, 1.15, row === 0 ? 1.8 : 1.2, 1.1, gColors[i], 0x3b82f6, 1.5, false);
  }

  // [SOUTHWEST COAST] Songdo Marine Cable Car & wooden boarding pier
  v.box(-5.2, 0.52, 7.6, 2.8, 0.16, 1.8, getPixelMaterial('wood'), false, true);
  const steelMat = getPixelMaterial('solidPixel', { color: 0xe2e8f0 });
  v.box(-6.9, 2.1, 7.8, 0.42, 3.3, 0.42, steelMat);
  v.box(-3.6, 2.1, 7.8, 0.42, 3.3, 0.42, steelMat);
  v.box(-5.25, 3.55, 7.8, 3.6, 0.12, 0.12, steelMat, false, false);
  const gondola = new THREE.Group();
  const gBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.72, 0.72),
    getPixelMaterial('glass', { emissive: 0x00b4d8, emissiveIntensity: 0.4 })
  );
  gBody.position.y = -0.58;
  gondola.add(gBody);
  gondola.position.set(-5.25, 3.55, 7.8);
  group.add(gondola);
  animatedObjects.push((_dt, t) => {
    gondola.position.x = -5.25 + Math.sin(t * 0.75) * 1.25;
  });

  // [NAMPO & YEONGDO] Yeongdo Bridge, Nampo arch, ARTE MUSEUM, Huinnyeoul
  v.building(-3.2, 4.4, 2.0, 2.2, 1.6, 0x3b3556, 0xf15bb5); // Nampo Underground
  v.box(-1.6, 0.65, 5.7, 1.1, 0.24, 1.4, bridgeMat); // Yeongdo Bridge
  v.building(0.1, 6.9, 2.2, 2.0, 2.0, 0x24193a, 0x9d4edd, 0.5, false); // ARTE MUSEUM
  v.box(0.1, 1.6, 7.92, 1.4, 0.8, 0.08, getPixelMaterial('solidPixel', { color: 0xc77dff, emissive: 0x9d4edd, emissiveIntensity: 0.9 }), false, false);
  v.building(-1.4, 9.2, 1.4, 1.4, 1.2, 0xffffff, 0x0096c7); // Huinnyeoul Village
  v.building(-0.2, 9.3, 1.0, 1.1, 1.0, 0xf8f9fa, 0x48cae4);

  // Scattered scenic trees & streetlamps
  const trees: [number, number][] = [
    [-7.5, -7.8], [-3.2, -8.5], [-0.4, -7.2], [2.4, -5.0],
    [6.6, -5.6], [10.4, -5.2], [12.0, -7.6], [-8.8, -0.5]
  ];
  for (const [tx, tz] of trees) v.tree(tx, 0.5, tz, 1.4);

  v.lamp(-1.8, 0.5, -1.0);
  v.lamp(3.8, 0.5, -0.1);
  v.lamp(6.4, 0.5, -0.1);
  v.lamp(8.4, 0.5, -0.2);
  v.lamp(-2.2, 0.5, 5.0);

  // --- 5. Dynamic per-day route group (path stones + beacons + beam) ---
  const routeGroup = new THREE.Group();
  group.add(routeGroup);

  let beaconMeshes: THREE.Mesh[] = [];
  let beamMeshes: THREE.Mesh[] = [];

  const clearRouteGroup = () => {
    const geos = new Set<THREE.BufferGeometry>();
    routeGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        geos.add(obj.geometry);
        if (obj.material instanceof THREE.MeshBasicMaterial) {
          obj.material.dispose();
        }
      }
    });
    geos.forEach((g) => g.dispose());
    while (routeGroup.children.length > 0) {
      routeGroup.remove(routeGroup.children[0]);
    }
    beaconMeshes = [];
    beamMeshes = [];
  };

  const setActiveStop = (stopIndex: number) => {
    beaconMeshes.forEach((m, i) => {
      const s = i === stopIndex ? 1.25 : 0.92;
      m.scale.set(s, 1, s);
    });
    beamMeshes.forEach((b, i) => {
      b.visible = i === stopIndex;
    });
  };

  const setDayRoute = (day: DayItinerary, activeStopIndex: number) => {
    clearRouteGroup();

    const stepMat = getPixelMaterial('solidPixel', {
      color: 0xffe066,
      emissive: 0xffb703,
      emissiveIntensity: 0.45
    });
    const stepGeo = new THREE.BoxGeometry(0.32, 0.1, 0.32);

    for (let i = 0; i < day.stops.length - 1; i++) {
      const a = day.stops[i].position;
      const b = day.stops[i + 1].position;
      const dist = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const count = Math.max(3, Math.min(12, Math.floor(dist * 1.15)));
      for (let s = 1; s < count; s++) {
        const t = s / count;
        const m = new THREE.Mesh(stepGeo, stepMat);
        m.position.set(
          a[0] + (b[0] - a[0]) * t,
          Math.max(a[1], b[1]) - 0.36 + (dist > 7 ? Math.sin(t * Math.PI) * 1.6 : 0),
          a[2] + (b[2] - a[2]) * t
        );
        routeGroup.add(m);
      }
    }

    day.stops.forEach((stop, index) => {
      const colorHex = parseInt(stop.badgeColor.replace('#', ''), 16) || 0x4cc9f0;
      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.92
      });
      const ring = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 1.3), ringMat);
      ring.position.set(stop.position[0], stop.position[1] - 0.42, stop.position[2]);
      ring.userData = { kind: 'stop', stopIndex: index };
      routeGroup.add(ring);
      beaconMeshes.push(ring);

      const beamMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.3
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.2, 0.4), beamMat);
      beam.position.set(stop.position[0], stop.position[1] + 3.4, stop.position[2]);
      beam.visible = false;
      routeGroup.add(beam);
      beamMeshes.push(beam);
    });

    setActiveStop(activeStopIndex);
  };

  const dispose = () => {
    clearRouteGroup();
    const geos = new Set<THREE.BufferGeometry>();
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        geos.add(obj.geometry);
        if (obj.material instanceof THREE.MeshBasicMaterial) {
          obj.material.dispose();
        }
      }
    });
    geos.forEach((g) => g.dispose());
  };

  return {
    group,
    get beaconMeshes() {
      return beaconMeshes;
    },
    setDayRoute,
    setActiveStop,
    dispose,
    update: (dt: number, elapsed: number, activeStopIndex: number) => {
      for (const fn of animatedObjects) fn(dt, elapsed);
      beaconMeshes.forEach((m, i) => {
        const pulse = i === activeStopIndex ? 1.18 + Math.sin(elapsed * 4.5) * 0.12 : 0.9;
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
