import * as THREE from 'three';
import type { DayItinerary } from '../data/itinerary';
import { populateExtraBusanDetails } from './busanDetails';
import { populateUltraBusanDetails } from './busanUltraDetails';
import { getGrassBlockMaterials, getPixelMaterial } from './textures';

export const MAP_SCALE = 8.0;

export interface IslandHandle {
  group: THREE.Group;
  beaconMeshes: THREE.Mesh[];
  getSongdoGondolaWorldPos: () => THREE.Vector3;
  getLotteFerrisPodWorldPos: () => THREE.Vector3;
  getSkyCapsulePodWorldPos: () => THREE.Vector3;
  getLugeCartWorldPos: () => THREE.Vector3;
  setDayRoute: (day: DayItinerary, activeStopIndex: number) => void;
  setActiveStop: (stopIndex: number) => void;
  setTopDownMode: (enabled: boolean) => void;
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

  sakuraTree(x: number, y: number, z: number, height = 1.45) {
    const wood = getPixelMaterial('wood');
    const blossom = getPixelMaterial('solidPixel', { color: 0xffb3c6 });
    const blossomTop = getPixelMaterial('solidPixel', { color: 0xffd6e0 });
    this.box(x, y + height / 2, z, 0.44, height, 0.44, wood);
    this.box(x, y + height + 0.35, z, 1.4, 0.78, 1.4, blossom);
    this.box(x, y + height + 0.92, z, 0.85, 0.56, 0.85, blossomTop);
  }

