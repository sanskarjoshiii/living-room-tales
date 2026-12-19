import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/**
 * Generates subtle procedural canvas textures for a warm, tactile living room
 * with zero external image downloads.
 */
export function createWoodFloorTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const plankColors = ['#5b3722', '#643c26', '#52311e', '#5f3924'];
    const rows = 8;
    const rowH = canvas.height / rows;

    for (let r = 0; r < rows; r += 1) {
      ctx.fillStyle = plankColors[r % plankColors.length] ?? '#5b3722';
      ctx.fillRect(0, r * rowH, canvas.width, rowH);

      // Subtle wood grain lines
      ctx.fillStyle = 'rgba(255, 224, 185, 0.035)';
      for (let g = 0; g < 18; g += 1) {
        const gy = r * rowH + ((g * 19 + r * 7) % rowH);
        ctx.fillRect(0, gy, canvas.width, 1.5);
      }

      // Plank seams
      ctx.fillStyle = 'rgba(20, 10, 6, 0.34)';
      ctx.fillRect(0, r * rowH, canvas.width, 2);
      const splitX = ((r * 197 + 90) % (canvas.width - 60)) + 30;
      ctx.fillRect(splitX, r * rowH, 2, rowH);
    }
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createPlasterWallTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep warm muted teal-slate reminiscent of cosy Indian living rooms
    ctx.fillStyle = '#334d4d';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic plaster speckle (deterministic)
    let seed = 9182;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 4200; i += 1) {
      const x = rand() * 256;
      const y = rand() * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 240, 210, 0.028)' : 'rgba(10, 18, 18, 0.038)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createSofaFabricTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#924433';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const even = ((x + y) / 2) % 2 === 0;
        ctx.fillStyle = even ? 'rgba(255, 232, 210, 0.04)' : 'rgba(30, 12, 8, 0.075)';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createWovenRugTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = 256;
    const cy = 256;
    const rings: Array<[string, number]> = [
      ['#7e2d34', 256],
      ['#d69b4e', 236],
      ['#7e2d34', 224],
      ['#e9dcc0', 178],
      ['#245c5e', 166],
      ['#d69b4e', 92],
      ['#7e2d34', 76],
    ];
    for (const [color, r] of rings) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle rangoli-inspired woven dots along outer cream border
    ctx.fillStyle = '#f3e8d0';
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 200, cy + Math.sin(a) * 200, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
