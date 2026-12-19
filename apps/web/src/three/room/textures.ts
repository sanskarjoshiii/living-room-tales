import {
  CanvasTexture,
  ClampToEdgeWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three';

/**
 * Procedural canvas textures. All tile in WORLD units (the doc comment on each says how
 * many metres one tile covers) and draw from a seeded RNG, so the room looks identical on
 * every run and every device. No external image downloads.
 */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  return [canvas, ctx];
}

function finish(canvas: HTMLCanvasElement, repeat: boolean, color = true): CanvasTexture {
  const tex = new CanvasTexture(canvas);
  if (color) tex.colorSpace = SRGBColorSpace;
  if (repeat) {
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.anisotropy = 4;
  } else {
    tex.wrapS = ClampToEdgeWrapping;
    tex.wrapT = ClampToEdgeWrapping;
    tex.minFilter = LinearFilter;
    tex.generateMipmaps = false;
  }
  tex.needsUpdate = true;
  return tex;
}

/** One tile = 2 m × 2 m: ten 0.2 m planks running along +x, staggered butt joints. Tiles seamlessly. */
export function createWoodFloorTexture(): CanvasTexture {
  const S = 1024;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = mulberry32(7301);
  const rows = 10;
  const rowH = S / rows;
  const tones = ['#7a4a2b', '#6e4227', '#84512f', '#74472a', '#6a3f25', '#7d4d2d'];

  const drawPlank = (x0: number, y0: number, len: number, base: string, seed: number) => {
    const pr = mulberry32(seed);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, len, rowH);
    ctx.clip();
    ctx.fillStyle = base;
    ctx.fillRect(x0, y0, len, rowH);
    for (let g = 0; g < 26; g += 1) {
      const gy = y0 + pr() * rowH;
      ctx.strokeStyle = pr() > 0.5 ? 'rgba(255, 214, 160, 0.07)' : 'rgba(30, 14, 6, 0.12)';
      ctx.lineWidth = 0.6 + pr() * 1.6;
      ctx.beginPath();
      const phase = pr() * 6;
      const amp = 0.8 + pr() * 2.2;
      for (let gx = x0; gx <= x0 + len; gx += 16) {
        const yy = gy + Math.sin((gx - x0) * 0.012 + phase) * amp;
        if (gx === x0) ctx.moveTo(gx, yy);
        else ctx.lineTo(gx, yy);
      }
      ctx.stroke();
    }
    if (pr() > 0.72) {
      const kx = x0 + 60 + pr() * (len - 120);
      const ky = y0 + rowH * (0.3 + pr() * 0.4);
      const grad = ctx.createRadialGradient(kx, ky, 1, kx, ky, 13);
      grad.addColorStop(0, 'rgba(36, 18, 8, 0.78)');
      grad.addColorStop(0.55, 'rgba(58, 30, 14, 0.4)');
      grad.addColorStop(1, 'rgba(58, 30, 14, 0)');
      ctx.fillStyle = grad;
      ctx.translate(kx, ky);
      ctx.scale(1.7, 0.8);
      ctx.translate(-kx, -ky);
      ctx.fillRect(kx - 16, ky - 16, 32, 32);
    }
    ctx.restore();
    // butt joint + bevel
    ctx.fillStyle = 'rgba(14, 6, 2, 0.62)';
    ctx.fillRect(x0, y0, 2.4, rowH);
    ctx.fillStyle = 'rgba(255, 220, 170, 0.1)';
    ctx.fillRect(x0 + 2.4, y0, 1.2, rowH);
  };

  for (let r = 0; r < rows; r += 1) {
    // Planks cover [-offset, S - offset) exactly, and each is also drawn one tile to the
    // right, so the row wraps with no visible seam.
    const offset = Math.floor(rand() * 400);
    const y0 = r * rowH;
    let x = -offset;
    while (x < S - offset) {
      const remaining = S - offset - x;
      let len = 380 + Math.floor(rand() * 420);
      if (remaining - len < 300) len = remaining;
      const base = tones[Math.floor(rand() * tones.length)] ?? '#74472a';
      const seed = Math.floor(rand() * 1e9);
      drawPlank(x, y0, len, base, seed);
      drawPlank(x + S, y0, len, base, seed);
      x += len;
    }
    ctx.fillStyle = 'rgba(14, 6, 2, 0.62)';
    ctx.fillRect(0, y0, S, 2.4);
    ctx.fillStyle = 'rgba(255, 220, 170, 0.09)';
    ctx.fillRect(0, y0 + 2.4, S, 1.2);
  }
  return finish(canvas, true);
}

