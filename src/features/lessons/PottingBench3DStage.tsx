// Interactive 3D Cutaway Potting Bench Stage matching the warm editorial Potting Bench look
// Features: solid + cutaway pot crossfade, pouring enamel watering can with arcing stream,
// potting-mix bowl & wooden scoop, peat seedling tray, illustrated seed packet, olive starter pot,
// strawberry berry bowl & straw pile, crisp white leader lines & icon pill hotspots, and in-stage title overlay.
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  RotateCcw,
  Move3d,
  AlertTriangle,
  Droplet,
  Ruler,
  Layers,
  Leaf,
  CheckCircle2,
  ArrowDownToLine,
  Sprout,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { LessonHotspot, LessonId } from '../../lib/planting-lessons';
import {
  PottingCutawayDiagram,
  type CutawaySimState,
} from './PottingCutawayDiagram';
import {
  createBenchShadowTexture,
  createLinenMatTexture,
  createMediumTextures,
  createOakBenchTextures,
  createSeedPacketTexture,
  createTerracottaTextures,
  createWoodBoardTexture,
  type BenchMediumKind,
} from './pottingBenchTextures';

export interface PottingBench3DStageProps {
  lessonId: LessonId;
  stepIndex?: number;
  sim?: CutawaySimState;
  hotspots?: LessonHotspot[];
  showLabels?: boolean;
  /** Optional in-stage editorial headline shown in top-left just like Potting Bench */
  stepNumberLabel?: string;
  stepTitle?: string;
  stepShort?: string;
  stepDetail?: string;
  isTricky?: boolean;
  /** Fill parent edge-to-edge without border/radius and frame clear of top bar + bottom dock */
  fullScreen?: boolean;
  /** Bottom pixel height reserved for an overlaid thumb dock in fullScreen mode */
  bottomSafePx?: number;
  /** Called once when the first 3D frame finishes rendering (or immediately on 2D fallback) */
  onReady?: () => void;
  className?: string;
}

interface HotspotAnchor {
  pos: [number, number, number];
  side: 'left' | 'right';
}

interface CameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

function getHotspotIcon(label: string, tone: LessonHotspot['tone']) {
  const lower = label.toLowerCase();
  if (lower.includes('water') || lower.includes('drain') || lower.includes('soak') || lower.includes('mist')) {
    return <Droplet className="w-3.5 h-3.5 shrink-0 text-[#4F5432]" />;
  }
  if (lower.includes('cm') || lower.includes('wide') || lower.includes('line') || lower.includes('high') || lower.includes('rim')) {
    return <Ruler className="w-3.5 h-3.5 shrink-0 text-[#5D5A4B]" />;
  }
  if (lower.includes('mix') || lower.includes('bark') || lower.includes('grit') || lower.includes('top up')) {
    return <Layers className="w-3.5 h-3.5 shrink-0 text-[#5D5A4B]" />;
  }
  if (lower.includes('bury') || lower.includes('down')) {
    return <ArrowDownToLine className="w-3.5 h-3.5 shrink-0 text-[#4F5432]" />;
  }
  if (lower.includes('root') || lower.includes('sprout') || lower.includes('shoot')) {
    return <Sprout className="w-3.5 h-3.5 shrink-0 text-[#4F6D2F]" />;
  }
  if (lower.includes('leaf') || lower.includes('leaves') || lower.includes('pinch')) {
    return <Leaf className="w-3.5 h-3.5 shrink-0 text-[#4F6D2F]" />;
  }
  if (tone === 'good') return <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#4F6D2F]" />;
  if (tone === 'warn') return <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#B45309]" />;
  return <Sprout className="w-3.5 h-3.5 shrink-0 text-[#5D5A4B]" />;
}

// Curated camera angles per lesson & step matching the reference screenshots
function getCameraPreset(
  lessonId: LessonId,
  stepIndex: number,
  isSim: boolean
): CameraPreset {
  if (isSim) {
    if (lessonId === 'succulents') return { pos: [0.35, 2.55, 4.75], target: [0, 0.52, 0] };
    if (lessonId === 'strawberries') return { pos: [-0.2, 2.1, 5.25], target: [0, 0.92, 0] };
    return { pos: [0.22, 1.92, 5.35], target: [0, 1.05, 0] };
  }

  switch (lessonId) {
    case 'tomatoes':
      // Step 1: high angle looking right DOWN inside the empty pot at the drainage hole!
      if (stepIndex === 0) return { pos: [-0.15, 3.85, 3.1], target: [0, 0.35, 0.1] };
      // Step 2: straight-on cutaway showing the thin base layer!
      if (stepIndex === 1) return { pos: [0.05, 1.5, 4.85], target: [0, 0.72, 0] };
      // Step 3: zoom right onto the olive nursery starter pot on the bench!
      if (stepIndex === 2) return { pos: [1.18, 1.48, 3.65], target: [1.15, 0.85, 0.25] };
      // Step 4: straight-on cutaway showing buried stem & white adventitious roots!
      if (stepIndex === 3) return { pos: [0.08, 1.52, 4.75], target: [0, 0.9, 0] };
      // Step 5: full solid terracotta pot topped 2 cm below rim
      if (stepIndex === 4) return { pos: [0.18, 1.88, 5.1], target: [0, 1.02, 0] };
      // Step 6: watering can lifted & pouring water arc into pot!
      if (stepIndex === 5) return { pos: [-0.1, 1.75, 5.5], target: [-0.15, 1.08, 0] };
      // Step 7: wide sun & stake hero shot
      return { pos: [-0.25, 2.05, 5.75], target: [0, 1.25, 0] };
    case 'strawberries':
      if (stepIndex === 1) return { pos: [0.45, 1.85, 4.8], target: [0, 0.92, 0] };
      if (stepIndex === 4) return { pos: [0.12, 1.5, 4.7], target: [0, 0.9, 0] };
      if (stepIndex === 5) return { pos: [-0.15, 1.8, 5.3], target: [-0.1, 1.0, 0] };
      return { pos: [-0.2, 2.0, 5.2], target: [0, 0.95, 0] };
    case 'avocado':
      if (stepIndex === 3) return { pos: [0.15, 1.62, 4.65], target: [0, 1.02, 0] };
      if (stepIndex === 5) return { pos: [0.45, 2.1, 5.25], target: [0, 1.32, 0] };
      if (stepIndex === 6) return { pos: [-0.3, 2.05, 5.35], target: [0, 1.1, 0] };
      return { pos: [0.3, 1.85, 4.9], target: [0, 1.02, 0] };
    case 'orchids':
      if (stepIndex === 3) return { pos: [0.4, 1.65, 4.65], target: [0, 0.85, 0] };
      if (stepIndex === 4) return { pos: [-0.3, 1.8, 4.75], target: [0, 0.9, 0] };
      if (stepIndex === 6) return { pos: [-0.15, 1.75, 5.25], target: [-0.1, 0.96, 0] };
      return { pos: [0.3, 2.0, 5.35], target: [0, 1.1, 0] };
    case 'succulents':
      if (stepIndex === 2) return { pos: [0.22, 1.98, 4.15], target: [0.1, 0.5, 0] };
      if (stepIndex === 5) return { pos: [-0.3, 2.1, 4.55], target: [0.05, 0.52, 0] };
      return { pos: [0.22, 2.48, 4.65], target: [0, 0.5, 0] };
    case 'lavender':
      if (stepIndex === 0) return { pos: [-0.45, 1.62, 5.15], target: [0, 0.85, 0] };
      if (stepIndex === 2) return { pos: [0.22, 1.72, 4.65], target: [0, 1.02, 0] };
      if (stepIndex === 4) return { pos: [-0.15, 1.78, 5.35], target: [-0.1, 1.05, 0] };
      return { pos: [0.28, 2.0, 5.45], target: [0, 1.15, 0] };
    case 'peppers':
      if (stepIndex === 0) return { pos: [-0.2, 3.3, 3.45], target: [0, 0.55, 0] };
      if (stepIndex === 2) return { pos: [0.1, 1.56, 4.68], target: [0, 0.96, 0] };
      if (stepIndex === 4) return { pos: [-0.15, 1.78, 5.35], target: [-0.1, 1.02, 0] };
      return { pos: [0.24, 1.98, 5.3], target: [0, 1.14, 0] };
    case 'basil':
      if (stepIndex === 2 || stepIndex === 3) return { pos: [0.14, 1.9, 4.45], target: [0, 1.08, 0] };
      if (stepIndex === 4) return { pos: [-0.18, 1.82, 5.25], target: [-0.08, 0.98, 0] };
      return { pos: [-0.24, 2.1, 5.15], target: [0, 1.0, 0] };
    case 'carrots':
      if (stepIndex === 0) return { pos: [-0.15, 3.4, 3.3], target: [0, 0.45, 0.05] };
      if (stepIndex === 3) return { pos: [-0.12, 2.08, 4.75], target: [0, 0.88, 0] };
      if (stepIndex === 4) return { pos: [0.14, 1.62, 4.65], target: [0, 0.94, 0] };
      return { pos: [0.16, 1.72, 4.95], target: [0, 0.86, 0] };
    case 'seed_starting':
      if (stepIndex === 1) return { pos: [0.15, 2.45, 4.1], target: [0, 0.46, 0] };
      if (stepIndex === 2) return { pos: [-0.25, 2.15, 4.55], target: [0, 0.62, 0] };
      return { pos: [0.22, 2.25, 4.65], target: [0, 0.56, 0] };
    case 'propagating':
      if (stepIndex === 1 || stepIndex === 3) return { pos: [0.18, 1.56, 4.45], target: [0, 0.92, 0] };
      return { pos: [0.28, 1.88, 4.95], target: [0, 0.98, 0] };
    case 'grafting':
      if (stepIndex === 2 || stepIndex === 3) return { pos: [0.12, 1.72, 3.85], target: [0, 1.48, 0] };
      return { pos: [0.24, 1.98, 4.95], target: [0, 1.28, 0] };
  }
}

function getHotspotAnchors(
  lessonId: LessonId,
  stepIndex: number,
  count: number
): HotspotAnchor[] {
  const presets: Record<string, HotspotAnchor[]> = {
    'tomatoes-0': [
      { pos: [0.02, 0.14, 0.05], side: 'right' },
      { pos: [-0.48, 1.18, 0.1], side: 'left' },
    ],
    'tomatoes-1': [
      { pos: [0.18, 0.34, 0.42], side: 'right' },
      { pos: [-0.28, 0.24, 0.44], side: 'left' },
    ],
    'tomatoes-2': [
      { pos: [1.04, 0.54, 0.36], side: 'left' },
      { pos: [1.18, 0.78, 0.34], side: 'left' },
      { pos: [1.22, 1.48, 0.3], side: 'right' },
    ],
    'tomatoes-3': [
      { pos: [-0.02, 1.18, 0.28], side: 'left' },
      { pos: [0.12, 0.78, 0.36], side: 'right' },
      { pos: [0.18, 0.48, 0.42], side: 'right' },
    ],
    'tomatoes-4': [
      { pos: [0.34, 1.18, 0.65], side: 'right' },
      { pos: [-0.36, 1.14, 0.68], side: 'left' },
    ],
    'tomatoes-5': [
      { pos: [-0.32, 1.24, 0.25], side: 'right' },
      { pos: [0.12, 0.18, 0.72], side: 'right' },
    ],
    'tomatoes-6': [
      { pos: [0.44, 1.82, 0.0], side: 'right' },
      { pos: [0.22, 1.56, 0.08], side: 'left' },
      { pos: [1.15, 2.32, -0.25], side: 'right' },
    ],
    'strawberries-5': [
      { pos: [-0.34, 1.12, 0.22], side: 'right' },
      { pos: [0.12, 0.18, 0.84], side: 'right' },
    ],
    'peppers-2': [
      { pos: [-0.04, 1.12, 0.28], side: 'left' },
      { pos: [0.12, 0.88, 0.34], side: 'right' },
    ],
    'basil-3': [
      { pos: [0.02, 1.56, 0.18], side: 'right' },
      { pos: [-0.22, 1.38, 0.24], side: 'left' },
    ],
    'carrots-4': [
      { pos: [-0.28, 1.18, 0.24], side: 'left' },
      { pos: [0.28, 1.18, 0.24], side: 'right' },
    ],
    'seed_starting-1': [
      { pos: [-0.36, 0.56, 0.12], side: 'left' },
      { pos: [0.36, 0.58, 0.12], side: 'right' },
    ],
    'propagating-1': [
      { pos: [0.02, 0.78, 0.08], side: 'left' },
      { pos: [0.02, 0.58, 0.08], side: 'right' },
    ],
    'grafting-3': [
      { pos: [0.0, 1.48, 0.14], side: 'right' },
      { pos: [-0.08, 1.42, 0.14], side: 'left' },
    ],
  };

  const hit = presets[`${lessonId}-${stepIndex}`];
  if (hit && hit.length >= count) return hit.slice(0, count);

  const defaults: HotspotAnchor[] = [
    { pos: [-0.38, 1.18, 0.32], side: 'left' },
    { pos: [0.38, 1.04, 0.32], side: 'right' },
    { pos: [0.08, 0.42, 0.48], side: 'right' },
  ];
  return defaults.slice(0, count);
}

function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => materials.add(m));
      } else {
        materials.add(mesh.material);
      }
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}

