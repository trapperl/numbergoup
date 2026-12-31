// The Mud Bath. Coordinates in table units. basin_table.py reads the rails
// and bumper positions from the running machine when it paints the bed.
import { streak } from './dino.js';
import { look } from './look.js';

const tau = Math.PI * 2;
const nests = [[29, 35], [47, 25], [66, 34]];
export const bath = {
  name: 'THE MUD BATH', lanes: 'MUD', drop: 'BATH', side: 1, bumps: nests,
  say: ["the family pass covers three pearls", 'three in the tub', 'check the drain', "we’re changing the water"],
};

export const mud = {
  ...bath, at: nests,
  build(m, k) {
    const edge = [[4,160],[4,45],[6,29],[12,19],[21,12],[33,7]];
    for (let i = 0; i <= 20; i++) {
      const a = i * Math.PI / 40;
      edge.push([55 + 42*Math.sin(a), 5 + 33*(1-Math.cos(a))]);
    }
    k.top([...edge, [97,160]]); k.lane(41);
    m.guides = [
      [[4,37],[12,42],[4,49]],
      [[4,64],[10,76],[17,84]],
      [[30,82],[25,73],[24,61]],
      [[88,43],[82,49],[88,53]],
      [[88,85],[83,89],[78,89]],
    ];
    for (const p of m.guides) k.shape(p, false);
    // The raised track crosses the first nest on its way around the crown.
    m.neck = k.path([[23,82,0],[17,70,3],[13,57,5],[12,43,7],[14,33,8],
      [18,26,8],[24,21,8],[32,17,7],[41,14,5],[52,13,3],[62,15,0]]);
    m.pool = { x: 37, y: 68, wait: 0 };
    m.spring = { x: 61, y: 78, hit: 0 };
    m.frill = { x: 62, y: 54, lift: 0 };
    m.bath = [...bath.drop].map((c, i) => {
      const t = { x: 82, y: 56 + i*8, c, down: false };
      k.wall(t.x-1.6, t.y-3.8, t.x-1.6, t.y+3.8, {
        bounce: .62, gone: () => t.down, hit(b) {
          if (m.balls.length === 1) t.down = true;
          b.vx = -Math.max(36, Math.abs(b.vx));
          k.pay(175, t.x, t.y); if (t.down) k.tell('tooth', t);
          if (m.bath.every(t => t.down)) k.tell('soak', t);
        },
      });
      return t;
    });
    m.ferns = [15,76].map(x => ({ x, y: 95, on: false }));
    for (const l of m.lanes) k.bump(l.x, l.y, 6.4, 85, 'nest');
    const f = m.frill;
    k.round(f.x, f.y, 7, { bounce: .68, hit(b) {
      k.kick(b, f, 31); k.pay(55, f.x, f.y); k.tell('bump', { ...f, i: 3, r: 7 });
    } });
  },
  tick(m, k, dt) {
    for (const p of m.bumps) {
      if (!p.hit) { p.lit = false; continue; }
      if (p.lit) continue;
      p.lit = true; m.lanes[p.i].on = true;
      if (m.lanes.every(l => l.on)) {
        m.bonus = Math.min(5, m.bonus + 1); m.quick = 1;
        for (const l of m.lanes) l.on = false;
        k.tell('bonus', { x: 47, y: 28 });
      }
    }
    m.spring.hit = Math.max(0, m.spring.hit - dt*2);
    m.frill.lift = Math.max(0, m.frill.lift - dt);
    m.pool.wait = Math.max(0, m.pool.wait - dt);
  },
  each(m, k, b) {
    if (b.lane || m.tilt) return;
    if (!b.served && b.y < 40 && b.x > 70) {
      b.served = true; k.pay(25, b.x, b.y);
    }
    if (b.vy < -25 && Math.abs(b.x-23) < 5 && Math.abs(b.y-82) < 2) {
      b.ride = { path: m.neck, s: 0, v: 103, end() {
        b.vx = 58; b.vy = 24; k.pay(420, b.x, b.y);
      } };
      k.tell('neck', b); return;
    }
    for (const f of m.ferns) if (!f.on && !m.saved && m.lastSave !== m.left && Math.hypot(b.x-f.x,b.y-f.y) < 5) {
      f.on = true; k.pay(100, f.x, f.y);
      if (m.ferns.every(f => f.on)) {
        m.saved = true; m.lastSave = m.left; k.tell('fern', f);
        for (const q of m.ferns) q.on = false;
      }
    }
    const { x, y, wait } = m.pool, spring = m.spring;
    const r = Math.hypot(b.x-x,b.y-y);
    if (wait || r > 7) return;
    const angle = Math.atan2(b.y-y,b.x-x);
    const spiral = Array.from({ length: 46 }, (_, i) => {
      const u = i/45, a = angle + tau*1.62*u, d = Math.max(r, 3)*(1-u);
      return [x+d*Math.cos(a), y+d*Math.sin(a), -2*u];
    });
    // The whirlpool feeds an underground pipe. Each ball owns its path.
    let length = 0;
    const p = spiral.map(([x,y,z], i) => {
      if (i) length += Math.hypot(x-spiral[i-1][0],y-spiral[i-1][1]);
      return [x,y,z,length];
    });
    m.pool.wait = 4; k.tell('in', m.pool);
    b.ride = { path: { p, long: length }, v: length/.91, s: 0, end() {
      b.x = spring.x; b.y = spring.y; b.vx = -5 - 12*k.r(); b.vy = 49 + 16*k.r();
      spring.hit = 1; k.pay(360, b.x, b.y); k.tell('out', spring);
      if (!m.bath.every(t => t.down)) return;
      for (const t of m.bath) t.down = false;
      m.frill.lift = 1;
      k.pay(1800, m.frill.x, m.frill.y, true); k.tell('big', m.frill);
      k.more(2, m.frill.x, m.frill.y + 10, 39);
    } };
  },
};

