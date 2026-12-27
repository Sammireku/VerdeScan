// Procedural PBR Canvas Textures for the Interactive 3D Potting Bench
import * as THREE from 'three';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createOakBenchTextures(maxAniso = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rand = seededRand(412);
  const w = 512;
  const h = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = w;
  cCanvas.height = h;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#D3B082';
    cCtx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    // Horizontal oak planks with subtle tone shifts
    const plankCount = 4;
    const ph = h / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const py = p * ph;
      const shade = (rand() - 0.5) * 16;
      cCtx.fillStyle = `rgb(${212 + shade}, ${175 + shade * 0.8}, ${126 + shade * 0.6})`;
      cCtx.fillRect(0, py, w, ph - 2);

      // Plank seam
      cCtx.fillStyle = 'rgba(110, 76, 42, 0.42)';
      cCtx.fillRect(0, py + ph - 2, w, 2);
      bCtx.fillStyle = '#303030';
      bCtx.fillRect(0, py + ph - 2, w, 2);

      // Fine wood grain fibers
      for (let g = 0; g < 85; g++) {
        const gy = py + rand() * (ph - 4);
        const alpha = 0.08 + rand() * 0.14;
        cCtx.strokeStyle =
          rand() > 0.45 ? `rgba(138, 96, 52, ${alpha})` : `rgba(242, 218, 180, ${alpha})`;
        cCtx.lineWidth = 0.8 + rand() * 1.4;
        cCtx.beginPath();
        cCtx.moveTo(0, gy);
        const wave = (rand() - 0.5) * 6;
        cCtx.bezierCurveTo(w * 0.33, gy + wave, w * 0.66, gy - wave, w, gy + (rand() - 0.5) * 3);
        cCtx.stroke();

        const bv = Math.floor(110 + rand() * 45);
        bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.lineWidth = 1;
        bCtx.beginPath();
        bCtx.moveTo(0, gy);
        bCtx.lineTo(w, gy + wave * 0.5);
        bCtx.stroke();
      }
    }

    // Scattered soil specks & potting dust on the bench
    for (let i = 0; i < 160; i++) {
      cCtx.fillStyle = rand() > 0.3 ? 'rgba(84, 56, 36, 0.22)' : 'rgba(235, 224, 200, 0.28)';
      cCtx.beginPath();
      cCtx.arc(rand() * w, rand() * h, 0.7 + rand() * 1.6, 0, Math.PI * 2);
      cCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export function createTerracottaTextures(maxAniso = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rand = seededRand(887);
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  if (cCtx && bCtx) {
    const grad = cCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#D7845B');
    grad.addColorStop(0.5, '#C86B41');
    grad.addColorStop(1, '#B45A33');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Subtle potter's wheel horizontal striations
    for (let y = 0; y < size; y += 3) {
      const a = 0.04 + rand() * 0.06;
      cCtx.fillStyle = rand() > 0.5 ? `rgba(255, 224, 198, ${a})` : `rgba(110, 42, 18, ${a})`;
      cCtx.fillRect(0, y, size, 1.5);
      const bv = Math.floor(118 + (rand() - 0.5) * 28);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(0, y, size, 1.5);
    }

    // Natural mineral efflorescence & clay grain
    for (let i = 0; i < 950; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.6 + rand() * 1.4;
      const pick = rand();
      cCtx.fillStyle =
        pick > 0.85
          ? 'rgba(244, 228, 206, 0.22)'
          : pick > 0.45
          ? 'rgba(130, 52, 24, 0.16)'
          : 'rgba(218, 128, 86, 0.18)';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export type BenchMediumKind =
  | 'potting_mix'
  | 'garden_soil'
  | 'orchid_bark'
  | 'cactus_grit'
  | 'lavender_grit'
  | 'water';

export function createMediumTextures(
  kind: BenchMediumKind,
  maxAniso = 4
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const seedMap: Record<BenchMediumKind, number> = {
    potting_mix: 101,
    garden_soil: 202,
    orchid_bark: 303,
    cactus_grit: 404,
    lavender_grit: 505,
    water: 606,
  };
  const rand = seededRand(seedMap[kind]);
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  if (cCtx && bCtx) {
    const baseColors: Record<BenchMediumKind, string> = {
      potting_mix: '#4E3624',
      garden_soil: '#3D2C20',
      orchid_bark: '#5B3D2C',
      cactus_grit: '#7F705B',
      lavender_grit: '#726A5E',
      water: '#7DC4E0',
    };
    cCtx.fillStyle = baseColors[kind];
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#707070';
    bCtx.fillRect(0, 0, size, size);

    if (kind === 'orchid_bark') {
      // Chunky fibrous bark pieces
      for (let i = 0; i < 220; i++) {
        const bx = rand() * size;
        const by = rand() * size;
        const bw = 10 + rand() * 18;
        const bh = 6 + rand() * 12;
        const rot = (rand() - 0.5) * 1.4;
        cCtx.save();
        cCtx.translate(bx, by);
        cCtx.rotate(rot);
        cCtx.fillStyle = rand() > 0.45 ? '#7E543A' : rand() > 0.25 ? '#482E20' : '#96684B';
        cCtx.fillRect(-bw / 2, -bh / 2, bw, bh);
        cCtx.restore();

        bCtx.save();
        bCtx.translate(bx, by);
        bCtx.rotate(rot);
        const bv = Math.floor(110 + rand() * 130);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(-bw / 2, -bh / 2, bw, bh);
        bCtx.restore();
      }
    } else if (kind === 'cactus_grit' || kind === 'lavender_grit') {
      // Sandy soil blended heavily with bright pumice / perlite / grit
      for (let i = 0; i < 1200; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = 1 + rand() * 3.4;
        const pick = rand();
        cCtx.fillStyle =
          pick > 0.58
            ? '#E5DFD2'
            : pick > 0.34
            ? '#A9A295'
            : pick > 0.16
            ? '#52463A'
            : '#C9C3B7';
        cCtx.beginPath();
        cCtx.arc(x, y, r, 0, Math.PI * 2);
        cCtx.fill();

        const bv = pick > 0.55 ? 210 : 95;
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.beginPath();
        bCtx.arc(x, y, r, 0, Math.PI * 2);
        bCtx.fill();
      }
    } else if (kind === 'potting_mix') {
      // Dark rich compost loam + crisp white perlite flecks
      for (let i = 0; i < 1500; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = 0.8 + rand() * 2.3;
        const pick = rand();
        cCtx.fillStyle =
          pick > 0.89
            ? '#EFE8D8'
            : pick > 0.55
            ? '#6A4B34'
            : pick > 0.25
            ? '#382518'
            : '#583C28';
        cCtx.beginPath();
        cCtx.arc(x, y, r, 0, Math.PI * 2);
        cCtx.fill();

        const bv = pick > 0.88 ? 220 : Math.floor(70 + pick * 120);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.beginPath();
        bCtx.arc(x, y, r, 0, Math.PI * 2);
        bCtx.fill();
      }
    } else {
      // Dense garden soil clods
      for (let i = 0; i < 1000; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = 1.2 + rand() * 3.5;
        cCtx.fillStyle = rand() > 0.5 ? '#2E2017' : '#533C2C';
        cCtx.beginPath();
        cCtx.arc(x, y, r, 0, Math.PI * 2);
        cCtx.fill();
      }
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export function createBenchShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2 - 4);
    grad.addColorStop(0, 'rgba(68, 46, 26, 0.42)');
    grad.addColorStop(0.55, 'rgba(68, 46, 26, 0.16)');
    grad.addColorStop(1, 'rgba(68, 46, 26, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodBoardTexture(maxAniso = 4): THREE.CanvasTexture {
  const rand = seededRand(519);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#CFA16D';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 90; i++) {
      const y = rand() * size;
      const a = 0.08 + rand() * 0.14;
      ctx.strokeStyle = rand() > 0.45 ? `rgba(148, 102, 54, ${a})` : `rgba(244, 219, 182, ${a})`;
      ctx.lineWidth = 0.9 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        size * 0.35,
        y + (rand() - 0.5) * 10,
        size * 0.65,
        y - (rand() - 0.5) * 10,
        size,
        y
      );
      ctx.stroke();
    }

    // Scattered potting soil crumbs & white perlite specks resting on the board
    for (let i = 0; i < 190; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const pick = rand();
      ctx.fillStyle =
        pick > 0.86
          ? 'rgba(245, 240, 228, 0.85)'
          : pick > 0.45
          ? 'rgba(72, 46, 26, 0.75)'
          : 'rgba(104, 68, 40, 0.55)';
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + rand() * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createSeedPacketTexture(
  plantLabel = 'Tomato',
  maxAniso = 4
): THREE.CanvasTexture {
  const w = 256;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Warm cream cardstock background
    ctx.fillStyle = '#EDE4CE';
    ctx.fillRect(0, 0, w, h);

    // Subtle paper edge border
    ctx.strokeStyle = 'rgba(160, 142, 112, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Label title
    ctx.fillStyle = '#3C372B';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(plantLabel, w / 2, 66);

    // Small botanical vine illustration
    ctx.strokeStyle = '#5B803C';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 118);
    ctx.quadraticCurveTo(w * 0.34, 152, w * 0.32, 198);
    ctx.moveTo(w * 0.5, 118);
    ctx.quadraticCurveTo(w * 0.66, 152, w * 0.68, 198);
    ctx.moveTo(w * 0.5, 118);
    ctx.lineTo(w * 0.5, 224);
    ctx.stroke();

    // Soft green leaves
    ctx.fillStyle = '#6A9744';
    ctx.beginPath();
    ctx.ellipse(w * 0.38, 148, 22, 10, -0.45, 0, Math.PI * 2);
    ctx.ellipse(w * 0.62, 148, 22, 10, 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Three glossy red tomatoes / berries
    const fruitColor = plantLabel === 'Lavender' ? '#6F5BA8' : plantLabel === 'Succulent' ? '#4C937B' : '#D6452E';
    const shadeColor = plantLabel === 'Lavender' ? '#56438C' : plantLabel === 'Succulent' ? '#367460' : '#B13220';
    const fruits: [number, number, number][] = [
      [w * 0.34, 212, 34],
      [w * 0.66, 212, 32],
      [w * 0.5, 240, 38],
    ];
    fruits.forEach(([fx, fy, r]) => {
      const grad = ctx.createRadialGradient(fx - r * 0.3, fy - r * 0.3, r * 0.12, fx, fy, r);
      grad.addColorStop(0, '#F0755E');
      grad.addColorStop(0.55, fruitColor);
      grad.addColorStop(1, shadeColor);
      ctx.fillStyle = plantLabel === 'Tomato' || plantLabel === 'Strawberry' ? grad : fruitColor;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();

      // Specular highlight dot
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.ellipse(fx - r * 0.32, fy - r * 0.28, r * 0.18, r * 0.11, -0.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Little bottom divider note
    ctx.fillStyle = '#756C58';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('VERDESCAN SEEDS', w / 2, 308);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createLinenMatTexture(maxAniso = 4): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#DFCDB0';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(155, 134, 102, 0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}
