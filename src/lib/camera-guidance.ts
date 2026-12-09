// Real-time Camera Framing & Botanical Focus Guidance Analyzer

export type GuidanceCode =
  | 'optimal'
  | 'too_dark'
  | 'too_bright'
  | 'blurry'
  | 'no_plant'
  | 'move_left'
  | 'move_right'
  | 'move_up'
  | 'move_down'
  | 'move_closer'
  | 'zoom_in'
  | 'fit_window';

export type GuidanceStatus = 'good' | 'adjust' | 'warn';

export interface CameraGuidanceMetrics {
  avgLuma: number;
  sharpness: number;
  totalFoliageRatio: number;
  centerFoliageRatio: number;
  edgeFoliageRatio: number;
  centroidX: number; // 0 (left) .. 1 (right)
  centroidY: number; // 0 (top) .. 1 (bottom)
}

export interface CameraGuidanceResult {
  code: GuidanceCode;
  status: GuidanceStatus;
  instruction: string;
  secondaryTip: string;
  suggestZoom: boolean;
  metrics: CameraGuidanceMetrics;
}

export interface EvaluateFrameOptions {
  zoomLevel?: number;
  mode?: 'identify' | 'diagnose';
}

/**
 * Checks whether an RGB pixel matches organic botanical tones
 * (greens, yellow-greens, autumnal foliage, or vibrant flower/stem hues).
 */
export function isBotanicalPixel(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  // Reject near-grayscale dark shadows or blown-out whites
  if (max < 28 || min > 240) return false;
  if (delta < 14) return false;

  // Green dominance (chlorophyll leaves & stems)
  if (g >= r * 0.96 && g > b + 8) {
    return true;
  }

  // Yellow-green / stressed chlorotic foliage
  if (g >= 65 && r >= 60 && b < g * 0.78 && Math.abs(r - g) < 55) {
    return true;
  }

  // Saturated floral petals / ripe fruit accents (hibiscus, marigold, tomato)
  if (delta > 45 && (r > b + 35 || b > g + 35)) {
    return true;
  }

  return false;
}

/**
 * Pure pixel-buffer evaluator returning live framing & optical guidance.
 * Tested in isolation without DOM dependencies.
 */
