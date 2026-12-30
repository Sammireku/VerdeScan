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
    // Rich kiln-fired burnt-sienna matte terracotta matching pb5_a96b3b0c.png
    const grad = cCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#DF7A4B');
    grad.addColorStop(0.22, '#CE6838');
    grad.addColorStop(0.6, '#BE572A');
    grad.addColorStop(1, '#A94922');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Subtle vertical hand-wiped clay striations matching reference pot wall
    for (let x = 0; x < size; x += 2) {
      const a = 0.03 + rand() * 0.055;
      cCtx.fillStyle = rand() > 0.48 ? `rgba(246, 186, 146, ${a})` : `rgba(110, 38, 16, ${a})`;
      cCtx.fillRect(x, 0, 1.5 + rand() * 1.5, size);
      const bv = Math.floor(118 + (rand() - 0.5) * 26);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, 0, 1.5, size);
    }

    // Soft horizontal wheel-thrown turning bands
    for (let y = 0; y < size; y += 5) {
      const a = 0.02 + rand() * 0.035;
      cCtx.fillStyle = rand() > 0.5 ? `rgba(255, 214, 184, ${a})` : `rgba(98, 32, 14, ${a})`;
      cCtx.fillRect(0, y, size, 2);
    }

    // Tactile mottled mineral grain & subtle porous clay pits
    for (let i = 0; i < 1400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.5 + rand() * 1.8;
      const pick = rand();
      cCtx.fillStyle =
        pick > 0.88
          ? 'rgba(242, 206, 178, 0.2)'
          : pick > 0.45
          ? 'rgba(112, 36, 14, 0.17)'
          : 'rgba(218, 114, 68, 0.18)';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      const bv = pick > 0.6 ? 150 : 98;
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.32)`;
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      bCtx.fill();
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

export function createStudioWallTexture(maxAniso = 4): THREE.CanvasTexture {
  const rand = seededRand(907);
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Warm sunlit cream plaster wall base matching pb1-pb9
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#F3EDE1');
    bg.addColorStop(0.55, '#EFE8DA');
    bg.addColorStop(1, '#E5DCCB');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft diagonal window-pane sunlight beams across the plaster
    ctx.save();
    ctx.translate(w * 0.12, -h * 0.15);
    ctx.rotate(0.42);
    const beamColor = ctx.createLinearGradient(0, 0, 260, 0);
    beamColor.addColorStop(0, 'rgba(255, 252, 244, 0)');
    beamColor.addColorStop(0.25, 'rgba(255, 251, 240, 0.36)');
    beamColor.addColorStop(0.75, 'rgba(255, 251, 240, 0.3)');
    beamColor.addColorStop(1, 'rgba(255, 252, 244, 0)');
    ctx.fillStyle = beamColor;
    ctx.fillRect(0, 0, 260, h * 1.6);
    ctx.fillRect(320, 0, 220, h * 1.6);

    // Gentle soft window mullion shadows
    ctx.fillStyle = 'rgba(176, 162, 138, 0.13)';
    ctx.fillRect(-160, 0, 150, h * 1.6);
    ctx.fillRect(265, 0, 50, h * 1.6);
    ctx.fillRect(545, 0, 180, h * 1.6);
    ctx.fillRect(-200, h * 0.62, 1100, 34);
    ctx.restore();

    // Very soft upper vignette so the warm studio feels cozy & photographic
    const topShade = ctx.createLinearGradient(0, 0, 0, h);
    topShade.addColorStop(0, 'rgba(182, 168, 144, 0.08)');
    topShade.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
    topShade.addColorStop(1, 'rgba(165, 148, 122, 0.14)');
    ctx.fillStyle = topShade;
    ctx.fillRect(0, 0, w, h);

    // Fine plaster micro-grain for tactile realism
    for (let i = 0; i < 1600; i++) {
      const gx = rand() * w;
      const gy = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 252, 245, 0.14)' : 'rgba(168, 154, 132, 0.08)';
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export type LeafTextureKind = 'tomato' | 'broad' | 'sage' | 'carrot' | 'orchid';

/**
 * Generates high-detail veined botanical leaf albedo, bump, and silhouette alpha maps
 * so 3D leaves show crisp midribs, branching lateral veins, sunlit color gradients,
 * and serrated tomato margins instead of flat solid plastic slabs.
 */
export function createBotanicalLeafTextures(
  kind: LeafTextureKind = 'tomato',
  maxAniso = 4
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
} {
  const seed = kind === 'tomato' ? 1103 : kind === 'broad' ? 2207 : kind === 'orchid' ? 3313 : 4409;
  const rand = seededRand(seed);
  const w = 256;
  const h = 512;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = w;
  cCanvas.height = h;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext('2d');

  const aCanvas = document.createElement('canvas');
  aCanvas.width = w;
  aCanvas.height = h;
  const aCtx = aCanvas.getContext('2d');

  if (cCtx && bCtx && aCtx) {
    // Palette tailored per species
    const palette =
      kind === 'tomato'
        ? { base: '#3F7C22', mid: '#599E30', tip: '#7DC142', vein: '#A5D962', edge: '#2F6119' }
        : kind === 'orchid'
        ? { base: '#2F6431', mid: '#3D7A3C', tip: '#529147', vein: '#79B15E', edge: '#244F26' }
        : kind === 'sage'
        ? { base: '#5F937F', mid: '#72A690', tip: '#8AC0A8', vein: '#AED8C4', edge: '#4C7A68' }
        : kind === 'carrot'
        ? { base: '#3F8630', mid: '#52A13A', tip: '#72BD4B', vein: '#95D665', edge: '#326A25' }
        : { base: '#3D8430', mid: '#519E3D', tip: '#6CB84E', vein: '#93D46B', edge: '#2E6923' };

    // Base fill
    const grad = cCtx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, palette.base);
    grad.addColorStop(0.55, palette.mid);
    grad.addColorStop(1, palette.tip);
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, w, h);

    // Subtle radial chlorosis/darkening toward leaf edge for organic 3D volume
    const edgeShade = cCtx.createRadialGradient(w / 2, h * 0.52, w * 0.14, w / 2, h * 0.52, w * 0.54);
    edgeShade.addColorStop(0, 'rgba(195, 238, 120, 0.14)');
    edgeShade.addColorStop(0.7, 'rgba(60, 110, 35, 0.04)');
    edgeShade.addColorStop(1, 'rgba(28, 56, 16, 0.28)');
    cCtx.fillStyle = edgeShade;
    cCtx.fillRect(0, 0, w, h);

    // Organic cellular chlorophyll speckles
    for (let i = 0; i < 650; i++) {
      const px = rand() * w;
      const py = rand() * h;
      const pr = 1.5 + rand() * 5.0;
      cCtx.fillStyle =
        rand() > 0.52 ? 'rgba(182, 228, 112, 0.08)' : 'rgba(26, 62, 18, 0.09)';
      cCtx.beginPath();
      cCtx.arc(px, py, pr, 0, Math.PI * 2);
      cCtx.fill();
    }

    // Neutral bump canvas
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    // Draw raised central midrib
    cCtx.strokeStyle = palette.vein;
    cCtx.lineCap = 'round';
    cCtx.beginPath();
    cCtx.moveTo(w / 2, h - 4);
    cCtx.lineTo(w / 2, 14);
    cCtx.lineWidth = 7;
    cCtx.stroke();

    bCtx.strokeStyle = '#DCDCDC';
    bCtx.lineCap = 'round';
    bCtx.beginPath();
    bCtx.moveTo(w / 2, h - 4);
    bCtx.lineTo(w / 2, 14);
    bCtx.lineWidth = 8;
    bCtx.stroke();

    // Branching pinnate lateral veins with recessed inter-veinal pillows
    const pairs = kind === 'orchid' ? 5 : kind === 'tomato' ? 8 : 7;
    for (let i = 0; i < pairs; i++) {
      const t = 0.14 + (i / (pairs - 0.5)) * 0.72;
      const sy = h * (1 - t);
      const span = Math.sin(Math.pow(t, 0.8) * Math.PI) * (w * 0.44);
      const sweepY = -h * (0.055 + (1 - t) * 0.045);

      for (const dir of [-1, 1]) {
        // Subtle darker trough beside each vein
        cCtx.strokeStyle = 'rgba(24, 58, 18, 0.18)';
        cCtx.lineWidth = 6.5 - t * 2.5;
        cCtx.beginPath();
        cCtx.moveTo(w / 2, sy + 2);
        cCtx.quadraticCurveTo(w / 2 + dir * span * 0.55, sy + sweepY * 0.35 + 4, w / 2 + dir * span * 0.94, sy + sweepY + 3);
        cCtx.stroke();

        // Crisp highlighted vein
        cCtx.strokeStyle = palette.vein;
        cCtx.globalAlpha = 0.72;
        cCtx.lineWidth = 3.2 - t * 1.4;
        cCtx.beginPath();
        cCtx.moveTo(w / 2, sy);
        cCtx.quadraticCurveTo(w / 2 + dir * span * 0.52, sy + sweepY * 0.32, w / 2 + dir * span * 0.92, sy + sweepY);
        cCtx.stroke();
        cCtx.globalAlpha = 1;

        // Bump raised vein
        bCtx.strokeStyle = '#C8C8C8';
        bCtx.lineWidth = 3.8 - t * 1.4;
        bCtx.beginPath();
        bCtx.moveTo(w / 2, sy);
        bCtx.quadraticCurveTo(w / 2 + dir * span * 0.52, sy + sweepY * 0.32, w / 2 + dir * span * 0.92, sy + sweepY);
        bCtx.stroke();

        // Tiny tertiary vein forks on larger lower veins
        if (i < pairs - 2) {
          cCtx.strokeStyle = palette.vein;
          cCtx.globalAlpha = 0.38;
          cCtx.lineWidth = 1.3;
          cCtx.beginPath();
          const mx = w / 2 + dir * span * 0.48;
          const my = sy + sweepY * 0.38;
          cCtx.moveTo(mx, my);
          cCtx.lineTo(mx + dir * span * 0.24, my - 22);
          cCtx.stroke();
          cCtx.globalAlpha = 1;
        }
      }
    }

    // Crisp silhouette alpha cutout (serrated teeth for tomato leaves!)
    aCtx.fillStyle = '#000000';
    aCtx.fillRect(0, 0, w, h);
    aCtx.fillStyle = '#FFFFFF';
    aCtx.beginPath();
    const steps = 72;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = base, 1 = tip
      const py = h * (1 - t * 0.985) - 2;
      let halfW = Math.sin(Math.pow(t, 0.72) * Math.PI) * (w * 0.46);
      if (kind === 'tomato') {
        // Broad triangular-ovate tomato leaflet with crisp sawtooth serrations matching pb5_a96b3b0c.png
        halfW = Math.sin(Math.pow(t, 0.56) * Math.PI) * (w * 0.48);
        const tooth = t > 0.08 && t < 0.94 ? 0.78 + 0.24 * Math.pow(Math.abs(Math.sin(t * Math.PI * 6.5)), 0.7) : 1.0;
        halfW *= tooth;
      } else if (kind === 'broad') {
        halfW = Math.sin(Math.pow(t, 0.62) * Math.PI) * (w * 0.47);
      } else if (kind === 'carrot') {
        const lobe = t > 0.06 && t < 0.95 ? 0.62 + 0.42 * Math.abs(Math.sin(t * Math.PI * 9)) : 1.0;
        halfW *= lobe * 0.85;
      }
      const px = w / 2 + halfW;
      if (i === 0) aCtx.moveTo(w / 2, h - 2);
      aCtx.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const py = h * (1 - t * 0.985) - 2;
      let halfW = Math.sin(Math.pow(t, 0.72) * Math.PI) * (w * 0.46);
      if (kind === 'tomato') {
        halfW = Math.sin(Math.pow(t, 0.56) * Math.PI) * (w * 0.48);
        const tooth = t > 0.08 && t < 0.94 ? 0.78 + 0.24 * Math.pow(Math.abs(Math.sin(t * Math.PI * 6.5)), 0.7) : 1.0;
        halfW *= tooth;
      } else if (kind === 'broad') {
        halfW = Math.sin(Math.pow(t, 0.62) * Math.PI) * (w * 0.47);
      } else if (kind === 'carrot') {
        const lobe = t > 0.06 && t < 0.95 ? 0.62 + 0.42 * Math.abs(Math.sin(t * Math.PI * 9)) : 1.0;
        halfW *= lobe * 0.85;
      }
      const px = w / 2 - halfW;
      aCtx.lineTo(px, py);
    }
    aCtx.closePath();
    aCtx.fill();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = maxAniso;
  bumpMap.needsUpdate = true;

  const alphaMap = new THREE.CanvasTexture(aCanvas);
  alphaMap.anisotropy = maxAniso;
  alphaMap.needsUpdate = true;

  return { map, bumpMap, alphaMap };
}

/**
 * Distinct warm tan/amber-brown compacted nursery peat rootball texture with woven fibrous
 * hair-roots so the transplanted plant's original soil plug clearly stands out against
 * the dark fresh potting mix surrounding it in "Plant it deep".
 */
export function createNurseryRootballTextures(maxAniso = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rand = seededRand(6151);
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
    // Warmer compacted coir/peat tone clearly lighter & redder than dark fresh potting mix
    cCtx.fillStyle = '#856043';
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#7A7A7A';
    bCtx.fillRect(0, 0, size, size);

    // Compacted peat fiber clumps
    for (let i = 0; i < 1200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.0 + rand() * 3.0;
      const pick = rand();
      cCtx.fillStyle =
        pick > 0.78
          ? '#A47E5B'
          : pick > 0.45
          ? '#724E34'
          : pick > 0.2
          ? '#5B3D28'
          : '#B89470';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      const bv = Math.floor(65 + pick * 130);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine tangled amber-cream nursery root hairs encircling the starter plug
    cCtx.lineCap = 'round';
    bCtx.lineCap = 'round';
    for (let i = 0; i < 65; i++) {
      const sx = rand() * size;
      const sy = rand() * size;
      const len = 24 + rand() * 58;
      const ang = (rand() - 0.5) * 1.4;
      const ex = sx + Math.cos(ang) * len;
      const ey = sy + Math.sin(ang) * len * 0.7;
      const mx = (sx + ex) * 0.5 + (rand() - 0.5) * 18;
      const my = (sy + ey) * 0.5 + (rand() - 0.5) * 18;

      cCtx.strokeStyle = rand() > 0.4 ? 'rgba(218, 186, 140, 0.65)' : 'rgba(196, 158, 110, 0.58)';
      cCtx.lineWidth = 1.0 + rand() * 1.6;
      cCtx.beginPath();
      cCtx.moveTo(sx, sy);
      cCtx.quadraticCurveTo(mx, my, ex, ey);
      cCtx.stroke();

      bCtx.strokeStyle = '#C9C9C9';
      bCtx.lineWidth = 1.5;
      bCtx.beginPath();
      bCtx.moveTo(sx, sy);
      bCtx.quadraticCurveTo(mx, my, ex, ey);
      bCtx.stroke();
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


