import * as THREE from 'three';
import {
  createKettlebellBadgeTexture,
  createKnurlTexture,
  createMapleWoodTexture,
  createPlateFaceTexture,
} from './proceduralTextures';

export type EquipmentId = 'barbell' | 'kettlebell' | 'dumbbell' | 'rings';
export type FinishId = 'steel' | 'obsidian' | 'cerakote';

export interface PartInspectionInfo {
  partName: string;
  materialSpec: string;
  description: string;
}

export interface EquipmentBuildResult {
  group: THREE.Group;
  explodableParts: Array<{
    object: THREE.Object3D;
    basePos: THREE.Vector3;
    explodeOffset: THREE.Vector3;
  }>;
  finishTargets: THREE.MeshStandardMaterial[];
  interactables: THREE.Object3D[];
  dispose: () => void;
}

const FINISH_CONFIGS: Record<
  FinishId,
  { color: number; metalness: number; roughness: number }
> = {
  steel: { color: 0xd4d4d8, metalness: 0.94, roughness: 0.18 },
  obsidian: { color: 0x22252b, metalness: 0.82, roughness: 0.34 },
  cerakote: { color: 0xea580c, metalness: 0.68, roughness: 0.28 },
};

export function applyFinishToMaterials(
  materials: THREE.MeshStandardMaterial[],
  finish: FinishId,
) {
  const cfg = FINISH_CONFIGS[finish];
  for (const mat of materials) {
    mat.color.setHex(cfg.color);
    mat.metalness = cfg.metalness;
    mat.roughness = cfg.roughness;
    mat.needsUpdate = true;
  }
}

