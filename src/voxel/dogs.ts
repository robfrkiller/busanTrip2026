import * as THREE from 'three';

export type DogId = 'corgi' | 'frenchie';

interface DogRig {
  id: DogId;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  tail?: THREE.Mesh;
  legs: THREE.Mesh[];
  targetPos: THREE.Vector3;
  baseY: number;
  jumpTimer: number;
  spinTimer: number;
  walkPhase: number;
  sideOffset: THREE.Vector3;
}

function voxel(w: number, h: number, d: number, color: number): THREE.Mesh {
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildCorgi(): Omit<DogRig, 'targetPos' | 'baseY' | 'jumpTimer' | 'spinTimer' | 'walkPhase' | 'sideOffset'> {
  const root = new THREE.Group();
  root.userData = { kind: 'dog', dogId: 'corgi' as DogId };
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const orange = 0xe58b3b;
  const darkOrange = 0xc96e25;
  const cream = 0xfff7e8;
  const nose = 0x262121;
  const blush = 0xff9b9b;

  // Plump loaf body!
  const torso = voxel(0.95, 0.72, 1.38, orange);
  torso.position.set(0, 0.62, 0);
  bodyGroup.add(torso);

  // Fluffy white belly & chest
  const belly = voxel(0.82, 0.34, 1.18, cream);
  belly.position.set(0, 0.42, 0.14);
  bodyGroup.add(belly);

  // Iconic chunky white corgi butt
  const butt = voxel(0.88, 0.56, 0.3, cream);
  butt.position.set(0, 0.56, -0.66);
  bodyGroup.add(butt);

  // Tiny wagging tail nub
  const tail = voxel(0.24, 0.24, 0.28, orange);
  tail.position.set(0, 0.86, -0.78);
  bodyGroup.add(tail);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.96, 0.68);
  bodyGroup.add(headGroup);

  const skull = voxel(0.86, 0.72, 0.72, orange);
  headGroup.add(skull);

  // White snout & blaze
  const blaze = voxel(0.24, 0.46, 0.12, cream);
  blaze.position.set(0, 0.02, 0.36);
  headGroup.add(blaze);

  const snout = voxel(0.42, 0.28, 0.3, cream);
  snout.position.set(0, -0.14, 0.44);
  headGroup.add(snout);

  const noseTip = voxel(0.16, 0.12, 0.08, nose);
  noseTip.position.set(0, -0.06, 0.6);
  headGroup.add(noseTip);

  // Eyes
  const eyeL = voxel(0.12, 0.14, 0.06, nose);
  eyeL.position.set(-0.24, 0.08, 0.37);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.24;
  headGroup.add(eyeL, eyeR);

  // Cheeks
  const cL = voxel(0.12, 0.08, 0.04, blush);
  cL.position.set(-0.32, -0.08, 0.37);
  const cR = cL.clone();
  cR.position.x = 0.32;
  headGroup.add(cL, cR);

  // Big pointy corgi ears
  const earL = voxel(0.28, 0.42, 0.16, darkOrange);
  earL.position.set(-0.32, 0.48, 0.02);
  earL.rotation.z = 0.22;
  const earR = voxel(0.28, 0.42, 0.16, darkOrange);
  earR.position.set(0.32, 0.48, 0.02);
  earR.rotation.z = -0.22;
  headGroup.add(earL, earR);

  // Short stubby legs
  const legs: THREE.Mesh[] = [];
  const legCoords: [number, number][] = [
    [-0.28, 0.42],
    [0.28, 0.42],
    [-0.28, -0.44],
    [0.28, -0.44]
  ];
  for (const [lx, lz] of legCoords) {
    const leg = voxel(0.24, 0.32, 0.24, cream);
    leg.position.set(lx, 0.18, lz);
    bodyGroup.add(leg);
    legs.push(leg);
  }

  root.traverse((obj) => {
    obj.userData = { kind: 'dog', dogId: 'corgi' as DogId };
  });

  return { id: 'corgi', root, bodyGroup, headGroup, tail, legs };
}

