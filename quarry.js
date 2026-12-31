// Paint for the dinosaur games. World coordinates are in game pixels.
import { streak } from './dino.js';
import { look, face, lift } from './look.js';
import { want, pic, put, glow } from './art.js';
import { reduced } from './motion.js';
import { hat, inSkull } from './wear.js';

const tau = Math.PI * 2, ink = '#1c2723', shell = '#ffe8b8';
function oval(g, c, x, y, w, h = w, a = 0) {
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w, h, a, 0, tau); g.fill();
}
function box(g, c, x, y, w, h, r) {
  g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}
function ring(g, c, x, y, r, line) {
  g.strokeStyle = c; g.lineWidth = line; g.beginPath(); g.arc(x, y, r, 0, tau); g.stroke();
}
function label(g, t, x, y, size, color = ink) {
  g.fillStyle = color; g.font = face(size); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(t, x, y);
}
export function horizon(g, w, h, now) {
  for (let i = 0; i < 10; i++) {
    const x = (i * 223 + (reduced() ? 0 : now / 96)) % (w + 200) - 100;
    oval(g, '#fff5d04d', x, h * (.22 + .034 * i), 94 - i * 6, 1 + i % 2);
  }
  streak(g, w * .26, Math.max(22, h * .128), look.seconds);
}
export function shore(g, w, h) {
  streak(g, w * (look.skin === 'pills' ? .23 : look.skin === 'stack' || look.skin === 'pins' ? .28 : .54), Math.min(49, h * .077), look.seconds);
}
export function band(g, w, h, phase) {
  const wave = reduced() ? 0 : (1 - Math.cos(phase * tau)) / 2;
  g.save(); g.scale(w / 406, h / 572);
  // The tail is on the log at phase zero. The two runners trade the pickup.
  function player(key, x, y, size, flip, a) {
    g.save(); g.translate(x, y); g.scale(flip, 1);
    const pivot = key === 'solo' ? .19 * size : 0;
    g.translate(pivot, pivot); g.rotate(a); g.translate(-pivot, -pivot);
    put(g, 'beat_' + key, 0, 0, size); g.restore();
  }
  player('solo', 93, 411, 175, -1, -.34 + .41 * wave);
  player('cast', 298, 398, 196, 1, .025 * wave);
  player('right', 68, 147 - wave * 8, 128, 1, .09 * wave);
  player('extra', 328, 146 + wave * 8, 133, -1, -.08 * wave);
  g.restore();
  streak(g, w * .31, h * .055, look.seconds);
}
export function ripples(g, w, h, now, p, notes, lead, flash) {
  const { x, y, r } = p;
  g.save();
  for (const [off, width, c] of [[12, 24, '#321e14'], [13, 18, '#985128'], [18, 3, '#c88441'], [9, 4, '#5a341d'], [0, 5, shell]]) ring(g, c, x, y, r + off, width);
  if (flash && !reduced()) {
    g.globalAlpha = flash;
    for (let i = 0; i < 14; i++) {
      const a = tau * i / 14, d = r + 18 + 48 * (1 - flash);
      oval(g, '#bdf7ee', x + d * Math.cos(a), y + d * Math.sin(a), 9 * flash, 3, a);
    }
  }
  for (const note of notes) {
    const left = (note.at - now) / lead;
    if (left > 1) continue;
    const size = r + Math.max(0, left) * Math.max(h, w) * .42;
    const k = left < 0 ? Math.max(.1, 1 + left * 8) : 1;
    g.globalAlpha = Math.min(1, 1.22 - left);
    ring(g, '#142323', x, y, size, 10 * k);
    ring(g, '#fff4cd', x, y, size, 6 * k);
  }
  g.restore();
}
function drop(g, n, x, y) {
  if (!n) return put(g, 'k_mine', x, y, 57);
  if (!want('sweet1')) return;
  g.save(); g.translate(x, y); g.rotate(.17 * Math.sin(y / 66 + n));
  if (n > 6) oval(g, '#ffc027', 0, 1, 24, 28);
  put(g, 'sweet1', 0, 0, 51); g.restore();
  label(g, n, x, y + 3, 28, '#28190f');
}
export function sorting(g, w, h, drops, x, bump, pw, count, best, caught, pull) {
  const y = h - 54 - lift(h), bow = bump * 9;
  for (const d of drops) drop(g, d.n, d.x, d.y);
  box(g, '#b99061', 0, h - 14, w, 18, 0);
  if (bump && caught) {
    if (caught.n) drop(g, caught.n, x, y - 4 + bow);
    else {
      g.save(); g.translate(x, y); g.rotate(-bump); put(g, 'swat', 0, -14, 91); g.restore();
      put(g, 'k_mine', x + (1 - bump) * 125, y - 35 - (1 - bump) * 63, bump * 56);
    }
  }
  const im = pic('k_pad'), l = x - pw / 2;
  for (const side of [-1, 1]) {
    g.save(); g.translate(x + side * (pw / 2 - 10), y + 9); g.rotate(-side * bump * .16);
    g.drawImage(im, side < 0 ? 0 : 206, 88, 50, 80, -10, -22, 20, 44);
    if (pull) frond(g, 0, -3, -side, 25);
    g.restore();
  }
  g.drawImage(im, 50, 88, 156, 80, l + 18, y - 13, pw - 36, 44 + bow);
  hat(g, x, y + (bump && caught?.n ? -7 : 19), 23);
  for (const [s, cx, width] of [[count + ' in a row', 65, 114], ['best ' + best, w - 54, 92]]) {
    box(g, shell, cx - width / 2, 24, width, 27, 12); label(g, s, cx, 38, 14);
  }
}
function frond(g, x, y, dir, s) {
  g.save(); g.translate(x, y); g.scale(dir * s, s);
  for (let i = 0; i < 10; i++) for (const e of [-1, 1]) {
    const t = i / 10;
    oval(g, e > 0 ? '#acc756' : '#699842', t * t * .48 + e * .09, -t, .186, .064, -.55 * e);
  }
  g.restore();
}

