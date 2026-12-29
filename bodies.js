// Boxes and balls that fall over. World units, y grows downward, the ground is y = 0.
// Everything stands still until something disturbs it, so a tower is as steady as it looks.
const TICK = 1 / 120, ROUNDS = 10, PULL = 15;

export function makeWorld({ gravity = PULL, hit = () => {} } = {}) {
  let list = [], awake = false, spare = 0, still = 0;
  const box = (x, y, w, h, o = {}) => add({ x, y, w, h, m: w * h * (o.dense || 1), ...o });
  const ball = (x, y, r, o = {}) => add({ x, y, r, m: Math.PI * r * r * (o.dense || 1), ...o });
  function add(b) {
    Object.assign(b, { a: b.a || 0, vx: b.vx || 0, vy: b.vy || 0, va: b.va || 0 });
    const I = b.r ? b.m * b.r * b.r / 2 : b.m * (b.w * b.w + b.h * b.h) / 12; b.im = 1 / b.m; b.ii = 1 / I;
    b.reach = b.r || Math.hypot(b.w, b.h) / 2; shape(b); list.push(b); return b;
  }
  function shape(b) {
    if (b.r) return; const c = Math.cos(b.a), s = Math.sin(b.a), x = b.w / 2, y = b.h / 2;
    b.pts = [[-x, -y], [x, -y], [x, y], [-x, y]].map(([p, q]) => [b.x + p * c - q * s, b.y + p * s + q * c]);
    b.nor = [[s, -c], [c, s], [-s, c], [-c, -s]];        // outward, one for the edge after each corner
  }
  // Contacts: n points from a to b.
  const ground = b => {
    if (b.r) return b.y + b.r > 0 ? [{ x: b.x, y: 0, nx: 0, ny: -1, d: b.y + b.r }] : [];
    return b.pts.filter(p => p[1] > 0).map(p => ({ x: p[0], y: p[1], nx: 0, ny: -1, d: p[1] }));
  };
  function deepest(a, b) {                                // the side of a that b is least far through
    let best = -1e9, side = 0;
    for (let i = 0; i < 4; i++) { const [nx, ny] = a.nor[i], [px, py] = a.pts[i]; let low = 1e9; for (const q of b.pts) low = Math.min(low, (q[0] - px) * nx + (q[1] - py) * ny); if (low > best) { best = low; side = i; } }
    return [best, side];
  }
  function touch(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, far = a.reach + b.reach;
    if (dx * dx + dy * dy > far * far) return [];
    if (a.r && b.r) { const d = Math.hypot(dx, dy) || 1e-6; return [{ x: a.x + dx / d * a.r, y: a.y + dy / d * a.r, nx: dx / d, ny: dy / d, d: far - d }]; }
    if (a.r) return touch(b, a).map(c => ({ ...c, nx: -c.nx, ny: -c.ny }));
    if (b.r) {
      const c = Math.cos(a.a), s = Math.sin(a.a), lx = dx * c + dy * s, ly = -dx * s + dy * c, hx = a.w / 2, hy = a.h / 2;
      let px = Math.max(-hx, Math.min(hx, lx)), py = Math.max(-hy, Math.min(hy, ly)), nx = lx - px, ny = ly - py, d = Math.hypot(nx, ny);
      if (d > b.r) return [];
      if (d < 1e-6) { if (hx - Math.abs(lx) < hy - Math.abs(ly)) { nx = Math.sign(lx) || 1; ny = 0; d = -(hx - Math.abs(lx)); } else { nx = 0; ny = Math.sign(ly) || 1; d = -(hy - Math.abs(ly)); } } else { nx /= d; ny /= d; }
      return [{ x: a.x + px * c - py * s, y: a.y + px * s + py * c, nx: nx * c - ny * s, ny: nx * s + ny * c, d: b.r - d }];
    }
    const [da, ia] = deepest(a, b); if (da > 0) return []; const [db, ib] = deepest(b, a); if (db > 0) return [];
    const flip = db > da + 0.002, A = flip ? b : a, B = flip ? a : b, i = flip ? ib : ia, [nx, ny] = A.nor[i], p = A.pts[i], q = A.pts[(i + 1) % 4];
    let into = 0, low = 1e9; B.nor.forEach((n, k) => { const v = n[0] * nx + n[1] * ny; if (v < low) { low = v; into = k; } });
    let seg = [B.pts[into], B.pts[(into + 1) % 4]];
    const tx = q[0] - p[0], ty = q[1] - p[1], cut = (o, x, y) => { const e = seg.map(v => (v[0] - o[0]) * x + (v[1] - o[1]) * y), out = []; if (e[0] >= 0) out.push(seg[0]); if (e[1] >= 0) out.push(seg[1]); if (e[0] * e[1] < 0) { const t = e[0] / (e[0] - e[1]); out.push([seg[0][0] + (seg[1][0] - seg[0][0]) * t, seg[0][1] + (seg[1][1] - seg[0][1]) * t]); } seg = out; };
    cut(p, tx, ty); if (seg.length) cut(q, -tx, -ty);
    const s = flip ? -1 : 1;
    return seg.map(v => ({ x: v[0], y: v[1], nx: nx * s, ny: ny * s, d: -((v[0] - p[0]) * nx + (v[1] - p[1]) * ny) })).filter(c => c.d > 0);
  }
  const FIXED = { im: 0, ii: 0, vx: 0, vy: 0, va: 0, x: 0, y: 0, m: 1e9, ground: true };
  function tick() {
    for (const b of list) b.vy += gravity * TICK;
    const all = [];
    for (let i = 0; i < list.length; i++) {
      const a = list[i]; for (const c of ground(a)) all.push({ ...c, a: FIXED, b: a });
      for (let j = i + 1; j < list.length; j++) for (const c of touch(a, list[j])) all.push({ ...c, a, b: list[j] });
    }
    for (const c of all) {
      const { a, b, nx, ny } = c; c.ax = c.x - a.x; c.ay = c.y - a.y; c.bx = c.x - b.x; c.by = c.y - b.y;
      const an = c.ax * ny - c.ay * nx, bn = c.bx * ny - c.by * nx, at = c.ax * nx + c.ay * ny, bt = c.bx * nx + c.by * ny;
      c.kn = 1 / (a.im + b.im + an * an * a.ii + bn * bn * b.ii); c.kt = 1 / (a.im + b.im + at * at * a.ii + bt * bt * b.ii); c.jn = c.jt = 0;
      const v = (b.vx - b.va * c.by - a.vx + a.va * c.ay) * nx + (b.vy + b.va * c.bx - a.vy - a.va * c.ax) * ny;
      c.speed = -v; c.want = 0.12 / TICK * Math.max(0, c.d - 0.006); if (v < -1.5) c.want = Math.max(c.want, -v * ((a.bounce ?? 0.12) + (b.bounce ?? 0.12)) / 2);
    }
    for (let k = 0; k < ROUNDS; k++) for (const c of all) {
      const { a, b, nx, ny } = c, push = (jx, jy) => { a.vx -= jx * a.im; a.vy -= jy * a.im; a.va -= (c.ax * jy - c.ay * jx) * a.ii; b.vx += jx * b.im; b.vy += jy * b.im; b.va += (c.bx * jy - c.by * jx) * b.ii; };
      let vx = b.vx - b.va * c.by - a.vx + a.va * c.ay, vy = b.vy + b.va * c.bx - a.vy - a.va * c.ax;
      const n0 = c.jn; c.jn = Math.max(0, n0 + (c.want - vx * nx - vy * ny) * c.kn); push(nx * (c.jn - n0), ny * (c.jn - n0));
      vx = b.vx - b.va * c.by - a.vx + a.va * c.ay; vy = b.vy + b.va * c.bx - a.vy - a.va * c.ax;
      const t0 = c.jt, lim = 0.55 * c.jn; c.jt = Math.max(-lim, Math.min(lim, t0 - (-vx * ny + vy * nx) * c.kt)); push(-ny * (c.jt - t0), nx * (c.jt - t0));
    }
    let fast = 0;
    for (const b of list) {
      if (b.r) b.va *= 0.985;                                // balls do not roll for ever
      b.x += b.vx * TICK; b.y += b.vy * TICK; b.a += b.va * TICK; shape(b); fast = Math.max(fast, Math.hypot(b.vx, b.vy), Math.abs(b.va) * b.reach);
    }
    still = fast < 0.22 ? still + TICK : 0;
    if (still > 0.5) { awake = false; for (const b of list) b.vx = b.vy = b.va = 0; }
    for (const c of all) if (c.speed > 1.2) { hit(c.b, c.speed, c.a, c.jn); if (!c.a.ground) hit(c.a, c.speed, c.b, c.jn); }
  }
  return {
    box, ball, get list() { return list; }, get awake() { return awake; },
    wake() { awake = true; still = 0; },
    drop(b) { list = list.filter(o => o !== b); awake = true; still = 0; },
    step(dt) { if (!awake) return; spare = Math.min(spare + dt, 0.05); while (spare >= TICK && awake) { spare -= TICK; tick(); } },
  };
}
