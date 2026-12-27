import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, RotateCw, Layers } from 'lucide-react';
import {
  applyFinishToMaterials,
  buildGymnasticRings,
  buildHexDumbbell,
  buildKettlebell,
  buildOlympicBarbell,
  type EquipmentBuildResult,
  type EquipmentId,
  type FinishId,
  type PartInspectionInfo,
} from '../three/gymModels';
import {
  createContactShadowTexture,
  createGymFloorTexture,
} from '../three/proceduralTextures';

type CameraPreset = 'studio' | 'front' | 'top';

const EQUIPMENT_META: Array<{
  id: EquipmentId;
  label: string;
  spec: string;
  targetY: number;
  studioCam: [number, number, number];
  frontCam: [number, number, number];
  topCam: [number, number, number];
}> = [
  {
    id: 'barbell',
    label: 'Olympic Barbell',
    spec: '20 KG · 28mm Alloy Shaft',
    targetY: 0.56,
    studioCam: [2.85, 1.55, 2.95],
    frontCam: [0, 0.9, 3.85],
    topCam: [0.01, 4.1, 0.85],
  },
  {
    id: 'kettlebell',
    label: 'Competition Bell',
    spec: '24 KG · Ductile Cast Steel',
    targetY: 0.65,
    studioCam: [1.85, 1.35, 2.05],
    frontCam: [0, 0.82, 2.55],
    topCam: [0.01, 3.0, 0.45],
  },
  {
    id: 'dumbbell',
    label: 'Hex Pro Dumbbell',
    spec: '30 KG · Anti-Roll Urethane',
    targetY: 0.38,
    studioCam: [1.95, 1.2, 2.15],
    frontCam: [0, 0.56, 2.6],
    topCam: [0.01, 2.9, 0.4],
  },
  {
    id: 'rings',
    label: 'Maple Gym Rings',
    spec: '32mm Hardwood · Rig Frame',
    targetY: 1.05,
    studioCam: [2.45, 1.55, 2.75],
    frontCam: [0, 1.15, 3.3],
    topCam: [0.01, 3.7, 0.75],
  },
];

const FINISH_OPTIONS: Array<{ id: FinishId; label: string; swatch: string }> = [
  { id: 'steel', label: 'Brushed Steel', swatch: '#d4d4d8' },
  { id: 'obsidian', label: 'Matte Obsidian', swatch: '#27272a' },
  { id: 'cerakote', label: 'Forge Amber', swatch: '#ea580c' },
];

// Reusable math scratch variables outside render loop (zero GC)
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _partGoal = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();