function registerPartMeta(
  obj: THREE.Object3D,
  info: PartInspectionInfo,
  interactables: THREE.Object3D[],
) {
  obj.userData.inspection = info;
  obj.layers.enable(1);
  obj.traverse((child) => {
    child.layers.enable(1);
    child.userData.inspection = info;
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  interactables.push(obj);
}

/**
 * 1. Composite 10-part Olympic Barbell & Calibrated Bumper Plate Assembly
 */
export function buildOlympicBarbell(
  maxAnisotropy: number,
  finish: FinishId,
): EquipmentBuildResult {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const explodableParts: EquipmentBuildResult['explodableParts'] = [];
  const finishTargets: THREE.MeshStandardMaterial[] = [];
  const interactables: THREE.Object3D[] = [];

  const knurlMap = createKnurlTexture(maxAnisotropy);
  const plate20Tex = createPlateFaceTexture('20 KG', '#EA580C', maxAnisotropy);
  const plate10Tex = createPlateFaceTexture('10 KG', '#E4E4E7', maxAnisotropy);
  disposables.push(knurlMap, plate20Tex, plate10Tex);

  const finishCfg = FINISH_CONFIGS[finish];

  // Primary shaft metal (knurled brushed finish)
  const shaftMat = new THREE.MeshPhysicalMaterial({
    color: finishCfg.color,
    metalness: finishCfg.metalness,
    roughness: finishCfg.roughness,
    bumpMap: knurlMap,
    bumpScale: 0.012,
    anisotropy: 0.75,
  });
  finishTargets.push(shaftMat);

  // Polished chrome sleeves
  const sleeveMat = new THREE.MeshPhysicalMaterial({
    color: 0xe4e4e7,
    metalness: 0.96,
    roughness: 0.14,
    anisotropy: 0.85,
  });

  // Bronze bushing ring
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xc28a3a,
    metalness: 0.88,
    roughness: 0.28,
  });

  // Vulcanized matte rubber bumper body (delta roughness >= 0.5 vs metal)
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x18191d,
    metalness: 0.06,
    roughness: 0.84,
  });

  // Calibrated plate face decals
  const face20Mat = new THREE.MeshStandardMaterial({
    map: plate20Tex,
    roughness: 0.65,
    metalness: 0.12,
  });
  const face10Mat = new THREE.MeshStandardMaterial({
    map: plate10Tex,
    roughness: 0.65,
    metalness: 0.12,
  });

  // Anodized collar clamp
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    metalness: 0.62,
    roughness: 0.3,
  });

  // Deadlift cradle stand blocks (matte dark steel)
  const standMat = new THREE.MeshStandardMaterial({
    color: 0x111216,
    metalness: 0.45,
    roughness: 0.72,
  });

  disposables.push(
    shaftMat,
    sleeveMat,
    bronzeMat,
    rubberMat,
    face20Mat,
    face10Mat,
    collarMat,
    standMat,
  );

  // Center height so 20kg bumper plate (radius 0.56) sits flush on y = 0
  const plate20Radius = 0.56;
  const barCenterY = plate20Radius;

  // 1. Knurled 28mm Bar Shaft
  const shaftGeo = new THREE.CylinderGeometry(0.038, 0.038, 2.2, 32);
  shaftGeo.rotateZ(Math.PI / 2);
  const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
  shaftMesh.position.set(0, barCenterY, 0);
  group.add(shaftMesh);
  disposables.push(shaftGeo);
  registerPartMeta(
    shaftMesh,
    {
      partName: '28mm Knurled Alloy Shaft',
      materialSpec: '190,000 PSI Spring Steel · Diamond Knurl',
      description: 'Precision medium-volcano knurling with dual Olympic IPF/IWF grip rings.',
    },
    interactables,
  );

  // 2. Center smooth whip markers (2 subtle recessed bands)
  const ringGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.03, 28);
  ringGeo.rotateZ(Math.PI / 2);
  disposables.push(ringGeo);
  for (const side of [-1, 1]) {
    const gripRing = new THREE.Mesh(ringGeo, bronzeMat);
    gripRing.position.set(side * 0.68, barCenterY, 0);
    group.add(gripRing);
  }

  // Helper to build each loadable sleeve + plates + locking collar
  const createPlateMesh = (
    radius: number,
    thickness: number,
    faceMat: THREE.MeshStandardMaterial,
  ) => {
    const plateGroup = new THREE.Group();

    const bodyGeo = new THREE.CylinderGeometry(radius, radius, thickness, 48);
    bodyGeo.rotateZ(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, rubberMat);
    plateGroup.add(body);

    // Outer & inner face decal discs (slightly proud to avoid z-fighting)
    const discGeo = new THREE.CircleGeometry(radius * 0.94, 48);
    const faceR = new THREE.Mesh(discGeo, faceMat);
    faceR.rotation.y = Math.PI / 2;
    faceR.position.x = thickness / 2 + 0.002;
    plateGroup.add(faceR);

    const faceL = new THREE.Mesh(discGeo, faceMat);
    faceL.rotation.y = -Math.PI / 2;
    faceL.position.x = -thickness / 2 - 0.002;
    plateGroup.add(faceL);

    // Machined center steel insert hub
    const hubGeo = new THREE.CylinderGeometry(0.11, 0.11, thickness + 0.012, 32);
    hubGeo.rotateZ(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, sleeveMat);
    plateGroup.add(hub);

    disposables.push(bodyGeo, discGeo, hubGeo);
    return plateGroup;
  };

  const sleeveGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.68, 32);
  sleeveGeo.rotateZ(Math.PI / 2);
  const flangeGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.06, 32);
  flangeGeo.rotateZ(Math.PI / 2);
  const collarGeo = new THREE.CylinderGeometry(0.098, 0.098, 0.08, 32);
  collarGeo.rotateZ(Math.PI / 2);
  const latchGeo = new THREE.BoxGeometry(0.05, 0.04, 0.11);
  disposables.push(sleeveGeo, flangeGeo, collarGeo, latchGeo);

  for (const side of [-1, 1]) {
    // Inner flange & bronze bushing
    const flange = new THREE.Mesh(flangeGeo, bronzeMat);
    flange.position.set(side * 1.11, barCenterY, 0);
    group.add(flange);

    // Loadable sleeve
    const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
    sleeve.position.set(side * 1.47, barCenterY, 0);
    group.add(sleeve);
    registerPartMeta(
      sleeve,
      {
        partName: 'Needle-Bearing Sleeve',
        materialSpec: 'Hard Chrome · 8 Needle Bearings',
        description: 'Zero-play rotational sleeve engineered for clean Olympic turnover.',
      },
      interactables,
    );

    // Inner 20kg bumper plate
    const plate20 = createPlateMesh(plate20Radius, 0.13, face20Mat);
    const base20 = new THREE.Vector3(side * 1.24, barCenterY, 0);
    plate20.position.copy(base20);
    group.add(plate20);
    explodableParts.push({
      object: plate20,
      basePos: base20.clone(),
      explodeOffset: new THREE.Vector3(side * 0.28, 0, 0),
    });
    registerPartMeta(
      plate20,
      {
        partName: '20 KG Calibrated Bumper',
        materialSpec: 'Shore 88A Virgin Rubber · Steel Hub',
        description: 'Dead-bounce calibrated competition plate accurate to +/- 10 grams.',
      },
      interactables,
    );

    // Outer 10kg bumper plate
    const plate10 = createPlateMesh(0.46, 0.095, face10Mat);
    const base10 = new THREE.Vector3(side * 1.38, barCenterY, 0);
    plate10.position.copy(base10);
    group.add(plate10);
    explodableParts.push({
      object: plate10,
      basePos: base10.clone(),
      explodeOffset: new THREE.Vector3(side * 0.54, 0, 0),
    });
    registerPartMeta(
      plate10,
      {
        partName: '10 KG Technical Plate',
        materialSpec: 'High-Density Elastomer · Chrome Core',
        description: 'Narrow-profile loading plate for progressive overload increments.',
      },
      interactables,
    );

    // Anodized locking collar
    const collarGroup = new THREE.Group();
    const collarBody = new THREE.Mesh(collarGeo, collarMat);
    const collarLatch = new THREE.Mesh(latchGeo, standMat);
    collarLatch.position.set(0, 0.09, 0);
    collarGroup.add(collarBody, collarLatch);
    const baseCollar = new THREE.Vector3(side * 1.5, barCenterY, 0);
    collarGroup.position.copy(baseCollar);
    group.add(collarGroup);
    explodableParts.push({
      object: collarGroup,
      basePos: baseCollar.clone(),
      explodeOffset: new THREE.Vector3(side * 0.78, 0, 0),
    });
    registerPartMeta(
      collarGroup,
      {
        partName: 'Quick-Lock Compression Collar',
        materialSpec: '6061-T6 Anodized Aluminum',
        description: 'Single-snap cam lever clamps plates securely under heavy drop loads.',
      },
      interactables,
    );
  }

  // Low-profile rubber floor plinth rails under the plates (grounded at y = 0)
  const railGeo = new THREE.BoxGeometry(0.45, 0.03, 0.9);
  disposables.push(railGeo);
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(railGeo, standMat);
    rail.position.set(side * 1.32, 0.015, 0);
    group.add(rail);
  }

  return {
    group,
    explodableParts,
    finishTargets,
    interactables,
    dispose: () => {
      for (const item of disposables) item.dispose();
    },
  };
}