// Build a thick cutaway pot (back ~250° shell + inner wall + vertical slice caps)
function buildCutawayPot(options: {
  topOuterR: number;
  botOuterR: number;
  height: number;
  wallThick: number;
  rimH: number;
  rimExtraR: number;
  outerMat: THREE.Material;
  innerMat: THREE.Material;
  cutMat: THREE.Material;
  isFull?: boolean;
  includeDrainHole?: boolean;
  isSlotted?: boolean;
}): THREE.Group {
  const {
    topOuterR,
    botOuterR,
    height,
    wallThick,
    rimH,
    rimExtraR,
    outerMat,
    innerMat,
    cutMat,
    isFull = false,
    includeDrainHole = true,
    isSlotted = false,
  } = options;

  const group = new THREE.Group();
  const openHalfRad = isFull ? 0.0 : 0.94;
  const phiStart = openHalfRad;
  const phiLength = isFull ? Math.PI * 2 : Math.PI * 2 - openHalfRad * 2;
  const segs = isFull ? 42 : 36;

  const outerPts = [
    new THREE.Vector2(includeDrainHole ? 0.14 : 0.0, 0),
    new THREE.Vector2(botOuterR, 0),
    new THREE.Vector2(topOuterR, height - rimH),
    new THREE.Vector2(topOuterR + rimExtraR, height - rimH),
    new THREE.Vector2(topOuterR + rimExtraR, height),
    new THREE.Vector2(topOuterR - wallThick, height),
  ];
  const outerGeo = new THREE.LatheGeometry(outerPts, segs, phiStart, phiLength);
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  group.add(outerMesh);

  const innerBotR = Math.max(0.18, botOuterR - wallThick);
  const innerTopR = Math.max(0.22, topOuterR - wallThick);
  const innerPts = [
    new THREE.Vector2(innerTopR, height),
    new THREE.Vector2(innerBotR, wallThick),
    new THREE.Vector2(includeDrainHole ? 0.14 : 0.0, wallThick),
  ];
  const innerGeo = new THREE.LatheGeometry(innerPts, segs, phiStart, phiLength);
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.receiveShadow = true;
  group.add(innerMesh);

  if (!isFull) {
    const capShape = new THREE.Shape();
    capShape.moveTo(innerBotR, wallThick);
    capShape.lineTo(botOuterR, 0);
    capShape.lineTo(topOuterR, height - rimH);
    capShape.lineTo(topOuterR + rimExtraR, height - rimH);
    capShape.lineTo(topOuterR + rimExtraR, height);
    capShape.lineTo(innerTopR, height);
    capShape.closePath();

    const capGeo = new THREE.ShapeGeometry(capShape);
    [phiStart, phiStart + phiLength].forEach((phi) => {
      const cap = new THREE.Mesh(capGeo, cutMat);
      cap.rotation.y = phi - Math.PI / 2;
      group.add(cap);
    });
  }

  if (includeDrainHole) {
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.155, 0.055, 18),
      new THREE.MeshStandardMaterial({ color: '#3E2517', roughness: 0.96 })
    );
    hole.position.set(0, wallThick * 0.6, 0);
    group.add(hole);
  }

  if (isSlotted) {
    const slotMat = new THREE.MeshStandardMaterial({
      color: '#6A8F99',
      roughness: 0.4,
      transparent: true,
      opacity: 0.52,
    });
    const slotGeo = new THREE.BoxGeometry(0.055, height * 0.48, 0.04);
    for (let i = 0; i < 4; i++) {
      const a = phiStart + ((i + 0.5) / 4) * phiLength;
      const rMid = (botOuterR + topOuterR) * 0.5 + 0.01;
      const slot = new THREE.Mesh(slotGeo, slotMat);
      slot.position.set(Math.sin(a) * rMid, height * 0.44, Math.cos(a) * rMid);
      slot.rotation.y = a;
      group.add(slot);
    }
  }

  return group;
}

// Cream matte enamel classic watering can (matches Potting Bench screenshots!)
function buildWateringCan(): THREE.Group {
  const can = new THREE.Group();
  const enamelMat = new THREE.MeshStandardMaterial({
    color: '#EAE1CA',
    roughness: 0.42,
    metalness: 0.04,
  });
  const spoutDarkMat = new THREE.MeshStandardMaterial({
    color: '#C8BFA8',
    roughness: 0.55,
  });

  // Body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.46, 0.96, 26),
    enamelMat
  );
  body.position.y = 0.48;
  body.castShadow = true;
  body.receiveShadow = true;
  can.add(body);

  // Inner dark opening at top rim
  const topOpen = new THREE.Mesh(
    new THREE.CircleGeometry(0.33, 24),
    spoutDarkMat
  );
  topOpen.rotation.x = -Math.PI / 2;
  topOpen.position.y = 0.955;
  can.add(topOpen);

  // Arched rear handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.88, 0),
    new THREE.Vector3(-0.76, 0.72, 0),
    new THREE.Vector3(-0.74, 0.28, 0),
    new THREE.Vector3(-0.4, 0.16, 0),
  ]);
  const handle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, 20, 0.055, 8, false),
    enamelMat
  );
  handle.castShadow = true;
  can.add(handle);

  // Curved top carry strap
  const topStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.36, 0.94, 0),
    new THREE.Vector3(-0.08, 1.32, 0),
    new THREE.Vector3(0.32, 0.96, 0),
  ]);
  const topStrap = new THREE.Mesh(
    new THREE.TubeGeometry(topStrapCurve, 18, 0.048, 8, false),
    enamelMat
  );
  topStrap.castShadow = true;
  can.add(topStrap);

  // Long graceful spout curving up & right
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.36, 0.22, 0),
    new THREE.Vector3(0.84, 0.42, 0),
    new THREE.Vector3(1.18, 0.78, 0),
    new THREE.Vector3(1.36, 0.92, 0),
  ]);
  const spout = new THREE.Mesh(
    new THREE.TubeGeometry(spoutCurve, 20, 0.052, 10, false),
    enamelMat
  );
  spout.castShadow = true;
  can.add(spout);

  // Subtle rolled rim bands around body for realistic pressed enamel look
  const rimBandMat = new THREE.MeshStandardMaterial({
    color: '#D8CEB4',
    roughness: 0.34,
    metalness: 0.14,
  });
  const topRimRing = new THREE.Mesh(new THREE.TorusGeometry(0.382, 0.018, 10, 32), rimBandMat);
  topRimRing.rotation.x = Math.PI / 2;
  topRimRing.position.y = 0.955;
  can.add(topRimRing);
  const botRimRing = new THREE.Mesh(new THREE.TorusGeometry(0.462, 0.02, 10, 32), rimBandMat);
  botRimRing.rotation.x = Math.PI / 2;
  botRimRing.position.y = 0.02;
  can.add(botRimRing);

  // Spout rose tip with brushed-brass sprinkler face plate
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#C79F5B',
    roughness: 0.32,
    metalness: 0.58,
  });
  const rose = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.052, 0.13, 16),
    brassMat
  );
  rose.position.set(1.4, 0.95, 0);
  rose.rotation.z = -1.1;
  can.add(rose);

  const roseFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.108, 16),
    new THREE.MeshStandardMaterial({ color: '#4E3F29', roughness: 0.72, metalness: 0.3 })
  );
  roseFace.position.set(1.458, 0.978, 0);
  roseFace.rotation.y = Math.PI / 2;
  roseFace.rotation.z = -1.1;
  roseFace.rotation.x = 0.48;
  can.add(roseFace);

  return can;
}