export function power(g, x, y, k, good) {
  g.save(); g.translate(x + k / 2, y + k / 2); g.scale(k, k);
  box(g, good ? '#253e26' : '#54201b', -.34, -.28, .68, .56, .16);
  if (good) {
    frond(g, -.3, .1, 1, .36); frond(g, .3, .1, -1, .36);
    box(g, '#aaff76', -.059, -.209, .118, .418, .022);
  }
  box(g, good ? '#aaff76' : '#ff5341', -.214, -.063, .428, .126, .022);
  g.restore();
}
export function canopy(g, cell, x, y, k, turn) {
  const type = cell.k;
  if (type === 'coin') return false;
  g.save(); g.translate(x + k / 2, y + k / 2); g.scale(k, k);
  if (type === 'moon') {
    box(g, '#8f8773', -.5,-.5,1,1,.06);
    box(g, '#dfd7bd', -.49,-.5,.98,.94,.08);
    oval(g, '#bbb396', -.15,-.07,.19,.14);
    oval(g, '#b4ac92', .16,.18,.09,.066);
  } else if (['cloud', 'bolt', 'storm'].includes(type)) {
    const rain = type !== 'cloud';
    for (const [u, v, r] of [[-.21, .07, .24], [.22, .09, .23], [0, -.044, .3]]) {
      oval(g, rain ? '#586064' : '#b8c5ba', u, v, r);
      oval(g, rain ? '#777d7a' : '#f8e6c5', u, v - .05, r * .94);
    }
    if (type === 'bolt') {
      g.fillStyle = '#ffdc49'; g.beginPath();
      for (const p of [[.01,-.32],[-.23,.1],[-.03,.1],[-.11,.42],[.04,.19],[.2,.32],[.09,.12],[.22,-.06],[.025,-.06]]) g.lineTo(...p);
      g.fill();
    } else if (rain) for (const a of [-.21,0,.21]) oval(g,'#98d1cf',a,.337,.022,.077,.32);
  } else {
    box(g, '#404930', -.48, -.48, .96, .96, .05);
    for (const side of [-1,1]) {
      g.strokeStyle = type === 'cable' ? '#adbe61' : '#886035'; g.lineWidth = .11;
      g.beginPath(); g.moveTo(.28 * side,-.5); g.bezierCurveTo(-.4 * side,0,.3 * side,0,.26 * side,.5); g.stroke();
      if (type === 'board') frond(g, .12 * side, .21, side, .41);
    }
    if (type === 'chip') {
      if (want('gold')) put(g, 'g' + cell.n, 0, 0, .93);
      else label(g, cell.n, 0, 0, .5, shell);
    } else if (type === 'fan') {
      oval(g, ink,0,0,.45); g.rotate(reduced() ? 0 : turn);
      for (let j = 0; j < 5; j++) { frond(g,0,0,1,.41); g.rotate(tau / 5); }
      oval(g, shell,0,0,.09);
    }
  }
  g.restore(); return true;
}
export function fieldGear(g, r, way, tip, spin, own) {
  if (!want('k_drill')) return;
  g.save(); g.scale(r, r);
  const side = Math.cos(way) < -.5 ? -1 : 1;
  g.scale(side, 1);
  for (let j = 0; j < own('bag'); j++) {
    const x = -.97 - j * .44;
    box(g, '#57361d', x, -.19, .63, .86, .12);
    box(g, '#c28e50', x, -.2, .58, .78, .12);
    box(g, '#f0c888', x, -.23, .6, .24, .059);
    box(g, '#6b482a', x + .245, -.21, .11, .32, .02);
  }
  if (own('scoop')) for (const e of [-1,1]) {
    g.save(); g.translate(e, .38); g.rotate(-.45*e);
    box(g, '#48382d', -.09,-.42,.18,.81,.05);
    box(g, '#c1c5b7', -.162,.28,.324,.3,.02); g.restore();
  }
  g.save(); g.translate(.65,.37); g.rotate(way * side + (reduced() ? 0 : .31 * Math.sin(spin)));
  g.scale(-1,1); g.rotate(-.16); g.scale(1 + (tip - 1.6) * .45, 1);
  // The brass pin is at (57%, 21%) in the pick portrait.
  g.drawImage(pic('k_drill'),-1.596,-.588,2.8,2.8);
  g.restore();
  if (own('lamp') || own('hat')) {
    box(g, '#b17128', -.72, .1, .5, .47, .058);
    oval(g, '#ffda50', -.47,.17,.225); glow(g,-.47,.17,.7,'255,214,108',.8);
  }
  g.restore();
}
export function charge(g, w, width, left, spare) {
  const l = Math.min(w * .285, width);
  box(g, ink, 8, 8, l, 19, 5); box(g, ink, 7+l, 13, 5, 9, 2);
  box(g, left > .3 ? '#ffbc42' : '#ff5533', 12, 12, (l-8)*left, 11, 2);
  if (spare) { box(g, ink, l+16,8,17,19,4); box(g,'#ffbc42',l+20,12,9,11,2); }
  box(g, '#272a26', w-84,6,74,32,9);
}
export function surface(g, w, y, k) {
  if (!want('ghoul')) return;
  for (const e of [-1,1]) {
    g.save(); g.translate(w * (.5 + .32 * e), y + k * .97); g.scale(-e,1);
    put(g, e > 0 ? 'tuft0' : 'ghoul', 0, -k * .5, k * 1.42); g.restore();
  }
}
export function wings(g, x, y, w, t) {
  if (reduced() || !want('k_bird')) return;
  for (const e of [-1,1]) {
    g.save(); g.globalAlpha = 1 - t*t; g.translate(x+w/2+e*(w*.38+63*t),y-62*t); g.scale(e,1);
    put(g, t < .24 ? 'k_bird' : 'k_bird_up',0,0,99); g.restore();
  }
}

