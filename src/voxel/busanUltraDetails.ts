import * as THREE from 'three';
import type { DetailContext } from './busanDetails';
import { getPixelMaterial } from './textures';

/**
 * Deterministic PRNG so the 500% extra Busan diorama always looks handcrafted & consistent.
 */
function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Keep generous breathing room around every itinerary stop so 肥肥柯基 & 白法鬥 are never blocked!
 */
const STOP_CLEAR_ZONES: [number, number, number][] = [
  [-14.2, 8.8, 2.2],  // KHH
  [-12.6, 0.4, 2.4],  // PUS
  [-2.4, -2.6, 1.9],  // Hotel
  [0.6, 0.1, 2.0],    // 83 BBQ
  [-2.1, -1.6, 1.8],  // Seomyeon
  [-0.9, -2.5, 1.6],  // Pork soup
  [4.8, 0.2, 1.9],    // Gwangalli
  [5.6, 0.5, 1.8],    // Drone show
  [9.2, 0.6, 2.0],    // X the SKY
  [10.2, 0.8, 1.8],   // Starbucks
  [10.8, 0.6, 1.6],   // Club D Oasis
  [11.2, -1.2, 1.5],  // Capsule
  [13.5, -2.5, 1.6],  // Slam dunk
  [13.6, -6.8, 1.8],  // Luge
  [14.2, -3.2, 1.8],  // Brick
  [15.8, -4.1, 2.0],  // Lotte
  [-6.8, 6.8, 2.4],   // Gamcheon south overlook plaza
  [-5.2, 7.6, 1.8],   // Songdo
  [-3.0, 5.8, 1.8],   // Nampo
  [0.1, 8.6, 1.9],    // ARTE
  [-1.6, 10.2, 1.8]   // Huinnyeoul
];

function isClearOfStops(x: number, z: number, extraPad = 0): boolean {
  for (const [sx, sz, r] of STOP_CLEAR_ZONES) {
    if (Math.hypot(x - sx, z - sz) < r + extraPad) return false;
  }
  return true;
}

/**
 * Adds 500% ultra-dense handcrafted Busan voxel details using InstancedMesh batches
 * for silky 60fps performance:
 * - Busan North Port container stacks & gantry cranes
 * - 150+ Korean apartment/office towers & rooftop details across every district
 * - 110+ layered pine & spring sakura trees covering all mountain ridges
 * - 55+ coastal basalt cliffs & sea rocks around Oryukdo / Igidae / Cheongsapo / Yeongdo
 * - Beach lifeguard towers, umbrella rows, volleyball net
 * - Subway station entrance canopies along Line 1, 2 & LRT
 * - Kaohsiung mini harbor pier accent
 */