/**
 * 2. Composite Competition Kettlebell (Lathe body + Tube handle + Collar + Base Badge)
 */
export function buildKettlebell(
  maxAnisotropy: number,
  finish: FinishId,
): EquipmentBuildResult {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const explodableParts: EquipmentBuildResult['explodableParts'] = [];
  const finishTargets: THREE.MeshStandardMaterial[] = [];
  const interactables: THREE.Object3D[] = [];

  const badgeTex = createKettlebellBadgeTexture('24 KG', '#EA580C', maxAnisotropy);
  disposables.push(badgeTex);

  const finishCfg = FINISH_CONFIGS[finish];

  // Powder-coated bell sphere
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e2026,
    metalness: 0.42,
    roughness: 0.68,
  });

  // Machined handle metal (responds to finish switcher)
  const handleMat = new THREE.MeshPhysicalMaterial({
    color: finishCfg.color,
    metalness: finishCfg.metalness,
    roughness: finishCfg.roughness,
    anisotropy: 0.6,
  });
  finishTargets.push(handleMat);

  // Brass/amber collar ring
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    metalness: 0.72,
    roughness: 0.25,
  });

  const badgeMat = new THREE.MeshStandardMaterial({
    map: badgeTex,
    roughness: 0.48,
    metalness: 0.2,
  });

  disposables.push(bodyMat, handleMat, collarMat, badgeMat);

  // 1. Lathe-sculpted bell body (flattened stable base at y = 0)
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.38, 0),
    new THREE.Vector2(0.42, 0.04),
    new THREE.Vector2(0.55, 0.24),
    new THREE.Vector2(0.58, 0.46),
    new THREE.Vector2(0.53, 0.68),
    new THREE.Vector2(0.4, 0.85),
    new THREE.Vector2(0.24, 0.94),
    new THREE.Vector2(0, 0.94),
  ];
  const bellGeo = new THREE.LatheGeometry(profile, 48);
  bellGeo.computeVertexNormals();
  const bellMesh = new THREE.Mesh(bellGeo, bodyMat);
  group.add(bellMesh);
  disposables.push(bellGeo);
  registerPartMeta(
    bellMesh,
    {
      partName: 'Competition Hollow-Core Bell',
      materialSpec: 'Single-Cast Ductile Steel · Matte Powdercoat',
      description: 'Uniform competition shell geometry with balanced center of mass.',
    },
    interactables,
  );

  // 2. Front embossed weight medallion
  const medallionGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.03, 36);
  medallionGeo.rotateX(Math.PI / 2);
  const medallion = new THREE.Mesh(medallionGeo, collarMat);
  medallion.position.set(0, 0.48, 0.56);
  group.add(medallion);

  const badgeDiscGeo = new THREE.CircleGeometry(0.175, 36);
  const badgeDisc = new THREE.Mesh(badgeDiscGeo, badgeMat);
  badgeDisc.position.set(0, 0.48, 0.578);
  group.add(badgeDisc);
  disposables.push(medallionGeo, badgeDiscGeo);
  explodableParts.push({
    object: medallion,
    basePos: medallion.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0, 0.22),
  });
  explodableParts.push({
    object: badgeDisc,
    basePos: badgeDisc.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0, 0.26),
  });

  // 3. Machined neck calibration ring
  const neckGeo = new THREE.TorusGeometry(0.24, 0.025, 16, 40);
  neckGeo.rotateX(Math.PI / 2);
  const neckMesh = new THREE.Mesh(neckGeo, collarMat);
  const neckBase = new THREE.Vector3(0, 0.94, 0);
  neckMesh.position.copy(neckBase);
  group.add(neckMesh);
  disposables.push(neckGeo);
  explodableParts.push({
    object: neckMesh,
    basePos: neckBase,
    explodeOffset: new THREE.Vector3(0, 0.22, 0),
  });

  // 4. Swept tubular steel handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.84, 0),
    new THREE.Vector3(-0.42, 1.12, 0),
    new THREE.Vector3(-0.32, 1.38, 0),
    new THREE.Vector3(0, 1.44, 0),
    new THREE.Vector3(0.32, 1.38, 0),
    new THREE.Vector3(0.42, 1.12, 0),
    new THREE.Vector3(0.34, 0.84, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 48, 0.072, 20, false);
  const handleMesh = new THREE.Mesh(handleGeo, handleMat);
  group.add(handleMesh);
  disposables.push(handleGeo);
  explodableParts.push({
    object: handleMesh,
    basePos: handleMesh.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.44, 0),
  });
  registerPartMeta(
    handleMesh,
    {
      partName: '33mm Uncoated Handle',
      materialSpec: 'CNC-Turned Raw Steel · Anti-Slip Finish',
      description: 'Window geometry eases wrist alignment during snatches and cleans.',
    },
    interactables,
  );

  // 5. Internal core balance plug (visible when exploded)
  const coreGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.28, 24);
  const coreMesh = new THREE.Mesh(coreGeo, handleMat);
  coreMesh.position.set(0, 0.92, 0);
  group.add(coreMesh);
  disposables.push(coreGeo);
  explodableParts.push({
    object: coreMesh,
    basePos: coreMesh.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.15, 0),
  });

  return {
    group,
    explodableParts,
    finishTargets,
    interactables,
    dispose: () => {
      for (const item of disposables) item.dispose();
    },
  };
}