export const GymEquipmentStage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [equipmentId, setEquipmentId] = useState<EquipmentId>('barbell');
  const [finishId, setFinishId] = useState<FinishId>('steel');
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [inspectedPart, setInspectedPart] = useState<PartInspectionInfo | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);

  // Mutable refs read by WebGL loop so React state changes never recreate the renderer
  const stateRef = useRef({
    equipmentId: 'barbell' as EquipmentId,
    finishId: 'steel' as FinishId,
    explodeTarget: 0,
    explodeCurrent: 0,
    autoRotate: true,
    cameraTransitionActive: false,
    camGoal: new THREE.Vector3(2.85, 1.55, 2.95),
    targetGoal: new THREE.Vector3(0, 0.56, 0),
    scrollTilt: 0,
  });

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    maxAnisotropy: number;
    currentBuild: EquipmentBuildResult | null;
    modelAnchor: THREE.Group;
    orbitRings: THREE.Group;
  } | null>(null);

  // Keep stateRef synced with UI controls
  useEffect(() => {
    stateRef.current.explodeTarget = explodeFactor;
  }, [explodeFactor]);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  // Subtle scroll-linked parallax tilt on the 3D stage
  useEffect(() => {
    const onScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const viewportH = window.innerHeight || 1;
      const progress = (viewportH / 2 - (rect.top + rect.height / 2)) / viewportH;
      stateRef.current.scrollTilt = THREE.MathUtils.clamp(progress * 0.14, -0.18, 0.18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Swap 3D equipment model dynamically without tearing down the WebGL context
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    stateRef.current.equipmentId = equipmentId;
    setInspectedPart(null);

    if (refs.currentBuild) {
      refs.modelAnchor.remove(refs.currentBuild.group);
      refs.currentBuild.dispose();
    }

    let built: EquipmentBuildResult;
    switch (equipmentId) {
      case 'kettlebell':
        built = buildKettlebell(refs.maxAnisotropy, stateRef.current.finishId);
        break;
      case 'dumbbell':
        built = buildHexDumbbell(refs.maxAnisotropy, stateRef.current.finishId);
        break;
      case 'rings':
        built = buildGymnasticRings(refs.maxAnisotropy, stateRef.current.finishId);
        break;
      case 'barbell':
      default:
        built = buildOlympicBarbell(refs.maxAnisotropy, stateRef.current.finishId);
        break;
    }

    refs.currentBuild = built;
    refs.modelAnchor.add(built.group);

    // Trigger smooth camera framing for the selected equipment
    const meta = EQUIPMENT_META.find((m) => m.id === equipmentId) ?? EQUIPMENT_META[0];
    stateRef.current.camGoal.set(...meta.studioCam);
    stateRef.current.targetGoal.set(0, meta.targetY, 0);
    stateRef.current.cameraTransitionActive = true;
  }, [equipmentId]);

  // Apply material finish without rebuilding geometry
  useEffect(() => {
    stateRef.current.finishId = finishId;
    const refs = sceneRefs.current;
    if (refs?.currentBuild) {
      applyFinishToMaterials(refs.currentBuild.finishTargets, finishId);
    }
  }, [finishId]);

  // Initialize Three.js scene once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    // Software WebGL probe
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = mount.clientWidth || 960;
    const height = mount.clientHeight || 540;
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0c0e);
    scene.fog = new THREE.FogExp2(0x0b0c0e, 0.085);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(2.85, 1.55, 2.95);

    // Mandatory Studio Environment Reflection
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // 3-Point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x18181b, 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.1);
    keyLight.position.set(4.5, 6.5, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xea580c, 1.65);
    rimLight.position.set(-4.2, 3.2, -3.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.8, 3.5, 1.8);
      softbox.position.set(0, 4.2, 2.6);
      softbox.lookAt(0, 0.5, 0);
      scene.add(softbox);
    }

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Grounded architectural training platform + contact shadow
    const floorTex = createGymFloorTexture(maxAnisotropy);
    const floorGeo = new THREE.CircleGeometry(5.5, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.88,
      metalness: 0.08,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    floorMesh.position.y = -0.002;
    scene.add(floorMesh);

    const contactTex = createContactShadowTexture();
    const contactGeo = new THREE.PlaneGeometry(3.6, 2.6);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const contactShadow = new THREE.Mesh(contactGeo, contactMat);
    contactShadow.position.y = 0.001;
    scene.add(contactShadow);

    // Depth perception: orbital calibration ring + instanced floating calibration markers
    const orbitRings = new THREE.Group();
    const ringTrackGeo = new THREE.RingGeometry(2.05, 2.08, 96);
    ringTrackGeo.rotateX(-Math.PI / 2);
    const ringTrackMat = new THREE.MeshBasicMaterial({
      color: 0x3f3f46,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ringTrack = new THREE.Mesh(ringTrackGeo, ringTrackMat);
    ringTrack.position.y = 0.006;
    orbitRings.add(ringTrack);

    // Instanced orbital depth markers (24 markers around the training circle)
    const markerGeo = new THREE.BoxGeometry(0.04, 0.04, 0.14);
    const markerMat = new THREE.MeshStandardMaterial({
      color: 0xea580c,
      metalness: 0.6,
      roughness: 0.35,
    });
    const markerCount = 24;
    const markers = new THREE.InstancedMesh(markerGeo, markerMat, markerCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < markerCount; i++) {
      const angle = (i / markerCount) * Math.PI * 2;
      const radius = 2.25;
      dummy.position.set(
        Math.cos(angle) * radius,
        0.05 + (i % 3) * 0.02,
        Math.sin(angle) * radius,
      );
      dummy.rotation.set(0, -angle, 0);
      const s = i % 2 === 0 ? 1.0 : 0.72;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      markers.setMatrixAt(i, dummy.matrix);
    }
    markers.instanceMatrix.needsUpdate = true;
    markers.computeBoundingSphere();
    orbitRings.add(markers);
    scene.add(orbitRings);

    // Model anchor group
    const modelAnchor = new THREE.Group();
    scene.add(modelAnchor);

    // Build initial Olympic Barbell
    const initialBuild = buildOlympicBarbell(maxAnisotropy, stateRef.current.finishId);
    modelAnchor.add(initialBuild.group);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.65;
    controls.maxDistance = 6.0;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.18;
    controls.target.set(0, 0.56, 0);

    controls.addEventListener('start', () => {
      stateRef.current.cameraTransitionActive = false;
    });

    sceneRefs.current = {
      scene,
      camera,
      controls,
      renderer,
      maxAnisotropy,
      currentBuild: initialBuild,
      modelAnchor,
      orbitRings,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting for click / throttled hover inspection
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let lastHoverCheck = 0;

    const pickPart = (clientX: number, clientY: number): PartInspectionInfo | null => {
      const build = sceneRefs.current?.currentBuild;
      if (!build) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(build.interactables, true);
      if (hits.length > 0) {
        return (hits[0].object.userData.inspection as PartInspectionInfo) ?? null;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;
      const hit = pickPart(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const onPointerClick = (e: MouseEvent) => {
      const hit = pickPart(e.clientX, e.clientY);
      if (hit) {
        setInspectedPart(hit);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onPointerClick);

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(mount);

    // Animation loop with software WebGL afterDraw pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;

      // Smooth turntable rotation + scroll depth tilt
      if (st.autoRotate && !isSoftwareGl) {
        modelAnchor.rotation.y += dt * 0.38;
      }
      modelAnchor.rotation.x = THREE.MathUtils.damp(
        modelAnchor.rotation.x,
        st.scrollTilt,
        5,
        dt,
      );
      orbitRings.rotation.y -= dt * 0.12;

      // Smooth exploded-view interpolation
      st.explodeCurrent = THREE.MathUtils.damp(
        st.explodeCurrent,
        st.explodeTarget,
        7,
        dt,
      );
      const build = sceneRefs.current?.currentBuild;
      if (build) {
        for (const item of build.explodableParts) {
          _partGoal
            .copy(item.basePos)
            .addScaledVector(item.explodeOffset, st.explodeCurrent);
          item.object.position.copy(_partGoal);
        }
      }

      // Smooth camera preset transitions
      if (st.cameraTransitionActive) {
        _camGoal.copy(st.camGoal);
        _targetGoal.copy(st.targetGoal);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 5.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 6, dt);
        if (camera.position.distanceTo(_camGoal) < 0.02) {
          st.cameraTransitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onPointerClick);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      if (sceneRefs.current?.currentBuild) {
        sceneRefs.current.currentBuild.dispose();
      }
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      contactTex.dispose();
      ringTrackGeo.dispose();
      ringTrackMat.dispose();
      markerGeo.dispose();
      markerMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
  }, []);

  const handleCameraPreset = (preset: CameraPreset) => {
    const meta = EQUIPMENT_META.find((m) => m.id === equipmentId) ?? EQUIPMENT_META[0];
    const coords =
      preset === 'front'
        ? meta.frontCam
        : preset === 'top'
          ? meta.topCam
          : meta.studioCam;
    stateRef.current.camGoal.set(...coords);
    stateRef.current.targetGoal.set(0, meta.targetY, 0);
    stateRef.current.cameraTransitionActive = true;
  };

  const activeMeta =
    EQUIPMENT_META.find((m) => m.id === equipmentId) ?? EQUIPMENT_META[0];

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[540px] sm:h-[620px] lg:h-[680px] rounded-xl overflow-hidden border border-white/10 bg-[#0B0C0E]"
    >
      {/* Isolated WebGL mount container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full"
        aria-label={`Interactive 3D viewport showing ${activeMeta.label}`}
      />

      {/* Fallback if WebGL context is unavailable */}
      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#121419] p-6 text-center z-20">
          <p className="font-display text-2xl font-semibold text-white">
            3D Studio Unavailable on This Browser
          </p>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Hardware WebGL acceleration could not be initialized. All training specs and
            club sections remain fully accessible below.
          </p>
        </div>
      )}

      {/* Top-left subtle model title + click-to-inspect readout (zero pills, zero backdrop-blur) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex flex-wrap items-start justify-between gap-4">
        <div className="bg-[#111318]/92 border border-white/10 rounded-lg px-4 py-2.5 max-w-xs">
          <p className="font-display text-xl font-semibold tracking-tight text-white">
            {activeMeta.label}
          </p>
          <p className="font-mono text-xs text-zinc-400 mt-0.5 tabular-nums">
            {activeMeta.spec}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1">
            Drag to orbit · Scroll to zoom · Click any part to inspect
          </p>
        </div>

        {inspectedPart && (
          <div className="pointer-events-auto bg-[#111318]/95 border border-[#EA580C]/50 rounded-lg px-4 py-3 max-w-xs">
            <div className="flex items-start justify-between gap-3">
              <p className="font-display text-lg font-semibold text-white leading-tight">
                {inspectedPart.partName}
              </p>
              <button
                type="button"
                onClick={() => setInspectedPart(null)}
                className="text-xs text-zinc-400 hover:text-white transition-colors px-1"
                aria-label="Close part inspection"
              >
                Close
              </button>
            </div>
            <p className="font-mono text-[11px] text-[#F97316] mt-1">
              {inspectedPart.materialSpec}
            </p>
            <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
              {inspectedPart.description}
            </p>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock (zero viewport occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-[920px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className="mb-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#111318]/95 border border-white/12 text-xs font-medium text-zinc-200 hover:text-white hover:border-white/25 transition-colors whitespace-nowrap shrink-0"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              Hide Controls
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              Show 3D Controls
            </>
          )}
        </button>

        {dockOpen && (
          <div className="w-full bg-[#111318]/95 border border-white/12 rounded-xl p-3 sm:p-4 flex flex-col gap-3">
            {/* Row 1: Equipment selector + Camera presets */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-1 bg-[#0B0C0E] p-1 rounded-lg border border-white/8"
                role="tablist"
                aria-label="3D equipment selector"
              >
                {EQUIPMENT_META.map((item) => {
                  const active = item.id === equipmentId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setEquipmentId(item.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#EA580C] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                {(['studio', 'front', 'top'] as CameraPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleCameraPreset(preset)}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#1A1D24] text-zinc-300 hover:text-white hover:bg-[#232730] transition-colors capitalize whitespace-nowrap shrink-0"
                  >
                    {preset} View
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Explode Assembly Slider + Finish Swatches + Spin Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/8">
              <label className="flex items-center gap-3 flex-1 min-w-[200px]">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 whitespace-nowrap shrink-0">
                  <Layers className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
                  Explode Assembly
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeFactor}
                  onChange={(e) => setExplodeFactor(parseFloat(e.target.value))}
                  aria-label="Explode 3D equipment assembly"
                  className="w-full accent-[#EA580C] cursor-pointer"
                />
                <span className="font-mono text-xs text-zinc-400 w-10 text-right tabular-nums">
                  {Math.round(explodeFactor * 100)}%
                </span>
              </label>

              <div className="flex items-center gap-3">
                <span className="text-xs text-zinc-400 hidden sm:inline">Finish</span>
                <div className="flex items-center gap-1.5">
                  {FINISH_OPTIONS.map((opt) => {
                    const selected = opt.id === finishId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFinishId(opt.id)}
                        title={opt.label}
                        aria-label={`Select ${opt.label} finish`}
                        aria-pressed={selected}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          selected
                            ? 'border-[#EA580C] scale-110'
                            : 'border-white/20 hover:border-white/50'
                        }`}
                        style={{ backgroundColor: opt.swatch }}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setAutoRotate((r) => !r)}
                  aria-pressed={autoRotate}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    autoRotate
                      ? 'bg-[#EA580C]/15 border-[#EA580C]/60 text-[#F97316]'
                      : 'bg-[#1A1D24] border-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  {autoRotate ? 'Spinning' : 'Paused'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
