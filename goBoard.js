// Scenery stays still between moves. Keep only the current board at device resolution.
import { look, face } from './look.js';
import { coated, put } from './art.js';
import { pal } from './guise.js';
import { boardWords } from './goWords.js';

const TAU = 2 * Math.PI;
const colors = {
  // backdrop, bottom, panel, accent, lettering, grid
  dino:  ['#44584a','#162b29','#252b24','#ffce76','#fff5dc','#55341e'],
  plain: ['#48291f','#251714','#321c15','#ffc879','#fff5dd','#492a15'],
  bit:   ['#172052','#5468ae','#111631','#ffce41','#fff','#204276'],
  biz:   ['#126d78','#007f81','#001575','#c2eeff','#fff','#7b8998'],
  art:   ['#373332','#191919','#191919','#ffca4b','#fff9ea','#262327'],
  fish:  ['#006797','#043352','#04334e','#ffe089','#fff','#fde6ad'],
  study: ['#663940','#3e262b','#4a2731','#ffd99e','#fff6dd','#67868c'],
  drift: ['#282b36','#0d0d13','#11131b','#ff942e','#fff','#ffcf69'],
  rave:  ['#260743','#15061f','#200936','#a2ff32','#fff','#ff62ee'],
  mini:  ['#215845','#142d2a','#172f2a','#ffda7c','#fff3d6','#d8e5c4'],
  synth: ['#12022e','#1a0436','#110524','#fff23a','#fff','#ff7ae0'],
  quiet: ['#000','#000','#000','#fff','#fff','#888'],
};
export const kind = () => look.n ? look.theme || 'plain' : 'quiet';
const rect = (g,c,x,y,w,h,r=0) => {
  g.fillStyle=c;
  if (!r) return g.fillRect(x,y,w,h);
  g.beginPath(); g.roundRect(x,y,w,h,r); g.fill();
};
const line = (g,c,w,x,y,X,Y) => {
  g.beginPath(); g.moveTo(x,y); g.lineTo(X,Y); g.strokeStyle=c; g.lineWidth=w; g.stroke();
};
const dot = (g,c,x,y,r,w=0) => {
  g.beginPath(); g.arc(x,y,r,0,TAU);
  if (w) { g.strokeStyle=c; g.lineWidth=w; g.stroke(); }
  else { g.fillStyle=c; g.fill(); }
};
function fade(g,y,h,...cs) {
  const f=g.createLinearGradient(0,y,0,y+h);
  cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));
  return f;
}
function label(g,text,x,y,size,c,width,edge) {
  g.font=face(look.theme==='bit'?size*.84:size,200); g.textAlign='center'; g.textBaseline='middle';
  if (edge) { g.strokeStyle=edge; g.lineJoin='round'; g.lineWidth=size*.21; g.strokeText(text,x,y,width); }
  g.fillStyle=c; g.fillText(text,x,y,width);
}

let last;
export function surface(g,W,H,p,n) {
  const t=kind(), scale=g.canvas.width/W, paint=t==='mini' ? Math.round(coated()*20) : 0;
  const key=[t,W,H,n,scale,paint].join('/');
  if (last?.key!==key) {
    const image=document.createElement('canvas');
    image.width=g.canvas.width; image.height=g.canvas.height;
    const ctx=image.getContext('2d');
    ctx.scale(scale,scale);
    scenery(ctx,W,H,p,n,t);
    last={key,image};
  }
  g.drawImage(last.image,0,0,W,H);
}