function makeTube(
  points: [number, number, number][],
  radius: number,
  mat: THREE.Material,
  tubularSegs = 16,
  radialSegs = 7
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );
  const geo = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function makeLeaf(
  length: number,
  width: number,
  mat: THREE.Material,
  thickness = 0.024
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width * 0.58, length * 0.42, 0, length);
  shape.quadraticCurveTo(-width * 0.58, length * 0.42, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSize: thickness * 0.45,
    bevelThickness: thickness * 0.35,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function PottingBench3DStage({
  lessonId,
  stepIndex = 0,
  sim,
  hotspots = [],
  showLabels = true,
  stepNumberLabel,
  stepTitle,
  stepShort,
  stepDetail,
  isTricky = false,
  fullScreen = false,
  bottomSafePx = 0,
  onReady,
  className = '',
}: PottingBench3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const resetReqRef = useRef<number>(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [userOrbited, setUserOrbited] = useState(false);
  const [expandedHotspotIdx, setExpandedHotspotIdx] = useState<number | null>(null);
  const [captionExpanded, setCaptionExpanded] = useState(false);

  // Collapse any open callout smoothly when switching lessons or steps
  useEffect(() => {
    setExpandedHotspotIdx(null);
    setCaptionExpanded(false);
  }, [lessonId, stepIndex]);

  const propsRef = useRef({
    lessonId,
    stepIndex,
    sim,
    hotspots,
    showLabels,
    fullScreen,
    bottomSafePx,
    expandedHotspotIdx,
    onReady,
  });
  propsRef.current = {
    lessonId,
    stepIndex,
    sim,
    hotspots,
    showLabels,
    fullScreen,
    bottomSafePx,
    expandedHotspotIdx,
    onReady,
  };

  const activePresetKey = `${lessonId}-${sim ? 'sim' : stepIndex}-${fullScreen ? 'fs' : 'card'}`;
  const lastPresetKeyRef = useRef(activePresetKey);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isSoftwareGl = false;
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglFailed(true);
        propsRef.current.onReady?.();
        return;
      }
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const rendererStr = String(
          gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ''
        ).toLowerCase();
        isSoftwareGl =
          rendererStr.includes('swiftshader') ||
          rendererStr.includes('llvmpipe') ||
          rendererStr.includes('software');
      }
    } catch {
      setWebglFailed(true);
      propsRef.current.onReady?.();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      propsRef.current.onReady?.();
      return;
    }

    const width = Math.max(260, container.clientWidth);
    const height = Math.max(250, container.clientHeight);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'block w-full h-full touch-none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const maxAniso = isSoftwareGl
      ? 1
      : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Sunlit cream linen studio matching Potting Bench
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EAE4D8');
    scene.fog = new THREE.Fog('#EAE4D8', 8.5, 16);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.65;

    const computeFramedPreset = (
      id: LessonId,
      sIdx: number,
      isSimMode: boolean,
      isFull: boolean,
      aspect: number
    ): CameraPreset => {
      const base = getCameraPreset(id, sIdx, isSimMode);
      if (!isFull && aspect >= 0.82) return base;
      const distScale =
        aspect < 0.88
          ? Math.min(1.62, 0.92 / Math.max(aspect, 0.46))
          : isFull
          ? 1.06
          : 1.0;
      const targetYShift = isFull ? (aspect < 0.85 ? 0.14 : 0.06) : 0;
      const dx = base.pos[0] - base.target[0];
      const dy = base.pos[1] - base.target[1];
      const dz = base.pos[2] - base.target[2];
      const ty = base.target[1] + targetYShift;
      return {
        target: [base.target[0], ty, base.target[2]],
        pos: [
          base.target[0] + dx * distScale,
          ty + dy * distScale,
          base.target[2] + dz * distScale,
        ],
      };
    };

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    const initialPreset = computeFramedPreset(
      propsRef.current.lessonId,
      propsRef.current.stepIndex,
      Boolean(propsRef.current.sim),
      propsRef.current.fullScreen,
      width / Math.max(1, height)
    );
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 11.5;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    let camTransitionActive = false;
    const camGoalPos = new THREE.Vector3(...initialPreset.pos);
    const camGoalTarget = new THREE.Vector3(...initialPreset.target);

    const onControlStart = () => {
      camTransitionActive = false;
      setUserOrbited(true);
    };
    controls.addEventListener('start', onControlStart);

    // Warm sunlit daylight studio lighting
    const hemi = new THREE.HemisphereLight('#FFFDF6', '#C9B18A', 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF0CC', 1.95);
    keyLight.position.set(4.4, 7.2, 5.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#FFF3DC', 0.72);
    rimLight.position.set(-4.5, 3.8, -3.5);
    scene.add(rimLight);

    // Delicate sunlit dust / pollen motes drifting slowly through the studio air
    const moteCount = isSoftwareGl ? 18 : 48;
    const moteBase = new Float32Array(moteCount * 3);
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const mx = ((i * 73) % 100) / 100 * 6.8 - 3.4;
      const my = ((i * 41) % 100) / 100 * 3.1 + 0.35;
      const mz = ((i * 29) % 100) / 100 * 4.4 - 2.2;
      moteBase[i * 3] = mx;
      moteBase[i * 3 + 1] = my;
      moteBase[i * 3 + 2] = mz;
      motePos[i * 3] = mx;
      motePos[i * 3 + 1] = my;
      motePos[i * 3 + 2] = mz;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#FFF6DB',
      size: 0.048,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    const dustMotes = new THREE.Points(moteGeo, moteMat);
    scene.add(dustMotes);

    // Procedural PBR textures
    const oakTex = createOakBenchTextures(maxAniso);
    oakTex.map.repeat.set(3, 1.5);
    oakTex.bumpMap.repeat.set(3, 1.5);
    const clayTex = createTerracottaTextures(maxAniso);
    const boardTex = createWoodBoardTexture(maxAniso);
    const linenTex = createLinenMatTexture(maxAniso);
    const shadowTex = createBenchShadowTexture();
    const seedTexMap: Record<LessonId, THREE.CanvasTexture> = {
      tomatoes: createSeedPacketTexture('Tomato', maxAniso),
      strawberries: createSeedPacketTexture('Strawberry', maxAniso),
      avocado: createSeedPacketTexture('Avocado', maxAniso),
      orchids: createSeedPacketTexture('Orchid', maxAniso),
      succulents: createSeedPacketTexture('Succulent', maxAniso),
      lavender: createSeedPacketTexture('Lavender', maxAniso),
      peppers: createSeedPacketTexture('Pepper', maxAniso),
      basil: createSeedPacketTexture('Basil', maxAniso),
      carrots: createSeedPacketTexture('Carrot', maxAniso),
      seed_starting: createSeedPacketTexture('Seeds', maxAniso),
      propagating: createSeedPacketTexture('Cuttings', maxAniso),
      grafting: createSeedPacketTexture('Grafting', maxAniso),
    };

    const mediumTexCache: Record<
      BenchMediumKind,
      { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture }
    > = {
      potting_mix: createMediumTextures('potting_mix', maxAniso),
      garden_soil: createMediumTextures('garden_soil', maxAniso),
      orchid_bark: createMediumTextures('orchid_bark', maxAniso),
      cactus_grit: createMediumTextures('cactus_grit', maxAniso),
      lavender_grit: createMediumTextures('lavender_grit', maxAniso),
      water: createMediumTextures('water', maxAniso),
    };

    const terracottaOuterMat = new THREE.MeshStandardMaterial({
      map: clayTex.map,
      bumpMap: clayTex.bumpMap,
      bumpScale: 0.022,
      roughness: 0.85,
    });
    const terracottaInnerMat = new THREE.MeshStandardMaterial({
      color: '#C7784F',
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const terracottaCutMat = new THREE.MeshStandardMaterial({
      color: '#DC8D63',
      roughness: 0.86,
      side: THREE.DoubleSide,
    });
    const noDrainPotMat = new THREE.MeshStandardMaterial({
      color: '#9F6D59',
      roughness: 0.72,
    });
    const clearPotOuterMat = new THREE.MeshPhysicalMaterial({
      color: '#E6F2F4',
      roughness: 0.16,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const clearPotCutMat = new THREE.MeshStandardMaterial({
      color: '#C7DCE0',
      roughness: 0.3,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#E4F1F6',
      roughness: 0.08,
      metalness: 0.04,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    const soilFillMat = new THREE.MeshStandardMaterial({
      map: mediumTexCache.potting_mix.map,
      bumpMap: mediumTexCache.potting_mix.bumpMap,
      bumpScale: 0.048,
      roughness: 0.96,
      side: THREE.DoubleSide,
    });
    const waterBodyMat = new THREE.MeshPhysicalMaterial({
      color: '#6BB8D8',
      roughness: 0.08,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const waterlogBandMat = new THREE.MeshStandardMaterial({
      color: '#2B6CB0',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Warm golden honey-oak tabletop
    const benchMesh = new THREE.Mesh(
      new THREE.BoxGeometry(12, 0.38, 5.2),
      new THREE.MeshStandardMaterial({
        map: oakTex.map,
        bumpMap: oakTex.bumpMap,
        bumpScale: 0.02,
        roughness: 0.76,
      })
    );
    benchMesh.position.set(0, -0.19, 0.25);
    benchMesh.receiveShadow = true;
    scene.add(benchMesh);

    // Cream sunlit studio backdrop wall
    const wallMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 10),
      new THREE.MeshStandardMaterial({ color: '#EAE4D8', roughness: 0.98 })
    );
    wallMesh.position.set(0, 4.1, -3.5);
    wallMesh.receiveShadow = true;
    scene.add(wallMesh);

    // Rounded wooden potting board centered under pot with scattered soil specks!
    const boardShape = new THREE.Shape();
    const bw = 1.25;
    const bh = 0.85;
    const br = 0.28;
    boardShape.moveTo(-bw + br, -bh);
    boardShape.lineTo(bw - br, -bh);
    boardShape.quadraticCurveTo(bw, -bh, bw, -bh + br);
    boardShape.lineTo(bw, bh - br);
    boardShape.quadraticCurveTo(bw, bh, bw - br, bh);
    boardShape.lineTo(-bw + br, bh);
    boardShape.quadraticCurveTo(-bw, bh, -bw, bh - br);
    boardShape.lineTo(-bw, -bh + br);
    boardShape.quadraticCurveTo(-bw, -bh, -bw + br, -bh);
    const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
    });
    boardGeo.rotateX(-Math.PI / 2);
    const boardMesh = new THREE.Mesh(
      boardGeo,
      new THREE.MeshStandardMaterial({
        map: boardTex,
        roughness: 0.82,
      })
    );
    boardMesh.position.set(0, 0.002, 0.14);
    boardMesh.receiveShadow = true;
    boardMesh.castShadow = true;
    scene.add(boardMesh);

    // Tiny 3D spilled soil & perlite crumbs on the board (super tactile!)
    const crumbSoilMat = new THREE.MeshStandardMaterial({ color: '#4E3522', roughness: 0.96 });
    const crumbPerliteMat = new THREE.MeshStandardMaterial({ color: '#EFE9DC', roughness: 0.9 });
    const crumbGeo = new THREE.DodecahedronGeometry(0.025, 0);
    for (let i = 0; i < 34; i++) {
      const m = new THREE.Mesh(crumbGeo, i % 5 === 0 ? crumbPerliteMat : crumbSoilMat);
      const ang = (i * 1.9) % (Math.PI * 2);
      const dist = 0.62 + (i % 7) * 0.085;
      m.position.set(
        -0.42 + Math.cos(ang) * dist * 0.72,
        0.082,
        0.48 + Math.sin(ang) * dist * 0.36
      );
      m.scale.setScalar(0.55 + (i % 4) * 0.32);
      scene.add(m);
    }

    // Contact shadow plane directly under hero pot
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 2.0),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.088, 0);
    scene.add(contactShadow);

    // ==================== STUDIO PROPS (matching screenshots!) ====================
    // 1. Cream enamel watering can + live pouring stream arc
    const canRig = new THREE.Group();
    const wateringCan = buildWateringCan();
    canRig.add(wateringCan);

    // Arcing translucent water stream + animated flowing droplets + soil splash ripples
    const streamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.46, 0.96, 0),
      new THREE.Vector3(1.68, 0.78, 0),
      new THREE.Vector3(1.78, 0.42, 0),
      new THREE.Vector3(1.82, -0.02, 0),
    ]);
    const pourStreamMat = new THREE.MeshPhysicalMaterial({
      color: '#7EC8F2',
      roughness: 0.05,
      transmission: 0.12,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
    });
    const pourStream = new THREE.Mesh(
      new THREE.TubeGeometry(streamCurve, 24, 0.032, 10, false),
      pourStreamMat
    );
    canRig.add(pourStream);

    const pourBeadGeo = new THREE.SphereGeometry(0.032, 8, 8);
    const pourBeadMat = new THREE.MeshPhysicalMaterial({
      color: '#B5E4FF',
      roughness: 0.08,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const pourBeads: { mesh: THREE.Mesh; offset: number; speed: number; spreadZ: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const bead = new THREE.Mesh(pourBeadGeo, pourBeadMat);
      canRig.add(bead);
      pourBeads.push({
        mesh: bead,
        offset: i / 10,
        speed: 1.35 + (i % 3) * 0.22,
        spreadZ: ((i % 5) - 2) * 0.014,
      });
    }
    scene.add(canRig);

    // Expanding concentric splash ripple rings on top of the pot soil when pouring
    const rippleRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
    for (let i = 0; i < 2; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: '#BCE5FB',
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.092, 24), rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.set(-0.24, 1.12, 0.08);
      scene.add(rMesh);
      rippleRings.push({ mesh: rMesh, mat: rMat, phase: i * 0.5 });
    }

    // 2. Cream ceramic potting-mix bowl & pale wooden soil scoop (right side!)
    const bowlRig = new THREE.Group();
    const bowlOuter = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 0),
          new THREE.Vector2(0.42, 0),
          new THREE.Vector2(0.68, 0.3),
          new THREE.Vector2(0.72, 0.56),
        ],
        28
      ),
      new THREE.MeshStandardMaterial({ color: '#EAE2CE', roughness: 0.52 })
    );
    bowlOuter.castShadow = true;
    bowlOuter.receiveShadow = true;
    const bowlSoil = new THREE.Mesh(
      new THREE.SphereGeometry(0.64, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
      soilFillMat
    );
    bowlSoil.scale.set(1.0, 0.34, 1.0);
    bowlSoil.position.y = 0.36;
    // Wooden soil scoop tucked diagonally inside bowl
    const scoop = new THREE.Group();
    const scoopHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.045, 0.4, 10),
      new THREE.MeshStandardMaterial({ color: '#DEC9A4', roughness: 0.75 })
    );
    scoopHandle.rotation.z = Math.PI / 2;
    scoopHandle.position.x = 0.36;
    const scoopCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.52, 14, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({
        color: '#E5D3B3',
        roughness: 0.76,
        side: THREE.DoubleSide,
      })
    );
    scoopCup.rotation.z = Math.PI / 2;
    scoopCup.position.x = -0.05;
    const scoopSoil = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.08, 0.24),
      soilFillMat
    );
    scoopSoil.position.set(-0.05, 0.02, 0);
    scoop.add(scoopHandle, scoopCup, scoopSoil);
    scoop.position.set(0.05, 0.56, 0.06);
    scoop.rotation.set(0.18, -0.35, 0.26);
    bowlRig.add(bowlOuter, bowlSoil, scoop);
    bowlRig.position.set(1.92, 0.0, -0.35);
    scene.add(bowlRig);

    // 3. Biodegradable 4-cell peat seedling tray (left foreground, Tomatoes)
    const trayProp = new THREE.Group();
    const peatMat = new THREE.MeshStandardMaterial({ color: '#B5966F', roughness: 0.94 });
    const trayBase = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.78), peatMat);
    trayBase.position.y = 0.11;
    trayBase.castShadow = true;
    trayProp.add(trayBase);
    [
      [-0.2, -0.18],
      [0.2, -0.18],
      [-0.2, 0.18],
      [0.2, 0.18],
    ].forEach(([cx, cz]) => {
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.29), soilFillMat);
      cell.position.set(cx, 0.21, cz);
      trayProp.add(cell);
    });
    trayProp.position.set(-1.92, 0.0, 0.62);
    trayProp.rotation.y = 0.28;
    scene.add(trayProp);

    // 4. Illustrated standing seed packet!
    const packetMat = new THREE.MeshStandardMaterial({
      map: seedTexMap.tomatoes,
      roughness: 0.88,
    });
    const packetMesh = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.76, 0.028), [
      new THREE.MeshStandardMaterial({ color: '#DFD4BC' }),
      new THREE.MeshStandardMaterial({ color: '#DFD4BC' }),
      new THREE.MeshStandardMaterial({ color: '#DFD4BC' }),
      new THREE.MeshStandardMaterial({ color: '#DFD4BC' }),
      packetMat,
      new THREE.MeshStandardMaterial({ color: '#E4D9C1' }),
    ]);
    packetMesh.position.set(-1.26, 0.36, 0.98);
    packetMesh.rotation.set(-0.24, 0.36, 0.0);
    packetMesh.castShadow = true;
    scene.add(packetMesh);

    // 5. Olive-green nursery starter pot (holds seedling during Step 1–3!)
    const starterPotGroup = new THREE.Group();
    const oliveMat = new THREE.MeshStandardMaterial({ color: '#6E7F47', roughness: 0.65 });
    const sPotBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 22), oliveMat);
    sPotBody.position.y = 0.21;
    sPotBody.castShadow = true;
    const sPotRim = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.28, 0.06, 22), oliveMat);
    sPotRim.position.y = 0.41;
    const sPotSoil = new THREE.Mesh(new THREE.CircleGeometry(0.24, 18), soilFillMat);
    sPotSoil.rotation.x = -Math.PI / 2;
    sPotSoil.position.y = 0.425;
    starterPotGroup.add(sPotBody, sPotRim, sPotSoil);
    starterPotGroup.position.set(1.18, 0.0, 0.28);
    scene.add(starterPotGroup);

    // 6. Clipped lower tomato leaves resting flat on the bench (Step 3–7!)
    const clippedLeavesGroup = new THREE.Group();
    const leafMat = new THREE.MeshPhysicalMaterial({
      color: '#5C983E',
      roughness: 0.46,
      clearcoat: 0.16,
      clearcoatRoughness: 0.54,
      side: THREE.DoubleSide,
    });
    const leafDarkMat = new THREE.MeshPhysicalMaterial({
      color: '#3F6F36',
      roughness: 0.42,
      clearcoat: 0.2,
      clearcoatRoughness: 0.5,
      side: THREE.DoubleSide,
    });
    [
      { x: 1.54, z: 0.68, rot: 0.8 },
      { x: 1.88, z: 0.58, rot: -0.45 },
      { x: 1.38, z: 0.92, rot: 2.1 },
    ].forEach(({ x, z, rot }) => {
      const lf = makeLeaf(0.32, 0.16, leafMat, 0.015);
      lf.position.set(x, 0.025, z);
      lf.rotation.set(0.05, rot, 0.04);
      clippedLeavesGroup.add(lf);
    });
    scene.add(clippedLeavesGroup);

    // 7. Strawberry-specific props: berry bowl, golden straw pile & linen mat w/ crowns
    const strawPropsGroup = new THREE.Group();
    // Little kraft berry bowl filled with tapered red strawberries & leafy green calyx caps
    const berryBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.24, 0.22, 20),
      new THREE.MeshStandardMaterial({ color: '#D3C2A3', roughness: 0.9 })
    );
    berryBowl.position.set(-1.35, 0.11, 0.72);
    berryBowl.castShadow = true;
    strawPropsGroup.add(berryBowl);
    const berryMat = new THREE.MeshPhysicalMaterial({
      color: '#C9283B',
      roughness: 0.24,
      clearcoat: 0.28,
      clearcoatRoughness: 0.36,
    });
    const berryGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.001, -0.095),
        new THREE.Vector2(0.048, -0.06),
        new THREE.Vector2(0.084, 0.0),
        new THREE.Vector2(0.078, 0.058),
        new THREE.Vector2(0.026, 0.085),
      ],
      14
    );
    const calyxGeo = new THREE.ConeGeometry(0.068, 0.028, 6);
    [
      [-1.44, 0.24, 0.68, 0.25],
      [-1.26, 0.24, 0.72, -0.35],
      [-1.36, 0.27, 0.64, 0.1],
      [-1.32, 0.25, 0.8, -0.18],
      [-1.48, 0.22, 0.78, 0.4],
    ].forEach(([bx, by, bz, tilt]) => {
      const berry = new THREE.Group();
      const body = new THREE.Mesh(berryGeo, berryMat);
      const cap = new THREE.Mesh(calyxGeo, leafDarkMat);
      cap.position.y = 0.086;
      cap.rotation.x = Math.PI;
      berry.add(body, cap);
      berry.position.set(bx, by, bz);
      berry.rotation.set(tilt, bx * 3, tilt * 0.6);
      strawPropsGroup.add(berry);
    });
    // Golden straw mulch pile (left)
    const strawPileMat = new THREE.MeshStandardMaterial({ color: '#E2C978', roughness: 0.94 });
    const strawGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.52, 5);
    for (let i = 0; i < 20; i++) {
      const st = new THREE.Mesh(strawGeo, strawPileMat);
      st.position.set(-2.05 + (i % 5) * 0.1, 0.03 + Math.floor(i / 5) * 0.018, 0.2 + (i % 3) * 0.08);
      st.rotation.set(Math.PI / 2, (i * 0.8) % Math.PI, (i * 0.5) % Math.PI);
      strawPropsGroup.add(st);
    }
    // Woven linen mat holding dormant crowns in foreground
    const matMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.016, 0.62),
      new THREE.MeshStandardMaterial({ map: linenTex, roughness: 0.96 })
    );
    matMesh.position.set(0.32, 0.01, 1.05);
    matMesh.rotation.y = -0.06;
    strawPropsGroup.add(matMesh);
    // Two little dormant bare-root crowns on the cloth
    const rootMat = new THREE.MeshStandardMaterial({ color: '#E7D8BA', roughness: 0.88 });
    [0.52, 0.82].forEach((cx) => {
      const cr = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#8A5434', roughness: 0.86 })
      );
      cr.position.set(cx, 0.08, 1.05);
      strawPropsGroup.add(cr);
      for (let r = 0; r < 3; r++) {
        const wisp = new THREE.Mesh(strawGeo, rootMat);
        wisp.scale.set(0.7, 0.6, 0.7);
        wisp.position.set(cx - 0.14, 0.04, 1.04 + (r - 1) * 0.04);
        wisp.rotation.set(Math.PI / 2, 0.15 * r, Math.PI / 2);
        strawPropsGroup.add(wisp);
      }
    });
    scene.add(strawPropsGroup);

    // Soft distant background plant on upper-right (editorial depth!)
    const bgPlantGroup = new THREE.Group();
    const bgPot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 0.62, 16),
      new THREE.MeshStandardMaterial({ color: '#C67A52', roughness: 0.9 })
    );
    bgPot.position.set(2.85, 1.35, -2.55);
    bgPlantGroup.add(bgPot);
    for (let i = 0; i < 4; i++) {
      const blade = makeLeaf(1.3, 0.24, leafDarkMat);
      blade.position.set(2.85, 1.62, -2.55);
      blade.rotation.set(-0.2 + i * 0.08, (i - 1.5) * 0.45, 0);
      bgPlantGroup.add(blade);
    }
    scene.add(bgPlantGroup);

    // ==================== MAIN POT RIG (Cutaway + Whole Solid crossfade!) ====================
    const potRig = new THREE.Group();
    const basePotY = 0.085; // sits flush on top of wooden potting board!
    potRig.position.y = basePotY;

    const vesselCutStd = buildCutawayPot({
      topOuterR: 0.92,
      botOuterR: 0.68,
      height: 1.24,
      wallThick: 0.08,
      rimH: 0.15,
      rimExtraR: 0.08,
      outerMat: terracottaOuterMat,
      innerMat: terracottaInnerMat,
      cutMat: terracottaCutMat,
      isFull: false,
    });
    const vesselFullStd = buildCutawayPot({
      topOuterR: 0.92,
      botOuterR: 0.68,
      height: 1.24,
      wallThick: 0.08,
      rimH: 0.15,
      rimExtraR: 0.08,
      outerMat: terracottaOuterMat,
      innerMat: terracottaInnerMat,
      cutMat: terracottaCutMat,
      isFull: true,
    });
    const vesselCutWide = buildCutawayPot({
      topOuterR: 1.15,
      botOuterR: 0.88,
      height: 1.0,
      wallThick: 0.08,
      rimH: 0.14,
      rimExtraR: 0.08,
      outerMat: terracottaOuterMat,
      innerMat: terracottaInnerMat,
      cutMat: terracottaCutMat,
      isFull: false,
    });
    const vesselFullWide = buildCutawayPot({
      topOuterR: 1.15,
      botOuterR: 0.88,
      height: 1.0,
      wallThick: 0.08,
      rimH: 0.14,
      rimExtraR: 0.08,
      outerMat: terracottaOuterMat,
      innerMat: terracottaInnerMat,
      cutMat: terracottaCutMat,
      isFull: true,
    });
    const vesselClear = buildCutawayPot({
      topOuterR: 0.88,
      botOuterR: 0.66,
      height: 1.22,
      wallThick: 0.045,
      rimH: 0.11,
      rimExtraR: 0.055,
      outerMat: clearPotOuterMat,
      innerMat: clearPotOuterMat,
      cutMat: clearPotCutMat,
      isSlotted: true,
    });
    const vesselTray = buildCutawayPot({
      topOuterR: 1.38,
      botOuterR: 1.22,
      height: 0.44,
      wallThick: 0.065,
      rimH: 0.08,
      rimExtraR: 0.065,
      outerMat: terracottaOuterMat,
      innerMat: terracottaInnerMat,
      cutMat: terracottaCutMat,
    });

    // Clear glass water jar (Avocado & Strawberry soak)
    const vesselJar = new THREE.Group();
    const jarWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.54, 1.18, 32, 1, true),
      glassMat
    );
    jarWall.position.y = 0.61;
    const jarBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.54, 0.06, 28),
      glassMat
    );
    jarBase.position.y = 0.03;
    const jarRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.025, 10, 32),
      new THREE.MeshStandardMaterial({
        color: '#CBE2EA',
        roughness: 0.15,
        transparent: true,
        opacity: 0.82,
      })
    );
    jarRim.rotation.x = Math.PI / 2;
    jarRim.position.y = 1.2;
    const jarWater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.51, 0.5, 0.82, 28),
      waterBodyMat
    );
    jarWater.position.y = 0.45;
    vesselJar.add(jarWall, jarBase, jarRim, jarWater);

    // Pot feet for lavender
    const potFeetGroup = new THREE.Group();
    const footGeo = new THREE.BoxGeometry(0.26, 0.12, 0.24);
    [
      [-0.56, 0.06, 0.24],
      [0.56, 0.06, 0.24],
      [0, 0.06, -0.58],
    ].forEach(([fx, fy, fz]) => {
      const f = new THREE.Mesh(footGeo, terracottaCutMat);
      f.position.set(fx, fy, fz);
      f.castShadow = true;
      potFeetGroup.add(f);
    });

    potRig.add(
      vesselCutStd,
      vesselFullStd,
      vesselCutWide,
      vesselFullWide,
      vesselClear,
      vesselTray,
      vesselJar,
      potFeetGroup
    );
    scene.add(potRig);

    // Soil Cross-Section Core (with full top cap option when solid pot!)
    const soilGroup = new THREE.Group();
    const soilCylCut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.83, 0.61, 1.0, 28, 1, false, 0.94, Math.PI * 2 - 1.88),
      soilFillMat
    );
    const soilCapPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.0), soilFillMat);
    soilCapPlane.position.set(0, 0, 0.3);
    const soilTopDiskFull = new THREE.Mesh(new THREE.CircleGeometry(0.82, 32), soilFillMat);
    soilTopDiskFull.rotation.x = -Math.PI / 2;
    soilTopDiskFull.position.y = 0.5;
    const waterlogPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.34), waterlogBandMat);
    waterlogPlane.position.set(0, -0.32, 0.32);
    soilGroup.add(soilCylCut, soilCapPlane, soilTopDiskFull, waterlogPlane);
    potRig.add(soilGroup);

    // Mulch ring
    const mulchGroup = new THREE.Group();
    const mulchStrawMat = new THREE.MeshStandardMaterial({ color: '#E2C368', roughness: 0.92 });
    const mulchBarkMat = new THREE.MeshStandardMaterial({ color: '#6E4932', roughness: 0.95 });
    const mulchGritMat = new THREE.MeshStandardMaterial({ color: '#CBC6BC', roughness: 0.88 });
    const mulchPieces: THREE.Mesh[] = [];
    const gritGeo = new THREE.DodecahedronGeometry(0.06, 0);
    for (let i = 0; i < 18; i++) {
      const a = 0.4 + (i / 18) * (Math.PI * 2 - 0.8);
      const rad = 0.3 + ((i * 37) % 10) * 0.04;
      const m = new THREE.Mesh(i % 2 === 0 ? strawGeo : gritGeo, mulchStrawMat);
      m.position.set(Math.sin(a) * rad, 0.02, Math.cos(a) * rad);
      m.rotation.set(Math.PI / 2, (i * 0.7) % Math.PI, (i * 1.1) % Math.PI);
      mulchPieces.push(m);
      mulchGroup.add(m);
    }
    potRig.add(mulchGroup);

    const stemMat = new THREE.MeshStandardMaterial({ color: '#548636', roughness: 0.64 });
    const rotRootMat = new THREE.MeshStandardMaterial({ color: '#583928', roughness: 0.95 });

    // ==================== 1. TOMATO MODEL ====================
    const tomatoGroup = new THREE.Group();
    const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 1.56, 12), stemMat);
    tStem.position.y = 0.78;
    tStem.castShadow = true;
    tomatoGroup.add(tStem);

    // Pale root bumps (primordia) along the bare stem!
    const bumpMat = new THREE.MeshStandardMaterial({ color: '#EFE6D0', roughness: 0.9 });
    const bumpGeo = new THREE.SphereGeometry(0.015, 6, 6);
    for (let i = 0; i < 14; i++) {
      const a = (i * 2.1) % (Math.PI * 2);
      const b = new THREE.Mesh(bumpGeo, bumpMat);
      b.position.set(Math.sin(a) * 0.056, 0.24 + i * 0.042, Math.cos(a) * 0.056);
      tomatoGroup.add(b);
    }

    // Main old root ball
    const tOldRoots = new THREE.Group();
    [
      [[0, 0.04, 0], [-0.18, -0.08, 0.26], [-0.34, -0.26, 0.36]],
      [[0, 0.04, 0], [0.16, -0.08, 0.28], [0.3, -0.26, 0.36]],
      [[0, 0.02, 0], [-0.08, -0.14, 0.28], [-0.14, -0.34, 0.38]],
      [[0, 0.02, 0], [0.09, -0.14, 0.28], [0.06, -0.36, 0.38]],
    ].forEach((pts) => tOldRoots.add(makeTube(pts as [number, number, number][], 0.02, rootMat)));
    tomatoGroup.add(tOldRoots);

    // Crisp white adventitious roots unfurling along the buried stem (front of cutaway!)
    const tAdvRoots = new THREE.Group();
    const whiteRootMat = new THREE.MeshStandardMaterial({ color: '#F8F2E4', roughness: 0.85 });
    [
      [[0, 0.42, 0.06], [-0.18, 0.34, 0.26], [-0.32, 0.2, 0.38]],
      [[0, 0.5, 0.06], [0.18, 0.42, 0.26], [0.3, 0.28, 0.38]],
      [[0, 0.62, 0.06], [-0.16, 0.54, 0.28], [-0.26, 0.42, 0.38]],
      [[0, 0.72, 0.06], [0.16, 0.64, 0.28], [0.26, 0.5, 0.38]],
      [[0, 0.82, 0.06], [-0.12, 0.74, 0.28], [-0.2, 0.64, 0.38]],
      [[0, 0.82, 0.06], [0.12, 0.76, 0.28], [0.2, 0.66, 0.38]],
    ].forEach((pts) =>
      tAdvRoots.add(makeTube(pts as [number, number, number][], 0.017, whiteRootMat))
    );
    tomatoGroup.add(tAdvRoots);

    // Lower leaves (removed in step 3)
    const tLowerLeaves = new THREE.Group();
    const tLowL = makeLeaf(0.46, 0.22, leafMat);
    tLowL.position.set(-0.04, 0.52, 0.04);
    tLowL.rotation.set(0.32, Math.PI * 0.58, 0);
    const tLowR = makeLeaf(0.46, 0.22, leafMat);
    tLowR.position.set(0.04, 0.62, 0.04);
    tLowR.rotation.set(0.32, -Math.PI * 0.58, 0);
    tLowerLeaves.add(tLowL, tLowR);
    tomatoGroup.add(tLowerLeaves);

    // Lush healthy top canopy
    const tCanopy = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const lf = makeLeaf(0.56, 0.28, leafMat);
      lf.position.set(Math.sin(a) * 0.04, 1.24 + (i % 3) * 0.14, Math.cos(a) * 0.04);
      lf.rotation.set(0.44, a, 0);
      tCanopy.add(lf);
    }
    const tFruits = new THREE.Group();
    const tf1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), berryMat);
    tf1.position.set(-0.22, 1.2, 0.18);
    const tf2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), berryMat);
    tf2.position.set(0.22, 1.32, 0.14);
    tFruits.add(tf1, tf2);
    tCanopy.add(tFruits);
    tomatoGroup.add(tCanopy);

    // Dashed old soil line marker for Step 4
    const oldSoilLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.018, 0.02),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
    );
    oldSoilLine.position.set(0, 0.56, 0.42);
    potRig.add(oldSoilLine);

    // Bamboo stake & figure-8 tie
    const tStakeGroup = new THREE.Group();
    const stakeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 2.25, 10),
      new THREE.MeshStandardMaterial({ color: '#A37A4B', roughness: 0.85 })
    );
    stakeMesh.position.set(0.4, 1.12, 0.02);
    stakeMesh.castShadow = true;
    const twineMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.018, 8, 22),
      new THREE.MeshStandardMaterial({ color: '#DDC084', roughness: 0.92 })
    );
    twineMesh.scale.set(1.45, 0.48, 0.5);
    twineMesh.rotation.x = Math.PI / 2;
    twineMesh.position.set(0.2, 1.54, 0.02);
    tStakeGroup.add(stakeMesh, twineMesh);
    potRig.add(tStakeGroup);
    potRig.add(tomatoGroup);

    // ==================== 2. STRAWBERRY MODEL ====================
    const strawGroup = new THREE.Group();
    const sCrownMat = new THREE.MeshStandardMaterial({ color: '#8C5835', roughness: 0.82 });
    const sCrown = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), sCrownMat);
    sCrown.scale.set(1.0, 1.15, 0.95);
    strawGroup.add(sCrown);

    const sRoots = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = -0.9 + (i / 5) * 1.8;
      sRoots.add(
        makeTube(
          [
            [Math.sin(a) * 0.06, -0.06, Math.cos(a) * 0.04],
            [Math.sin(a) * 0.28, -0.26, Math.cos(a) * 0.2],
            [Math.sin(a) * 0.48, -0.46, Math.cos(a) * 0.24],
          ],
          0.018,
          rootMat
        )
      );
    }
    strawGroup.add(sRoots);
    const sLeaves = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const lf = makeLeaf(0.56, 0.34, leafMat);
      lf.position.set(0, 0.14, 0);
      lf.rotation.set(-0.28 + (i % 2) * 0.18, a, 0);
      sLeaves.add(lf);
    }
    strawGroup.add(sLeaves);
    const sFruits = new THREE.Group();
    const berryConeGeo = new THREE.ConeGeometry(0.088, 0.2, 12);
    berryConeGeo.rotateX(Math.PI);
    [
      [-0.58, 0.1, 0.36],
      [0.62, 0.08, 0.32],
    ].forEach(([bx, by, bz]) => {
      const b = new THREE.Mesh(berryConeGeo, berryMat);
      b.position.set(bx, by, bz);
      sFruits.add(b);
    });
    strawGroup.add(sFruits);
    const sMound = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 0.42, 22, 1, false, 0.9, Math.PI * 2 - 1.8),
      soilFillMat
    );
    sMound.position.set(0, 0.62, 0);
    potRig.add(sMound);
    potRig.add(strawGroup);

    // ==================== 3. AVOCADO MODEL ====================
    const avoGroup = new THREE.Group();
    const pitGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, -0.26),
        new THREE.Vector2(0.18, -0.24),
        new THREE.Vector2(0.28, -0.1),
        new THREE.Vector2(0.27, 0.08),
        new THREE.Vector2(0.16, 0.24),
        new THREE.Vector2(0.04, 0.34),
        new THREE.Vector2(0.0, 0.36),
      ],
      24
    );
    avoGroup.add(new THREE.Mesh(pitGeo, new THREE.MeshStandardMaterial({ color: '#9D6840', roughness: 0.72 })));
    const toothpickGroup = new THREE.Group();
    const pickGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8);
    const pickMat = new THREE.MeshStandardMaterial({ color: '#CFA972', roughness: 0.75 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const pk = new THREE.Mesh(pickGeo, pickMat);
      pk.position.set(Math.sin(a) * 0.42, 0.05, Math.cos(a) * 0.42);
      pk.rotation.set(Math.cos(a) * 1.25, 0, -Math.sin(a) * 1.25);
      toothpickGroup.add(pk);
    }
    avoGroup.add(toothpickGroup);
    const avoRoot = makeTube([[0, -0.26, 0], [-0.04, -0.52, 0.03], [0.05, -0.82, 0]], 0.032, whiteRootMat);
    avoGroup.add(avoRoot);
    const avoShoot = new THREE.Group();
    const avoStem = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.95, 10), stemMat);
    avoStem.position.y = 0.78;
    avoShoot.add(avoStem);
    const avoTallLeaves = new THREE.Group();
    const al1 = makeLeaf(0.46, 0.22, leafMat);
    al1.position.set(-0.02, 1.18, 0);
    al1.rotation.set(0.32, Math.PI * 0.62, 0);
    const al2 = makeLeaf(0.46, 0.22, leafMat);
    al2.position.set(0.02, 1.14, 0);
    al2.rotation.set(0.32, -Math.PI * 0.62, 0);
    avoTallLeaves.add(al1, al2);
    avoShoot.add(avoTallLeaves);
    const avoBranches = new THREE.Group();
    [Math.PI * 0.52, -Math.PI * 0.52, 0.25].forEach((rotY, idx) => {
      const br = makeLeaf(0.54, 0.26, idx === 2 ? leafDarkMat : leafMat);
      br.position.set(0, 0.86 + idx * 0.04, 0);
      br.rotation.set(0.3, rotY, 0);
      avoBranches.add(br);
    });
    avoShoot.add(avoBranches);
    avoGroup.add(avoShoot);
    potRig.add(avoGroup);

    // ==================== 4. ORCHID MODEL ====================
    const orchidGroup = new THREE.Group();
    const oRootMat = new THREE.MeshStandardMaterial({ color: '#BDC6BF', roughness: 0.78 });
    [
      [[-0.08, 0.06, 0.02], [-0.36, -0.22, 0.22], [-0.24, -0.58, 0.34], [0.06, -0.78, 0.26]],
      [[0.08, 0.06, 0.04], [0.34, -0.24, 0.24], [0.22, -0.62, 0.36], [-0.14, -0.72, 0.26]],
    ].forEach((pts) => orchidGroup.add(makeTube(pts as [number, number, number][], 0.046, oRootMat)));
    const oDeadRoots = makeTube([[0.14, -0.05, 0.06], [0.32, -0.38, 0.28], [0.24, -0.66, 0.26]], 0.036, rotRootMat);
    orchidGroup.add(oDeadRoots);
    const oAerialRoots = new THREE.Group();
    const airMat = new THREE.MeshStandardMaterial({ color: '#C5CCC6', roughness: 0.72 });
    oAerialRoots.add(makeTube([[-0.14, 0.14, 0.08], [-0.64, 0.28, 0.16], [-0.96, 0.56, 0.14]], 0.038, airMat));
    oAerialRoots.add(makeTube([[0.14, 0.14, 0.08], [0.64, 0.26, 0.16], [0.98, 0.44, 0.12]], 0.036, airMat));
    orchidGroup.add(oAerialRoots);
    const oLeaves = new THREE.Group();
    [
      { rotY: Math.PI * 0.56, len: 0.84, rotX: 0.14 },
      { rotY: -Math.PI * 0.56, len: 0.84, rotX: 0.16 },
      { rotY: Math.PI * 0.24, len: 0.64, rotX: -0.22 },
    ].forEach(({ rotY, len, rotX }) => {
      const lf = makeLeaf(len, 0.34, leafDarkMat, 0.045);
      lf.position.y = 0.14;
      lf.rotation.set(rotX, rotY, 0);
      oLeaves.add(lf);
    });
    orchidGroup.add(oLeaves);
    orchidGroup.add(makeTube([[0.06, 0.18, -0.02], [0.14, 0.78, 0], [0.44, 1.18, 0.06], [0.78, 1.05, 0.1]], 0.024, stemMat));
    const oFlowers = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({ color: '#B55A8E', roughness: 0.42 });
    [
      [0.44, 1.16, 0.09],
      [0.64, 1.12, 0.11],
      [0.78, 1.02, 0.12],
    ].forEach(([fx, fy, fz]) => {
      const blm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), petalMat);
      blm.position.set(fx, fy, fz);
      oFlowers.add(blm);
    });
    orchidGroup.add(oFlowers);
    potRig.add(orchidGroup);

    // ==================== 5. SUCCULENT MODEL ====================
    const succGroup = new THREE.Group();
    const sLeafMat = new THREE.MeshStandardMaterial({ color: '#6AA893', roughness: 0.45 });
    const succLeafGeo = new THREE.SphereGeometry(0.24, 18, 14);
    succLeafGeo.scale(2.1, 0.38, 0.95);
    const succMother = new THREE.Mesh(succLeafGeo, sLeafMat);
    succMother.position.set(-0.16, 0.08, 0.08);
    succMother.rotation.z = -0.1;
    succGroup.add(succMother);
    const callusMat = new THREE.MeshStandardMaterial({ color: '#ECE0C6', roughness: 0.9 });
    const callusRing = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), callusMat);
    callusRing.scale.set(0.5, 0.92, 1.35);
    callusRing.position.set(0.31, 0.05, 0.08);
    succGroup.add(callusRing);
    const sPinkRoots = makeTube([[0.32, 0.04, 0.08], [0.42, -0.1, 0.14], [0.52, -0.26, 0.18]], 0.018, new THREE.MeshStandardMaterial({ color: '#E38A9E' }));
    succGroup.add(sPinkRoots);
    const sBaby = new THREE.Group();
    const babyMat = new THREE.MeshStandardMaterial({ color: '#7FC2A7', roughness: 0.44 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pet = makeLeaf(0.22, 0.14, babyMat, 0.032);
      pet.rotation.set(-0.35, a, 0);
      sBaby.add(pet);
    }
    sBaby.position.set(0.36, 0.12, 0.08);
    succGroup.add(sBaby);
    potRig.add(succGroup);

    // ==================== 6. LAVENDER MODEL ====================
    const lavGroup = new THREE.Group();
    const lavMoundMat = new THREE.MeshStandardMaterial({ color: '#7C9682', roughness: 0.82 });
    const lavBaseDome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 14), lavMoundMat);
    lavBaseDome.scale.set(1.12, 0.68, 0.95);
    lavBaseDome.position.y = 0.22;
    lavGroup.add(lavBaseDome);
    const lavSpikes = new THREE.Group();
    const spikeStemMat = new THREE.MeshStandardMaterial({ color: '#637C6A', roughness: 0.78 });
    const spikeBudMat = new THREE.MeshStandardMaterial({ color: '#6D57A5', roughness: 0.65 });
    [
      [-0.36, 0.26, -0.26],
      [-0.12, 0.34, -0.06],
      [0.12, 0.34, 0.08],
      [0.36, 0.26, 0.24],
    ].forEach(([sx, sy, rz]) => {
      const st = new THREE.Group();
      const sLine = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.86, 6), spikeStemMat);
      sLine.position.y = 0.43;
      const bud = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 6, 10), spikeBudMat);
      bud.position.y = 0.88;
      st.add(sLine, bud);
      st.position.set(sx, sy, 0.06);
      st.rotation.z = rz;
      lavSpikes.add(st);
    });
    lavGroup.add(lavSpikes);
    potRig.add(lavGroup);

    // ==================== 7. PEPPER MODEL ====================
    const pepperGroup = new THREE.Group();
    const pStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 1.12, 12), stemMat);
    pStem.position.y = 0.56;
    pStem.castShadow = true;
    pepperGroup.add(pStem);

    // Branching fork leaders
    const pForkLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.62, 10), stemMat);
    pForkLeft.position.set(-0.22, 1.24, 0.04);
    pForkLeft.rotation.z = 0.58;
    const pForkRight = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.62, 10), stemMat);
    pForkRight.position.set(0.22, 1.24, -0.02);
    pForkRight.rotation.z = -0.58;
    pepperGroup.add(pForkLeft, pForkRight);

    // Glossy broad pepper leaves
    const pCanopy = new THREE.Group();
    [
      [-0.36, 1.28, 0.14, -0.35, -0.4],
      [0.36, 1.26, 0.12, -0.32, 0.4],
      [-0.18, 1.48, -0.18, 0.3, -0.2],
      [0.22, 1.46, -0.14, 0.25, 0.22],
      [-0.52, 1.1, 0.04, -0.42, -0.7],
      [0.52, 1.12, 0.06, -0.42, 0.7],
    ].forEach(([lx, ly, lz, rx, rz], idx) => {
      const lf = makeLeaf(0.42, 0.24, idx % 2 === 0 ? leafMat : leafDarkMat, 0.02);
      lf.position.set(lx, ly, lz);
      lf.rotation.set(rx, idx * 0.9, rz);
      pCanopy.add(lf);
    });
    pepperGroup.add(pCanopy);

    // Glossy bell/chili pods (clearcoated)
    const pepperPods = new THREE.Group();
    const redPodMat = new THREE.MeshPhysicalMaterial({
      color: '#D9431C',
      roughness: 0.18,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    });
    const orangePodMat = new THREE.MeshPhysicalMaterial({
      color: '#EC8218',
      roughness: 0.18,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    });
    const podGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.002, -0.22),
        new THREE.Vector2(0.09, -0.18),
        new THREE.Vector2(0.14, -0.02),
        new THREE.Vector2(0.12, 0.12),
        new THREE.Vector2(0.04, 0.16),
      ],
      14
    );
    const pPod1 = new THREE.Mesh(podGeo, redPodMat);
    pPod1.position.set(-0.28, 0.92, 0.18);
    pPod1.rotation.z = 0.16;
    const pPod2 = new THREE.Mesh(podGeo, orangePodMat);
    pPod2.position.set(0.3, 0.94, 0.16);
    pPod2.rotation.z = -0.18;
    const pPod3 = new THREE.Mesh(podGeo, redPodMat);
    pPod3.scale.setScalar(0.8);
    pPod3.position.set(0.06, 1.08, -0.2);
    pepperPods.add(pPod1, pPod2, pPod3);
    pepperGroup.add(pepperPods);

    // First crown bud indicator before pinching
    const pCrownBud = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#F7E7B4', roughness: 0.65 })
    );
    pCrownBud.position.set(0, 1.06, 0.08);
    pepperGroup.add(pCrownBud);

    // Support bamboo cane
    const pStake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.036, 2.05, 8),
      new THREE.MeshStandardMaterial({ color: '#A37C4C', roughness: 0.85 })
    );
    pStake.position.set(0.36, 1.02, -0.12);
    pStake.castShadow = true;
    pepperGroup.add(pStake);
    potRig.add(pepperGroup);

    // ==================== 8. BASIL MODEL ====================
    const basilGroup = new THREE.Group();
    const basilStemMat = new THREE.MeshStandardMaterial({ color: '#397B35', roughness: 0.58 });
    const basilLeafMat = new THREE.MeshPhysicalMaterial({
      color: '#439741',
      roughness: 0.34,
      clearcoat: 0.28,
      clearcoatRoughness: 0.42,
      side: THREE.DoubleSide,
    });
    const basilTipGroup = new THREE.Group();
    const basilCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.052, 0.96, 10), basilStemMat);
    basilCenter.position.y = 0.48;
    basilGroup.add(basilCenter);

    // Opposite glossy rounded basil leaf pairs
    const addBasilPair = (parent: THREE.Object3D, y: number, len: number, wid: number, rotY: number) => {
      for (const side of [-1, 1]) {
        const lf = makeLeaf(len, wid, basilLeafMat, 0.04);
        lf.position.set(Math.cos(rotY) * side * 0.08, y, Math.sin(rotY) * side * 0.08);
        lf.rotation.set(-0.22, rotY + (side < 0 ? Math.PI : 0), -0.35);
        parent.add(lf);
      }
    };
    addBasilPair(basilGroup, 0.32, 0.44, 0.28, 0.0);
    addBasilPair(basilGroup, 0.54, 0.42, 0.26, Math.PI / 2);
    addBasilPair(basilGroup, 0.74, 0.38, 0.24, 0.3);
    // Two side stems branching outward after pinching
    const bSideBranches = new THREE.Group();
    addBasilPair(bSideBranches, 0.88, 0.34, 0.22, 0.1);
    addBasilPair(bSideBranches, 0.98, 0.3, 0.2, Math.PI / 2);
    basilGroup.add(bSideBranches);
    // Tall unpinched tip flower spike
    const bTipStem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.48, 8), basilStemMat);
    bTipStem.position.y = 1.1;
    const bTipFlower = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.22, 6, 10),
      new THREE.MeshStandardMaterial({ color: '#D8DFC8', roughness: 0.7 })
    );
    bTipFlower.position.y = 1.38;
    basilTipGroup.add(bTipStem, bTipFlower);
    basilGroup.add(basilTipGroup);
    // Companion stems to look lush in wide pot
    [-0.36, 0.36].forEach((ox, idx) => {
      const sub = new THREE.Group();
      const sMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.72, 8), basilStemMat);
      sMesh.position.y = 0.36;
      sub.add(sMesh);
      addBasilPair(sub, 0.32, 0.36, 0.22, idx * 0.6 + 0.3);
      addBasilPair(sub, 0.56, 0.32, 0.2, idx * 0.6 + 1.8);
      sub.position.set(ox, 0, 0.14);
      sub.rotation.z = ox > 0 ? -0.14 : 0.14;
      basilGroup.add(sub);
    });
    potRig.add(basilGroup);

    // ==================== 9. CARROT MODEL ====================
    const carrotGroup = new THREE.Group();
    const carrotMat = new THREE.MeshStandardMaterial({ color: '#E36C1C', roughness: 0.58 });
    const carrotTopMat = new THREE.MeshStandardMaterial({ color: '#4E9441', roughness: 0.72, side: THREE.DoubleSide });
    const carrotEntries: THREE.Group[] = [];
    const carrotGeo = new THREE.ConeGeometry(0.115, 0.74, 14);
    const carrotPositions = [
      { x: -0.32, z: 0.26, crowdedOnly: false },
      { x: 0.0, z: 0.28, crowdedOnly: false },
      { x: 0.32, z: 0.26, crowdedOnly: false },
      { x: -0.16, z: 0.34, crowdedOnly: true },
      { x: 0.16, z: 0.34, crowdedOnly: true },
    ];
    carrotPositions.forEach(({ x, z, crowdedOnly }, idx) => {
      const c = new THREE.Group();
      const rootMesh = new THREE.Mesh(carrotGeo, carrotMat);
      rootMesh.position.y = -0.36;
      rootMesh.rotation.x = Math.PI; // point down into the sifted soil cutaway!
      rootMesh.scale.set(crowdedOnly ? 0.55 : 1, 1, crowdedOnly ? 0.55 : 1);
      c.add(rootMesh);
      // Feathery fern-like foliage cluster above the soil
      for (let f = 0; f < 5; f++) {
        const ang = (f / 5) * Math.PI * 2 + idx * 0.4;
        const frond = makeLeaf(crowdedOnly ? 0.34 : 0.52, 0.09, carrotTopMat, 0.02);
        frond.position.set(Math.cos(ang) * 0.04, 0.02, Math.sin(ang) * 0.04);
        frond.rotation.set(-0.55 + Math.sin(ang) * 0.2, ang, 0.18);
        c.add(frond);
      }
      c.position.set(x, 0, z);
      c.userData = { crowdedOnly };
      carrotEntries.push(c);
      carrotGroup.add(c);
    });
    potRig.add(carrotGroup);

    // ==================== 10. SEED STARTING MODEL ====================
    const seedStartGroup = new THREE.Group();
    const ssSprouts: THREE.Group[] = [];
    const ssSeedMat = new THREE.MeshStandardMaterial({ color: '#E3CE9E', roughness: 0.72 });
    const ssDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({
        color: '#DCEEF5',
        roughness: 0.1,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    ssDome.scale.set(1.02, 0.56, 0.92);
    ssDome.position.y = 0.04;
    seedStartGroup.add(ssDome);

    [-0.58, 0, 0.58].forEach((sx, idx) => {
      const cell = new THREE.Group();
      const seedDot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), ssSeedMat);
      seedDot.scale.set(1.3, 0.65, 0.9);
      seedDot.position.y = 0.04;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.52, 8), stemMat);
      stalk.position.y = 0.26;
      const l1 = makeLeaf(0.24, 0.13, leafMat, 0.02);
      l1.position.set(-0.08, 0.48, 0);
      l1.rotation.set(-0.25, Math.PI, -0.35);
      const l2 = makeLeaf(0.24, 0.13, leafDarkMat, 0.02);
      l2.position.set(0.08, 0.48, 0);
      l2.rotation.set(-0.25, 0, -0.35);
      const sprout = new THREE.Group();
      sprout.add(stalk, l1, l2);
      sprout.position.set(sx, 0, idx % 2 === 0 ? 0.1 : -0.08);
      cell.add(seedDot, sprout);
      cell.userData = { seedDot, sprout };
      ssSprouts.push(cell);
      seedStartGroup.add(cell);
    });
    potRig.add(seedStartGroup);

    // ==================== 11. PROPAGATING CUTTINGS MODEL ====================
    const propGroup = new THREE.Group();
    const propStem = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 1.38, 10), stemMat);
    propStem.position.y = 0.14;
    propGroup.add(propStem);
    const propNode = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#469669', roughness: 0.6 })
    );
    propNode.position.y = -0.34;
    propGroup.add(propNode);

    const propLowerLeaves = new THREE.Group();
    [-1, 1].forEach((side) => {
      const lf = makeLeaf(0.32, 0.18, leafDarkMat, 0.02);
      lf.position.set(side * 0.12, -0.22, 0);
      lf.rotation.set(-0.2, side < 0 ? Math.PI : 0, -0.25);
      propLowerLeaves.add(lf);
    });
    propGroup.add(propLowerLeaves);

    [-1, 1].forEach((side) => {
      const topLf = makeLeaf(0.42, 0.24, leafMat, 0.03);
      topLf.position.set(side * 0.1, 0.68, 0.04);
      topLf.rotation.set(-0.32, side < 0 ? Math.PI : 0, -0.45);
      propGroup.add(topLf);
    });
    const propTopTip = makeLeaf(0.28, 0.16, leafMat, 0.02);
    propTopTip.position.set(0, 0.86, 0.04);
    propTopTip.rotation.set(-0.95, 0, 0);
    propGroup.add(propTopTip);

    const propRoots = new THREE.Group();
    const propRootMat = new THREE.MeshStandardMaterial({ color: '#F3E9D8', roughness: 0.85 });
    [
      [-0.24, -0.68, 0.12],
      [0.02, -0.78, -0.06],
      [0.26, -0.66, 0.08],
      [-0.12, -0.72, -0.18],
    ].forEach(([rx, ry, rz]) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.34, 0),
        new THREE.Vector3(rx * 0.55, -0.52, rz * 0.5),
        new THREE.Vector3(rx, ry, rz),
      ]);
      propRoots.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.018, 6, false), propRootMat));
    });
    propGroup.add(propRoots);
    potRig.add(propGroup);

    // ==================== 12. STEM GRAFTING MODEL ====================
    const graftGroup = new THREE.Group();
    const rootstockMat = new THREE.MeshStandardMaterial({ color: '#8C623D', roughness: 0.78 });
    const scionMat = new THREE.MeshStandardMaterial({ color: '#558438', roughness: 0.62 });
    const cambiumMat = new THREE.MeshStandardMaterial({
      color: '#A3E635',
      roughness: 0.4,
      emissive: '#4D7C0F',
      emissiveIntensity: 0.25,
    });
    const tapeMat = new THREE.MeshStandardMaterial({ color: '#F2E4C8', roughness: 0.76 });

    const gRootstock = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.88, 14), rootstockMat);
    gRootstock.position.y = 0.02;
    gRootstock.castShadow = true;
    graftGroup.add(gRootstock);

    const gCambium = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.116, 0.065, 16), cambiumMat);
    gCambium.position.y = 0.44;
    gCambium.rotation.z = 0.54;
    graftGroup.add(gCambium);

    const gScionGroup = new THREE.Group();
    const gScionStem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.78, 14), scionMat);
    gScionStem.position.y = 0.84;
    gScionStem.castShadow = true;
    gScionGroup.add(gScionStem);
    [-1, 1].forEach((side) => {
      const lf = makeLeaf(0.4, 0.22, leafMat, 0.02);
      lf.position.set(side * 0.14, 1.16, 0);
      lf.rotation.set(-0.26, side < 0 ? Math.PI : 0, -0.35);
      gScionGroup.add(lf);
    });
    graftGroup.add(gScionGroup);

    const gTape = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.36, 16), tapeMat);
    gTape.position.y = 0.44;
    graftGroup.add(gTape);
    potRig.add(graftGroup);

    // Subtle mist/drain droplets
    const dropsGroup = new THREE.Group();
    const dropMat = new THREE.MeshStandardMaterial({ color: '#5BA9E6', transparent: true, opacity: 0.82 });
    const dropGeo = new THREE.SphereGeometry(0.032, 8, 8);
    const dropItems = Array.from({ length: 8 }, (_, i) => {
      const m = new THREE.Mesh(dropGeo, dropMat);
      dropsGroup.add(m);
      return { mesh: m, phase: (i * 0.27) % 1, x: ((i % 4) - 1.5) * 0.18, z: (Math.floor(i / 4) - 0.5) * 0.16 };
    });
    potRig.add(dropsGroup);

    // Animation loop
    let rafId = 0;
    let disposed = false;
    let didSignalReady = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastResetToken = resetReqRef.current;
    let lastLessonForPacket: LessonId = propsRef.current.lessonId;
    const _vec = new THREE.Vector3();
    const _dropPt = new THREE.Vector3();

    const projectHotspots = () => {
      const cur = propsRef.current;
      const cw = container.clientWidth || 320;
      const ch = container.clientHeight || 290;
      const visible = cur.showLabels && !cur.sim && cur.hotspots.length > 0;
      const anchors = getHotspotAnchors(cur.lessonId, cur.stepIndex, cur.hotspots.length);

      for (let i = 0; i < 4; i++) {
        const line = lineRefs.current[i];
        const dot = dotRefs.current[i];
        const chip = chipRefs.current[i];
        if (!line || !dot || !chip) continue;
        if (!visible || i >= cur.hotspots.length) {
          line.style.opacity = '0';
          dot.style.opacity = '0';
          chip.style.opacity = '0';
          continue;
        }
        const anc = anchors[i];
        _vec.set(anc.pos[0], anc.pos[1], anc.pos[2]);
        _vec.project(camera);
        if (_vec.z > 1) {
          line.style.opacity = '0';
          dot.style.opacity = '0';
          chip.style.opacity = '0';
          continue;
        }
        const ax = (_vec.x * 0.5 + 0.5) * cw;
        const ay = (-_vec.y * 0.5 + 0.5) * ch;

        // Place white pill cleanly to left or right of the olive dot inside safe viewing band
        const isExpanded = cur.expandedHotspotIdx === i;
        const chipW = isExpanded ? Math.min(242, cw - 24) : Math.min(186, cw * 0.46);
        const topSafe = cur.fullScreen ? Math.min(184, ch * 0.26) : 92;
        const botSafe = cur.fullScreen ? cur.bottomSafePx + (isExpanded ? 68 : 42) : isExpanded ? 74 : 52;
        const targetY = Math.max(
          topSafe,
          Math.min(ch - botSafe, ay + (i - (cur.hotspots.length - 1) * 0.5) * 18)
        );
        const targetEdgeX =
          anc.side === 'left'
            ? Math.max(12 + Math.min(chipW, 160) * 0.55, ax - 36)
            : Math.min(cw - 12 - Math.min(chipW, 160) * 0.55, ax + 36);

        dot.setAttribute('cx', String(ax));
        dot.setAttribute('cy', String(ay));
        dot.style.opacity = '1';

        line.setAttribute('x1', String(ax));
        line.setAttribute('y1', String(ay));
        line.setAttribute('x2', String(targetEdgeX));
        line.setAttribute('y2', String(targetY));
        line.style.opacity = '1';

        chip.style.opacity = '1';
        chip.style.zIndex = isExpanded ? '30' : '10';
        chip.style.maxWidth = `${Math.round(chipW)}px`;
        chip.style.top = `${targetY}px`;
        if (isExpanded) {
          // Center expanded card neatly over its horizontal half so full text is easy to read
          const desiredLeft =
            anc.side === 'left'
              ? Math.max(12, Math.min(cw - chipW - 12, ax - chipW * 0.65))
              : Math.max(12, Math.min(cw - chipW - 12, ax - chipW * 0.35));
          chip.style.left = `${desiredLeft}px`;
          chip.style.right = 'auto';
        } else if (anc.side === 'left') {
          chip.style.left = `${Math.max(10, Math.min(ax - 22, cw * 0.38) - chipW)}px`;
          chip.style.right = 'auto';
        } else {
          chip.style.left = 'auto';
          chip.style.right = `${Math.max(10, cw - Math.max(ax + 22, cw * 0.62) - chipW)}px`;
        }
        chip.style.transform = 'translateY(-50%)';
      }
    };

    const afterDraw = (cb: () => void) => {
      if (isSoftwareGl) {
        renderer.getContext().finish();
        window.setTimeout(() => {
          if (!disposed) cb();
        }, 80);
      } else {
        rafId = window.requestAnimationFrame(cb);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const cur = propsRef.current;
      const { lessonId: id, stepIndex: s, sim: simState } = cur;
      const isSim = Boolean(simState);
      const health = simState?.healthStatus ?? 'thriving';
      const simDays = simState?.simulatedDays ?? 0;
      const isWilting = isSim && simDays >= 10 && health !== 'thriving';
      const hasRot = isSim && health === 'failing' && simDays >= 10;

      if (id !== lastLessonForPacket) {
        lastLessonForPacket = id;
        packetMat.map = seedTexMap[id];
        packetMat.needsUpdate = true;
      }

      const curAspect = (container.clientWidth || 320) / Math.max(1, container.clientHeight || 290);
      const presetKey = `${id}-${isSim ? 'sim' : s}-${cur.fullScreen ? 'fs' : 'card'}-${curAspect < 0.85 ? 'p' : 'l'}`;
      if (presetKey !== lastPresetKeyRef.current || resetReqRef.current !== lastResetToken) {
        lastPresetKeyRef.current = presetKey;
        lastResetToken = resetReqRef.current;
        const p = computeFramedPreset(id, s, isSim, cur.fullScreen, curAspect);
        camGoalPos.set(...p.pos);
        camGoalTarget.set(...p.target);
        camTransitionActive = true;
      }

      if (camTransitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, 5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, 5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, 5, dt);
        if (
          camera.position.distanceTo(camGoalPos) < 0.015 &&
          controls.target.distanceTo(camGoalTarget) < 0.015
        ) {
          camTransitionActive = false;
        }
      }
      controls.update();

      // Context-specific props visibility!
      trayProp.visible = id === 'tomatoes';
      packetMesh.visible =
        id === 'tomatoes' ||
        id === 'lavender' ||
        id === 'succulents' ||
        id === 'peppers' ||
        id === 'basil' ||
        id === 'carrots';
      starterPotGroup.visible = id === 'tomatoes' && !isSim && s <= 2;
      clippedLeavesGroup.visible = id === 'tomatoes' && !isSim && s >= 2;
      strawPropsGroup.visible = id === 'strawberries';

      // Watering can smoothly lifts & tilts to POUR on watering steps!
      const isPouring =
        (!isSim &&
          ((id === 'tomatoes' && s === 5) ||
            (id === 'strawberries' && s === 5) ||
            (id === 'orchids' && s === 6) ||
            (id === 'lavender' && s === 4) ||
            (id === 'peppers' && s === 4) ||
            (id === 'basil' && s === 4))) ||
        (isSim && (simState?.watering === 'base_deep' || simState?.watering === 'daily_heavy'));

      const targetCanX = isPouring ? -2.06 : -2.15;
      const targetCanY = isPouring ? 1.12 + Math.sin(elapsed * 2.2) * 0.022 : 0.0;
      const targetCanZ = isPouring ? 0.08 : -0.58;
      const targetCanRotZ = isPouring ? -0.45 + Math.sin(elapsed * 1.6) * 0.014 : 0.0;
      canRig.position.x = THREE.MathUtils.damp(canRig.position.x, targetCanX, 4.5, dt);
      canRig.position.y = THREE.MathUtils.damp(canRig.position.y, targetCanY, 4.5, dt);
      canRig.position.z = THREE.MathUtils.damp(canRig.position.z, targetCanZ, 4.5, dt);
      canRig.rotation.z = THREE.MathUtils.damp(canRig.rotation.z, targetCanRotZ, 4.5, dt);
      pourStream.visible = isPouring;
      pourStreamMat.opacity = isPouring ? 0.68 + Math.sin(elapsed * 14) * 0.12 : 0;

      // Animate falling water droplet beads along the curved pour trajectory
      for (let i = 0; i < pourBeads.length; i++) {
        const b = pourBeads[i];
        b.mesh.visible = isPouring;
        if (isPouring) {
          const t = (b.offset + elapsed * b.speed) % 1;
          streamCurve.getPoint(t, _dropPt);
          b.mesh.position.set(_dropPt.x, _dropPt.y, _dropPt.z + b.spreadZ);
          const stretch = 0.8 + t * 0.65;
          b.mesh.scale.set(0.8, stretch, 0.8);
        }
      }

      // Expanding concentric splash ripple rings on the wet soil surface
      for (let i = 0; i < rippleRings.length; i++) {
        const r = rippleRings[i];
        r.mesh.visible = isPouring;
        if (isPouring) {
          r.phase = (r.phase + dt * 0.92) % 1;
          const sc = 0.55 + r.phase * 2.4;
          r.mesh.scale.set(sc, sc, 1);
          r.mat.opacity = (1 - r.phase) * 0.52;
        }
      }

      // Gentle sunlit dust mote float
      const posAttr = moteGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        const bx = moteBase[i * 3];
        const by = moteBase[i * 3 + 1];
        const bz = moteBase[i * 3 + 2];
        posAttr.setXYZ(
          i,
          bx + Math.sin(elapsed * 0.35 + i * 1.3) * 0.14,
          by + Math.sin(elapsed * 0.28 + i * 0.9) * 0.1,
          bz + Math.cos(elapsed * 0.3 + i * 1.7) * 0.12
        );
      }
      posAttr.needsUpdate = true;

      // Switch full solid pot vs cutaway cross-section just like screenshots!
      const useFullPot =
        !isSim &&
        ((id === 'tomatoes' && (s === 4 || s === 5 || s === 6 || s === 2)) ||
          (id === 'strawberries' && (s === 5 || s === 6)) ||
          (id === 'peppers' && (s === 4 || s === 5)) ||
          (id === 'basil' && s >= 4));
      const useJar =
        (id === 'avocado' && (isSim ? simState?.potType === 'glass_jar' : s < 6)) ||
        (id === 'strawberries' && !isSim && s === 1) ||
        (id === 'propagating' && (isSim ? simState?.potType === 'glass_jar' : s < 5));
      const useClear =
        !useJar && (simState?.potType === 'clear_slotted' || (!isSim && id === 'orchids' && s >= 4));
      const useWide =
        !useJar &&
        !useClear &&
        (simState?.potType === 'wide_pot' || (!isSim && (id === 'strawberries' || id === 'basil')));
      const useTray =
        !useJar &&
        !useClear &&
        (simState?.potType === 'shallow_tray' || (!isSim && (id === 'succulents' || id === 'seed_starting')));

      vesselJar.visible = useJar;
      vesselClear.visible = useClear;
      vesselTray.visible = useTray;
      vesselCutWide.visible = useWide && !useFullPot;
      vesselFullWide.visible = useWide && useFullPot;
      vesselCutStd.visible = !useJar && !useClear && !useWide && !useTray && !useFullPot;
      vesselFullStd.visible = !useJar && !useClear && !useWide && !useTray && useFullPot;

      // No drainage hole material swap
      const outerSwap = simState?.potType === 'no_drainage' ? noDrainPotMat : terracottaOuterMat;
      [vesselCutStd, vesselFullStd, vesselCutWide, vesselFullWide].forEach((v) => {
        if (v.children[0] instanceof THREE.Mesh) v.children[0].material = outerSwap;
      });

      const raiseFeet = id === 'lavender' && (isSim ? Boolean(simState?.prepDone) : true);
      potFeetGroup.visible = raiseFeet;
      potRig.position.y = THREE.MathUtils.damp(potRig.position.y, raiseFeet ? basePotY + 0.12 : basePotY, 7, dt);

      // Medium swap
      const effMedium: BenchMediumKind = simState
        ? simState.medium
        : id === 'orchids'
        ? 'orchid_bark'
        : id === 'succulents'
        ? 'cactus_grit'
        : id === 'lavender'
        ? 'lavender_grit'
        : id === 'avocado' && s < 6
        ? 'water'
        : 'potting_mix';

      if (soilFillMat.map !== mediumTexCache[effMedium].map) {
        soilFillMat.map = mediumTexCache[effMedium].map;
        soilFillMat.bumpMap = mediumTexCache[effMedium].bumpMap;
        soilFillMat.needsUpdate = true;
      }

      // Soil height & solid cap toggle
      let soilTargetH = 0.94;
      let soilScaleXZ = 1.0;
      if (
        useJar ||
        (!isSim && id === 'tomatoes' && s === 0) ||
        (!isSim && id === 'strawberries' && s === 0) ||
        (!isSim && id === 'peppers' && s === 0) ||
        (!isSim && id === 'carrots' && s === 0)
      ) {
        soilTargetH = 0.001;
      } else if (useTray) {
        soilTargetH = 0.34;
        soilScaleXZ = 1.48;
      } else if (useWide) {
        soilTargetH = isSim ? 0.78 : s === 2 ? 0.56 : 0.78;
        soilScaleXZ = 1.24;
      } else if (!isSim && id === 'tomatoes' && s === 1) {
        soilTargetH = 0.28;
      } else if (!isSim && id === 'tomatoes' && s === 2) {
        soilTargetH = 0.28;
      } else if (!isSim && id === 'tomatoes' && s === 3) {
        soilTargetH = 0.88;
      } else if (!isSim && id === 'tomatoes' && s >= 4) {
        soilTargetH = 1.02;
      }

      soilGroup.visible = soilTargetH > 0.05 && !useJar;
      soilCapPlane.visible = !useFullPot;
      soilTopDiskFull.visible = useFullPot || soilTargetH > 0.2;
      const curSoilH = THREE.MathUtils.damp(soilGroup.scale.y, soilTargetH, 6, dt);
      soilGroup.scale.set(soilScaleXZ, curSoilH, soilScaleXZ);
      soilGroup.position.y = 0.08 + curSoilH * 0.5;

      waterlogBandMat.opacity = THREE.MathUtils.damp(
        waterlogBandMat.opacity,
        isSim && id !== 'avocado' && (simState?.potType === 'no_drainage' || simState?.watering === 'daily_heavy') ? 0.34 : 0,
        5,
        dt
      );

      // Mulch visibility
      const mulchKind = isSim
        ? simState?.mulch ?? 'none'
        : id === 'strawberries' && s >= 6
        ? 'straw'
        : id === 'lavender' && s >= 3
        ? 'grit'
        : 'none';
      mulchGroup.visible = mulchKind !== 'none' && !useJar;
      mulchGroup.position.y = 0.08 + curSoilH + 0.01;
      const mMat = mulchKind === 'straw' ? mulchStrawMat : mulchKind === 'grit' ? mulchGritMat : mulchBarkMat;
      mulchPieces.forEach((mp) => {
        mp.material = mMat;
      });

      // Plant group visibility
      tomatoGroup.visible = id === 'tomatoes' && (isSim || s >= 2);
      tStakeGroup.visible = id === 'tomatoes' && (isSim ? simDays > 0 || health === 'thriving' : s >= 6);
      oldSoilLine.visible = id === 'tomatoes' && !isSim && s === 3;
      strawGroup.visible = id === 'strawberries';
      avoGroup.visible = id === 'avocado';
      orchidGroup.visible = id === 'orchids';
      succGroup.visible = id === 'succulents';
      lavGroup.visible = id === 'lavender';
      pepperGroup.visible = id === 'peppers' && (isSim || s >= 2);
      basilGroup.visible = id === 'basil';
      carrotGroup.visible = id === 'carrots' && (isSim || s >= 2);
      seedStartGroup.visible = id === 'seed_starting';
      propGroup.visible = id === 'propagating';
      graftGroup.visible = id === 'grafting';

      const breeze =
        Math.sin(elapsed * 1.35) * 0.02 + Math.sin(elapsed * 2.75 + 0.8) * 0.008;

      if (id === 'tomatoes') {
        // On Step 3, seedling sits cleanly inside the olive starter pot on the right!
        const inStarter = !isSim && s === 2;
        const targetX = inStarter ? 1.18 : 0.0;
        const targetZ = inStarter ? 0.28 : 0.0;
        const depth = isSim ? simState?.depthOffset ?? 0 : s >= 3 ? 3 : 0;
        const targetY = inStarter ? 0.32 : THREE.MathUtils.clamp(0.76 - depth * 0.14, 0.28, 0.85);
        tomatoGroup.position.x = THREE.MathUtils.damp(tomatoGroup.position.x, targetX, 6, dt);
        tomatoGroup.position.z = THREE.MathUtils.damp(tomatoGroup.position.z, targetZ, 6, dt);
        tomatoGroup.position.y = THREE.MathUtils.damp(tomatoGroup.position.y, targetY, 5, dt);
        tomatoGroup.rotation.z = THREE.MathUtils.damp(tomatoGroup.rotation.z, isWilting ? 0.18 : breeze, 4, dt);
        tomatoGroup.rotation.x = THREE.MathUtils.damp(tomatoGroup.rotation.x, breeze * 0.45, 4, dt);
        tLowerLeaves.visible = inStarter || (isSim && !simState?.prepDone);
        const showAdvRoots = (!isSim && s === 3) || (isSim && (simState?.depthOffset ?? 0) >= 1 && !hasRot);
        tAdvRoots.visible = showAdvRoots;
        const rootScaleGoal = showAdvRoots ? 1.0 + Math.sin(elapsed * 1.8) * 0.035 : 0.15;
        tAdvRoots.scale.setScalar(THREE.MathUtils.damp(tAdvRoots.scale.x, rootScaleGoal, 3.8, dt));
        tFruits.visible = isSim && simDays >= 15 && health === 'thriving';
        tOldRoots.visible = !inStarter;
      }

      if (id === 'strawberries') {
        sMound.visible = (!isSim && (s === 2 || s === 3)) || (isSim && Boolean(simState?.prepDone));
        const depth = isSim ? simState?.depthOffset ?? 0 : 0;
        strawGroup.position.y = THREE.MathUtils.damp(strawGroup.position.y, 0.88 - depth * 0.08, 5, dt);
        sLeaves.rotation.z = isWilting ? 0.16 : breeze * 1.05;
        sLeaves.rotation.x = breeze * 0.5;
        sFruits.visible = (!isSim && s >= 6) || (isSim && simDays >= 15 && health === 'thriving');
        sCrownMat.color.set(hasRot || (isSim && depth >= 2) ? '#5A3224' : '#8C5835');
      }

      if (id === 'avocado') {
        const upsideDown = isSim && (simState?.depthOffset ?? 0) < -1;
        const submerged = isSim && (simState?.depthOffset ?? 0) > 2;
        avoGroup.position.y = THREE.MathUtils.damp(avoGroup.position.y, submerged ? 0.68 : useJar ? 1.14 : 1.08, 5, dt);
        avoGroup.rotation.z = THREE.MathUtils.damp(avoGroup.rotation.z, upsideDown ? Math.PI : breeze * 0.6, 5, dt);
        toothpickGroup.visible = useJar && (isSim || s >= 2);
        avoRoot.visible = isSim ? !upsideDown && !submerged : s >= 4;
        avoShoot.visible = isSim ? !upsideDown && !submerged && simDays >= 6 : s >= 4;
        const isCutBack = isSim ? Boolean(simState?.prepDone) : s >= 5;
        avoTallLeaves.visible = !isCutBack;
        avoBranches.visible = isCutBack;
      }

      if (id === 'orchids') {
        const watered = isSim ? simState?.watering === 'weekly_soak' || simState?.watering === 'daily_heavy' : s === 6;
        const inSoil = isSim && (simState?.medium === 'potting_mix' || simState?.medium === 'garden_soil');
        oRootMat.color.set(hasRot || (inSoil && simDays >= 10) ? '#6B4834' : watered ? '#5F9E54' : '#C3CCC5');
        oDeadRoots.visible = !isSim && s < 3;
        oAerialRoots.visible = !(isSim && (simState?.depthOffset ?? 0) > 1);
        oFlowers.visible = !isSim ? s === 0 : health === 'thriving' && simDays >= 12;
        orchidGroup.position.y = THREE.MathUtils.damp(orchidGroup.position.y, !isSim && s === 2 ? 1.48 : 1.14, 5, dt);
      }

      if (id === 'succulents') {
        const buried = isSim && (simState?.depthOffset ?? 0) > 1;
        const callused = isSim ? Boolean(simState?.prepDone) : s >= 2;
        succGroup.position.y = THREE.MathUtils.damp(succGroup.position.y, buried ? 0.24 : 0.44, 5, dt);
        callusMat.color.set(callused ? '#ECE0C6' : '#A9DFC2');
        sPinkRoots.visible = (!isSim && s >= 5) || (isSim && callused && !buried && simDays >= 10 && health !== 'failing');
        sBaby.visible = (!isSim && s >= 6) || (isSim && callused && !buried && simDays >= 18 && health === 'thriving');
      }

      if (id === 'lavender') {
        const proud = isSim ? -(simState?.depthOffset ?? 0) * 0.06 : s >= 2 ? 0.12 : 0.0;
        lavGroup.position.y = THREE.MathUtils.damp(lavGroup.position.y, 1.08 + proud, 5, dt);
        const pruned = !isSim && s === 6;
        lavSpikes.visible = (isSim ? health === 'thriving' && simDays >= 10 : s >= 5) && !pruned;
        lavSpikes.rotation.z = breeze * 1.5;
        lavBaseDome.scale.set(1.12, THREE.MathUtils.damp(lavBaseDome.scale.y, pruned ? 0.5 : 0.68, 5, dt), 0.95);
      }

      if (id === 'peppers') {
        const depth = isSim ? simState?.depthOffset ?? 0 : 0;
        pepperGroup.position.y = THREE.MathUtils.damp(pepperGroup.position.y, 0.98 - depth * 0.08, 5, dt);
        pepperGroup.rotation.z = THREE.MathUtils.damp(pepperGroup.rotation.z, isWilting ? 0.16 : breeze * 0.9, 4, dt);
        pStake.visible = isSim ? simDays > 0 || health === 'thriving' : s >= 5;
        pepperPods.visible = isSim ? simDays >= 14 && health === 'thriving' : s >= 5;
        pCrownBud.visible = isSim ? !simState?.prepDone : s <= 3;
      }

      if (id === 'basil') {
        const isPinched = isSim ? Boolean(simState?.prepDone) : s >= 3;
        basilGroup.position.y = THREE.MathUtils.damp(basilGroup.position.y, 0.84, 5, dt);
        basilGroup.rotation.z = THREE.MathUtils.damp(basilGroup.rotation.z, isWilting ? 0.14 : breeze * 1.15, 4, dt);
        basilTipGroup.visible = !isPinched;
        bSideBranches.visible = isPinched;
      }

      if (id === 'carrots') {
        const isThinned = isSim ? Boolean(simState?.prepDone) : s >= 4;
        const gScale = isSim
          ? Math.max(0.35, Math.min(1, 0.35 + simDays / 24))
          : s <= 2
          ? 0.28
          : s === 3
          ? 0.58
          : s === 4
          ? 0.8
          : 1.0;
        carrotGroup.position.y = THREE.MathUtils.damp(carrotGroup.position.y, 1.02, 5, dt);
        carrotEntries.forEach((c) => {
          const isCrowded = Boolean(c.userData?.crowdedOnly);
          c.visible = !isCrowded || !isThinned;
          c.scale.setScalar(THREE.MathUtils.damp(c.scale.x, gScale, 4.5, dt));
          c.rotation.z = breeze * 0.8;
        });
      }

      if (id === 'seed_starting') {
        seedStartGroup.position.y = THREE.MathUtils.damp(seedStartGroup.position.y, 0.44, 5, dt);
        ssDome.visible = (!isSim && s === 2) || (isSim && Boolean(simState?.prepDone) && simDays < 6);
        const sproutScale = isSim
          ? Math.max(0.18, Math.min(1.05, 0.28 + simDays / 16))
          : s <= 1
          ? 0.01
          : s === 2
          ? 0.42
          : s === 3
          ? 0.72
          : 1.0;
        ssSprouts.forEach((cell) => {
          const sp = cell.userData.sprout as THREE.Group;
          sp.visible = sproutScale > 0.08;
          sp.scale.setScalar(THREE.MathUtils.damp(sp.scale.x, Math.max(0.08, sproutScale), 4.5, dt));
          sp.rotation.z = breeze * 1.1;
        });
      }

      if (id === 'propagating') {
        propGroup.position.y = THREE.MathUtils.damp(propGroup.position.y, useJar ? 0.92 : 1.08, 5, dt);
        propGroup.rotation.z = breeze * 0.8;
        propLowerLeaves.visible = isSim ? !simState?.prepDone : s < 2;
        propRoots.visible = isSim ? simDays >= 8 && health !== 'failing' : s >= 4;
      }

      if (id === 'grafting') {
        graftGroup.position.y = THREE.MathUtils.damp(graftGroup.position.y, 1.06, 5, dt);
        const joined = isSim ? true : s >= 3;
        gScionGroup.position.y = THREE.MathUtils.damp(gScionGroup.position.y, joined ? 0.0 : 0.26, 5, dt);
        gTape.visible = isSim ? Boolean(simState?.prepDone) : s >= 4;
        gScionGroup.rotation.z = breeze * 0.65;
      }

      // Mist droplets when misting succulents, carrots, or seed trays
      const showMist =
        (!isSim && ((id === 'succulents' && s === 5) || (id === 'carrots' && s === 3) || (id === 'seed_starting' && s === 4))) ||
        (isSim && simState?.watering === 'mist');
      dropsGroup.visible = showMist;
      if (showMist) {
        dropItems.forEach((d) => {
          d.phase = (d.phase + dt * 0.6) % 1;
          d.mesh.position.set(d.x, (id === 'carrots' ? 1.55 : 0.95) - d.phase * 0.42, d.z);
          d.mesh.scale.setScalar(0.6);
        });
      }

      renderer.render(scene, camera);
      if (!didSignalReady) {
        didSignalReady = true;
        propsRef.current.onReady?.();
      }
      projectHotspots();
      afterDraw(tick);
    };

    const ro = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(260, container.clientWidth);
      const h = Math.max(250, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    afterDraw(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeObject3D(scene);
      oakTex.map.dispose();
      oakTex.bumpMap.dispose();
      clayTex.map.dispose();
      clayTex.bumpMap.dispose();
      boardTex.dispose();
      linenTex.dispose();
      shadowTex.dispose();
      Object.values(seedTexMap).forEach((t) => t.dispose());
      Object.values(mediumTexCache).forEach((t) => {
        t.map.dispose();
        t.bumpMap.dispose();
      });
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <PottingCutawayDiagram
        lessonId={lessonId}
        stepIndex={stepIndex}
        sim={sim}
        showLabels={showLabels}
      />
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#EAE4D8] select-none ${
        fullScreen
          ? 'h-full'
          : 'h-[330px] sm:h-[370px] rounded-2xl border border-[#E2D9C8]'
      } ${className}`}
    >
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* In-Stage Editorial Title Overlay (matches Potting Bench screenshots!) */}
      {stepTitle && (
        <div
          className={`pointer-events-none absolute top-0 left-0 right-0 pb-8 ${
            fullScreen ? 'px-4 pt-16 max-w-[88%] sm:max-w-[68%]' : 'px-4 pt-3.5 max-w-[74%]'
          }`}
          style={{
            background:
              'radial-gradient(ellipse at top left, rgba(234,228,216,0.94) 0%, rgba(234,228,216,0.62) 56%, rgba(234,228,216,0) 88%)',
          }}
        >
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {stepNumberLabel && (
              <span className="text-[10.5px] font-bold tracking-[0.08em] uppercase text-[#5C5947]">
                {stepNumberLabel}
              </span>
            )}
            {isTricky && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold tracking-wider uppercase bg-[#F6E1BF] border border-[#E3BE85] text-[#9A4E15]">
                <AlertTriangle className="w-2.5 h-2.5" />
                <span>Tricky step</span>
              </span>
            )}
          </div>
          <h2
            className={`font-bold text-[#343818] tracking-tight leading-[1.08] ${
              fullScreen ? 'text-[24px] sm:text-[28px]' : 'text-[22px] sm:text-[26px]'
            }`}
          >
            {stepTitle}
          </h2>
          {stepShort && (
            <button
              type="button"
              onClick={() => setCaptionExpanded((v) => !v)}
              className={`pointer-events-auto mt-1.5 text-left transition-all ${
                captionExpanded
                  ? 'rounded-2xl border border-[#DDD4C2] bg-[#FBF8F1] px-3 py-2.5 shadow-md max-w-[36ch]'
                  : 'max-w-[34ch] group'
              }`}
              aria-expanded={captionExpanded}
            >
              <span
                className={`block text-[#3F3C2F] leading-snug ${
                  captionExpanded
                    ? 'text-[12.5px]'
                    : fullScreen
                    ? 'text-[12.5px] line-clamp-2'
                    : 'text-[12px] line-clamp-3'
                }`}
              >
                {captionExpanded && stepDetail ? stepDetail : stepShort}
              </span>
              {stepDetail && (
                <span className="mt-1 inline-flex items-center gap-0.5 text-[10.5px] font-bold text-[#5C5F26]">
                  <span>{captionExpanded ? 'Show less' : 'Tap to read more'}</span>
                  {captionExpanded ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </span>
              )}
            </button>
          )}
        </div>
      )}

      {/* Crisp White 3D-Projected Leader Lines & Olive Anchor Dots */}
      {showLabels && !sim && hotspots.length > 0 && (
        <svg className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true">
          {hotspots.slice(0, 4).map((_, idx) => (
            <g key={`leader-${idx}`}>
              <line
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                style={{ opacity: 0 }}
              />
              <circle
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                r="6.2"
                fill="#5C5F26"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                style={{ opacity: 0 }}
              />
            </g>
          ))}
        </svg>
      )}

      {/* Interactive Expandable Cream Pill Hotspot Callouts (click to reveal full text!) */}
      {showLabels && !sim && hotspots.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {hotspots.slice(0, 4).map((hs, idx) => {
            const isExpanded = expandedHotspotIdx === idx;
            const bodyText = hs.detail ?? stepDetail ?? hs.label;
            const toneLabel =
              hs.tone === 'warn' ? 'Watch out' : hs.tone === 'good' ? 'Key tip' : 'Why it matters';
            const toneDot =
              hs.tone === 'warn'
                ? 'bg-[#C96D2E]'
                : hs.tone === 'good'
                ? 'bg-[#4F6D2F]'
                : 'bg-[#5C5F26]';

            return (
              <button
                key={`chip-${idx}`}
                type="button"
                ref={(el) => {
                  chipRefs.current[idx] = el;
                }}
                aria-expanded={isExpanded}
                onClick={(e) => {
                  e.stopPropagation();
                  setExpandedHotspotIdx((cur) => (cur === idx ? null : idx));
                }}
                style={{ opacity: 0, backgroundColor: '#FBF8F1' }}
                className={`pointer-events-auto absolute text-left border shadow-md transition-all duration-200 ${
                  isExpanded
                    ? 'rounded-2xl border-[#5C5F26] px-3 py-2.5 shadow-xl'
                    : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-[#E6DFCE] hover:border-[#C7BC9F] whitespace-nowrap'
                }`}
              >
                {isExpanded ? (
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#2F3218] leading-snug">
                        {getHotspotIcon(hs.label, hs.tone)}
                        <span>{hs.label}</span>
                      </span>
                      <ChevronUp className="w-3.5 h-3.5 text-[#5C5F26] shrink-0 mt-0.5" />
                    </div>
                    <p className="text-[11px] text-[#4A473A] leading-relaxed font-normal">
                      {bodyText}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-[#625D52]">
                      <span className={`w-1.5 h-1.5 rounded-full ${toneDot}`} />
                      <span>{toneLabel}</span>
                    </p>
                  </div>
                ) : (
                  <>
                    {getHotspotIcon(hs.label, hs.tone)}
                    <span className="text-[11px] font-bold text-[#353726] leading-tight truncate">
                      {hs.label}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#6E695B] shrink-0" />
                  </>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Subtle Bottom Edge Controls (automatically lifted above bottom thumb dock in fullScreen) */}
      <div
        className="pointer-events-none absolute inset-x-3 flex items-center justify-between gap-2"
        style={{ bottom: `${fullScreen ? bottomSafePx + 10 : 10}px` }}
      >
        <div
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-medium text-[#5A5447] transition-opacity duration-500 ${
            userOrbited ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ backgroundColor: 'rgba(255, 252, 246, 0.90)' }}
        >
          <Move3d className="w-3 h-3" />
          <span>Drag to orbit</span>
        </div>

        <button
          type="button"
          onClick={() => {
            resetReqRef.current += 1;
          }}
          className={`pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#DDD4C4] text-[11px] font-semibold text-[#3C382E] hover:bg-[#FFFFFF] transition-all min-h-[34px] shadow-xs ${
            fullScreen && !userOrbited ? 'opacity-80' : 'opacity-100'
          }`}
          style={{ backgroundColor: 'rgba(255, 252, 246, 0.94)' }}
          aria-label="Reset 3D camera view"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset view</span>
        </button>
      </div>
    </div>
  );
}
