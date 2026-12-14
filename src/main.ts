import './style.css';
import { SoundEngine, type AmbientMood } from './audio/sfx';
import { ITINERARY } from './data/itinerary';
import { RealMapController } from './map/realMap';
import { Hud } from './ui/hud';
import type { DogId } from './voxel/dogs';
import { SceneManager } from './voxel/sceneManager';

const container = document.getElementById('canvas-container')!;
const realMapContainer = document.getElementById('real-map-container')!;
const bubbleLayer = document.getElementById('bubble-layer')!;
const hudRoot = document.getElementById('hud-root')!;

const sfx = new SoundEngine();

const TOUR_INTERVAL_MS = 4600;
let dayIndex = 0;
let stopIndex = 0;
let tourPlaying = false;
let tourKey = 0;
let topDownMode = false;
let realMapMode = false;
let tourTimer: number | null = null;
let activeBubbleDog: DogId | 'both' = 'corgi';

const EXTRA_CORGI_PET = [
  '嘿嘿～摸我的肥屁股會帶來好運喔汪！',
  '再摸一下我就帶你去吃魚板串！',
  '短腿跳跳跳！釜山太好玩啦～'
];

const EXTRA_FRENCHIE_PET = [
  '嗚呼～蝙蝠耳朵開啟開心雷達！',
  '這個方塊世界超適合我打滾！',
  '等一下記得幫我買堅果糖餅喔～'
];

let sceneManager: SceneManager;
let realMap: RealMapController;

const OCEAN_STOP_IDS = new Set([
  'd2-gwangalli-walk',
  'd2-drone',
  'd3-capsule',
  'd3-slamdunk',
  'd3-xthesky',
  'd3-oasis',
  'd4-songdo',
  'd4-huinnyeoul'
]);

function getAmbientMood(stopId: string, period: string): AmbientMood {
  if (OCEAN_STOP_IDS.has(stopId)) return 'ocean';
  if (period === 'night' || period === 'evening') return 'night';
  return 'city';
}

function isFlightPair(idA: string, idB: string): boolean {
  const aKhh = idA.includes('khh');
  const aPus = idA.includes('pus');
  const bKhh = idB.includes('khh');
  const bPus = idB.includes('pus');
  return (aKhh && bPus) || (aPus && bKhh);
}

function isSkyStop(id: string): boolean {
  return id === 'd3-xthesky' || id === 'd3-starbucks';
}

const hud = new Hud(hudRoot, bubbleLayer, ITINERARY, {
  onSelectDay: (idx) => {
    if (idx === dayIndex) return;
    stopTour();
    dayIndex = idx;
    stopIndex = 0;
    const day = ITINERARY[dayIndex];
    const stop = day.stops[0];
    activeBubbleDog = 'corgi';
    sfx.switchDay();
    sfx.setAmbientMood(getAmbientMood(stop.id, stop.period));
    sceneManager.setDay(day, 0);
    realMap.setDay(day, 0);
    hud.updateState({
      dayIndex,
      stopIndex,
      tourPlaying,
      bubbleTextCorgi: stop.corgiLine,
      bubbleTextFrenchie: stop.frenchieLine,
      activeBubbleDog
    });
  },
  onSelectStop: (idx) => {
    selectStop(idx, true);
  },
  onToggleTour: () => {
    if (tourPlaying) {
      stopTour();
    } else {
      startTour();
    }
    hud.updateState({ tourPlaying, tourDurationMs: TOUR_INTERVAL_MS, tourKey });
  },
  onToggleSound: () => {
    const enabled = sfx.toggleSfx();
    hud.updateState({ soundEnabled: enabled });
  },
  onToggleBgm: () => {
    const enabled = sfx.toggleBgm();
    hud.updateState({ bgmEnabled: enabled });
  },
  onCopyText: () => {
    sfx.copyPop();
  },
  onToggleTopDown: () => {
    topDownMode = !topDownMode;
    sfx.mapFlip();
    sceneManager.setTopDownMode(topDownMode, ITINERARY[dayIndex], stopIndex);
    hud.updateState({ topDownMode });
  },
  onToggleRealMap: () => {
    realMapMode = !realMapMode;
    sfx.mapFlip();
    realMap.setVisible(realMapMode);
    bubbleLayer.style.display = realMapMode ? 'none' : 'block';
    if (realMapMode) {
      realMap.setDay(ITINERARY[dayIndex], stopIndex);
    }
    hud.updateState({ realMapMode });
  },
  onPetDog: (dogId) => {
    sceneManager.celebrateDogs(dogId);
    handleDogInteraction(dogId);
  },
  onFocusDogs: () => {
    if (realMapMode) {
      realMap.focusDogs();
    } else {
      sceneManager.focusDogs();
    }
    sfx.dogHappy();
    activeBubbleDog = 'both';
    hud.updateState({ activeBubbleDog, followingDogs: true });
  }
});

realMap = new RealMapController(realMapContainer, {
  onSelectStop: (idx) => selectStop(idx, true)
});

