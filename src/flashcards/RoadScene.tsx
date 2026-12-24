import { useEffect, useRef } from 'react';
import { DIGITS, GATE, PALETTES, WALKER_COLORS, WALKER_FRAMES, WALKER_STAND } from './sprites';
import { CARDS_PER_LEVEL, type Stage } from './types';

// A small pseudo-3D road. The canvas is 320 x 160 and scaled up with crisp pixels.
// Distances along the road are in "cards": every level is CARDS_PER_LEVEL long,
// with a numbered gate where it starts and a flag at the very end.

const W = 320;
const H = 160;
const HORIZON = 56;
const WALKER_Y = 134; // screen row of the walker's feet
const WALKER_DEPTH = 3; // how far in front of the camera the walker stands
const K = (WALKER_Y - HORIZON) * WALKER_DEPTH;
const ROAD_HALF = 58; // half the road's width at the walker's row
const FAR = 60;

interface Props {
  /** Stage of each level, in order. */
  stages: Stage[];
  /** Where the walker should be: (level - 1) * 5 + cards answered. */
  position: number;
  /** Levels passed so far (colours the gates). */
  passed: number;
}

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

function drawScene(ctx: CanvasRenderingContext2D, stages: Stage[], passed: number, pos: number, frame: number, blink: boolean) {
  const total = stages.length * CARDS_PER_LEVEL;
  const camZ = pos - WALKER_DEPTH;
  const stageAt = (z: number): Stage =>
    stages[Math.max(0, Math.min(stages.length - 1, Math.floor(z / CARDS_PER_LEVEL)))] ?? 'easy';
  const here = PALETTES[stageAt(pos)];
  const curve = 105 * Math.sin(camZ * 0.08 + 1.1) + 22 * Math.sin(camZ * 0.23);
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  };
  /** Road centre on a screen row: the bend grows towards the horizon. */
  const centre = (y: number) => {
    const t = 1 - (y - HORIZON) / (H - HORIZON);
    return W / 2 + curve * t * t;
  };
  /** Screen row, road centre and scale (1 at the walker) for a point on the road. */
  const project = (z: number) => {
    const d = z - camZ;
    if (d < 1.6 || d > FAR) return null;
    const y = HORIZON + K / d;
    return { y, x: centre(y), s: WALKER_DEPTH / d };
  };

  // ---- sky ----
  const bandH = HORIZON / 4;
  here.sky.forEach((color, i) => rect(0, i * bandH, W, bandH + 1, color));
  if (here.stars) {
    for (let i = 0; i < 40; i += 1) rect(hash(i) * W, hash(i + 99) * (HORIZON - 8), 1, 1, i % 5 === 0 ? '#ffffff' : '#9aa3dd');
  }
  const sunX = W * 0.72 - curve * 0.15;
  for (let dy = -7; dy <= 7; dy += 1) {
    const half = Math.round(Math.sqrt(49 - dy * dy));
    rect(sunX - half, 20 + dy, half * 2, 1, here.sun);
  }
  for (let x = 0; x < W; x += 1) {
    const u = x + curve * 0.5 + 400;
    const h = Math.round(9 + 6 * Math.sin(u * 0.045) + 4 * Math.sin(u * 0.11 + 2) + 2 * Math.sin(u * 0.29));
    rect(x, HORIZON - h, 1, h, here.hills);
    if (here.hillCap && h > 12) rect(x, HORIZON - h, 1, h - 12, here.hillCap);
  }

  // ---- ground and road, one screen row at a time ----
  for (let y = HORIZON; y < H; y += 1) {
    const d = K / (y - HORIZON + 0.5);
    const z = camZ + d;
    const p = PALETTES[stageAt(z)];
    const far = d > 40;
    const band = far ? 0 : Math.floor(z * 2) & 1;
    rect(0, y, W, 1, p.grass[band]);
    if (z > total + 0.6) continue; // the road stops just past the goal
    const cx = centre(y);
    const hw = (ROAD_HALF * (y - HORIZON + 0.5)) / (WALKER_Y - HORIZON);
    const edge = Math.max(1, hw * 0.09);
    rect(cx - hw - edge, y, edge, 1, p.rumble[far ? 0 : Math.floor(z * 4) & 1]);
    rect(cx + hw, y, edge, 1, p.rumble[far ? 0 : Math.floor(z * 4) & 1]);
    rect(cx - hw, y, hw * 2, 1, p.road[band]);
    if (!far && (Math.floor(z * 2) & 1) === 0) rect(cx - Math.max(0.5, hw * 0.025), y, Math.max(1, hw * 0.05), 1, p.line);
  }

  // ---- things standing on the road, far to near ----
  const digits = (text: string, cx: number, top: number, px: number, color: string) => {
    const width = text.length * 4 * px - px;
    [...text].forEach((ch, i) => {
      (DIGITS[ch] ?? []).forEach((row, ry) => {
        [...row].forEach((on, rx) => {
          if (on === '1') rect(cx - width / 2 + (i * 4 + rx) * px, top + ry * px, px, px, color);
        });
      });
    });
  };

  const gate = (level: number, at: { x: number; y: number; s: number }) => {
    const c = level <= passed ? GATE.passed : level === passed + 1 ? GATE.current : GATE.locked;
    const hw = ROAD_HALF * at.s * 1.12;
    // Taller than the camera-to-horizon gap, so a banner never hides the road ahead.
    const height = 114 * at.s;
    const post = Math.max(1, 5 * at.s);
    const banner = Math.max(5, 28 * at.s);
    rect(at.x - hw - post, at.y - height, post, height, c.post);
    rect(at.x + hw, at.y - height, post, height, c.post);
    rect(at.x - hw - post, at.y - height, hw * 2 + post * 2, banner, c.banner);
    if (banner >= 7) {
      const px = Math.max(1, Math.floor((banner - 2) / 5.5));
      digits(String(level), at.x, at.y - height + (banner - 5 * px) / 2, px, c.ink);
    }
  };

  const flag = (at: { x: number; y: number; s: number }) => {
    const height = Math.max(12, 120 * at.s);
    const pole = Math.max(1, 4 * at.s);
    const cell = Math.max(2, Math.round(9 * at.s));
    rect(at.x - pole / 2, at.y - height, pole, height, '#161a2e');
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        rect(at.x + pole / 2 + c * cell, at.y - height + r * cell, cell, cell, (r + c) % 2 === 0 ? '#161a2e' : '#ffffff');
      }
    }
  };

  const tree = (n: number, at: { x: number; y: number; s: number }, p: (typeof PALETTES)[Stage]) => {
    const side = n % 2 === 0 ? -1 : 1;
    const x = at.x + side * (ROAD_HALF * 1.45 + 26 * hash(n) + 6) * at.s;
    const size = (0.75 + 0.6 * hash(n + 50)) * at.s;
    rect(x - 2 * size, at.y - 12 * size, 4 * size, 12 * size, p.trunk);
    rect(x - 13 * size, at.y - 26 * size, 26 * size, 15 * size, p.tree[0]);
    rect(x - 9 * size, at.y - 38 * size, 18 * size, 13 * size, p.tree[1]);
    rect(x - 5 * size, at.y - 47 * size, 10 * size, 10 * size, p.tree[0]);
  };

  type Thing = { z: number; draw: () => void };
  const things: Thing[] = [];
  const firstZ = Math.ceil(camZ + 1.6);
  for (let z = firstZ; z <= Math.min(total, camZ + FAR); z += 1) {
    if (z < 0) continue;
    const at = project(z);
    if (!at) continue;
    if (z === total) things.push({ z, draw: () => flag(at) });
    else if (z % CARDS_PER_LEVEL === 0) things.push({ z, draw: () => gate(z / CARDS_PER_LEVEL + 1, at) });
    else {
      // a spot on the road for each card
      const hw = ROAD_HALF * at.s * 0.34;
      things.push({ z, draw: () => rect(at.x - hw, at.y - Math.max(1, 3 * at.s), hw * 2, Math.max(1, 3 * at.s), PALETTES[stageAt(z)].line) });
    }
  }
  for (let n = Math.floor((camZ + 1.6) / 1.3); n * 1.3 + 0.65 < camZ + 34; n += 1) {
    const z = n * 1.3 + 0.65;
    const at = project(z);
    if (at) things.push({ z, draw: () => tree(n, at, PALETTES[stageAt(z)]) });
  }
  // The goal is always in sight, however far away it is.
  if (total - camZ > FAR) things.push({ z: Infinity, draw: () => flag({ x: centre(HORIZON), y: HORIZON + 1, s: 0 }) });

  things.push({
    z: pos,
    draw: () => {
      const x = centre(WALKER_Y);
      rect(x - 13, WALKER_Y - 2, 26, 4, 'rgba(10, 14, 30, 0.28)');
      if (blink) return;
      const rows = WALKER_FRAMES[frame];
      const bob = frame === WALKER_STAND || frame === 3 ? 0 : -1;
      rows.forEach((row, ry) => {
        [...row].forEach((ch, rx) => {
          if (ch !== '.') rect(x - 16 + rx * 2, WALKER_Y - rows.length * 2 + ry * 2 + bob, 2, 2, WALKER_COLORS[ch]);
        });
      });
    },
  });

  things.sort((a, b) => b.z - a.z).forEach((t) => t.draw());
}

export default function RoadScene({ stages, position, passed }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posRef = useRef(position);
  const latest = useRef({ stages, passed });
  latest.current = { stages, passed };

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const paint = (frame: number, blink: boolean) =>
      drawScene(ctx, latest.current.stages, latest.current.passed, posRef.current, frame, blink);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || Math.abs(position - posRef.current) < 0.01) {
      posRef.current = position;
      paint(WALKER_STAND, false);
      return;
    }

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const gap = position - posRef.current;
      const back = gap < 0;
      // Forward at walking pace; back to the start of the level in a hurry.
      const speed = back ? Math.max(6, -gap * 3) : Math.max(1.6, gap * 1.2);
      const step = Math.sign(gap) * Math.min(Math.abs(gap), speed * dt);
      posRef.current += step;
      if (Math.abs(position - posRef.current) < 0.005) {
        posRef.current = position;
        paint(WALKER_STAND, false);
        return;
      }
      paint(Math.floor(now / (back ? 70 : 150)) % 4, back && Math.floor(now / 90) % 2 === 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [position, passed, stages]);

  return <canvas ref={canvasRef} className="road-canvas" width={W} height={H} aria-hidden="true" />;
}