export function populateUltraBusanDetails(ctx: DetailContext) {
  const { group, animated, box } = ctx;
  const rand = mulberry32(20260508);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  // Instanced cube helper (single draw call per batch!)
  const makeInstancedBatch = (
    items: { x: number; y: number; z: number; sx: number; sy: number; sz: number; hex: number }[],
    mat: THREE.Material
  ) => {
    if (items.length === 0) return;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    items.forEach((it, idx) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      color.setHex(it.hex);
      mesh.setColorAt(idx, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  };

  // --- 1. Korean Urban Skyline & Apartment Complexes (Instanced!) ---
  const bldgItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; hex: number }[] = [];
  const roofItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; hex: number }[] = [];
  const wallPalette = [0xf1f5f9, 0xe2e8f0, 0xdbeafe, 0xfef3c7, 0xe0e7ff, 0xfce7f3, 0xd1fae5, 0xcbd5e1];
  const roofPalette = [0x475569, 0x3b82f6, 0x64748b, 0xef476f, 0x0ea5e9, 0x10b981, 0xf59e0b, 0x8b5cf6];

  const districtZones: [number, number, number, number, number, number][] = [
    // [minX, maxX, minZ, maxZ, count, maxH]
    [-8.6, -4.4, -7.0, -3.2, 42, 3.8], // Sasang / Gaya
    [-3.8, 1.4, -7.4, -4.4, 48, 4.4],  // Yeonsan / Dongnae
    [1.8, 6.2, -7.4, -4.0, 44, 4.0],   // Suyeong / Centum north
    [7.2, 11.8, -6.8, -3.6, 40, 4.2],  // Haeundae urban grid
    [12.4, 16.4, -8.4, -5.2, 26, 2.9], // Gijang town
    [-5.8, -2.6, 0.2, 2.8, 28, 3.2],   // Busan Station / Jung-gu
    [2.6, 6.4, -2.6, -0.6, 22, 3.3],   // Gwangalli backstreets
    [-15.6, -11.8, -6.6, -3.2, 16, 1.9] // West Busan airport warehouses
  ];

  for (const [minX, maxX, minZ, maxZ, count, maxH] of districtZones) {
    let placed = 0;
    let tries = 0;
    while (placed < count && tries < count * 8) {
      tries++;
      const x = minX + rand() * (maxX - minX);
      const z = minZ + rand() * (maxZ - minZ);
      if (!isClearOfStops(x, z, -0.2)) continue;
      // Avoid Nakdong River
      if (x > -11.2 && x < -9.2) continue;

      const w = 0.55 + rand() * 0.65;
      const d = 0.55 + rand() * 0.65;
      const h = 1.0 + rand() * (maxH - 1.0);
      const wallHex = wallPalette[Math.floor(rand() * wallPalette.length)];
      const roofHex = roofPalette[Math.floor(rand() * roofPalette.length)];

      bldgItems.push({ x, y: 0.5 + h / 2, z, sx: w, sy: h, sz: d, hex: wallHex });
      roofItems.push({ x, y: 0.5 + h + 0.1, z, sx: w + 0.08, sy: 0.2, sz: d + 0.08, hex: roofHex });

      // Add cute rooftop water tank / penthouse box on taller apartments
      if (h > 2.2) {
        roofItems.push({
          x: x + (rand() - 0.5) * 0.18,
          y: 0.5 + h + 0.3,
          z: z + (rand() - 0.5) * 0.18,
          sx: w * 0.36,
          sy: 0.22,
          sz: d * 0.36,
          hex: 0x334155
        });
      }
      placed++;
    }
  }

  makeInstancedBatch(bldgItems, new THREE.MeshLambertMaterial({ color: 0xffffff }));
  makeInstancedBatch(roofItems, new THREE.MeshLambertMaterial({ color: 0xffffff }));

  // --- 2. Dense Mountain Forests & May Sakura Blossoms (Instanced!) ---
  const trunkItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; hex: number }[] = [];
  const leafItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; hex: number }[] = [];
  const greenLeafPalette = [0x2d6a4f, 0x40916c, 0x52b788, 0x3a7d44];
  const sakuraPalette = [0xffb3c6, 0xffccd5, 0xff8fab];

  const forestZones: [number, number, number, number, number, number][] = [
    [-8.6, -1.2, -9.8, -7.2, 62, 1.5], // Geumjeongsan ridge
    [0.2, 4.4, -6.2, -3.6, 32, 1.2],   // Hwangnyeongsan peak
    [9.2, 13.6, -8.8, -6.0, 40, 0.5],  // Jangsan forest
    [11.4, 14.2, -4.4, -2.4, 26, 0.5], // Dalmaji Hill cherry trail
    [-2.4, 1.1, 6.2, 9.6, 24, 0.5],    // Yeongdo Bongnaesan
    [-15.8, -11.4, 0.4, 2.2, 22, 0.5], // Nakdong riverbank sakura park
    [-8.8, -5.0, 0.6, 2.8, 20, 0.5]    // Gamcheon upper green belt
  ];

  for (const [minX, maxX, minZ, maxZ, count, baseY] of forestZones) {
    let placed = 0;
    let tries = 0;
    while (placed < count && tries < count * 5) {
      tries++;
      const x = minX + rand() * (maxX - minX);
      const z = minZ + rand() * (maxZ - minZ);
      if (!isClearOfStops(x, z, -0.35)) continue;

      const th = 0.6 + rand() * 0.65;
      const isSakura = rand() < 0.24;
      const leafHex = isSakura
        ? sakuraPalette[Math.floor(rand() * sakuraPalette.length)]
        : greenLeafPalette[Math.floor(rand() * greenLeafPalette.length)];
      const lw = 0.55 + rand() * 0.42;

      trunkItems.push({ x, y: baseY + th / 2, z, sx: 0.16, sy: th, sz: 0.16, hex: 0x7f5539 });
      leafItems.push({ x, y: baseY + th + 0.22, z, sx: lw, sy: 0.44, sz: lw, hex: leafHex });
      leafItems.push({ x, y: baseY + th + 0.54, z, sx: lw * 0.62, sy: 0.3, sz: lw * 0.62, hex: leafHex });
      placed++;
    }
  }

  makeInstancedBatch(trunkItems, new THREE.MeshLambertMaterial({ color: 0xffffff }));
  makeInstancedBatch(leafItems, new THREE.MeshLambertMaterial({ color: 0xffffff }));

  // --- 3. Busan North Port (부산항) Container Stacks & Gantry Cranes! ---
  const containerItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; hex: number }[] = [];
  const cColors = [0xd62828, 0x1d3557, 0x2a9d8f, 0xe9c46a, 0xf77f00, 0x457b9d];
  // Concrete pier slab south of Suyeong/Busan Station
  box(0.8, 0.52, 2.8, 4.4, 0.14, 2.4, getPixelMaterial('stone'), false, true);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const stacks = 1 + Math.floor(rand() * 3);
      for (let s = 0; s < stacks; s++) {
        containerItems.push({
          x: -0.9 + col * 0.82,
          y: 0.72 + s * 0.34,
          z: 2.0 + row * 0.48,
          sx: 0.72,
          sy: 0.3,
          sz: 0.38,
          hex: cColors[Math.floor(rand() * cColors.length)]
        });
      }
    }
  }
  makeInstancedBatch(containerItems, new THREE.MeshLambertMaterial({ color: 0xffffff }));

  // Tall harbor gantry cranes loading containers
  const craneMat = getPixelMaterial('solidPixel', { color: 0xf4a261 });
  for (const cx of [-0.6, 1.4]) {
    box(cx, 1.75, 3.85, 0.22, 2.5, 0.22, craneMat);
    box(cx, 2.85, 4.15, 0.2, 0.2, 1.9, craneMat);
    box(cx, 3.0, 3.85, 0.32, 0.26, 0.32, getPixelMaterial('solidPixel', { color: 0xef476f }));
  }

  // --- 4. Coastal Basalt Cliffs & Sea Rocks (Oryukdo / Igidae / Cheongsapo / Yeongdo) ---
  const rockItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; hex: number }[] = [];
  const rockHex = [0x6c757d, 0x5c6773, 0x495057, 0x8d99ae];
  const rockArcs: [number, number, number, number, number][] = [
    [2.6, 5.8, 3.0, 6.2, 22],   // Igidae / Oryukdo cliff rocks
    [13.4, 16.4, -2.6, 0.4, 24], // Cheongsapo rocky shoreline
    [-8.2, -3.2, 6.8, 9.8, 20],  // Songdo bay sea stacks
    [-2.8, 1.8, 8.8, 10.6, 24],  // Yeongdo southern cliffs
    [15.6, 17.8, -5.8, -1.6, 18] // Haedong Yonggungsa eastern cliffs
  ];
  for (const [minX, maxX, minZ, maxZ, count] of rockArcs) {
    for (let i = 0; i < count; i++) {
      const rx = minX + rand() * (maxX - minX);
      const rz = minZ + rand() * (maxZ - minZ);
      if (!isClearOfStops(rx, rz, -0.3)) continue;
      const rw = 0.4 + rand() * 0.55;
      const rh = 0.3 + rand() * 0.65;
      const rd = 0.4 + rand() * 0.55;
      rockItems.push({ x: rx, y: 0.32 + rh / 2, z: rz, sx: rw, sy: rh, sz: rd, hex: rockHex[Math.floor(rand() * rockHex.length)] });
    }
  }
  makeInstancedBatch(rockItems, new THREE.MeshLambertMaterial({ color: 0xffffff }));

  // --- 5. Extra Beach Life (Lifeguard Towers, Umbrella Rows, Volleyball Net) ---
  const whiteMat = getPixelMaterial('solidPixel', { color: 0xffffff });
  const redMat = getPixelMaterial('solidPixel', { color: 0xef476f });
  const umbrellaColors = [0xff595e, 0xffca3a, 0x4cc9f0, 0x8ac926, 0xff70a6];
  // Gwangalli umbrella row
  for (let i = 0; i < 6; i++) {
    const ux = 2.8 + i * 0.68;
    box(ux, 0.72, 0.8, 0.08, 0.44, 0.08, getPixelMaterial('wood'));
    box(ux, 0.98, 0.8, 0.52, 0.12, 0.52, getPixelMaterial('solidPixel', { color: umbrellaColors[i % umbrellaColors.length] }));
  }
  // Haeundae lifeguard tower
  box(8.1, 0.92, -0.2, 0.48, 0.8, 0.48, whiteMat);
  box(8.1, 1.4, -0.2, 0.62, 0.22, 0.62, redMat);
  // Gwangalli lifeguard tower & volleyball net
  box(6.7, 0.92, 0.4, 0.48, 0.8, 0.48, whiteMat);
  box(6.7, 1.4, 0.4, 0.62, 0.22, 0.62, redMat);
  box(3.4, 0.8, 0.25, 0.08, 0.6, 0.08, whiteMat);
  box(4.2, 0.8, 0.25, 0.08, 0.6, 0.08, whiteMat);
  box(3.8, 0.96, 0.25, 0.8, 0.22, 0.05, getPixelMaterial('solidPixel', { color: 0xffe066 }));

  // --- 6. Subway Station Entrance Canopies along Line 1, 2 & LRT ---
  const subwayStops: [number, number, number][] = [
    [-11.8, -1.8, 0x8338ec], // Gimhae LRT Airport
    [-7.8, -1.8, 0x00a86b],  // Sasang
    [1.8, -1.0, 0x00a86b],   // Jeonpo / Munhyeon
    [4.8, -1.0, 0x00a86b],   // Gwangan
    [8.2, -1.0, 0x00a86b],   // Haeundae
    [-2.4, 2.2, 0xff7b00]    // Busan Station
  ];
  for (const [sx, sz, hex] of subwayStops) {
    box(sx, 0.82, sz, 0.56, 0.48, 0.56, getPixelMaterial('solidPixel', { color: hex, emissive: hex, emissiveIntensity: 0.3 }));
    box(sx, 1.12, sz, 0.66, 0.14, 0.66, whiteMat);
  }

  // --- 7. Animated Gwangalli Waterfront Floating Lantern Sparkles ---
  const sparkleMat = getPixelMaterial('solidPixel', { color: 0xffe66d, emissive: 0xffb703, emissiveIntensity: 1.0 });
  for (let i = 0; i < 6; i++) {
    const sp = box(3.2 + i * 0.72, 0.95, 1.6 + (i % 2) * 0.4, 0.16, 0.16, 0.16, sparkleMat, false, false);
    animated.push((_dt, t) => {
      sp.position.y = 0.95 + Math.sin(t * 2.2 + i * 1.1) * 0.28;
    });
  }

  // --- 8. Kaohsiung (KHH) Extra Mini Pier Detail ---
  box(-12.2, 0.45, 9.6, 1.2, 0.2, 0.7, getPixelMaterial('wood'), false, true);
  box(-15.9, 0.72, 9.8, 0.5, 0.45, 0.5, getPixelMaterial('solidPixel', { color: 0xffb703 }));
}