function scenery(g,W,H,p,n,t) {
  const [sky,foot,panel,hot,,ink]=colors[t];
  const end=n-1, m=p.k*.56, w=p.k*end+2*m, h=p.ky*end+2*m, y=p.y-m, x=p.x-m;
  let seed=73;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const grain=(X,Y,w,h,light)=>{
    for (let i=0; i<w*1.5; i++) {
      const a=rand()*80, f=rand()*.012+.009, u=X+rand()*w;
      g.beginPath();
      for (let v=0; v<=h+8; v+=8) g.lineTo(u+Math.sin(a+f*v)*1.6+Math.sin(v*.03)*.7,Y+v);
      g.lineWidth=.3+rand()*1.1; g.strokeStyle=rand()>.45 ? light?'#96420818':'#1d0e0959' : '#fff0bd19'; g.stroke();
    }
  };
  const grid=(step,c)=>{
    for (let i=0;i<end*step+1;i++) {
      const u=m+i*p.k/step, v=m+i*p.ky/step;
      line(g,c,.7,u,0,u,h); line(g,c,.7,0,v,w,v);
    }
  };
  const checks=(Y,a,b)=>{
    for (let i=0; i<48; i++) rect(g,i%2?a:b,i%24*w/24,Y+Math.floor(i/24)*5,w/24+.3,5);
  };
  const beam=(u,v,d,c)=>{
    g.beginPath(); g.moveTo(u,0); g.lineTo(v-d,H); g.lineTo(v+d,H); g.fillStyle=c; g.fill();
  };
  const club=t==='mini' && pal();
  rect(g,fade(g,0,H,club?club.sky[1]:sky,club?club.edge:foot),0,0,W,H);
  if (t==='plain') {
    g.save(); g.globalAlpha=.34; grain(0,0,W,H,false); g.restore();
    const light=g.createRadialGradient(W*.42,H*.39,0,W*.42,H*.39,H*.67);
    light.addColorStop(0,'#ffbe7320'); light.addColorStop(1,'#10060382');
    rect(g,light,0,0,W,H);
  }
  if (t==='bit') for (let i=0;i<110;i++) {
    const u=rand()*W,v=rand()*H;
    rect(g,'#bfdeff88',u,v,2,2);
    if (i%9===0) { rect(g,'#fffabe',u-3,v,8,2); rect(g,'#fffabe',u,v-3,2,8); }
  }
  if (t==='fish' || t==='rave') {
    for (let i=0;i<7;i++) beam(W*i/6,t==='fish'?W*i/6-210:W*(1-i/6),22+i*7,t==='fish'?'#9affff0e':['#fa33ed1a','#8242ff26','#23edff1a'][i%3]);
    if (t==='fish') for (let i=0;i<58;i++) dot(g,'#abf9ff60',rand()*W,rand()*H,2+rand()*7,1.1);
  }
  if (t==='study') {
    for (let i=-H;i<W;i+=25) {
      line(g,'#170d163a',3,i,0,i+H,H); line(g,'#ffdfb332',1,i+2,0,i+H+2,H);
      line(g,'#170d163a',3,W-i,0,W-i-H,H); line(g,'#ffdfb332',1,W-i+2,0,W-i-H+2,H);
    }
  }
  if (t==='drift') for (let i=0;i<14;i++) {
    for (const u of [i*38-H*.4, W-i*38+H*.4]) line(g,'#ffffff08',16,u,0,u+H*.42,H);
  }
  if (t==='art') {
    dot(g,'#af4031',W,0,115);
    rect(g,'#255280',0,H-110,76,110); dot(g,'#dfa226',50,H,44);
  }
  g.translate(x,y);
  rect(g,'#0005',-5,6,w+10,h+6,7);
  switch(t) {
    case 'dino':
      rect(g,'#462d21',-7,-4,w+14,h+16,20);
      rect(g,'#805033',-6,-7,w+12,h+12,19);
      rect(g,'#f2ce93',-2,-3,w+4,h+5,15);
      rect(g,fade(g,0,h,'#d7a361','#e9bd80','#cb9255'),0,0,w,h,14);
      g.save(); g.beginPath(); g.roundRect(0,0,w,h,14); g.clip();
      for (let i=1;i<34;i++) {
        g.beginPath(); const radius=i*w*.024;
        for (let j=0;j<=140;j++) {
          const a=j*TAU/140, u=radius*(1+.034*Math.sin(5*a+i*.17)+.021*Math.sin(8*a+i*.21));
          g.lineTo(w*.39+Math.sin(a)*u,h*.48+Math.cos(a)*u*.94);
        }
        g.strokeStyle=i%4?'#76462820':'#fff5c929'; g.lineWidth=1+rand(); g.stroke();
      }
      g.restore(); break;
    case 'plain':
      rect(g,fade(g,h-3,15,'#7b4020','#a75c2c','#633115'),-2,1,w+4,h+11,6);
      rect(g,'#ffe1a0',-2,-3,w+4,h+4,5);
      rect(g,fade(g,0,h,'#edaf60','#ffd08a','#ecaa56'),0,0,w,h,4);
      g.save(); g.beginPath(); g.rect(0,0,w,h); g.clip(); g.globalAlpha=.63; grain(0,0,w,h,true); g.restore();
      break;
    case 'bit':
      rect(g,'#0b1025',-7,-7,w+14,h+14);
      rect(g,'#89d9ff',-4,-4,w+8,h+8);
      rect(g,'#4486bb',0,0,w,h);
      for (let i=0;i<end;i++) for (let j=0;j<end;j++) {
        const u=m+i*p.k,v=m+j*p.ky;
        rect(g,'#86cfff',u+2,v+2,p.k-4,p.ky-4);
        rect(g,(i+j)%2?'#539ad4':'#66acdf',u+6,v+6,p.k-8,p.ky-8);
        rect(g,'#3374b0',u+6,v+p.ky-6,p.k-8,4);
      }
      for (let i=0;i<24;i++) for (const j of [-1,h-5]) rect(g,'#133763',i*w/24,j,7,6);
      break;
    case 'biz':
      rect(g,'#131821',-8,-9,w+17,h+18);
      rect(g,'#fff',-8,-9,w+14,h+16);
      rect(g,'#c0c0c0',-6,-7,w+12,h+14);
      rect(g,'#51575d',-2,-2,w+4,h+4);
      rect(g,'#e6eff9',0,0,w,h);
      for (let i=0;i<n;i++) {
        const u=m+i*p.k,v=m+i*p.ky;
        if (i%2) rect(g,'#d6e4f2',0,v-p.ky/2,w,p.ky);
        if (i<end) {
          rect(g,'#adb9c4',u+1,-6,p.k-2,14);
          label(g,String.fromCharCode(65+i),u+p.k/2,1,11,'#16304d',26);
          rect(g,'#adb9c4',-6,v+1,14,p.ky-2);
          label(g,String(i+1),1,v+p.ky/2,11,'#16304d',12);
        }
      }
      break;
    case 'art':
      rect(g,'#98682b',-9,-9,w+18,h+20);
      rect(g,'#fed988',-7,-7,w+14,h+14);
      rect(g,'#322316',-3,-3,w+6,h+6);
      rect(g,'#f1e9d8',0,0,w,h);
      rect(g,'#db482f',m,m,p.k,p.ky*2);
      rect(g,'#edbb26',m+2*p.k,m,p.k*(end-2),p.ky);
      rect(g,'#3069ab',m+p.k,m+(end-1)*p.ky,p.k*2,p.ky);
      rect(g,'#222123',m+(end-1)*p.k,m+2*p.ky,p.k,p.ky);
      for (let i=0;i<h;i+=2) line(g,'#65442910',.8,0,i,w,i);
      break;
    case 'fish':
      rect(g,'#633619',-6,-6,w+12,h+15,17);
      for (let i=0;i<8;i++) rect(g,i%2?'#c38647':'#ddaa60',-5+i*(w+10)/8,-5,(w+10)/8-1,h+10,4);
      rect(g,'#11394e',1,1,w-2,h-2,12);
      rect(g,fade(g,5,h,'#2cbdcb','#147d9b'),4,4,w-8,h-8,10);
      for (let i=0;i<100;i++) {
        const u=rand()*(w-40)+10,v=rand()*(h-28)+12;
        line(g,'#c1ffff36',2,u,v,u+rand()*23,v);
      }
      for (const u of [7,w-7]) for (const v of [7,h-7]) {
        dot(g,'#633619',u,v,10); dot(g,'#ffefcc',u,v,9); dot(g,'#f43c29',u,v,6); dot(g,panel,u,v,3);
      }
      break;
    case 'study':
      rect(g,'#b79a7a',-2,1,w+4,h+6,4);
      rect(g,'#fff4d7',0,0,w,h,4);
      grid(4,'#7299ab45');
      line(g,'#e37767',1,15,0,15,h);
      for (let i=0;i<17;i++) {
        const u=(i+.5)*w/17;
        dot(g,'#917154',u,9,4);
        line(g,'#221c1a',5,u,-6,u,9); line(g,'#daccbe',2,u-1,-6,u-1,8);
      }
      dot(g,'#b6632138',w-78,h-72,61,5); dot(g,'#b663212e',w-82,h-73,63,2);
      break;
    case 'drift':
      rect(g,'#07090d',-5,-6,w+10,h+12,4);
      rect(g,'#444954',0,0,w,h);
      for (let i=0;i<9000;i++) rect(g,i%2?'#0002':'#fff1',rand()*w,rand()*h,1,1);
      for (let i=0;i<2;i++) dot(g,'#1114214d',w*.61,h*.47,w*(.32+i*.06),9);
      checks(-4,'#fc4b1d','#eee'); checks(h-6,'#eee','#fc4b1d');
      for (const u of [6,w-8]) line(g,'#fff9',2,u,7,u,h-7);
      break;
    case 'rave':
      rect(g,'#080219',-5,-5,w+10,h+10,14);
      rect(g,'#44fff9',-2,-2,w+4,h+4,11);
      rect(g,'#291750',0,0,w,h,10);
      for (let i=0;i<end;i++) for (let j=0;j<end;j++) {
        const u=m+i*p.k,v=m+j*p.ky;
        const c=['#702ea0','#2259a7','#98357f','#4132ab'][(i*3+j+j%2*2)%4];
        rect(g,fade(g,v,p.ky,c,'#341658'),u+3,v+3,p.k-6,p.ky-6,7);
        for (let a=1;a<5;a++) for (let b=1;b<5;b++) dot(g,'#f7caff3a',u+a*p.k/5,v+b*p.ky/5,1.4);
      }
      break;
    case 'mini':
      rect(g,club.deck[1],-6,-6,w+12,h+14,6);
      rect(g,club.deck[0],-6,-6,w+12,h+8,6);
      rect(g,club.board,0,0,w,h,4); grid(5,'#ffffff30');
      for (let i=0;i<w-10;i+=5) {
        line(g,ink,1,i+6,1,i+6,i%25?5:10); line(g,ink,1,i+6,h-1,i+6,h-(i%25?5:10));
      }
      for (let i=0;i<19;i++) {
        const a=rand()*TAU;
        dot(g,club.rail[i%2],w-32+rand()*22*Math.cos(a),h-28+rand()*24*Math.sin(a),rand()*3.4);
      }
      break;
  }
  const axes=(c,width,dash=[])=>{
    g.setLineDash(dash);
    for(let i=0;i<n;i++) {
      const u=m+i*p.k,v=m+i*p.ky;
      line(g,c,width,u,m,u,h-m); line(g,c,width,m,v,w-m,v);
    }
    g.setLineDash([]);
  };
  if (t==='fish') { axes('#135363',5); axes('#d4a563',3.5); axes(ink,3,[3,2]); }
  else if (t==='drift') { axes('#ffca5c66',4); axes(ink,2,[9,6]); }
  else axes(ink,t==='art'||t==='bit'?3.5:t==='biz'?1.2:1.65);
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) {
    const u=m+i*p.k,v=m+j*p.ky;
    switch (t) {
      case 'dino':
        if ((i===1 || i===n-2) && (j===1 || j===n-2) || i===end/2 && j===i) {
          dot(g,ink,u,v,5); dot(g,'#c18b4e',u,v,3,1);
        }
        break;
      case 'plain':
        if ((i===1 || i===n-2) && (j===1 || j===n-2) || i===end/2 && j===i) dot(g,ink,u,v,3.8);
        break;
      case 'bit':
        rect(g,'#113268',u-6,v-6,12,12); rect(g,hot,u-3,v-3,6,6); break;
      case 'biz':
        rect(g,'#236942',u-3,v-3,6,6); rect(g,'#fff',u-1.5,v-1.5,3,3); break;
      case 'art': dot(g,ink,u,v,5); dot(g,'#fffaec',u,v,2); break;
      case 'fish': dot(g,'#795227',u,v,5); dot(g,ink,u,v,4); line(g,'#ba8942',1.6,u-3,v+3,u+3,v-3); break;
      case 'study': dot(g,'#9b4538',u,v,4,1.6); break;
      case 'drift': line(g,'#fff',3,u-6,v,u+6,v); line(g,'#fff',3,u,v-6,u,v+6); break;
      case 'rave': dot(g,'#ff34c4',u,v,8); dot(g,'#ffe8fe',u,v,5); dot(g,'#822c9c',u,v,3); break;
      case 'mini': g.save(); g.translate(u,v); g.rotate(Math.PI/4); rect(g,ink,-4,-4,8,8); rect(g,club.edge,-2,-2,4,4); g.restore(); break;
    }
  }
}

