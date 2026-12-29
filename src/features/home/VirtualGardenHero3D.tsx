// Enhanced Realistic Animated Three.js Virtual Farm & Garden Hero Scene
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import type { WeatherSceneMode } from '../../lib/weather';
import {
  createBarnWoodTexture,
  createContactShadowTexture,
  createCornCobTexture,
  createDirtTrackTexture,
  createFogParticleTexture,
  createGoldenWheatTexture,
  createHaySpiralTexture,
  createHolsteinTexture,
  createMeadowGrassTextures,
  createPondWaterTextures,
  createRoofShingleTexture,
  createSiloRibbedTexture,
  createSoilFurrowTextures,
  createSunGlowTexture,
  createWeatheredTimberTexture,
} from './farmTextures';

export interface VirtualGardenHero3DProps {
  weatherMode: WeatherSceneMode;
  windSpeedKmh: number;
  soilMoistureAvg: number;
  waterTankPct: number;
  irrigateBoost?: boolean;
  rainMm?: number;
  uvIndex?: number;
  weatherCode?: number;
  windDirectionDeg?: number;
  isRainbowAfterRain?: boolean;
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

/**
 * Shared terrain elevation function so terrain vertices and every farm prop
 * sit seamlessly flush on the ground without floating or clipping.
 */
function groundHeightAt(x: number, z: number): number {
  let y = 0;

  // Rolling meadow hills rising gently behind the crop beds and dirt lane
  if (z < -3.0) {
    const dBack = Math.abs(z + 3.0);
    const wave = Math.sin(x * 0.24 + 0.5) * 0.42 + Math.cos(x * 0.13 - 0.8) * 0.24;
    y += Math.max(0, wave * Math.min(1, dBack * 0.28)) + Math.min(3.1, dBack * 0.165);
  }

  // Gentle left clover pasture slope (away from foreground pond)
  if (x < -4.8 && z < 1.2) {
    const dLeft = Math.abs(x + 4.8);
    y += Math.min(1.8, dLeft * 0.11) * Math.min(1, Math.max(0.25, (1.4 - z) * 0.35));
  }

  // Sunlit right golden hillside
  if (x > 5.4 && z < 1.6) {
    const dRight = x - 5.4;
    y += Math.min(2.1, dRight * 0.135) * Math.min(1, Math.max(0.3, (1.8 - z) * 0.32));
  }

  return y;
}

export function VirtualGardenHero3D({
  weatherMode,
  windSpeedKmh,
  soilMoistureAvg,
  waterTankPct,
  irrigateBoost = false,
  rainMm = 0,
  uvIndex = 6,
  weatherCode = 0,
  windDirectionDeg = 45,
  isRainbowAfterRain = false,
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
    rainMm,
    uvIndex,
    weatherCode,
    windDirectionDeg,
    isRainbowAfterRain,
  });

  useEffect(() => {
    livePropsRef.current = {
      weatherMode,
      windSpeedKmh,
      soilMoistureAvg,
      waterTankPct,
      irrigateBoost,
      rainMm,
      uvIndex,
      weatherCode,
      windDirectionDeg,
      isRainbowAfterRain,
    };
  }, [
    weatherMode,
    windSpeedKmh,
    soilMoistureAvg,
    waterTankPct,
    irrigateBoost,
    rainMm,
    uvIndex,
    weatherCode,
    windDirectionDeg,
    isRainbowAfterRain,
  ]);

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
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.replaceChildren(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    const scene = new THREE.Scene();
    const fogColor = new THREE.Color('#CBEAF9');
    scene.background = fogColor;
    scene.fog = new THREE.FogExp2(fogColor.getHex(), 0.0175);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 110);
    const baseCamPos = new THREE.Vector3(-0.1, 4.9, 10.75);
    const baseLookAt = new THREE.Vector3(0.28, 0.92, -1.28);
    camera.position.copy(baseCamPos);
    camera.lookAt(baseLookAt);

    // Track disposable resources
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Studio IBL Environment + Warm/Cool Outdoor 3-Point Lighting Rig
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = track(pmrem.fromScene(roomEnv, 0.04));
    roomEnv.dispose();
    pmrem.dispose();
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.55;