// Numbered stoneware and a bone rule along the outside of the tray.
const clay = ['#eed3a0','#e7b373','#e69454','#ae552e','#914332','#803732','#933f4c','#69565a','#4d6467','#3f6559','#336952','#205953'];
export function stone(g, v, x, y, k, grow) {
  const i = (Math.log2(v) - 1) % clay.length, s = k * grow;
  x += (k-s)/2; y += (k-s)/2;
  box(g, clay[i], x, y, s, s, 8);
  if (grow > 1) {
    g.strokeStyle = shell; g.lineWidth = 2;
    for (const a of [1, 6]) { g.beginPath(); g.roundRect(x+a,y+a,s-2*a,s-2*a,7); g.stroke(); }
  }
  g.fillStyle = i < 3 ? '#382415' : '#fff7dd';
  g.font = face(s * (v < 100 ? .51 : v < 1000 ? .41 : .325));
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v,x+s/2,y+s*.526,s*.88);
}
export function measure(g, a, z) {
  const l = a.x + 16, r = z.x + z.k - 16, y = a.y - 16;
  if (y < 27) return;
  box(g, shell, l, y-4, r-l, 8, 4);
  for (const x of [l,r]) for (const e of [-1,1]) oval(g,shell,x,y+e*3,6,5);
  for (let j = 1; j < 40; j++) {
    g.fillStyle = '#744e2f'; g.fillRect(l+(r-l)*j/40,y-4,1,j%5 ? 3 : 7);
  }
}
export function neck(g, {ox,oy,cell,cols,rows,body,food,dir,cap}) {
  // Keep the top row and hat below the status line, including after a resize.
  const w = cell*cols, h = cell*rows, s = Math.min(1,(h+oy-33)/h,(w+2*ox-16)/w);
  g.save(); g.translate(ox+(1-s)*w/2, Math.max(29,oy)); g.scale(s,s);
  box(g, '#e5d097', -4,-4,w+8,h+8,3); box(g, '#153630',0,0,w,h,0);
  g.globalAlpha = .38;
  for (let i = 0; i < 8; i++) frond(g, i%2 ? w-8 : 8, (i+.93)*h/8, i%2 ? -1 : 1, 39);
  g.globalAlpha = 1;
  const mid = a => (a+.5)*cell;
  g.lineCap = 'round';
  for (let i=body.length-1; i>0; i--) {
    const a=body[i], b=body[i-1], x=mid(a.x), y=mid(a.y);
    const r = cell * Math.min(.36, (body.length-i)*.15);
    const dx = Math.sign(b.x-a.x), dy = Math.sign(b.y-a.y);
    const wrap = Math.abs(b.x-a.x)+Math.abs(b.y-a.y)>1;
    const colors = i%2 ? ['#467d49','#91ae55'] : ['#407452','#709e57'];
    for (let j = 0; j < 2; j++) {
      g.strokeStyle = colors[j]; g.lineWidth = 2*r-j*3;
      g.beginPath(); g.moveTo(x,y-j); g.lineTo(x+(wrap?-.5:1)*dx*cell,y+(wrap?-.5:1)*dy*cell-j); g.stroke();
    }
  }
  const fx=mid(food.x), fy=mid(food.y);
  oval(g,'#dc5731',fx,fy+1,cell*.46);
  oval(g,'#93b758',fx+cell*.14,fy-cell*.39,cell*.18,cell*.082,-.5);
  label(g,food.n,fx,fy+1,cell*.69,'#fff9d5');
  const x=mid(body[0].x), y=mid(body[0].y);
  g.save(); g.translate(x,y); g.rotate(Math.atan2(dir.y,dir.x));
  put(g,'k_head',0,0,cell*1.19); g.restore(); cap(g,x,y,cell*.43);
  g.restore();
}
export function reed(g, x, y, w, h) {
  const f = g.createLinearGradient(0,y,0,y+h);
  f.addColorStop(0,'#c2c668'); f.addColorStop(.4,'#719448'); f.addColorStop(1,'#496b40');
  box(g,'#162d27',x-13,y-13,w+26,h+26,16);
  box(g,f,x-11,y-11,w+22,h+22,14);
  box(g,'#102b28',x-1,y-1,w+2,h+2,4);
  for (const e of [x-7,x+w+6]) {
    for (let i = 1; i < 5; i++) {
      box(g,'#41693b',e-8,y+h*i/5,16,8,3);
      box(g,'#b1c967',e-8,y+h*i/5,16,3,1);
    }
  }
  box(g,'#86a24a',x+w*.34,y-28,w*.32,25,6);
  oval(g,'#eff39c',x+w/2,y-26,w*.175,9);
  oval(g,'#1c3831',x+w/2,y-26,w*.15,7);
  frond(g,x+w+7,y+3,1,29);
}
export function shelf(g,x,y) {
  box(g,'#19332ee8',x-27,y,54,82,9);
  box(g,'#815a40',x-29,y+79,58,9,4);
  box(g,'#dfb984',x-29,y+79,58,3,1);
  frond(g,x-17,y+4,1,24);
}
export function crumbs(g,x,y,k,t) {
  g.save(); g.globalAlpha = 1-t;
  for (let j=0; j<4; j++) oval(g,shell,x+k*.39*t*Math.cos(j*1.7),y+k*.39*t*Math.sin(j*1.7),3,2,j);
  g.restore();
}