// The score is captures, not pieces left. Keep the team portraits in view even on an empty board.
export function scores(g,W,H,p,n,level,need,got,lost,amp,full,over,won,ready,turn) {
  const t=kind(), b=boardWords(), quiet=t==='quiet', synth=t==='synth';
  const [,,bg,accent,ink]=colors[t], hot=amp>=full;
  const top=p.y-p.k*.56, bottom=p.y+(n-1)*p.ky+p.k*.56;
  const wide=Math.min(W-18,450), mid=W/2, box=wide*.32, gap=wide*.02;
  const y=Math.min(63,top*.61), tall=Math.min(50,y-14);
  const r=({biz:0,bit:0,art:1,study:8,fish:20,rave:18,plain:7})[t]??5;
  function plate(x,w,edge) {
    rect(g,edge,x,y-tall/2,w,tall,r);
    rect(g,bg,x+1.6,y-tall/2+1.6,w-3.2,tall-3.2,Math.max(0,r-1));
  }
  for (let i=0;i<2;i++) {
    const x=mid-wide/2+i*(wide-box), color=synth?(i?'#5ff4ff':'#ff7ac6'):accent;
    if (!quiet) plate(x,box,turn===i+1?color:'#ffffff60');
    const icon=ready?Math.min(box*.34,tall*.85):0;
    if (t==='dino' && ready) {
      const cx=x+icon*.6+3, cy=y+icon*.33;
      g.fillStyle='#ad6530'; g.beginPath(); g.ellipse(cx,cy,icon*.36,icon*.19,0,0,Math.PI); g.fill();
      g.fillStyle='#553922'; g.beginPath(); g.ellipse(cx,cy,icon*.36,icon*.095,0,0,TAU); g.fill();
      g.strokeStyle='#ecb967'; g.lineWidth=1; g.stroke();
      for (let j=0;j<Math.min(6,i?lost:got);j++)
        dot(g,'#ffe4a6',cx+((j%3)-1)*icon*.17,cy-icon*.074*Math.floor(j/3),icon*.067);
    }
    if (ready) put(g,'go_'+(i?'c':'p')+'0',x+icon*.6+3,t==='dino'?y-icon*.12:y,icon*(t==='dino' ? .8 : synth?1.28:1));
    const u=x+box/2+icon*.48;
    const team=quiet ? (i?'black':'you') : (i || synth ? b.teams[i] : 'you · '+b.teams[i]);
    label(g,team,u,y-tall*.19,Math.min(14,tall*.36),synth?color:ink,box-icon-12);
    label(g,(i?lost:got)+' / '+need,u,y+tall*.2,Math.min(19,tall*.44),ink,box-icon-12);
  }
  const left=mid-wide/2+box+gap, width=2*(mid-left);
  if (!quiet) plate(left,width,hot?accent:'#ffffff59');
  label(g,hot?b.full:b.meter,mid,y-tall*.14,Math.min(15,tall*.35),hot?accent:ink,width-15);
  for (let j=0;j<full;j++) {
    const size=(width-22)/full, u=left+11+size*(j+.5), v=y+tall*.21;
    const c=j<amp?synth?['#2effa0','#b4ff2e','#ffd23f','#ff2f6e'][j]:accent:'#ffffff40';
    g.save(); g.translate(u,v);
    if (t==='plain'||t==='fish'||t==='rave') {
      dot(g,c,0,0,Math.min(5,tall*.115));
      if (j<amp) dot(g,'#fff',-1,-1,1.5);
    } else if (t==='mini'||t==='art') {
      g.rotate(Math.PI/4); rect(g,c,-4,-4,8,8);
    } else {
      if (t==='drift') g.transform(1,0,-.4,1,0,0);
      rect(g,c,-size*.44,-3,size*.88,6,t==='study'?3:0);
    }
    g.restore();
  }
  const name=b.names[level-1], title=b.round+' '+level+(name?'  ·  '+name:'');
  const goal=hot?'play beside a rival to use '+b.full:b.goal.replace('N',need);
  const room=top-y-tall/2, roomBelow=H-bottom, result=won?b.win:b.lose;
  if (room>36) label(g,title,mid,top-room*.48,Math.min(21,room*.48),ink,W-30,bg);
  const text=over?result:room>36 || hot?goal:title+'  ·  '+goal;
  label(g,text,mid,bottom+roomBelow*.55,Math.min(over?30:17,roomBelow*.47),quiet?ink:accent,W-28,bg);
}

