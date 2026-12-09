// Animated Three.js Virtual Farm & Garden Hero Scene
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { WeatherSceneMode } from '../../lib/weather';

export interface VirtualGardenHero3DProps {
  weatherMode: WeatherSceneMode;
  windSpeedKmh: number;
  soilMoistureAvg: number;
  waterTankPct: number;
  irrigateBoost?: boolean;
}

interface SprinklerParticle {
  mesh: THREE.Mesh;
  originX: number;
  originY: number;
  originZ: number;
  angle: number;
  phase: number;
  speed: number;
}

function createPastureSoilTexture(moistureAvg: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich dark damp loam vs lighter warm dry loam based on soil moisture
    const baseHex = moistureAvg >= 60 ? '#684730' : '#7D583C';
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 1 + Math.random() * 3.5;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(42,26,15,0.28)' : 'rgba(148,112,82,0.2)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Furrow stripe shading
    ctx.fillStyle = 'rgba(35, 22, 12, 0.24)';
    for (let x = 28; x < 512; x += 128) {
      ctx.fillRect(x, 0, 26, 512);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createHolsteinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#1E293B';
    const spots = [
      [25, 30, 18],
      [78, 22, 14],
      [55, 76, 22],
      [102, 84, 16],
      [18, 96, 15],
    ];
    for (const [cx, cy, r] of spots) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function VirtualGardenHero3D({
  weatherMode,
  windSpeedKmh,
  soilMoistureAvg,
  waterTankPct,
  irrigateBoost = false,
}: VirtualGardenHero3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Live prop refs consumed smoothly inside the animation loop without tearing down WebGL
  const livePropsRef = useRef({
    weatherMode,
    windSpeedKmh,
    soilMoistureAvg,
    waterTankPct,
    irrigateBoost,
  });

  useEffect(() => {
    livePropsRef.current = {
      weatherMode,
      windSpeedKmh,
      soilMoistureAvg,
      waterTankPct,
      irrigateBoost,
    };
  }, [weatherMode, windSpeedKmh, soilMoistureAvg, waterTankPct, irrigateBoost]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let delayTimer = 0;

    // Probe WebGL2/WebGL software rendering cleanly before creating the main renderer
    const probeCanvas = document.createElement('canvas');
    const glProbe = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!glProbe) {
      setWebglFailed(true);
      return;
    }

    const debugExt = glProbe.getExtension('WEBGL_debug_renderer_info');
    const gpuName = debugExt ? String(glProbe.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? '') : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuName);
    glProbe.getExtension('WEBGL_lose_context')?.loseContext();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color('#BFE6FA');
    scene.background = skyColor;
    scene.fog = new THREE.Fog('#D8F0FC', 18, 52);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 85);
    const baseCamPos = new THREE.Vector3(-0.3, 4.45, 11.4);
    const baseLookAt = new THREE.Vector3(0.45, 0.9, -1.2);
    camera.position.copy(baseCamPos);
    camera.lookAt(baseLookAt);

    // Lighting & Studio Environment Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.65;

    const hemiLight = new THREE.HemisphereLight('#E0F4FF', '#588B44', 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFF5D6', 2.05);
    sunLight.position.set(8, 12, 6);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 35;
      sunLight.shadow.camera.left = -12;
      sunLight.shadow.camera.right = 12;
      sunLight.shadow.camera.top = 10;
      sunLight.shadow.camera.bottom = -10;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    // Track disposable assets
    const disposables: { dispose: () => void }[] = [envRT, pmrem];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // 1. ROLLING PASTURE TERRAIN (Foreground flat garden zone, gently rising hills left/right/back)
    const groundGeo = track(new THREE.PlaneGeometry(46, 28, 36, 22));
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const gx = posAttr.getX(i);
      const gz = posAttr.getZ(i);
      let gy = 0;
      if (gz < -3.8) {
        const distBack = Math.abs(gz + 3.8);
        gy += Math.sin(gx * 0.22 + 0.6) * 0.55 + Math.min(2.8, distBack * 0.16);
      }
      if (gx < -4.8 && gz < 2) {
        gy += Math.min(1.6, Math.abs(gx + 4.8) * 0.09);
      }
      if (gx > 6.5 && gz < 2) {
        gy += Math.min(1.5, (gx - 6.5) * 0.08);
      }
      posAttr.setY(i, gy);
    }
    groundGeo.computeVertexNormals();

    const meadowMat = track(
      new THREE.MeshStandardMaterial({
        color: '#6BBF44',
        roughness: 0.9,
        metalness: 0.02,
      })
    );
    const groundMesh = new THREE.Mesh(groundGeo, meadowMat);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Lighter mid-hill ridge accent
    const ridgeGeo = track(new THREE.SphereGeometry(16, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45));
    const ridgeMat = track(new THREE.MeshStandardMaterial({ color: '#58A83C', roughness: 0.92 }));
    const leftHill = new THREE.Mesh(ridgeGeo, ridgeMat);
    leftHill.scale.set(1.3, 0.22, 0.7);
    leftHill.position.set(-7.5, -0.35, -10.5);
    leftHill.receiveShadow = true;
    scene.add(leftHill);

    // 2. COMPOSITE RED BARN & BEIGE GRAIN SILO (Back-right meadow)
    const barnGroup = new THREE.Group();
    barnGroup.position.set(3.6, 0.48, -5.2);
    barnGroup.rotation.y = -0.18;

    const redWoodMat = track(new THREE.MeshStandardMaterial({ color: '#B5382C', roughness: 0.72 }));
    const creamTrimMat = track(new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.6 }));
    const darkRoofMat = track(new THREE.MeshStandardMaterial({ color: '#4B5563', roughness: 0.65 }));
    const stonePlinthMat = track(new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.85 }));

    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.24, 2.2)), stonePlinthMat);
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    barnGroup.add(plinth);

    const barnBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 1.4, 2.0)), redWoodMat);
    barnBody.position.y = 0.94;
    barnBody.castShadow = true;
    barnBody.receiveShadow = true;
    barnGroup.add(barnBody);

    // Gable pitched roof (4-sided prism)
    const roofLeft = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.12, 2.24)), darkRoofMat);
    roofLeft.position.set(-0.62, 1.94, 0);
    roofLeft.rotation.z = 0.56;
    roofLeft.castShadow = true;
    barnGroup.add(roofLeft);

    const roofRight = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.12, 2.24)), darkRoofMat);
    roofRight.position.set(0.62, 1.94, 0);
    roofRight.rotation.z = -0.56;
    roofRight.castShadow = true;
    barnGroup.add(roofRight);

    // Gable front triangle fill
    const gableFill = new THREE.Mesh(track(new THREE.ConeGeometry(1.18, 0.78, 4)), redWoodMat);
    gableFill.position.set(0, 1.98, 0);
    gableFill.scale.set(1.02, 1, 0.85);
    gableFill.rotation.y = Math.PI / 4;
    barnGroup.add(gableFill);

    // Barn Doors with White X-brace
    const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.98, 0.08)), creamTrimMat);
    doorFrame.position.set(0, 0.72, 1.0);
    barnGroup.add(doorFrame);

    const doorInset = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 0.86, 0.1)), redWoodMat);
    doorInset.position.set(0, 0.72, 1.01);
    barnGroup.add(doorInset);

    const braceA = new THREE.Mesh(track(new THREE.BoxGeometry(1.02, 0.08, 0.12)), creamTrimMat);
    braceA.position.set(0, 0.72, 1.02);
    braceA.rotation.z = 0.78;
    barnGroup.add(braceA);

    const braceB = new THREE.Mesh(track(new THREE.BoxGeometry(1.02, 0.08, 0.12)), creamTrimMat);
    braceB.position.set(0, 0.72, 1.02);
    braceB.rotation.z = -0.78;
    barnGroup.add(braceB);

    // Upper loft window
    const loftWin = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.36, 0.08)), creamTrimMat);
    loftWin.position.set(0, 1.48, 1.01);
    barnGroup.add(loftWin);

    // Beige Cylindrical Grain Silo attached on right
    const siloBody = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.48, 0.5, 2.25, 18)),
      track(new THREE.MeshStandardMaterial({ color: '#E7E0D3', roughness: 0.7 }))
    );
    siloBody.position.set(1.62, 1.15, -0.15);
    siloBody.castShadow = true;
    barnGroup.add(siloBody);

    const siloDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.49, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
      track(new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.45, roughness: 0.35 }))
    );
    siloDome.position.set(1.62, 2.25, -0.15);
    barnGroup.add(siloDome);

    scene.add(barnGroup);

    // 3. WATER TANK STAND & DRIP PIPE INTO CROP BEDS
    const tankGroup = new THREE.Group();
    tankGroup.position.set(1.15, 0.12, -2.6);

    const metalStandMat = track(new THREE.MeshStandardMaterial({ color: '#64748B', metalness: 0.5, roughness: 0.4 }));
    for (const [lx, lz] of [
      [-0.36, -0.36],
      [0.36, -0.36],
      [-0.36, 0.36],
      [0.36, 0.36],
    ]) {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8)), metalStandMat);
      leg.position.set(lx, 0.45, lz);
      tankGroup.add(leg);
    }

    const tankShell = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.5, 0.5, 0.95, 20)),
      track(
        new THREE.MeshStandardMaterial({
          color: '#E2E8F0',
          transparent: true,
          opacity: 0.68,
          roughness: 0.25,
          metalness: 0.1,
        })
      )
    );
    tankShell.position.y = 1.32;
    tankShell.castShadow = true;
    tankGroup.add(tankShell);

    const tankWaterMat = track(
      new THREE.MeshStandardMaterial({
        color: '#2563EB',
        roughness: 0.2,
        metalness: 0.15,
      })
    );
    const tankWaterMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.45, 0.45, 0.85, 18)),
      tankWaterMat
    );
    tankWaterMesh.position.y = 1.28;
    tankGroup.add(tankWaterMesh);

    const tankCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 20)), metalStandMat);
    tankCap.position.y = 1.82;
    tankGroup.add(tankCap);

    // Pipe down from tank into foreground crop plot
    const pipeMat = track(new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.5 }));
    const dropPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8)), pipeMat);
    dropPipe.position.set(0, 0.42, 0.42);
    tankGroup.add(dropPipe);

    const feederPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 2.3, 8)), pipeMat);
    feederPipe.rotation.x = Math.PI / 2;
    feederPipe.position.set(0, 0.05, 1.55);
    tankGroup.add(feederPipe);

    scene.add(tankGroup);

    // 4. RAISED SOIL GARDEN PLOTS & GROWING CROPS (Foreground right/center)
    const plotGroup = new THREE.Group();
    plotGroup.position.set(1.55, 0.03, 1.15);

    const soilTex = track(createPastureSoilTexture(soilMoistureAvg));
    const soilMat = track(
      new THREE.MeshStandardMaterial({
        map: soilTex,
        roughness: 0.92,
      })
    );
    const bedBase = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.14, 4.1)), soilMat);
    bedBase.position.y = 0.05;
    bedBase.receiveShadow = true;
    plotGroup.add(bedBase);

    // Timber border frame
    const timberMat = track(new THREE.MeshStandardMaterial({ color: '#85583A', roughness: 0.85 }));
    const borderFront = new THREE.Mesh(track(new THREE.BoxGeometry(6.92, 0.18, 0.1)), timberMat);
    borderFront.position.set(0, 0.08, 2.05);
    plotGroup.add(borderFront);
    const borderLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.18, 4.15)), timberMat);
    borderLeft.position.set(-3.42, 0.08, 0);
    plotGroup.add(borderLeft);

    // Crop plant instances that gently sway in wind
    const swayingPlants: { group: THREE.Group; phase: number }[] = [];
    const foliageMat1 = track(new THREE.MeshStandardMaterial({ color: '#4C9A2A', roughness: 0.68 }));
    const foliageMat2 = track(new THREE.MeshStandardMaterial({ color: '#78C441', roughness: 0.62 }));
    const tomatoRedMat = track(new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.35 }));
    const cornGoldMat = track(new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.5 }));

    // Row 1 (Left of plot): Sweetcorn stalks
    for (let r = 0; r < 3; r++) {
      const stalk = new THREE.Group();
      stalk.position.set(-2.35 + (r % 2) * 0.25, 0.1, -1.05 + r * 1.15);
      const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.07, 1.35, 7)), foliageMat1);
      stem.position.y = 0.67;
      stem.castShadow = true;
      stalk.add(stem);

      for (let l = 0; l < 4; l++) {
        const leaf = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.04, 0.14)), foliageMat2);
        leaf.position.set(l % 2 === 0 ? 0.25 : -0.25, 0.45 + l * 0.22, 0);
        leaf.rotation.z = l % 2 === 0 ? -0.35 : 0.35;
        leaf.rotation.y = l * 0.8;
        stalk.add(leaf);
      }
      const cob = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.06, 0.18, 4, 6)), cornGoldMat);
      cob.position.set(0.11, 0.72, 0.05);
      cob.rotation.z = -0.3;
      stalk.add(cob);

      plotGroup.add(stalk);
      swayingPlants.push({ group: stalk, phase: r * 1.1 });
    }

    // Row 2 & 3: Fruiting Tomato Bushes
    for (let c = 0; c < 2; c++) {
      for (let r = 0; r < 3; r++) {
        const bush = new THREE.Group();
        bush.position.set(-0.7 + c * 1.35, 0.1, -1.1 + r * 1.15);

        const cluster = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.32, 1)), foliageMat1);
        cluster.position.y = 0.3;
        cluster.scale.set(1.1, 0.85, 1.1);
        cluster.castShadow = true;
        bush.add(cluster);

        const topCrown = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.22, 1)), foliageMat2);
        topCrown.position.set(0.05, 0.52, -0.04);
        bush.add(topCrown);

        // Fruiting tomatoes
        for (let t = 0; t < 3; t++) {
          const fruit = new THREE.Mesh(track(new THREE.SphereGeometry(0.075, 8, 8)), tomatoRedMat);
          fruit.position.set(
            Math.cos(t * 2.1) * 0.22,
            0.22 + (t % 2) * 0.14,
            Math.sin(t * 2.1) * 0.22
          );
          bush.add(fruit);
        }

        plotGroup.add(bush);
        swayingPlants.push({ group: bush, phase: (c + r) * 0.9 });
      }
    }

    // Row 4: Leafy Lettuce / Cabbage Rosettes
    for (let r = 0; r < 4; r++) {
      const rosette = new THREE.Group();
      rosette.position.set(2.1, 0.1, -1.35 + r * 0.92);
      const heart = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 10, 8)), foliageMat2);
      heart.position.y = 0.14;
      heart.scale.set(1.25, 0.72, 1.25);
      heart.castShadow = true;
      rosette.add(heart);

      for (let p = 0; p < 5; p++) {
        const ang = (p / 5) * Math.PI * 2;
        const outerLeaf = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 8, 6)), foliageMat1);
        outerLeaf.position.set(Math.cos(ang) * 0.21, 0.09, Math.sin(ang) * 0.21);
        outerLeaf.scale.set(1.2, 0.45, 1.1);
        rosette.add(outerLeaf);
      }

      plotGroup.add(rosette);
      swayingPlants.push({ group: rosette, phase: r * 1.4 });
    }

    // 3 Irrigation Sprinkler Heads + Water Spray Particles
    const sprinklerParticles: SprinklerParticle[] = [];
    const sprayMat = track(
      new THREE.MeshBasicMaterial({
        color: '#E0F7FF',
        transparent: true,
        opacity: 0.85,
      })
    );
    const dropletGeo = track(new THREE.SphereGeometry(0.032, 6, 6));

    const sprinklerXs = [-2.0, -0.05, 1.9];
    for (const sx of sprinklerXs) {
      const riser = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.04, 0.38, 8)), pipeMat);
      riser.position.set(sx, 0.24, -0.05);
      plotGroup.add(riser);

      const nozzle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.04, 0.08, 8)), metalStandMat);
      nozzle.position.set(sx, 0.44, -0.05);
      plotGroup.add(nozzle);

      for (let p = 0; p < 12; p++) {
        const drop = new THREE.Mesh(dropletGeo, sprayMat);
        plotGroup.add(drop);
        sprinklerParticles.push({
          mesh: drop,
          originX: sx,
          originY: 0.48,
          originZ: -0.05,
          angle: (p / 12) * Math.PI * 2,
          phase: (p % 6) / 6,
          speed: 0.9 + (p % 3) * 0.15,
        });
      }
    }

    scene.add(plotGroup);

    // 5. REFLECTIVE FARM POND WITH LILY PADS & CATTAILS (Foreground Left)
    const pondGroup = new THREE.Group();
    pondGroup.position.set(-3.4, 0.04, 1.75);

    const shoreRim = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.52, 1.62, 0.08, 24)),
      track(new THREE.MeshStandardMaterial({ color: '#9CA3AF', roughness: 0.88 }))
    );
    shoreRim.scale.set(1.25, 1, 0.78);
    pondGroup.add(shoreRim);

    const waterDisc = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.4, 1.4, 0.09, 24)),
      track(
        new THREE.MeshStandardMaterial({
          color: '#38BDF8',
          roughness: 0.1,
          metalness: 0.35,
        })
      )
    );
    waterDisc.scale.set(1.24, 1, 0.76);
    waterDisc.position.y = 0.015;
    pondGroup.add(waterDisc);

    const padMat = track(new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.6 }));
    for (const [px, pz, pr] of [
      [-0.45, 0.1, 0.24],
      [0.35, -0.15, 0.19],
    ]) {
      const pad = new THREE.Mesh(track(new THREE.CylinderGeometry(pr, pr, 0.03, 14)), padMat);
      pad.position.set(px, 0.07, pz);
      pondGroup.add(pad);
    }

    // Cattails behind pond
    const reedGroup = new THREE.Group();
    reedGroup.position.set(0.95, 0.05, -0.65);
    const cattailTopMat = track(new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.8 }));
    for (let r = 0; r < 3; r++) {
      const stalk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.02, 0.85, 6)), foliageMat1);
      stalk.position.set((r - 1) * 0.18, 0.42, (r % 2) * 0.1);
      reedGroup.add(stalk);

      const head = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.038, 0.14, 4, 6)), cattailTopMat);
      head.position.set((r - 1) * 0.18, 0.72, (r % 2) * 0.1);
      reedGroup.add(head);
    }
    pondGroup.add(reedGroup);
    scene.add(pondGroup);

    // 6. PASTURE FENCE & GRAZING COWS (Mid-left meadow)
    const pastureGroup = new THREE.Group();
    pastureGroup.position.set(-3.3, 0.05, -1.65);

    const fenceWoodMat = track(new THREE.MeshStandardMaterial({ color: '#B48358', roughness: 0.85 }));
    for (let i = 0; i < 5; i++) {
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.78, 0.11)), fenceWoodMat);
      post.position.set(-2.2 + i * 1.1, 0.39, -0.6);
      post.castShadow = true;
      pastureGroup.add(post);
    }
    for (const ry of [0.28, 0.56]) {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(4.5, 0.08, 0.05)), fenceWoodMat);
      rail.position.set(0, ry, -0.6);
      pastureGroup.add(rail);
    }

    // Two Stylized Grazing Holstein Cows
    const cowTex = track(createHolsteinTexture());
    const cowMat = track(new THREE.MeshStandardMaterial({ map: cowTex, roughness: 0.7 }));
    const snoutMat = track(new THREE.MeshStandardMaterial({ color: '#FBCFE8', roughness: 0.6 }));

    const cowHeads: { group: THREE.Group; phase: number }[] = [];
    const cowConfigs = [
      { x: -1.1, z: 0.25, rotY: 0.35, phase: 0 },
      { x: 0.85, z: 0.1, rotY: -0.5, phase: 2.1 },
    ];
    for (const cfg of cowConfigs) {
      const cow = new THREE.Group();
      cow.position.set(cfg.x, 0, cfg.z);
      cow.rotation.y = cfg.rotY;

      const torso = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.24, 0.42, 6, 10)), cowMat);
      torso.rotation.z = Math.PI / 2;
      torso.position.y = 0.44;
      torso.castShadow = true;
      cow.add(torso);

      for (const [lx, lz] of [
        [-0.22, -0.13],
        [-0.22, 0.13],
        [0.22, -0.13],
        [0.22, 0.13],
      ]) {
        const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.04, 0.34, 6)), creamTrimMat);
        leg.position.set(lx, 0.17, lz);
        cow.add(leg);
      }

      const headPivot = new THREE.Group();
      headPivot.position.set(0.35, 0.48, 0);
      const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.24, 0.24)), cowMat);
      head.position.set(0.12, -0.02, 0);
      headPivot.add(head);

      const snout = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.14, 0.2)), snoutMat);
      snout.position.set(0.26, -0.06, 0);
      headPivot.add(snout);

      cow.add(headPivot);
      cowHeads.push({ group: headPivot, phase: cfg.phase });
      pastureGroup.add(cow);
    }

    scene.add(pastureGroup);

    // 7. ROUND GARDEN TREES, PINES & DISTANT SPINNING WIND TURBINES
    const treeCrowns: { group: THREE.Group; phase: number }[] = [];
    const trunkMat = track(new THREE.MeshStandardMaterial({ color: '#7C4F2C', roughness: 0.9 }));

    const addLeafyTree = (tx: number, ty: number, tz: number, scale = 1) => {
      const tree = new THREE.Group();
      tree.position.set(tx, ty, tz);
      tree.scale.setScalar(scale);

      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.17, 1.1, 8)), trunkMat);
      trunk.position.y = 0.55;
      trunk.castShadow = true;
      tree.add(trunk);

      const crown = new THREE.Group();
      crown.position.y = 1.35;
      const cMain = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.75, 1)), foliageMat1);
      cMain.castShadow = true;
      crown.add(cMain);
      const cSide = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.5, 1)), foliageMat2);
      cSide.position.set(0.45, -0.12, 0.22);
      crown.add(cSide);

      tree.add(crown);
      treeCrowns.push({ group: crown, phase: tx * 0.7 });
      scene.add(tree);
    };

    const addPineTree = (px: number, py: number, pz: number, scale = 1) => {
      const pine = new THREE.Group();
      pine.position.set(px, py, pz);
      pine.scale.setScalar(scale);

      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 0.65, 7)), trunkMat);
      trunk.position.y = 0.32;
      pine.add(trunk);

      const pineMat = track(new THREE.MeshStandardMaterial({ color: '#2F6F42', roughness: 0.85 }));
      const cone1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.55, 0.9, 8)), pineMat);
      cone1.position.y = 0.9;
      pine.add(cone1);
      const cone2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 0.8, 8)), pineMat);
      cone2.position.y = 1.35;
      pine.add(cone2);

      treeCrowns.push({ group: pine, phase: px });
      scene.add(pine);
    };

    addLeafyTree(-5.9, 0.35, -3.5, 1.05);
    addLeafyTree(6.3, 0.4, -3.8, 1.1);
    addPineTree(-1.8, 0.52, -5.8, 1.0);
    addPineTree(-0.9, 0.45, -5.4, 0.78);
    addPineTree(6.8, 0.55, -6.2, 0.9);

    // Distant Wind Turbines
    const turbineRotors: THREE.Group[] = [];
    const turbineMat = track(new THREE.MeshStandardMaterial({ color: '#F1F5F9', roughness: 0.4 }));
    for (const [wx, wy, wz, ws] of [
      [-0.4, 0.75, -8.8, 1.0],
      [2.1, 0.85, -9.6, 0.85],
    ]) {
      const turbine = new THREE.Group();
      turbine.position.set(wx, wy, wz);
      turbine.scale.setScalar(ws);

      const tower = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.09, 2.9, 8)), turbineMat);
      tower.position.y = 1.45;
      turbine.add(tower);

      const hub = new THREE.Group();
      hub.position.set(0, 2.88, 0.08);
      for (let b = 0; b < 3; b++) {
        const bladePivot = new THREE.Group();
        bladePivot.rotation.z = (b * Math.PI * 2) / 3;
        const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.95, 0.02)), turbineMat);
        blade.position.y = 0.48;
        bladePivot.add(blade);
        hub.add(bladePivot);
      }
      turbine.add(hub);
      turbineRotors.push(hub);
      scene.add(turbine);
    }

    // 8. SKY ELEMENTS: SUN, DRIFTING CLOUDS, RAIN STREAKS & RAINBOW ARCH
    const sunGroup = new THREE.Group();
    sunGroup.position.set(2.4, 5.2, -9.5);
    const sunSphere = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.95, 20, 20)),
      track(new THREE.MeshBasicMaterial({ color: '#FACC15' }))
    );
    sunGroup.add(sunSphere);
    const sunHalo = new THREE.Mesh(
      track(new THREE.RingGeometry(1.05, 1.45, 28)),
      track(new THREE.MeshBasicMaterial({ color: '#FEF08A', transparent: true, opacity: 0.42, side: THREE.DoubleSide }))
    );
    sunGroup.add(sunHalo);
    scene.add(sunGroup);

    const cloudMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        roughness: 0.85,
        transparent: true,
        opacity: 0.96,
      })
    );
    const clouds: { group: THREE.Group; baseX: number; speed: number }[] = [];
    const cloudConfigs = [
      { x: -4.2, y: 4.9, z: -8.5, s: 1.0, speed: 0.14 },
      { x: 1.6, y: 4.5, z: -7.5, s: 0.85, speed: 0.18 },
      { x: 4.8, y: 5.3, z: -9.8, s: 1.15, speed: 0.11 },
      { x: -1.5, y: 5.5, z: -10.5, s: 0.95, speed: 0.16 },
    ];
    for (const cc of cloudConfigs) {
      const cGroup = new THREE.Group();
      cGroup.position.set(cc.x, cc.y, cc.z);
      cGroup.scale.setScalar(cc.s);
      for (const [px, py, pr] of [
        [0, 0, 0.55],
        [-0.48, -0.08, 0.42],
        [0.48, -0.1, 0.44],
        [0.18, 0.18, 0.38],
      ]) {
        const puff = new THREE.Mesh(track(new THREE.SphereGeometry(pr, 12, 10)), cloudMat);
        puff.position.set(px, py, 0);
        cGroup.add(puff);
      }
      scene.add(cGroup);
      clouds.push({ group: cGroup, baseX: cc.x, speed: cc.speed });
    }

    // Rain Particle Streaks
    const rainCount = 260;
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 20;
      rainPositions[i * 3 + 1] = Math.random() * 10;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const rainGeo = track(new THREE.BufferGeometry());
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = track(
      new THREE.PointsMaterial({
        color: '#E0F2FE',
        size: 0.11,
        transparent: true,
        opacity: 0.78,
      })
    );
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    rainPoints.visible = false;
    scene.add(rainPoints);

    // Rainbow Arch (6 translucent bands)
    const rainbowGroup = new THREE.Group();
    rainbowGroup.position.set(0.3, 0.3, -9.2);
    const rainbowColors = ['#F87171', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#A78BFA'];
    const rainbowMats: THREE.MeshBasicMaterial[] = [];
    rainbowColors.forEach((col, idx) => {
      const mat = track(
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.62,
          side: THREE.DoubleSide,
        })
      );
      rainbowMats.push(mat);
      const radius = 5.4 - idx * 0.22;
      const arch = new THREE.Mesh(
        track(new THREE.RingGeometry(radius - 0.18, radius, 40, 1, 0, Math.PI)),
        mat
      );
      rainbowGroup.add(arch);
    });
    rainbowGroup.visible = false;
    scene.add(rainbowGroup);

    // Pointer Subtle Parallax
    let targetNdcX = 0;
    let targetNdcY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      targetNdcY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const handlePointerLeave = () => {
      targetNdcX = 0;
      targetNdcY = 0;
    };
    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    // Resize Observer
    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // WebGL Context Loss Guard
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(delayTimer);
    };
    const handleContextRestored = () => {
      if (!disposed) tick(performance.now());
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Animation Loop with Pre-Allocated Helpers & Software WebGL Fence Sync Pacing
    const rawGlCtx = renderer.getContext();
    const gl2Ctx =
      typeof WebGL2RenderingContext !== 'undefined' && rawGlCtx instanceof WebGL2RenderingContext
        ? rawGlCtx
        : null;
    const targetCamPos = new THREE.Vector3();
    const targetSkyColor = new THREE.Color();
    let prevTime = performance.now();
    let simElapsed = 0;

    function afterDraw(cb: (t: number) => void) {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(cb);
        return;
      }
      const sync = gl2Ctx ? gl2Ctx.fenceSync(gl2Ctx.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync && gl2Ctx) {
        gl2Ctx.flush();
        const poll = () => {
          if (disposed) return;
          const status = gl2Ctx.clientWaitSync(sync, 0, 0);
          if (status === gl2Ctx.ALREADY_SIGNALED || status === gl2Ctx.CONDITION_SATISFIED) {
            gl2Ctx.deleteSync(sync);
            delayTimer = window.setTimeout(() => {
              rafId = requestAnimationFrame(cb);
            }, 80);
          } else {
            delayTimer = window.setTimeout(poll, 4);
          }
        };
        poll();
      } else {
        delayTimer = window.setTimeout(() => {
          rafId = requestAnimationFrame(cb);
        }, 80);
      }
    }

    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      simElapsed += dt;

      const {
        weatherMode: mode,
        windSpeedKmh: wind,
        waterTankPct: tankPct,
        irrigateBoost: boost,
      } = livePropsRef.current;

      // 1. Update Sky Palette, Sun, Clouds & Rainfall dynamically by active weatherMode
      if (mode === 'rain') {
        targetSkyColor.set('#94A3B8');
        sunGroup.visible = false;
        cloudMat.color.set('#CBD5E1');
        rainPoints.visible = true;
        rainbowGroup.visible = false;
        sunLight.intensity = 1.05;
      } else if (mode === 'cloudy') {
        targetSkyColor.set('#B4D3E8');
        sunGroup.visible = true;
        sunGroup.position.y = 4.95;
        cloudMat.color.set('#F1F5F9');
        rainPoints.visible = false;
        rainbowGroup.visible = false;
        sunLight.intensity = 1.45;
      } else if (mode === 'rainbow') {
        targetSkyColor.set('#A5DCF7');
        sunGroup.visible = true;
        cloudMat.color.set('#FFFFFF');
        rainPoints.visible = false;
        rainbowGroup.visible = true;
        sunLight.intensity = 1.95;
      } else {
        targetSkyColor.set('#BFE6FA');
        sunGroup.visible = true;
        cloudMat.color.set('#FFFFFF');
        rainPoints.visible = false;
        rainbowGroup.visible = false;
        sunLight.intensity = 2.05;
      }
      skyColor.lerp(targetSkyColor, 0.08);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(skyColor);
      }

      // 2. Water Tank Level Scale
      const tankScale = Math.max(0.12, Math.min(1, tankPct / 100));
      tankWaterMesh.scale.y = tankScale;
      tankWaterMesh.position.y = 0.85 + tankScale * 0.42;

      // 3. Wind Turbine & Botanical Wind Sway
      const effectiveWind = mode === 'windy' ? Math.max(wind, 24) : wind;
      const rotorSpeed = 0.8 + effectiveWind * 0.14;
      for (const rotor of turbineRotors) {
        rotor.rotation.z -= rotorSpeed * dt;
      }

      const swayAmp = 0.025 + Math.min(0.08, effectiveWind * 0.0022);
      for (const p of swayingPlants) {
        p.group.rotation.z = Math.sin(simElapsed * 2.1 + p.phase) * swayAmp;
      }
      for (const t of treeCrowns) {
        t.group.rotation.z = Math.sin(simElapsed * 1.3 + t.phase) * (swayAmp * 0.55);
      }
      reedGroup.rotation.z = Math.sin(simElapsed * 2.4) * swayAmp * 1.4;

      // 4. Grazing Cow Head Motion
      for (const cowHead of cowHeads) {
        cowHead.group.rotation.z = -0.22 + Math.sin(simElapsed * 1.4 + cowHead.phase) * 0.16;
      }

      // 5. Drifting Clouds
      const cloudMultiplier = mode === 'windy' ? 2.1 : 1.0;
      for (const c of clouds) {
        c.group.position.x += c.speed * cloudMultiplier * dt;
        if (c.group.position.x > 10) c.group.position.x = -10;
      }

      // 6. Sun gentle pulse
      if (sunGroup.visible) {
        const s = 1 + Math.sin(simElapsed * 1.5) * 0.04;
        sunHalo.scale.set(s, s, 1);
      }

      // 7. Sprinkler Spray Animation (active unless heavy rain skipping irrigation)
      const sprinklersActive = boost || mode !== 'rain';
      const sprayRadius = boost ? 1.08 : 0.72;
      for (const sp of sprinklerParticles) {
        sp.mesh.visible = sprinklersActive;
        if (!sprinklersActive) continue;
        sp.phase = (sp.phase + dt * sp.speed * (boost ? 1.5 : 1.0)) % 1;
        const t = sp.phase;
        const r = t * sprayRadius;
        const arcY = t * 0.42 - t * t * 0.76;
        sp.mesh.position.set(
          sp.originX + Math.cos(sp.angle + simElapsed * 1.6) * r,
          sp.originY + arcY,
          sp.originZ + Math.sin(sp.angle + simElapsed * 1.6) * r
        );
      }

      // 8. Rainfall Loop
      if (rainPoints.visible) {
        const rAttr = rainGeo.attributes.position as THREE.BufferAttribute;
        const arr = rAttr.array as Float32Array;
        for (let i = 0; i < rainCount; i++) {
          arr[i * 3 + 1] -= 11.5 * dt;
          arr[i * 3] -= 1.2 * dt;
          if (arr[i * 3 + 1] < 0) {
            arr[i * 3 + 1] = 8.5 + Math.random() * 2;
            arr[i * 3] = (Math.random() - 0.5) * 20;
          }
        }
        rAttr.needsUpdate = true;
      }

      // 9. Smooth Pointer Camera Parallax
      targetCamPos.set(
        baseCamPos.x + targetNdcX * 0.45,
        baseCamPos.y - targetNdcY * 0.22,
        baseCamPos.z
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, 4, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, 4, dt);
      camera.lookAt(baseLookAt);

      renderer.render(scene, camera);
      afterDraw(tick);
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(delayTimer);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      container.replaceChildren();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full bg-gradient-to-b from-[#BAE6FD] via-[#D8F3DC] to-[#58A83C] relative overflow-hidden">
        <div className="absolute right-8 top-10 w-16 h-16 rounded-full bg-[#FACC15]/90 shadow-lg" />
        <div className="absolute bottom-8 inset-x-0 h-24 bg-[#4A9338] rounded-t-[60%]" />
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" aria-label="Animated 3D virtual farm and garden" />;
}