// The side screen shares the lane projection and the live list of obstacles.
export function tracks(g, w, h, o, palette) {
  const { things, x, legs, down, next, GAP, k, X, Y, sky, floor, pops } = o;
  const color = g.createLinearGradient(0,0,0,sky);
  color.addColorStop(0,'#7e999f'); color.addColorStop(1,'#ffdc9f');
  g.fillStyle=color; g.fillRect(0,0,w,h);
  oval(g,'#fff4c7',w*.69,sky*.48,w*.105);
  streak(g,w*.38,sky*.31,look.seconds);
  const hills = pic('k_hills');
  g.drawImage(hills, -w*.54,sky*.41,sky*1.58,sky*.61);
  const poly = (c, ...pts) => {
    g.fillStyle=c; g.beginPath();
    for (const p of pts) g.lineTo(...p);
    g.fill();
  };
  function road(a,b,c) {
    poly(c,[X(a,1.9),Y(1.9)],[X(b,1.9),Y(1.9)],[X(b,-.119),Y(-.119)],[X(a,-.119),Y(-.119)]);
  }
  box(g,'#65513a',0,sky,w,h-sky,0);
  g.drawImage(pic('k_bush'), -w*.2, sky-w*.32, w*1.4, w*.41);
  road(-.64,2.64,'#bd895c');
  for (let l=0;l<3;l++) {
    road(l-.44,l+.44,'#a1704e');
    road(l-.31,l+.31,'#85573e');
    road(l-.26,l+.26,'#906244');
  }
  const flow = ((next%GAP)+GAP)%GAP;
  for (let i=8;i>=-2;i--) {
    const z = i*GAP*.25 + flow;
    if (z<-.112) continue;
    const u = k(z)*w*.31, y=Y(z);
    for (let l=0;l<3;l++) {
      const px=X(l,z);
      for (const e of [-1,1]) oval(g,'#69442e',px+e*u*.35,y,u*.055,u*.13,.32*e);
    }
    for (const e of [-1,1]) {
      const cx=X(1+e*2.07,z), high=y-u*(i%2?3.2:3.8), off=e*u;
      const c=palette[(i+5)%5];
      box(g,c,cx-u*.64,high,u*1.28,y-high,u*.12);
      box(g,'#251e1b80',cx-u*.54,high+u*.2,u*1.07,y-high-u*.21,u*.14);
      for (let b=0;b<3;b++) {
        const ny=high+u*(.81+b*.95);
        for (let j=-1;j<=1;j++) oval(g,'#ffdfa4',cx+u*j*.22,ny,.11*u,.16*u);
        box(g,'#432919',cx-u*.52,ny+.07*u,1.04*u,.14*u,.05*u);
        for (let j=0;j<5;j++) box(g,j%2?'#bf552e':'#dfa355',cx+off*(j-2)*.23-u*.13,ny-u*.52,u*.26,u*.2,.03*u);
      }
      frond(g,cx,high,-e,u*.81);
      frond(g,cx-e*u*.52,y,-e,u*.74);
    }
  }
  const runner = () => {
    const px = X(x,0), size = w*.49, frame = down ? 'f' : Math.floor(legs * 2 / Math.PI) % 4;
    const cy = floor-size*(down ? .42 : .36);
    oval(g,'#351d18aa',px,floor,size*.31,size*.064);
    const skull = inSkull(g, !down && 'run0', px, cy, size, () => put(g,'run'+frame,px,cy,size));
    if (!down && !skull) hat(g,px+size*.266,cy-size*.353,size*.072);
  };
  let drawn = false;
  for (const a of [...things].sort((a,b)=>b.z-a.z)) {
    if (a.z<0 && !drawn && !down) { runner(); drawn=true; }
    const cx=X(a.l,a.z), y=Y(a.z), u=w*.31*k(a.z);
    oval(g,'#40241999',cx,y,u*.45,u*.095);
    if (a.n) put(g,'g'+a.n,cx,y-.55*u,u*1.02);
    else put(g,'train'+a.l,cx,y-.53*u,u*1.13);
  }
  if (!drawn) runner();
  for (const p of pops) {
    g.save(); g.globalAlpha=1-p.t*p.t;
    g.shadowColor=ink; g.shadowBlur=4;
    label(g,p.text,w/2,floor-w*.58-p.t*40,w*.157,shell); g.restore();
  }
}

export function restingRex(g, x, y, k, q) {
  g.save(); g.translate(x,y); g.scale(k,k);
  const t = 1-q;
  g.globalAlpha = Math.min(1, q*2);
  const dx = reduced() ? 0 : t * 1.15;
  if (!inSkull(g, 'rest', dx, .042, 1.77, () => put(g, 'resting', dx, .042, 1.77)))
    hat(g, dx+.485, -.17, .17);
  if (t && !reduced()) for (let j=-3; j<=3; j++) {
    oval(g, '#d8bc89', j*.24*t, .43 - (.42+.14*Math.cos(j*3))*t, (.13+.013*j)*Math.sin(t*Math.PI));
  }
  g.restore();
}