/**
 * 3. Composite Hexagonal Pro Dumbbell (Contoured Lathe Handle + Beveled Hex Heads + End Caps)
 */
export function buildHexDumbbell(
  maxAnisotropy: number,
  finish: FinishId,
): EquipmentBuildResult {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const explodableParts: EquipmentBuildResult['explodableParts'] = [];
  const finishTargets: THREE.MeshStandardMaterial[] = [];
  const interactables: THREE.Object3D[] = [];

  const knurlMap = createKnurlTexture(maxAnisotropy);
  const capTex = createPlateFaceTexture('30 KG', '#EA580C', maxAnisotropy);
  disposables.push(knurlMap, capTex);

  const finishCfg = FINISH_CONFIGS[finish];

  const handleMat = new THREE.MeshPhysicalMaterial({
    color: finishCfg.color,
    metalness: finishCfg.metalness,
    roughness: finishCfg.roughness,
    bumpMap: knurlMap,
    bumpScale: 0.01,
    anisotropy: 0.7,
  });
  finishTargets.push(handleMat);

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x17181c,
    metalness: 0.05,
    roughness: 0.85,
  });

  const capMat = new THREE.MeshStandardMaterial({
    map: capTex,
    roughness: 0.45,
    metalness: 0.25,
  });

  const boltMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    metalness: 0.8,
    roughness: 0.22,
  });

  disposables.push(handleMat, rubberMat, capMat, boltMat);

  // Hex head circumradius = 0.44 -> flat-to-flat height is 0.44 * cos(30deg) = 0.381
  const hexRadius = 0.44;
  const centerY = hexRadius * Math.cos(Math.PI / 6);

  // 1. Ergonomic Contoured Handle (LatheGeometry rotated onto X axis)
  const handlePts: THREE.Vector2[] = [
    new THREE.Vector2(0.06, -0.58),
    new THREE.Vector2(0.085, -0.45),
    new THREE.Vector2(0.065, -0.35),
    new THREE.Vector2(0.082, -0.15),
    new THREE.Vector2(0.092, 0),
    new THREE.Vector2(0.082, 0.15),
    new THREE.Vector2(0.065, 0.35),
    new THREE.Vector2(0.085, 0.45),
    new THREE.Vector2(0.06, 0.58),
  ];
  const handleGeo = new THREE.LatheGeometry(handlePts, 32);
  handleGeo.rotateZ(Math.PI / 2);
  handleGeo.computeVertexNormals();
  const handleMesh = new THREE.Mesh(handleGeo, handleMat);
  handleMesh.position.set(0, centerY, 0);
  group.add(handleMesh);
  disposables.push(handleGeo);
  registerPartMeta(
    handleMesh,
    {
      partName: 'Contoured Ergonomic Shaft',
      materialSpec: '34mm Swelled Steel · Micro-Knurl',
      description: 'Tapered palm swell distributes grip load during heavy pressing.',
    },
    interactables,
  );

  // 2. Hexagonal beveled rubber heads
  const hexShape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * hexRadius;
    const y = Math.sin(angle) * hexRadius;
    if (i === 0) hexShape.moveTo(x, y);
    else hexShape.lineTo(x, y);
  }
  hexShape.closePath();

  const hexGeo = new THREE.ExtrudeGeometry(hexShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  hexGeo.rotateY(Math.PI / 2);
  hexGeo.center();

  const endCapGeo = new THREE.CircleGeometry(0.24, 32);
  const boltGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.04, 6);
  boltGeo.rotateZ(Math.PI / 2);
  disposables.push(hexGeo, endCapGeo, boltGeo);

  for (const side of [-1, 1]) {
    const head = new THREE.Mesh(hexGeo, rubberMat);
    const headBase = new THREE.Vector3(side * 0.62, centerY, 0);
    head.position.copy(headBase);
    group.add(head);
    explodableParts.push({
      object: head,
      basePos: headBase,
      explodeOffset: new THREE.Vector3(side * 0.36, 0, 0),
    });
    registerPartMeta(
      head,
      {
        partName: 'Anti-Roll Hex Head',
        materialSpec: 'Overmolded Cast Iron · Shock Elastomer',
        description: 'Six-sided flat geometry prevents floor rolling between supersets.',
      },
      interactables,
    );

    const cap = new THREE.Mesh(endCapGeo, capMat);
    cap.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
    const capBase = new THREE.Vector3(side * 0.83, centerY, 0);
    cap.position.copy(capBase);
    group.add(cap);
    explodableParts.push({
      object: cap,
      basePos: capBase,
      explodeOffset: new THREE.Vector3(side * 0.64, 0, 0),
    });

    const bolt = new THREE.Mesh(boltGeo, boltMat);
    const boltBase = new THREE.Vector3(side * 0.84, centerY, 0);
    bolt.position.copy(boltBase);
    group.add(bolt);
    explodableParts.push({
      object: bolt,
      basePos: boltBase,
      explodeOffset: new THREE.Vector3(side * 0.82, 0, 0),
    });
  }

  return {
    group,
    explodableParts,
    finishTargets,
    interactables,
    dispose: () => {
      for (const item of disposables) item.dispose();
    },
  };
}

