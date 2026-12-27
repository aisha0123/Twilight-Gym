import * as THREE from 'three';

/**
 * Generates a diamond knurling bump/roughness texture for steel barbell & dumbbell handles.
 */
export function createKnurlTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const step = 8;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      ctx.fillStyle = '#d4d4d8';
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y);
      ctx.lineTo(x + step, y + step / 2);
      ctx.lineTo(x + step / 2, y + step);
      ctx.lineTo(x, y + step / 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 4);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Generates a radial bumper plate face texture with weight markings and concentric ribs.
 */
export function createPlateFaceTexture(
  weightLabel: string,
  accentHex: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#18191c';
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric lathe grooves
  for (let r = 60; r < 246; r += 6) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 18 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Outer calibrated accent ring
  ctx.beginPath();
  ctx.arc(cx, cy, 212, 0, Math.PI * 2);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.stroke();

  // Inner metallic ring border
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.strokeStyle = '#52525b';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Typography on top and bottom of plate
  ctx.save();
  ctx.fillStyle = '#e4e4e7';
  ctx.font = '700 44px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(weightLabel, cx, cy - 146);

  ctx.fillStyle = accentHex;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('CALIBRATED', cx, cy + 146);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Generates an embossed kettlebell weight badge texture.
 */
export function createKettlebellBadgeTexture(
  weightLabel: string,
  accentHex: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#1f2024';
  ctx.fillRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = '#f4f4f5';
  ctx.font = '700 58px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(weightLabel, cx, cy - 10);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('IRON-CAST', cx, cy + 38);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Generates a natural maple wood grain texture for gymnastic rings.
 */
export function createMapleWoodTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c99e6b';
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 65; i++) {
    const y = (i / 65) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= width; x += 32) {
      const wave = Math.sin(x * 0.02 + i * 0.6) * 4;
      ctx.lineTo(x, y + wave);
    }
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(120, 74, 34, 0.25)' : 'rgba(244, 214, 174, 0.2)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Generates a speckled architectural rubber floor / turf disc texture.
 */
export function createGymFloorTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#121419';
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Rubber vulcanized micro-flecks (deterministic pattern)
  for (let i = 0; i < 900; i++) {
    const px = ((i * 73) % size);
    const py = ((i * 137) % size);
    ctx.fillStyle = i % 4 === 0 ? 'rgba(234, 88, 12, 0.14)' : 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(px, py, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Generates a soft radial contact shadow alpha texture.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    10,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}