function buildFrenchie(): Omit<DogRig, 'targetPos' | 'baseY' | 'jumpTimer' | 'spinTimer' | 'walkPhase' | 'sideOffset'> {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const white = 0xfaf7f2;
  const cream = 0xefe9dd;
  const earInner = 0xebb5b5;
  const nose = 0x262121;
  const collar = 0x4cc9f0;

  // Compact chubby frenchie body
  const torso = voxel(0.86, 0.72, 0.96, white);
  torso.position.set(0, 0.68, 0);
  bodyGroup.add(torso);

  // Cute sky-blue collar
  const neck = voxel(0.76, 0.14, 0.28, collar);
  neck.position.set(0, 0.92, 0.38);
  bodyGroup.add(neck);

  // Tiny stubby tail
  const tail = voxel(0.18, 0.18, 0.16, cream);
  tail.position.set(0, 0.78, -0.52);
  bodyGroup.add(tail);

  // Big round flat-faced head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.12, 0.42);
  bodyGroup.add(headGroup);

  const skull = voxel(0.92, 0.78, 0.7, white);
  headGroup.add(skull);

  const muzzle = voxel(0.56, 0.32, 0.22, cream);
  muzzle.position.set(0, -0.14, 0.38);
  headGroup.add(muzzle);

  const noseTip = voxel(0.22, 0.14, 0.08, nose);
  noseTip.position.set(0, -0.06, 0.5);
  headGroup.add(noseTip);

  // Round dark eyes
  const eyeL = voxel(0.15, 0.16, 0.06, nose);
  eyeL.position.set(-0.24, 0.08, 0.36);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.24;
  headGroup.add(eyeL, eyeR);

  // Iconic Frenchie bat ears!
  const earL = voxel(0.32, 0.52, 0.16, white);
  earL.position.set(-0.34, 0.56, 0);
  earL.rotation.z = 0.12;
  const earR = voxel(0.32, 0.52, 0.16, white);
  earR.position.set(0.34, 0.56, 0);
  earR.rotation.z = -0.12;
  const inL = voxel(0.18, 0.34, 0.06, earInner);
  inL.position.set(-0.34, 0.54, 0.08);
  inL.rotation.z = 0.12;
  const inR = voxel(0.18, 0.34, 0.06, earInner);
  inR.position.set(0.34, 0.54, 0.08);
  inR.rotation.z = -0.12;
  headGroup.add(earL, earR, inL, inR);

  // Legs
  const legs: THREE.Mesh[] = [];
  const legCoords: [number, number][] = [
    [-0.26, 0.28],
    [0.26, 0.28],
    [-0.26, -0.3],
    [0.26, -0.3]
  ];
  for (const [lx, lz] of legCoords) {
    const leg = voxel(0.24, 0.38, 0.24, cream);
    leg.position.set(lx, 0.2, lz);
    bodyGroup.add(leg);
    legs.push(leg);
  }

  root.traverse((obj) => {
    obj.userData = { kind: 'dog', dogId: 'frenchie' as DogId };
  });

  return { id: 'frenchie', root, bodyGroup, headGroup, tail, legs };
}

export class DogDuo {
  public group: THREE.Group;
  private corgi: DogRig;
  private frenchie: DogRig;
  private elapsed = 0;

