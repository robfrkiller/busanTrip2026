import * as THREE from 'three';
import { getPixelMaterial } from './textures';

export interface DetailContext {
  group: THREE.Group;
  animated: ((dt: number, elapsed: number) => void)[];
  box: (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material | THREE.Material[],
    castShadow?: boolean,
    receiveShadow?: boolean
  ) => THREE.Mesh;
  building: (
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    wallColor: number,
    roofColor: number,
    baseY?: number,
    withWindows?: boolean
  ) => void;
}

export interface DetailResult {
  ferrisPod: THREE.Object3D;
  lugeCart: THREE.Object3D;
}

/**
 * Adds 200% extra handcrafted Busan voxel diorama details:
 * - Animated moving cars, buses, yachts, seagulls, Ferris wheel & Luge carts
 * - Marine City & Centum City skylines, Nakdong River bridges
 * - Haedong Yonggungsa cliff temple, Songdo Skywalk, BIFF/Kkangtong night market
 * - Airport jetbridge, blinking control tower, beach surfboards, flower meadows
 */
export function populateExtraBusanDetails(ctx: DetailContext): DetailResult {
  const { group, animated, box, building } = ctx;
  const stoneMat = getPixelMaterial('stone');
  const woodMat = getPixelMaterial('wood');
  const glassMat = getPixelMaterial('glass', { emissive: 0x3b82f6, emissiveIntensity: 0.22 });
  const roadMat = getPixelMaterial('road');
  const whiteMat = getPixelMaterial('solidPixel', { color: 0xf8f9fa });
  const redGlow = getPixelMaterial('solidPixel', { color: 0xff4d6d, emissive: 0xff1e4d, emissiveIntensity: 1.0 });
  const warmGlow = getPixelMaterial('solidPixel', { color: 0xffe08a, emissive: 0xffb703, emissiveIntensity: 0.95 });
  const cyanGlow = getPixelMaterial('solidPixel', { color: 0x80ffdb, emissive: 0x48bfe3, emissiveIntensity: 0.85 });

  // --- 1. Gimhae Airport Extra Details (Jetbridge, blinking beacon, approach lights, Nakdong bridge) ---
  // Blinking red aviation beacon on control tower
  const towerBeacon = box(-14.8, 4.9, -0.8, 0.28, 0.28, 0.28, redGlow, false, false);
  animated.push((_dt, t) => {
    towerBeacon.visible = Math.sin(t * 5.0) > -0.2;
  });
  // Jetbridge connecting terminal to apron
  box(-13.0, 1.05, -2.2, 1.1, 0.45, 0.48, whiteMat);
  // Runway edge approach lights
  for (let i = 0; i < 6; i++) {
    const lz = -6.2 + i * 1.1;
    box(-14.7, 0.62, lz, 0.14, 0.14, 0.14, warmGlow, false, false);
    box(-12.5, 0.62, lz, 0.14, 0.14, 0.14, warmGlow, false, false);
  }
  // Mini luggage cart near terminal
  box(-11.4, 0.68, -0.8, 0.55, 0.28, 0.36, getPixelMaterial('solidPixel', { color: 0xffd166 }));
  box(-11.4, 0.9, -0.8, 0.36, 0.22, 0.28, getPixelMaterial('solidPixel', { color: 0xef476f }));

  // Nakdong River road bridges connecting West Busan Airport <-> Sasang/Seomyeon
  const roadDeck = getPixelMaterial('solidPixel', { color: 0x5c6773 });
  box(-10.3, 0.72, -3.8, 3.6, 0.22, 0.8, roadDeck);
  box(-10.3, 0.72, -0.2, 3.6, 0.22, 0.8, roadDeck);
  for (const bz of [-3.8, -0.2]) {
    box(-10.3, 1.25, bz, 0.22, 1.0, 0.92, stoneMat);
  }

  // --- 2. Dense City Skylines: Centum City, Marine City, Seomyeon & Busan Station ---
  // Centum City (Shinsegae area west of Haeundae)
  building(6.6, -3.6, 1.6, 3.8, 1.4, 0xcbd5e1, 0x3b82f6);
  building(5.2, -3.9, 1.4, 2.8, 1.2, 0xe2e8f0, 0x60a5fa);
  box(7.8, 2.2, -4.4, 1.3, 3.4, 1.3, glassMat);

  // Marine City luxury skyscraper cluster near Dongbaek Island
  const mcHeights: [number, number, number, number, number][] = [
    [7.2, -2.0, 0.95, 5.4, 0.95],
    [8.1, -1.7, 0.9, 4.6, 0.9],
    [6.5, -1.4, 0.85, 3.8, 0.85]
  ];
  for (const [x, z, w, h, d] of mcHeights) {
    box(x, 0.5 + h / 2, z, w, h, d, glassMat);
    box(x, 0.5 + h + 0.14, z, w + 0.08, 0.2, d + 0.08, cyanGlow, false, false);
  }

  // Seomyeon dense surrounding blocks & rooftop details
  const smBlocks: [number, number, number, number, number, number, number][] = [
    [-6.6, -1.4, 1.3, 2.2, 1.2, 0xdbeafe, 0x4cc9f0],
    [-6.3, -3.6, 1.5, 3.2, 1.3, 0xf1f5f9, 0x64748b],
    [-4.1, -4.8, 1.6, 2.6, 1.2, 0xfde68a, 0xf97316],
    [0.9, -3.2, 1.4, 2.4, 1.2, 0xfce7f3, 0xec4899],
    [2.6, -2.2, 1.3, 2.0, 1.2, 0xe0f2fe, 0x0ea5e9],
    [-0.9, 0.6, 1.2, 1.8, 1.1, 0xf3e8ff, 0x9333ea]
  ];
  for (const [x, z, w, h, d, wall, roof] of smBlocks) {
    building(x, z, w, h, d, wall, roof, 0.5, true);
    // Cute tiny rooftop AC unit
    box(x + 0.2, 0.5 + h + 0.6, z - 0.15, 0.3, 0.24, 0.28, stoneMat);
  }

  // Main arterial roads + crosswalk stripes
  box(-2.2, 0.52, -0.5, 8.8, 0.06, 0.9, roadMat, false, true);
  box(5.0, 0.52, -0.6, 4.4, 0.06, 0.72, roadMat, false, true);
  box(9.6, 0.52, -0.8, 4.0, 0.06, 0.72, roadMat, false, true);
  for (let i = 0; i < 4; i++) {
    box(-2.4 + i * 0.22, 0.56, -0.5, 0.12, 0.04, 0.75, whiteMat, false, true);
  }

  // --- 3. Animated Tiny Voxel Cars & Buses on Roads & Gwangan Bridge! ---
  const makeCar = (
    x: number,
    y: number,
    z: number,
    color: number,
    axis: 'x' | 'z',
    range: number,
    speed: number,
    isBus = false
  ) => {
    const car = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(isBus ? 0.92 : 0.58, isBus ? 0.4 : 0.26, isBus ? 0.38 : 0.32),
      getPixelMaterial('solidPixel', { color })
    );
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(isBus ? 0.7 : 0.32, isBus ? 0.12 : 0.18, isBus ? 0.34 : 0.28),
      whiteMat
    );
    roof.position.y = isBus ? 0.22 : 0.18;
    car.add(body, roof);
    car.position.set(x, y, z);
    group.add(car);
    animated.push((_dt, t) => {
      const offset = Math.sin(t * speed + x * 0.7) * range;
      if (axis === 'x') car.position.x = x + offset;
      else car.position.z = z + offset;
    });
  };

  makeCar(-2.0, 0.72, -0.5, 0xff595e, 'x', 3.4, 0.95);
  makeCar(-2.0, 0.72, -0.25, 0x1982c4, 'x', 3.2, -0.75, true);
  makeCar(6.6, 1.82, 2.28, 0xffca3a, 'x', 2.8, 1.05);
  makeCar(6.6, 1.82, 2.55, 0x8ac926, 'x', 2.6, -0.85, true);
  makeCar(9.6, 0.72, -0.8, 0xff70a6, 'x', 1.4, 1.1);

  // --- 4. Lotte World Animated Ferris Wheel + Haedong Yonggungsa Cliff Temple ---
  // Ferris Wheel right behind Lotte World castle
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(16.6, 3.0, -4.4);
  const rimMat = getPixelMaterial('solidPixel', { color: 0xf8f9fa });
  const podColors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x9b72cf, 0xff70a6, 0x4cc9f0, 0xf77f00];
  let firstFerrisPod!: THREE.Object3D;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const gx = Math.cos(angle) * 1.45;
    const gy = Math.sin(angle) * 1.45;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), rimMat);
    spoke.position.set(gx * 0.5, gy * 0.5, 0);
    spoke.rotation.z = angle + Math.PI / 2;
    wheelPivot.add(spoke);
    const pod = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      getPixelMaterial('solidPixel', { color: podColors[i], emissive: podColors[i], emissiveIntensity: 0.35 })
    );
    pod.position.set(gx, gy, 0);
    wheelPivot.add(pod);
    if (i === 0) firstFerrisPod = pod;
  }
  group.add(wheelPivot);
  // Wheel support legs
  box(16.6, 1.75, -4.8, 0.25, 2.6, 0.25, stoneMat);
  box(16.6, 1.75, -4.0, 0.25, 2.6, 0.25, stoneMat);
  animated.push((_dt, t) => {
    wheelPivot.rotation.z = t * 0.65;
  });

  // --- 4b. Recognizable 3D Minecraft Skyline Luge Slide (溜滑梯)! ---
  const slideGroup = new THREE.Group();
  const railYellow = getPixelMaterial('solidPixel', { color: 0xffd166 });
  const chuteTeal = getPixelMaterial('solidPixel', { color: 0x2ec4b6, emissive: 0x0ea5e9, emissiveIntensity: 0.18 });
  const railCoral = getPixelMaterial('solidPixel', { color: 0xff6b6b });

  // Starting tower platform (north end)
  box(13.6, 1.45, -7.8, 1.9, 1.9, 1.5, woodMat);
  box(13.6, 2.45, -7.8, 2.1, 0.22, 1.7, railYellow);
  // Ladder rungs on the back of the tower
  for (let r = 0; r < 4; r++) {
    box(13.6, 0.8 + r * 0.45, -8.58, 0.9, 0.1, 0.12, railCoral);
  }
  // Cute canopy awning over top platform
  box(12.8, 3.05, -7.8, 0.14, 1.2, 0.14, whiteMat);
  box(14.4, 3.05, -7.8, 0.14, 1.2, 0.14, whiteMat);
  box(13.6, 3.65, -7.8, 2.1, 0.22, 1.6, railCoral);

  // Tilted voxel slide chute + raised side rails!
  const slideTop = new THREE.Vector3(13.6, 2.38, -7.05);
  const slideBot = new THREE.Vector3(13.6, 0.68, -4.65);
  const slideLen = slideTop.distanceTo(slideBot);
  const slidePitch = Math.atan2(slideTop.y - slideBot.y, slideBot.z - slideTop.z);

  const chute = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, slideLen), chuteTeal);
  chute.position.copy(slideTop).add(slideBot).multiplyScalar(0.5);
  chute.rotation.x = slidePitch;
  chute.castShadow = true;
  chute.receiveShadow = true;
  slideGroup.add(chute);

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, slideLen), railYellow);
  sideL.position.set(chute.position.x - 0.72, chute.position.y + 0.22, chute.position.z);
  sideL.rotation.x = slidePitch;
  sideL.castShadow = true;
  slideGroup.add(sideL);

  const sideR = sideL.clone();
  sideR.position.x = chute.position.x + 0.72;
  slideGroup.add(sideR);

  // Bottom soft landing pad
  box(13.6, 0.56, -4.45, 2.0, 0.14, 0.9, railCoral, false, true);
  // Slide support legs
  box(13.0, 1.05, -6.2, 0.16, 1.15, 0.16, stoneMat);
  box(14.2, 1.05, -6.2, 0.16, 1.15, 0.16, stoneMat);
  group.add(slideGroup);

  // Animated Luge carts sliding cleanly down the tilted 3D chute!
  const lugeCartA = box(13.6, 2.5, -7.0, 0.42, 0.24, 0.58, getPixelMaterial('solidPixel', { color: 0xff595e }));
  const lugeCartB = box(13.6, 2.5, -7.0, 0.42, 0.24, 0.58, getPixelMaterial('solidPixel', { color: 0xffd166 }));
  animated.push((_dt, t) => {
    const p1 = (t * 0.52) % 1;
    const p2 = (t * 0.52 + 0.5) % 1;
    // Slight gravity acceleration curve for realistic slide rush!
    const e1 = p1 * p1;
    const e2 = p2 * p2;
    lugeCartA.position.lerpVectors(slideTop, slideBot, e1);
    lugeCartA.position.y += 0.2;
    lugeCartA.rotation.x = slidePitch;

    lugeCartB.position.lerpVectors(slideTop, slideBot, e2);
    lugeCartB.position.y += 0.2;
    lugeCartB.rotation.x = slidePitch;
  });

  // Haedong Yonggungsa seaside pagoda temple (east cliff rocks!)
  box(17.1, 0.55, -2.5, 1.8, 0.75, 1.6, stoneMat);
  box(17.1, 1.25, -2.5, 1.1, 0.65, 1.0, getPixelMaterial('solidPixel', { color: 0xffe8d6 }));
  box(17.1, 1.65, -2.5, 1.45, 0.22, 1.35, getPixelMaterial('solidPixel', { color: 0x2a9d8f }));
  box(17.1, 1.98, -2.5, 0.75, 0.45, 0.75, getPixelMaterial('solidPixel', { color: 0xd62828 }));
  box(17.1, 2.28, -2.5, 1.05, 0.18, 1.05, getPixelMaterial('solidPixel', { color: 0x2a9d8f }));

  // Haeundae Traditional Market colorful stalls & Dalmaji Hill pavilion
  const stallColors = [0xff595e, 0xffca3a, 0x4cc9f0, 0x8ac926];
  for (let i = 0; i < 4; i++) {
    box(8.8 + i * 0.75, 0.82, -3.2, 0.62, 0.64, 0.62, getPixelMaterial('solidPixel', { color: stallColors[i] }));
  }
  // Dalmaji Hill wooden pavilion
  box(12.2, 1.2, -3.8, 1.1, 0.8, 1.1, woodMat);
  box(12.2, 1.72, -3.8, 1.5, 0.26, 1.5, getPixelMaterial('solidPixel', { color: 0x3a5a40 }));

  // --- 5. BIFF Square, Bupyeong Night Market Lanterns & Songdo Skywalk ---
  // Glowing lantern string above Nampo/Bupyeong market street
  for (let i = 0; i < 5; i++) {
    const lx = -4.8 + i * 0.52;
    const lantern = box(lx, 1.9, 3.6, 0.2, 0.24, 0.2, i % 2 === 0 ? redGlow : warmGlow, false, false);
    animated.push((_dt, t) => {
      lantern.position.y = 1.9 + Math.sin(t * 2.5 + i) * 0.06;
    });
  }

  // Songdo curving turquoise Skywalk extending out over Songdo Bay
  const skywalkMat = getPixelMaterial('solidPixel', { color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.25 });
  box(-3.6, 0.56, 8.6, 0.5, 0.14, 1.8, skywalkMat, false, true);
  box(-3.1, 0.56, 9.5, 1.4, 0.14, 0.5, skywalkMat, false, true);
  // Yeongdo southern tip mini lighthouse
  box(-1.8, 1.1, 10.0, 0.36, 1.2, 0.36, whiteMat);
  box(-1.8, 1.8, 10.0, 0.3, 0.24, 0.3, warmGlow, false, false);
  // Huinnyeoul Coastal Tunnel rock arch
  box(-2.4, 0.85, 8.8, 0.75, 0.7, 0.55, stoneMat);

  // Extra Gamcheon pastel houses climbing up the north/west hillside (keep south overlook plaza wide open!)
  const extraGamcheon: [number, number, number][] = [
    [-9.2, 4.2, 0xffe066],
    [-8.8, 2.2, 0x9b72cf],
    [-5.1, 2.6, 0x56cfe1]
  ];
  for (const [x, z, c] of extraGamcheon) {
    building(x, z, 0.95, 1.3, 0.9, c, 0x3b82f6, 1.0, false);
  }

  // --- 6. Yacht Marina sails, Beach Surfboards & Circling Seagulls ---
  const makeYacht = (x: number, z: number, range: number, speed: number) => {
    const y = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.2, 0.42), whiteMat);
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.42), whiteMat);
    sail.position.set(0.05, 0.55, 0);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), redGlow);
    flag.position.set(0.12, 0.92, 0);
    y.add(hull, sail, flag);
    y.position.set(x, 0.45, z);
    group.add(y);
    animated.push((_dt, t) => {
      y.position.x = x + Math.sin(t * speed) * range;
      y.rotation.z = Math.sin(t * 2.0 + x) * 0.08;
    });
  };
  makeYacht(7.8, 3.6, 1.5, 0.48);
  makeYacht(12.2, 2.6, 1.8, 0.36);

  // Cute surfboards planted on Haeundae & Gwangalli beaches
  box(4.7, 0.72, 0.42, 0.16, 0.48, 0.08, getPixelMaterial('solidPixel', { color: 0xff70a6 }));
  box(10.1, 0.72, -0.1, 0.16, 0.48, 0.08, getPixelMaterial('solidPixel', { color: 0x06d6a0 }));
  box(10.4, 0.72, -0.05, 0.16, 0.48, 0.08, getPixelMaterial('solidPixel', { color: 0xffd166 }));

  // Animated circling white voxel seagulls above Gwangalli & Haeundae!
  for (let i = 0; i < 6; i++) {
    const bird = new THREE.Group();
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.12), whiteMat);
    wingL.position.x = -0.15;
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.12), whiteMat);
    wingR.position.x = 0.15;
    bird.add(wingL, wingR);
    const cx = 4.5 + i * 1.4;
    const cz = 1.6 + (i % 3) * 1.1;
    const cy = 4.6 + (i % 2) * 1.4;
    group.add(bird);
    animated.push((_dt, t) => {
      const a = t * (0.65 + i * 0.08) + i * 1.4;
      bird.position.set(cx + Math.cos(a) * 1.8, cy + Math.sin(a * 2) * 0.25, cz + Math.sin(a) * 1.5);
      bird.rotation.y = -a;
      const flap = Math.sin(t * 9 + i) * 0.42;
      wingL.rotation.z = flap;
      wingR.rotation.z = -flap;
    });
  }

  // --- 7. Minecraft Wildflower Meadows across mountains & parks ---
  const flowerColors = [0xff4d6d, 0xffd166, 0x56cfe1, 0xffffff, 0xff9f1c];
  const flowerCoords: [number, number][] = [
    [-6.2, -7.2], [-5.6, -7.5], [-4.8, -7.9], [-2.2, -8.1], [-1.4, -7.8],
    [1.6, -4.1], [2.4, -4.1], [3.2, -4.6], [8.8, -6.2], [9.4, -5.8],
    [11.2, -7.2], [11.8, -6.8], [-12.2, 2.2], [-12.8, 1.8], [-9.2, -3.2]
  ];
  flowerCoords.forEach(([fx, fz], idx) => {
    const fMat = getPixelMaterial('solidPixel', { color: flowerColors[idx % flowerColors.length] });
    box(fx, 0.59, fz, 0.16, 0.18, 0.16, fMat, false, false);
    box(fx + 0.24, 0.59, fz + 0.18, 0.14, 0.16, 0.14, getPixelMaterial('solidPixel', { color: 0x52b788 }), false, false);
  });

  return { ferrisPod: firstFerrisPod, lugeCart: lugeCartA };
}
