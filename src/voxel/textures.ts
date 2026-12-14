import * as THREE from 'three';

type TexturePainter = (ctx: CanvasRenderingContext2D, size: number) => void;

const cache = new Map<string, THREE.CanvasTexture>();
const materialCache = new Map<string, THREE.MeshLambertMaterial>();

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeTexture(key: string, painter: TexturePainter): THREE.CanvasTexture {
  const existing = cache.get(key);
  if (existing) return existing;

  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  painter(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

function speckled(base: string, palette: string[], seed: number, density = 0.35): TexturePainter {
  return (ctx, size) => {
    const rand = mulberry32(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (rand() < density) {
          ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };
}

export function getPixelMaterial(
  type: string,
  options: { color?: number; emissive?: number; emissiveIntensity?: number; transparent?: boolean; opacity?: number } = {}
): THREE.MeshLambertMaterial {
  const matKey = `${type}|${options.color ?? ''}|${options.emissive ?? ''}|${options.emissiveIntensity ?? 0}|${options.transparent ? 1 : 0}|${options.opacity ?? 1}`;
  const cachedMat = materialCache.get(matKey);
  if (cachedMat) return cachedMat;

  let map: THREE.CanvasTexture | undefined;

  switch (type) {
    case 'grassTop':
      map = makeTexture('grassTop', speckled('#67b246', ['#5aa33c', '#74bf4f', '#4e8f34', '#81ca58'], 101, 0.45));
      break;
    case 'grassSide':
      map = makeTexture('grassSide', (ctx, size) => {
        const rand = mulberry32(102);
        ctx.fillStyle = '#8b6240';
        ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const c = ['#7a5335', '#996d49', '#6e4a2f'][Math.floor(rand() * 3)];
            if (rand() < 0.4) {
              ctx.fillStyle = c;
              ctx.fillRect(x, y, 1, 1);
            }
          }
        }
        for (let x = 0; x < size; x++) {
          const drop = 3 + Math.floor(rand() * 3);
          for (let y = 0; y < drop; y++) {
            ctx.fillStyle = ['#67b246', '#589e3a', '#77c252'][Math.floor(rand() * 3)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
      });
      break;
    case 'dirt':
      map = makeTexture('dirt', speckled('#8b6240', ['#785134', '#9e7049', '#6d492e'], 103, 0.45));
      break;
    case 'stone':
      map = makeTexture('stone', speckled('#8a9096', ['#777d84', '#9aa0a6', '#697077'], 104, 0.5));
      break;
    case 'sand':
      map = makeTexture('sand', speckled('#ebd79e', ['#e2cb8d', '#f3e1ae', '#d8be7d'], 105, 0.4));
      break;
    case 'water':
      map = makeTexture('water', (ctx, size) => {
        const rand = mulberry32(106);
        ctx.fillStyle = '#2d8bd4';
        ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < size; y += 2) {
          for (let x = 0; x < size; x++) {
            if (rand() < 0.3) {
              ctx.fillStyle = rand() > 0.4 ? '#48a4eb' : '#1f74b8';
              ctx.fillRect(x, y, 2, 1);
            }
          }
        }
      });
      break;
    case 'road':
      map = makeTexture('road', (ctx, size) => {
        speckled('#464a52', ['#3c4047', '#515660', '#5a5f68'], 107, 0.4)(ctx, size);
      });
      break;
    case 'runway':
      map = makeTexture('runway', (ctx, size) => {
        speckled('#3c4149', ['#343840', '#484e57'], 108, 0.35)(ctx, size);
        ctx.fillStyle = '#f2f2f2';
        ctx.fillRect(7, 2, 2, 5);
        ctx.fillRect(7, 10, 2, 5);
      });
      break;
    case 'wood':
      map = makeTexture('wood', (ctx, size) => {
        const rand = mulberry32(109);
        ctx.fillStyle = '#b07b4c';
        ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < size; y += 4) {
          ctx.fillStyle = '#8d5f37';
          ctx.fillRect(0, y, size, 1);
          for (let x = 0; x < size; x++) {
            if (rand() < 0.25) {
              ctx.fillStyle = '#c48d5a';
              ctx.fillRect(x, y + 1, 1, 2);
            }
          }
        }
      });
      break;
    case 'leaves':
      map = makeTexture('leaves', speckled('#3f8f3b', ['#2e722b', '#52a648', '#255c22'], 110, 0.55));
      break;
    case 'brick':
      map = makeTexture('brick', (ctx, size) => {
        ctx.fillStyle = '#c9bdb0';
        ctx.fillRect(0, 0, size, size);
        const bricks = [
          [0, 0, 7, 3], [8, 0, 8, 3],
          [0, 4, 3, 3], [4, 4, 7, 3], [12, 4, 4, 3],
          [0, 8, 7, 3], [8, 8, 8, 3],
          [0, 12, 3, 3], [4, 12, 7, 3], [12, 12, 4, 3]
        ];
        const rand = mulberry32(111);
        for (const [x, y, w, h] of bricks) {
          ctx.fillStyle = ['#b5533e', '#a44834', '#c56048'][Math.floor(rand() * 3)];
          ctx.fillRect(x, y, w, h);
        }
      });
      break;
    case 'window':
      map = makeTexture('window', (ctx, size) => {
        ctx.fillStyle = '#2d4760';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#ffd97d';
        ctx.fillRect(2, 2, 5, 5);
        ctx.fillRect(9, 2, 5, 5);
        ctx.fillRect(2, 9, 5, 5);
        ctx.fillRect(9, 9, 5, 5);
        ctx.fillStyle = '#fff5cc';
        ctx.fillRect(2, 2, 2, 2);
        ctx.fillRect(9, 9, 2, 2);
      });
      break;
    case 'glass':
      map = makeTexture('glass', (ctx, size) => {
        ctx.fillStyle = '#79c2ec';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#b4e4ff';
        ctx.fillRect(2, 2, 3, 1);
        ctx.fillRect(3, 3, 2, 2);
        ctx.fillRect(10, 8, 3, 1);
        ctx.fillRect(11, 9, 2, 2);
        ctx.strokeStyle = '#539ec8';
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
      });
      break;
    case 'solidPixel':
    default: {
      const hex = (options.color ?? 0xffffff).toString(16).padStart(6, '0');
      map = makeTexture(`solid_${hex}`, (ctx, size) => {
        const rand = mulberry32(parseInt(hex, 16) || 77);
        ctx.fillStyle = `#${hex}`;
        ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const r = rand();
            if (r < 0.14) {
              ctx.fillStyle = 'rgba(255,255,255,0.1)';
              ctx.fillRect(x, y, 1, 1);
            } else if (r > 0.86) {
              ctx.fillStyle = 'rgba(0,0,0,0.1)';
              ctx.fillRect(x, y, 1, 1);
            }
          }
        }
      });
      break;
    }
  }

  const mat = new THREE.MeshLambertMaterial({
    map,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1
  });
  materialCache.set(matKey, mat);
  return mat;
}

export function getGrassBlockMaterials(): THREE.MeshLambertMaterial[] {
  const side = getPixelMaterial('grassSide');
  const top = getPixelMaterial('grassTop');
  const bottom = getPixelMaterial('dirt');
  return [side, side, top, bottom, side, side];
}