  constructor() {
    this.group = new THREE.Group();
    this.corgi = {
      ...buildCorgi(),
      targetPos: new THREE.Vector3(),
      baseY: 0.75,
      jumpTimer: 0,
      spinTimer: 0,
      walkPhase: 0,
      sideOffset: new THREE.Vector3(-1.18, 0, 0.35)
    };
    this.frenchie = {
      ...buildFrenchie(),
      targetPos: new THREE.Vector3(),
      baseY: 0.75,
      jumpTimer: 0,
      spinTimer: 0,
      walkPhase: 1.5,
      sideOffset: new THREE.Vector3(1.18, 0, -0.35)
    };

    // Scale both protagonists up so they are super clear & heroic against the expanded Busan map
    this.corgi.root.scale.setScalar(1.42);
    this.frenchie.root.scale.setScalar(1.42);

    // Subtle glowing underfoot halo rings so the dogs are always easy to spot!
    const corgiHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.86, 16),
      new THREE.MeshBasicMaterial({ color: 0xffa94d, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    corgiHalo.rotation.x = -Math.PI / 2;
    corgiHalo.position.y = 0.04;
    this.corgi.root.add(corgiHalo);

    const frenchieHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.86, 16),
      new THREE.MeshBasicMaterial({ color: 0x4cc9f0, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    frenchieHalo.rotation.x = -Math.PI / 2;
    frenchieHalo.position.y = 0.04;
    this.frenchie.root.add(frenchieHalo);

    this.group.add(this.corgi.root, this.frenchie.root);
  }

  setTarget(worldPos: [number, number, number], instant = false) {
    const [x, y, z] = worldPos;
    this.corgi.targetPos.set(x + this.corgi.sideOffset.x, y, z + this.corgi.sideOffset.z);
    this.frenchie.targetPos.set(x + this.frenchie.sideOffset.x, y, z + this.frenchie.sideOffset.z);
    this.corgi.baseY = y;
    this.frenchie.baseY = y;

    if (instant) {
      this.corgi.root.position.copy(this.corgi.targetPos);
      this.frenchie.root.position.copy(this.frenchie.targetPos);
    }
  }

  triggerHappy(id?: DogId) {
    const list = id === 'corgi' ? [this.corgi] : id === 'frenchie' ? [this.frenchie] : [this.corgi, this.frenchie];
    for (const d of list) {
      d.jumpTimer = 0.65;
      d.spinTimer = 0.65;
    }
  }

  getHeadWorldPosition(id: DogId): THREE.Vector3 {
    const rig = id === 'corgi' ? this.corgi : this.frenchie;
    const world = new THREE.Vector3();
    rig.headGroup.getWorldPosition(world);
    world.y += 1.45;
    return world;
  }

  getClickables(): THREE.Object3D[] {
    return [this.corgi.root, this.frenchie.root];
  }

  update(dt: number) {
    this.elapsed += dt;
    this.updateDog(this.corgi, dt, 4.4);
    this.updateDog(this.frenchie, dt, 4.1);
  }

  private updateDog(dog: DogRig, dt: number, speed: number) {
    const cur = dog.root.position;
    const dx = dog.targetPos.x - cur.x;
    const dz = dog.targetPos.z - cur.z;
    const dist = Math.hypot(dx, dz);

    let jumpOffset = 0;
    if (dog.jumpTimer > 0) {
      dog.jumpTimer = Math.max(0, dog.jumpTimer - dt);
      const p = dog.jumpTimer / 0.65;
      jumpOffset = Math.sin(p * Math.PI) * 1.15;
    }

    if (dist > 0.08) {
      const step = Math.min(dist, speed * dt);
      cur.x += (dx / dist) * step;
      cur.z += (dz / dist) * step;
      const targetAngle = Math.atan2(dx, dz);
      dog.root.rotation.y = this.lerpAngle(dog.root.rotation.y, targetAngle, Math.min(1, dt * 10));

      dog.walkPhase += dt * 14;
      const swing = Math.sin(dog.walkPhase) * 0.55;
      dog.legs[0].rotation.x = swing;
      dog.legs[1].rotation.x = -swing;
      dog.legs[2].rotation.x = -swing;
      dog.legs[3].rotation.x = swing;
      dog.bodyGroup.position.y = Math.abs(Math.sin(dog.walkPhase)) * 0.14 + jumpOffset;
      dog.bodyGroup.rotation.z = Math.sin(dog.walkPhase) * 0.08;
      dog.headGroup.rotation.z = THREE.MathUtils.lerp(dog.headGroup.rotation.z, 0, dt * 8);
    } else {
      // Idle cute breathing & slight tilt
      for (const leg of dog.legs) leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, dt * 10);
      dog.bodyGroup.position.y = Math.sin(this.elapsed * 3.2 + (dog.id === 'corgi' ? 0 : 1.2)) * 0.04 + jumpOffset;
      dog.bodyGroup.rotation.z = THREE.MathUtils.lerp(dog.bodyGroup.rotation.z, 0, dt * 8);
      dog.headGroup.rotation.z = Math.sin(this.elapsed * 2.1 + (dog.id === 'corgi' ? 0 : 2)) * 0.09;
    }

    cur.y = THREE.MathUtils.lerp(cur.y, dog.baseY, Math.min(1, dt * 8));

    if (dog.tail) {
      dog.tail.rotation.y = Math.sin(this.elapsed * (dog.jumpTimer > 0 ? 22 : 10)) * 0.45;
    }

    if (dog.spinTimer > 0) {
      dog.spinTimer = Math.max(0, dog.spinTimer - dt);
      dog.root.rotation.y += dt * Math.PI * 3.1;
    }
  }

  private lerpAngle(a: number, b: number, t: number) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }
}