/** One tile = 2 m × 2 m of hand-trowelled plaster: broad mottling, no fine noise. */
export function createPlasterWallTexture(base = '#a8896a'): CanvasTexture {
  const S = 512;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = mulberry32(1181);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  // Large soft trowel sweeps (drawn wrapped so the tile seams vanish)
  for (let i = 0; i < 70; i += 1) {
    const x = rand() * S;
    const y = rand() * S;
    const r = 40 + rand() * 120;
    const dark = rand() > 0.5;
    for (const ox of [-S, 0, S]) {
      for (const oy of [-S, 0, S]) {
        const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        g.addColorStop(0, dark ? 'rgba(60, 38, 22, 0.075)' : 'rgba(255, 236, 200, 0.06)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
  }
  // A few hairline trowel ridges
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i += 1) {
    const x = rand() * S;
    const y = rand() * S;
    const len = 30 + rand() * 90;
    const a = -0.35 + rand() * 0.7;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(255, 240, 215, 0.05)' : 'rgba(50, 30, 18, 0.06)';
    ctx.lineWidth = 1 + rand() * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  return finish(canvas, true);
}

/** One tile = 2 m × 2 m of rubble-stone masonry (fireplace surround). */
export function createStoneTexture(): CanvasTexture {
  const S = 512;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = mulberry32(5521);
  ctx.fillStyle = '#2b2622'; // mortar
  ctx.fillRect(0, 0, S, S);
  const courses = 8;
  const courseH = S / courses;
  const stones = ['#8a8178', '#7b726a', '#938a7f', '#6f6760', '#85796c', '#9a9084'];
  for (let c = 0; c < courses; c += 1) {
    let x = -rand() * 60;
    while (x < S) {
      const w = 56 + rand() * 70;
      const y = c * courseH + 2.5;
      const h = courseH - 5 - rand() * 3;
      const tone = stones[Math.floor(rand() * stones.length)] ?? '#8a8178';
      const rx = 7;
      ctx.beginPath();
      ctx.roundRect(x + 2.5, y, w - 5, h, rx);
      ctx.fillStyle = tone;
      ctx.fill();
      // top-lit bevel + lower shade
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, 'rgba(255, 244, 225, 0.2)');
      g.addColorStop(0.35, 'rgba(255, 244, 225, 0)');
      g.addColorStop(1, 'rgba(20, 12, 8, 0.32)');
      ctx.fillStyle = g;
      ctx.fill();
      // pitted speckle
      for (let s = 0; s < 18; s += 1) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 245, 230, 0.12)' : 'rgba(20, 14, 10, 0.18)';
        ctx.fillRect(x + 5 + rand() * (w - 10), y + 3 + rand() * (h - 6), 1.6, 1.6);
      }
      x += w;
    }
  }
  return finish(canvas, true);
}

