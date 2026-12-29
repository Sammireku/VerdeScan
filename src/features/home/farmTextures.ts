// Procedural PBR Canvas Textures for the 3D Virtual Farm & Garden Hero
import * as THREE from 'three';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createMeadowGrassTextures(maxAniso = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rand = seededRandom(1042);
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#5EB03E';
    cCtx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = '#7A7A7A';
    bCtx.fillRect(0, 0, 512, 512);

    // Subtle sunlit pasture mowing / contour bands
    for (let y = 0; y < 512; y += 64) {
      cCtx.fillStyle = (y / 64) % 2 === 0 ? 'rgba(134, 212, 82, 0.14)' : 'rgba(48, 118, 38, 0.12)';
      cCtx.fillRect(0, y, 512, 32);
    }

    // Organic clover & sunlit patches
    for (let i = 0; i < 95; i++) {
      const px = rand() * 512;
      const py = rand() * 512;
      const pr = 16 + rand() * 44;
      const grad = cCtx.createRadialGradient(px, py, 2, px, py, pr);
      if (rand() > 0.45) {
        grad.addColorStop(0, 'rgba(146, 218, 88, 0.24)');
        grad.addColorStop(1, 'rgba(146, 218, 88, 0)');
      } else {
        grad.addColorStop(0, 'rgba(44, 108, 34, 0.22)');
        grad.addColorStop(1, 'rgba(44, 108, 34, 0)');
      }
      cCtx.fillStyle = grad;
      cCtx.beginPath();
      cCtx.arc(px, py, pr, 0, Math.PI * 2);
      cCtx.fill();
    }

    // Dense micro grass blade strokes for realistic crisp terrain read
    for (let i = 0; i < 4200; i++) {
      const gx = rand() * 512;
      const gy = rand() * 512;
      const len = 4 + rand() * 8;
      const tilt = (rand() - 0.5) * 4;
      const tone = rand();
      cCtx.strokeStyle =
        tone > 0.65
          ? 'rgba(164, 226, 98, 0.42)'
          : tone > 0.3
          ? 'rgba(72, 152, 46, 0.44)'
          : 'rgba(42, 98, 32, 0.38)';
      cCtx.lineWidth = 1.1;
      cCtx.beginPath();
      cCtx.moveTo(gx, gy);
      cCtx.lineTo(gx + tilt, gy - len);
      cCtx.stroke();

      const bVal = Math.floor(110 + tone * 115);
      bCtx.strokeStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.lineWidth = 1.1;
      bCtx.beginPath();
      bCtx.moveTo(gx, gy);
      bCtx.lineTo(gx + tilt, gy - len);
      bCtx.stroke();
    }

    // Tiny wildflower meadow specks
    for (let i = 0; i < 60; i++) {
      const fx = rand() * 512;
      const fy = rand() * 512;
      cCtx.fillStyle = rand() > 0.5 ? 'rgba(254, 249, 195, 0.65)' : 'rgba(255, 255, 255, 0.6)';
      cCtx.beginPath();
      cCtx.arc(fx, fy, 1.3 + rand() * 1.1, 0, Math.PI * 2);
      cCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(7, 5);
  map.anisotropy = maxAniso;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(7, 5);
  bumpMap.anisotropy = maxAniso;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export function createSoilFurrowTextures(
  moistureAvg: number,
  maxAniso = 4
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rand = seededRandom(2088);
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');

  if (ctx && bCtx) {
    const isDamp = moistureAvg >= 60;
    ctx.fillStyle = isDamp ? '#543824' : '#735036';
    ctx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = '#606060';
    bCtx.fillRect(0, 0, 512, 512);

    // Rich furrowed ridge gradients along the planting rows (inspired by receding crop rows)
    const rowStep = 128;
    for (let x = 0; x < 512; x += rowStep) {
      const grad = ctx.createLinearGradient(x, 0, x + rowStep, 0);
      grad.addColorStop(0.0, isDamp ? 'rgba(28, 17, 10, 0.52)' : 'rgba(54, 34, 20, 0.42)');
      grad.addColorStop(0.22, isDamp ? 'rgba(98, 68, 46, 0.35)' : 'rgba(136, 98, 68, 0.32)');
      grad.addColorStop(0.5, isDamp ? 'rgba(116, 84, 56, 0.45)' : 'rgba(154, 114, 80, 0.4)');
      grad.addColorStop(0.78, isDamp ? 'rgba(92, 64, 42, 0.35)' : 'rgba(130, 92, 62, 0.32)');
      grad.addColorStop(1.0, isDamp ? 'rgba(28, 17, 10, 0.52)' : 'rgba(54, 34, 20, 0.42)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, rowStep, 512);

      const bGrad = bCtx.createLinearGradient(x, 0, x + rowStep, 0);
      bGrad.addColorStop(0.0, '#222222');
      bGrad.addColorStop(0.5, '#EBEBEB');
      bGrad.addColorStop(1.0, '#222222');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(x, 0, rowStep, 512);
    }

    // Organic loam crumbs, humus bits & fine pebble highlights
    for (let i = 0; i < 2400; i++) {
      const sx = rand() * 512;
      const sy = rand() * 512;
      const sr = 0.8 + rand() * 2.8;
      const pick = rand();
      ctx.fillStyle =
        pick > 0.65
          ? 'rgba(165, 128, 92, 0.25)'
          : pick > 0.3
          ? 'rgba(38, 24, 14, 0.32)'
          : 'rgba(110, 78, 52, 0.28)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();

      const bv = Math.floor(80 + pick * 145);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.beginPath();
      bCtx.arc(sx, sy, sr, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAniso;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export function createGoldenWheatTexture(maxAniso = 4): THREE.CanvasTexture {
  const rand = seededRandom(3119);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, '#E8B838');
    bg.addColorStop(0.5, '#F2CA4E');
    bg.addColorStop(1, '#D9A128');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Harvest wind wave rows
    for (let y = 0; y < 512; y += 36) {
      ctx.fillStyle = (y / 36) % 2 === 0 ? 'rgba(255, 232, 128, 0.2)' : 'rgba(182, 118, 22, 0.16)';
      ctx.fillRect(0, y, 512, 18);
    }

    // Crisp individual wheat stalks & seed ears
    for (let i = 0; i < 3200; i++) {
      const wx = rand() * 512;
      const wy = rand() * 512;
      const h = 6 + rand() * 10;
      const lean = 2 + rand() * 3.5;
      ctx.strokeStyle = rand() > 0.4 ? 'rgba(254, 240, 138, 0.58)' : 'rgba(180, 114, 18, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + lean, wy - h);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createDirtTrackTexture(maxAniso = 4): THREE.CanvasTexture {
  const rand = seededRandom(4099);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#CFA262';
    ctx.fillRect(0, 0, 512, 256);

    // Dual tractor wheel ruts along track
    const rutGrad1 = ctx.createLinearGradient(0, 38, 0, 96);
    rutGrad1.addColorStop(0, 'rgba(155, 108, 52, 0)');
    rutGrad1.addColorStop(0.5, 'rgba(148, 98, 44, 0.45)');
    rutGrad1.addColorStop(1, 'rgba(155, 108, 52, 0)');
    ctx.fillStyle = rutGrad1;
    ctx.fillRect(0, 38, 512, 58);

    const rutGrad2 = ctx.createLinearGradient(0, 158, 0, 216);
    rutGrad2.addColorStop(0, 'rgba(155, 108, 52, 0)');
    rutGrad2.addColorStop(0.5, 'rgba(148, 98, 44, 0.45)');
    rutGrad2.addColorStop(1, 'rgba(155, 108, 52, 0)');
    ctx.fillStyle = rutGrad2;
    ctx.fillRect(0, 158, 512, 58);

    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(235, 200, 145, 0.25)' : 'rgba(122, 82, 36, 0.22)';
      ctx.fillRect(rand() * 512, rand() * 256, 2 + rand() * 3, 1.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createBarnWoodTexture(maxAniso = 4): THREE.CanvasTexture {
  const rand = seededRandom(5101);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#B8392D';
    ctx.fillRect(0, 0, 512, 512);

    // Vertical barn board planks with subtle weathered color variation
    const plankW = 32;
    for (let x = 0; x < 512; x += plankW) {
      const shade = (rand() - 0.5) * 18;
      ctx.fillStyle = `rgb(${182 + shade}, ${54 + shade * 0.4}, ${44 + shade * 0.4})`;
      ctx.fillRect(x, 0, plankW - 2, 512);
      ctx.fillStyle = 'rgba(72, 16, 12, 0.55)';
      ctx.fillRect(x + plankW - 2, 0, 2, 512);

      // Subtle wood grain vertical streaks
      for (let g = 0; g < 16; g++) {
        const gx = x + 3 + rand() * (plankW - 8);
        ctx.strokeStyle = rand() > 0.5 ? 'rgba(210, 82, 68, 0.22)' : 'rgba(120, 28, 22, 0.24)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx + (rand() - 0.5) * 2, 512);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createRoofShingleTexture(maxAniso = 4): THREE.CanvasTexture {
  const rand = seededRandom(6144);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#3B4252';
    ctx.fillRect(0, 0, 256, 256);

    const rowH = 24;
    for (let y = 0; y < 256; y += rowH) {
      const offset = (y / rowH) % 2 === 0 ? 0 : 16;
      for (let x = -16; x < 256; x += 32) {
        const tint = Math.floor(52 + rand() * 20);
        ctx.fillStyle = `rgb(${tint}, ${tint + 7}, ${tint + 18})`;
        ctx.fillRect(x + offset, y, 30, rowH - 2);
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(0, y + rowH - 2, 256, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createSiloRibbedTexture(maxAniso = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#DED8CD';
    ctx.fillRect(0, 0, 256, 512);

    // Concrete stave vertical joints
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = 'rgba(110, 102, 92, 0.25)';
      ctx.fillRect(x, 0, 2, 512);
    }
    // Horizontal steel tension bands & stave courses
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = 'rgba(92, 86, 78, 0.35)';
      ctx.fillRect(0, y, 256, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(0, y + 3, 256, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createWeatheredTimberTexture(maxAniso = 4): THREE.CanvasTexture {
  const rand = seededRandom(7200);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#B88454';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 240; i++) {
      const y = rand() * 256;
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(92, 58, 28, 0.24)' : 'rgba(222, 184, 138, 0.24)';
      ctx.lineWidth = 1 + rand() * 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + (rand() - 0.5) * 8, 170, y + (rand() - 0.5) * 8, 256, y);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createHolsteinTexture(maxAniso = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF8F2';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#18202B';

    const patches = [
      [52, 58, 36, 26],
      [158, 44, 30, 22],
      [112, 148, 44, 34],
      [204, 168, 32, 28],
      [34, 192, 28, 24],
      [196, 86, 24, 18],
    ];
    for (const [cx, cy, rx, ry] of patches) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createPondWaterTextures(maxAniso = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rand = seededRandom(8331);
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#38B6EE';
    ctx.fillRect(0, 0, 256, 256);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 42; i++) {
      const rx = rand() * 256;
      const ry = rand() * 256;
      const rad = 14 + rand() * 26;
      ctx.strokeStyle = 'rgba(186, 238, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rad, rad * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();

      bCtx.strokeStyle = 'rgba(235, 235, 235, 0.35)';
      bCtx.lineWidth = 2;
      bCtx.beginPath();
      bCtx.ellipse(rx, ry, rad, rad * 0.45, 0, 0, Math.PI * 2);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAniso;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = maxAniso;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export function createSunGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
    grad.addColorStop(0.0, 'rgba(255, 252, 224, 1.0)');
    grad.addColorStop(0.22, 'rgba(254, 240, 138, 0.85)');
    grad.addColorStop(0.5, 'rgba(253, 224, 71, 0.28)');
    grad.addColorStop(1.0, 'rgba(253, 224, 71, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0.0, 'rgba(18, 42, 16, 0.48)');
    grad.addColorStop(0.6, 'rgba(22, 48, 18, 0.2)');
    grad.addColorStop(1.0, 'rgba(22, 48, 18, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createFogParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.3, 'rgba(240, 249, 255, 0.8)');
    grad.addColorStop(0.65, 'rgba(224, 242, 254, 0.25)');
    grad.addColorStop(1.0, 'rgba(224, 242, 254, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createHaySpiralTexture(maxAniso = 4): THREE.CanvasTexture {
  const rand = seededRandom(9241);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#D9A73A';
    ctx.fillRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    for (let r = 8; r < size * 0.48; r += 8) {
      ctx.strokeStyle = rand() > 0.4 ? '#F2CE66' : '#A9771E';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 420; i++) {
      const a = rand() * Math.PI * 2;
      const r = rand() * size * 0.47;
      const len = 6 + rand() * 14;
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(255, 240, 170, 0.55)' : 'rgba(130, 84, 18, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a + 0.35) * (r + len * 0.25), cy + Math.sin(a + 0.35) * (r + len * 0.25));
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createCornCobTexture(maxAniso = 4): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#D9910F';
    ctx.fillRect(0, 0, w, h);
    const cols = 10;
    const rows = 14;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ox = (r % 2) * (cw * 0.35);
        ctx.fillStyle = (r + c) % 3 === 0 ? '#FFE14D' : '#FACC15';
        ctx.beginPath();
        ctx.roundRect(c * cw + ox - cw * 0.1 + 1, r * ch + 1, cw - 2, ch - 2, 2.5);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