export function drawBath(g, m, now, part, lamp, words, stand, paid) {
  g.save(); g.translate(78, 25); g.scale(.245,.245);
  streak(g, 0, 0, look.seconds); g.restore();
  const rolling = m.bath.every(t => t.down);
  const a = now/570;
  g.save(); g.translate(m.pool.x,m.pool.y); g.rotate(a);
  g.lineWidth = .85; g.strokeStyle = rolling ? '#fff6bb' : '#a6e2d5';
  g.beginPath();
  for (let i=0; i<90; i++) g.lineTo(i*.084*Math.cos(i*.19), i*.084*Math.sin(i*.19));
  g.stroke(); g.restore();
  if (rolling) lamp(m.pool.x,m.pool.y,17,.66+.21*Math.sin(a*4));
  for (const t of m.bath) if (!t.down) {
    part('tooth', t.x, t.y, m.balls.length > 1 ? .5 : 1); words(t.c, t.x, t.y-.4, 4.35, '#352217');
  }
  for (const f of m.ferns) {
    const lit = f.on || m.saved;
    if (lit) lamp(f.x, f.y, 9, .92);
    g.save(); g.translate(f.x, f.y); g.rotate(f.x < 46 ? .5 : -.5);
    part('leaf',0,0,lit ? 1 : .65); g.restore();
  }
  const s = m.spring, f = m.frill;
  lamp(s.x,s.y,10,.27+s.hit*.68);
  for (let i=0; i<4; i++) {
    const t = (i*.25+a*.48)%1;
    g.strokeStyle = '#fff7ce99'; g.lineWidth = .38;
    g.beginPath(); g.arc(s.x+Math.sin(i*6.8)*3,s.y-t*8,1.1-t,0,tau); g.stroke();
  }
  if (!f.lift && m.balls.length === 1) for (const e of [-1,1]) part('pearl', f.x+e*4.4, f.y+7);
  stand(f.y+2, () => part('frill', f.x, f.y-5*Math.sin(f.lift*Math.PI)));
  for (const [i,l] of m.lanes.entries()) stand(l.y+4, () => {
    if (l.on || m.quick) lamp(l.x,l.y,9,.89);
    words(l.c,l.x,l.y+.25,5.3,l.on ? '#fff8b3' : '#fff','#3a1b09');
  });
  paid(111);
}