  signLabel(text: string, x: number, y: number, z: number, bg = 'rgba(18, 24, 38, 0.82)', fg = '#ffffff') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 58);
    ctx.fillStyle = fg;
    ctx.font = 'bold 30px "DotGothic16", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 34);

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(x, y, z);
    sprite.scale.set(3.2, 0.8, 1);
    sprite.userData = { disposeSpriteTex: tex };
    this.group.add(sprite);
    return sprite;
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
  group.scale.setScalar(MAP_SCALE);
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

  // Cute mini floating Kaohsiung (KHH) island off the southwest corner + tiny 85 Sky Tower!
  v.box(-14.2, 0.0, 8.8, 4.6, 1.0, 3.8, grassMats, false, true);
  v.box(-14.2, -1.2, 8.8, 3.4, 1.4, 2.6, stoneMat, false, false);
  v.box(-14.2, 0.53, 8.8, 3.8, 0.12, 1.6, runwayMat, false, true);
  v.building(-14.2, 7.6, 2.4, 1.4, 1.4, 0xf2f4f8, 0x3f88c5);
  // Mini Kaohsiung 85 Sky Tower silhouette
  v.box(-15.7, 1.7, 7.6, 0.5, 2.4, 0.5, getPixelMaterial('glass'));
  v.box(-15.1, 1.7, 7.6, 0.5, 2.4, 0.5, getPixelMaterial('glass'));
  v.box(-15.4, 3.2, 7.6, 0.7, 1.1, 0.5, getPixelMaterial('solidPixel', { color: 0x79c2ec }));
  v.tree(-12.6, 0.5, 7.5, 1.2);
  v.signLabel('高雄小港', -14.2, 3.2, 8.8, 'rgba(30, 58, 95, 0.86)');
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

  // [CENTER] Seomyeon hub (Hotel, Underground Mall, Pork Soup, 83 BBQ + open dog-friendly plaza)
  v.building(-3.4, -4.0, 2.0, 4.2, 1.8, 0x6c7b95, 0x9b72cf); // Hotel (shifted north)
  v.building(-3.6, -1.0, 1.9, 1.9, 1.6, 0xe9eef2, 0x5ad1a0); // Seomyeon Underground
  v.building(-5.9, -3.2, 1.5, 2.5, 1.5, 0xdce4ee, 0x5aa9e6); // West Seomyeon block
  v.building(-5.4, -0.4, 1.3, 1.8, 1.2, 0xf3e8d2, 0xf4a261); // Jeonpo cafe alley
  v.building(-0.9, -4.0, 1.8, 1.6, 1.6, 0xfff1d6, 0xf7b267); // Songjeong 3-dae Pork Soup
  const steamMat = getPixelMaterial('solidPixel', { color: 0xffffff, transparent: true, opacity: 0.72 });
  const steam = v.box(-0.9, 2.5, -4.0, 0.45, 0.45, 0.45, steamMat, false, false);
  animatedObjects.push((_dt, t) => {
    steam.position.y = 2.5 + ((t * 1.0) % 1.6);
  });
  v.building(0.8, -1.8, 1.6, 1.6, 1.4, 0x4a2c2a, 0xef5b5b); // 83 BBQ
  v.box(0.8, 2.6, -1.06, 1.2, 0.36, 0.12, getPixelMaterial('solidPixel', { color: 0xffd166, emissive: 0xff9f1c, emissiveIntensity: 1.0 }), false, false);
  // Wide open tiled Seomyeon central plaza so corgi & frenchie stand out clearly
  v.box(-1.8, 0.52, -2.0, 3.8, 0.06, 2.4, getPixelMaterial('solidPixel', { color: 0xe2e8f0 }), false, true);
  // Hwangnyeongsan beacon fire tower peak
  v.box(2.0, 1.55, -4.6, 0.65, 0.9, 0.65, stoneMat);
  v.box(2.0, 2.15, -4.6, 0.42, 0.35, 0.42, getPixelMaterial('solidPixel', { color: 0xff9f1c, emissive: 0xff6b35, emissiveIntensity: 1.0 }), false, false);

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
    // Vertical suspender cable dropping down to bridge deck
    v.box(lx, (ly + 1.45) / 2, 2.0, 0.06, Math.max(0.2, ly - 1.45), 0.06, bridgeMat, false, false);
  }
  // Parasols & cafe strip behind Gwangalli Beach
  v.box(3.8, 0.9, 0.5, 0.14, 0.8, 0.14, getPixelMaterial('wood'));
  v.box(3.8, 1.35, 0.5, 1.1, 0.25, 1.1, getPixelMaterial('solidPixel', { color: 0xff6b6b }));
  v.box(5.9, 0.9, 0.6, 0.14, 0.8, 0.14, getPixelMaterial('wood'));
  v.box(5.9, 1.35, 0.6, 1.1, 0.25, 1.1, getPixelMaterial('solidPixel', { color: 0x4cc9f0 }));
  v.building(4.2, -2.0, 1.4, 2.4, 1.2, 0xf8fafc, 0x4cc9f0);
  v.building(6.0, -2.0, 1.6, 3.0, 1.3, 0xe2e8f0, 0x3b82f6);
  // Dongbaek Island / Nurimaru APEC House headland between Gwangalli & Haeundae
  v.box(7.6, 0.48, -0.5, 1.8, 0.35, 1.6, grassMats);
  v.box(7.6, 0.88, -0.5, 1.0, 0.5, 1.0, getPixelMaterial('solidPixel', { color: 0xf8f9fa }));
  v.box(7.6, 1.22, -0.5, 1.2, 0.22, 1.2, getPixelMaterial('solidPixel', { color: 0x4895ef }));
  // Oryukdo Skywalk tiny rock islets in the southern bay
  v.box(4.2, 0.42, 5.4, 1.2, 0.55, 0.9, stoneMat);
  v.box(5.4, 0.5, 6.0, 0.85, 0.72, 0.85, stoneMat);
  v.box(4.8, 0.65, 5.0, 0.3, 0.12, 0.9, getPixelMaterial('glass'), false, false);

  // [EAST] Haeundae LCT (X the SKY + Starbucks + Club D Oasis + twin LCT residences)
  const towerMat = getPixelMaterial('glass', { emissive: 0x3b82f6, emissiveIntensity: 0.28 });
  v.box(9.4, 4.6, -1.6, 1.8, 8.2, 1.8, towerMat);
  v.box(9.4, 8.9, -1.6, 2.1, 0.55, 2.1, getPixelMaterial('solidPixel', { color: 0xf4a261, emissive: 0xf4a261, emissiveIntensity: 0.65 }));
  v.box(9.4, 7.6, -0.68, 1.6, 0.38, 0.14, getPixelMaterial('solidPixel', { color: 0x00704a, emissive: 0x009966, emissiveIntensity: 0.65 }));
  v.box(8.1, 3.0, -2.6, 1.2, 5.0, 1.2, towerMat); // LCT twin residential tower
  v.box(9.9, 0.53, 0.4, 2.0, 0.12, 1.6, getPixelMaterial('wood'), false, true); // Starbucks terrace deck
  v.box(11.1, 0.56, 0.3, 1.8, 0.18, 1.4, waterMat, false, true); // Club D Oasis pool
  // Haeundae beach parasols
  v.box(8.7, 0.88, -0.1, 0.12, 0.72, 0.12, getPixelMaterial('wood'));
  v.box(8.7, 1.3, -0.1, 0.95, 0.2, 0.95, getPixelMaterial('solidPixel', { color: 0xffd166 }));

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
  // Slam Dunk railroad crossing marker + Cheongsapo twin red & white lighthouses!
  v.box(14.1, 1.25, -2.6, 0.16, 1.6, 0.16, getPixelMaterial('solidPixel', { color: 0xffca3a }));
  v.box(14.1, 1.75, -2.6, 1.0, 0.16, 0.16, getPixelMaterial('solidPixel', { color: 0x222222 }));
  v.box(14.9, 1.15, -1.2, 0.48, 1.6, 0.48, getPixelMaterial('solidPixel', { color: 0xef476f }));
  v.box(14.9, 2.08, -1.2, 0.36, 0.28, 0.36, getPixelMaterial('solidPixel', { color: 0xfff3b0, emissive: 0xffd166, emissiveIntensity: 0.9 }), false, false);
  v.box(15.6, 1.15, -0.6, 0.48, 1.6, 0.48, getPixelMaterial('solidPixel', { color: 0xf8f9fa }));
  v.box(15.6, 2.08, -0.6, 0.36, 0.28, 0.36, getPixelMaterial('solidPixel', { color: 0xfff3b0, emissive: 0xffd166, emissiveIntensity: 0.9 }), false, false);

  // [NORTHEAST / GIJANG] Skyline Luge, Brick Campus, Lotte World Castle
  v.box(13.6, 0.95, -7.2, 3.4, 0.9, 2.8, grassMats);
  v.box(13.6, 0.56, -6.2, 2.0, 0.12, 1.8, getPixelMaterial('solidPixel', { color: 0x4ecdc4 }), false, true);
  v.building(14.2, -4.6, 1.6, 1.6, 1.6, 0xffd166, 0xef476f, 0.5, false); // Brick Campus
  v.building(16.0, -6.4, 2.6, 2.4, 2.2, 0xfdf0d5, 0xff70a6); // Lotte World Castle
  v.box(16.0, 3.8, -6.4, 0.9, 2.0, 0.9, getPixelMaterial('solidPixel', { color: 0x5aa9e6 }));

  // [SOUTHWEST] Gamcheon Culture Village terraced pastel houses + wide open south overlook plaza
  v.box(-6.8, 1.0, 4.2, 4.4, 1.0, 3.2, stoneMat);
  // Open flat viewing deck in front of Gamcheon so corgi & frenchie are always 100% visible!
  v.box(-6.8, 0.52, 6.8, 3.8, 0.12, 2.0, getPixelMaterial('solidPixel', { color: 0xe2e8f0 }), false, true);
  const gColors = [0xff9f1c, 0x56cfe1, 0xff70a6, 0xffe066, 0x9b72cf, 0x72efdd];
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const isDogRoof = row === 1 && col === 1;
    v.building(-8.1 + col * 1.35, 3.2 + row * 1.3, isDogRoof ? 1.7 : 1.15, row === 0 ? 1.8 : 1.2, isDogRoof ? 1.45 : 1.1, gColors[i], 0x3b82f6, 1.5, false);
  }
  // Tiny Little Prince (blue/gold) perched on the Gamcheon overlook
  v.box(-5.2, 1.75, 5.2, 0.28, 0.5, 0.28, getPixelMaterial('solidPixel', { color: 0x2b8a3e }));
  v.box(-5.2, 2.1, 5.2, 0.3, 0.3, 0.3, getPixelMaterial('solidPixel', { color: 0xffd166 }));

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

  // [NAMPO & YEONGDO] Busan Tower, Jagalchi Market, Yeongdo Bridge, Nampo arch, ARTE MUSEUM, Huinnyeoul
  v.building(-3.2, 4.4, 2.0, 2.2, 1.6, 0x3b3556, 0xf15bb5); // Nampo Underground
  // Busan Tower (Yongdusan Park)
  v.box(-3.0, 2.1, 2.7, 0.48, 3.2, 0.48, getPixelMaterial('solidPixel', { color: 0xf8f9fa }));
  v.box(-3.0, 3.85, 2.7, 0.9, 0.55, 0.9, getPixelMaterial('solidPixel', { color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.4 }));
  v.box(-3.0, 4.45, 2.7, 0.22, 0.75, 0.22, getPixelMaterial('solidPixel', { color: 0xef476f }));
  // Jagalchi Fish Market waterfront
  v.building(-4.6, 5.2, 1.8, 1.2, 1.3, 0xe0f2fe, 0x0284c7);
  v.box(-1.6, 0.65, 5.7, 1.1, 0.24, 1.4, bridgeMat); // Yeongdo Bridge
  v.building(0.1, 6.9, 2.2, 2.0, 2.0, 0x24193a, 0x9d4edd, 0.5, false); // ARTE MUSEUM
  v.box(0.1, 1.6, 7.92, 1.4, 0.8, 0.08, getPixelMaterial('solidPixel', { color: 0xc77dff, emissive: 0x9d4edd, emissiveIntensity: 0.9 }), false, false);
  v.building(-1.4, 9.2, 1.4, 1.4, 1.2, 0xffffff, 0x0096c7); // Huinnyeoul Village
  v.building(-0.2, 9.3, 1.0, 1.1, 1.0, 0xf8f9fa, 0x48cae4);

  // Drifting voxel boats in Busan Harbor & Suyeong Bay!
  const makeBoat = (x: number, z: number, hullColor: number, speed: number, range: number) => {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.35, 0.62),
      getPixelMaterial('solidPixel', { color: hullColor })
    );
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.38, 0.42),
      getPixelMaterial('solidPixel', { color: 0xffffff })
    );
    cabin.position.set(0.1, 0.32, 0);
    boat.add(hull, cabin);
    boat.position.set(x, 0.45, z);
    group.add(boat);
    animatedObjects.push((_dt, t) => {
      boat.position.x = x + Math.sin(t * speed) * range;
      boat.position.y = 0.44 + Math.sin(t * 2.4 + x) * 0.04;
      boat.rotation.z = Math.cos(t * 1.8 + z) * 0.04;
    });
  };
  makeBoat(2.5, 6.2, 0xef476f, 0.42, 2.2);
  makeBoat(9.5, 4.6, 0x06d6a0, 0.35, 2.8);
  makeBoat(-9.5, 4.2, 0xffd166, 0.3, 1.4);

  // Gentle seafoam pixel strips along beaches
  const foamMat = getPixelMaterial('solidPixel', { color: 0xe6f6ff, transparent: true, opacity: 0.72 });
  const foamA = v.box(4.6, 0.4, 1.15, 4.0, 0.06, 0.22, foamMat, false, false);
  const foamB = v.box(9.6, 0.4, 0.5, 4.2, 0.06, 0.22, foamMat, false, false);
  animatedObjects.push((_dt, t) => {
    foamA.position.z = 1.12 + Math.sin(t * 1.8) * 0.14;
    foamB.position.z = 0.46 + Math.cos(t * 1.6) * 0.14;
  });

  // Scattered scenic trees + spring May sakura cherry blossoms!
  const trees: [number, number][] = [
    [-7.5, -7.8], [-3.2, -8.5], [-0.4, -7.2], [2.4, -5.0],
    [6.6, -5.6], [10.4, -5.2], [12.0, -7.6], [-8.8, -0.5]
  ];
  for (const [tx, tz] of trees) v.tree(tx, 0.5, tz, 1.4);

  const sakuras: [number, number][] = [
    [-11.8, -4.6], [-11.6, 0.2], [-6.2, -4.8], [0.8, -6.2], [7.2, -1.8], [11.8, -3.6]
  ];
  for (const [sx, sz] of sakuras) v.sakuraTree(sx, 0.5, sz, 1.3);

  // Floating pixel district labels (lifted slightly higher for clean sightlines to the dogs)
  v.signLabel('金海機場', -13.4, 5.8, -2.0);
  v.signLabel('西面', -2.0, 7.0, -2.8);
  v.signLabel('廣安里', 5.4, 5.4, 1.4, 'rgba(20, 48, 86, 0.84)');
  v.signLabel('海雲台', 9.8, 11.0, -1.6, 'rgba(20, 56, 78, 0.86)');
  v.signLabel('東釜山', 14.8, 6.8, -6.2, 'rgba(66, 38, 84, 0.84)');
  v.signLabel('甘川洞', -6.8, 5.4, 4.4, 'rgba(92, 48, 22, 0.84)');
  v.signLabel('南浦', -3.0, 6.6, 4.0);
  v.signLabel('影島', -0.6, 4.8, 8.2, 'rgba(26, 62, 82, 0.84)');

  v.lamp(-1.8, 0.5, -1.0);
  v.lamp(3.8, 0.5, -0.1);
  v.lamp(6.4, 0.5, -0.1);
  v.lamp(8.4, 0.5, -0.2);
  v.lamp(-2.2, 0.5, 5.0);

  // --- 4b. 200% extra handcrafted Busan voxel details ---
  const extraDetails = populateExtraBusanDetails({
    group,
    animated: animatedObjects,
    box: (x, y, z, w, h, d, mat, castShadow, receiveShadow) =>
      v.box(x, y, z, w, h, d, mat, castShadow, receiveShadow),
    building: (x, z, w, h, d, wallColor, roofColor, baseY, withWindows) =>
      v.building(x, z, w, h, d, wallColor, roofColor, baseY, withWindows)
  });

  // --- 4b-2. 500% ultra-dense InstancedMesh Busan details (apartments, port, cranes, forests, cliffs) ---
  populateUltraBusanDetails({
    group,
    animated: animatedObjects,
    box: (x, y, z, w, h, d, mat, castShadow, receiveShadow) =>
      v.box(x, y, z, w, h, d, mat, castShadow, receiveShadow),
    building: (x, z, w, h, d, wallColor, roofColor, baseY, withWindows) =>
      v.building(x, z, w, h, d, wallColor, roofColor, baseY, withWindows)
  });

  // --- 4c. Separate protruding 3D landmarks into a toggleable group for Top-Down mode ---
  const landmarks3DGroup = new THREE.Group();
  const toMove: THREE.Object3D[] = [];
  group.updateMatrixWorld(true);
  const thresholdY = 0.72 * MAP_SCALE;
  for (const child of group.children) {
    if (child instanceof THREE.Sprite) continue; // Keep floating district labels visible
    const bbox = new THREE.Box3().setFromObject(child);
    // Flat terrain, sea, sand, roads, runways, metro lines all sit below thresholdY
    if (bbox.max.y > thresholdY) {
      toMove.push(child);
    }
  }
  for (const obj of toMove) {
    landmarks3DGroup.add(obj);
  }
  group.add(landmarks3DGroup);

  const setTopDownMode = (enabled: boolean) => {
    landmarks3DGroup.visible = !enabled;
  };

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
      if (obj instanceof THREE.InstancedMesh) {
        geos.add(obj.geometry);
        if (obj.material instanceof THREE.Material) obj.material.dispose();
        obj.dispose();
      } else if (obj instanceof THREE.Mesh) {
        geos.add(obj.geometry);
        if (obj.material instanceof THREE.MeshBasicMaterial) {
          obj.material.dispose();
        }
      } else if (obj instanceof THREE.Sprite) {
        const tex = obj.userData?.disposeSpriteTex as THREE.Texture | undefined;
        tex?.dispose();
        obj.material.dispose();
      }
    });
    geos.forEach((g) => g.dispose());
  };

  const getSongdoGondolaWorldPos = () => {
    const world = new THREE.Vector3();
    gBody.getWorldPosition(world);
    // Stand right on top of the moving gondola roof
    world.y += 0.38 * MAP_SCALE;
    return world;
  };

  const getLotteFerrisPodWorldPos = () => {
    const world = new THREE.Vector3();
    extraDetails.ferrisPod.getWorldPosition(world);
    // Stand right on top of the revolving Ferris wheel pod
    world.y += 0.24 * MAP_SCALE;
    return world;
  };

  const getSkyCapsulePodWorldPos = () => {
    const world = new THREE.Vector3();
    podA.getWorldPosition(world);
    // Stand right on top of the moving red Sky Capsule pod
    world.y += 0.4 * MAP_SCALE;
    return world;
  };

  const getLugeCartWorldPos = () => {
    const world = new THREE.Vector3();
    extraDetails.lugeCart.getWorldPosition(world);
    // Sit right on top of the zooming red Skyline Luge cart!
    world.y += 0.14 * MAP_SCALE;
    return world;
  };

  return {
    group,
    get beaconMeshes() {
      return beaconMeshes;
    },
    getSongdoGondolaWorldPos,
    getLotteFerrisPodWorldPos,
    getSkyCapsulePodWorldPos,
    getLugeCartWorldPos,
    setDayRoute,
    setActiveStop,
    setTopDownMode,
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