/** Tartan throw: warm red/cream/forest windowpane check on a wool twill. 1 tile = 0.5 m. */
export function createTartanTexture(): CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#9b2c2c';
  ctx.fillRect(0, 0, S, S);
  const band = (pos: number, size: number, color: string, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(pos, 0, size, S);
    ctx.fillRect(0, pos, S, size);
  };
  band(32, 64, '#1f4a3a', 0.78);
  band(160, 64, '#1f4a3a', 0.78);
  band(8, 6, '#f1e3c4', 0.9);
  band(120, 6, '#f1e3c4', 0.9);
  band(18, 3, '#e8b84a', 0.9);
  // crossings darken like real woven tartan
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#10201a';
  for (const a of [32, 160]) for (const b of [32, 160]) ctx.fillRect(a, b, 64, 64);
  ctx.globalAlpha = 1;
  // twill diagonal
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.lineWidth = 1;
  for (let i = -S; i < S * 2; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + S, S);
    ctx.stroke();
  }
  return finish(canvas, true);
}

/** Frost creeping in from the pane edges, with a clear centre. Alpha-only on pale blue. */
export function createFrostTexture(): CanvasTexture {
  const W = 512;
  const H = 512;
  const [canvas, ctx] = makeCanvas(W, H);
  const rand = mulberry32(88);
  ctx.clearRect(0, 0, W, H);

  // Edge fog: four soft gradients
  const edge = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(226, 240, 255, 0.62)');
    g.addColorStop(1, 'rgba(226, 240, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };
  edge(0, 0, 0, 150, 0, 0, W, 150);
  edge(0, H, 0, H - 190, 0, H - 190, W, 190);
  edge(0, 0, 130, 0, 0, 0, 130, H);
  edge(W, 0, W - 130, 0, W - 130, 0, 130, H);

  // Fern-like ice crystals grown from the edges
  ctx.lineCap = 'round';
  const crystal = (x: number, y: number, angle: number, len: number, depth: number) => {
    if (depth > 3 || len < 6) return;
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len;
    ctx.strokeStyle = `rgba(240, 249, 255, ${0.55 - depth * 0.1})`;
    ctx.lineWidth = Math.max(0.6, 2.2 - depth * 0.5);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    for (let k = 1; k <= 3; k += 1) {
      const t = k / 4;
      const px = x + (ex - x) * t;
      const py = y + (ey - y) * t;
      crystal(px, py, angle + 0.8 + rand() * 0.25, len * 0.42, depth + 1);
      crystal(px, py, angle - 0.8 - rand() * 0.25, len * 0.42, depth + 1);
    }
  };
  for (let i = 0; i < 16; i += 1) {
    crystal(rand() * W, 0, Math.PI / 2 + (rand() - 0.5) * 0.9, 40 + rand() * 60, 0);
    crystal(rand() * W, H, -Math.PI / 2 + (rand() - 0.5) * 0.9, 50 + rand() * 90, 0);
  }
  for (let i = 0; i < 8; i += 1) {
    crystal(0, rand() * H, (rand() - 0.5) * 0.9, 30 + rand() * 50, 0);
    crystal(W, rand() * H, Math.PI + (rand() - 0.5) * 0.9, 30 + rand() * 50, 0);
  }
  return finish(canvas, false);
}

/** Night sky for outside the window: deep blue gradient, stars, a soft moon. */
export function createNightSkyTexture(): CanvasTexture {
  const W = 1024;
  const H = 512;
  const [canvas, ctx] = makeCanvas(W, H);
  const rand = mulberry32(404);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#070d1f');
  g.addColorStop(0.55, '#10234a');
  g.addColorStop(1, '#2b4577');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 230; i += 1) {
    const y = rand() * H * 0.78;
    const a = 0.25 + rand() * 0.75;
    const r = rand() > 0.94 ? 1.9 : rand() > 0.6 ? 1.2 : 0.7;
    ctx.fillStyle = `rgba(235, 242, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(rand() * W, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // moon with halo
  const mx = 640;
  const my = 130;
  const halo = ctx.createRadialGradient(mx, my, 6, mx, my, 120);
  halo.addColorStop(0, 'rgba(210, 226, 255, 0.55)');
  halo.addColorStop(1, 'rgba(210, 226, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 120, my - 120, 240, 240);
  ctx.fillStyle = '#eef3ff';
  ctx.beginPath();
  ctx.arc(mx, my, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(150, 170, 205, 0.35)';
  for (const [dx, dy, r] of [[-8, -6, 6], [9, 5, 8], [-4, 11, 4]] as const) {
    ctx.beginPath();
    ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(canvas, false);
}

/**
 * Moonlight falling through the window: a skewed 2×2 pane pattern. Used on a floor decal
 * (additive). Greyscale alpha, tinted by the material colour.
 */
export function createMoonPoolTexture(): CanvasTexture {
  const S = 512;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, S, S);
  const pane = (x: number, y: number, w: number, h: number) => {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  };
  const gap = 20;
  const cell = (S - gap * 3) / 2;
  for (let i = 0; i < 2; i += 1) {
    for (let j = 0; j < 2; j += 1) pane(gap + i * (cell + gap), gap + j * (cell + gap), cell, cell);
  }
  // blur the edges softly
  ctx.filter = 'blur(7px)';
  ctx.drawImage(canvas, 0, 0);
  ctx.filter = 'none';
  return finish(canvas, false, false);
}

/** Round rangoli: concentric petals + dots in marigold / vermilion / white / teal. */
export function createRangoliTexture(): CanvasTexture {
  const S = 512;
  const [canvas, ctx] = makeCanvas(S, S);
  const c = S / 2;
  ctx.clearRect(0, 0, S, S);
  const colors = ['#f59e0b', '#dc2626', '#f8fafc', '#0f766e', '#f97316', '#7c3aed'];

  const dots = (r: number, n: number, size: number, color: string, offset = 0) => {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + offset;
      ctx.beginPath();
      ctx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const petals = (r0: number, r1: number, n: number, color: string, width: number) => {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(r0, 0);
      ctx.quadraticCurveTo((r0 + r1) / 2, -width, r1, 0);
      ctx.quadraticCurveTo((r0 + r1) / 2, width, r0, 0);
      ctx.fill();
      ctx.restore();
    }
  };

  ctx.fillStyle = 'rgba(248, 250, 252, 0.95)';
  ctx.beginPath();
  ctx.arc(c, c, 242, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.arc(c, c, 232, 0, Math.PI * 2);
  ctx.fill();
  dots(222, 72, 4.2, '#f8fafc');
  petals(150, 226, 16, colors[0] ?? '#f59e0b', 24);
  petals(158, 214, 16, colors[3] ?? '#0f766e', 12);
  dots(176, 16, 5, '#f8fafc', Math.PI / 16);
  petals(76, 150, 12, colors[1] ?? '#dc2626', 22);
  petals(86, 136, 12, colors[2] ?? '#f8fafc', 11);
  dots(118, 12, 6, colors[0] ?? '#f59e0b', Math.PI / 12);
  petals(26, 76, 8, colors[4] ?? '#f97316', 16);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(c, c, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors[1] ?? '#dc2626';
  ctx.beginPath();
  ctx.arc(c, c, 13, 0, Math.PI * 2);
  ctx.fill();
  return finish(canvas, false);
}

/** Soft radial blob used for contact shadows and light glows. Alpha-only white→transparent. */
export function createSoftBlobTexture(): CanvasTexture {
  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  return finish(canvas, false, false);
}

/** Dark bark/ember log texture, 1 tile = 0.5 m. */
export function createBarkTexture(): CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = mulberry32(31);
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i += 1) {
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(20, 10, 4, 0.5)' : 'rgba(150, 100, 60, 0.18)';
    ctx.lineWidth = 1 + rand() * 3;
    ctx.beginPath();
    const x = rand() * S;
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 8, S * 0.3, x - 8, S * 0.7, x + (rand() - 0.5) * 10, S);
    ctx.stroke();
  }
  return finish(canvas, true);
}
