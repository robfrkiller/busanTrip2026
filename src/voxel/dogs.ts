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
  private heroPlane: THREE.Group;
  private elevatorPlatform: THREE.Group;
  private elapsed = 0;

  // Flight state for KHH <-> PUS trips
  private flying = false;
  private flightProgress = 0;
  private flightDuration = 2.6;
  private flightStart = new THREE.Vector3();
  private flightEnd = new THREE.Vector3();
  private flightDir = new THREE.Vector3();

  // Vertical elevator state for X the SKY rooftop (100F)
  private elevatorPhase: 'none' | 'approach' | 'ride' = 'none';
  private elevatorProgress = 0;
  private elevatorDuration = 2.2;
  private elevatorGoingUp = true;
  private elevatorStart = new THREE.Vector3();
  private elevatorEnd = new THREE.Vector3();
  private elevatorAfterTarget = new THREE.Vector3();
  private elevatorAfterHasTarget = false;
  public onElevatorStart?: (goingUp: boolean) => void;
  public onElevatorArrive?: () => void;
  public onRideBoard?: (ride: 'cableCar' | 'ferris' | 'capsule' | 'luge') => void;

  // Continuous joyful ride state (Songdo Cable Car, Lotte Ferris Wheel, Sky Capsule, Skyline Luge)
  private cableCarPhase: 'none' | 'approach' | 'ride' = 'none';
  private activeRideKind: 'cableCar' | 'ferris' | 'capsule' | 'luge' = 'cableCar';
  private getCableCarPos: (() => THREE.Vector3) | null = null;

  constructor() {
    this.group = new THREE.Group();
    this.corgi = {
      ...buildCorgi(),
      targetPos: new THREE.Vector3(),
      baseY: 2.5,
      jumpTimer: 0,
      spinTimer: 0,
      walkPhase: 0,
      sideOffset: new THREE.Vector3(-2.6, 0, 0.7)
    };
    this.frenchie = {
      ...buildFrenchie(),
      targetPos: new THREE.Vector3(),
      baseY: 2.5,
      jumpTimer: 0,
      spinTimer: 0,
      walkPhase: 1.5,
      sideOffset: new THREE.Vector3(2.6, 0, -0.7)
    };

    // Scale both protagonists up so they stay super clear & heroic on the gigantic 5x Busan map
    this.corgi.root.scale.setScalar(3.15);
    this.frenchie.root.scale.setScalar(3.15);

    // Cute overhead locator pins so both dogs are effortless to track from far away
    this.attachLocatorPin(this.corgi.root, 0xffa94d, 2.05);
    this.attachLocatorPin(this.frenchie.root, 0x4cc9f0, 2.2);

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

    // Rideable hero voxel airplane for airport-to-airport flights (KHH <-> PUS)
    this.heroPlane = this.buildHeroPlane();
    this.heroPlane.scale.setScalar(2.4);
    this.heroPlane.visible = false;
    this.group.add(this.heroPlane);

    // Glowing glass elevator platform for ascending/descending X the SKY tower
    this.elevatorPlatform = this.buildElevatorPlatform();
    this.elevatorPlatform.scale.setScalar(2.3);
    this.elevatorPlatform.visible = false;
    this.group.add(this.elevatorPlatform);
  }

  private buildElevatorPlatform(): THREE.Group {
    const g = new THREE.Group();
    const floor = voxel(3.2, 0.22, 1.8, 0x4cc9f0);
    floor.position.y = -0.11;
    const frameMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9 });
    const railBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 0.12), frameMat);
    railBack.position.set(0, 0.5, -0.84);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 1.8), frameMat);
    railL.position.set(-1.54, 0.5, 0);
    const railR = railL.clone();
    railR.position.x = 1.54;
    const glassBack = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.95, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.28, depthWrite: false })
    );
    glassBack.position.set(0, 0.5, -0.8);
    g.add(floor, railBack, railL, railR, glassBack);
    return g;
  }

  private attachLocatorPin(root: THREE.Group, hex: number, height: number) {
    const pin = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.92,
        depthTest: false,
        depthWrite: false
      })
    );
    pin.position.set(0, height, 0);
    pin.renderOrder = 998;
    pin.userData = { isLocatorPin: true, baseY: height };
    pin.raycast = () => {};
    root.add(pin);
  }

  private buildHeroPlane(): THREE.Group {
    const plane = new THREE.Group();
    const fuselage = voxel(1.65, 1.05, 5.2, 0xffffff);
    const stripe = voxel(1.7, 0.24, 4.9, 0x3f88c5);
    stripe.position.y = -0.1;
    const nose = voxel(1.25, 0.72, 0.8, 0x4cc9f0);
    nose.position.set(0, -0.05, 2.85);
    const wing = voxel(6.6, 0.22, 1.6, 0xffd166);
    wing.position.set(0, -0.12, 0.2);
    const tailH = voxel(2.8, 0.16, 0.85, 0x3f88c5);
    tailH.position.set(0, 0.15, -2.35);
    const tailV = voxel(0.22, 1.55, 0.95, 0xef476f);
    tailV.position.set(0, 0.85, -2.2);
    const windowStrip = voxel(1.72, 0.26, 2.8, 0x264653);
    windowStrip.position.set(0, 0.22, 0.5);
    plane.add(fuselage, stripe, nose, wing, tailH, tailV, windowStrip);
    return plane;
  }

  startCableCarRide(
    stationWorldPos: [number, number, number],
    getPos: () => THREE.Vector3,
    instant = false,
    rideKind: 'cableCar' | 'ferris' | 'capsule' | 'luge' = 'cableCar'
  ) {
    this.flying = false;
    this.elevatorPhase = 'none';
    this.heroPlane.visible = false;
    this.elevatorPlatform.visible = false;
    this.activeRideKind = rideKind;
    this.getCableCarPos = getPos;

    if (instant) {
      this.cableCarPhase = 'ride';
      const p = getPos();
      this.corgi.root.position.set(p.x - 1.85, p.y, p.z + 0.35);
      this.frenchie.root.position.set(p.x + 1.85, p.y, p.z - 0.35);
      this.triggerHappy();
      return;
    }

    // Walk to the boarding station first; hop aboard once arrived!
    const [sx, sy, sz] = stationWorldPos;
    this.cableCarPhase = 'approach';
    this.corgi.targetPos.set(sx + this.corgi.sideOffset.x, sy, sz + this.corgi.sideOffset.z);
    this.frenchie.targetPos.set(sx + this.frenchie.sideOffset.x, sy, sz + this.frenchie.sideOffset.z);
    this.corgi.baseY = sy;
    this.frenchie.baseY = sy;
  }

  stopCableCarRide() {
    this.cableCarPhase = 'none';
    this.getCableCarPos = null;
    this.corgi.bodyGroup.position.y = 0;
    this.frenchie.bodyGroup.position.y = 0;
  }

  startElevatorTo(
    shaftBottom: [number, number, number],
    shaftTop: [number, number, number],
    goingUp: boolean,
    finalGroundPos?: [number, number, number]
  ) {
    this.stopCableCarRide();
    this.flying = false;
    this.heroPlane.visible = false;
    this.elevatorPlatform.visible = false;

    if (goingUp) {
      this.elevatorStart.set(...shaftBottom);
      this.elevatorEnd.set(...shaftTop);
      this.elevatorGoingUp = true;
      this.elevatorAfterHasTarget = false;
      this.elevatorPhase = 'approach';
    } else {
      this.elevatorStart.set(...shaftTop);
      this.elevatorEnd.set(...shaftBottom);
      this.elevatorGoingUp = false;
      if (finalGroundPos) {
        this.elevatorAfterTarget.set(...finalGroundPos);
        this.elevatorAfterHasTarget = true;
      } else {
        this.elevatorAfterHasTarget = false;
      }
      // Start riding straight down from rooftop
      this.elevatorPhase = 'ride';
      this.elevatorProgress = 0;
      this.elevatorPlatform.visible = true;
      this.elevatorPlatform.position.copy(this.elevatorStart);
      this.onElevatorStart?.(false);
    }

    this.corgi.targetPos.set(this.elevatorStart.x - 0.85, this.elevatorStart.y, this.elevatorStart.z);
    this.frenchie.targetPos.set(this.elevatorStart.x + 0.85, this.elevatorStart.y, this.elevatorStart.z);
    this.corgi.baseY = this.elevatorStart.y;
    this.frenchie.baseY = this.elevatorStart.y;
  }

  setTarget(worldPos: [number, number, number], instant = false, viaPlane = false) {
    this.stopCableCarRide();
    const [x, y, z] = worldPos;
    this.corgi.targetPos.set(x + this.corgi.sideOffset.x, y, z + this.corgi.sideOffset.z);
    this.frenchie.targetPos.set(x + this.frenchie.sideOffset.x, y, z + this.frenchie.sideOffset.z);
    this.corgi.baseY = y;
    this.frenchie.baseY = y;

    if (instant) {
      this.flying = false;
      this.elevatorPhase = 'none';
      this.heroPlane.visible = false;
      this.elevatorPlatform.visible = false;
      this.corgi.root.position.copy(this.corgi.targetPos);
      this.frenchie.root.position.copy(this.frenchie.targetPos);
      this.corgi.root.rotation.z = 0;
      this.frenchie.root.rotation.z = 0;
      return;
    }

    if (viaPlane) {
      const startMid = this.corgi.root.position.clone().add(this.frenchie.root.position).multiplyScalar(0.5);
      this.flightStart.copy(startMid);
      this.flightEnd.set(x, y, z);
      this.flightProgress = 0;
      this.flying = true;
      this.elevatorPhase = 'none';
      this.elevatorPlatform.visible = false;
      this.heroPlane.visible = true;
      this.triggerHappy();
    } else {
      this.flying = false;
      this.elevatorPhase = 'none';
      this.elevatorPlatform.visible = false;
      this.heroPlane.visible = false;
      this.corgi.root.rotation.z = 0;
      this.frenchie.root.rotation.z = 0;
    }
  }

  isFlying(): boolean {
    return this.flying;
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
    world.y += 3.2;
    return world;
  }

  getClickables(): THREE.Object3D[] {
    return [this.corgi.root, this.frenchie.root];
  }

  update(dt: number) {
    this.elapsed += dt;
    if (this.flying) {
      this.updateFlight(dt);
      return;
    }
    if (this.cableCarPhase === 'ride' && this.getCableCarPos) {
      this.updateCableCarRide(dt);
      return;
    }
    if (this.elevatorPhase === 'ride') {
      this.updateElevatorRide(dt);
      return;
    }
    this.updateDog(this.corgi, dt, 16.5);
    this.updateDog(this.frenchie, dt, 15.6);

    if (this.cableCarPhase === 'approach' && this.getCableCarPos) {
      const dc = Math.hypot(
        this.corgi.targetPos.x - this.corgi.root.position.x,
        this.corgi.targetPos.z - this.corgi.root.position.z
      );
      if (dc < 1.1) {
        this.cableCarPhase = 'ride';
        this.triggerHappy();
        this.onRideBoard?.(this.activeRideKind);
      }
    }

    if (this.elevatorPhase === 'approach') {
      const dc = Math.hypot(
        this.corgi.targetPos.x - this.corgi.root.position.x,
        this.corgi.targetPos.z - this.corgi.root.position.z
      );
      if (dc < 1.0) {
        this.elevatorPhase = 'ride';
        this.elevatorProgress = 0;
        this.elevatorPlatform.visible = true;
        this.elevatorPlatform.position.copy(this.elevatorStart);
        this.onElevatorStart?.(this.elevatorGoingUp);
      }
    }
  }

  private updateCableCarRide(dt: number) {
    const p = this.getCableCarPos!();
    const happyHopA = Math.abs(Math.sin(this.elapsed * 7.5)) * 0.34;
    const happyHopB = Math.abs(Math.sin(this.elapsed * 7.5 + 1.6)) * 0.34;
    const wobble = Math.sin(this.elapsed * 5.2) * 0.14;
    const k = Math.min(1, dt * 8.5);

    // Smoothly hop onto the moving gondola without teleport snapping
    this.corgi.root.position.x = THREE.MathUtils.lerp(this.corgi.root.position.x, p.x - 1.85, k);
    this.corgi.root.position.y = THREE.MathUtils.lerp(this.corgi.root.position.y, p.y, k);
    this.corgi.root.position.z = THREE.MathUtils.lerp(this.corgi.root.position.z, p.z + 0.35, k);

    this.frenchie.root.position.x = THREE.MathUtils.lerp(this.frenchie.root.position.x, p.x + 1.85, k);
    this.frenchie.root.position.y = THREE.MathUtils.lerp(this.frenchie.root.position.y, p.y, k);
    this.frenchie.root.position.z = THREE.MathUtils.lerp(this.frenchie.root.position.z, p.z - 0.35, k);

    this.corgi.bodyGroup.position.y = happyHopA;
    this.frenchie.bodyGroup.position.y = happyHopB;
    this.corgi.bodyGroup.rotation.z = wobble;
    this.frenchie.bodyGroup.rotation.z = -wobble;
    this.corgi.root.rotation.y = Math.sin(this.elapsed * 2.1) * 0.35;
    this.frenchie.root.rotation.y = Math.cos(this.elapsed * 2.1) * 0.35;

    if (this.corgi.tail) this.corgi.tail.rotation.y = Math.sin(this.elapsed * 24) * 0.6;
    if (this.frenchie.tail) this.frenchie.tail.rotation.y = Math.sin(this.elapsed * 24) * 0.6;

    for (const child of this.corgi.root.children) {
      if (child.userData.isLocatorPin) {
        child.position.y = (child.userData.baseY as number) + Math.sin(this.elapsed * 6) * 0.16;
      }
    }
    for (const child of this.frenchie.root.children) {
      if (child.userData.isLocatorPin) {
        child.position.y = (child.userData.baseY as number) + Math.sin(this.elapsed * 6 + 1.2) * 0.16;
      }
    }
  }

  private updateElevatorRide(dt: number) {
    this.elevatorProgress = Math.min(1, this.elevatorProgress + dt / this.elevatorDuration);
    const t = this.elevatorProgress;
    // Smooth elevator ease-in-out
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const x = THREE.MathUtils.lerp(this.elevatorStart.x, this.elevatorEnd.x, ease);
    const y = THREE.MathUtils.lerp(this.elevatorStart.y, this.elevatorEnd.y, ease);
    const z = THREE.MathUtils.lerp(this.elevatorStart.z, this.elevatorEnd.z, ease);

    this.elevatorPlatform.position.set(x, y, z);
    this.corgi.root.position.set(x - 1.9, y, z);
    this.frenchie.root.position.set(x + 1.9, y, z);
    this.corgi.root.rotation.set(0, 0, 0);
    this.frenchie.root.rotation.set(0, 0, 0);
    this.corgi.baseY = y;
    this.frenchie.baseY = y;

    if (this.corgi.tail) this.corgi.tail.rotation.y = Math.sin(this.elapsed * 16) * 0.45;
    if (this.frenchie.tail) this.frenchie.tail.rotation.y = Math.sin(this.elapsed * 16) * 0.45;

    if (this.elevatorProgress >= 1) {
      this.elevatorPhase = 'none';
      this.elevatorPlatform.visible = false;
      this.triggerHappy();
      this.onElevatorArrive?.();
      if (this.elevatorAfterHasTarget) {
        const tx = this.elevatorAfterTarget.x;
        const ty = this.elevatorAfterTarget.y;
        const tz = this.elevatorAfterTarget.z;
        this.corgi.targetPos.set(tx + this.corgi.sideOffset.x, ty, tz + this.corgi.sideOffset.z);
        this.frenchie.targetPos.set(tx + this.frenchie.sideOffset.x, ty, tz + this.frenchie.sideOffset.z);
        this.corgi.baseY = ty;
        this.frenchie.baseY = ty;
        this.elevatorAfterHasTarget = false;
      } else {
        // Stay happily on the X the SKY rooftop observation deck!
        this.corgi.targetPos.set(this.elevatorEnd.x - 0.85, this.elevatorEnd.y, this.elevatorEnd.z);
        this.frenchie.targetPos.set(this.elevatorEnd.x + 0.85, this.elevatorEnd.y, this.elevatorEnd.z);
      }
    }
  }

  private updateFlight(dt: number) {
    this.flightProgress = Math.min(1, this.flightProgress + dt / this.flightDuration);
    // Smooth ease-in-out
    const t = this.flightProgress;
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const px = THREE.MathUtils.lerp(this.flightStart.x, this.flightEnd.x, ease);
    const pz = THREE.MathUtils.lerp(this.flightStart.z, this.flightEnd.z, ease);
    const arcHeight = Math.sin(ease * Math.PI) * 28.0;
    const py = THREE.MathUtils.lerp(this.flightStart.y, this.flightEnd.y, ease) + arcHeight + 1.8;

    this.flightDir.subVectors(this.flightEnd, this.flightStart);
    const yaw = Math.atan2(this.flightDir.x, this.flightDir.z);
    const pitch = Math.cos(ease * Math.PI) * 0.28;

    this.heroPlane.position.set(px, py, pz);
    this.heroPlane.rotation.set(-pitch, yaw, 0);

    // Seat both dogs proudly on the wings/fuselage roof riding the plane!
    const forward = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

    this.corgi.root.position.copy(this.heroPlane.position).addScaledVector(right, -1.9).addScaledVector(forward, 0.85);
    this.corgi.root.position.y += 1.25;
    this.corgi.root.rotation.set(0, yaw, 0);

    this.frenchie.root.position.copy(this.heroPlane.position).addScaledVector(right, 1.9).addScaledVector(forward, -0.85);
    this.frenchie.root.position.y += 1.25;
    this.frenchie.root.rotation.set(0, yaw, 0);

    if (this.corgi.tail) this.corgi.tail.rotation.y = Math.sin(this.elapsed * 20) * 0.5;
    if (this.frenchie.tail) this.frenchie.tail.rotation.y = Math.sin(this.elapsed * 20) * 0.5;

    if (this.flightProgress >= 1) {
      this.flying = false;
      this.heroPlane.visible = false;
      this.corgi.root.position.copy(this.corgi.targetPos);
      this.frenchie.root.position.copy(this.frenchie.targetPos);
      this.triggerHappy();
    }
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

    // Gently bob overhead locator pin
    for (const child of dog.root.children) {
      if (child.userData.isLocatorPin) {
        child.position.y = (child.userData.baseY as number) + Math.sin(this.elapsed * 4.2 + (dog.id === 'corgi' ? 0 : 1.4)) * 0.14;
        child.rotation.y = this.elapsed * 2.2;
      }
    }
  }

  private lerpAngle(a: number, b: number, t: number) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }
}
