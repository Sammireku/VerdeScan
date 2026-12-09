import { describe, it, expect } from 'vitest';
import { evaluateFramePixels } from '../camera-guidance';

function createBuffer(
  width: number,
  height: number,
  painter: (x: number, y: number) => [number, number, number]
): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = painter(x, y);
      const idx = (y * width + x) * 4;
      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = 255;
    }
  }
  return buf;
}

describe('Camera Framing & Leaf Guidance Analyzer', () => {
  it('flags dim dark frames for brighter lighting', () => {
    const buf = createBuffer(40, 30, () => [15, 22, 16]);
    const res = evaluateFramePixels(buf, 40, 30);
    expect(res.code).toBe('too_dark');
    expect(res.status).toBe('warn');
  });

  it('flags blurry / smooth uniform center regions', () => {
    const buf = createBuffer(40, 30, () => [110, 140, 105]);
    const res = evaluateFramePixels(buf, 40, 30);
    expect(res.code).toBe('blurry');
    expect(res.status).toBe('warn');
  });

  it('guides user left when botanical leaf is near left margin', () => {
    const buf = createBuffer(60, 40, (x, y) => {
      const inLeftLeaf = x >= 2 && x <= 14 && y >= 10 && y <= 30;
      const vein = (x + y) % 2 === 0 ? 45 : 0;
      return inLeftLeaf ? [35, 145 + vein, 38] : [130 + ((x + y) % 2) * 30, 125, 120];
    });
    const res = evaluateFramePixels(buf, 60, 40);
    expect(res.code).toBe('move_left');
    expect(res.instruction).toBe('Move to the left');
  });

  it('guides user right when botanical leaf is near right margin', () => {
    const buf = createBuffer(60, 40, (x, y) => {
      const inRightLeaf = x >= 45 && x <= 57 && y >= 10 && y <= 30;
      const vein = (x + y) % 2 === 0 ? 45 : 0;
      return inRightLeaf ? [35, 145 + vein, 38] : [130 + ((x + y) % 2) * 30, 125, 120];
    });
    const res = evaluateFramePixels(buf, 60, 40);
    expect(res.code).toBe('move_right');
    expect(res.instruction).toBe('Move to the right');
  });

  it('suggests zooming in or moving closer when leaf is small in center', () => {
    const buf = createBuffer(60, 40, (x, y) => {
      const smallCenterLeaf = x >= 25 && x <= 35 && y >= 16 && y <= 24;
      const tex = (x + y) % 2 === 0 ? 40 : 0;
      return smallCenterLeaf ? [30, 155 + tex, 35] : [130 + tex, 125, 125];
    });
    const res = evaluateFramePixels(buf, 60, 40, { zoomLevel: 1 });
    expect(['move_closer', 'zoom_in']).toContain(res.code);
    expect(res.suggestZoom).toBe(true);
  });

  it('returns optimal status for well-centered crisp medium leaf', () => {
    const buf = createBuffer(60, 40, (x, y) => {
      const goodLeaf = x >= 18 && x <= 42 && y >= 9 && y <= 31;
      const tex = (x + y) % 2 === 0 ? 48 : 0;
      return goodLeaf ? [32, 150 + tex, 36] : [135, 130, 128];
    });
    const res = evaluateFramePixels(buf, 60, 40);
    expect(res.code).toBe('optimal');
    expect(res.status).toBe('good');
  });
});