// A little spray at the point of capture. The same shapes fall along the sides after a win.
export function burst(g,x,y,k,time,count,win=false) {
  const t=kind(), [,,,hot,ink]=colors[t];
  if (time>=1 || t==='quiet') return;
  g.save(); g.globalAlpha=Math.min(1,(1-time)*3);
  const third={dino:'#d78040',plain:'#ba4939',bit:'#84ffce',biz:'#60ed94',art:'#ef4235',study:'#bf7649',fish:'#59f4ff',drift:'#ff5624',rave:'#ff39df',mini:'#ef5346',synth:'#ff52bf'}[t];
  for (let i=0;i<count;i++) {
    const a=i*2.4, r=(.23+time*(.62+i%3*.18))*k;
    const c=[hot,ink,third][i%3];
    g.save();
    if (win) g.translate(x+(i%2?1:-1)*k*(.9+.085*Math.cos(i+time*6)),y+((i*.618+time*.87)%1)*k*3);
    else g.translate(x+r*Math.cos(a),y+r*Math.sin(a)+k*(.55*time*time-.42*time));
    g.rotate(a+time*4);
    switch(t) {
      case 'plain': dot(g,i%2?'#231611':'#fff4e3',0,0,4); dot(g,'#fff9',-1,-1,1.5); break;
      case 'bit': rect(g,c,-3,-3,6,6); break;
      case 'biz': rect(g,ink,-5,-6,10,13); rect(g,'#1a56b0',-3,-3,6,2); rect(g,'#1a56b0',-3,1,5,1); break;
      case 'art': rect(g,c,-3,-9,6,18); rect(g,c,2,-5,2,14); break;
      case 'fish': dot(g,c,0,0,4+i%4,1.7); dot(g,'#fff',-2,-2,1.2); break;
      case 'study': g.beginPath(); g.ellipse(0,0,3,6,0,0,TAU); g.fillStyle=i%2?'#8c4022':hot; g.fill(); line(g,'#fcd5a9',1,0,-5,0,5); break;
      case 'drift': for (let j=0;j<4;j++) rect(g,j%3?'#181a21':ink,j%2*5-5,Math.floor(j/2)*5-5,5,5); break;
      case 'mini': rect(g,c,-6,-6,12,12,2); for (let j=-1;j<=1;j++) dot(g,'#35262a',j*3,j*3,1.25); break;
      case 'rave': rect(g,c,-2,-9,4,18,2); rect(g,ink,-1,-7,2,14); break;
      case 'synth': line(g,c,3,0,-8,0,3); dot(g,c,-3,4,4); break;
    }
    g.restore();
  }
  g.restore();
}