sceneManager = new SceneManager(container, {
  onDogClick: (dogId) => {
    handleDogInteraction(dogId);
  },
  onStopBeaconClick: (idx) => {
    selectStop(idx, true);
  },
  onElevatorStart: (goingUp) => {
    sfx.elevatorStart(goingUp);
  },
  onElevatorArrive: () => {
    sfx.elevatorArrive();
  },
  onRideBoard: (ride) => {
    if (ride === 'cableCar') {
      sfx.cableCar();
    } else if (ride === 'capsule') {
      sfx.arrive();
    } else if (ride === 'luge') {
      sfx.dogHappy();
    } else {
      sfx.droneChime();
    }
  },
  onFrame: () => {
    hud.updateBubbles(
      sceneManager.getDogScreenPosition('corgi'),
      sceneManager.getDogScreenPosition('frenchie')
    );
  }
});

function selectStop(idx: number, userInitiated: boolean) {
  const day = ITINERARY[dayIndex];
  const prevStop = day.stops[stopIndex];
  stopIndex = Math.max(0, Math.min(day.stops.length - 1, idx));
  const stop = day.stops[stopIndex];

  if (userInitiated) {
    stopTour();
  }

  sceneManager.focusStop(day, stopIndex);
  realMap.focusStop(day, stopIndex);
  activeBubbleDog = stopIndex % 2 === 0 ? 'corgi' : 'frenchie';

  // Update dynamic ocean / night / city ambient mood
  sfx.setAmbientMood(getAmbientMood(stop.id, stop.period));

  // Play rich contextual SFX for special Busan experiences!
  // (Elevator start/arrival sounds are triggered directly by actual ride state callbacks.)
  if (prevStop && isFlightPair(prevStop.id, stop.id)) {
    sfx.airplaneTakeoff();
  } else if (stop.droneShow) {
    sfx.droneChime();
  } else if (!topDownMode && !realMapMode && prevStop && isSkyStop(prevStop.id) !== isSkyStop(stop.id)) {
    sfx.click();
  } else if (
    !topDownMode &&
    !realMapMode &&
    (stop.id === 'd4-songdo' || stop.id === 'd3-lotte' || stop.id === 'd3-capsule' || stop.id === 'd3-luge')
  ) {
    sfx.click();
  } else if (stop.id === 'd4-songdo') {
    sfx.cableCar();
  } else {
    sfx.arrive();
  }

  hud.updateState({
    dayIndex,
    stopIndex,
    tourPlaying,
    tourDurationMs: TOUR_INTERVAL_MS,
    tourKey: ++tourKey,
    bubbleTextCorgi: stop.corgiLine,
    bubbleTextFrenchie: stop.frenchieLine,
    activeBubbleDog
  });
}

function handleDogInteraction(dogId: DogId) {
  sfx.dogHappy(dogId);
  activeBubbleDog = dogId;
  if (dogId === 'corgi') {
    const line = EXTRA_CORGI_PET[Math.floor(Math.random() * EXTRA_CORGI_PET.length)];
    hud.updateState({ bubbleTextCorgi: line, activeBubbleDog });
  } else {
    const line = EXTRA_FRENCHIE_PET[Math.floor(Math.random() * EXTRA_FRENCHIE_PET.length)];
    hud.updateState({ bubbleTextFrenchie: line, activeBubbleDog });
  }
}

function startTour() {
  tourPlaying = true;
  tourKey++;
  sfx.click();
  if (tourTimer !== null) window.clearInterval(tourTimer);
  tourTimer = window.setInterval(() => {
    const day = ITINERARY[dayIndex];
    const next = (stopIndex + 1) % day.stops.length;
    selectStop(next, false);
  }, TOUR_INTERVAL_MS);
}

function stopTour() {
  tourPlaying = false;
  if (tourTimer !== null) {
    window.clearInterval(tourTimer);
    tourTimer = null;
  }
}

// Initial scene load
sceneManager.setFollowChangeCallback((following) => {
  hud.updateState({ followingDogs: following });
});
sceneManager.setDay(ITINERARY[0], 0);
realMap.setDay(ITINERARY[0], 0);

// Keyboard controls: WASD to pan camera, Space to focus dogs
const activeKeys = new Set<string>();
window.addEventListener('keydown', (e) => {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.code === 'Space') {
    e.preventDefault();
    if (realMapMode) {
      realMap.focusDogs();
    } else {
      sceneManager.focusDogs();
    }
    sfx.dogHappy();
    activeBubbleDog = 'both';
    hud.updateState({ activeBubbleDog, followingDogs: true });
    return;
  }

  if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
    e.preventDefault();
    activeKeys.add(e.code);
    sceneManager.setKeyState(e.code, true);
  }
});

window.addEventListener('keyup', (e) => {
  activeKeys.delete(e.code);
  sceneManager.setKeyState(e.code, false);
});

window.addEventListener('blur', () => {
  for (const code of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) {
    activeKeys.delete(code);
    sceneManager.setKeyState(code, false);
  }
});

// Smooth WASD pan for OpenStreetMap mode
const panLoop = () => {
  if (realMapMode && activeKeys.size > 0) {
    const dx = (activeKeys.has('KeyD') ? 1 : 0) - (activeKeys.has('KeyA') ? 1 : 0);
    const dy = (activeKeys.has('KeyS') ? 1 : 0) - (activeKeys.has('KeyW') ? 1 : 0);
    realMap.panBy(dx * 10, dy * 10);
  }
  requestAnimationFrame(panLoop);
};
panLoop();
