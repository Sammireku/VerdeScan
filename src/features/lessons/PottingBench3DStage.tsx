// Interactive 3D Cutaway Potting Bench Stage with OrbitControls, animated 6-plant models, and 3D-projected SVG leader lines
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw, Move3d } from 'lucide-react';
import type { LessonHotspot, LessonId } from '../../lib/planting-lessons';
import {
  PottingCutawayDiagram,
  type CutawaySimState,
} from './PottingCutawayDiagram';
import {
  createBenchShadowTexture,
  createMediumTextures,
  createOakBenchTextures,
  createTerracottaTextures,
  type BenchMediumKind,
} from './pottingBenchTextures';

export interface PottingBench3DStageProps {
  lessonId: LessonId;
  stepIndex?: number;
  sim?: CutawaySimState;
  hotspots?: LessonHotspot[];
  showLabels?: boolean;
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

// Curated camera angles per lesson & step (gentle storytelling framing)
function getCameraPreset(
  lessonId: LessonId,
  stepIndex: number,
  isSim: boolean
): CameraPreset {
  if (isSim) {
    if (lessonId === 'succulents') {
      return { pos: [0.35, 2.55, 4.7], target: [0, 0.55, 0] };
    }
    if (lessonId === 'strawberries') {
      return { pos: [-0.25, 2.05, 5.1], target: [0, 0.9, 0] };
    }
    if (lessonId === 'lavender') {
      return { pos: [0.45, 2.15, 5.45], target: [0, 1.15, 0] };
    }
    return { pos: [0.3, 2.05, 5.3], target: [0, 1.15, 0] };
  }

  switch (lessonId) {
    case 'tomatoes':
      if (stepIndex === 0) return { pos: [0.7, 1.45, 4.8], target: [0, 0.72, 0] };
      if (stepIndex === 1) return { pos: [-0.55, 2.05, 4.7], target: [0, 0.75, 0] };
      if (stepIndex === 2) return { pos: [0.55, 2.2, 5.1], target: [0, 1.35, 0] };
      if (stepIndex === 3) return { pos: [0.22, 1.68, 4.55], target: [0, 0.98, 0] };
      if (stepIndex === 4) return { pos: [-0.45, 2.15, 4.85], target: [0, 1.0, 0] };
      if (stepIndex === 5) return { pos: [0.6, 1.75, 5.05], target: [0, 0.95, 0] };
      return { pos: [-0.35, 2.2, 5.6], target: [0, 1.32, 0] };
    case 'strawberries':
      if (stepIndex === 1) return { pos: [0.5, 1.85, 4.7], target: [0, 0.95, 0] };
      if (stepIndex === 4) return { pos: [0.15, 1.5, 4.65], target: [0, 0.95, 0] };
      return { pos: [-0.35, 2.05, 5.15], target: [0, 0.95, 0] };
    case 'avocado':
      if (stepIndex === 3) return { pos: [0.15, 1.62, 4.6], target: [0, 1.02, 0] };
      if (stepIndex === 5) return { pos: [0.5, 2.15, 5.2], target: [0, 1.35, 0] };
      if (stepIndex === 6) return { pos: [-0.35, 2.1, 5.3], target: [0, 1.15, 0] };
      return { pos: [0.35, 1.9, 4.8], target: [0, 1.05, 0] };
    case 'orchids':
      if (stepIndex === 3) return { pos: [0.45, 1.65, 4.6], target: [0, 0.85, 0] };
      if (stepIndex === 4) return { pos: [-0.35, 1.8, 4.7], target: [0, 0.9, 0] };
      if (stepIndex === 6) return { pos: [0.3, 1.75, 4.9], target: [0, 0.95, 0] };
      return { pos: [0.35, 2.05, 5.3], target: [0, 1.12, 0] };
    case 'succulents':
      if (stepIndex === 2) return { pos: [0.25, 2.0, 4.1], target: [0.15, 0.52, 0] };
      if (stepIndex === 5) return { pos: [-0.35, 2.15, 4.5], target: [0.1, 0.55, 0] };
      if (stepIndex === 6) return { pos: [0.35, 2.25, 4.2], target: [0.2, 0.58, 0] };
      return { pos: [0.25, 2.55, 4.6], target: [0, 0.5, 0] };
    case 'lavender':
      if (stepIndex === 0) return { pos: [-0.55, 1.6, 5.1], target: [0, 0.85, 0] };
      if (stepIndex === 2) return { pos: [0.25, 1.72, 4.65], target: [0, 1.05, 0] };
      if (stepIndex === 6) return { pos: [0.4, 2.15, 5.25], target: [0, 1.28, 0] };
      return { pos: [0.3, 2.05, 5.35], target: [0, 1.15, 0] };
  }
}

// Compute 3D anchor coordinates for step hotspot leader lines
function getHotspotAnchors(
  lessonId: LessonId,
  stepIndex: number,
  count: number
): HotspotAnchor[] {
  const presets: Record<string, HotspotAnchor[]> = {
    'tomatoes-0': [
      { pos: [0, 0.09, 0.45], side: 'left' },
      { pos: [0.88, 1.12, 0.3], side: 'right' },
    ],
    'tomatoes-1': [
      { pos: [-0.28, 0.38, 0.52], side: 'left' },
      { pos: [0.35, 0.25, 0.5], side: 'right' },
    ],
    'tomatoes-2': [
      { pos: [-0.26, 1.48, 0.12], side: 'left' },
      { pos: [0.06, 1.25, 0.08], side: 'right' },
      { pos: [0.28, 2.05, 0.05], side: 'right' },
    ],
    'tomatoes-3': [
      { pos: [0.08, 1.18, 0.18], side: 'right' },
      { pos: [-0.22, 0.72, 0.35], side: 'left' },
      { pos: [0.68, 0.55, 0.42], side: 'right' },
    ],
    'tomatoes-4': [
      { pos: [-0.32, 1.12, 0.45], side: 'left' },
      { pos: [0.62, 1.26, 0.38], side: 'right' },
    ],
    'tomatoes-5': [
      { pos: [-0.2, 1.18, 0.32], side: 'left' },
      { pos: [0.06, 0.08, 0.45], side: 'right' },
    ],
    'tomatoes-6': [
      { pos: [0.46, 1.9, 0.0], side: 'right' },
      { pos: [0.26, 1.65, 0.08], side: 'left' },
      { pos: [1.2, 2.4, -0.3], side: 'right' },
    ],
    'strawberries-0': [
      { pos: [0, 1.05, 0.1], side: 'right' },
      { pos: [-0.35, 0.58, 0.3], side: 'left' },
      { pos: [0.35, 1.38, 0.1], side: 'right' },
    ],
    'strawberries-1': [
      { pos: [0.38, 0.55, 0.38], side: 'right' },
      { pos: [-0.12, 1.18, 0.1], side: 'left' },
    ],
    'strawberries-2': [
      { pos: [-0.52, 0.58, 0.42], side: 'left' },
      { pos: [0.06, 1.05, 0.18], side: 'right' },
    ],
    'strawberries-3': [
      { pos: [0, 1.06, 0.1], side: 'right' },
      { pos: [-0.46, 0.65, 0.3], side: 'left' },
    ],
    'strawberries-4': [
      { pos: [-0.32, 1.28, 0.2], side: 'left' },
      { pos: [0.16, 1.05, 0.22], side: 'right' },
      { pos: [0.35, 0.72, 0.35], side: 'right' },
    ],
    'strawberries-5': [
      { pos: [-0.42, 1.08, 0.25], side: 'left' },
      { pos: [0.05, 0.08, 0.4], side: 'right' },
    ],
    'strawberries-6': [
      { pos: [-0.14, 1.15, 0.1], side: 'left' },
      { pos: [0.68, 1.04, 0.28], side: 'right' },
      { pos: [-0.42, 1.62, 0.1], side: 'left' },
    ],
    'avocado-0': [
      { pos: [0.22, 1.12, 0.16], side: 'right' },
      { pos: [-0.25, 1.38, 0.1], side: 'left' },
      { pos: [0.15, 0.88, 0.18], side: 'right' },
    ],
    'avocado-1': [
      { pos: [0, 1.46, 0.06], side: 'right' },
      { pos: [-0.12, 0.82, 0.18], side: 'left' },
    ],
    'avocado-2': [
      { pos: [0.58, 1.28, 0.2], side: 'right' },
      { pos: [-0.55, 1.18, 0.15], side: 'left' },
    ],
    'avocado-3': [
      { pos: [-0.45, 1.5, 0.1], side: 'left' },
      { pos: [0.12, 1.44, 0.1], side: 'right' },
      { pos: [0.32, 0.88, 0.32], side: 'right' },
    ],
    'avocado-4': [
      { pos: [0.42, 0.72, 0.38], side: 'right' },
      { pos: [-0.16, 1.1, 0.22], side: 'left' },
      { pos: [0.06, 0.42, 0.1], side: 'right' },
    ],
    'avocado-5': [
      { pos: [-0.15, 1.92, 0.1], side: 'left' },
      { pos: [0.42, 1.72, 0.1], side: 'right' },
    ],
    'avocado-6': [
      { pos: [0.16, 1.38, 0.14], side: 'right' },
      { pos: [-0.28, 0.55, 0.3], side: 'left' },
    ],
    'orchids-0': [
      { pos: [0.55, 2.08, 0.08], side: 'right' },
      { pos: [-0.88, 1.42, 0.1], side: 'left' },
    ],
    'orchids-1': [
      { pos: [-0.72, 0.72, 0.45], side: 'left' },
      { pos: [0.22, 1.32, 0.15], side: 'right' },
    ],
    'orchids-2': [
      { pos: [-0.36, 0.65, 0.32], side: 'left' },
      { pos: [0.38, 0.42, 0.35], side: 'right' },
    ],
    'orchids-3': [
      { pos: [-0.34, 0.72, 0.36], side: 'left' },
      { pos: [0.28, 0.5, 0.36], side: 'right' },
      { pos: [0.48, 1.12, 0.2], side: 'right' },
    ],
    'orchids-4': [
      { pos: [-0.38, 0.45, 0.42], side: 'left' },
      { pos: [0.38, 0.72, 0.42], side: 'right' },
      { pos: [0.85, 0.92, 0.25], side: 'right' },
    ],
    'orchids-5': [
      { pos: [-0.95, 1.56, 0.1], side: 'left' },
      { pos: [0.12, 1.24, 0.12], side: 'right' },
      { pos: [0.42, 0.72, 0.4], side: 'right' },
    ],
    'orchids-6': [
      { pos: [-0.32, 0.78, 0.42], side: 'left' },
      { pos: [0.1, 1.35, 0.12], side: 'right' },
      { pos: [0.32, 0.58, 0.42], side: 'right' },
    ],
    'succulents-0': [
      { pos: [-0.4, 0.52, 0.2], side: 'left' },
      { pos: [0.55, 0.52, 0.2], side: 'right' },
      { pos: [0, 0.65, 0.0], side: 'right' },
    ],
    'succulents-1': [
      { pos: [-0.38, 0.56, 0.2], side: 'left' },
      { pos: [0.38, 0.5, 0.2], side: 'right' },
      { pos: [0.68, 0.46, 0.3], side: 'right' },
    ],
    'succulents-2': [
      { pos: [-0.46, 0.52, 0.25], side: 'left' },
      { pos: [0.36, 0.52, 0.2], side: 'right' },
      { pos: [0.0, 0.86, 0.0], side: 'right' },
    ],
    'succulents-3': [
      { pos: [-0.55, 0.1, 0.55], side: 'left' },
      { pos: [0.35, 0.32, 0.45], side: 'right' },
    ],
    'succulents-4': [
      { pos: [-0.28, 0.56, 0.15], side: 'left' },
      { pos: [0.36, 0.5, 0.18], side: 'right' },
      { pos: [0.85, 1.1, 0.0], side: 'right' },
    ],
    'succulents-5': [
      { pos: [0.22, 0.92, 0.1], side: 'right' },
      { pos: [-0.55, 0.42, 0.35], side: 'left' },
      { pos: [0.46, 0.36, 0.35], side: 'right' },
    ],
    'succulents-6': [
      { pos: [0.42, 0.68, 0.15], side: 'right' },
      { pos: [-0.32, 0.56, 0.18], side: 'left' },
    ],
    'lavender-0': [
      { pos: [1.1, 2.25, -0.2], side: 'right' },
      { pos: [-0.82, 0.88, 0.32], side: 'left' },
      { pos: [0.64, 0.09, 0.42], side: 'right' },
    ],
    'lavender-1': [
      { pos: [-0.36, 0.72, 0.42], side: 'left' },
      { pos: [0.38, 0.55, 0.42], side: 'right' },
      { pos: [0.0, 0.2, 0.48], side: 'left' },
    ],
    'lavender-2': [
      { pos: [-0.14, 1.38, 0.18], side: 'left' },
      { pos: [0.42, 1.18, 0.32], side: 'right' },
      { pos: [0.28, 0.6, 0.32], side: 'right' },
    ],
    'lavender-3': [
      { pos: [-0.4, 1.24, 0.36], side: 'left' },
      { pos: [0.42, 1.2, 0.36], side: 'right' },
    ],
    'lavender-4': [
      { pos: [-0.3, 1.24, 0.34], side: 'left' },
      { pos: [0.06, 0.14, 0.4], side: 'right' },
      { pos: [0.58, 0.85, 0.4], side: 'right' },
    ],
    'lavender-5': [
      { pos: [0.26, 2.38, 0.0], side: 'right' },
      { pos: [-0.42, 2.1, 0.1], side: 'left' },
    ],
    'lavender-6': [
      { pos: [0.42, 2.1, 0.05], side: 'right' },
      { pos: [-0.36, 1.62, 0.1], side: 'left' },
      { pos: [0.18, 1.34, 0.15], side: 'right' },
    ],
  };

  const hit = presets[`${lessonId}-${stepIndex}`];
  if (hit && hit.length >= count) return hit.slice(0, count);

  // Clean fallback spread around pot
  const defaults: HotspotAnchor[] = [
    { pos: [-0.42, 1.28, 0.3], side: 'left' },
    { pos: [0.42, 1.12, 0.3], side: 'right' },
    { pos: [0.08, 0.45, 0.45], side: 'right' },
  ];
  return defaults.slice(0, count);
}

// Track created GPU assets for spotless disposal on unmount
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

// Build a thick cutaway pot using LatheGeometry with back solid arc + inner cavity wall + vertical slice caps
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
    includeDrainHole = true,
    isSlotted = false,
  } = options;

  const group = new THREE.Group();
  const openHalfRad = 0.96; // front ~110° cutaway facing +Z
  const phiStart = openHalfRad;
  const phiLength = Math.PI * 2 - openHalfRad * 2;
  const segs = 36;

  // LatheGeometry angle 0 is +Z? In Three.js LatheGeometry, x = r * sin(phi), z = r * cos(phi).
  // So phi=0 is +Z! Starting at openHalfRad and sweeping 2π - 2*openHalfRad cleanly opens the +Z front window!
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

  // Inner cavity wall (flipped winding)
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

  // Vertical cutaway slice caps sealing the wall thickness on both sides of the front opening
  const capShape = new THREE.Shape();
  capShape.moveTo(innerBotR, wallThick);
  capShape.lineTo(botOuterR, 0);
  capShape.lineTo(topOuterR, height - rimH);
  capShape.lineTo(topOuterR + rimExtraR, height - rimH);
  capShape.lineTo(topOuterR + rimExtraR, height);
  capShape.lineTo(innerTopR, height);
  capShape.closePath();

  const capGeo = new THREE.ShapeGeometry(capShape);
  const addCap = (phi: number, flip: boolean) => {
    const cap = new THREE.Mesh(capGeo, cutMat);
    // In Lathe: x = r*sin(phi), z = r*cos(phi). Shape lies in +X,+Y plane.
    // Rotating around Y by (phi - PI/2) maps +X to (sin(phi), 0, cos(phi)).
    cap.rotation.y = phi - Math.PI / 2;
    if (flip) {
      cap.scale.z = -1;
    }
    group.add(cap);
  };
  addCap(phiStart, false);
  addCap(phiStart + phiLength, false);

  // Optional side orientation for slice-face normal visibility
  group.children.forEach((ch) => {
    if (ch instanceof THREE.Mesh && ch.material === cutMat) {
      (ch.material as THREE.Material).side = THREE.DoubleSide;
    }
  });

  // Dark drainage hole ring on bottom floor
  if (includeDrainHole) {
    const holeMat = new THREE.MeshStandardMaterial({ color: '#3E2517', roughness: 0.95 });
    const holeGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.05, 18);
    const hole = new THREE.Mesh(holeGeo, holeMat);
    hole.position.set(0, wallThick * 0.6, 0);
    group.add(hole);
  }

  // Ventilation slots for clear orchid pot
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