    const hemiLight = new THREE.HemisphereLight('#DDF3FF', '#4D7C35', 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFF3D1', 2.35);
    sunLight.position.set(10, 14, 7.5);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 1.5;
      sunLight.shadow.camera.far = 42;
      sunLight.shadow.camera.left = -13;
      sunLight.shadow.camera.right = 13;
      sunLight.shadow.camera.top = 11;
      sunLight.shadow.camera.bottom = -11;
      sunLight.shadow.bias = -0.0004;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#BAE6FD', 0.58);
    rimLight.position.set(-9, 6, -10);
    scene.add(rimLight);

    // Warm golden bounce fill from sunlit wheat hillside (inspired by verdescan22.webp)
    const wheatBounceLight = new THREE.DirectionalLight('#FFDFA9', 0.58);
    wheatBounceLight.position.set(12, 2.5, -5);
    scene.add(wheatBounceLight);

    // -------------------------------------------------------------------------
    // 1. ATMOSPHERIC GRADIENT SKY DOME + DISTANT MOUNTAINS
    // -------------------------------------------------------------------------
    const skyUniforms = {
      uTopColor: { value: new THREE.Color('#4FA8E8') },
      uMidColor: { value: new THREE.Color('#9ED9FA') },
      uHorizonColor: { value: new THREE.Color('#EAF7FF') },
      uSunGlowColor: { value: new THREE.Color('#FEF3C7') },
      uSunDir: { value: new THREE.Vector3(0.32, 0.38, -0.86).normalize() },
      uSunStrength: { value: 0.45 },
    };

    const skyMat = track(
      new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `
          varying vec3 vWorldDir;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldDir = normalize(position);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uMidColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uSunGlowColor;
          uniform vec3 uSunDir;
          uniform float uSunStrength;
          varying vec3 vWorldDir;

          void main() {
            float h = clamp(vWorldDir.y, 0.0, 1.0);
            vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.26, h));
            sky = mix(sky, uTopColor, smoothstep(0.22, 0.72, h));
            float sunDot = max(dot(normalize(vWorldDir), uSunDir), 0.0);
            sky += uSunGlowColor * pow(sunDot, 10.0) * uSunStrength;
            gl_FragColor = vec4(sky, 1.0);
          }
        `,
      })
    );
    const skyDome = new THREE.Mesh(track(new THREE.SphereGeometry(62, 32, 20)), skyMat);
    scene.add(skyDome);

    // Distant Layered Teal-Sage Mountains along far horizon
    const mountainMatBack = track(new THREE.MeshStandardMaterial({ color: '#70A890', roughness: 0.96 }));
    const mountainMatFront = track(new THREE.MeshStandardMaterial({ color: '#5F9E72', roughness: 0.94 }));
    for (const [mx, my, mz, sx, sy, sz, mat] of [
      [-14, 0.3, -21, 9.5, 4.6, 5.5, mountainMatBack],
      [13.5, 0.2, -20.5, 10.2, 4.9, 5.5, mountainMatBack],
      [-7.2, 0.1, -17.5, 7.6, 2.9, 4.2, mountainMatFront],
      [6.8, 0.1, -17.8, 8.2, 3.2, 4.5, mountainMatFront],
    ] as const) {
      const mtn = new THREE.Mesh(
        track(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
        mat
      );
      mtn.position.set(mx, my, mz);
      mtn.scale.set(sx, sy, sz);
      scene.add(mtn);
    }

    // -------------------------------------------------------------------------
    // 2. SCULPTED ROLLING MEADOW TERRAIN, DIRT FARM LANE & GOLDEN WHEAT HILLSIDE
    // -------------------------------------------------------------------------
    const groundGeo = track(new THREE.PlaneGeometry(54, 34, 68, 48));
    groundGeo.rotateX(-Math.PI / 2);
    const gPos = groundGeo.attributes.position;
    for (let i = 0; i < gPos.count; i++) {
      const gx = gPos.getX(i);
      const gz = gPos.getZ(i);
      gPos.setY(i, groundHeightAt(gx, gz));
    }
    groundGeo.computeVertexNormals();

    const meadowTex = createMeadowGrassTextures(maxAniso);
    track(meadowTex.map);
    track(meadowTex.bumpMap);

    const meadowMat = track(
      new THREE.MeshStandardMaterial({
        map: meadowTex.map,
        bumpMap: meadowTex.bumpMap,
        bumpScale: 0.045,
        roughness: 0.88,
        metalness: 0.02,
      })
    );
    const groundMesh = new THREE.Mesh(groundGeo, meadowMat);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Golden Sun-Baked Wheat Hillside (Right-back slope inspired by farm1)
    const wheatTex = track(createGoldenWheatTexture(maxAniso));
    const wheatGeo = track(new THREE.PlaneGeometry(14, 9.5, 24, 18));
    wheatGeo.rotateX(-Math.PI / 2);
    const wPos = wheatGeo.attributes.position;
    const wheatCenterX = 8.4;
    const wheatCenterZ = -4.2;
    for (let i = 0; i < wPos.count; i++) {
      const wx = wPos.getX(i) + wheatCenterX;
      const wz = wPos.getZ(i) + wheatCenterZ;
      wPos.setY(i, groundHeightAt(wx, wz) + 0.035);
    }
    wheatGeo.computeVertexNormals();
    const wheatMat = track(
      new THREE.MeshStandardMaterial({
        map: wheatTex,
        roughness: 0.86,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    const wheatFieldMesh = new THREE.Mesh(wheatGeo, wheatMat);
    wheatFieldMesh.position.set(wheatCenterX, 0, wheatCenterZ);
    wheatFieldMesh.receiveShadow = true;
    scene.add(wheatFieldMesh);

    // Warm Winding Dirt Tractor Track across mid-ground
    const trackTex = track(createDirtTrackTexture(maxAniso));
    const dirtTrackGeo = track(new THREE.PlaneGeometry(24, 1.35, 36, 4));
    dirtTrackGeo.rotateX(-Math.PI / 2);
    const dtPos = dirtTrackGeo.attributes.position;
    const trackZBase = -1.95;
    for (let i = 0; i < dtPos.count; i++) {
      const tx = dtPos.getX(i);
      const tzLocal = dtPos.getZ(i);
      const curveZ = trackZBase + Math.sin(tx * 0.25) * 0.22 + tzLocal;
      dtPos.setZ(i, curveZ - trackZBase);
      dtPos.setY(i, groundHeightAt(tx, curveZ) + 0.025);
    }
    dirtTrackGeo.computeVertexNormals();
    const dirtTrackMesh = new THREE.Mesh(
      dirtTrackGeo,
      track(
        new THREE.MeshStandardMaterial({
          map: trackTex,
          roughness: 0.94,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        })
      )
    );
    dirtTrackMesh.position.set(0, 0, trackZBase);
    dirtTrackMesh.receiveShadow = true;
    scene.add(dirtTrackMesh);

    // Rolled Golden Hay Bales with spiral-textured end caps on wheat hillside
    const hayTexEnd = track(createHaySpiralTexture(maxAniso));
    const hayMatSide = track(new THREE.MeshStandardMaterial({ map: wheatTex, roughness: 0.9 }));
    const hayMatEnd = track(new THREE.MeshStandardMaterial({ map: hayTexEnd, roughness: 0.88 }));
    const hayMaterials = [hayMatSide, hayMatEnd, hayMatEnd];
    const twineMat = track(new THREE.MeshStandardMaterial({ color: '#8C5A2B', roughness: 0.85 }));
    for (const [bx, bz, rotY] of [
      [5.8, -3.5, 0.55],
      [7.1, -4.4, -0.35],
      [6.4, -5.2, 0.8],
    ]) {
      const bale = new THREE.Group();
      const by = groundHeightAt(bx, bz);
      bale.position.set(bx, by, bz);
      bale.rotation.y = rotY;

      const cyl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.34, 0.34, 0.56, 22)), hayMaterials);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.y = 0.34;
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      bale.add(cyl);

      for (const tx of [-0.15, 0.15]) {
        const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.344, 0.012, 6, 22)), twineMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(tx, 0.34, 0);
        bale.add(ring);
      }
      scene.add(bale);
    }

    // Contact shadow helper plane
    const contactShadowTex = track(createContactShadowTexture());
    const contactShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    const addContactShadow = (parent: THREE.Object3D, sx: number, sz: number, yOffset = 0.02) => {
      const shadowPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(sx, sz)), contactShadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = yOffset;
      parent.add(shadowPlane);
    };

    // -------------------------------------------------------------------------
    // 3. COMPOSITE GAMBREL RED BARN, CUPOLA & RIBBED GRAIN SILO (Back-Right)
    // -------------------------------------------------------------------------
    const barnX = 3.85;
    const barnZ = -5.75;
    const barnGroup = new THREE.Group();
    barnGroup.position.set(barnX, groundHeightAt(barnX, barnZ), barnZ);
    barnGroup.rotation.y = -0.24;
    addContactShadow(barnGroup, 4.6, 3.8, 0.03);

    const barnWoodTex = track(createBarnWoodTexture(maxAniso));
    const roofShingleTex = track(createRoofShingleTexture(maxAniso));
    const siloTex = track(createSiloRibbedTexture(maxAniso));

    const redBarnMat = track(
      new THREE.MeshStandardMaterial({
        map: barnWoodTex,
        roughness: 0.72,
        metalness: 0.04,
      })
    );
    const roofSlateMat = track(
      new THREE.MeshStandardMaterial({
        map: roofShingleTex,
        roughness: 0.62,
        metalness: 0.12,
      })
    );
    const creamTrimMat = track(new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.55 }));
    const windowGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: '#1E293B',
        roughness: 0.1,
        metalness: 0.45,
      })
    );
    const stonePlinthMat = track(new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.88 }));

    // Stone foundation
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(2.85, 0.26, 2.45)), stonePlinthMat);
    plinth.position.y = 0.13;
    plinth.receiveShadow = true;
    barnGroup.add(plinth);

    // Extruded authentic Gambrel barn hull
    const barnShape = new THREE.Shape();
    barnShape.moveTo(-1.3, 0);
    barnShape.lineTo(1.3, 0);
    barnShape.lineTo(1.3, 1.32);
    barnShape.lineTo(0.84, 2.08);
    barnShape.lineTo(0, 2.42);
    barnShape.lineTo(-0.84, 2.08);
    barnShape.lineTo(-1.3, 1.32);
    barnShape.closePath();

    const barnHullGeo = track(
      new THREE.ExtrudeGeometry(barnShape, {
        depth: 2.2,
        bevelEnabled: false,
      })
    );
    barnHullGeo.translate(0, 0.24, -1.1);
    const barnHull = new THREE.Mesh(barnHullGeo, redBarnMat);
    barnHull.castShadow = true;
    barnHull.receiveShadow = true;
    barnGroup.add(barnHull);

    // 4-panel Gambrel roof slopes with overhanging eaves
    const lowerSlopeLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.1, 2.48)), roofSlateMat);
    lowerSlopeLeft.position.set(-1.11, 1.93, 0);
    lowerSlopeLeft.rotation.z = 1.02;
    lowerSlopeLeft.castShadow = true;
    barnGroup.add(lowerSlopeLeft);

    const lowerSlopeRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.1, 2.48)), roofSlateMat);
    lowerSlopeRight.position.set(1.11, 1.93, 0);
    lowerSlopeRight.rotation.z = -1.02;
    lowerSlopeRight.castShadow = true;
    barnGroup.add(lowerSlopeRight);

    const upperSlopeLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.1, 2.48)), roofSlateMat);
    upperSlopeLeft.position.set(-0.44, 2.5, 0);
    upperSlopeLeft.rotation.z = 0.39;
    upperSlopeLeft.castShadow = true;
    barnGroup.add(upperSlopeLeft);

    const upperSlopeRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.1, 2.48)), roofSlateMat);
    upperSlopeRight.position.set(0.44, 2.5, 0);
    upperSlopeRight.rotation.z = -0.39;
    upperSlopeRight.castShadow = true;
    barnGroup.add(upperSlopeRight);

    // Ridge Ventilator Cupola
    const cupolaBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.32, 0.36)), creamTrimMat);
    cupolaBase.position.set(0, 2.75, 0);
    barnGroup.add(cupolaBase);
    const cupolaCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.3, 0.24, 4)), roofSlateMat);
    cupolaCap.rotation.y = Math.PI / 4;
    cupolaCap.position.set(0, 3.01, 0);
    barnGroup.add(cupolaCap);

    // Cupola Weathervane (matches verdescan22.webp!)
    const vaneMat = track(new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.72, roughness: 0.35 }));
    const vaneMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 6)), vaneMat);
    vaneMast.position.set(0, 3.24, 0);
    barnGroup.add(vaneMast);
    const vaneArrow = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.032, 0.024)), vaneMat);
    vaneArrow.position.set(0, 3.36, 0);
    barnGroup.add(vaneArrow);
    const vaneFin = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.1, 4)), vaneMat);
    vaneFin.position.set(0.04, 3.41, 0);
    barnGroup.add(vaneFin);

    // Barn Double Sliding Doors with crisp White X-bracing
    const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 1.08, 0.08)), creamTrimMat);
    doorFrame.position.set(0, 0.78, 1.11);
    barnGroup.add(doorFrame);
    const doorPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.94, 0.1)), redBarnMat);
    doorPanel.position.set(0, 0.78, 1.12);
    barnGroup.add(doorPanel);
    const doorCenterDivider = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.96, 0.12)), creamTrimMat);
    doorCenterDivider.position.set(0, 0.78, 1.13);
    barnGroup.add(doorCenterDivider);

    for (const dx of [-0.24, 0.24]) {
      const brace1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.055, 0.12)), creamTrimMat);
      brace1.position.set(dx, 0.78, 1.13);
      brace1.rotation.z = 1.05;
      barnGroup.add(brace1);

      const brace2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.055, 0.12)), creamTrimMat);
      brace2.position.set(dx, 0.78, 1.13);
      brace2.rotation.z = -1.05;
      barnGroup.add(brace2);
    }

    // Tall Multi-Pane Hayloft Window + Twin Side Windows
    const loftFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.62, 0.07)), creamTrimMat);
    loftFrame.position.set(0, 1.82, 1.11);
    barnGroup.add(loftFrame);
    const loftPane = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 0.5, 0.09)), windowGlassMat);
    loftPane.position.set(0, 1.82, 1.12);
    barnGroup.add(loftPane);
    const loftMullionV = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.5, 0.1)), creamTrimMat);
    loftMullionV.position.set(0, 1.82, 1.125);
    barnGroup.add(loftMullionV);
    const loftMullionH = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 0.035, 0.1)), creamTrimMat);
    loftMullionH.position.set(0, 1.82, 1.125);
    barnGroup.add(loftMullionH);

    for (const wx of [-0.9, 0.9]) {
      const winF = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.32, 0.07)), creamTrimMat);
      winF.position.set(wx, 0.85, 1.11);
      barnGroup.add(winF);
      const winG = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.22, 0.09)), windowGlassMat);
      winG.position.set(wx, 0.85, 1.12);
      barnGroup.add(winG);
    }

    // Attached Concrete-Stave Cylindrical Silo with Chute & Galvanized Dome
    const siloGroup = new THREE.Group();
    siloGroup.position.set(1.88, 0, -0.2);

    const siloBody = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.52, 0.54, 2.55, 22)),
      track(new THREE.MeshStandardMaterial({ map: siloTex, roughness: 0.68 }))
    );
    siloBody.position.y = 1.28;
    siloBody.castShadow = true;
    siloBody.receiveShadow = true;
    siloGroup.add(siloBody);

    const siloDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.53, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)),
      track(new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.58, roughness: 0.28 }))
    );
    siloDome.position.y = 2.54;
    siloDome.castShadow = true;
    siloGroup.add(siloDome);

    const siloChute = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.2, 2.25, 0.18)),
      track(new THREE.MeshStandardMaterial({ color: '#94A3B8', metalness: 0.4, roughness: 0.45 }))
    );
    siloChute.position.set(0, 1.2, 0.54);
    siloGroup.add(siloChute);

    // Steel side ladder rails & rungs on grain silo
    const ladderRailGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 2.2, 6));
    const ladderMat = track(new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.6, roughness: 0.38 }));
    for (const rx of [-0.07, 0.07]) {
      const rail = new THREE.Mesh(ladderRailGeo, ladderMat);
      rail.position.set(rx, 1.2, 0.64);
      siloGroup.add(rail);
    }
    const rungGeo = track(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 5));
    rungGeo.rotateZ(Math.PI / 2);
    for (let r = 0; r < 10; r++) {
      const rung = new THREE.Mesh(rungGeo, ladderMat);
      rung.position.set(0, 0.28 + r * 0.2, 0.64);
      siloGroup.add(rung);
    }

    barnGroup.add(siloGroup);
    scene.add(barnGroup);

    // -------------------------------------------------------------------------
    // 4. ANIMATED COMPOSITE RED FARM TRACTOR ON DIRT LANE (Inspired by farm1)
    // -------------------------------------------------------------------------
    const tractorGroup = new THREE.Group();
    const tractorRedMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#DC2626',
        roughness: 0.28,
        metalness: 0.2,
        clearcoat: 0.7,
        clearcoatRoughness: 0.18,
      })
    );
    const tireRubberMat = track(new THREE.MeshStandardMaterial({ color: '#1F2937', roughness: 0.88 }));
    const rimMat = track(new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.5, roughness: 0.32 }));
    const chassisMetalMat = track(new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.55, roughness: 0.45 }));
    const headlightGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FEF08A',
        emissive: '#FACC15',
        emissiveIntensity: 0.7,
        roughness: 0.2,
      })
    );

    addContactShadow(tractorGroup, 1.85, 1.15, 0.025);

    // Lower steel chassis
    const tChassis = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.16, 0.44)), chassisMetalMat);
    tChassis.position.set(0, 0.34, 0);
    tractorGroup.add(tChassis);

    // Curved / beveled Engine Hood
    const tHood = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.36, 0.42)), tractorRedMat);
    tHood.position.set(0.28, 0.54, 0);
    tHood.castShadow = true;
    tractorGroup.add(tHood);

    // Front Radiator Grille & Headlights
    const tGrille = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.3, 0.36)), chassisMetalMat);
    tGrille.position.set(0.61, 0.52, 0);
    tractorGroup.add(tGrille);
    for (const hz of [-0.14, 0.14]) {
      const lamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 8, 8)), headlightGlowMat);
      lamp.position.set(0.63, 0.54, hz);
      tractorGroup.add(lamp);
    }

    // Tractor Glass Cab + Red Roof
    const tCabGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.46, 0.46)), windowGlassMat);
    tCabGlass.position.set(-0.24, 0.72, 0);
    tractorGroup.add(tCabGlass);

    const tCabRoof = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.07, 0.52)), tractorRedMat);
    tCabRoof.position.set(-0.25, 0.97, 0);
    tCabRoof.castShadow = true;
    tractorGroup.add(tCabRoof);

    // Vertical Exhaust Stack
    const tExhaust = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.032, 0.42, 8)), chassisMetalMat);
    tExhaust.position.set(0.32, 0.88, 0.16);
    tractorGroup.add(tExhaust);

    // Rotating Rear & Front Wheels
    const tractorWheels: { mesh: THREE.Group; radius: number }[] = [];
    const buildTractorWheel = (wx: number, wy: number, wz: number, radius: number, widthW: number) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, wy, wz);

      const tire = new THREE.Mesh(
        track(new THREE.CylinderGeometry(radius, radius, widthW, 18)),
        tireRubberMat
      );
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      wGroup.add(tire);

      const rim = new THREE.Mesh(
        track(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, widthW + 0.02, 12)),
        rimMat
      );
      rim.rotation.x = Math.PI / 2;
      wGroup.add(rim);

      const lugAccent = new THREE.Mesh(
        track(new THREE.BoxGeometry(radius * 0.88, 0.04, widthW + 0.03)),
        chassisMetalMat
      );
      wGroup.add(lugAccent);

      tractorGroup.add(wGroup);
      tractorWheels.push({ mesh: wGroup, radius });
    };

    buildTractorWheel(-0.34, 0.34, 0.29, 0.34, 0.15);
    buildTractorWheel(-0.34, 0.34, -0.29, 0.34, 0.15);
    buildTractorWheel(0.42, 0.21, 0.24, 0.21, 0.11);
    buildTractorWheel(0.42, 0.21, -0.24, 0.21, 0.11);

    let tractorX = -3.4;
    tractorGroup.position.set(tractorX, groundHeightAt(tractorX, trackZBase), trackZBase);
    scene.add(tractorGroup);

    // -------------------------------------------------------------------------
    // 5. WATER TANK STAND & DRIP PIPES INTO RAISED CROP BEDS
    // -------------------------------------------------------------------------
    const tankX = 1.25;
    const tankZ = -2.65;
    const tankGroup = new THREE.Group();
    tankGroup.position.set(tankX, groundHeightAt(tankX, tankZ), tankZ);
    addContactShadow(tankGroup, 1.3, 1.3, 0.02);

    const metalStandMat = track(new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.65, roughness: 0.35 }));
    for (const [lx, lz] of [
      [-0.36, -0.36],
      [0.36, -0.36],
      [-0.36, 0.36],
      [0.36, 0.36],
    ]) {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.042, 0.92, 8)), metalStandMat);
      leg.position.set(lx, 0.46, lz);
      leg.castShadow = true;
      tankGroup.add(leg);
    }

    // Cross-braces on steel water tower legs (verdescan22.webp)
    const braceMat = track(new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.38 }));
    const braceGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 0.96, 6));
    for (const [bx, bz, rotY, rotZ] of [
      [0, 0.36, 0, 0.72],
      [0, 0.36, 0, -0.72],
      [-0.36, 0, Math.PI / 2, 0.72],
      [0.36, 0, Math.PI / 2, -0.72],
    ]) {
      const brace = new THREE.Mesh(braceGeo, braceMat);
      brace.position.set(bx, 0.46, bz);
      brace.rotation.set(0, rotY, rotZ);
      tankGroup.add(brace);
    }

    // Iconic sky-blue reservoir tank (matches verdescan22.webp!) with front water sight-glass
    const tankShell = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.5, 0.48, 0.96, 24)),
      track(
        new THREE.MeshStandardMaterial({
          color: '#4AA4DB',
          roughness: 0.38,
          metalness: 0.18,
        })
      )
    );
    tankShell.position.y = 1.35;
    tankShell.castShadow = true;
    tankGroup.add(tankShell);

    const sightGlassBacking = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.14, 0.86, 0.04)),
      track(new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.25 }))
    );
    sightGlassBacking.position.set(0, 1.32, 0.48);
    tankGroup.add(sightGlassBacking);

    const tankWaterMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, 0.82, 0.05)),
      track(new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: '#0284C7', emissiveIntensity: 0.28, roughness: 0.15 }))
    );
    tankWaterMesh.position.set(0, 1.31, 0.49);
    tankGroup.add(tankWaterMesh);

    const tankCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.53, 0.53, 0.1, 24)), metalStandMat);
    tankCap.position.y = 1.86;
    tankGroup.add(tankCap);

    const pipeMat = track(new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.45, metalness: 0.3 }));
    const dropPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.048, 0.96, 8)), pipeMat);
    dropPipe.position.set(0, 0.45, 0.42);
    tankGroup.add(dropPipe);

    const feederPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 2.35, 8)), pipeMat);
    feederPipe.rotation.x = Math.PI / 2;
    feederPipe.position.set(0, 0.05, 1.55);
    tankGroup.add(feederPipe);

    scene.add(tankGroup);

    // -------------------------------------------------------------------------
    // 6. PERSPECTIVE TILLED GARDEN PLOT WITH SCULPTED SOIL FURROWS & CROPS
    // -------------------------------------------------------------------------
    const plotX = 1.65;
    const plotZ = 1.15;
    const plotGroup = new THREE.Group();
    plotGroup.position.set(plotX, groundHeightAt(plotX, plotZ) + 0.02, plotZ);

    const soilTex = createSoilFurrowTextures(soilMoistureAvg, maxAniso);
    track(soilTex.map);
    track(soilTex.bumpMap);

    const soilMat = track(
      new THREE.MeshStandardMaterial({
        map: soilTex.map,
        bumpMap: soilTex.bumpMap,
        bumpScale: 0.08,
        roughness: 0.92,
      })
    );
    const bedBase = new THREE.Mesh(track(new THREE.BoxGeometry(6.9, 0.16, 4.15)), soilMat);
    bedBase.position.y = 0.07;
    bedBase.receiveShadow = true;
    plotGroup.add(bedBase);

    // Sculpted 3D furrow ridges for genuine depth (inspired by farm3)
    const ridgeGeo = track(new THREE.CylinderGeometry(0.18, 0.34, 3.85, 8));
    ridgeGeo.rotateX(Math.PI / 2);
    for (let f = -2.35; f <= 2.4; f += 1.2) {
      const mound = new THREE.Mesh(ridgeGeo, soilMat);
      mound.scale.set(1.2, 0.35, 1);
      mound.position.set(f, 0.14, 0);
      mound.receiveShadow = true;
      plotGroup.add(mound);
    }

    const timberTex = track(createWeatheredTimberTexture(maxAniso));
    const timberMat = track(new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.85 }));
    const borderFront = new THREE.Mesh(track(new THREE.BoxGeometry(7.04, 0.22, 0.12)), timberMat);
    borderFront.position.set(0, 0.1, 2.08);
    borderFront.castShadow = true;
    plotGroup.add(borderFront);
    const borderLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.22, 4.2)), timberMat);
    borderLeft.position.set(-3.46, 0.1, 0);
    borderLeft.castShadow = true;
    plotGroup.add(borderLeft);
    const borderRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.22, 4.2)), timberMat);
    borderRight.position.set(3.46, 0.1, 0);
    borderRight.castShadow = true;
    plotGroup.add(borderRight);

    const swayingPlants: { group: THREE.Group; phase: number }[] = [];
    const foliageMat1 = track(new THREE.MeshStandardMaterial({ color: '#4B9D30', roughness: 0.64 }));
    const foliageMat2 = track(new THREE.MeshStandardMaterial({ color: '#76CA43', roughness: 0.56 }));
    const foliageMat3 = track(new THREE.MeshStandardMaterial({ color: '#2F7A26', roughness: 0.72 }));
    const foliageDoubleMat1 = track(new THREE.MeshStandardMaterial({ color: '#4B9D30', roughness: 0.62, side: THREE.DoubleSide }));
    const foliageDoubleMat2 = track(new THREE.MeshStandardMaterial({ color: '#76CA43', roughness: 0.54, side: THREE.DoubleSide }));
    const cabbageOuterMat = track(new THREE.MeshStandardMaterial({ color: '#61B63E', roughness: 0.58, side: THREE.DoubleSide }));
    const cabbageHeartMat = track(new THREE.MeshStandardMaterial({ color: '#9BE164', roughness: 0.52 }));
    const tomatoRedMat = track(
      new THREE.MeshPhysicalMaterial({ color: '#E02424', roughness: 0.2, clearcoat: 0.72, clearcoatRoughness: 0.16 })
    );
    const cornCobTex = track(createCornCobTexture(maxAniso));
    const cornCobMat = track(new THREE.MeshStandardMaterial({ map: cornCobTex, roughness: 0.5 }));
    const cornTasselMat = track(new THREE.MeshStandardMaterial({ color: '#EAB308', roughness: 0.75 }));
    const huskMat = track(new THREE.MeshStandardMaterial({ color: '#5DA638', roughness: 0.66, side: THREE.DoubleSide }));

    // Shared smooth arching corn blade geometry (zero flat boxes!)
    const cornBladeGeo = track(new THREE.PlaneGeometry(0.72, 0.135, 8, 2));
    {
      const posAttr = cornBladeGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const u = (x + 0.36) / 0.72; // 0 at stem, 1 at tip
        const taper = Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5) * (1 - u * 0.85);
        const archY = Math.sin(u * Math.PI * 0.78) * 0.14 - u * u * 0.22;
        const cupZ = Math.abs(y / 0.0675) * 0.02;
        posAttr.setXYZ(i, x + 0.36, archY, y * Math.max(0.2, taper + 0.18) + cupZ);
      }
      cornBladeGeo.computeVertexNormals();
    }

    // Shared cupped curved cabbage leaf geometry
    const cabbageLeafGeo = track(new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 1.15, 0.22, 1.32));
    cabbageLeafGeo.scale(1.18, 0.9, 0.7);

    // Shared overlapping broad tomato leaf card geometry (for lush bushy canopy!)
    const tomatoLeafCardGeo = track(new THREE.PlaneGeometry(0.2, 0.14, 3, 2));
    {
      const pAttr = tomatoLeafCardGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pAttr.count; i++) {
        const x = pAttr.getX(i);
        const y = pAttr.getY(i);
        const u = (x + 0.1) / 0.2;
        const taper = Math.sin(u * Math.PI);
        pAttr.setXYZ(i, x + 0.1, -u * u * 0.045, y * Math.max(0.28, taper));
      }
      tomatoLeafCardGeo.computeVertexNormals();
    }

    // Row 1: Lush Sweetcorn Stalks with curved arching blades & kernel-textured cobs in husks
    for (let r = 0; r < 3; r++) {
      const stalk = new THREE.Group();
      stalk.position.set(-2.35 + (r % 2) * 0.18, 0.15, -1.12 + r * 1.12);

      const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.072, 1.52, 10)), foliageMat1);
      stem.position.y = 0.76;
      stem.castShadow = true;
      stalk.add(stem);

      for (let l = 0; l < 7; l++) {
        const leaf = new THREE.Mesh(cornBladeGeo, l % 2 === 0 ? foliageDoubleMat2 : foliageDoubleMat1);
        leaf.position.set(0, 0.34 + l * 0.17, 0);
        leaf.rotation.y = l * 1.95 + r * 0.4;
        leaf.rotation.z = -0.14;
        leaf.castShadow = true;
        stalk.add(leaf);
      }

      // Pair of kernel-textured sweetcorn cobs wrapped in open green husks
      const cobAngles = [0.4, -2.1];
      cobAngles.forEach((ang, ci) => {
        const cobPivot = new THREE.Group();
        cobPivot.position.set(Math.cos(ang) * 0.09, 0.72 + ci * 0.28, Math.sin(ang) * 0.09);
        cobPivot.rotation.set(0.22, ang, -0.34);

        const cob = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.062, 0.21, 6, 12)), cornCobMat);
        cob.castShadow = true;
        cobPivot.add(cob);

        for (let h = 0; h < 2; h++) {
          const husk = new THREE.Mesh(track(new THREE.ConeGeometry(0.072, 0.22, 6, 1, true, h * Math.PI, Math.PI * 0.75)), huskMat);
          husk.position.y = -0.04;
          husk.rotation.z = h === 0 ? 0.22 : -0.22;
          cobPivot.add(husk);
        }
        stalk.add(cobPivot);
      });

      const tassel = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.26, 7)), cornTasselMat);
      tassel.position.y = 1.56;
      stalk.add(tassel);

      plotGroup.add(stalk);
      swayingPlants.push({ group: stalk, phase: r * 1.1 });
    }

    // Row 2 & 3: Staked Tomato Bushes with dense sculpted overlapping leaf rosettes & glossy red fruit
    for (let c = 0; c < 2; c++) {
      for (let r = 0; r < 3; r++) {
        const bush = new THREE.Group();
        bush.position.set(-1.12 + c * 1.2, 0.15, -1.2 + r * 1.18);

        const stake = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.03, 0.96, 7)), timberMat);
        stake.position.set(-0.06, 0.48, -0.04);
        bush.add(stake);

        // Soft shaded inner core spheres so there are zero see-through gaps
        for (const [cx, cy, cz, cr, mat] of [
          [0, 0.34, 0, 0.26, foliageMat3],
          [0.08, 0.44, 0.06, 0.2, foliageMat1],
          [-0.08, 0.38, -0.06, 0.19, foliageMat3],
        ] as const) {
          const core = new THREE.Mesh(track(new THREE.SphereGeometry(cr, 12, 10)), mat);
          core.position.set(cx, cy, cz);
          core.castShadow = true;
          bush.add(core);
        }

        // Dense crown of outward-fanning curved tomato leaf cards (replaces raw icosahedrons!)
        for (let lf = 0; lf < 22; lf++) {
          const phi = Math.acos(1 - (2 * (lf + 0.5)) / 22);
          const theta = Math.PI * (1 + Math.sqrt(5)) * lf;
          const radius = 0.24 + (lf % 3) * 0.028;
          const lx = Math.sin(phi) * Math.cos(theta) * radius;
          const ly = 0.37 + Math.cos(phi) * radius * 1.05;
          const lz = Math.sin(phi) * Math.sin(theta) * radius;
          const card = new THREE.Mesh(tomatoLeafCardGeo, lf % 2 === 0 ? foliageDoubleMat2 : foliageDoubleMat1);
          card.position.set(lx, ly, lz);
          card.rotation.set(0.35 + (lf % 3) * 0.22, -theta, -0.35 + Math.cos(phi) * 0.6);
          bush.add(card);
        }

        // Glossy ripe red tomatoes with tiny green calyx caps
        for (let t = 0; t < 4; t++) {
          const ang = t * 1.58 + (c + r) * 0.55;
          const fy = 0.26 + (t % 2) * 0.18;
          const fz = Math.sin(ang) * 0.27;
          const fx = Math.cos(ang) * 0.27;
          const fruit = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 12, 10)), tomatoRedMat);
          fruit.position.set(fx, fy, fz);
          bush.add(fruit);
          const calyx = new THREE.Mesh(track(new THREE.ConeGeometry(0.032, 0.028, 5)), foliageMat3);
          calyx.position.set(fx, fy + 0.062, fz);
          bush.add(calyx);
        }

        plotGroup.add(bush);
        swayingPlants.push({ group: bush, phase: (c + r) * 0.9 });
      }
    }

    // Row 4 & 5: Cupped Layered Cabbage Rosettes (faithful to verdescan22.webp!)
    for (let col = 0; col < 2; col++) {
      for (let r = 0; r < 4; r++) {
        const rosette = new THREE.Group();
        rosette.position.set(1.3 + col * 1.15, 0.15, -1.35 + r * 0.92);

        const heart = new THREE.Mesh(track(new THREE.SphereGeometry(0.155, 14, 12)), cabbageHeartMat);
        heart.position.y = 0.135;
        heart.scale.set(1.12, 0.78, 1.12);
        heart.castShadow = true;
        rosette.add(heart);

        // Inner upright cupped leaves hugging the heart
        for (let p = 0; p < 5; p++) {
          const ang = (p / 5) * Math.PI * 2 + col * 0.4 + r * 0.2;
          const innerLeaf = new THREE.Mesh(cabbageLeafGeo, foliageDoubleMat2);
          innerLeaf.position.set(Math.cos(ang) * 0.09, 0.11, Math.sin(ang) * 0.09);
          innerLeaf.rotation.set(0.32, -ang + Math.PI * 0.5, 0);
          innerLeaf.scale.setScalar(0.84);
          rosette.add(innerLeaf);
        }

        // Broad scalloped outer rosette leaves splayed slightly outward
        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2 + r * 0.35;
          const outerLeaf = new THREE.Mesh(cabbageLeafGeo, cabbageOuterMat);
          outerLeaf.position.set(Math.cos(ang) * 0.16, 0.08, Math.sin(ang) * 0.16);
          outerLeaf.rotation.set(0.82, -ang + Math.PI * 0.5, 0);
          outerLeaf.scale.setScalar(1.06);
          outerLeaf.castShadow = true;
          rosette.add(outerLeaf);
        }

        plotGroup.add(rosette);
        swayingPlants.push({ group: rosette, phase: r * 1.3 + col });
      }
    }

    // 3 Brass/Steel Sprinkler Heads + Glistening Spray Particles
    const sprinklerParticles: SprinklerParticle[] = [];
    const sprayMat = track(
      new THREE.MeshBasicMaterial({
        color: '#E0F7FF',
        transparent: true,
        opacity: 0.85,
      })
    );
    const dropletGeo = track(new THREE.SphereGeometry(0.032, 6, 6));
    const brassMat = track(new THREE.MeshStandardMaterial({ color: '#D97706', metalness: 0.72, roughness: 0.25 }));

    for (const sx of [-1.8, 0.0, 1.85]) {
      const riser = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.04, 0.42, 8)), pipeMat);
      riser.position.set(sx, 0.27, -0.05);
      plotGroup.add(riser);

      const nozzle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.04, 0.08, 8)), brassMat);
      nozzle.position.set(sx, 0.49, -0.05);
      plotGroup.add(nozzle);

      for (let p = 0; p < 12; p++) {
        const drop = new THREE.Mesh(dropletGeo, sprayMat);
        plotGroup.add(drop);
        sprinklerParticles.push({
          mesh: drop,
          originX: sx,
          originY: 0.53,
          originZ: -0.05,
          angle: (p / 12) * Math.PI * 2,
          phase: (p % 6) / 6,
          speed: 0.9 + (p % 3) * 0.15,
        });
      }
    }

    // Physics-driven additive sparkling sprinkler mist particles (inspired by user's Three.js code & verdescan22.webp)
    const mistCount = isSoftwareGl ? 72 : 180;
    const mistOriginsX = new Float32Array(mistCount);
    const mistOriginsZ = new Float32Array(mistCount);
    const mistPos = new Float32Array(mistCount * 3);
    const mistVelX = new Float32Array(mistCount);
    const mistVelY = new Float32Array(mistCount);
    const mistVelZ = new Float32Array(mistCount);
    const nozzleXs = [-1.8, 0.0, 1.85];
    for (let i = 0; i < mistCount; i++) {
      const ox = nozzleXs[i % 3];
      const oz = -0.05;
      mistOriginsX[i] = ox;
      mistOriginsZ[i] = oz;
      mistPos[i * 3] = ox;
      mistPos[i * 3 + 1] = 0.54 + Math.random() * 0.45;
      mistPos[i * 3 + 2] = oz;
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.5 + Math.random() * 0.95;
      mistVelX[i] = Math.cos(ang) * spd;
      mistVelY[i] = 1.15 + Math.random() * 1.15;
      mistVelZ[i] = Math.sin(ang) * spd;
    }
    const mistGeo = track(new THREE.BufferGeometry());
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistMat = track(
      new THREE.PointsMaterial({
        color: '#E8F9FF',
        size: 0.075,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const sprinklerMistPoints = new THREE.Points(mistGeo, mistMat);
    plotGroup.add(sprinklerMistPoints);
    scene.add(plotGroup);

    // -------------------------------------------------------------------------
    // 7. NATURAL ORGANIC FARM POND WITH RIPPLING WATER, LILY PADS & REEDS
    // -------------------------------------------------------------------------
    const pondX = -3.45;
    const pondZ = 1.72;
    const pondGroup = new THREE.Group();
    pondGroup.position.set(pondX, groundHeightAt(pondX, pondZ) + 0.02, pondZ);

    const pondShape = new THREE.Shape();
    pondShape.moveTo(-1.6, 0.15);
    pondShape.bezierCurveTo(-1.75, 0.88, -0.6, 1.15, 0.35, 0.92);
    pondShape.bezierCurveTo(1.38, 0.72, 1.78, 0.2, 1.45, -0.55);
    pondShape.bezierCurveTo(1.12, -1.08, -0.35, -1.12, -1.18, -0.78);
    pondShape.bezierCurveTo(-1.75, -0.52, -1.5, -0.15, -1.6, 0.15);

    const pondRimGeo = track(
      new THREE.ExtrudeGeometry(pondShape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.12 })
    );
    pondRimGeo.rotateX(Math.PI / 2);
    const shoreRim = new THREE.Mesh(
      pondRimGeo,
      track(new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.9 }))
    );
    shoreRim.position.y = 0.06;
    pondGroup.add(shoreRim);

    const waterTex = createPondWaterTextures(maxAniso);
    track(waterTex.map);
    track(waterTex.bumpMap);

    const pondWaterGeo = track(new THREE.ShapeGeometry(pondShape, 24));
    pondWaterGeo.rotateX(-Math.PI / 2);
    const pondWaterMat = track(
      new THREE.MeshPhysicalMaterial({
        map: waterTex.map,
        bumpMap: waterTex.bumpMap,
        bumpScale: 0.04,
        color: '#38BDF8',
        roughness: 0.08,
        metalness: 0.28,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      })
    );
    const pondWaterMesh = new THREE.Mesh(pondWaterGeo, pondWaterMat);
    pondWaterMesh.position.y = 0.085;
    pondGroup.add(pondWaterMesh);

    // Smooth rounded river pebbles around pond edge
    const rockMat = track(new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.85 }));
    for (const [rx, rz, rs] of [
      [-1.55, 0.35, 0.18],
      [-1.4, 0.62, 0.13],
      [1.35, -0.5, 0.2],
      [1.55, -0.25, 0.14],
      [0.2, 0.92, 0.16],
      [-0.55, 0.62, 0.15],
    ]) {
      const stone = new THREE.Mesh(track(new THREE.SphereGeometry(rs, 12, 9)), rockMat);
      stone.scale.set(1.25, 0.56, 0.98);
      stone.position.set(rx, 0.08, rz);
      stone.rotation.y = rx * 1.3;
      pondGroup.add(stone);
    }

    // Notched lily pads & multi-petal pink lotus blossom
    const padMat = track(new THREE.MeshStandardMaterial({ color: '#45A93E', roughness: 0.52 }));
    const lotusMat = track(new THREE.MeshStandardMaterial({ color: '#F472B6', roughness: 0.36, side: THREE.DoubleSide }));
    const lotusCenterMat = track(new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.5 }));
    for (const [px, pz, pr, hasFlower, rotY] of [
      [-0.48, 0.12, 0.24, true, 0.4],
      [0.36, -0.18, 0.19, false, 1.9],
      [-0.12, -0.34, 0.16, false, -0.8],
    ] as const) {
      const padGeo = track(new THREE.CylinderGeometry(pr, pr, 0.025, 20, 1, false, 0.35, Math.PI * 2 - 0.52));
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(px, 0.095, pz);
      pad.rotation.y = rotY;
      pondGroup.add(pad);
      if (hasFlower) {
        const flower = new THREE.Group();
        flower.position.set(px + 0.02, 0.12, pz);
        for (let pt = 0; pt < 7; pt++) {
          const ang = (pt / 7) * Math.PI * 2;
          const petal = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 6)), lotusMat);
          petal.scale.set(0.75, 0.42, 1.55);
          petal.position.set(Math.sin(ang) * 0.055, 0.02, Math.cos(ang) * 0.055);
          petal.rotation.set(-0.45, ang, 0);
          flower.add(petal);
        }
        const stamen = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 8, 8)), lotusCenterMat);
        stamen.position.y = 0.032;
        flower.add(stamen);
        pondGroup.add(flower);
      }
    }

    // Cattails & Grass Tuft Clumps around pond edge (farm_91170b8d.webp)
    const reedGroup = new THREE.Group();
    reedGroup.position.set(1.08, 0.05, -0.68);
    const cattailTopMat = track(new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.85 }));
    for (let r = 0; r < 5; r++) {
      const blade = new THREE.Mesh(track(new THREE.ConeGeometry(0.035, 0.72, 5)), foliageMat1);
      blade.position.set((r - 2) * 0.12, 0.36, (r % 2) * 0.08);
      blade.rotation.z = (r - 2) * 0.1;
      reedGroup.add(blade);
    }
    for (let r = 0; r < 3; r++) {
      const stalk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.022, 0.92, 6)), foliageMat1);
      stalk.position.set((r - 1) * 0.17, 0.46, (r % 2) * 0.11);
      reedGroup.add(stalk);

      const head = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.04, 0.15, 5, 7)), cattailTopMat);
      head.position.set((r - 1) * 0.17, 0.8, (r % 2) * 0.11);
      reedGroup.add(head);
    }
    pondGroup.add(reedGroup);
    scene.add(pondGroup);

    // -------------------------------------------------------------------------
    // 8. CROSS-BRACED SPLIT-RAIL TIMBER FENCE & DETAILED HOLSTEIN COWS
    // -------------------------------------------------------------------------
    const pastureX = -3.4;
    const pastureZ = -3.4;
    const pastureGroup = new THREE.Group();
    pastureGroup.position.set(pastureX, 0, pastureZ);

    const fenceWoodMat = track(new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.85 }));
    const fenceXs = [-2.4, -1.2, 0, 1.2, 2.4];
    for (let i = 0; i < fenceXs.length; i++) {
      const fx = fenceXs[i];
      const worldX = pastureX + fx;
      const fy = groundHeightAt(worldX, pastureZ);

      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.85, 0.11)), fenceWoodMat);
      post.position.set(fx, fy + 0.42, 0);
      post.castShadow = true;
      pastureGroup.add(post);

      if (i < fenceXs.length - 1) {
        const nextFx = fenceXs[i + 1];
        const nextFy = groundHeightAt(pastureX + nextFx, pastureZ);
        const midX = (fx + nextFx) * 0.5;
        const midY = (fy + nextFy) * 0.5;
        const spanLen = nextFx - fx;
        const slopeAngle = Math.atan2(nextFy - fy, spanLen);

        for (const ry of [0.28, 0.58]) {
          const rail = new THREE.Mesh(track(new THREE.BoxGeometry(spanLen + 0.04, 0.075, 0.05)), fenceWoodMat);
          rail.position.set(midX, midY + ry, 0);
          rail.rotation.z = slopeAngle;
          pastureGroup.add(rail);
        }

        // Cross-brace accent inspired by farm_91170b8d.webp
        const diagBrace = new THREE.Mesh(track(new THREE.BoxGeometry(spanLen * 1.04, 0.06, 0.045)), fenceWoodMat);
        diagBrace.position.set(midX, midY + 0.43, 0.01);
        diagBrace.rotation.z = (i % 2 === 0 ? 0.25 : -0.25) + slopeAngle;
        pastureGroup.add(diagBrace);
      }
    }
    scene.add(pastureGroup);

    // Two Realistic Composite Grazing Holstein Cows
    const cowTex = track(createHolsteinTexture(maxAniso));
    const cowMat = track(new THREE.MeshStandardMaterial({ map: cowTex, roughness: 0.72 }));
    const snoutMat = track(new THREE.MeshStandardMaterial({ color: '#FBCFE8', roughness: 0.55 }));
    const hoofMat = track(new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.75 }));
    const hornMat = track(new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.45 }));

    const cowHeads: { group: THREE.Group; phase: number }[] = [];
    const cowTails: { group: THREE.Group; phase: number }[] = [];
    const cowConfigs = [
      { x: -4.45, z: -0.7, rotY: 0.42, phase: 0 },
      { x: -2.45, z: -0.85, rotY: -0.52, phase: 2.2 },
    ];
    for (const cfg of cowConfigs) {
      const cow = new THREE.Group();
      cow.position.set(cfg.x, groundHeightAt(cfg.x, cfg.z), cfg.z);
      cow.rotation.y = cfg.rotY;
      addContactShadow(cow, 0.95, 0.65, 0.02);

      const torso = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.24, 0.46, 8, 12)), cowMat);
      torso.rotation.z = Math.PI / 2;
      torso.position.y = 0.46;
      torso.castShadow = true;
      cow.add(torso);

      // Legs + Dark Hooves
      for (const [lx, lz] of [
        [-0.23, -0.13],
        [-0.23, 0.13],
        [0.23, -0.13],
        [0.23, 0.13],
      ]) {
        const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.036, 0.34, 8)), creamTrimMat);
        leg.position.set(lx, 0.18, lz);
        leg.castShadow = true;
        cow.add(leg);

        const hoof = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.042, 0.06, 8)), hoofMat);
        hoof.position.set(lx, 0.03, lz);
        cow.add(hoof);
      }

      // Udder detail
      const udder = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 8, 8)), snoutMat);
      udder.position.set(-0.12, 0.25, 0);
      cow.add(udder);

      // Tail pivot
      const tailPivot = new THREE.Group();
      tailPivot.position.set(-0.43, 0.56, 0);
      const tail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.012, 0.3, 6)), hoofMat);
      tail.position.set(-0.04, -0.14, 0);
      tail.rotation.z = -0.25;
      tailPivot.add(tail);
      cow.add(tailPivot);
      cowTails.push({ group: tailPivot, phase: cfg.phase });

      // Smooth rounded Head + Pink Snout + Eyes + Nostrils + Ears + Horns (friendly storybook-realistic style)
      const headPivot = new THREE.Group();
      headPivot.position.set(0.35, 0.52, 0);
      const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.145, 0.22, 10)), cowMat);
      neck.position.set(0.06, -0.01, 0);
      neck.rotation.z = -1.08;
      headPivot.add(neck);

      const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.15, 16, 12)), cowMat);
      head.scale.set(1.16, 0.92, 0.88);
      head.position.set(0.19, -0.01, 0);
      head.castShadow = true;
      headPivot.add(head);

      const snout = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.072, 0.085, 8, 12)), snoutMat);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0.33, -0.055, 0);
      headPivot.add(snout);

      for (const ez of [-0.04, 0.04]) {
        const nostril = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 6, 6)), hoofMat);
        nostril.position.set(0.398, -0.05, ez);
        headPivot.add(nostril);
      }

      for (const ez of [-0.11, 0.11]) {
        const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), hoofMat);
        eye.position.set(0.26, 0.035, ez * 0.9);
        headPivot.add(eye);

        const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 10, 8)), cowMat);
        ear.scale.set(0.55, 0.42, 1.35);
        ear.position.set(0.13, 0.065, ez * 1.45);
        ear.rotation.x = ez > 0 ? 0.35 : -0.35;
        headPivot.add(ear);

        const horn = new THREE.Mesh(track(new THREE.ConeGeometry(0.022, 0.085, 8)), hornMat);
        horn.position.set(0.15, 0.14, ez * 0.65);
        horn.rotation.x = ez > 0 ? 0.3 : -0.3;
        headPivot.add(horn);
      }

      cow.add(headPivot);
      cowHeads.push({ group: headPivot, phase: cfg.phase });
      scene.add(cow);
    }

    // -------------------------------------------------------------------------
    // 9. COMPOSITE APPLE ORCHARD TREES, EVERGREENS, GRASS TUFTS & WIND TURBINES
    // -------------------------------------------------------------------------
    const treeCrowns: { group: THREE.Group; phase: number }[] = [];
    const barkMat = track(new THREE.MeshStandardMaterial({ map: timberTex, color: '#8A5634', roughness: 0.92 }));
    const appleMat = track(
      new THREE.MeshPhysicalMaterial({ color: '#DC2626', roughness: 0.22, clearcoat: 0.75 })
    );

    const addOrchardTree = (tx: number, tz: number, scale = 1, hasApples = true) => {
      const tree = new THREE.Group();
      tree.position.set(tx, groundHeightAt(tx, tz), tz);
      tree.scale.setScalar(scale);
      addContactShadow(tree, 2.2, 2.0, 0.03);

      // Tapered root-flare trunk
      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.22, 1.25, 10)), barkMat);
      trunk.position.y = 0.62;
      trunk.castShadow = true;
      tree.add(trunk);

      // Forking upper boughs
      for (const [bx, bz, rz, rx] of [
        [-0.2, 0.05, 0.45, 0.15],
        [0.22, -0.06, -0.48, -0.12],
      ]) {
        const bough = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.09, 0.72, 7)), barkMat);
        bough.position.set(bx, 1.18, bz);
        bough.rotation.z = rz;
        bough.rotation.x = rx;
        tree.add(bough);
      }

      // Smooth rounded multi-lobe canopy + glossy red apples (no faceted icosahedrons!)
      const crown = new THREE.Group();
      crown.position.y = 1.62;
      for (const [cx, cy, cz, cr, mat] of [
        [0, 0.08, 0, 0.78, foliageMat1],
        [-0.48, -0.1, 0.18, 0.54, foliageMat2],
        [0.48, -0.06, 0.16, 0.56, foliageMat1],
        [0.06, 0.48, -0.08, 0.54, foliageMat2],
        [0.0, -0.14, -0.36, 0.5, foliageMat3],
        [-0.26, 0.3, 0.28, 0.38, foliageMat2],
        [0.28, 0.28, 0.3, 0.38, foliageMat1],
      ] as const) {
        const cluster = new THREE.Mesh(track(new THREE.SphereGeometry(cr, 16, 12)), mat);
        cluster.position.set(cx, cy, cz);
        cluster.castShadow = true;
        crown.add(cluster);
      }

      if (hasApples) {
        for (const [ax, ay, az] of [
          [-0.45, 0.18, 0.58],
          [0.36, 0.34, 0.56],
          [-0.08, -0.16, 0.72],
          [0.54, -0.12, 0.45],
          [-0.28, 0.48, 0.46],
          [0.14, 0.08, 0.75],
        ]) {
          const apple = new THREE.Mesh(track(new THREE.SphereGeometry(0.085, 10, 10)), appleMat);
          apple.position.set(ax, ay, az);
          crown.add(apple);
        }
      }

      tree.add(crown);
      treeCrowns.push({ group: crown, phase: tx * 0.7 });
      scene.add(tree);
    };

    const addPineTree = (px: number, pz: number, scale = 1) => {
      const pine = new THREE.Group();
      pine.position.set(px, groundHeightAt(px, pz), pz);
      pine.scale.setScalar(scale);

      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.14, 0.68, 9)), barkMat);
      trunk.position.y = 0.34;
      pine.add(trunk);

      const pineMat = track(new THREE.MeshStandardMaterial({ color: '#397B48', roughness: 0.78 }));
      for (const [cy, cr, ch] of [
        [0.84, 0.62, 0.85],
        [1.26, 0.48, 0.78],
        [1.64, 0.34, 0.66],
      ]) {
        const cone = new THREE.Mesh(track(new THREE.ConeGeometry(cr, ch, 14)), pineMat);
        cone.position.y = cy;
        cone.castShadow = true;
        pine.add(cone);
      }

      treeCrowns.push({ group: pine, phase: px });
      scene.add(pine);
    };

    addOrchardTree(-5.85, -3.75, 1.06, true);
    addOrchardTree(6.35, -3.55, 1.08, true);
    addOrchardTree(-0.2, -5.65, 0.94, true);
    addPineTree(-1.95, -6.1, 1.02);
    addPineTree(-1.05, -5.75, 0.82);
    addPineTree(7.45, -6.4, 0.96);

    // Distant lush hilltrees along rolling background horizon (matches verdescan22.webp!)
    for (const [hx, hz, hs] of [
      [-9.2, -10.8, 0.62],
      [-7.4, -10.2, 0.56],
      [-5.6, -11.4, 0.52],
      [-11.2, -12.2, 0.66],
    ]) {
      addOrchardTree(hx, hz, hs, true);
    }
    for (const [px, pz, ps] of [
      [10.2, -10.5, 0.68],
      [11.6, -11.8, 0.72],
      [12.8, -10.9, 0.64],
      [-12.6, -11.5, 0.7],
    ]) {
      addPineTree(px, pz, ps);
    }

    // Instanced Meadow Grass Tufts scattered across pastures (single draw call)
    const tuftGeo = track(new THREE.ConeGeometry(0.045, 0.24, 4));
    tuftGeo.translate(0, 0.12, 0);
    const tuftMat = track(new THREE.MeshStandardMaterial({ color: '#78C441', roughness: 0.85 }));
    const tuftCount = 170;
    const tuftMesh = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    let placedTufts = 0;
    for (let i = 0; i < 260 && placedTufts < tuftCount; i++) {
      const gx = ((i * 73) % 190) / 10 - 9.5;
      const gz = ((i * 41) % 90) / 10 - 5.2;
      // Avoid inside crop bed, pond, or dirt track
      if (gx > -2.0 && gx < 5.2 && gz > -1.1 && gz < 3.4) continue;
      if (gx > -5.2 && gx < -1.7 && gz > 0.5 && gz < 2.9) continue;
      if (Math.abs(gz - trackZBase) < 0.75) continue;

      const gy = groundHeightAt(gx, gz);
      dummy.position.set(gx, gy, gz);
      const s = 0.75 + ((i * 17) % 50) / 100;
      dummy.scale.set(s, s, s);
      dummy.rotation.set(((i % 5) - 2) * 0.08, i * 0.6, ((i % 3) - 1) * 0.08);
      dummy.updateMatrix();
      tuftMesh.setMatrixAt(placedTufts, dummy.matrix);

      tint.set(i % 2 === 0 ? '#65B83C' : '#85D149');
      tuftMesh.setColorAt(placedTufts, tint);
      placedTufts++;
    }
    tuftMesh.count = placedTufts;
    tuftMesh.instanceMatrix.needsUpdate = true;
    if (tuftMesh.instanceColor) tuftMesh.instanceColor.needsUpdate = true;
    tuftMesh.computeBoundingSphere();
    scene.add(tuftMesh);

    // Instanced Meadow Wildflower Daisy Specks in foreground grass (matches verdescan22.webp!)
    const flowerGeo = track(new THREE.SphereGeometry(0.036, 7, 5));
    flowerGeo.scale(1.2, 0.45, 1.2);
    const flowerMat = track(new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.65 }));
    const flowerCount = 58;
    const flowerInst = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
    let placedFlowers = 0;
    for (let i = 0; i < 160 && placedFlowers < flowerCount; i++) {
      const fx = ((i * 61) % 150) / 10 - 7.5;
      const fz = 2.6 + ((i * 29) % 28) / 10;
      if (fx > -1.9 && fx < 5.1 && fz < 3.45) continue;
      if (fx > -5.1 && fx < -1.8 && fz < 2.95) continue;
      dummy.position.set(fx, groundHeightAt(fx, fz) + 0.055, fz);
      const fs = 0.72 + ((i * 13) % 45) / 100;
      dummy.scale.set(fs, fs, fs);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.updateMatrix();
      flowerInst.setMatrixAt(placedFlowers, dummy.matrix);
      tint.set(i % 3 === 0 ? '#FEF08A' : '#FFFDF5');
      flowerInst.setColorAt(placedFlowers, tint);
      placedFlowers++;
    }
    flowerInst.count = placedFlowers;
    flowerInst.instanceMatrix.needsUpdate = true;
    if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
    flowerInst.computeBoundingSphere();
    scene.add(flowerInst);

    // Sleek Aerodynamic Wind Turbines (Back Ridge)
    const turbineRotors: THREE.Group[] = [];
    const turbineMat = track(
      new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.35, metalness: 0.15 })
    );
    for (const [wx, wz, ws] of [
      [-0.45, -8.8, 1.05],
      [2.1, -9.8, 0.9],
      [5.4, -9.3, 0.95],
    ]) {
      const turbine = new THREE.Group();
      turbine.position.set(wx, groundHeightAt(wx, wz), wz);
      turbine.scale.setScalar(ws);

      const tower = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.11, 3.1, 12)), turbineMat);
      tower.position.y = 1.55;
      tower.castShadow = true;
      turbine.add(tower);

      const nacelle = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.08, 0.22, 4, 8)), turbineMat);
      nacelle.rotation.x = Math.PI / 2;
      nacelle.position.set(0, 3.08, 0.04);
      turbine.add(nacelle);

      const hub = new THREE.Group();
      hub.position.set(0, 3.08, 0.18);
      const noseCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.075, 0.14, 10)), turbineMat);
      noseCone.rotation.x = Math.PI / 2;
      noseCone.position.z = 0.05;
      hub.add(noseCone);

      for (let b = 0; b < 3; b++) {
        const bladePivot = new THREE.Group();
        bladePivot.rotation.z = (b * Math.PI * 2) / 3;
        const blade = new THREE.Mesh(track(new THREE.ConeGeometry(0.065, 1.08, 5)), turbineMat);
        blade.scale.set(0.85, 1, 0.28);
        blade.position.y = 0.56;
        bladePivot.add(blade);
        hub.add(bladePivot);
      }
      turbine.add(hub);
      turbineRotors.push(hub);
      scene.add(turbine);
    }

    // -------------------------------------------------------------------------
    // 10. SUN CORONA GLOW, LAYERED CUMULUS CLOUDS, RAIN & RAINBOW ARCH
    // -------------------------------------------------------------------------
    const sunGroup = new THREE.Group();
    sunGroup.position.set(3.2, 5.4, -12.0);
    const sunDisc = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.75, 22, 22)),
      track(new THREE.MeshBasicMaterial({ color: '#FEF08A' }))
    );
    sunGroup.add(sunDisc);

    const sunGlowTex = track(createSunGlowTexture());
    const sunHaloSprite = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: sunGlowTex,
          color: '#FEF9C3',
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    sunHaloSprite.scale.set(4.8, 4.8, 1);
    sunGroup.add(sunHaloSprite);
    scene.add(sunGroup);

    // Volumetric Flat-Bottomed Cumulus Clouds (inspired by farm3)
    const cloudMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        roughness: 0.92,
        transparent: true,
        opacity: 0.95,
      })
    );
    const clouds: { group: THREE.Group; speed: number }[] = [];
    for (const cc of [
      { x: -4.8, y: 5.0, z: -10.5, s: 1.05, speed: 0.14 },
      { x: 1.4, y: 4.65, z: -9.2, s: 0.88, speed: 0.18 },
      { x: 5.4, y: 5.35, z: -11.8, s: 1.18, speed: 0.11 },
      { x: -1.8, y: 5.65, z: -12.8, s: 0.96, speed: 0.16 },
    ]) {
      const cGroup = new THREE.Group();
      cGroup.position.set(cc.x, cc.y, cc.z);
      cGroup.scale.setScalar(cc.s);
      for (const [px, py, sx, sy] of [
        [0, 0.04, 1.35, 0.72],
        [-0.55, -0.06, 1.0, 0.58],
        [0.58, -0.08, 1.05, 0.6],
        [0.16, 0.22, 0.86, 0.68],
      ]) {
        const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 14, 10)), cloudMat);
        puff.position.set(px, py, 0);
        puff.scale.set(sx, sy, 0.85);
        cGroup.add(puff);
      }
      scene.add(cGroup);
      clouds.push({ group: cGroup, speed: cc.speed });
    }

    // Drifting Morning Fog Particle System
    const fogCount = 75;
    const fogGeo = track(new THREE.BufferGeometry());
    const fogPositions = new Float32Array(fogCount * 3);
    for (let i = 0; i < fogCount; i++) {
      fogPositions[i * 3] = (Math.random() - 0.5) * 26;
      fogPositions[i * 3 + 1] = 0.2 + Math.random() * 1.8;
      fogPositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 1;
    }
    fogGeo.setAttribute('position', new THREE.BufferAttribute(fogPositions, 3));
    const fogMat = track(
      new THREE.PointsMaterial({
        color: '#F0F9FF',
        map: track(createFogParticleTexture()),
        size: 2.6,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        blending: THREE.NormalBlending,
      })
    );
    const fogPoints = new THREE.Points(fogGeo, fogMat);
    scene.add(fogPoints);

    // Enhanced Rain Particle Streaks (Brighter & More Visible)
    const rainCount = 450;
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 24;
      rainPositions[i * 3 + 1] = Math.random() * 12;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const rainGeo = track(new THREE.BufferGeometry());
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = track(
      new THREE.PointsMaterial({
        color: '#E0F2FE',
        size: 0.24,
        transparent: true,
        opacity: 0.88,
      })
    );
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    rainPoints.visible = false;
    scene.add(rainPoints);

    // 6-Band Translucent Rainbow Arch with smooth opacity fade
    const rainbowGroup = new THREE.Group();
    rainbowGroup.position.set(0.3, 0.35, -10.5);
    const rainbowMats: THREE.MeshBasicMaterial[] = [];
    const rainbowColors = ['#F87171', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#A78BFA'];
    rainbowColors.forEach((col, idx) => {
      const mat = track(
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      rainbowMats.push(mat);
      const radius = 5.8 - idx * 0.22;
      const arch = new THREE.Mesh(
        track(new THREE.RingGeometry(radius - 0.18, radius, 44, 1, 0, Math.PI)),
        mat
      );
      rainbowGroup.add(arch);
    });
    rainbowGroup.visible = false;
    scene.add(rainbowGroup);

    // Subtle lightning flash timer for thunderstorm codes (>= 95)
    let lightningTimer = 2.8;
    let lightningFlash = 0;
    let curRainbowOpacity = 0;
    const targetCloudColor = new THREE.Color('#FFFFFF');

    // Post-processing pipeline (Bloom + FXAA + OutputPass) on GPU; direct render on software WebGL
    let composer: EffectComposer | null = null;
    let fxaaPass: ShaderPass | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.26, // soft sunlit golden glow without washing out foliage
        0.34,
        0.88
      );
      composer.addPass(bloomPass);
      fxaaPass = new ShaderPass(FXAAShader);
      const pr = renderer.getPixelRatio();
      fxaaPass.material.uniforms['resolution'].value.set(1 / (width * pr), 1 / (height * pr));
      composer.addPass(fxaaPass);
      composer.addPass(new OutputPass());
      renderer.compile(scene, camera);
    }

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
      if (composer) {
        composer.setSize(w, h);
      }
      if (fxaaPass) {
        const pr = renderer.getPixelRatio();
        fxaaPass.material.uniforms['resolution'].value.set(1 / (w * pr), 1 / (h * pr));
      }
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

    // Pre-allocated Loop Helpers (Zero GC allocation per frame)
    const rawGlCtx = renderer.getContext();
    const gl2Ctx =
      typeof WebGL2RenderingContext !== 'undefined' && rawGlCtx instanceof WebGL2RenderingContext
        ? rawGlCtx
        : null;
    const targetCamPos = new THREE.Vector3();
    const targetTopSky = new THREE.Color();
    const targetMidSky = new THREE.Color();
    const targetHorizonSky = new THREE.Color();
    const targetSoilTint = new THREE.Color();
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
        soilMoistureAvg: moisture,
        waterTankPct: tankPct,
        irrigateBoost: boost,
        rainMm: curRainMm,
        uvIndex: curUv,
        weatherCode: curCode,
        windDirectionDeg: curWindDir,
        isRainbowAfterRain: showPostRainRainbow,
      } = livePropsRef.current;

      const isThunderstorm = mode === 'rain' && curCode >= 95;
      const rainIntensity = mode === 'rain' ? Math.max(0.32, Math.min(1, curRainMm / 18 || 0.6)) : 0;
      const uvFactor = Math.max(0.2, Math.min(1.25, curUv / 7));

      targetSoilTint.set(moisture >= 60 || mode === 'rain' ? '#C9C2BA' : '#FFFFFF');
      soilMat.color.lerp(targetSoilTint, 0.05);

      // 1. Dynamic Sky Shader Palette, Fog, Clouds, Sun, Lightning & Rain
      let targetSunIntensity = 2.3;
      let targetSunGlow = 0.45;
      let targetRainbowOpacity = 0;

      if (mode === 'rain') {
        if (isThunderstorm || rainIntensity > 0.72) {
          targetTopSky.set('#3F4E63');
          targetMidSky.set('#64748B');
          targetHorizonSky.set('#94A3B8');
          targetCloudColor.set('#94A3B8');
          targetSunIntensity = 0.82;
        } else {
          targetTopSky.set('#5A6D84');
          targetMidSky.set('#8FA3B8');
          targetHorizonSky.set('#C4D1DF');
          targetCloudColor.set('#CBD5E1');
          targetSunIntensity = 1.15;
        }
        sunGroup.visible = false;
        targetSunGlow = 0.04;
        rainPoints.visible = true;
        rainMat.opacity = THREE.MathUtils.lerp(rainMat.opacity, 0.45 + rainIntensity * 0.5, 0.08);
        rainMat.size = THREE.MathUtils.lerp(rainMat.size, 0.17 + rainIntensity * 0.12, 0.08);

        if (isThunderstorm) {
          lightningTimer -= dt;
          if (lightningTimer <= 0) {
            lightningFlash = 1.0;
            lightningTimer = 2.2 + Math.random() * 3.8;
          }
          lightningFlash = Math.max(0, lightningFlash - dt * 4.5);
        } else {
          lightningFlash = 0;
        }
      } else if (mode === 'cloudy') {
        targetTopSky.set('#6BA4D0');
        targetMidSky.set('#A5CCE5');
        targetHorizonSky.set('#DCECF7');
        sunGroup.visible = true;
        targetSunGlow = 0.18 + uvFactor * 0.08;
        targetCloudColor.set('#E8EEF5');
        rainPoints.visible = false;
        targetSunIntensity = 1.35 + uvFactor * 0.3;
        lightningFlash = 0;
      } else if (mode === 'rainbow' || showPostRainRainbow) {
        targetTopSky.set('#4BA3E3');
        targetMidSky.set('#93D4FA');
        targetHorizonSky.set('#E2F5FF');
        sunGroup.visible = true;
        targetSunGlow = 0.38;
        targetCloudColor.set('#FFFFFF');
        rainPoints.visible = false;
        targetRainbowOpacity = 0.58;
        targetSunIntensity = 2.0 + uvFactor * 0.2;
        lightningFlash = 0;
      } else {
        targetTopSky.set('#48A2E8');
        targetMidSky.set('#9AD8FA');
        targetHorizonSky.set('#EBF8FF');
        sunGroup.visible = true;
        targetSunGlow = 0.34 + uvFactor * 0.18;
        targetCloudColor.set('#FFFFFF');
        rainPoints.visible = false;
        targetSunIntensity = 1.9 + uvFactor * 0.52;
        lightningFlash = 0;
      }

      if (lightningFlash > 0.05) {
        targetSunIntensity += lightningFlash * 2.4;
      }

      skyUniforms.uTopColor.value.lerp(targetTopSky, 0.08);
      skyUniforms.uMidColor.value.lerp(targetMidSky, 0.08);
      skyUniforms.uHorizonColor.value.lerp(targetHorizonSky, 0.08);
      skyUniforms.uSunStrength.value = THREE.MathUtils.lerp(
        skyUniforms.uSunStrength.value,
        targetSunGlow,
        0.08
      );
      cloudMat.color.lerp(targetCloudColor, 0.08);
      sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, targetSunIntensity, 0.12);

      // Smooth fade for rainbow arch
      curRainbowOpacity = THREE.MathUtils.lerp(curRainbowOpacity, targetRainbowOpacity, 0.07);
      rainbowGroup.visible = curRainbowOpacity > 0.015;
      if (rainbowGroup.visible) {
        for (const rMat of rainbowMats) {
          rMat.opacity = curRainbowOpacity;
        }
      }

      fogColor.copy(skyUniforms.uHorizonColor.value);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(fogColor);
      }

      // 2. Water Tank Level Scale
      const tankScale = Math.max(0.12, Math.min(1, tankPct / 100));
      tankWaterMesh.scale.y = tankScale;
      tankWaterMesh.position.y = 0.88 + tankScale * 0.43;

      // 3. Wind Turbines & Botanical Sway
      const effectiveWind = mode === 'windy' ? Math.max(wind, 24) : wind;
      const rotorSpeed = 0.85 + effectiveWind * 0.14;
      for (const rotor of turbineRotors) {
        rotor.rotation.z -= rotorSpeed * dt;
      }

      const swayAmp = 0.022 + Math.min(0.075, effectiveWind * 0.002);
      for (const p of swayingPlants) {
        p.group.rotation.z = Math.sin(simElapsed * 2.1 + p.phase) * swayAmp;
      }
      for (const t of treeCrowns) {
        t.group.rotation.z = Math.sin(simElapsed * 1.25 + t.phase) * (swayAmp * 0.45);
      }
      reedGroup.rotation.z = Math.sin(simElapsed * 2.3) * swayAmp * 1.3;

      // 4. Tractor Travel & Wheel Rotation along Winding Dirt Farm Track
      const tractorSpeed = 0.62;
      tractorX += tractorSpeed * dt;
      if (tractorX > 9.2) tractorX = -8.6;
      const tz = trackZBase + Math.sin(tractorX * 0.25) * 0.22;
      const ty = groundHeightAt(tractorX, tz);
      const trackTangent = Math.cos(tractorX * 0.25) * 0.25 * 0.22;
      tractorGroup.position.set(tractorX, ty + Math.abs(Math.sin(simElapsed * 14)) * 0.006, tz);
      tractorGroup.rotation.y = -Math.atan2(trackTangent, 1);

      for (const tw of tractorWheels) {
        tw.mesh.rotation.z -= (tractorSpeed * dt) / tw.radius;
      }

      // 5. Pond Surface Water Ripple Scroll & Roughness Shimmer
      waterTex.map.offset.x = (simElapsed * 0.03) % 1;
      waterTex.map.offset.y = (simElapsed * 0.018) % 1;
      waterTex.bumpMap.offset.x = waterTex.map.offset.x;
      waterTex.bumpMap.offset.y = waterTex.map.offset.y;
      pondWaterMat.roughness = 0.08 + Math.sin(simElapsed * 2.5) * 0.025;

      // 6. Grazing Cows Head & Tail Animation
      for (const cowHead of cowHeads) {
        cowHead.group.rotation.z = -0.22 + Math.sin(simElapsed * 1.35 + cowHead.phase) * 0.16;
      }
      for (const cowTail of cowTails) {
        cowTail.group.rotation.x = Math.sin(simElapsed * 2.8 + cowTail.phase) * 0.18;
      }

      // 7. Drifting Clouds & Sun Corona Breath
      const cloudMultiplier = mode === 'windy' ? 2.1 : 1.0;
      for (const c of clouds) {
        c.group.position.x += c.speed * cloudMultiplier * dt;
        if (c.group.position.x > 11.5) c.group.position.x = -11.5;
      }
      if (sunGroup.visible) {
        const s = 4.7 + Math.sin(simElapsed * 1.4) * 0.18;
        sunHaloSprite.scale.set(s, s, 1);
      }

      // 8. Sprinkler Spray Animation
      const sprinklersActive = boost || mode !== 'rain';
      const sprayRadius = boost ? 1.12 : 0.74;
      for (const sp of sprinklerParticles) {
        sp.mesh.visible = sprinklersActive;
        if (!sprinklersActive) continue;
        sp.phase = (sp.phase + dt * sp.speed * (boost ? 1.5 : 1.0)) % 1;
        const t = sp.phase;
        const r = t * sprayRadius;
        const arcY = t * 0.44 - t * t * 0.78;
        sp.mesh.position.set(
          sp.originX + Math.cos(sp.angle + simElapsed * 1.6) * r,
          sp.originY + arcY,
          sp.originZ + Math.sin(sp.angle + simElapsed * 1.6) * r
        );
      }

      // Physics-driven additive sprinkler mist spray
      sprinklerMistPoints.visible = sprinklersActive;
      if (sprinklersActive) {
        const mAttr = mistGeo.attributes.position as THREE.BufferAttribute;
        const mArr = mAttr.array as Float32Array;
        const boostFactor = boost ? 1.38 : 1.0;
        for (let i = 0; i < mistCount; i++) {
          mArr[i * 3] += mistVelX[i] * dt * boostFactor;
          mArr[i * 3 + 1] += mistVelY[i] * dt * boostFactor;
          mArr[i * 3 + 2] += mistVelZ[i] * dt * boostFactor;
          mistVelY[i] -= 2.4 * dt; // natural gravity arc
          if (mArr[i * 3 + 1] < 0.16) {
            mArr[i * 3] = mistOriginsX[i];
            mArr[i * 3 + 1] = 0.52;
            mArr[i * 3 + 2] = mistOriginsZ[i];
            const ang = Math.random() * Math.PI * 2;
            const spd = (0.45 + Math.random() * 0.95) * boostFactor;
            mistVelX[i] = Math.cos(ang) * spd;
            mistVelY[i] = (1.15 + Math.random() * 1.15) * boostFactor;
            mistVelZ[i] = Math.sin(ang) * spd;
          }
        }
        mAttr.needsUpdate = true;
      }

      // 9. Rainfall Loop with Forecast Intensity & Wind-Driven Slant
      if (rainPoints.visible) {
        const rAttr = rainGeo.attributes.position as THREE.BufferAttribute;
        const arr = rAttr.array as Float32Array;
        const windRad = (curWindDir * Math.PI) / 180;
        const fallSpeed = 10.5 + rainIntensity * 7.5;
        const slantX = Math.sin(windRad) * (0.9 + effectiveWind * 0.14);
        const slantZ = Math.cos(windRad) * (0.35 + effectiveWind * 0.04);
        for (let i = 0; i < rainCount; i++) {
          arr[i * 3 + 1] -= fallSpeed * dt;
          arr[i * 3] -= slantX * dt;
          arr[i * 3 + 2] -= slantZ * dt;
          if (arr[i * 3 + 1] < 0) {
            arr[i * 3 + 1] = 9.8 + Math.random() * 2;
            arr[i * 3] = (Math.random() - 0.5) * 24;
            arr[i * 3 + 2] = (Math.random() - 0.5) * 18;
          }
        }
        rAttr.needsUpdate = true;
      }

      // 10. Drifting Morning Fog Animation
      const fogAttr = fogGeo.attributes.position as THREE.BufferAttribute;
      const fogArr = fogAttr.array as Float32Array;
      for (let i = 0; i < fogCount; i++) {
        fogArr[i * 3] += (0.12 + effectiveWind * 0.015) * dt;
        if (fogArr[i * 3] > 14) fogArr[i * 3] = -14;
      }
      fogAttr.needsUpdate = true;
      fogMat.opacity = mode === 'cloudy' || mode === 'rain' ? 0.44 : 0.24;

      // 10. Smooth Pointer Camera Parallax
      targetCamPos.set(
        baseCamPos.x + targetNdcX * 0.45,
        baseCamPos.y - targetNdcY * 0.22,
        baseCamPos.z
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, 4, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, 4, dt);
      camera.lookAt(baseLookAt);

      if (composer) composer.render();
      else renderer.render(scene, camera);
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

      if (composer) {
        composer.dispose();
      }
      if (bloomPass) {
        bloomPass.dispose();
      }
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      container.replaceChildren();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full bg-gradient-to-b from-[#6BBCEB] via-[#D8F3DC] to-[#58A83C] relative overflow-hidden">
        <div className="absolute right-8 top-10 w-16 h-16 rounded-full bg-[#FEF08A]/90 shadow-lg" />
        <div className="absolute bottom-8 inset-x-0 h-24 bg-[#4A9338] rounded-t-[60%]" />
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" aria-label="Animated 3D virtual farm and garden" />;
}