export function evaluateFramePixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options: EvaluateFrameOptions = {}
): CameraGuidanceResult {
  const zoomLevel = options.zoomLevel ?? 1;
  const mode = options.mode ?? 'identify';

  if (width <= 2 || height <= 2 || data.length < width * height * 4) {
    return {
      code: 'optimal',
      status: 'good',
      instruction:
        mode === 'identify' ? 'Fit leaf in camera window' : 'Frame spots or symptoms clearly',
      secondaryTip: 'Hold steady and tap capture',
      suggestZoom: false,
      metrics: {
        avgLuma: 128,
        sharpness: 30,
        totalFoliageRatio: 0,
        centerFoliageRatio: 0,
        edgeFoliageRatio: 0,
        centroidX: 0.5,
        centroidY: 0.5,
      },
    };
  }

  const lumaGrid = new Float32Array(width * height);
  let lumaSum = 0;

  let totalPixels = 0;
  let totalFoliage = 0;
  let centerPixels = 0;
  let centerFoliage = 0;
  let edgePixels = 0;
  let edgeFoliage = 0;
  let weightX = 0;
  let weightY = 0;

  const centerMinX = width * 0.22;
  const centerMaxX = width * 0.78;
  const centerMinY = height * 0.2;
  const centerMaxY = height * 0.8;

  const borderX = width * 0.12;
  const borderY = height * 0.12;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      lumaGrid[y * width + x] = luma;
      lumaSum += luma;
      totalPixels++;

      const isBotanical = isBotanicalPixel(r, g, b);
      const inCenter =
        x >= centerMinX && x <= centerMaxX && y >= centerMinY && y <= centerMaxY;
      const inBorder =
        x < borderX || x >= width - borderX || y < borderY || y >= height - borderY;

      if (inCenter) centerPixels++;
      if (inBorder) edgePixels++;

      if (isBotanical) {
        totalFoliage++;
        weightX += x / width;
        weightY += y / height;
        if (inCenter) centerFoliage++;
        if (inBorder) edgeFoliage++;
      }
    }
  }

  const avgLuma = lumaSum / Math.max(1, totalPixels);

  // Compute 1-step adjacent gradient sharpness (tracks fine leaf veins & foliage focus)
  let gradSum = 0;
  let gradCount = 0;
  let leafGradSum = 0;
  let leafGradCount = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const c = y * width + x;
      const gx = Math.abs(lumaGrid[c + 1] - lumaGrid[c]);
      const gy = Math.abs(lumaGrid[c + width] - lumaGrid[c]);
      const gMag = gx + gy;
      gradSum += gMag;
      gradCount++;

      const idx = c * 4;
      if (isBotanicalPixel(data[idx], data[idx + 1], data[idx + 2])) {
        leafGradSum += gMag;
        leafGradCount++;
      }
    }
  }

  const globalSharpness = gradSum / Math.max(1, gradCount);
  const sharpness = leafGradCount >= 12 ? leafGradSum / leafGradCount : globalSharpness;
  const totalFoliageRatio = totalFoliage / Math.max(1, totalPixels);
  const centerFoliageRatio = centerFoliage / Math.max(1, centerPixels);
  const edgeFoliageRatio = edgeFoliage / Math.max(1, edgePixels);
  const centroidX = totalFoliage > 0 ? weightX / totalFoliage : 0.5;
  const centroidY = totalFoliage > 0 ? weightY / totalFoliage : 0.5;

  const metrics: CameraGuidanceMetrics = {
    avgLuma: Number(avgLuma.toFixed(1)),
    sharpness: Number(sharpness.toFixed(1)),
    totalFoliageRatio: Number(totalFoliageRatio.toFixed(3)),
    centerFoliageRatio: Number(centerFoliageRatio.toFixed(3)),
    edgeFoliageRatio: Number(edgeFoliageRatio.toFixed(3)),
    centroidX: Number(centroidX.toFixed(2)),
    centroidY: Number(centroidY.toFixed(2)),
  };

  // 1. Lighting Extremes
  if (avgLuma < 44) {
    return {
      code: 'too_dark',
      status: 'warn',
      instruction: 'Move to brighter light',
      secondaryTip: 'Low light reduces leaf vein clarity',
      suggestZoom: false,
      metrics,
    };
  }

  if (avgLuma > 236) {
    return {
      code: 'too_bright',
      status: 'warn',
      instruction: 'Reduce direct glare on leaf',
      secondaryTip: 'Shade the leaf gently for clear color',
      suggestZoom: false,
      metrics,
    };
  }

  // 2. Optical Blur / Motion Shake (requires mild texture contrast)
  if (sharpness < 7.5) {
    return {
      code: 'blurry',
      status: 'warn',
      instruction: 'Hold steady & let camera focus',
      secondaryTip: 'Keep 15–30 cm distance from the foliage',
      suggestZoom: false,
      metrics,
    };
  }

  // 3. No plant / minimal foliage visible
  if (totalFoliageRatio < 0.025) {
    return {
      code: 'no_plant',
      status: 'adjust',
      instruction: 'Point camera at a plant leaf',
      secondaryTip: 'Bring leaves, stems, or flowers into view',
      suggestZoom: false,
      metrics,
    };
  }

  // 4. Plant is too close / overflowing every side of the frame (harder to see leaf shape)
  if (edgeFoliageRatio > 0.78 && centerFoliageRatio > 0.75) {
    return {
      code: 'fit_window',
      status: 'adjust',
      instruction: 'Move slightly back to fit full leaf',
      secondaryTip:
        zoomLevel > 1 ? 'Reset zoom to 1x or step back slightly' : 'Move slightly back so leaf edges show',
      suggestZoom: false,
      metrics,
    };
  }

  // 5. Horizontal centering guidance
  if (centroidX < 0.37) {
    return {
      code: 'move_left',
      status: 'adjust',
      instruction: 'Move to the left',
      secondaryTip: 'Center the target leaf inside the window',
      suggestZoom: false,
      metrics,
    };
  }

  if (centroidX > 0.63) {
    return {
      code: 'move_right',
      status: 'adjust',
      instruction: 'Move to the right',
      secondaryTip: 'Center the target leaf inside the window',
      suggestZoom: false,
      metrics,
    };
  }

  // 6. Vertical centering guidance
  if (centroidY < 0.34) {
    return {
      code: 'move_up',
      status: 'adjust',
      instruction: 'Tilt camera slightly up',
      secondaryTip: 'Bring the main foliage into center frame',
      suggestZoom: false,
      metrics,
    };
  }

  if (centroidY > 0.67) {
    return {
      code: 'move_down',
      status: 'adjust',
      instruction: 'Tilt camera slightly down',
      secondaryTip: 'Bring the main foliage into center frame',
      suggestZoom: false,
      metrics,
    };
  }

  // 7. Distance / Size Check (Small target in center)
  if (centerFoliageRatio < 0.14) {
    return {
      code: 'move_closer',
      status: 'adjust',
      instruction: 'Move closer to plant',
      secondaryTip: 'Or tap 1.5x / 2x zoom to lock onto the leaf',
      suggestZoom: zoomLevel < 2,
      metrics,
    };
  }

  if (centerFoliageRatio < 0.24 && zoomLevel < 1.5) {
    return {
      code: 'zoom_in',
      status: 'adjust',
      instruction: 'Zoom in on leaf',
      secondaryTip: 'Closer leaf margins boost species accuracy',
      suggestZoom: true,
      metrics,
    };
  }

  // 8. Optimal botanical capture
  return {
    code: 'optimal',
    status: 'good',
    instruction:
      mode === 'identify' ? 'Great framing — tap Capture' : 'Clear close-up — tap Capture',
    secondaryTip: 'Leaf margins & lighting look crisp',
    suggestZoom: false,
    metrics,
  };
}