// Helper: curved root or stem TubeGeometry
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

// Helper: plump sculpted leaf
function makeLeaf(
  length: number,
  width: number,
  mat: THREE.Material,
  thickness = 0.03
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width * 0.58, length * 0.42, 0, length);
  shape.quadraticCurveTo(-width * 0.58, length * 0.42, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSize: thickness * 0.5,
    bevelThickness: thickness * 0.4,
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
  className = '',
}: PottingBench3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const resetReqRef = useRef<number>(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [userOrbited, setUserOrbited] = useState(false);

  // Store latest props in ref so WebGL scene stays mounted and animates seamlessly
  const propsRef = useRef({ lessonId, stepIndex, sim, hotspots, showLabels });
  propsRef.current = { lessonId, stepIndex, sim, hotspots, showLabels };

  const activePresetKey = `${lessonId}-${sim ? 'sim' : stepIndex}`;
  const lastPresetKeyRef = useRef(activePresetKey);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL renderer (swiftshader / llvmpipe) to cap fidelity cleanly
    let isSoftwareGl = false;
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglFailed(true);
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
      return;
    }

    const width = Math.max(240, container.clientWidth);
    const height = Math.max(220, container.clientHeight);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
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

    // Scene & sunlit warm linen backdrop matching Potting Bench aesthetic
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F2EDE4');
    scene.fog = new THREE.Fog('#F2EDE4', 9.5, 19);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.62;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    const initialPreset = getCameraPreset(
      propsRef.current.lessonId,
      propsRef.current.stepIndex,
      Boolean(propsRef.current.sim)
    );
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = 0.35;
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

    // Balanced daylight studio rig
    const hemi = new THREE.HemisphereLight('#FFFDF7', '#CBB692', 0.92);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF1D0', 1.9);
    keyLight.position.set(4.2, 6.8, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#D8E9F4', 0.52);
    rimLight.position.set(-4.5, 3.0, -3.5);
    scene.add(rimLight);

    // Shared procedural PBR textures & materials
    const oakTex = createOakBenchTextures(maxAniso);
    oakTex.map.repeat.set(3, 1.5);
    oakTex.bumpMap.repeat.set(3, 1.5);
    const clayTex = createTerracottaTextures(maxAniso);
    const shadowTex = createBenchShadowTexture();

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
      bumpScale: 0.02,
      roughness: 0.86,
      metalness: 0.0,
    });
    const terracottaInnerMat = new THREE.MeshStandardMaterial({
      color: '#8D4728',
      roughness: 0.94,
      side: THREE.DoubleSide,
    });
    const terracottaCutMat = new THREE.MeshStandardMaterial({
      color: '#D5875F',
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    const noDrainPotMat = new THREE.MeshStandardMaterial({
      color: '#9F6D59',
      roughness: 0.72,
    });
    const clearPotOuterMat = new THREE.MeshPhysicalMaterial({
      color: '#E6F2F4',
      roughness: 0.16,
      metalness: 0.0,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const clearPotCutMat = new THREE.MeshStandardMaterial({
      color: '#C7DCE0',
      roughness: 0.3,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#E4F1F6',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const soilFillMat = new THREE.MeshStandardMaterial({
      map: mediumTexCache.potting_mix.map,
      bumpMap: mediumTexCache.potting_mix.bumpMap,
      bumpScale: 0.045,
      roughness: 0.96,
      side: THREE.DoubleSide,
    });
    const waterBodyMat = new THREE.MeshPhysicalMaterial({
      color: '#6BB8D8',
      roughness: 0.1,
      metalness: 0.0,
      transparent: true,
      opacity: 0.56,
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

    // Bench Tabletop & subtle linen studio backdrop props
    const benchGeo = new THREE.BoxGeometry(10.5, 0.36, 4.4);
    const benchMat = new THREE.MeshStandardMaterial({
      map: oakTex.map,
      bumpMap: oakTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.78,
    });
    const benchMesh = new THREE.Mesh(benchGeo, benchMat);
    benchMesh.position.set(0, -0.18, 0.1);
    benchMesh.receiveShadow = true;
    scene.add(benchMesh);

    const wallGeo = new THREE.PlaneGeometry(18, 9);
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#EAE2D3',
      roughness: 0.98,
    });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.set(0, 3.8, -3.2);
    wallMesh.receiveShadow = true;
    scene.add(wallMesh);

    // Contact shadow plane directly under hero pot
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.65, 2.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.005, 0);
    scene.add(contactShadow);

    // Subtle background bench props (grounded flush on y=0)
    const propsGroup = new THREE.Group();
    const miniPotGeo = new THREE.CylinderGeometry(0.24, 0.18, 0.36, 18);
    const miniPotMat = new THREE.MeshStandardMaterial({
      color: '#C26C44',
      roughness: 0.88,
    });
    const miniPot1 = new THREE.Mesh(miniPotGeo, miniPotMat);
    miniPot1.position.set(-2.3, 0.18, -1.05);
    miniPot1.castShadow = true;
    miniPot1.receiveShadow = true;
    propsGroup.add(miniPot1);

    const miniPot2 = new THREE.Mesh(miniPotGeo, miniPotMat);
    miniPot2.position.set(-2.02, 0.14, -0.78);
    miniPot2.scale.setScalar(0.78);
    miniPot2.castShadow = true;
    propsGroup.add(miniPot2);

    // Kraft seed packet leaning behind mini pots
    const packet = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.5, 0.03),
      new THREE.MeshStandardMaterial({ color: '#E6D6BA', roughness: 0.92 })
    );
    packet.position.set(-2.42, 0.25, -0.62);
    packet.rotation.set(-0.22, 0.45, -0.1);
    packet.castShadow = true;
    propsGroup.add(packet);

    // Hand trowel on back-right bench
    const trowelGroup = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.048, 0.44, 12),
      new THREE.MeshStandardMaterial({ color: '#A6784C', roughness: 0.72 })
    );
    handle.rotation.z = Math.PI / 2;
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.42, 10, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({
        color: '#8C9496',
        roughness: 0.42,
        metalness: 0.65,
        side: THREE.DoubleSide,
      })
    );
    blade.rotation.z = -Math.PI / 2;
    blade.position.set(0.4, -0.02, 0);
    trowelGroup.add(handle, blade);
    trowelGroup.position.set(2.15, 0.058, -0.82);
    trowelGroup.rotation.y = -0.52;
    propsGroup.add(trowelGroup);
    scene.add(propsGroup);

    // Animated Sun Orb & Rays (top-right corner)
    const sunGroup = new THREE.Group();
    const sunCoreMat = new THREE.MeshBasicMaterial({ color: '#F0B429' });
    const sunCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), sunCoreMat);
    sunGroup.add(sunCore);
    const raysGroup = new THREE.Group();
    const rayGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.14, 6);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = new THREE.Mesh(rayGeo, sunCoreMat);
      r.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0);
      r.rotation.z = a - Math.PI / 2;
      raysGroup.add(r);
    }
    sunGroup.add(raysGroup);
    sunGroup.position.set(2.05, 2.55, -0.85);
    scene.add(sunGroup);

    // Reusable Pot Vessels (switched cleanly based on lesson/sim)
    const vesselStd = buildCutawayPot({
      topOuterR: 0.92,
      botOuterR: 0.68,
      height: 1.24,
      wallThick: 0.08,
      rimH: 0.15,
      rimExtraR: 0.08,
      outerMat: terracottaOuterMat,
      innerMat: terracottaInnerMat,
      cutMat: terracottaCutMat,
    });
    const vesselWide = buildCutawayPot({
      topOuterR: 1.18,
      botOuterR: 0.92,
      height: 1.04,
      wallThick: 0.08,
      rimH: 0.14,
      rimExtraR: 0.08,
      outerMat: terracottaOuterMat,
      innerMat: terracottaInnerMat,
      cutMat: terracottaCutMat,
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

    // Clear Glass Water Jar (Avocado & Strawberry soak step)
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
        opacity: 0.8,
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

    // Pot Feet (for lavender elevation)
    const potFeetGroup = new THREE.Group();
    const footGeo = new THREE.BoxGeometry(0.26, 0.12, 0.24);
    const footL = new THREE.Mesh(footGeo, terracottaCutMat);
    footL.position.set(-0.56, 0.06, 0.24);
    footL.castShadow = true;
    const footR = new THREE.Mesh(footGeo, terracottaCutMat);
    footR.position.set(0.56, 0.06, 0.24);
    footR.castShadow = true;
    const footB = new THREE.Mesh(footGeo, terracottaCutMat);
    footB.position.set(0, 0.06, -0.58);
    footB.castShadow = true;
    potFeetGroup.add(footL, footR, footB);

    const potRig = new THREE.Group();
    potRig.add(vesselStd, vesselWide, vesselClear, vesselTray, vesselJar, potFeetGroup);
    scene.add(potRig);

    // Soil Cross-Section Core (cylinder slightly open at front + flat cut slice cap facing camera!)
    const soilGroup = new THREE.Group();
    const soilCylGeo = new THREE.CylinderGeometry(0.83, 0.61, 1.0, 28, 1, false, 0.96, Math.PI * 2 - 1.92);
    const soilCyl = new THREE.Mesh(soilCylGeo, soilFillMat);
    soilCyl.receiveShadow = true;

    const soilCapPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.0), soilFillMat);
    soilCapPlane.position.set(0, 0, 0.22);

    const soilTopDisk = new THREE.Mesh(
      new THREE.CircleGeometry(0.81, 28, 0.96, Math.PI * 2 - 1.92),
      soilFillMat
    );
    soilTopDisk.rotation.x = -Math.PI / 2;
    soilTopDisk.position.y = 0.5;

    const waterlogPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.34), waterlogBandMat);
    waterlogPlane.position.set(0, -0.32, 0.24);

    soilGroup.add(soilCyl, soilCapPlane, soilTopDisk, waterlogPlane);
    potRig.add(soilGroup);

    // Surface Mulch Layer (straw strands / bark chips / grit pebbles)
    const mulchGroup = new THREE.Group();
    const mulchStrawMat = new THREE.MeshStandardMaterial({ color: '#E2C368', roughness: 0.92 });
    const mulchBarkMat = new THREE.MeshStandardMaterial({ color: '#6E4932', roughness: 0.95 });
    const mulchGritMat = new THREE.MeshStandardMaterial({ color: '#CBC6BC', roughness: 0.88 });
    const mulchPieces: THREE.Mesh[] = [];
    const strawGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.44, 6);
    const gritGeo = new THREE.DodecahedronGeometry(0.06, 0);
    for (let i = 0; i < 18; i++) {
      const a = 0.6 + (i / 18) * (Math.PI * 2 - 1.2);
      const rad = 0.28 + ((i * 37) % 10) * 0.04;
      const m = new THREE.Mesh(i % 2 === 0 ? strawGeo : gritGeo, mulchStrawMat);
      m.position.set(Math.sin(a) * rad, 0.02, Math.cos(a) * rad);
      m.rotation.set(Math.PI / 2, (i * 0.7) % Math.PI, (i * 1.1) % Math.PI);
      mulchPieces.push(m);
      mulchGroup.add(m);
    }
    potRig.add(mulchGroup);

    // Shared botanical materials
    const stemMat = new THREE.MeshStandardMaterial({ color: '#4E823C', roughness: 0.68 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#569442',
      roughness: 0.62,
      side: THREE.DoubleSide,
    });
    const leafDarkMat = new THREE.MeshStandardMaterial({
      color: '#3F6F36',
      roughness: 0.48,
      side: THREE.DoubleSide,
    });
    const rootMat = new THREE.MeshStandardMaterial({ color: '#E7D8BA', roughness: 0.88 });
    const rotRootMat = new THREE.MeshStandardMaterial({ color: '#583928', roughness: 0.95 });

    // ==================== 1. TOMATO MODEL ====================
    const tomatoGroup = new THREE.Group();
    const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 1.55, 12), stemMat);
    tStem.position.y = 0.78;
    tStem.castShadow = true;
    tomatoGroup.add(tStem);

    // Main root ball
    const tOldRoots = new THREE.Group();
    [
      [[0, 0.04, 0], [-0.18, -0.06, 0.14], [-0.34, -0.2, 0.22]],
      [[0, 0.04, 0], [0.16, -0.08, 0.16], [0.32, -0.22, 0.2]],
      [[0, 0.02, 0], [-0.08, -0.14, -0.14], [-0.18, -0.28, -0.1]],
      [[0, 0.02, 0], [0.12, -0.14, 0.1], [0.06, -0.32, 0.14]],
    ].forEach((pts) => tOldRoots.add(makeTube(pts as [number, number, number][], 0.022, rootMat)));
    tomatoGroup.add(tOldRoots);

    // Adventitious white stem roots (unfurl when planted deep!)
    const tAdvRoots = new THREE.Group();
    [
      [[0, 0.46, 0.05], [-0.18, 0.4, 0.14], [-0.32, 0.3, 0.24]],
      [[0, 0.54, 0.05], [0.18, 0.48, 0.14], [0.32, 0.36, 0.2]],
      [[0, 0.66, 0.04], [-0.16, 0.6, 0.14], [-0.28, 0.52, 0.22]],
      [[0, 0.74, 0.04], [0.16, 0.68, 0.16], [0.28, 0.58, 0.22]],
    ].forEach((pts) =>
      tAdvRoots.add(
        makeTube(
          pts as [number, number, number][],
          0.017,
          new THREE.MeshStandardMaterial({ color: '#F6EEDD', roughness: 0.85 })
        )
      )
    );
    tomatoGroup.add(tAdvRoots);

    // Lower leaves (pinch off in step 3)
    const tLowerLeaves = new THREE.Group();
    const tLowL = makeLeaf(0.46, 0.24, leafMat);
    tLowL.position.set(-0.04, 0.55, 0.05);
    tLowL.rotation.set(0.28, Math.PI * 0.58, 0);
    const tLowR = makeLeaf(0.46, 0.24, leafMat);
    tLowR.position.set(0.04, 0.64, 0.05);
    tLowR.rotation.set(0.28, -Math.PI * 0.58, 0);
    tLowerLeaves.add(tLowL, tLowR);
    tomatoGroup.add(tLowerLeaves);

    // Healthy top canopy
    const tCanopy = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const lf = makeLeaf(0.52, 0.28, leafMat);
      lf.position.set(Math.sin(a) * 0.04, 1.32 + (i % 3) * 0.12, Math.cos(a) * 0.04);
      lf.rotation.set(0.42, a, 0);
      tCanopy.add(lf);
    }
    // Ripening red tomatoes (visible in thriving day 15+ sim)
    const tFruits = new THREE.Group();
    const fruitMat = new THREE.MeshStandardMaterial({
      color: '#D63D2B',
      roughness: 0.24,
      metalness: 0.05,
    });
    const tf1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), fruitMat);
    tf1.position.set(-0.22, 1.24, 0.18);
    const tf2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), fruitMat);
    tf2.position.set(0.22, 1.34, 0.14);
    tFruits.add(tf1, tf2);
    tCanopy.add(tFruits);
    tomatoGroup.add(tCanopy);

    // Bamboo stake & figure-8 twine tie
    const tStakeGroup = new THREE.Group();
    const stakeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 2.25, 10),
      new THREE.MeshStandardMaterial({ color: '#9E7548', roughness: 0.85 })
    );
    stakeMesh.position.set(0.4, 1.15, 0.02);
    stakeMesh.castShadow = true;
    const twineMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.018, 8, 22),
      new THREE.MeshStandardMaterial({ color: '#DDC084', roughness: 0.92 })
    );
    twineMesh.scale.set(1.45, 0.48, 0.5);
    twineMesh.rotation.x = Math.PI / 2;
    twineMesh.position.set(0.2, 1.56, 0.02);
    tStakeGroup.add(stakeMesh, twineMesh);
    potRig.add(tStakeGroup);
    potRig.add(tomatoGroup);

    // ==================== 2. STRAWBERRY MODEL ====================
    const strawGroup = new THREE.Group();
    const sCrownMat = new THREE.MeshStandardMaterial({ color: '#8C5835', roughness: 0.82 });
    const sCrown = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), sCrownMat);
    sCrown.scale.set(1.0, 1.15, 0.95);
    sCrown.castShadow = true;
    strawGroup.add(sCrown);

    // Fanned roots
    const sRoots = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = -0.9 + (i / 5) * 1.8;
      sRoots.add(
        makeTube(
          [
            [Math.sin(a) * 0.06, -0.06, Math.cos(a) * 0.04],
            [Math.sin(a) * 0.28, -0.26, Math.cos(a) * 0.14],
            [Math.sin(a) * 0.48, -0.46, Math.cos(a) * 0.16],
          ],
          0.018,
          rootMat
        )
      );
    }
    strawGroup.add(sRoots);

    // Strawberry trifoliate foliage
    const sLeaves = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const lf = makeLeaf(0.56, 0.34, leafMat);
      lf.position.set(0, 0.14, 0);
      lf.rotation.set(-0.28 + (i % 2) * 0.18, a, 0);
      sLeaves.add(lf);
    }
    strawGroup.add(sLeaves);

    // Blossoms & glossy red berries
    const sFruits = new THREE.Group();
    const berryGeo = new THREE.ConeGeometry(0.088, 0.2, 12);
    berryGeo.rotateX(Math.PI);
    const berryMat = new THREE.MeshStandardMaterial({ color: '#CC2C3E', roughness: 0.28 });
    [
      [-0.58, 0.1, 0.36],
      [0.62, 0.08, 0.32],
    ].forEach(([bx, by, bz]) => {
      const stem = makeTube(
        [
          [0, 0.08, 0.06],
          [bx * 0.6, by + 0.18, bz * 0.7],
          [bx, by + 0.09, bz],
        ],
        0.016,
        stemMat
      );
      const berry = new THREE.Mesh(berryGeo, berryMat);
      berry.position.set(bx, by, bz);
      berry.castShadow = true;
      sFruits.add(stem, berry);
    });
    const flwCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#EAB308' })
    );
    flwCenter.position.set(-0.22, 0.56, 0.22);
    const flwPetals = new THREE.Mesh(
      new THREE.CircleGeometry(0.11, 10),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', side: THREE.DoubleSide })
    );
    flwPetals.position.set(-0.22, 0.56, 0.21);
    sFruits.add(flwPetals, flwCenter);
    strawGroup.add(sFruits);
    // Soil cone mound (step 3 & 4)
    const sMound = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 0.42, 22, 1, false, 0.9, Math.PI * 2 - 1.8),
      soilFillMat
    );
    sMound.position.set(0, 0.62, 0);
    potRig.add(sMound);
    potRig.add(strawGroup);

    // ==================== 3. AVOCADO MODEL ====================
    const avoGroup = new THREE.Group();
    const pitPts = [
      new THREE.Vector2(0.0, -0.26),
      new THREE.Vector2(0.18, -0.24),
      new THREE.Vector2(0.28, -0.1),
      new THREE.Vector2(0.27, 0.08),
      new THREE.Vector2(0.16, 0.24),
      new THREE.Vector2(0.04, 0.34),
      new THREE.Vector2(0.0, 0.36),
    ];
    const pitGeo = new THREE.LatheGeometry(pitPts, 24);
    const pitMat = new THREE.MeshStandardMaterial({ color: '#9D6840', roughness: 0.72 });
    const pitMesh = new THREE.Mesh(pitGeo, pitMat);
    pitMesh.castShadow = true;
    const scar = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 16),
      new THREE.MeshStandardMaterial({ color: '#E3CFAF', roughness: 0.95 })
    );
    scar.rotation.x = Math.PI / 2;
    scar.position.y = -0.265;
    avoGroup.add(pitMesh, scar);

    // 3 angled wooden toothpicks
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

    // Taproot growing down
    const avoRoot = makeTube(
      [
        [0, -0.26, 0],
        [-0.04, -0.5, 0.03],
        [0.05, -0.78, 0.0],
        [-0.02, -0.96, 0.02],
      ],
      0.032,
      new THREE.MeshStandardMaterial({ color: '#EFE2C6', roughness: 0.85 })
    );
    avoGroup.add(avoRoot);

    // Shoot & branching canopy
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
    [
      { rotY: Math.PI * 0.52, x: -0.04 },
      { rotY: -Math.PI * 0.52, x: 0.04 },
      { rotY: 0.25, x: 0 },
    ].forEach(({ rotY, x }, idx) => {
      const br = makeLeaf(0.54, 0.26, idx === 2 ? leafDarkMat : leafMat);
      br.position.set(x, 0.86 + idx * 0.04, 0);
      br.rotation.set(0.3, rotY, 0);
      avoBranches.add(br);
    });
    avoShoot.add(avoBranches);
    avoGroup.add(avoShoot);
    potRig.add(avoGroup);

    // ==================== 4. ORCHID MODEL ====================
    const orchidGroup = new THREE.Group();
    const oRootMat = new THREE.MeshStandardMaterial({ color: '#BDC6BF', roughness: 0.78 });
    const oInnerRoots = new THREE.Group();
    [
      [[-0.08, 0.06, 0.02], [-0.36, -0.22, 0.22], [-0.24, -0.58, 0.34], [0.06, -0.78, 0.26]],
      [[0.08, 0.06, 0.04], [0.34, -0.24, 0.24], [0.22, -0.62, 0.36], [-0.14, -0.72, 0.26]],
      [[0, 0.04, 0.08], [-0.18, -0.35, 0.36], [0.08, -0.68, 0.32]],
    ].forEach((pts) => oInnerRoots.add(makeTube(pts as [number, number, number][], 0.046, oRootMat)));
    orchidGroup.add(oInnerRoots);

    // Dead brown roots (trimmed away in step 4)
    const oDeadRoots = new THREE.Group();
    oDeadRoots.add(
      makeTube(
        [
          [0.14, -0.05, 0.06],
          [0.32, -0.38, 0.28],
          [0.24, -0.66, 0.26],
        ],
        0.036,
        rotRootMat
      )
    );
    orchidGroup.add(oDeadRoots);

    // Silvery aerial roots curving gracefully outside the clear pot rim
    const oAerialRoots = new THREE.Group();
    const airMat = new THREE.MeshStandardMaterial({ color: '#C5CCC6', roughness: 0.72 });
    oAerialRoots.add(
      makeTube(
        [
          [-0.14, 0.14, 0.08],
          [-0.64, 0.28, 0.16],
          [-0.96, 0.56, 0.14],
        ],
        0.038,
        airMat
      )
    );
    oAerialRoots.add(
      makeTube(
        [
          [0.14, 0.14, 0.08],
          [0.64, 0.26, 0.16],
          [0.98, 0.44, 0.12],
        ],
        0.036,
        airMat
      )
    );
    orchidGroup.add(oAerialRoots);

    // Chunky bark pieces visible inside clear pot
    const oBarkChunks = new THREE.Group();
    const barkChunkGeo = new THREE.BoxGeometry(0.18, 0.12, 0.14);
    const barkChunkMat = new THREE.MeshStandardMaterial({ color: '#6E4932', roughness: 0.94 });
    for (let i = 0; i < 16; i++) {
      const a = 0.7 + (i * 0.45) % 4.9;
      const chunk = new THREE.Mesh(barkChunkGeo, barkChunkMat);
      chunk.position.set(
        Math.sin(a) * (0.28 + (i % 3) * 0.12),
        -0.14 - (i * 0.045) % 0.68,
        Math.cos(a) * 0.26 + 0.08
      );
      chunk.rotation.set(i * 0.4, i * 0.8, i * 0.3);
      oBarkChunks.add(chunk);
    }
    orchidGroup.add(oBarkChunks);

    // Thick glossy Phalaenopsis leaves
    const oLeaves = new THREE.Group();
    [
      { rotY: Math.PI * 0.56, len: 0.84, rotX: 0.14 },
      { rotY: -Math.PI * 0.56, len: 0.84, rotX: 0.16 },
      { rotY: Math.PI * 0.24, len: 0.64, rotX: -0.22 },
      { rotY: -Math.PI * 0.28, len: 0.58, rotX: -0.24 },
    ].forEach(({ rotY, len, rotX }) => {
      const lf = makeLeaf(len, 0.34, leafDarkMat, 0.045);
      lf.position.y = 0.14;
      lf.rotation.set(rotX, rotY, 0);
      oLeaves.add(lf);
    });
    orchidGroup.add(oLeaves);

    // Arching flower spike & multi-petal magenta orchid blooms
    const oSpike = makeTube(
      [
        [0.06, 0.18, -0.02],
        [0.14, 0.78, 0.0],
        [0.44, 1.18, 0.06],
        [0.78, 1.05, 0.1],
      ],
      0.024,
      stemMat
    );
    orchidGroup.add(oSpike);

    const oFlowers = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({ color: '#B55A8E', roughness: 0.42 });
    const lipMat = new THREE.MeshStandardMaterial({ color: '#EAB308', roughness: 0.4 });
    [
      [0.44, 1.16, 0.09],
      [0.64, 1.12, 0.11],
      [0.78, 1.02, 0.12],
    ].forEach(([fx, fy, fz]) => {
      const blm = new THREE.Group();
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), petalMat);
        pet.scale.set(1.0, 0.78, 0.3);
        pet.position.set(Math.cos(pa) * 0.09, Math.sin(pa) * 0.08, 0);
        blm.add(pet);
      }
      const lip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), lipMat);
      lip.position.set(0, -0.02, 0.04);
      blm.add(lip);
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
    succMother.castShadow = true;
    succGroup.add(succMother);

    // Callus seal at the broken base end
    const callusMat = new THREE.MeshStandardMaterial({ color: '#ECE0C6', roughness: 0.9 });
    const callusRing = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), callusMat);
    callusRing.scale.set(0.5, 0.92, 1.35);
    callusRing.position.set(0.31, 0.05, 0.08);
    succGroup.add(callusRing);

    // Delicate pink propagating roots
    const sPinkRoots = new THREE.Group();
    const pinkMat = new THREE.MeshStandardMaterial({ color: '#E38A9E', roughness: 0.7 });
    sPinkRoots.add(
      makeTube(
        [
          [0.32, 0.04, 0.08],
          [0.42, -0.1, 0.14],
          [0.52, -0.26, 0.18],
        ],
        0.018,
        pinkMat
      )
    );
    sPinkRoots.add(
      makeTube(
        [
          [0.31, 0.04, 0.08],
          [0.34, -0.12, 0.18],
          [0.42, -0.28, 0.2],
        ],
        0.016,
        pinkMat
      )
    );
    succGroup.add(sPinkRoots);

    // Baby rosette emerging cleanly from the heel
    const sBaby = new THREE.Group();
    const babyMat = new THREE.MeshStandardMaterial({ color: '#7FC2A7', roughness: 0.44 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tier = i >= 5 ? 1 : 0;
      const pet = makeLeaf(tier === 1 ? 0.14 : 0.22, tier === 1 ? 0.1 : 0.14, babyMat, 0.032);
      pet.position.set(0, tier * 0.05, 0);
      pet.rotation.set(-0.35 - tier * 0.4, a, 0);
      sBaby.add(pet);
    }
    sBaby.position.set(0.36, 0.12, 0.08);
    succGroup.add(sBaby);

    // White paper towel (Step 3 callusing)
    const towelMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.02, 0.9),
      new THREE.MeshStandardMaterial({ color: '#FAF6EE', roughness: 0.95 })
    );
    towelMesh.position.set(0, 0.015, 0.05);
    succGroup.add(towelMesh);
    potRig.add(succGroup);

    // ==================== 6. LAVENDER MODEL ====================
    const lavGroup = new THREE.Group();
    const lavMoundMat = new THREE.MeshStandardMaterial({ color: '#7C9682', roughness: 0.82 });
    const lavRoots = new THREE.Group();
    [
      [[0, 0.02, 0], [-0.28, -0.26, 0.2], [-0.42, -0.58, 0.26]],
      [[0, 0.02, 0], [0.26, -0.28, 0.2], [0.4, -0.56, 0.24]],
      [[0, 0.02, 0], [0.0, -0.32, 0.22], [-0.04, -0.62, 0.26]],
    ].forEach((pts) => lavRoots.add(makeTube(pts as [number, number, number][], 0.024, rootMat)));
    lavGroup.add(lavRoots);

    // Compact silvery-green dome mound
    const lavFoliage = new THREE.Group();
    const lavBaseDome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 14), lavMoundMat);
    lavBaseDome.scale.set(1.12, 0.68, 0.95);
    lavBaseDome.position.y = 0.22;
    lavBaseDome.castShadow = true;
    lavFoliage.add(lavBaseDome);
    // Woody crown collar
    const lavWood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10),
      new THREE.MeshStandardMaterial({ color: '#7A5B43', roughness: 0.95 })
    );
    lavWood.position.y = 0.04;
    lavFoliage.add(lavWood);
    lavGroup.add(lavFoliage);

    // Swaying purple lavender flower spikes
    const lavSpikes = new THREE.Group();
    const spikeStemMat = new THREE.MeshStandardMaterial({ color: '#637C6A', roughness: 0.78 });
    const spikeBudMat = new THREE.MeshStandardMaterial({ color: '#6D57A5', roughness: 0.65 });
    [
      [-0.36, 0.26, -0.26, 0.18],
      [-0.14, 0.34, -0.08, 0.08],
      [0.08, 0.36, 0.06, -0.06],
      [0.28, 0.3, 0.22, 0.12],
      [0.44, 0.22, 0.32, -0.14],
    ].forEach(([sx, sy, rz, rx]) => {
      const stalk = new THREE.Group();
      const sLine = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.86, 6), spikeStemMat);
      sLine.position.y = 0.43;
      const bud = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 6, 10), spikeBudMat);
      bud.position.y = 0.88;
      stalk.add(sLine, bud);
      stalk.position.set(sx, sy, 0.06);
      stalk.rotation.set(rx, 0, rz);
      lavSpikes.add(stalk);
    });
    lavGroup.add(lavSpikes);
    potRig.add(lavGroup);

    // Animated Water Droplets & Mist Particles
    const dropsGroup = new THREE.Group();
    const dropMat = new THREE.MeshStandardMaterial({
      color: '#4E9AE6',
      roughness: 0.12,
      transparent: true,
      opacity: 0.84,
    });
    const dropGeo = new THREE.SphereGeometry(0.036, 8, 8);
    const dropItems: { mesh: THREE.Mesh; phase: number; x: number; z: number; isDrain: boolean }[] = [];
    for (let i = 0; i < 12; i++) {
      const isDrain = i >= 8;
      const m = new THREE.Mesh(dropGeo, dropMat);
      const x = isDrain ? (i % 2 === 0 ? -0.04 : 0.04) : ((i % 4) - 1.5) * 0.24;
      const z = isDrain ? 0.04 : (Math.floor(i / 4) - 0.5) * 0.22;
      dropItems.push({ mesh: m, phase: (i * 0.31) % 1, x, z, isDrain });
      dropsGroup.add(m);
    }
    potRig.add(dropsGroup);

    // Animation loop state
    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastResetToken = resetReqRef.current;

    const _vec = new THREE.Vector3();

    const projectHotspots = () => {
      const cur = propsRef.current;
      const cw = container.clientWidth || 320;
      const ch = container.clientHeight || 260;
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

        // Place chip cleanly on left or right column with clamped margin
        const chipX = anc.side === 'left' ? 12 : cw - 12;
        const targetY = Math.max(24, Math.min(ch - 54, ay + (i - (cur.hotspots.length - 1) * 0.5) * 14));
        const anchorEdgeX = anc.side === 'left' ? Math.min(ax - 12, Math.max(128, cw * 0.34)) : Math.max(ax + 12, Math.min(cw - 128, cw * 0.66));

        dot.setAttribute('cx', String(ax));
        dot.setAttribute('cy', String(ay));
        dot.style.opacity = '1';

        line.setAttribute('x1', String(ax));
        line.setAttribute('y1', String(ay));
        line.setAttribute('x2', String(anchorEdgeX));
        line.setAttribute('y2', String(targetY));
        line.style.opacity = '0.9';

        chip.style.opacity = '1';
        chip.style.top = `${targetY}px`;
        if (anc.side === 'left') {
          chip.style.left = `${chipX}px`;
          chip.style.right = 'auto';
          chip.style.transform = 'translateY(-50%)';
        } else {
          chip.style.left = 'auto';
          chip.style.right = `${cw - chipX}px`;
          chip.style.transform = 'translateY(-50%)';
        }
      }
    };

    const afterDraw = (cb: () => void) => {
      if (isSoftwareGl) {
        const gl = renderer.getContext();
        gl.finish();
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

      // Trigger smooth camera glide when lesson/step changes or Reset clicked
      const presetKey = `${id}-${isSim ? 'sim' : s}`;
      if (presetKey !== lastPresetKeyRef.current || resetReqRef.current !== lastResetToken) {
        lastPresetKeyRef.current = presetKey;
        lastResetToken = resetReqRef.current;
        const p = getCameraPreset(id, s, isSim);
        camGoalPos.set(...p.pos);
        camGoalTarget.set(...p.target);
        camTransitionActive = true;
      }

      if (camTransitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 5.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 5.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 5.2, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, 5.2, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, 5.2, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, 5.2, dt);
        if (
          camera.position.distanceTo(camGoalPos) < 0.015 &&
          controls.target.distanceTo(camGoalTarget) < 0.015
        ) {
          camTransitionActive = false;
        }
      }

      controls.update();

      // Switch visible plant group
      tomatoGroup.visible = id === 'tomatoes';
      tStakeGroup.visible = id === 'tomatoes' && (isSim ? simDays > 0 || health === 'thriving' : s >= 6);
      strawGroup.visible = id === 'strawberries';
      avoGroup.visible = id === 'avocado';
      orchidGroup.visible = id === 'orchids';
      succGroup.visible = id === 'succulents';
      lavGroup.visible = id === 'lavender';

      // Determine vessel
      const useJar =
        (id === 'avocado' && (isSim ? simState?.potType === 'glass_jar' : s < 6)) ||
        (id === 'strawberries' && !isSim && s === 1);
      const useClear =
        !useJar &&
        (simState?.potType === 'clear_slotted' || (!isSim && id === 'orchids' && s >= 4));
      const useWide =
        !useJar && !useClear && (simState?.potType === 'wide_pot' || (!isSim && id === 'strawberries'));
      const useTray =
        !useJar && !useClear && (simState?.potType === 'shallow_tray' || (!isSim && id === 'succulents'));

      vesselJar.visible = useJar;
      vesselClear.visible = useClear;
      vesselWide.visible = useWide;
      vesselTray.visible = useTray;
      vesselStd.visible = !useJar && !useClear && !useWide && !useTray;

      // Update terracotta outer material when user picks No drainage hole
      const outerSwap = simState?.potType === 'no_drainage' ? noDrainPotMat : terracottaOuterMat;
      if (vesselStd.children[0] instanceof THREE.Mesh) {
        vesselStd.children[0].material = outerSwap;
      }
      if (vesselWide.children[0] instanceof THREE.Mesh) {
        vesselWide.children[0].material = outerSwap;
      }

      // Pot feet elevation for lavender
      const raiseFeet = id === 'lavender' && (isSim ? Boolean(simState?.prepDone) : true);
      potFeetGroup.visible = raiseFeet;
      const targetPotY = raiseFeet ? 0.12 : 0.0;
      const allVessels = [vesselStd, vesselWide, vesselClear, vesselTray, vesselJar];
      allVessels.forEach((v) => {
        v.position.y = THREE.MathUtils.damp(v.position.y, targetPotY, 7, dt);
      });

      // Medium PBR texture swap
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

      // Soil height & width tuned to current vessel
      let soilTargetH = 0.94;
      let soilTargetScaleXZ = 1.0;
      if (useJar || (!isSim && id === 'tomatoes' && s === 0) || (!isSim && id === 'strawberries' && s === 0)) {
        soilTargetH = 0.001;
      } else if (useTray) {
        soilTargetH = 0.34;
        soilTargetScaleXZ = 1.48;
      } else if (useWide) {
        soilTargetH = isSim ? 0.78 : s === 2 ? 0.56 : 0.78;
        soilTargetScaleXZ = 1.26;
      } else if (!isSim && id === 'tomatoes' && (s === 1 || s === 2)) {
        soilTargetH = 0.36;
      } else if (!isSim && id === 'tomatoes' && s === 3) {
        soilTargetH = 0.78;
      } else if (!isSim && id === 'orchids' && s < 4) {
        soilTargetH = 0.24;
      } else if (!isSim && id === 'lavender' && s === 0) {
        soilTargetH = 0.22;
      }

      soilGroup.visible = soilTargetH > 0.05 && !useJar;
      const curSoilH = THREE.MathUtils.damp(soilGroup.scale.y, soilTargetH, 6, dt);
      soilGroup.scale.set(soilTargetScaleXZ, curSoilH, soilTargetScaleXZ);
      soilGroup.position.y = targetPotY + 0.08 + curSoilH * 0.5;

      // Waterlogging tint band
      const isWaterlogged =
        isSim &&
        id !== 'avocado' &&
        (simState?.potType === 'no_drainage' || simState?.watering === 'daily_heavy');
      waterlogBandMat.opacity = THREE.MathUtils.damp(
        waterlogBandMat.opacity,
        isWaterlogged ? 0.34 : 0.0,
        5,
        dt
      );

      // Mulch ring visibility & material swap
      const mulchKind: 'none' | 'straw' | 'bark' | 'grit' = isSim
        ? simState?.mulch ?? 'none'
        : id === 'strawberries' && s >= 6
        ? 'straw'
        : id === 'lavender' && s >= 3
        ? 'grit'
        : 'none';
      mulchGroup.visible = mulchKind !== 'none' && !useJar;
      mulchGroup.position.y = targetPotY + 0.08 + curSoilH + 0.01;
      const mMat =
        mulchKind === 'straw' ? mulchStrawMat : mulchKind === 'grit' ? mulchGritMat : mulchBarkMat;
      mulchPieces.forEach((mp) => {
        mp.material = mMat;
      });

      // Sun indicator
      const sunMode = simState
        ? simState.sunlight
        : id === 'tomatoes' || id === 'lavender' || id === 'strawberries'
        ? 'full_sun'
        : 'bright_indirect';
      sunGroup.visible =
        isSim || s >= 6 || (id === 'lavender' && s === 0) || (id === 'succulents' && s >= 4);
      raysGroup.visible = sunMode !== 'shade';
      raysGroup.rotation.z += dt * (sunMode === 'full_sun' ? 0.38 : 0.16);
      sunCoreMat.color.set(
        sunMode === 'full_sun' ? '#F0B429' : sunMode === 'bright_indirect' ? '#F5C451' : '#A0AEC0'
      );

      // ---- Plant-specific smooth animations ----
      const breeze = Math.sin(elapsed * 1.45) * 0.025;

      if (id === 'tomatoes') {
        const depth = isSim ? (simState?.depthOffset ?? 0) : s >= 3 ? 3 : 0;
        const targetY = targetPotY + THREE.MathUtils.clamp(0.76 - depth * 0.1, 0.38, 0.85);
        tomatoGroup.position.y = THREE.MathUtils.damp(tomatoGroup.position.y, targetY, 5, dt);
        tomatoGroup.rotation.z = THREE.MathUtils.damp(
          tomatoGroup.rotation.z,
          isWilting ? 0.18 : breeze,
          4,
          dt
        );
        const stripped = isSim ? Boolean(simState?.prepDone) : s >= 2;
        tLowerLeaves.visible = !stripped || (!isSim && s === 2);
        tLowerLeaves.position.y = THREE.MathUtils.damp(
          tLowerLeaves.position.y,
          !isSim && s === 2 ? -0.18 : 0,
          4,
          dt
        );
        tAdvRoots.visible = (!isSim && s >= 3) || (isSim && (simState?.depthOffset ?? 0) >= 1 && !hasRot);
        tAdvRoots.scale.setScalar(
          THREE.MathUtils.damp(tAdvRoots.scale.x, tAdvRoots.visible ? 1 : 0.01, 5, dt)
        );
        tFruits.visible = isSim && simDays >= 15 && health === 'thriving';
        const grow = isSim && simDays >= 12 && health === 'thriving' ? 1.16 : 1.0;
        tCanopy.scale.setScalar(THREE.MathUtils.damp(tCanopy.scale.x, grow, 4, dt));
        tOldRoots.children.forEach((ch) => {
          if (ch instanceof THREE.Mesh) ch.material = hasRot ? rotRootMat : rootMat;
        });
      }

      if (id === 'strawberries') {
        sMound.visible = (!isSim && (s === 2 || s === 3)) || (isSim && Boolean(simState?.prepDone));
        const depth = isSim ? (simState?.depthOffset ?? 0) : 0;
        const baseY = !isSim && s === 1 ? 0.96 : 0.92;
        const targetY = targetPotY + baseY - depth * 0.08;
        strawGroup.position.y = THREE.MathUtils.damp(strawGroup.position.y, targetY, 5, dt);
        sLeaves.rotation.z = isWilting ? 0.16 : breeze * 0.9;
        sLeaves.visible = isSim || s >= 0;
        sFruits.visible = (!isSim && s >= 6) || (isSim && simDays >= 15 && health === 'thriving');
        sCrownMat.color.set(hasRot || (isSim && depth >= 2) ? '#5A3224' : '#8C5835');
      }

      if (id === 'avocado') {
        const upsideDown = isSim && (simState?.depthOffset ?? 0) < -1;
        const submerged = isSim && (simState?.depthOffset ?? 0) > 2;
        const targetPitY = targetPotY + (submerged ? 0.68 : useJar ? 1.14 : 1.08);
        avoGroup.position.y = THREE.MathUtils.damp(avoGroup.position.y, targetPitY, 5, dt);
        avoGroup.rotation.z = THREE.MathUtils.damp(
          avoGroup.rotation.z,
          upsideDown ? Math.PI : breeze * 0.6,
          5,
          dt
        );
        jarWater.scale.y = THREE.MathUtils.damp(
          jarWater.scale.y,
          submerged ? 1.32 : 1.0,
          5,
          dt
        );
        jarWater.position.y = submerged ? 0.58 : 0.45;
        toothpickGroup.visible = useJar && (isSim || s >= 2);
        avoRoot.visible = isSim ? !upsideDown && !submerged : s >= 4;
        avoShoot.visible = isSim ? !upsideDown && !submerged && simDays >= 6 : s >= 4;
        const isCutBack = isSim ? Boolean(simState?.prepDone) : s >= 5;
        avoTallLeaves.visible = !isCutBack;
        avoBranches.visible = isCutBack;
        avoStem.scale.y = THREE.MathUtils.damp(avoStem.scale.y, isCutBack ? 0.65 : 1.0, 5, dt);
      }

      if (id === 'orchids') {
        const watered = isSim
          ? simState?.watering === 'weekly_soak' || simState?.watering === 'daily_heavy'
          : s === 6;
        const inSoil =
          isSim && (simState?.medium === 'potting_mix' || simState?.medium === 'garden_soil');
        oRootMat.color.set(
          hasRot || (inSoil && simDays >= 10) ? '#6B4834' : watered ? '#5F9E54' : '#C3CCC5'
        );
        oDeadRoots.visible = !isSim && s < 3;
        oBarkChunks.visible = (!isSim && s >= 4) || (isSim && simState?.medium === 'orchid_bark');
        oAerialRoots.visible = !(isSim && (simState?.depthOffset ?? 0) > 1);
        oFlowers.visible = !isSim ? s === 0 : health === 'thriving' && simDays >= 12;
        orchidGroup.position.y = THREE.MathUtils.damp(
          orchidGroup.position.y,
          targetPotY + (!isSim && s === 2 ? 1.48 : 1.14),
          5,
          dt
        );
        oLeaves.rotation.z = isWilting ? 0.14 : breeze * 0.7;
      }

      if (id === 'succulents') {
        const buried = isSim && (simState?.depthOffset ?? 0) > 1;
        const callused = isSim ? Boolean(simState?.prepDone) : s >= 2;
        succGroup.position.y = THREE.MathUtils.damp(
          succGroup.position.y,
          targetPotY + (buried ? 0.24 : 0.44),
          5,
          dt
        );
        towelMesh.visible = !isSim && s === 2;
        callusMat.color.set(callused ? '#ECE0C6' : '#A9DFC2');
        sLeafMat.color.set(hasRot || (buried && simDays >= 8) ? '#6C6A4A' : '#6AA893');
        sPinkRoots.visible =
          (!isSim && s >= 5) ||
          (isSim && callused && !buried && simDays >= 10 && health !== 'failing');
        sBaby.visible =
          (!isSim && s >= 6) ||
          (isSim && callused && !buried && simDays >= 18 && health === 'thriving');
        const bScale = sBaby.visible ? 1.0 : 0.01;
        sBaby.scale.setScalar(THREE.MathUtils.damp(sBaby.scale.x, bScale, 4, dt));
      }

      if (id === 'lavender') {
        const proud = isSim ? -(simState?.depthOffset ?? 0) * 0.06 : s >= 2 ? 0.12 : 0.0;
        lavGroup.position.y = THREE.MathUtils.damp(
          lavGroup.position.y,
          targetPotY + 1.08 + proud,
          5,
          dt
        );
        const pruned = !isSim && s === 6;
        const showFlowers = isSim ? health === 'thriving' && simDays >= 10 : s >= 5;
        lavSpikes.visible = showFlowers && !pruned;
        lavSpikes.rotation.z = breeze * 1.6;
        lavBaseDome.scale.set(
          1.12,
          THREE.MathUtils.damp(lavBaseDome.scale.y, pruned ? 0.5 : 0.68, 5, dt),
          0.95
        );
        lavMoundMat.color.set(isWilting ? '#8B8968' : '#7C9682');
      }

      // Water / Mist Droplet Loop
      const showWater =
        (!isSim &&
          ((id === 'tomatoes' && s === 5) ||
            (id === 'strawberries' && s === 5) ||
            (id === 'orchids' && s === 6) ||
            (id === 'succulents' && s === 5) ||
            (id === 'lavender' && s === 4))) ||
        (isSim &&
          (simState?.watering === 'base_deep' ||
            simState?.watering === 'daily_heavy' ||
            simState?.watering === 'mist'));
      dropsGroup.visible = showWater;
      if (showWater) {
        const isMist = id === 'succulents' || simState?.watering === 'mist';
        dropMat.color.set(isMist ? '#7BC2F5' : '#3B82F6');
        const drainAllowed = simState?.potType !== 'no_drainage';
        dropItems.forEach((d) => {
          d.phase = (d.phase + dt * (isMist ? 0.55 : 0.92)) % 1;
          if (d.isDrain) {
            d.mesh.visible = !isMist && drainAllowed;
            d.mesh.position.set(d.x, targetPotY + 0.14 - d.phase * 0.2, d.z);
          } else {
            d.mesh.visible = true;
            const startY = useTray ? 0.98 : 1.78;
            d.mesh.position.set(d.x, startY - d.phase * (isMist ? 0.45 : 0.72), d.z);
            d.mesh.scale.setScalar(isMist ? 0.65 : 1.0);
          }
        });
      }

      renderer.render(scene, camera);
      projectHotspots();
      afterDraw(tick);
    };

    const ro = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(240, container.clientWidth);
      const h = Math.max(220, container.clientHeight);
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
      shadowTex.dispose();
      Object.values(mediumTexCache).forEach((t) => {
        t.map.dispose();
        t.bumpMap.dispose();
      });
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  // Graceful fallback to SVG cutaway diagram if WebGL fails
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
      className={`relative w-full h-[270px] sm:h-[310px] rounded-2xl overflow-hidden border border-[#E2D9C8] bg-[#F2EDE4] select-none ${className}`}
    >
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* 3D-Projected SVG Leader Lines Overlay */}
      {showLabels && !sim && hotspots.length > 0 && (
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          {hotspots.slice(0, 4).map((hs, idx) => {
            const stroke =
              hs.tone === 'good'
                ? '#1B663E'
                : hs.tone === 'warn'
                ? '#B45309'
                : '#5E6358';
            return (
              <g key={`leader-${idx}`}>
                <line
                  ref={(el) => {
                    lineRefs.current[idx] = el;
                  }}
                  stroke={stroke}
                  strokeWidth="1.4"
                  strokeDasharray={hs.tone === 'warn' ? '3 2.5' : undefined}
                  style={{ opacity: 0 }}
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  r="4"
                  fill={stroke}
                  stroke="#FBF7EF"
                  strokeWidth="1.6"
                  style={{ opacity: 0 }}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Projected Floating Callout Chips (solid linen bg, zero backdrop-blur over WebGL) */}
      {showLabels && !sim && hotspots.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {hotspots.slice(0, 4).map((hs, idx) => {
            const toneClasses =
              hs.tone === 'good'
                ? 'border-[#B9DEC8] text-[#145331]'
                : hs.tone === 'warn'
                ? 'border-[#EAD2A2] text-[#92400E]'
                : 'border-[#DCD3C2] text-[#3B3D35]';
            const dotColor =
              hs.tone === 'good'
                ? 'bg-[#1B663E]'
                : hs.tone === 'warn'
                ? 'bg-[#D97706]'
                : 'bg-[#7A7E71]';
            return (
              <div
                key={`chip-${idx}`}
                ref={(el) => {
                  chipRefs.current[idx] = el;
                }}
                style={{ opacity: 0, backgroundColor: 'rgba(255, 252, 246, 0.94)' }}
                className={`absolute flex items-center gap-1.5 max-w-[140px] px-2 py-1 rounded-lg border shadow-xs text-[10.5px] font-semibold leading-tight transition-opacity duration-200 ${toneClasses}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                <span className="truncate">{hs.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Subtle Bottom Edge Controls */}
      <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
        <div
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-medium text-[#5A5447] transition-opacity duration-500 ${
            userOrbited ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ backgroundColor: 'rgba(255, 252, 246, 0.88)' }}
        >
          <Move3d className="w-3 h-3" />
          <span>Drag to orbit</span>
        </div>

        <button
          type="button"
          onClick={() => {
            resetReqRef.current += 1;
          }}
          className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DDD4C4] text-[11px] font-semibold text-[#3C382E] hover:bg-[#FFFFFF] transition-colors min-h-[32px]"
          style={{ backgroundColor: 'rgba(255, 252, 246, 0.92)' }}
          aria-label="Reset 3D camera view"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset view</span>
        </button>
      </div>
    </div>
  );
}