/**
 * 4. Composite Gymnastic Rings & Suspension Rig
 */
export function buildGymnasticRings(
  maxAnisotropy: number,
  finish: FinishId,
): EquipmentBuildResult {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const explodableParts: EquipmentBuildResult['explodableParts'] = [];
  const finishTargets: THREE.MeshStandardMaterial[] = [];
  const interactables: THREE.Object3D[] = [];

  const woodMap = createMapleWoodTexture(maxAnisotropy);
  disposables.push(woodMap);

  const finishCfg = FINISH_CONFIGS[finish];

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodMap,
    roughness: 0.68,
    metalness: 0.02,
  });

  const rigMetalMat = new THREE.MeshPhysicalMaterial({
    color: finishCfg.color,
    metalness: finishCfg.metalness,
    roughness: finishCfg.roughness,
    anisotropy: 0.7,
  });
  finishTargets.push(rigMetalMat);

  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.88,
    metalness: 0.05,
  });

  const buckleMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    metalness: 0.75,
    roughness: 0.25,
  });

  disposables.push(woodMat, rigMetalMat, strapMat, buckleMat);

  // Base pedestal frame grounded at y = 0 + two upright posts + overhead beam
  const footGeo = new THREE.BoxGeometry(0.32, 0.04, 0.65);
  const uprightGeo = new THREE.BoxGeometry(0.08, 1.9, 0.08);
  const beamGeo = new THREE.BoxGeometry(1.75, 0.09, 0.1);
  const strapGeo = new THREE.BoxGeometry(0.055, 1.05, 0.012);
  const buckleGeo = new THREE.BoxGeometry(0.085, 0.075, 0.04);
  const ringGeo = new THREE.TorusGeometry(0.24, 0.042, 24, 56);
  disposables.push(footGeo, uprightGeo, beamGeo, strapGeo, buckleGeo, ringGeo);

  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(footGeo, rigMetalMat);
    foot.position.set(side * 0.78, 0.02, 0);
    group.add(foot);

    const upright = new THREE.Mesh(uprightGeo, rigMetalMat);
    upright.position.set(side * 0.78, 0.97, 0);
    group.add(upright);
  }

  const beam = new THREE.Mesh(beamGeo, rigMetalMat);
  const beamBase = new THREE.Vector3(0, 1.94, 0);
  beam.position.copy(beamBase);
  group.add(beam);
  explodableParts.push({
    object: beam,
    basePos: beamBase,
    explodeOffset: new THREE.Vector3(0, 0.25, 0),
  });
  registerPartMeta(
    beam,
    {
      partName: 'Structural Rig Crossbeam',
      materialSpec: '3mm Wall Box Steel · Gusseted',
      description: 'Zero-flex overhead mounting rail rated for dynamic kipping loads.',
    },
    interactables,
  );

  for (const side of [-1, 1]) {
    const xPos = side * 0.36;

    const strap = new THREE.Mesh(strapGeo, strapMat);
    const strapBase = new THREE.Vector3(xPos, 1.38, 0);
    strap.position.copy(strapBase);
    group.add(strap);

    const buckle = new THREE.Mesh(buckleGeo, buckleMat);
    const buckleBase = new THREE.Vector3(xPos, 1.15, 0.01);
    buckle.position.copy(buckleBase);
    group.add(buckle);
    explodableParts.push({
      object: buckle,
      basePos: buckleBase,
      explodeOffset: new THREE.Vector3(0, 0, 0.22),
    });
    registerPartMeta(
      buckle,
      {
        partName: 'Serrated Cam Buckle',
        materialSpec: 'Forged Alloy · 1,500 lb Load',
        description: 'Numbered webbing stops allow symmetric height changes in seconds.',
      },
      interactables,
    );

    const ring = new THREE.Mesh(ringGeo, woodMat);
    const ringBase = new THREE.Vector3(xPos, 0.64, 0);
    ring.position.copy(ringBase);
    group.add(ring);
    explodableParts.push({
      object: ring,
      basePos: ringBase,
      explodeOffset: new THREE.Vector3(side * 0.16, -0.22, 0),
    });
    registerPartMeta(
      ring,
      {
        partName: '32mm Laminated Birch/Maple Ring',
        materialSpec: 'Kiln-Dried Hardwood · Natural Grain',
        description: 'Sweat-absorbent open wood grain holds chalk better than polymer.',
      },
      interactables,
    );
  }

  return {
    group,
    explodableParts,
    finishTargets,
    interactables,
    dispose: () => {
      for (const item of disposables) item.dispose();
    },
  };
}
