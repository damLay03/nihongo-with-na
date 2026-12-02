// Vẽ mèo chibi bằng SVG. catSVG({style:'A'|'B'|'C'|'D', coat, mood:'binh'|'vui'|'doi'|'ngu', outfit:bool, id})
var CatArt=(function(){
const R=n=>Math.round(n*10)/10;
function rng(s){s=s%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647}
function ell(cx,cy,rx,ry,n){n=n||22;const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return p}
function jit(p,a,rnd){return p.map(([x,y])=>[x+(rnd()-.5)*a,y+(rnd()-.5)*a])}
function closed(p){const n=p.length;let d=`M${R(p[0][0])} ${R(p[0][1])}`;
  for(let i=0;i<n;i++){const p0=p[(i-1+n)%n],p1=p[i],p2=p[(i+1)%n],p3=p[(i+2)%n];
    d+=`C${R(p1[0]+(p2[0]-p0[0])/6)} ${R(p1[1]+(p2[1]-p0[1])/6)} ${R(p2[0]-(p3[0]-p1[0])/6)} ${R(p2[1]-(p3[1]-p1[1])/6)} ${R(p2[0])} ${R(p2[1])}`}
  return d+'Z'}
function open(p){const n=p.length;let d=`M${R(p[0][0])} ${R(p[0][1])}`;
  for(let i=0;i<n-1;i++){const p0=p[Math.max(0,i-1)],p1=p[i],p2=p[i+1],p3=p[Math.min(n-1,i+2)];
    d+=`C${R(p1[0]+(p2[0]-p0[0])/6)} ${R(p1[1]+(p2[1]-p0[1])/6)} ${R(p2[0]-(p3[0]-p1[0])/6)} ${R(p2[1]-(p3[1]-p1[1])/6)} ${R(p2[0])} ${R(p2[1])}`}
  return d}
const COATS={
  cam:{n:'Mướp cam',base:'#F6A24E',light:'#FFE6C6',mark:'#D97526',ear:'#FFB8B0',eye:'#7BB661',pat:'stripe'},
  den:{n:'Mèo mun',base:'#3B3338',light:'#4E454B',mark:'#2A2428',ear:'#C98A97',eye:'#F2C230',pat:'socks',line:'#1F1A1D'},
  tam:{n:'Tam thể',base:'#FFF9F2',light:'#FFFFFF',mark:'#F29A45',mark2:'#3B3338',ear:'#FFB8B0',eye:'#E3A33A',pat:'calico'},
  xiem:{n:'Xiêm',base:'#F4E7D4',light:'#FFF7EC',mark:'#6E4C3B',ear:'#9A6E5A',eye:'#5DA9E9',pat:'point'},
  xam:{n:'Xám tro',base:'#AEB6C6',light:'#E9EDF4',mark:'#8890A6',ear:'#F2B3BC',eye:'#E8B33A',pat:'stripe'}
};
// tỉ lệ từng kiểu
const GEO={
  A:{hx:100,hy:94,hrx:62,hry:52,by:160,brx:44,bry:34,ear:1.0,eye:.4,line:'#4A2C2E',lw:3.4},
  B:{hx:100,hy:92,hrx:56,hry:48,by:157,brx:46,bry:37,ear:1.05,eye:.42,line:'#3B2A28',lw:2.2},
  C:{hx:100,hy:88,hrx:48,hry:42,by:154,brx:46,bry:44,ear:1.35,eye:.44,line:null,lw:0},
  D:{hx:100,hy:92,hrx:60,hry:52,by:162,brx:41,bry:32,ear:1.05,eye:.44,line:'#5A3A3E',lw:2.6}
};
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;
  const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}

function catSVG(o){
  const st=o.style||'A',G=GEO[st],C=COATS[o.coat||'cam'],id=o.id||('c'+Math.random().toString(36).slice(2,7)),mood=o.mood||'binh';
  const rnd=rng(o.seed||7),rough=st==='B';
  const line=st==='C'?null:(C.line&&st!=='B'?C.line:G.line),lw=G.lw;
  const J=p=>rough?jit(p,3.2,rnd):p;
  const {hx,hy,hrx,hry,by,brx,bry}=G;
  // hình khối
  const head=closed(J(ell(hx,hy,hrx,hry,st==='A'?26:22)));
  const bodyP=st==='C'?[[hx-brx,by+bry*.9],[hx-brx*.95,by-bry*.1],[hx-brx*.55,by-bry*.85],[hx,by-bry],[hx+brx*.55,by-bry*.85],[hx+brx*.95,by-bry*.1],[hx+brx,by+bry*.9],[hx,by+bry*1.02]]:ell(hx,by,brx,bry,20);
  const body=closed(J(bodyP));
  const earPts=s=>{const e=G.ear;const b1=[hx+s*hrx*.92,hy-hry*.28],b2=[hx+s*hrx*.18,hy-hry*.9],tip=[hx+s*hrx*.78,hy-hry*(.9+.55*e)];
    return [b1,[b1[0]+(tip[0]-b1[0])*.55+s*3,b1[1]+(tip[1]-b1[1])*.55],tip,[tip[0]-s*8,tip[1]+6],[b2[0]+(tip[0]-b2[0])*.45,b2[1]+(tip[1]-b2[1])*.45],b2,[hx+s*hrx*.55,hy-hry*.5]]};
  const earIn=s=>{const e=G.ear;const tip=[hx+s*hrx*.76,hy-hry*(.82+.5*e)];return [[hx+s*hrx*.78,hy-hry*.48],tip,[hx+s*hrx*.34,hy-hry*.86],[hx+s*hrx*.56,hy-hry*.62]]};
  const earL=closed(J(earPts(-1))),earR=closed(J(earPts(1)));
  const tailP=J([[hx+brx*.7,by+bry*.62],[hx+brx*1.25,by+bry*.5],[hx+brx*1.5,by-bry*.2],[hx+brx*1.3,by-bry*.85],[hx+brx*1.05,by-bry*.95]]);
  const tail=open(tailP);
  const paw=s=>closed(J(ell(hx+s*brx*.36,by+bry*.86,brx*.27,bry*.27,14)));
  // màu
  let base=C.base,light=C.light,mark=C.mark;
  const fillOf=(c,shadeK)=>st==='D'?`url(#${id}g${c===base?'b':'l'})`:c;
  const defs=[];
  if(st==='D'){defs.push(`<radialGradient id="${id}gb" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(base,.35)}"/><stop offset="1" stop-color="${shade(base,-.08)}"/></radialGradient>`,
    `<radialGradient id="${id}gl" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(light,.3)}"/><stop offset="1" stop-color="${light}"/></radialGradient>`,
    `<filter id="${id}stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="2" stdDeviation="1.5" flood-color="#7a4a4a" flood-opacity=".25" result="ws"/><feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`)}
  if(rough){defs.push(`<pattern id="${id}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V6" stroke="${shade(base,-.25)}" stroke-width="1.6" opacity=".45"/></pattern>`)}
  defs.push(`<clipPath id="${id}ch"><path d="${head}"/></clipPath><clipPath id="${id}cb"><path d="${body}"/></clipPath>`);
  const S=(d,fill,extra)=>{let out='';
    if(rough){out+=`<path d="${d}" fill="${fill}" transform="translate(2.5 2)"/><path d="${d}" fill="url(#${id}h)" transform="translate(2.5 2)"/>`;
      out+=`<path d="${d}" fill="none" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round"/>`;
      return out}
    return `<path d="${d}" fill="${fill}" ${line?`stroke="${line}" stroke-width="${lw}" stroke-linejoin="round"`:''} ${extra||''}/>`};
  // hoa văn lông
  const markHead=[],markBody=[];
  if(C.pat==='stripe'){const sw=st==='C'?4:5;
    markHead.push(`<path d="M${hx} ${hy-hry} v${hry*.32} M${hx-11} ${hy-hry*.98} q2 ${hry*.2} 4 ${hry*.26} M${hx+11} ${hy-hry*.98} q-2 ${hry*.2} -4 ${hry*.26}" stroke="${mark}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`,
      `<path d="M${hx-hrx} ${hy+4} h${hrx*.26} M${hx-hrx} ${hy+13} h${hrx*.2} M${hx+hrx} ${hy+4} h${-hrx*.26} M${hx+hrx} ${hy+13} h${-hrx*.2}" stroke="${mark}" stroke-width="${sw}" stroke-linecap="round"/>`);
    for(let i=0;i<3;i++)markBody.push(`<path d="M${hx-brx-2} ${by-bry*.3+i*bry*.42} q${brx*.3} ${-4} ${brx*.42} 2 M${hx+brx+2} ${by-bry*.3+i*bry*.42} q${-brx*.3} -4 ${-brx*.42} 2" stroke="${mark}" stroke-width="${sw+1}" stroke-linecap="round" fill="none"/>`)}
  if(C.pat==='calico'){markHead.push(`<path d="${closed(ell(hx-hrx*.62,hy-hry*.55,hrx*.5,hry*.45,12))}" fill="${C.mark}"/><path d="${closed(ell(hx+hrx*.7,hy-hry*.62,hrx*.42,hry*.4,12))}" fill="${C.mark2}"/>`);
    markBody.push(`<path d="${closed(ell(hx+brx*.6,by-bry*.2,brx*.5,bry*.45,12))}" fill="${C.mark}"/><path d="${closed(ell(hx-brx*.75,by+bry*.25,brx*.38,bry*.35,12))}" fill="${C.mark2}"/>`)}
  if(C.pat==='point'){markHead.push(`<ellipse cx="${hx}" cy="${hy+hry*.3}" rx="${hrx*.42}" ry="${hry*.42}" fill="${mark}" opacity=".85"/>`)}
  // mặt
  const ex=hrx*G.eye,ey=hy+4;
  let eyes='';
  const happyArc=(x)=>`<path d="M${x-7} ${ey+2} q7 -9 14 0" stroke="${C.line||'#3B2A28'}" stroke-width="${st==='C'?3:3.2}" fill="none" stroke-linecap="round"/>`;
  const sleepArc=(x)=>`<path d="M${x-7} ${ey} q7 7 14 0" stroke="${C.line||'#3B2A28'}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const dark=o.coat==='den'?'#1F1A1D':'#2E2224';
  const eyeOpen=(x,s)=>{
    if(st==='A')return `<ellipse cx="${x}" cy="${ey}" rx="5.6" ry="7" fill="${dark}"/><circle cx="${x+1.8}" cy="${ey-2.6}" r="2.1" fill="#fff"/>`;
    if(st==='B')return `<circle cx="${x}" cy="${ey}" r="4.6" fill="#2E2224"/><circle cx="${x+1.5}" cy="${ey-1.6}" r="1.4" fill="#fff"/>`;
    if(st==='C')return `<path d="M${x-9} ${ey} q9 -10 18 0 q-9 10 -18 0z" fill="${C.eye}"/><ellipse cx="${x}" cy="${ey}" rx="2.2" ry="5.4" fill="#1d1a1a"/><circle cx="${x+2.5}" cy="${ey-2.5}" r="1.5" fill="#fff"/>`;
    return `<ellipse cx="${x}" cy="${ey}" rx="10.5" ry="12.5" fill="#2B1E22"/><ellipse cx="${x}" cy="${ey+2}" rx="8.4" ry="10" fill="url(#${id}ir)"/><ellipse cx="${x}" cy="${ey+2}" rx="4" ry="6" fill="#1E1416"/><circle cx="${x+3.4}" cy="${ey-3.6}" r="3.6" fill="#fff"/><circle cx="${x-3.2}" cy="${ey+5.5}" r="1.7" fill="#fff" opacity=".9"/><path d="M${x-11} ${ey-9} q11 -9 22 0" stroke="#2B1E22" stroke-width="3.4" fill="none" stroke-linecap="round"/>`};
  if(st==='D')defs.push(`<linearGradient id="${id}ir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(C.eye,-.35)}"/><stop offset="1" stop-color="${shade(C.eye,.35)}"/></linearGradient>`);
  if(mood==='vui')eyes=happyArc(hx-ex)+happyArc(hx+ex);
  else if(mood==='ngu')eyes=sleepArc(hx-ex)+sleepArc(hx+ex);
  else{eyes=eyeOpen(hx-ex,-1)+eyeOpen(hx+ex,1);
    if(mood==='doi')eyes+=`<path d="M${hx-ex-9} ${ey-12} l14 4 M${hx+ex+9} ${ey-12} l-14 4" stroke="${C.line||'#3B2A28'}" stroke-width="2.6" stroke-linecap="round"/><path d="M${hx+ex+5} ${ey+9} q3 6 0 9 q-3 -3 0 -9z" fill="#8FD3FF"/>`}
  const ny=hy+17,nose=`<path d="M${hx-4} ${ny} h8 l-4 4z" fill="${o.coat==='den'?'#C98A97':'#F08A9A'}" stroke="${o.coat==='den'?'#C98A97':'#E07386'}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const ml=C.line||(st==='C'?'#5a4040':G.line);
  let mouth;
  if(mood==='vui')mouth=`<path d="M${hx-7} ${ny+5} q7 12 14 0z" fill="#E96A7E" stroke="${ml}" stroke-width="2" stroke-linejoin="round"/>`;
  else if(mood==='doi')mouth=`<path d="M${hx-7} ${ny+10} q3.5 -4 7 0 q3.5 4 7 0" stroke="${ml}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  else mouth=`<path d="M${hx-7} ${ny+6} q3.5 4 7 0 q3.5 4 7 0" stroke="${ml}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const cheeks=st==='C'?'':`<ellipse cx="${hx-ex-7}" cy="${ey+13}" rx="7" ry="4.4" fill="#FF8FA6" opacity="${st==='D'?.55:.45}"/><ellipse cx="${hx+ex+7}" cy="${ey+13}" rx="7" ry="4.4" fill="#FF8FA6" opacity="${st==='D'?.55:.45}"/>`;
  const whisk=st==='A'?'':`<path d="M${hx-hrx*.55} ${ny+2} l-${hrx*.42} -4 M${hx-hrx*.55} ${ny+7} l-${hrx*.42} 3 M${hx+hrx*.55} ${ny+2} l${hrx*.42} -4 M${hx+hrx*.55} ${ny+7} l${hrx*.42} 3" stroke="${o.coat==='den'?'#9a8f95':(st==='C'?'#ffffff':'#6b4b4b')}" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`;
  const muzzle=`<ellipse cx="${hx-7}" cy="${ny+6}" rx="9" ry="7" fill="${light}"/><ellipse cx="${hx+7}" cy="${ny+6}" rx="9" ry="7" fill="${light}"/>`;
  // bóng đổ khối (kiểu C, D)
  const shadeHead=st==='C'?`<path d="${closed(ell(hx+hrx*1.05,hy+hry*.3,hrx*.42,hry*1.1,16))}" fill="${shade(base,-.12)}" clip-path="url(#${id}ch)"/>`:'';
  const shadeBody=st==='C'?`<path d="${closed(ell(hx+brx*1.05,by+bry*.2,brx*.45,bry*1.2,16))}" fill="${shade(base,-.12)}" clip-path="url(#${id}cb)"/>`:'';
  const belly=`<ellipse cx="${hx}" cy="${by+bry*.15}" rx="${brx*.5}" ry="${bry*.62}" fill="${fillOf(light)}" clip-path="url(#${id}cb)"/>`;
  const pointPaw=C.pat==='point'?mark:(C.pat==='socks'?'#F4EEF0':light);
  const tailC=C.pat==='point'?mark:(C.pat==='calico'?C.mark2:base);
  const earInner=s=>`<path d="${closed(J(earIn(s)))}" fill="${C.pat==='point'?mark:C.ear}" ${rough?'transform="translate(2 1.5)"':''}/>`;
  const tailSvg=(line?`<path d="${tail}" stroke="${line}" stroke-width="${st==='C'?0:18+lw*1.2}" fill="none" stroke-linecap="round"/>`:'')+`<path d="${tail}" stroke="${tailC}" stroke-width="18" fill="none" stroke-linecap="round"/>`+(C.pat==='stripe'?`<path d="${tail}" stroke="${mark}" stroke-width="18" stroke-dasharray="5 9" fill="none" stroke-linecap="butt" opacity=".9"/>`:'');
  // quần áo mẫu (lòe loẹt)
  let back='',front='',hat='',face='';
  if(o.outfit){const P=Object.assign({sw:'#8E44FF',st:['#FFE14D','#3BEA7A','#FF6B2C','#2CD4FF','#FF4FB0'],hat:'#B8F000',band:'#FF2E93',dot:'#FF7A1A',fe:'#2CD4FF',gl:'#FF8AD8',gs:'#FF2E93',r1:'#FFE14D',r2:'#FF4FB0'},o.pal||{}),W=Object.assign({hat:1,glass:1,sw:1,ruff:1},o.wear||{});
    front=(W.sw?`<g clip-path="url(#${id}cb)"><rect x="${hx-brx-4}" y="${by-bry}" width="${brx*2+8}" height="${bry*2}" fill="${P.sw}"/>${[0,1,2,3].map(i=>`<path d="M${hx-brx-4} ${by-bry*.6+i*13} l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7" stroke="${P.st[i%P.st.length]}" stroke-width="4.4" fill="none" stroke-linejoin="round"/>`).join('')}${[...Array(14)].map((_,i)=>`<circle cx="${hx-brx+((i*37)%(brx*2))}" cy="${by-bry*.8+((i*23)%(bry*1.7))}" r="2.2" fill="#fff" opacity=".9"/>`).join('')}</g>`:'')+
      (line&&W.sw?`<path d="${body}" fill="none" stroke="${line}" stroke-width="${lw}"/>`:'')+
      (W.ruff?`<g>${[...Array(9)].map((_,i)=>{const a=Math.PI*(1.08+i*.105);return `<ellipse cx="${R(hx+Math.cos(a)*-34)}" cy="${R(by-bry*.92+Math.sin(a)*-6+6)}" rx="10" ry="7" fill="${i%2?P.r1:P.r2}" stroke="${line||'#C2187A'}" stroke-width="1.8"/>`}).join('')}</g>`:'');
    const ty=hy-hry-8;
    hat=`<g transform="rotate(-10 ${hx} ${ty})"><ellipse cx="${hx}" cy="${ty+12}" rx="40" ry="9" fill="${P.hat}" stroke="${line||'#5d7a00'}" stroke-width="2.4"/><path d="M${hx-24} ${ty+12} v-46 q24 -8 48 0 v46z" fill="${P.hat}" stroke="${line||'#5d7a00'}" stroke-width="2.4"/><rect x="${hx-24}" y="${ty-4}" width="48" height="10" fill="${P.band}"/>${[[-14,-22],[8,-28],[-2,-12],[14,-14],[-16,-34]].map(([x,y])=>`<circle cx="${hx+x}" cy="${ty+y}" r="3.4" fill="${P.dot}"/>`).join('')}<path d="M${hx+20} ${ty-4} q22 -30 4 -54 q6 26 -12 50" fill="${P.fe}" stroke="${line||'#0a7da0'}" stroke-width="1.8"/></g>`;
    const heart=(x)=>`<path d="M${x} ${ey+9} c-14 -9 -14 -22 -5 -22 c3 0 5 3 5 5 c0 -2 2 -5 5 -5 c9 0 9 13 -5 22z" fill="${P.gl}" fill-opacity=".85" stroke="${P.gs}" stroke-width="3"/>`;
    face=heart(hx-ex)+heart(hx+ex)+`<path d="M${hx-ex+8} ${ey-6} q${ex-8} -6 ${(ex-8)*2} 0" stroke="${P.gs}" stroke-width="3" fill="none"/>`;
    if(!W.hat)hat='';if(!W.glass)face='';
  }
  const extra=mood==='ngu'?`<text x="${hx+hrx*.7}" y="${hy-hry*.9}" font-size="20" font-weight="900" fill="#8E7CC3" font-family="Nunito,sans-serif">z</text><text x="${hx+hrx*.95}" y="${hy-hry*1.2}" font-size="15" font-weight="900" fill="#8E7CC3" font-family="Nunito,sans-serif">z</text>`
    :mood==='doi'?`<g transform="translate(${hx+hrx*.62} ${hy-hry*1.22})"><ellipse cx="0" cy="0" rx="22" ry="15" fill="#fff" stroke="#E5C9C4" stroke-width="2"/><circle cx="-14" cy="18" r="4" fill="#fff" stroke="#E5C9C4" stroke-width="2"/><path d="M-12 0 q8 -9 18 0 q-10 9 -18 0z M6 0 l7 -6 v12z" fill="#5BA7D9"/><circle cx="-6" cy="-1.5" r="1.4" fill="#fff"/></g>`:'';
  const g=`${tailSvg}${S(body,fillOf(base))}${shadeBody}<g clip-path="url(#${id}cb)">${markBody.join('')}</g>${belly}${line&&!rough?`<path d="${body}" fill="none" stroke="${line}" stroke-width="${lw}"/>`:''}${front}
    ${S(paw(-1),pointPaw)}${S(paw(1),pointPaw)}
    ${S(earL,fillOf(base))}${S(earR,fillOf(base))}${earInner(-1)}${earInner(1)}
    ${S(head,fillOf(base))}${shadeHead}<g clip-path="url(#${id}ch)">${markHead.join('')}</g>${line&&!rough?`<path d="${head}" fill="none" stroke="${line}" stroke-width="${lw}"/>`:''}
    ${muzzle}${cheeks}${whisk}${eyes}${nose}${mouth}${face}${hat}${extra}`;
  const vb=o.outfit?'-14 -34 228 250':'0 10 200 200';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${C.n}"><defs>${defs.join('')}</defs><ellipse cx="${hx}" cy="${by+bry+6}" rx="${brx*1.35}" ry="7" fill="#000" opacity=".08"/><g ${st==='D'?`filter="url(#${id}stk)"`:''}>${g}</g></svg>`;
}
return {catSVG,COATS};
})();
// Mèo xấu xấu hèn hèn. UglyCat.svg({style:'E'|'F'|'G'|'H', coat, mood:'binh'|'vui'|'doi'|'ngu', outfit, id, seed})
var UglyCat=(function(){
const R=n=>Math.round(n*10)/10;
function rng(s){s=s%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647}
function ell(cx,cy,rx,ry,n){n=n||22;const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return p}
function jit(p,a,rnd){return p.map(([x,y])=>[x+(rnd()-.5)*a,y+(rnd()-.5)*a])}
function closed(p){const n=p.length;let d=`M${R(p[0][0])} ${R(p[0][1])}`;
  for(let i=0;i<n;i++){const p0=p[(i-1+n)%n],p1=p[i],p2=p[(i+1)%n],p3=p[(i+2)%n];
    d+=`C${R(p1[0]+(p2[0]-p0[0])/6)} ${R(p1[1]+(p2[1]-p0[1])/6)} ${R(p2[0]-(p3[0]-p1[0])/6)} ${R(p2[1]-(p3[1]-p1[1])/6)} ${R(p2[0])} ${R(p2[1])}`}
  return d+'Z'}
function open(p){const n=p.length;let d=`M${R(p[0][0])} ${R(p[0][1])}`;
  for(let i=0;i<n-1;i++){const p0=p[Math.max(0,i-1)],p1=p[i],p2=p[i+1],p3=p[Math.min(n-1,i+2)];
    d+=`C${R(p1[0]+(p2[0]-p0[0])/6)} ${R(p1[1]+(p2[1]-p0[1])/6)} ${R(p2[0]-(p3[0]-p1[0])/6)} ${R(p2[1]-(p3[1]-p1[1])/6)} ${R(p2[0])} ${R(p2[1])}`}
  return d}
const COATS={
  cam:{n:'Mướp cam',base:'#F2A24F',light:'#FFE2BD',mark:'#D0741F',ear:'#F7A9A0',pat:'stripe'},
  den:{n:'Mèo mun',base:'#3A3337',light:'#5A5157',mark:'#29232A',ear:'#B98290',pat:'none',dark:1},
  tam:{n:'Tam thể',base:'#FFF8EE',light:'#FFFFFF',mark:'#EE9440',mark2:'#3A3337',ear:'#F7A9A0',pat:'calico'},
  xiem:{n:'Xiêm',base:'#F1E3CD',light:'#FFF6E8',mark:'#6A4636',ear:'#8E6352',pat:'point'},
  xam:{n:'Xám tro',base:'#A9B0BF',light:'#E4E8EF',mark:'#7F879C',ear:'#EFADB7',pat:'stripe'}
};
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;
  const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}

function svg(o){
  const st=o.style||'E',C=COATS[o.coat||'cam'],id=o.id||('u'+Math.random().toString(36).slice(2,7)),mood=o.mood||'binh';
  const rnd=rng(o.seed||11),L=C.dark?'#151113':'#2B2022';
  const defs=[];let parts='';
  // hình theo kiểu
  let head,body,headPts,bodyPts,eyeL,eyeR,eyeY,noseY,top,bodyBox,earL,earR,tail,feet='',extraBack='',extraFront='';
  const lw={E:4.2,F:2.8,G:3,H:2.6}[st];
  if(st==='E'){ // khoai tây: một cục, mắt lệch
    const p=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2,s=Math.sin(a);p.push([100+Math.cos(a)*(46+(s>0?16*s:0)),118+s*(s>0?70:62)])}
    headPts=jit(p,7,rnd);head=closed(headPts);body=null;bodyPts=null;
    eyeY=92;eyeL=[80,90];eyeR=[124,96];noseY=112;top=[96,58];bodyBox=[100,150,58,40];
    earL=closed(jit([[60,78],[56,40],[64,34],[84,62]],3,rnd));
    earR=closed(jit([[112,60],[132,42],[150,50],[138,58],[146,80]],3,rnd)); // tai gập
    tail=open(jit([[150,160],[176,150],[170,122],[182,108]],4,rnd));
    feet=[78,122].map(x=>`<path d="${closed(jit(ell(x,186,13,7,10),3,rnd))}" fill="${C.pat==='point'?C.mark:C.light}" stroke="${L}" stroke-width="${lw}"/>`).join('');
  }else if(st==='F'){ // hèn: co rúm, tai cụp, run
    bodyPts=ell(100,164,60,28,20);body=closed(bodyPts);headPts=ell(100,112,52,40,22);head=closed(headPts);
    eyeY=106;eyeL=[80,106];eyeR=[120,106];noseY=124;top=[100,72];bodyBox=[100,164,60,28];
    earL=closed([[58,96],[22,92],[28,82],[62,82]]);earR=closed([[142,96],[178,92],[172,82],[138,82]]);
    tail=open([[150,176],[120,192],[80,192],[56,184]]);
    feet=[84,116].map(x=>`<ellipse cx="${x}" cy="${188}" rx="11" ry="6" fill="${C.pat==='point'?C.mark:C.light}" stroke="${L}" stroke-width="${lw}"/>`).join('');
    extraBack=[[18,120],[22,150],[182,120],[178,150]].map(([x,y],i)=>`<path d="M${x} ${y} q${i<2?-6:6} 6 0 12 q${i<2?-6:6} 6 0 12" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/>`).join('');
  }else if(st==='G'){ // chán đời: béo ụ, mí sụp
    bodyPts=ell(100,150,64,48,22);body=closed(bodyPts);
    const hp=[];for(let i=0;i<26;i++){const a=i/26*Math.PI*2,c=Math.cos(a),s=Math.sin(a);const tuft=Math.abs(c)>.75&&s>-.2?(i%2?7:0):0;hp.push([100+c*(52+tuft),96+s*38])}
    headPts=hp;head=closed(hp);
    eyeY=92;eyeL=[80,92];eyeR=[120,92];noseY=106;top=[100,58];bodyBox=[100,150,64,48];
    earL=closed([[60,76],[60,52],[78,64]]);earR=closed([[140,76],[140,52],[122,64]]);
    tail=open([[160,170],[184,168],[190,150]]);
    feet=[80,120].map(x=>`<ellipse cx="${x}" cy="${194}" rx="15" ry="7" fill="${C.pat==='point'?C.mark:C.light}" stroke="${L}" stroke-width="${lw}"/>`).join('');
  }else{ // H nguệch ngoạc trẻ con
    headPts=jit(ell(100,86,42,38,14),8,rnd);head=closed(headPts);bodyPts=jit(ell(102,148,34,28,12),8,rnd);body=closed(bodyPts);
    eyeY=84;eyeL=[84,82];eyeR=[114,87];noseY=98;top=[100,50];bodyBox=[102,148,34,28];
    earL=closed(jit([[66,64],[62,30],[88,52]],5,rnd));earR=closed(jit([[112,50],[142,34],[136,70]],5,rnd));
    tail=open(jit([[134,150],[156,140],[150,124],[168,112],[162,100]],6,rnd));
    feet=[[80,170,74,198],[94,175,92,200],[112,175,116,200],[124,168,132,196]].map(([a,b,c,d])=>`<path d="M${a} ${b} L${c} ${d}" stroke="${L}" stroke-width="3" stroke-linecap="round"/><ellipse cx="${c}" cy="${d}" rx="5" ry="3" fill="${L}"/>`).join('');
  }
  defs.push(`<clipPath id="${id}ch"><path d="${head}"/></clipPath>`);if(body)defs.push(`<clipPath id="${id}cb"><path d="${body}"/></clipPath>`);
  const bodyClip=body?`url(#${id}cb)`:`url(#${id}ch)`;
  if(st==='H')defs.push(`<pattern id="${id}h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 0V7" stroke="${shade(C.base,-.18)}" stroke-width="2.6"/></pattern>`);
  const fillS=(d,c,clip)=>st==='H'?`<path d="${d}" fill="${c}" transform="translate(3 2)" opacity=".92"/><path d="${d}" fill="url(#${id}h)" transform="translate(3 2)"/><path d="${d}" fill="none" stroke="${L}" stroke-width="${lw}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${L}" stroke-width="1.2" transform="translate(-1.5 1)" opacity=".6"/>`
    :`<path d="${d}" fill="${c}" stroke="${L}" stroke-width="${lw}" stroke-linejoin="round"/>`;
  // hoa văn
  const mk=[];
  if(C.pat==='stripe'){mk.push(`<path d="M${top[0]-8} ${top[1]+2} l3 16 M${top[0]+4} ${top[1]} l-1 18 M${top[0]+16} ${top[1]+4} l-4 14" stroke="${C.mark}" stroke-width="5" stroke-linecap="round"/>`);
    const [bx,by,brx,bry]=bodyBox;for(let i=0;i<3;i++)mk.push(`<path d="M${bx-brx-4} ${by-bry*.2+i*14} q14 ${-6+i*3} 26 ${2-i}" stroke="${C.mark}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${bx+brx+4} ${by-bry*.25+i*13} q-14 -5 -24 ${3+i}" stroke="${C.mark}" stroke-width="6" fill="none" stroke-linecap="round"/>`)}
  if(C.pat==='calico')mk.push(`<path d="${closed(jit(ell(eyeL[0]-6,eyeL[1]-14,24,20,10),6,rnd))}" fill="${C.mark2}"/><path d="${closed(jit(ell(bodyBox[0]+bodyBox[2]*.5,bodyBox[1],bodyBox[2]*.45,bodyBox[3]*.5,10),6,rnd))}" fill="${C.mark}"/><path d="${closed(jit(ell(eyeR[0]+18,eyeR[1]-24,18,14,10),5,rnd))}" fill="${C.mark}"/>`);
  if(C.pat==='point')mk.push(`<ellipse cx="${(eyeL[0]+eyeR[0])/2}" cy="${noseY}" rx="30" ry="24" fill="${C.mark}" opacity=".85"/>`);
  const belly=`<ellipse cx="${bodyBox[0]}" cy="${bodyBox[1]+bodyBox[3]*.2}" rx="${bodyBox[2]*.48}" ry="${bodyBox[3]*.6}" fill="${C.light}"/>`;
  // mặt
  const ex=(x,y,r,px,py)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${L}" stroke-width="2.4"/><circle cx="${x+px}" cy="${y+py}" r="${Math.max(1.6,r*.32)}" fill="${L}"/>`;
  let face='';
  const [lx,ly]=eyeL,[rx,ry]=eyeR,nx=(lx+rx)/2;
  const nose=`<path d="M${nx-4} ${noseY} h8 l-4 4z" fill="${C.dark?'#B98290':'#E97F92'}" stroke="${L}" stroke-width="1.4" stroke-linejoin="round"/>`;
  const bubble=`<g transform="translate(${nx+44} ${top[1]-14})"><ellipse rx="22" ry="15" fill="#fff" stroke="${L}" stroke-width="2"/><circle cx="-16" cy="18" r="4" fill="#fff" stroke="${L}" stroke-width="2"/><path d="M-12 0 q8 -9 18 0 q-10 9 -18 0z M6 0 l7 -6 v12z" fill="#5BA7D9" stroke="${L}" stroke-width="1.2"/></g>`;
  const zz=`<text x="${nx+40}" y="${top[1]-4}" font-size="22" font-weight="900" fill="#7E6BB8" font-family="Nunito,sans-serif">z</text><text x="${nx+56}" y="${top[1]-20}" font-size="16" font-weight="900" fill="#7E6BB8" font-family="Nunito,sans-serif">z</text>`;
  const snot=`<circle cx="${nx+9}" cy="${noseY+4}" r="9" fill="#BFE6FF" fill-opacity=".7" stroke="#7FC3EE" stroke-width="1.6"/><circle cx="${nx+6}" cy="${noseY}" r="2.2" fill="#fff"/>`;
  const drool=`<path d="M${nx+6} ${noseY+14} q2 10 0 16 q-4 -2 -3 -8" fill="#BFE6FF" stroke="#7FC3EE" stroke-width="1.4"/>`;
  if(st==='E'){
    if(mood==='ngu')face=`<path d="M${lx-8} ${ly} q8 5 16 0 M${rx-10} ${ry} q10 6 20 0" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>${nose}<path d="M${nx-8} ${noseY+10} q6 8 14 2" stroke="${L}" stroke-width="2.4" fill="#8B3A48"/>${snot}${zz}`;
    else if(mood==='vui')face=`<path d="M${lx-8} ${ly+2} q8 -9 16 0" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/>${ex(rx,ry,10,-3,4)}${nose}<path d="M${nx-14} ${noseY+8} q14 14 28 -4" stroke="${L}" stroke-width="2.6" fill="#8B3A48"/><path d="M${nx+2} ${noseY+14} q4 14 12 8 q2 -6 -2 -10z" fill="#FF8FA6" stroke="${L}" stroke-width="2"/>`;
    else face=`${ex(lx,ly,6.5,2.5,-1.5)}${ex(rx,ry,10,-4,3)}${nose}<path d="M${nx-12} ${noseY+12} l10 -3 l9 4 l6 -2" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${nx-2} ${noseY+9} v6 h4 v-6" fill="#fff" stroke="${L}" stroke-width="1.6"/>${mood==='doi'?drool+bubble:''}`;
  }else if(st==='F'){
    const big=(x,s)=>`<ellipse cx="${x}" cy="${eyeY}" rx="13" ry="15" fill="#fff" stroke="${L}" stroke-width="2.6"/><circle cx="${x+s}" cy="${eyeY+1}" r="2.2" fill="${L}"/>`;
    const brows=`<path d="M${lx-12} ${eyeY-22} q8 -6 14 -2 M${rx+12} ${eyeY-22} q-8 -6 -14 -2" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    const sweat=`<path d="M${rx+24} ${eyeY-18} q5 8 0 12 q-5 -4 0 -12z" fill="#9AD8FF" stroke="#5AAEDD" stroke-width="1.4"/><path d="M${lx-26} ${eyeY-6} q4 7 0 10 q-4 -3 0 -10z" fill="#9AD8FF" stroke="#5AAEDD" stroke-width="1.4"/>`;
    const teeth=(w)=>`<rect x="${nx-w}" y="${noseY+7}" width="${w*2}" height="10" rx="3" fill="#fff" stroke="${L}" stroke-width="2.2"/>${[...Array(Math.floor(w/3.5))].map((_,i)=>`<path d="M${nx-w+7*(i+1)} ${noseY+7} v10" stroke="${L}" stroke-width="1.4"/>`).join('')}`;
    if(mood==='ngu')face=`<path d="M${lx-10} ${eyeY} q10 6 20 0 M${rx-10} ${eyeY} q10 6 20 0" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>${brows}${nose}<path d="M${nx-5} ${noseY+9} q5 4 10 0" stroke="${L}" stroke-width="2.2" fill="none"/>${snot}${zz}`;
    else if(mood==='vui')face=`${big(lx,0)}${big(rx,0)}${brows}${nose}${teeth(14)}<path d="M${rx+22} ${eyeY-14} q5 8 0 12 q-5 -4 0 -12z" fill="#9AD8FF" stroke="#5AAEDD" stroke-width="1.4"/>`;
    else face=`${big(lx,mood==='doi'?0:-5)}${big(rx,mood==='doi'?0:-5)}${brows}${sweat}${nose}${teeth(mood==='doi'?7:11)}${mood==='doi'?`<path d="M${lx-4} ${eyeY+14} v26 M${rx+4} ${eyeY+14} v26" stroke="#7FC3EE" stroke-width="5" stroke-linecap="round" opacity=".8"/>`+bubble:''}`;
  }else if(st==='G'){
    const lid=(x,half)=>{defs.push(`<clipPath id="${id}l${x}"><rect x="${x-12}" y="${eyeY}" width="24" height="14"/></clipPath>`);return `<g clip-path="url(#${id}l${x})"><circle cx="${x}" cy="${eyeY}" r="9" fill="#F4E27A" stroke="${L}" stroke-width="2.4"/><circle cx="${x}" cy="${eyeY+3}" r="3" fill="${L}"/></g><path d="M${x-11} ${eyeY} h22" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`};
    const bags=`<path d="M${lx-8} ${eyeY+13} q8 5 16 0 M${rx-8} ${eyeY+13} q8 5 16 0" stroke="${shade(C.base,-.3)}" stroke-width="2" fill="none"/>`;
    const chin=`<path d="M${nx-26} ${noseY+26} q26 12 52 0" stroke="${L}" stroke-width="2.4" fill="none" opacity=".7"/>`;
    if(mood==='ngu')face=`<path d="M${lx-9} ${eyeY+2} h18 M${rx-9} ${eyeY+2} h18" stroke="${L}" stroke-width="3" stroke-linecap="round"/>${bags}${nose}<ellipse cx="${nx}" cy="${noseY+13}" rx="6" ry="5" fill="#8B3A48" stroke="${L}" stroke-width="2"/>${drool}${zz}${chin}`;
    else if(mood==='vui')face=`${lid(lx,true)}<path d="M${rx-9} ${eyeY+1} q9 -8 18 0" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>${bags}${nose}<path d="M${nx-8} ${noseY+10} q8 3 16 -2" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>${chin}`;
    else face=`${lid(lx,true)}${lid(rx,true)}${bags}${nose}<path d="M${nx-9} ${noseY+12} q9 -3 18 1" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>${chin}${mood==='doi'?drool+bubble:''}`;
  }else{
    if(mood==='ngu')face=`<path d="M${lx-6} ${ly} h12 M${rx-6} ${ry} h12" stroke="${L}" stroke-width="3" stroke-linecap="round"/><path d="M${nx-6} ${noseY+8} q6 6 12 0" stroke="${L}" stroke-width="2.4" fill="none"/>${zz}`;
    else if(mood==='vui')face=`<circle cx="${lx}" cy="${ly}" r="4" fill="${L}"/><circle cx="${rx}" cy="${ry}" r="6" fill="${L}"/><path d="M${nx-16} ${noseY+4} q18 22 34 -2" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else face=`<circle cx="${lx}" cy="${ly}" r="4" fill="${L}"/><path d="M${rx-5} ${ry-5} l10 10 M${rx+5} ${ry-5} l-10 10" stroke="${L}" stroke-width="3" stroke-linecap="round"/><path d="M${nx-12} ${noseY+10} l8 -4 l8 4 l8 -4" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${mood==='doi'?bubble:''}`;
    face+=`<path d="M${lx-14} ${noseY} l-22 -6 M${lx-14} ${noseY+5} l-24 2 M${rx+14} ${noseY+2} l20 -10 M${rx+14} ${noseY+7} l24 4" stroke="${L}" stroke-width="2" stroke-linecap="round"/>`;
  }
  const whisk=st==='H'?'':`<path d="M${lx-16} ${noseY+2} l-24 -3 M${lx-16} ${noseY+8} l-22 6 M${rx+16} ${noseY+2} l26 -8 M${rx+16} ${noseY+7} l18 1" stroke="${C.dark?'#8d8389':L}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
  const cheeks=st==='G'||st==='H'?'':`<ellipse cx="${lx-10}" cy="${eyeY+16}" rx="7" ry="4" fill="#FF8FA6" opacity=".5"/><ellipse cx="${rx+10}" cy="${eyeY+16}" rx="7" ry="4" fill="#FF8FA6" opacity=".5"/>`;
  const muzzle=st==='H'?'':`<ellipse cx="${nx-7}" cy="${noseY+6}" rx="9" ry="7" fill="${C.light}"/><ellipse cx="${nx+7}" cy="${noseY+6}" rx="9" ry="7" fill="${C.light}"/>`;
  // quần áo mẫu
  let suit='',hat='',glass='';
  if(o.outfit){const P=Object.assign({sw:'#8E44FF',st:['#FFE14D','#3BEA7A','#FF6B2C','#2CD4FF','#FF4FB0'],hat:'#B8F000',band:'#FF2E93',dot:'#FF7A1A',fe:'#2CD4FF',gl:'#FF8AD8',gs:'#FF2E93',r1:'#FFE14D',r2:'#FF4FB0'},o.pal||{}),W=Object.assign({hat:1,glass:1,sw:1,ruff:1},o.wear||{});const [bx,by,brx,bry]=bodyBox;
    const clip=st==='E'?`<clipPath id="${id}cs"><rect x="0" y="${by-bry+8}" width="200" height="200"/></clipPath>`:'';defs.push(clip);
    suit=`<g clip-path="${bodyClip}"><g ${st==='E'?`clip-path="url(#${id}cs)"`:''}><rect x="${bx-brx-12}" y="${by-bry-6}" width="${brx*2+24}" height="${bry*2+60}" fill="${P.sw}"/>${[0,1,2,3,4].map(i=>`<path d="M${bx-brx-12} ${by-bry+8+i*12} ${[...Array(12)].map((_,k)=>`l9 ${k%2?7:-7}`).join(' ')}" stroke="${P.st[i%P.st.length]}" stroke-width="4.4" fill="none"/>`).join('')}</g></g>`;
    const tx=top[0],ty=top[1];
    hat=`<g transform="rotate(${st==='F'?14:-12} ${tx} ${ty})"><ellipse cx="${tx}" cy="${ty}" rx="34" ry="8" fill="${P.hat}" stroke="${L}" stroke-width="2.4"/><path d="M${tx-20} ${ty} v-40 q20 -7 40 0 v40z" fill="${P.hat}" stroke="${L}" stroke-width="2.4"/><rect x="${tx-20}" y="${ty-12}" width="40" height="9" fill="${P.band}"/>${[[-12,-22],[8,-30],[2,-18]].map(([x,y])=>`<circle cx="${tx+x}" cy="${ty+y}" r="3.2" fill="${P.dot}"/>`).join('')}<path d="M${tx+16} ${ty-10} q20 -28 4 -48 q5 24 -10 44" fill="${P.fe}" stroke="${L}" stroke-width="1.8"/></g>`;
    const heart=(x,y)=>`<path d="M${x} ${y+9} c-14 -9 -14 -22 -5 -22 c3 0 5 3 5 5 c0 -2 2 -5 5 -5 c9 0 9 13 -5 22z" fill="${P.gl}" fill-opacity=".85" stroke="${P.gs}" stroke-width="3"/>`;
    glass=heart(lx,ly)+heart(rx,ry)+`<path d="M${lx+8} ${ly-6} Q${nx} ${Math.min(ly,ry)-12} ${rx-8} ${ry-6}" stroke="${P.gs}" stroke-width="3" fill="none"/>`;
    if(!W.hat)hat='';if(!W.glass)glass='';if(!W.sw)suit='';
  }
  const tailW=st==='H'?0:16,tailC=C.pat==='point'?C.mark:(C.pat==='calico'?C.mark2:C.base);
  const tailS=st==='H'?`<path d="${tail}" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>`:`<path d="${tail}" stroke="${L}" stroke-width="${tailW+lw*2}" fill="none" stroke-linecap="round"/><path d="${tail}" stroke="${tailC}" stroke-width="${tailW}" fill="none" stroke-linecap="round"/>`;
  const earIn=st==='H'?'':`<g opacity=".9">${[earL,earR].map(d=>`<path d="${d}" fill="${C.pat==='point'?C.mark:C.ear}" transform-origin="100 70" transform="scale(.6)" style="transform-box:fill-box;transform-origin:center"/>`).join('')}</g>`;
  const order=st==='F'?
    `${extraBack}${body?fillS(body,C.base):''}<g clip-path="${bodyClip}">${mk.join('')}${belly}</g>${suit}${body?`<path d="${body}" fill="none" stroke="${L}" stroke-width="${lw}"/>`:''}${feet}${tailS}${fillS(earL,C.base)}${fillS(earR,C.base)}${fillS(head,C.base)}<g clip-path="url(#${id}ch)">${mk.slice(0,1).join('')}</g><path d="${head}" fill="none" stroke="${L}" stroke-width="${lw}"/>`
    :`${extraBack}${tailS}${body?fillS(body,C.base):''}${body?`<g clip-path="${bodyClip}">${mk.join('')}${belly}</g>${suit}<path d="${body}" fill="none" stroke="${L}" stroke-width="${lw}"/>`:''}${feet}${fillS(earL,C.base)}${fillS(earR,C.base)}${earIn}${fillS(head,C.base)}<g clip-path="url(#${id}ch)">${mk.join('')}${body?'':belly}</g>${body?'':suit}<path d="${head}" fill="none" stroke="${L}" stroke-width="${lw}"/>`;
  parts=`${order}${muzzle}${cheeks}${whisk}${face}${glass}${hat}`;
  const vb=o.outfit?'-14 -34 228 250':'-4 4 208 208';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${C.n}"><defs>${defs.join('')}</defs><ellipse cx="100" cy="200" rx="66" ry="7" fill="#000" opacity=".08"/>${parts}</svg>`;
}
return {svg,COATS};
})();
// Mụt Ruồi: mèo khoai tây nét mực của Na. MR.svg({shape:'goc'|'cao'|'dai', mood, wear:{mu,kinh,co,ao}, flies, id})
// MR.icon(itemId) vẽ riêng món đồ cho cửa hàng.
var MR=(function(){
const R=n=>Math.round(n*10)/10;
function rng(s){s=s%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647}
function ell(cx,cy,rx,ry,n){n=n||22;const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return p}
function jit(p,a,rnd){return p.map(([x,y])=>[x+(rnd()-.5)*a,y+(rnd()-.5)*a])}
function closed(p){const n=p.length;let d=`M${R(p[0][0])} ${R(p[0][1])}`;
  for(let i=0;i<n;i++){const p0=p[(i-1+n)%n],p1=p[i],p2=p[(i+1)%n],p3=p[(i+2)%n];
    d+=`C${R(p1[0]+(p2[0]-p0[0])/6)} ${R(p1[1]+(p2[1]-p0[1])/6)} ${R(p2[0]-(p3[0]-p1[0])/6)} ${R(p2[1]-(p3[1]-p1[1])/6)} ${R(p2[0])} ${R(p2[1])}`}
  return d+'Z'}
function open(p){const n=p.length;let d=`M${R(p[0][0])} ${R(p[0][1])}`;
  for(let i=0;i<n-1;i++){const p0=p[Math.max(0,i-1)],p1=p[i],p2=p[i+1],p3=p[Math.min(n-1,i+2)];
    d+=`C${R(p1[0]+(p2[0]-p0[0])/6)} ${R(p1[1]+(p2[1]-p0[1])/6)} ${R(p2[0]-(p3[0]-p1[0])/6)} ${R(p2[1]-(p3[1]-p1[1])/6)} ${R(p2[0])} ${R(p2[1])}`}
  return d}
function sample(p,step){const out=[];const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const k=Math.max(1,Math.round(L/step));
  for(let j=0;j<k;j++){const t=j/k;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,b[0]-a[0],b[1]-a[1]])}}return out}
const INK='#1E1B1C',PAPER='#FBF7F0',PATCH='#57525A',PINK='#F2A7B4';
const ink=(w)=>`stroke="${INK}" stroke-width="${w||1.6}" stroke-linejoin="round" stroke-linecap="round"`;
// khung từng dáng
function geo(v){
  if(v==='dai'){const p=[];for(let i=0;i<26;i++){const a=i/26*Math.PI*2,c=Math.cos(a),s=Math.sin(a);p.push([100+c*76,140+s*(s>0?44:52)+(c>0.3&&s<0?-c*14:0)])}
    return {p,eye:[[118,112,6.5],[150,108,10]],nose:[136,128],top:[136,84],ears:[[[112,96],[108,62],[126,82]],[[150,82],[170,62],[176,92]]],
      feet:[[48,184],[74,188],[128,188],[150,184]],tail:[[26,150],[8,140],[10,120],[22,112]],belly:[96,160,48,22],neck:[136,150,30],tailBase:[26,150]}}
  if(v==='cao'){const p=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2,c=Math.cos(a),s=Math.sin(a);p.push([100+c*(36+(s>0?10*s:0)),112+s*(s>0?82:72)])}
    return {p,eye:[[78,74,8],[124,78,11]],nose:[101,96],top:[100,40],ears:[[[70,58],[56,18],[88,44]],[[112,44],[146,20],[132,60]]],
      feet:[[84,194],[118,194]],tail:[[134,160],[160,166],[168,140],[156,124]],belly:[100,150,26,36],neck:[100,122,36],tailBase:[134,160],sweat:1}}
  const p=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2,s=Math.sin(a);p.push([100+Math.cos(a)*(46+(s>0?16*s:0)),118+s*(s>0?70:62)])}
  return {p,eye:[[80,90,6.5],[124,96,10]],nose:[101,112],top:[96,58],ears:[[[60,78],[56,40],[84,62]],[[112,60],[132,42],[146,80]]],
    feet:[[78,186],[122,186]],tail:[[150,160],[176,150],[170,122],[182,108]],belly:[100,150,34,32],neck:[100,138,44],tailBase:[150,160]};
}
// ---------- quần áo (nét mực, màu chói) ----------
const W={
 // mũ: (tx,ty) là đỉnh đầu
 m_len:(x,y)=>`<g transform="rotate(-8 ${x} ${y})"><path d="M${x-28} ${y+6} Q${x-26} ${y-30} ${x} ${y-32} Q${x+26} ${y-30} ${x+28} ${y+6}Z" fill="#8FA3C0" ${ink()}/><path d="M${x-30} ${y+6} h60 v-9 h-60z" fill="#6F84A3" ${ink()}/>${[-20,-10,0,10,20].map(d=>`<path d="M${x+d} ${y+6} v-9" ${ink(1)}/>`).join('')}<circle cx="${x+2}" cy="${y-36}" r="8" fill="#D9D2C6" ${ink()}/></g>`,
 m_no:(x,y)=>`<g transform="translate(${x-26} ${y+6}) rotate(-18)"><path d="M0 0 C-22 -22 -30 6 -6 6Z M0 0 C22 -22 30 6 6 6Z" fill="#FF8FC4" ${ink()}/><path d="M-4 4 l-8 18 M4 4 l9 17" ${ink(2.2)} stroke="#FF5DA8"/><circle cx="0" cy="2" r="6" fill="#FF5DA8" ${ink()}/><path d="M-16 -6 q4 -4 6 0 M14 -6 q-4 -4 -6 0" ${ink(1)} fill="none"/></g>`,
 m_bh:(x,y)=>`<g transform="rotate(-6 ${x} ${y})"><path d="M${x-32} ${y+8} Q${x-30} ${y-34} ${x} ${y-34} Q${x+30} ${y-34} ${x+32} ${y+8}Z" fill="#FFD23A" ${ink()}/><path d="M${x-36} ${y+8} h72" ${ink(3)}/><path d="M${x-14} ${y-18} l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#FF4F8B" ${ink(1)}/><path d="M${x+12} ${y-10} c-6 -5 -6 -11 0 -9 c6 -2 6 4 0 9z" fill="#4CCBFF" ${ink(1)}/><rect x="${x-4}" y="${y-30}" width="12" height="7" rx="2" fill="#7CE36B" ${ink(1)} transform="rotate(14 ${x} ${y-26})"/></g>`,
 m_chop:(x,y)=>`<g transform="rotate(-9 ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="34" ry="8" fill="#C5F23A" ${ink()}/><path d="M${x-20} ${y} L${x-18} ${y-40} Q${x} ${y-46} ${x+18} ${y-40} L${x+20} ${y}Z" fill="#C5F23A" ${ink()}/><path d="M${x-19} ${y-12} h38 v8 h-38z" fill="#FF3E9A"/>${[[-10,-28],[6,-34],[0,-20],[12,-22]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="3" fill="#FF8A2A" ${ink(.8)}/>`).join('')}<path d="M${x+16} ${y-12} Q${x+40} ${y-40} ${x+22} ${y-66} Q${x+26} ${y-38} ${x+10} ${y-16}" fill="#4CCBFF" ${ink(1.2)}/></g>`,
 m_vm:(x,y)=>`<g transform="rotate(-7 ${x} ${y})"><path d="M${x-26} ${y+4} L${x-30} ${y-26} L${x-14} ${y-12} L${x} ${y-34} L${x+14} ${y-12} L${x+30} ${y-26} L${x+26} ${y+4}Z" fill="#FFD84A" ${ink()}/>${[[-22,-4,'#FF4F8B'],[0,-6,'#4CCBFF'],[22,-4,'#7CE36B'],[0,-28,'#FF4F8B']].map(([a,b,c])=>`<circle cx="${x+a}" cy="${y+b}" r="4" fill="${c}" ${ink(1)}/>`).join('')}<path d="M${x-30} ${y-26} l-2 -4 M${x+30} ${y-26} l2 -4" ${ink(1)}/><path d="M${x-8} ${y-18} l2 -4 2 4" fill="none" stroke="#fff" stroke-width="1.4"/></g>`,
 m_dua:(x,y)=>`<g transform="rotate(-6 ${x} ${y})">${[-14,-6,2,10,18].map((d,i)=>`<path d="M${x+d-2} ${y-30} Q${x+d*1.6} ${y-62-i%2*10} ${x+d*2.2} ${y-70}" fill="none" stroke="#3BAA4A" stroke-width="7" stroke-linecap="round"/><path d="M${x+d-2} ${y-30} Q${x+d*1.6} ${y-62-i%2*10} ${x+d*2.2} ${y-70}" fill="none" ${ink(1)}/>`).join('')}<ellipse cx="${x}" cy="${y-12}" rx="30" ry="22" fill="#FFC93A" ${ink()}/>${[-16,-6,4,14].map(d=>`<path d="M${x+d-8} ${y-30} l18 34 M${x+d+8} ${y-30} l-18 34" stroke="#C98A1A" stroke-width="1.2"/>`).join('')}</g>`,
 m_ga:(x,y)=>`<g transform="rotate(-4 ${x} ${y})"><path d="M${x-30} ${y+6} Q${x-28} ${y-30} ${x} ${y-30} Q${x+28} ${y-30} ${x+30} ${y+6}Z" fill="#FFFFFF" ${ink()}/>${[-14,-2,10].map((d,i)=>`<path d="M${x+d-8} ${y-28} q2 -22 10 -16 q6 -14 10 6" fill="#FF3B3B" ${ink(1.3)}/>`).join('')}<path d="M${x+26} ${y-12} l18 4 -18 6z" fill="#FFA62B" ${ink(1.3)}/><path d="M${x+26} ${y-2} q8 8 2 16 q-8 -4 -4 -14" fill="#FF3B3B" ${ink(1.2)}/><circle cx="${x+14}" cy="${y-14}" r="6" fill="#fff" ${ink(1.2)}/><circle cx="${x+16}" cy="${y-12}" r="2.6" fill="${INK}"/></g>`,
 // kính: hai mắt (lx,ly,lr) (rx,ry,rr)
 k_tron:(l,r)=>`<circle cx="${l[0]}" cy="${l[1]}" r="${l[2]+6}" fill="#2B2B33" fill-opacity=".75" ${ink(2.4)}/><circle cx="${r[0]}" cy="${r[1]}" r="${r[2]+6}" fill="#2B2B33" fill-opacity=".75" ${ink(2.4)}/><path d="M${l[0]+l[2]+6} ${l[1]} Q${(l[0]+r[0])/2} ${Math.min(l[1],r[1])-8} ${r[0]-r[2]-6} ${r[1]}" fill="none" ${ink(2.2)}/><path d="M${l[0]-l[2]-2} ${l[1]-4} l3 -3" stroke="#fff" stroke-width="1.6"/>`,
 k_tim:(l,r)=>{const h=(x,y,s)=>`<path d="M${x} ${y+9*s} c${-15*s} ${-9*s} ${-15*s} ${-23*s} ${-5*s} ${-23*s} c${3*s} 0 ${5*s} ${3*s} ${5*s} ${5*s} c0 ${-2*s} ${2*s} ${-5*s} ${5*s} ${-5*s} c${10*s} 0 ${10*s} ${14*s} ${-5*s} ${23*s}z" fill="#FF8AD8" fill-opacity=".8" ${ink(1.6)}/>`;return h(l[0],l[1],1)+h(r[0],r[1],1.25)+`<path d="M${l[0]+9} ${l[1]-6} Q${(l[0]+r[0])/2} ${Math.min(l[1],r[1])-12} ${r[0]-11} ${r[1]-7}" fill="none" ${ink(1.6)}/>`},
 k_sao:(l,r)=>{const st=(x,y,s)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?7*s:16*s;d+=(i?'L':'M')+R(x+Math.cos(a)*q)+' '+R(y+Math.sin(a)*q)}return `<path d="${d}Z" fill="#FFE14D" fill-opacity=".9" ${ink(1.6)}/><circle cx="${x}" cy="${y}" r="${5*s}" fill="#FF8A2A" opacity=".7"/>`};return st(l[0],l[1],1)+st(r[0],r[1],1.2)+`<path d="M${l[0]+12} ${l[1]-3} L${r[0]-14} ${r[1]-3}" ${ink(1.8)}/>`},
 k_3d:(l,r)=>{const y=Math.min(l[1],r[1])-13,x0=l[0]-l[2]-10,x1=r[0]+r[2]+10,m=(l[0]+r[0])/2;return `<path d="M${x0} ${y} H${x1} V${y+26} H${m+6} L${m} ${y+18} L${m-6} ${y+26} H${x0}Z" fill="#FFFFFF" ${ink(1.6)}/><rect x="${x0+4}" y="${y+4}" width="${m-x0-12}" height="18" fill="#FF3B4E" opacity=".75"/><rect x="${m+8}" y="${y+4}" width="${x1-m-12}" height="18" fill="#2CC6FF" opacity=".75"/>`},
 k_lo:(l,r)=>{const sp=(x,y,dx,dy,rr)=>{let d=`M${x} ${y}`;for(let i=1;i<=6;i++)d+=` L${R(x+dx*i/6+(i%2?4:-4))} ${R(y+dy*i/6)}`;return `<path d="${d}" fill="none" ${ink(1.4)}/><circle cx="${x+dx}" cy="${y+dy}" r="${rr}" fill="#fff" ${ink(1.8)}/><circle cx="${x+dx+3}" cy="${y+dy+2}" r="${rr*.45}" fill="${INK}"/>`};return sp(l[0],l[1],-16,-26,11)+sp(r[0],r[1],18,-30,14)},
 // cổ: (cx,cy,w)
 c_chuong:(x,y,w)=>`<path d="M${x-w*.55} ${y-4} Q${x} ${y+8} ${x+w*.55} ${y-4}" fill="none" stroke="#E23B3B" stroke-width="6" stroke-linecap="round"/><path d="M${x-w*.55} ${y-4} Q${x} ${y+8} ${x+w*.55} ${y-4}" fill="none" ${ink(1)}/><circle cx="${x}" cy="${y+9}" r="6.5" fill="#FFD23A" ${ink(1.4)}/><path d="M${x-6} ${y+9} h12 M${x} ${y+12} v3" ${ink(1)}/>`,
 c_khan:(x,y,w)=>`<path d="M${x-w*.6} ${y-6} Q${x} ${y+4} ${x+w*.6} ${y-6} L${x+4} ${y+26} Q${x} ${y+30} ${x-4} ${y+26}Z" fill="#E23B3B" ${ink(1.5)}/>${[[-14,0],[10,0],[0,12],[-4,4],[16,-4]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="2" fill="#fff"/>`).join('')}`,
 c_beo:(x,y,w)=>[...Array(11)].map((_,i)=>`<ellipse cx="${R(x-w*.62+i*w*.124)}" cy="${R(y+(i%2)*3)}" rx="8" ry="6" fill="${['#FFE14D','#FF5DB8','#57E389','#4CCBFF','#FF7A3D','#B57BFF'][i%6]}" ${ink(1.2)}/>`).join(''),
 c_vang:(x,y,w)=>`${[...Array(13)].map((_,i)=>{const t=i/12,px=x-w*.6+t*w*1.2,py=y-4+Math.sin(t*Math.PI)*12;return `<ellipse cx="${R(px)}" cy="${R(py)}" rx="5" ry="3.6" fill="none" stroke="#E0A800" stroke-width="3" transform="rotate(${i%2?40:-40} ${R(px)} ${R(py)})"/>`}).join('')}<circle cx="${x}" cy="${y+22}" r="11" fill="#FFD23A" ${ink(1.5)}/><text x="${x}" y="${y+27}" text-anchor="middle" font-size="14" font-weight="900" fill="#A86E00" font-family="Nunito,sans-serif">$</text>`,
 c_vit:(x,y,w)=>`<ellipse cx="${x}" cy="${y+4}" rx="${w*.72}" ry="13" fill="#FFD23A" ${ink(1.6)}/><ellipse cx="${x}" cy="${y+1}" rx="${w*.45}" ry="5" fill="#E8B000"/><circle cx="${x+w*.6}" cy="${y-12}" r="11" fill="#FFD23A" ${ink(1.5)}/><circle cx="${x+w*.62}" cy="${y-15}" r="2.4" fill="${INK}"/><path d="M${x+w*.6+9} ${y-12} l10 2 -10 4z" fill="#FF8A2A" ${ink(1.1)}/>`,
};
// áo: tô cả phần thân dưới cổ, cắt theo dáng
function body(id,clip,x0,y0){const P=(c)=>`<rect x="-20" y="${y0}" width="240" height="220" fill="${c}"/>`;let o='';
  if(id==='a_thun')o=P('#E6ECF7')+`<path d="M${x0-12} ${y0+30} q12 -10 24 0 q-12 10 -24 0z M${x0+12} ${y0+30} l8 -6 v12z" fill="#5BA7D9" ${ink(1)}/>`;
  if(id==='a_len'){o=P('#F4E3C8');for(let i=0;i<10;i++)o+=`<rect x="-20" y="${y0+6+i*14}" width="240" height="6" fill="#E04A4A"/>`}
  if(id==='a_zz'){o=P('#B57BFF');for(let i=0;i<9;i++)o+=`<path d="M-20 ${y0+10+i*12} ${[...Array(30)].map((_,k)=>`l9 ${k%2?6:-6}`).join(' ')}" stroke="${['#FFE14D','#57E389','#FF7A3D','#4CCBFF','#FF5DB8'][i%5]}" stroke-width="4" fill="none"/>`}
  if(id==='a_hw'){o=P('#22B8A8');const f=(cx,cy,c)=>`<g transform="translate(${cx} ${cy})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-7" rx="5" ry="8" fill="${c}" transform="rotate(${a})" ${ink(.8)}/>`).join('')}<circle r="3" fill="#FFE14D"/></g>`;for(let i=0;i<14;i++)o+=f(10+(i*47)%190,y0+12+((i*29)%120),i%2?'#FF5DA8':'#FFB13A')}
  if(id==='a_cong'){o=P('#FFC6E4');for(let i=0;i<6;i++)o+=`<path d="M-20 ${y0+14+i*18} ${[...Array(16)].map(()=>`q8 12 16 0`).join(' ')}" fill="none" stroke="${i%2?'#E7A8FF':'#FF8AC8'}" stroke-width="3"/>`;for(let i=0;i<16;i++)o+=`<path d="M${(i*53)%200} ${y0+10+(i*31)%110} l2 -5 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2z" fill="#fff"/>`}
  if(id==='a_kl'){o=P('#5CC95C')+`<ellipse cx="${x0}" cy="${y0+44}" rx="26" ry="36" fill="#F5E66A"/>`;for(let i=0;i<5;i++)o+=`<path d="M${x0-24} ${y0+22+i*12} h48" stroke="#D8C24A" stroke-width="1.5"/>`;for(let i=0;i<10;i++)o+=`<circle cx="${(i*41)%200}" cy="${y0+20+(i*37)%110}" r="5" fill="#3F9E3F"/>`}
  if(id==='a_bao'){o=P('#F3C33E');for(let i=0;i<26;i++){const px=(i*37)%200,py=y0+8+(i*23)%130;o+=`<path d="${closed(ell(px,py,6,4.5,8).map(([a,b],k)=>[a+(k%3)*.8,b]))}" fill="none" stroke="#6B3E12" stroke-width="2.2"/><circle cx="${px}" cy="${py}" r="1.8" fill="#6B3E12"/>`}for(let i=0;i<30;i++)o+=`<circle cx="${(i*71)%200}" cy="${y0+(i*43)%140}" r="1.4" fill="#fff"/>`}
  return `<g clip-path="url(#${clip})">${o}</g>`}
// gai lưng khủng long theo viền trên thân
function dinoSpikes(pts,y0){const top=pts.filter(p=>p[1]<y0+30&&p[1]>y0-10);return top.slice(0,6).map(([x,y])=>`<path d="M${R(x-6)} ${R(y+2)} L${R(x)} ${R(y-12)} L${R(x+6)} ${R(y+2)}Z" fill="#F5E66A" ${ink(1.2)}/>`).join('')}

function svg(o){
  const v=o.shape||'goc',mood=o.mood||'binh',id=o.id||('mr'+Math.random().toString(36).slice(2,7)),rnd=rng({goc:11,cao:7,dai:5}[v]||11),wear=o.wear||{};
  const FUR=o.fur||PAPER,PAT=o.patch||PATCH; // spa nhuộm lông
  const G=geo(v),pts=jit(G.p,3,rnd),bd=closed(pts),L=INK;
  const defs=[`<clipPath id="${id}c"><path d="${bd}"/></clipPath>`];
  const wash=(d,c,op)=>`<path d="${d}" fill="${c}" opacity="${op||.6}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" opacity=".45"/>`;
  const blob=(cx,cy,rx,ry,a)=>closed(jit(ell(cx,cy,rx,ry,12),a==null?6:a,rnd));
  const [[lx,ly,lr],[rx,ry,rr]]=G.eye,[nx,ny]=G.nose,t=G.top;
  // tai: bên phải gập
  const ear=(e,i)=>{let ps=e;if(i===1){const [b1,tt,b2]=e;ps=[b1,[tt[0]-6,tt[1]+4],[tt[0]+12,tt[1]+16],[b2[0]+2,b2[1]-6],b2]}
    const d=`M${ps.map(p=>p.map(R).join(' ')).join('L')}Z`;const c=[(e[0][0]+e[1][0]+e[2][0])/3,(e[0][1]+e[1][1]+e[2][1])/3];
    const inner=e.map(([x,y])=>[c[0]+(x-c[0])*.55,c[1]+(y-c[1])*.55+3]);
    return `<path d="${d}" fill="${FUR}" ${ink(1.8)}/>${wash(d,PAT,.8)}${i===1?'':wash(`M${inner.map(p=>p.map(R).join(' ')).join('L')}Z`,PINK,.85)}`};
  const mk=[wash(blob(lx-4,ly-6,lr+16,lr+14),PAT,.85),wash(blob(rx+6,ry-8,rr+15,rr+13),PAT,.85),wash(blob(G.belly[0]-G.belly[2]-10,G.belly[1]+6,22,26),PAT,.8)];
  const belly=wash(closed(jit(ell(...G.belly,14),2,rnd)),'#FFFFFF',.9);
  let hd='';sample(pts,7).forEach(([x,y,dx,dy])=>{if(rnd()<.25)return;const Ln=Math.hypot(dx,dy)||1;const a=dy/Ln,b=-dx/Ln,l=4+rnd()*4,tw=(rnd()-.5)*.8;hd+=`M${R(x)} ${R(y)}l${R((a+tw)*l)} ${R((b-tw)*l)}`});
  const hairs=`<path d="${hd}" stroke="${L}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`;
  let fd='';{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);for(let i=0;i<18;i++){const x=Math.min(...xs)+10+rnd()*(Math.max(...xs)-Math.min(...xs)-20),y=Math.min(...ys)+16+rnd()*(Math.max(...ys)-Math.min(...ys)-30),w=6+rnd()*5;fd+=`M${R(x)} ${R(y)}q${R(w/4)} -3 ${R(w/2)} 0t${R(w/2)} 0`}}
  const fur=`<path d="${fd}" stroke="#7d7a7c" stroke-width="1" fill="none" opacity=".7" clip-path="url(#${id}c)"/>`;
  // mặt
  const eyeO=(x,y,r,px,py)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${ink(1.6)}/><circle cx="${x+px}" cy="${y+py}" r="${Math.max(1.8,r*.34)}" fill="${L}"/>`;
  const eyeLid=(x,y,r,px)=>{defs.push(`<clipPath id="${id}l${x}"><rect x="${x-r-3}" y="${y-r*.15}" width="${r*2+6}" height="${r*2}"/></clipPath>`);
    return `<g clip-path="url(#${id}l${x})"><circle cx="${x}" cy="${y}" r="${r}" fill="#E79A4E" ${ink(1.6)}/><circle cx="${x+px}" cy="${y+r*.25}" r="${Math.max(1.8,r*.34)}" fill="${L}"/></g><path d="M${x-r-2} ${R(y-r*.15)}h${r*2+4}" ${ink(2.2)}/>`};
  const nose=`<path d="M${nx-4.5} ${ny} h9 l-4.5 4.5z" fill="#E97F92" ${ink(1.4)}/>`;
  const tooth=`<path d="M${nx-2.5} ${ny+9} v7 h5 v-7" fill="#fff" ${ink(1.6)}/>`;
  const crooked=`<path d="M${nx-13} ${ny+12} l10 -3 l9 4 l7 -3" fill="none" ${ink(1.6)}/>`;
  const bubble=`<g transform="translate(${t[0]+48} ${t[1]-22})"><path d="${closed(jit(ell(0,0,22,15,14),1.5,rnd))}" fill="#fff" ${ink(1.3)}/><circle cx="-16" cy="18" r="4" fill="#fff" ${ink(1.3)}/><path d="M-12 0 q8 -9 18 0 q-10 9 -18 0z M6 0 l7 -6 v12z" fill="#5BA7D9" ${ink(1.1)}/></g>`;
  const snot=`<g class="mr-snot"><circle cx="${nx+9}" cy="${ny+4}" r="9" fill="#BFE6FF" fill-opacity=".7" stroke="#7FC3EE" stroke-width="1.6"/><circle cx="${nx+6}" cy="${ny}" r="2.2" fill="#fff"/></g>`;
  const drool=`<path d="M${nx+6} ${ny+16} q2 10 0 16 q-4 -2 -3 -8" fill="#BFE6FF" stroke="#7FC3EE" stroke-width="1.4"/>`;
  const zz=`<g class="mr-zz"><path d="M${t[0]+38} ${t[1]-14} h10 l-10 10 h10 M${t[0]+54} ${t[1]-30} h7 l-7 7 h7" fill="none" stroke="#5a5470" stroke-width="1.8" stroke-linejoin="round"/></g>`;
  const sweat=`<path d="M${rx+rr+8} ${ry-14} q5 8 0 12 q-5 -4 0 -12z" fill="#9AD8FF" stroke="#5AAEDD" stroke-width="1.4"/><path d="M${lx-lr-14} ${ly-4} q4 7 0 10 q-4 -3 0 -10z" fill="#9AD8FF" stroke="#5AAEDD" stroke-width="1.4"/>`;
  let eyes,mouth='',extra='';
  if(mood==='ngu'){eyes=`<path d="M${lx-8} ${ly} q8 5 16 0 M${rx-10} ${ry} q10 6 20 0" fill="none" ${ink(2.6)}/>`;mouth=`<path d="M${nx-8} ${ny+10} q6 8 14 2" fill="#8B3A48" ${ink(2)}/>`;extra=snot+zz}
  else if(mood==='vui'){eyes=`<path d="M${lx-8} ${ly+2} q8 -9 16 0" fill="none" ${ink(2.6)}/>`+eyeO(rx,ry,rr,-3,4);mouth=`<path d="M${nx-14} ${ny+8} q14 14 28 -4" fill="#8B3A48" ${ink(2)}/><path d="M${nx+2} ${ny+14} q4 14 12 8 q2 -6 -2 -10z" fill="#FF8FA6" ${ink(1.6)}/>`}
  else if(mood==='buon'||mood==='om'){eyes=eyeLid(lx,ly,lr,2)+eyeLid(rx,ry,rr,-3);mouth=`<path d="M${nx-9} ${ny+14} q9 -6 18 0" fill="none" ${ink(1.8)}/>`+tooth}
  else if(mood==='luom'){eyes=eyeLid(lx,ly,lr,3)+eyeLid(rx,ry,rr,3);mouth=crooked+tooth}
  else{eyes=eyeO(lx,ly,lr,2.5,-1.5)+eyeO(rx,ry,rr,-4,3);mouth=crooked+tooth;if(mood==='doi')extra=drool+bubble}
  if(G.sweat&&mood!=='ngu'&&mood!=='vui')extra+=sweat;
  const mole=`<path d="${closed(jit(ell(nx-13,ny+16,3.8,3.4,8),1,rnd))}" fill="${INK}"/><path d="M${nx-14} ${ny+13} l-2 -4 M${nx-12} ${ny+13} l1 -4" stroke="${INK}" stroke-width=".8"/>`;
  const muz=`<ellipse cx="${nx-7}" cy="${ny+7}" rx="9" ry="7" fill="#fff" opacity=".9"/><ellipse cx="${nx+7}" cy="${ny+7}" rx="9" ry="7" fill="#fff" opacity=".9"/>`;
  const whisk=`<path d="M${lx-lr-6} ${ny+4} l-24 -3 M${lx-lr-6} ${ny+9} l-22 6 M${rx+rr+4} ${ny+3} l26 -8 M${rx+rr+4} ${ny+8} l18 1" stroke="${L}" stroke-width=".9" stroke-linecap="round" opacity=".75"/>`;
  const cheeks=`<ellipse cx="${lx-6}" cy="${ly+16}" rx="7" ry="4" fill="#FF8FA6" opacity=".45"/><ellipse cx="${rx+8}" cy="${ry+15}" rx="7" ry="4" fill="#FF8FA6" opacity=".45"/>`;
  const feet=G.feet.map(([x,y])=>{const d=closed(jit(ell(x,y,13,7,10),1.4,rnd));return `<path d="${d}" fill="${FUR}" ${ink(1.8)}/>${wash(d,PINK,.55)}<path d="M${x-3} ${y-4} v4 M${x+3} ${y-4} v4" stroke="${L}" stroke-width="1"/>${[-7,-1,5].map(dx=>o.nail?`<ellipse cx="${x+dx}" cy="${y+7}" rx="2.6" ry="3.2" fill="${o.nail}" stroke="${L}" stroke-width=".9"/>`:`<path d="M${x+dx} ${y+5} q1 4 -1 6" stroke="${L}" stroke-width=".9" fill="none"/>`).join('')}`}).join('');
  const tp=open(jit(G.tail,2,rnd)),tb=G.tailBase;
  const tail=`<g class="mr-tail" style="transform-origin:${tb[0]}px ${tb[1]}px"><path d="${tp}" stroke="${L}" stroke-width="19.6" fill="none" stroke-linecap="round"/><path d="${tp}" stroke="${FUR}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${tp}" stroke="${PAT}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".82"/></g>`;
  const fly=(x,y,s,i)=>`<g class="mr-fly" style="--fd:${(1.4+i*.37).toFixed(2)}s;--fx:${i%2?5:-6}px;--fy:${i%3?-4:5}px"><g transform="translate(${x} ${y}) rotate(${s})"><ellipse rx="2.6" ry="1.8" fill="${INK}"/><ellipse cx="-1" cy="-2.6" rx="2" ry="1.3" fill="none" stroke="${INK}" stroke-width=".8"/><ellipse cx="1.4" cy="-2.4" rx="2" ry="1.3" fill="none" stroke="${INK}" stroke-width=".8"/></g></g>`;
  const nf=o.flies!=null?o.flies:3,fl=[[t[0]-44,t[1]-20,10],[t[0]-22,t[1]-34,-20],[t[0]+34,t[1]-34,30],[t[0]+58,t[1]-4,-10],[t[0]-56,t[1]+4,40],[t[0]+6,t[1]-46,0],[t[0]+66,t[1]+20,15],[t[0]-60,t[1]+36,0]].slice(0,nf).map((a,i)=>fly(...a,i)).join('');
  const sick=mood==='om'?`<path d="M${nx+14} ${ny+10} l16 10" stroke="${L}" stroke-width="3.4" stroke-linecap="round"/><path d="M${nx+14} ${ny+10} l16 10" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="${nx+31}" cy="${ny+20.5}" r="2.3" fill="#E0445A"/>`+(wear.mu?'':`<path d="M${t[0]-30} ${t[1]+6} Q${t[0]} ${t[1]-6} ${t[0]+30} ${t[1]+6} L${t[0]+28} ${t[1]+16} Q${t[0]} ${t[1]+6} ${t[0]-28} ${t[1]+16}Z" fill="#9BD3F2" opacity=".9" ${ink(1.6)}/>`):'';
  // quần áo
  const nk=G.neck,y0=nk[1]-4;
  let ao='',co='',mu='',kinh='';
  if(wear.ao&&W[wear.ao]===undefined){ao=body(wear.ao,id+'c',v==='dai'?60:nk[0],y0)+`<path d="M-20 ${y0} H240" stroke="${INK}" stroke-width="1.4" clip-path="url(#${id}c)"/>`;if(wear.ao==='a_kl')ao+=dinoSpikes(pts,v==='dai'?96:y0-60)}
  if(v==='dai'&&ao)defs.push(`<clipPath id="${id}d"><path d="M0 0 H${nk[0]-34} V${nk[1]-6} H240 V240 H0Z"/></clipPath>`),ao=`<g clip-path="url(#${id}d)">${ao}</g>`;
  if(wear.co&&W[wear.co])co=W[wear.co](nk[0],nk[1],nk[2]*1.4);
  if(wear.mu&&W[wear.mu])mu=W[wear.mu](t[0],t[1]+4);
  if(wear.kinh&&W[wear.kinh])kinh=W[wear.kinh]([lx,ly,lr],[rx,ry,rr]);
  const g=`${tail}${G.ears.map(ear).join('')}<path d="${bd}" fill="${FUR}"/><g clip-path="url(#${id}c)">${mk.join('')}${belly}</g>${fur}${ao}${hairs}<path d="${bd}" fill="none" ${ink(1.8)}/>${feet}
  ${muz}${cheeks}${whisk}<g class="mr-eyes" style="transform-origin:${(lx+rx)/2}px ${(ly+ry)/2}px">${eyes}</g>${nose}${mouth}${mole}${extra}${sick}${co}${kinh}${mu}${fl}`;
  return `<svg viewBox="${o.vb||'-14 -44 228 256'}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mụt Ruồi"><defs>${defs.join('')}</defs><ellipse cx="100" cy="198" rx="70" ry="7" fill="#000" opacity=".08"/><g class="mr-body">${g}</g></svg>`;
}
// hình món đồ cho cửa hàng
function icon(id){const isBody=/^a_/.test(id),k=id.split('_')[0];let s='';
  if(isBody){const sh='M22 30 L38 20 Q50 28 62 20 L78 30 L72 44 L66 41 L66 84 L34 84 L34 41 L28 44Z';
    s=`<defs><clipPath id="ic${id}"><path d="${sh}"/></clipPath></defs><path d="${sh}" fill="${PAPER}"/>${body(id,'ic'+id,50,18)}<path d="${sh}" fill="none" ${ink(1.8)}/>`}
  else if(id==='m_no')s=W[id](78,60);else if(k==='m')s=W[id](50,74);
  else if(id==='k_lo')s=W[id]([38,74,7],[60,74,8]);else if(k==='k')s=W[id]([34,52,7],[66,52,8]);
  else if(k==='c')s=`<g transform="translate(50 46) scale(1.35) translate(-50 -46)">${W[id](50,46,40)}</g>`;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`}
return {svg,icon,geo};
})();
// Mèo đối thủ độc lạ cho cấp cao: hoạt hình phẳng viền đen dày. Weird.svg({body,pat,col,col2,eyes,extras,id})
var Weird=(function(){
const R=n=>Math.round(n*10)/10,K='#141214';
const st=(w)=>`stroke="${K}" stroke-width="${w||3.2}" stroke-linejoin="round" stroke-linecap="round"`;
function pattern(id,pat,c1,c2){
  if(pat==='rainbow')return `<pattern id="${id}" width="200" height="72" patternUnits="userSpaceOnUse">${['#FF4B5C','#FF9F1C','#FFE14D','#3BD16F','#2CB7FF','#9B5CFF'].map((c,i)=>`<rect y="${i*12}" width="200" height="12" fill="${c}"/>`).join('')}</pattern>`;
  if(pat==='checker')return `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${c1}"/><rect width="12" height="12" fill="${c2}"/><rect x="12" y="12" width="12" height="12" fill="${c2}"/></pattern>`;
  if(pat==='polka')return `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="${c1}"/><circle cx="6" cy="6" r="4.5" fill="${c2}"/><circle cx="17" cy="17" r="4.5" fill="${c2}"/></pattern>`;
  if(pat==='galaxy')return `<radialGradient id="${id}g" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#7A3CFF"/><stop offset=".55" stop-color="#28207A"/><stop offset="1" stop-color="#0D0B33"/></radialGradient><pattern id="${id}" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" fill="url(#${id}g)"/>${[...Array(40)].map((_,i)=>`<circle cx="${(i*53)%200}" cy="${(i*97)%200}" r="${i%5?1:2.2}" fill="#fff" opacity="${i%3?.9:.6}"/>`).join('')}<ellipse cx="140" cy="60" rx="18" ry="6" fill="#FF7AD9" opacity=".5"/></pattern>`;
  if(pat==='leopard')return `<pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="${c1}"/><path d="M6 6 q5 -4 9 0 q1 6 -4 7 q-6 -1 -5 -7z M19 19 q5 -3 8 1 q0 5 -5 6 q-5 -2 -3 -7z" fill="none" stroke="#3B2410" stroke-width="2.4"/><circle cx="10" cy="9" r="2" fill="#3B2410"/><circle cx="23" cy="22" r="2" fill="#3B2410"/></pattern>`;
  if(pat==='zebra')return `<pattern id="${id}" width="20" height="200" patternUnits="userSpaceOnUse"><rect width="20" height="200" fill="#fff"/><path d="M0 0 Q12 50 2 100 Q14 150 4 200 H-2 V0Z" fill="${K}"/></pattern>`;
  return `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${c1}"/></pattern>`}
function svg(o){
  const id=o.id||('w'+Math.random().toString(36).slice(2,7)),b=o.body||'cube',c1=o.col||'#FF8A3D',c2=o.col2||'#FFE14D',F=`url(#${id}p)`;
  const defs=[pattern(id+'p',o.pat||'solid',c1,c2)];
  let back='',bodyS='',head='',hx=100,hy=70,hr=36,ears='',legs='',over='';
  const earPair=(x,y,r,c)=>`<path d="M${x-r*.9} ${y-r*.3} L${x-r*.75} ${y-r*1.35} L${x-r*.2} ${y-r*.85}Z" fill="${c}" ${st()}/><path d="M${x+r*.9} ${y-r*.3} L${x+r*.75} ${y-r*1.35} L${x+r*.2} ${y-r*.85}Z" fill="${c}" ${st()}/>`;
  if(b==='cube'){bodyS=`<rect x="58" y="108" width="84" height="80" rx="14" fill="${F}" ${st()}/>`;head=`<rect x="52" y="36" width="96" height="78" rx="20" fill="${F}" ${st()}/>`;hy=76;hr=40;
    ears=`<path d="M56 46 L58 10 L86 38Z M144 46 L142 10 L114 38Z" fill="${F}" ${st()}/>`;legs=`<rect x="66" y="180" width="22" height="16" rx="6" fill="${F}" ${st()}/><rect x="112" y="180" width="22" height="16" rx="6" fill="${F}" ${st()}/>`}
  else if(b==='noodle'){const p='M64 190 C40 150 140 160 120 118 C108 96 84 104 96 86';bodyS=`<path d="${p}" fill="none" ${st(40)}/><path d="${p}" fill="none" stroke="${F}" stroke-width="33" stroke-linecap="round"/>`;hx=100;hy=62;hr=32;
    head=`<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${F}" ${st()}/>`;ears=earPair(hx,hy,hr,F)}
  else if(b==='longneck'){bodyS=`<ellipse cx="100" cy="172" rx="44" ry="24" fill="${F}" ${st()}/><path d="M90 160 L92 44 L110 44 L112 160Z" fill="${F}" ${st()}/>`;hx=101;hy=34;hr=26;
    head=`<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${F}" ${st()}/>`;ears=earPair(hx,hy,hr,F);legs=[66,86,116,136].map(x=>`<rect x="${x-6}" y="186" width="12" height="12" rx="4" fill="${F}" ${st(2.6)}/>`).join('')}
  else if(b==='robot'){const M='#B9C2CC';bodyS=`<rect x="60" y="112" width="80" height="74" rx="8" fill="${M}" ${st()}/><rect x="76" y="126" width="48" height="34" rx="4" fill="#2B3440" ${st(2)}/>${[0,1,2].map(i=>`<circle cx="${88+i*12}" cy="143" r="4" fill="${['#FF4B5C','#3BD16F','#FFE14D'][i]}"/>`).join('')}${[[66,118],[134,118],[66,180],[134,180]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#7A8694"/>`).join('')}`;
    head=`<rect x="56" y="38" width="88" height="70" rx="12" fill="${M}" ${st()}/><path d="M100 38 V16" ${st(3)}/><circle cx="100" cy="12" r="6" fill="#FF4B5C" ${st(2.4)}/>`;ears=`<path d="M60 44 L62 18 L82 38Z M140 44 L138 18 L118 38Z" fill="${M}" ${st()}/>`;hy=74;hr=40;
    legs=`<rect x="70" y="184" width="18" height="14" fill="#7A8694" ${st(2.6)}/><rect x="112" y="184" width="18" height="14" fill="#7A8694" ${st(2.6)}/>`}
  else if(b==='cloud'){const cs=[[70,150,28],[100,140,34],[132,150,28],[84,176,24],[118,178,24],[100,166,30]];bodyS=cs.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+3}" fill="${K}"/>`).join('')+cs.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${F}"/>`).join('');
    hx=100;hy=78;hr=38;const hc=[[100,78,38],[70,84,20],[130,84,20],[84,52,18],[116,52,18]];head=hc.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+3}" fill="${K}"/>`).join('')+hc.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${F}"/>`).join('');ears=earPair(hx,hy-6,hr,F)}
  else{ // béo tròn
    bodyS=`<ellipse cx="100" cy="156" rx="52" ry="40" fill="${F}" ${st()}/>`;head=`<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${F}" ${st()}/>`;ears=earPair(hx,hy,hr,F)}
  // mắt
  const n=o.eyes||2,robot=b==='robot',eyeR=n===1?hr*.42:hr*.26;
  const eye=(x,y,r)=>robot?`<rect x="${x-r}" y="${y-r*.55}" width="${r*2}" height="${r*1.1}" rx="3" fill="#2CB7FF" ${st(2.4)}/><rect x="${x-r*.6}" y="${y-r*.25}" width="${r*.5}" height="${r*.5}" fill="#fff"/>`
    :`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${st(2.6)}/><circle cx="${x}" cy="${y+1}" r="${r*.62}" fill="${o.iris||'#3BD16F'}"/><ellipse cx="${x}" cy="${y+1}" rx="${r*.2}" ry="${r*.5}" fill="${K}"/><circle cx="${x+r*.3}" cy="${y-r*.3}" r="${r*.18}" fill="#fff"/>`;
  let eyes='';if(n===1)eyes=eye(hx,hy-2,eyeR);else{eyes=eye(hx-hr*.42,hy-2,eyeR)+eye(hx+hr*.42,hy-2,eyeR);if(n===3)eyes+=eye(hx,hy-hr*.55,eyeR*.85)}
  const mouth=robot?`<rect x="${hx-14}" y="${hy+hr*.42}" width="28" height="8" fill="#2B3440" ${st(2)}/>${[1,2,3].map(i=>`<path d="M${hx-14+i*7} ${hy+hr*.42} v8" stroke="#B9C2CC" stroke-width="1.4"/>`).join('')}`
    :`<path d="M${hx-4} ${hy+hr*.3} h8 l-4 4z" fill="#FF7AA0" ${st(2)}/><path d="M${hx-12} ${hy+hr*.42} q6 7 12 0 q6 7 12 0" fill="none" ${st(2.4)}/>`+(o.tongue?`<path d="M${hx+2} ${hy+hr*.48} q3 12 10 6 q1 -6 -2 -8z" fill="#FF7AA0" ${st(2)}/>`:'');
  const wh=robot?'':`<path d="M${hx-hr*.6} ${hy+hr*.3} h-${hr*.7} M${hx-hr*.6} ${hy+hr*.42} l-${hr*.6} 8 M${hx+hr*.6} ${hy+hr*.3} h${hr*.7} M${hx+hr*.6} ${hy+hr*.42} l${hr*.6} 8" ${st(2)}/>`;
  // phụ kiện độc lạ
  const ex=o.extras||[];
  if(ex.includes('wings'))back+=`<path d="M70 130 C10 90 0 150 30 160 C10 170 30 190 60 172Z" fill="${o.wingCol||'#FFFFFF'}" ${st()}/><path d="M130 130 C190 90 200 150 170 160 C190 170 170 190 140 172Z" fill="${o.wingCol||'#FFFFFF'}" ${st()}/><path d="M30 150 q16 -4 30 4 M170 150 q-16 -4 -30 4" fill="none" ${st(2)}/>`;
  if(ex.includes('cape'))back+=`<path d="M70 112 L36 196 Q100 206 164 196 L130 112Z" fill="#E0233D" ${st()}/><path d="M60 140 L52 190 M140 140 L148 190" stroke="#A3122A" stroke-width="3"/>`;
  if(ex.includes('tutu'))over+=`<path d="M48 168 ${[...Array(9)].map((_,i)=>`q6 ${i%2?14:18} 12 0`).join(' ')} L148 160 Q100 150 52 160Z" fill="#FF9DE0" ${st(2.6)}/>`;
  if(ex.includes('bowtie'))over+=`<path d="M${hx} ${hy+hr+6} l-20 -10 v20z M${hx} ${hy+hr+6} l20 -10 v20z" fill="#FF2E93" ${st(2.6)}/><circle cx="${hx}" cy="${hy+hr+6}" r="5" fill="#FFE14D" ${st(2)}/>`;
  if(ex.includes('chains'))over+=[0,1].map(k=>`<path d="M${hx-36} ${hy+hr+4+k*10} Q${hx} ${hy+hr+26+k*12} ${hx+36} ${hy+hr+4+k*10}" fill="none" stroke="#FFC400" stroke-width="5" stroke-dasharray="7 4"/>`).join('');
  if(ex.includes('horns'))over+=`<path d="M${hx-hr*.5} ${hy-hr*.8} q-18 -20 -6 -38 q4 22 16 30z M${hx+hr*.5} ${hy-hr*.8} q18 -20 6 -38 q-4 22 -16 30z" fill="#E0233D" ${st(2.6)}/>`;
  if(ex.includes('halo'))over+=`<ellipse cx="${hx}" cy="${hy-hr-20}" rx="${hr*.8}" ry="8" fill="none" stroke="#FFD23A" stroke-width="7"/><ellipse cx="${hx}" cy="${hy-hr-20}" rx="${hr*.8}" ry="8" fill="none" ${st(1.6)}/>`;
  if(ex.includes('crown'))over+=`<path d="M${hx-26} ${hy-hr+6} L${hx-30} ${hy-hr-24} L${hx-14} ${hy-hr-10} L${hx} ${hy-hr-32} L${hx+14} ${hy-hr-10} L${hx+30} ${hy-hr-24} L${hx+26} ${hy-hr+6}Z" fill="#FFD23A" ${st(2.6)}/><circle cx="${hx}" cy="${hy-hr-8}" r="4.5" fill="#FF2E93" ${st(1.6)}/>`;
  if(ex.includes('antenna'))over+=`<path d="M${hx-10} ${hy-hr+4} q-14 -26 -24 -32 M${hx+10} ${hy-hr+4} q14 -26 24 -32" fill="none" ${st(2.6)}/><circle cx="${hx-34}" cy="${hy-hr-28}" r="7" fill="#3BD16F" ${st(2.4)}/><circle cx="${hx+34}" cy="${hy-hr-28}" r="7" fill="#FF2E93" ${st(2.4)}/>`;
  if(ex.includes('monocle'))over+=`<circle cx="${hx+hr*.42}" cy="${hy-2}" r="${eyeR+5}" fill="none" stroke="#FFC400" stroke-width="3.4"/><path d="M${hx+hr*.42+eyeR+4} ${hy+2} q8 20 2 40" fill="none" stroke="#FFC400" stroke-width="2"/>`;
  if(ex.includes('tophat'))over+=`<g transform="rotate(10 ${hx} ${hy-hr})"><rect x="${hx-20}" y="${hy-hr-44}" width="40" height="40" fill="${K}"/><rect x="${hx-20}" y="${hy-hr-14}" width="40" height="8" fill="#9B5CFF"/><ellipse cx="${hx}" cy="${hy-hr-4}" rx="34" ry="7" fill="${K}"/></g>`;
  if(ex.includes('flower'))over+=`<g transform="translate(${hx+hr*.7} ${hy-hr*.7})">${[0,60,120,180,240,300].map(a=>`<ellipse cx="0" cy="-9" rx="7" ry="10" fill="#FF8AD8" transform="rotate(${a})" ${st(2)}/>`).join('')}<circle r="6" fill="#FFE14D" ${st(2)}/></g>`;
  const tail=b==='cloud'||b==='robot'?'':`<path d="M140 176 Q186 170 176 120 Q172 104 160 110" fill="none" ${st(16)}/><path d="M140 176 Q186 170 176 120 Q172 104 160 110" fill="none" stroke="${F}" stroke-width="10" stroke-linecap="round"/>`;
  return `<svg viewBox="-14 -44 228 256" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label||'Mèo đối thủ'}"><defs>${defs.join('')}</defs><ellipse cx="100" cy="198" rx="64" ry="7" fill="#000" opacity=".1"/>${back}${tail}${bodyS}${legs}${ears}${head}${eyes}${wh}${mouth}${over}</svg>`;
}
return {svg};
})();
// Đối thủ theo cấp: cấp càng cao, mèo và đồ càng độc lạ. Nét vẽ khác hẳn Mụt Ruồi.
var Rivals=(function(){
function rng(s){s=Math.abs(s|0)%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647}
const P=(r,a)=>a[Math.floor(r()*a.length)];
const hash=t=>{let h=7;for(const c of String(t))h=(h*31+c.charCodeAt(0))|0;return h};
const COATS=['cam','den','tam','xiem','xam'];
const PAL=[{sw:'#7A8CA6',st:['#C9D3E3'],hat:'#B58E6B',band:'#7A5A3E',dot:'#E9DCC7',fe:'#9AB',gl:'#C9D3E3',gs:'#555',r1:'#EEE',r2:'#CCC'},
 {sw:'#F59BB8',st:['#FFF','#FFD3E0'],hat:'#FFB6CF',band:'#E0567F',dot:'#FFF',fe:'#FFD3E0',gl:'#FFC0D6',gs:'#E0567F',r1:'#FFF',r2:'#FFB6CF'},
 {sw:'#2CB7FF',st:['#FFE14D','#FF4B5C'],hat:'#FF9F1C',band:'#2CB7FF',dot:'#FFE14D',fe:'#FF4B5C',gl:'#9FE6FF',gs:'#0A7DA0',r1:'#FF9F1C',r2:'#2CB7FF'},
 {sw:'#3BD16F',st:['#FF2E93','#FFE14D','#9B5CFF'],hat:'#FF2E93',band:'#FFE14D',dot:'#3BD16F',fe:'#9B5CFF',gl:'#C5F23A',gs:'#FF2E93',r1:'#9B5CFF',r2:'#3BD16F'},
 {sw:'#FFD23A',st:['#141214','#FF2E93'],hat:'#141214',band:'#FFD23A',dot:'#FF2E93',fe:'#FFD23A',gl:'#FFD23A',gs:'#141214',r1:'#141214',r2:'#FFD23A'}];
const NAMES=[
 {a:['Bông','Mướp','Mi Mi','Su Su','Lu Lu','Đậu Phộng','Bơ','Mèo Ú'],b:['nhà cô Ba','nhà bà Tư','nhà chú Sáu','nhà anh Tèo','nhà chị Hai','nhà ông Bảy']},
 {a:['Kem Dâu','Mochi','Mập Mạp','Tiêu Đen','Sữa Chua','Bánh Bao','Phô Mai'],b:['tổ 2','tổ 5','tổ 7','khu chợ','hẻm 12','chung cư B']},
 {a:['Hoàng Thượng','Boss Mập','Đại Ca','Công Chúa','Mỹ Nhân','Ông Kẹ','Tiểu Thư'],b:['Quận 1','Quận 3','Bình Thạnh','Gò Vấp','Thủ Đức','Quận 7']},
 {a:['Siêu Sao','Hoa Hậu Mèo','Cầu Vồng','Ca Rô','Ngựa Vằn','Bánh Kẹo','Kim Tuyến'],b:['Hà Nội','Đà Nẵng','Huế','Cần Thơ','Hải Phòng','Đà Lạt']},
 {p:[['Neko-sama','Nhật'],['Kimchi','Hàn Quốc'],['Bao Bao','Trung Quốc'],['Mango','Thái Lan'],['Leo Sư Tử','Singapore'],['Rendang','Indonesia'],['Adobo','Philippines'],['Momo','Mông Cổ']]},
 {p:[['Lord Whiskers','Anh'],['Señor Gato','Tây Ban Nha'],['Baguette','Pháp'],['Pizza Gatto','Ý'],['Kotik 3000','Nga'],['Zorg','sao Hỏa'],['Cosmo','Mỹ'],['Frau Miez','Đức']]}];
// mô tả một con: {name, from, kind, opts}
function one(tier,r,i){const N=NAMES[tier],pr=N.p?P(r,N.p):null,name=pr?pr[0]:P(r,N.a)+' ',from=pr?pr[1]:P(r,N.b);
  let kind,opts;
  if(tier===0){kind='cute';opts={style:P(r,['A','C']),coat:P(r,COATS),mood:P(r,['binh','vui']),outfit:r()<.6,wear:{hat:r()<.5,glass:0,sw:r()<.6,ruff:0},pal:PAL[Math.floor(r()*2)]}}
  else if(tier===1){kind='cute';opts={style:P(r,['B','D','A']),coat:P(r,COATS),mood:P(r,['binh','vui']),outfit:true,wear:{hat:r()<.7,glass:r()<.5,sw:1,ruff:r()<.4},pal:PAL[1+Math.floor(r()*2)]}}
  else if(tier===2){kind='ugly';opts={style:P(r,['F','G','H']),coat:P(r,COATS),mood:P(r,['binh','vui','binh']),outfit:true,wear:{hat:1,glass:r()<.8,sw:1},pal:PAL[2+Math.floor(r()*3)]}}
  else{const ex=tier===3?['bowtie','flower','tophat','chains','tutu','monocle']:tier===4?['horns','halo','wings','crown','monocle','cape','tutu','flower']:['wings','antenna','cape','crown','halo','horns','chains','tophat'];
    const nEx=tier===3?1+Math.floor(r()*2):tier===4?2+Math.floor(r()*2):3+Math.floor(r()*2),sel=[];while(sel.length<nEx){const e=P(r,ex);if(!sel.includes(e))sel.push(e)}
    const bodies=tier===3?['fat','cube','noodle']:tier===4?['longneck','noodle','cube','cloud']:['robot','cloud','longneck','noodle','cube'];
    const pats=tier===3?['rainbow','checker','polka','leopard','zebra']:tier===4?['rainbow','checker','galaxy','leopard','zebra','polka']:['galaxy','rainbow','galaxy','checker','zebra'];
    const cols=['#FF8A3D','#9B5CFF','#2CB7FF','#FF4FB0','#3BD16F','#FFD23A','#FF4B5C'];
    kind='weird';opts={body:P(r,bodies),pat:P(r,pats),col:P(r,cols),col2:P(r,cols),eyes:tier===3?2:tier===4?P(r,[1,2,3]):P(r,[1,3,3]),extras:sel,iris:P(r,['#3BD16F','#FF2E93','#2CB7FF','#FFD23A']),tongue:r()<.4,wingCol:P(r,['#FFFFFF','#9B5CFF','#141214'])}}
  return {name:tier>=4?`${name} (${from})`:`${name}${from}`,kind,opts}}
function make(tier,seed,n){const r=rng(hash(seed+'|'+tier));const out=[],seen=new Set();let k=0;while(out.length<(n||4)&&k<40){k++;const x=one(tier,r,out.length);if(seen.has(x.name))continue;seen.add(x.name);out.push(x)}return out}
function draw(x,id){const o=Object.assign({},x.opts,{id});if(x.kind==='weird')return Weird.svg(o);if(x.kind==='ugly')return UglyCat.svg(o);return CatArt.catSVG(o)}
return {make,draw,hash,rng};
})();
// Hình món đồ (không phải quần áo) cho cửa hàng và nút: nét mực, màu nước
var CatIcons=(function(){
const K='#1E1B1C',s=(w)=>`stroke="${K}" stroke-width="${w||2.2}" stroke-linejoin="round" stroke-linecap="round"`;
const D={
 hat:`<path d="M26 30 L74 30 L80 86 Q50 92 20 86Z" fill="#C9965A" ${s()}/><path d="M26 30 Q50 22 74 30" fill="none" ${s()}/><rect x="34" y="48" width="32" height="20" rx="6" fill="#FFF3DC" ${s(1.6)}/><path d="M40 58 q8 -8 16 0 q-8 8 -16 0z M56 58 l6 -5 v10z" fill="#5BA7D9" ${s(1)}/><circle cx="30" cy="94" r="3" fill="#9A6A33"/><circle cx="72" cy="95" r="3" fill="#9A6A33"/>`,
 pate:`<ellipse cx="50" cy="34" rx="28" ry="9" fill="#D9DDE3" ${s()}/><path d="M22 34 V74 Q50 86 78 74 V34" fill="#E8EBEF" ${s()}/><path d="M22 46 Q50 56 78 46 V64 Q50 74 22 64Z" fill="#FF9F6B"/><path d="M38 56 q8 -7 16 0 q-8 7 -16 0z M54 56 l6 -4 v8z" fill="#fff" ${s(1)}/>`,
 cakho:`<path d="M18 52 Q40 30 66 48 L84 36 L80 52 L86 66 L66 58 Q40 74 18 52Z" fill="#D9A15A" ${s()}/><circle cx="30" cy="50" r="3" fill="${K}"/><path d="M42 44 v14 M50 44 v15 M58 46 v12" stroke="#9A6A33" stroke-width="2"/>`,
 sua:`<path d="M30 30 L50 18 L70 30 V86 H30Z" fill="#FFFFFF" ${s()}/><path d="M30 30 H70" ${s()}/><path d="M30 52 H70 V70 H30Z" fill="#8EC9EE"/><path d="M42 61 q4 -6 8 0 q4 6 8 0" stroke="#fff" stroke-width="2" fill="none"/>`,
 cat:`<path d="M24 26 H76 L80 88 H20Z" fill="#7FB8E6" ${s()}/><path d="M24 26 Q50 18 76 26" fill="none" ${s()}/><g fill="#fff"><circle cx="50" cy="60" r="8"/><circle cx="38" cy="48" r="4"/><circle cx="46" cy="44" r="4"/><circle cx="54" cy="44" r="4"/><circle cx="62" cy="48" r="4"/></g>`,
 tam:`<rect x="34" y="34" width="32" height="54" rx="10" fill="#FF9DC4" ${s()}/><rect x="42" y="20" width="16" height="14" fill="#FFFFFF" ${s()}/><path d="M58 24 h10" ${s()}/><circle cx="26" cy="40" r="6" fill="#DFF3FF" ${s(1.4)}/><circle cx="74" cy="30" r="5" fill="#DFF3FF" ${s(1.4)}/><circle cx="78" cy="48" r="3.5" fill="#DFF3FF" ${s(1.2)}/>`,
 vita:`<rect x="30" y="34" width="40" height="52" rx="8" fill="#FFD23A" ${s()}/><rect x="28" y="22" width="44" height="14" rx="4" fill="#FF7A3D" ${s()}/><text x="50" y="72" text-anchor="middle" font-size="26" font-weight="900" fill="${K}" font-family="Nunito,sans-serif">V</text>`,
 thuoc:`<rect x="20" y="30" width="60" height="40" rx="8" fill="#E6ECF2" ${s()}/>${[34,50,66].map(x=>`<ellipse cx="${x}" cy="50" rx="7" ry="11" fill="#FF6B7A" ${s(1.6)}/>`).join('')}`,
 hop:`<path d="M18 44 L50 32 L82 44 L82 80 L50 92 L18 80Z" fill="#D8A86A" ${s()}/><path d="M18 44 L50 56 L82 44 M50 56 V92" fill="none" ${s()}/><path d="M18 44 L8 30 L40 20 L50 32" fill="#E5BD84" ${s()}/>`,
 len:`<circle cx="50" cy="54" r="28" fill="#FF7AA8" ${s()}/><path d="M26 44 Q50 30 76 50 M24 58 Q50 44 78 64 M32 76 Q52 60 70 32" fill="none" stroke="#C83E72" stroke-width="2"/><path d="M76 62 Q90 76 80 90" fill="none" ${s(1.6)}/>`,
 chuot:`<path d="M20 70 Q30 40 62 46 Q80 50 82 66 Q60 74 20 70Z" fill="#B9B4BE" ${s()}/><circle cx="58" cy="44" r="8" fill="#F2A7B4" ${s(1.6)}/><circle cx="72" cy="58" r="2.5" fill="${K}"/><path d="M20 70 Q8 66 10 52" fill="none" ${s(1.6)}/>`,
 long:`<path d="M20 86 L62 30" ${s(2.4)}/><path d="M62 30 Q86 10 88 24 Q74 34 62 30Z M62 30 Q70 6 82 8 Q76 24 62 30Z" fill="#4CCBFF" ${s(1.6)}/><path d="M62 30 Q80 40 70 50 Q64 40 62 30Z" fill="#FF7AA8" ${s(1.6)}/>`,
 laser:`<rect x="16" y="56" width="50" height="14" rx="6" fill="#55505A" ${s()}/><rect x="56" y="58" width="8" height="10" fill="#FF3B4E"/><path d="M66 63 L88 40" stroke="#FF3B4E" stroke-width="2.4" stroke-dasharray="4 3"/><circle cx="88" cy="40" r="5" fill="#FF3B4E" opacity=".8"/>`,
 cay:`<rect x="40" y="30" width="20" height="56" fill="#D8B27A" ${s()}/>${[38,46,54,62,70,78].map(y=>`<path d="M40 ${y} q10 4 20 0" stroke="#A07A44" stroke-width="1.6" fill="none"/>`).join('')}<rect x="24" y="22" width="52" height="10" rx="4" fill="#B57BFF" ${s()}/><rect x="22" y="84" width="56" height="8" rx="3" fill="#B57BFF" ${s()}/><path d="M68 32 v14" ${s(1.4)}/><circle cx="68" cy="50" r="4" fill="#FFE14D" ${s(1.2)}/>`,
 nem:`<ellipse cx="50" cy="64" rx="38" ry="18" fill="#FF9DC4" ${s()}/><ellipse cx="50" cy="58" rx="26" ry="10" fill="#FFD3E4" ${s(1.6)}/>${[24,40,60,76].map(x=>`<circle cx="${x}" cy="70" r="2" fill="#fff"/>`).join('')}`,
 may_an:`<rect x="28" y="16" width="44" height="58" rx="8" fill="#E6ECF2" ${s()}/><rect x="36" y="26" width="28" height="14" rx="3" fill="#2B3440"/><text x="50" y="37" text-anchor="middle" font-size="10" font-weight="900" fill="#7CE36B" font-family="Nunito,sans-serif">8:00</text><path d="M22 74 H78 L72 88 H28Z" fill="#9FD0F2" ${s()}/><circle cx="44" cy="80" r="3" fill="#C9965A"/><circle cx="54" cy="81" r="3" fill="#C9965A"/>`,
 may_cat:`<path d="M18 82 Q18 26 50 26 Q82 26 82 82Z" fill="#F2F2F4" ${s()}/><path d="M34 82 Q34 50 50 50 Q66 50 66 82Z" fill="#3A3540" ${s(1.6)}/><rect x="14" y="80" width="72" height="10" rx="4" fill="#B9C2CC" ${s()}/><circle cx="50" cy="38" r="3" fill="#7CE36B"/>`,
 kham:`<rect x="18" y="38" width="64" height="44" rx="8" fill="#FFFFFF" ${s()}/><path d="M38 38 V28 H62 V38" fill="none" ${s()}/><path d="M50 48 V72 M38 60 H62" stroke="#FF3B4E" stroke-width="7"/>`,
 toroi:`<path d="M22 16 H78 V88 H22Z" fill="#FFF9E8" ${s()}/><text x="50" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#E0233D" font-family="Nunito,sans-serif">TÌM MÈO</text><rect x="34" y="40" width="32" height="28" fill="#E6E2DA" ${s(1.4)}/><circle cx="46" cy="52" r="2" fill="${K}"/><circle cx="56" cy="54" r="3" fill="${K}"/><path d="M30 76 H70 M30 82 H62" stroke="${K}" stroke-width="1.4"/><circle cx="50" cy="16" r="3.4" fill="#E0233D"/>`,
 pet:`<path d="M50 84 C20 64 14 40 30 30 C40 24 48 30 50 38 C52 30 60 24 70 30 C86 40 80 64 50 84Z" fill="#FF8FB1" ${s()}/>`,
 star:`<path d="M50 12 L61 38 L89 40 L67 58 L74 86 L50 71 L26 86 L33 58 L11 40 L39 38Z" fill="#FFD23A" ${s()}/>`,
 ticket:`<path d="M12 30 H88 V44 Q80 50 88 56 V70 H12 V56 Q20 50 12 44Z" fill="#FF7AA8" ${s()}/><path d="M64 30 V70" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/><text x="38" y="56" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">VÉ THI</text>`
};
function svg(id){return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${D[id]||''}</svg>`}
return {svg,has:id=>!!D[id]};
})();
// Cảnh thế giới của Mụt Ruồi: nền từng phòng (SVG 360x540) + đồ vật bấm được (SVG riêng để làm hoạt hình). Nét mực, màu nước.
var WArt=(function(){
const K='#2A2522',W=360,H=540;
const s=(w)=>`stroke="${K}" stroke-width="${w||2.6}" stroke-linejoin="round" stroke-linecap="round"`;
const wash=(d,c,o)=>`<path d="${d}" fill="${c}" opacity="${o||.55}" transform="translate(3 2)"/>`; // lớp màu nước lệch nét
const wob=id=>`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>`;
const dots=(n,x0,y0,w,h,c,r)=>{let o='',a=13;for(let i=0;i<n;i++){a=(a*37+11)%997;const x=x0+(a%w),y=y0+((a*7)%h);o+=`<circle cx="${x}" cy="${y}" r="${r||1.4}" fill="${c}"/>`}return o};
// ---------- nền ----------
const WP={v:null}; // giấy dán tường đang dán cho phòng sắp vẽ
function wallFloor(wall,floor,o){o=o||{};const fy=o.fy||390;
  return `<rect width="${W}" height="${H}" fill="${wall}"/>${WP.v?WP.v(fy):(o.wp||'')}<path d="M0 ${fy} H${W} V${H} H0Z" fill="${floor}"/>${o.fp||''}<path d="M-5 ${fy} H${W+5}" ${s(2.8)}/><path d="M-5 ${fy-14} H${W+5}" stroke="${K}" stroke-width="1.4" opacity=".5"/>`}
function planks(fy,c){let o='';for(let i=0;i<6;i++){const y=fy+18+i*26;o+=`<path d="M0 ${y} H${W}" stroke="${c}" stroke-width="1.6"/>`;for(let j=0;j<4;j++){const x=((i*71+j*97)%W);o+=`<path d="M${x} ${y-26} V${y}" stroke="${c}" stroke-width="1.4"/>`}}return o}
function tiles(x0,y0,w,h,sz,c){let o='';for(let x=x0;x<=x0+w;x+=sz)o+=`<path d="M${x} ${y0} V${y0+h}" stroke="${c}" stroke-width="1.3"/>`;for(let y=y0;y<=y0+h;y+=sz)o+=`<path d="M${x0} ${y} H${x0+w}" stroke="${c}" stroke-width="1.3"/>`;return o}
function win(x,y,w,h,night){const sky=night===2?['#26306B','#3B3F7A']:night===1?['#FFB38A','#FFD9A8']:['#BFE6FF','#E8F6FF'];
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sky[0]}"/><rect x="${x}" y="${y+h*.55}" width="${w}" height="${h*.45}" fill="${sky[1]}" opacity=".6"/>
  ${night===2?`<circle cx="${x+w*.72}" cy="${y+h*.28}" r="9" fill="#FFF3C4"/><circle cx="${x+w*.68}" cy="${y+h*.25}" r="8" fill="${sky[0]}"/>${dots(6,x+6,y+6,w-12,h-12,'#fff',1.3)}`:night===1?`<circle cx="${x+w*.5}" cy="${y+h*.75}" r="13" fill="#FF7A3D" opacity=".8"/>`:`<circle cx="${x+w*.78}" cy="${y+h*.25}" r="8" fill="#FFE14D"/><path d="M${x+10} ${y+h*.5} q6 -10 16 -5 q8 -8 16 2 q8 0 6 8 H${x+10}Z" fill="#fff"/>`}
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${s(3)}/><path d="M${x+w/2} ${y}V${y+h} M${x} ${y+h/2}H${x+w}" ${s(2.2)}/><path d="M${x-8} ${y+h+2}H${x+w+8}" ${s(4)}/>`}
function frame(x,y,w,h,inner){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFF9E8" ${s(2)}/>${inner}<path d="M${x+w/2-6} ${y} l6 -9 l6 9" fill="none" ${s(1.4)}/>`}
const BG={
 khach:n=>wallFloor('#F4E6D2','#E3CBA8',{wp:dots(30,0,0,W,380,'#E2CDB0',1.6),fp:planks(390,'#C9AE88')})+win(36,110,104,96,n)+
   frame(236,96,70,54,`<path d="M246 136 q12 -16 24 -2 q10 -12 18 4" fill="none" stroke="#57525A" stroke-width="2.4"/><circle cx="256" cy="116" r="4" fill="#57525A"/><circle cx="282" cy="113" r="5" fill="#57525A"/>`)+
   `<ellipse cx="190" cy="470" rx="150" ry="34" fill="#E88A7A" opacity=".55"/><ellipse cx="190" cy="470" rx="150" ry="34" fill="none" ${s(2)}/><ellipse cx="190" cy="470" rx="112" ry="22" fill="none" stroke="${K}" stroke-width="1.4" stroke-dasharray="6 5"/>
   <path d="M196 330 q-4 -60 10 -86 q16 30 4 86" fill="#7CC48A" ${s(2)}/><path d="M206 330 q14 -46 36 -58 q0 34 -26 58" fill="#5FAE73" ${s(2)}/><path d="M188 330 h40 l-6 52 h-28z" fill="#D9825A" ${s(2.4)}/>`,
 bep:n=>wallFloor('#EAF2E6','#D9D2C6',{wp:tiles(150,200,210,110,22,'#C9D9C3'),fp:tiles(0,390,W,150,30,'#BDB4A6')})+
   `<rect x="150" y="300" width="210" height="90" fill="#F2E2C4" ${s(2.6)}/><path d="M150 300 h210" ${s(4)}/><path d="M220 316 v60 M290 316 v60" ${s(1.8)}/><circle cx="208" cy="346" r="3" fill="${K}"/><circle cx="232" cy="346" r="3" fill="${K}"/><circle cx="302" cy="346" r="3" fill="${K}"/>
   <rect x="160" y="96" width="190" height="70" fill="#F2E2C4" ${s(2.6)}/><path d="M255 96 v70" ${s(1.8)}/><circle cx="244" cy="140" r="3" fill="${K}"/><circle cx="266" cy="140" r="3" fill="${K}"/>
   <path d="M190 292 q-4 -26 16 -30 q20 4 16 30z" fill="#E86A5A" ${s(2)}/><path d="M206 262 v-8" ${s(2)}/><path d="M250 292 h40 v-8 h-40z" fill="#C9965A" ${s(1.8)}/><path d="M300 292 q0 -24 14 -24 q14 0 14 24z" fill="#9FD0F2" ${s(2)}/>
   <ellipse cx="80" cy="494" rx="28" ry="9" fill="#9FD0F2" ${s(2.2)}/><ellipse cx="80" cy="490" rx="20" ry="4" fill="#DFF3FF"/>`,
 tam:n=>wallFloor('#E2EEF5','#C9DCE6',{wp:tiles(0,0,W,390,30,'#C3D7E2'),fp:tiles(0,390,W,150,24,'#A9C2CF')})+
   `<rect x="20" y="220" width="18" height="110" rx="4" fill="#E8F0F4" ${s(2)}/><path d="M24 236 h60 v80 h-60" fill="#FF9DC4" opacity=".8" ${s(2)}/><path d="M24 260 h60 M24 290 h60" stroke="#fff" stroke-width="3"/>
   <ellipse cx="190" cy="300" rx="6" ry="9" fill="#9FD0F2" ${s(1.4)}/><path d="M150 150 q0 -50 40 -50 q40 0 40 50 v40 h-80z" fill="#DFF3FF" ${s(2.4)}/><path d="M162 150 q0 -36 28 -36" fill="none" stroke="#fff" stroke-width="4"/>`,
 ngu:n=>wallFloor('#EDE4F4','#D8C2A8',{wp:dots(40,0,0,W,380,'#D9CBE8',2),fp:planks(390,'#BFA484')})+win(140,80,92,86,n)+
   `<path d="M10 260 h130 v140 h-130z" fill="#B9D3F0" ${s(2.6)}/><path d="M10 300 h130" ${s(2)}/><rect x="18" y="268" width="50" height="26" rx="10" fill="#fff" ${s(2)}/><path d="M10 260 v-50 h20 v50" fill="#D9A15A" ${s(2.4)}/><path d="M10 400 v24 M140 400 v24" ${s(3)}/>
   <path d="M30 330 q30 -14 60 0 q30 14 50 0" fill="none" stroke="#fff" stroke-width="3"/>
   <ellipse cx="200" cy="476" rx="120" ry="30" fill="#B9A3D9" opacity=".5"/><ellipse cx="200" cy="476" rx="120" ry="30" fill="none" ${s(2)}/>`,
 pho:n=>{const sky=n===2?'#2B3570':n===1?'#FFC49A':'#BFE6FF';
   return `<rect width="${W}" height="${H}" fill="${sky}"/>${n===2?dots(18,0,0,W,140,'#fff',1.3):`<path d="M30 60 q10 -16 26 -8 q12 -12 24 2 q14 0 10 14 H30Z" fill="#fff" opacity=".9"/><path d="M240 40 q8 -12 20 -6 q10 -10 20 2 q10 0 8 10 H240Z" fill="#fff" opacity=".9"/>`}
   ${[[0,250,60,'#D9CBE8'],[56,290,50,'#CDE3F2'],[100,230,70,'#F2D7C9'],[166,270,56,'#D6EAD0'],[218,240,64,'#E8D9F2'],[278,280,46,'#F7E3B5'],[320,250,50,'#CDE3F2']].map(([x,y,w,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${400-y}" fill="${c}" stroke="${K}" stroke-width="1.6" opacity=".9"/>${[...Array(Math.floor((400-y-20)/30))].map((_,j)=>`<rect x="${x+10}" y="${y+12+j*30}" width="12" height="14" fill="${n===2?'#FFE9A8':'#fff'}" opacity=".85"/><rect x="${x+w-22}" y="${y+12+j*30}" width="12" height="14" fill="${n===2&&j%2?'#FFE9A8':'#fff'}" opacity=".85"/>`).join('')}`).join('')}
   <path d="M0 420 H${W} V${H} H0Z" fill="#B9B0A2"/><path d="M0 420 H${W}" ${s(2.8)}/><path d="M0 452 H${W}" stroke="#fff" stroke-width="4" stroke-dasharray="26 18"/><path d="M0 400 H${W} V420 H0Z" fill="#D9D2C6"/><path d="M0 400 H${W}" ${s(2)}/>`},
 shop:n=>wallFloor('#FFF1DA','#E3CBA8',{fp:planks(400,'#C9AE88'),fy:400})+`<path d="M0 0 H${W} V40 H0Z" fill="#FF9F6B"/>${[...Array(9)].map((_,i)=>`<path d="M${i*40} 40 q20 22 40 0" fill="${i%2?'#FF9F6B':'#FFE9A8'}" ${s(1.8)}/>`).join('')}<path d="M0 40 H${W}" ${s(2.4)}/>`,
 hall:n=>`<rect width="${W}" height="${H}" fill="#3A1F5C"/><path d="M0 0 H${W} V70 Q${W/2} 110 0 70Z" fill="#C8203A" ${s(2.4)}/><path d="M0 0 v300 q30 -100 0 -300z M${W} 0 v300 q-30 -100 0 -300z" fill="#A8182E" ${s(2.4)}/>
   <path d="M0 400 H${W} V${H} H0Z" fill="#2A1640"/><path d="M60 400 H300 L330 470 H30Z" fill="#E6334E" ${s(2.6)}/><path d="M60 400 H300" ${s(3)}/><path d="M30 470 H330 V486 H30Z" fill="#8A1E30" ${s(2.4)}/>
   ${[...Array(10)].map((_,i)=>`<circle cx="${18+i*36}" cy="${520-(i%2)*6}" r="15" fill="#1B0E2C" ${s(1.6)}/>`).join('')}
   <path d="M90 80 L40 400 L140 400Z" fill="#FFF6C9" opacity=".18"/><path d="M270 80 L220 400 L320 400Z" fill="#FFF6C9" opacity=".18"/>`
};
function scene(id,night){const f=BG[id]||BG.khach;return `<svg class="wbg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${wob('wb'+id)}</defs><g filter="url(#wb${id})">${f(night)}</g></svg>`}
// ---------- đồ vật (mỗi món là một SVG riêng) ----------
const O={
 door:(o)=>`<svg viewBox="0 0 90 170"><rect x="4" y="4" width="82" height="162" fill="#8A5A3C" ${s(3)}/><g class="wdoor"><rect x="10" y="10" width="70" height="156" fill="#B57A4F" ${s(2.6)}/><rect x="20" y="22" width="50" height="50" fill="#9A6440" ${s(1.8)}/><rect x="20" y="86" width="50" height="62" fill="#9A6440" ${s(1.8)}/><circle cx="68" cy="92" r="5" fill="#FFD23A" ${s(1.6)}/></g><text x="45" y="16" font-size="0">cửa</text></svg>`,
 basket:()=>`<svg viewBox="0 0 110 90"><circle cx="34" cy="30" r="14" fill="#FF7AA8" ${s(2)}/><path d="M22 26 q12 -6 24 4" stroke="#C83E72" stroke-width="1.6" fill="none"/><path d="M60 34 q14 -26 30 -20 q-4 14 -30 20z" fill="#4CCBFF" ${s(1.8)}/><path d="M8 40 h94 l-10 46 h-74z" fill="#D9A15A" ${s(2.6)}/>${[0,1,2,3].map(i=>`<path d="M${12+i*2} ${52+i*9} h${86-i*4}" stroke="#9A6A33" stroke-width="1.8"/>`).join('')}</svg>`,
 post:()=>`<svg viewBox="0 0 70 170"><rect x="24" y="20" width="22" height="134" fill="#D8B27A" ${s(2.4)}/>${[...Array(11)].map((_,i)=>`<path d="M24 ${30+i*11} q11 5 22 0" stroke="#A07A44" stroke-width="1.6" fill="none"/>`).join('')}<rect x="6" y="8" width="58" height="14" rx="5" fill="#B57BFF" ${s(2.2)}/><rect x="4" y="152" width="62" height="12" rx="4" fill="#B57BFF" ${s(2.2)}/><path d="M54 22 v20" ${s(1.6)}/><circle cx="54" cy="46" r="5" fill="#FFE14D" ${s(1.4)}/></svg>`,
 gift:()=>`<svg viewBox="0 0 90 90"><rect x="10" y="34" width="70" height="50" fill="#FF7AA8" ${s(2.6)}/><rect x="4" y="22" width="82" height="16" fill="#FF9DC4" ${s(2.6)}/><path d="M45 22 v62" stroke="#FFE14D" stroke-width="9"/><path d="M45 22 v62" ${s(1.4)} fill="none"/><path d="M45 22 q-26 -24 -22 -2 q2 6 22 2 q26 -24 22 -2 q-2 6 -22 2z" fill="#FFE14D" ${s(2.2)}/></svg>`,
 fridge:(o)=>`<svg viewBox="0 0 110 230"><rect x="4" y="4" width="102" height="222" rx="10" fill="#E6F0F6" ${s(3)}/><path d="M4 84 h102" ${s(2.4)}/><path d="M90 30 v34 M90 104 v50" stroke="${K}" stroke-width="5" stroke-linecap="round"/>${o&&o.open?`<g><rect x="12" y="92" width="86" height="126" fill="#FFFCF3" ${s(2)}/><path d="M12 136 h86 M12 178 h86" ${s(1.8)}/></g>`:''}<rect x="24" y="24" width="30" height="20" fill="#FFE9A8" ${s(1.4)} transform="rotate(-6 39 34)"/><circle cx="70" cy="40" r="6" fill="#FF7AA8" ${s(1.4)}/></svg>`,
 bag:(o)=>`<svg viewBox="0 0 80 100"><path d="M12 22 L68 22 L74 94 Q40 100 6 94Z" fill="#C9965A" ${s(2.6)}/><path d="M12 22 Q40 12 68 22" fill="none" ${s(2.6)}/><rect x="20" y="44" width="40" height="26" rx="7" fill="#FFF3DC" ${s(1.8)}/><path d="M26 57 q9 -9 18 0 q-9 9 -18 0z M44 57 l7 -6 v12z" fill="#5BA7D9" ${s(1.2)}/>${o&&o.n?`<text x="40" y="88" text-anchor="middle" font-size="14" font-weight="700" fill="${K}" font-family="Mali,sans-serif">×${o.n}</text>`:''}</svg>`,
 bowl:(o)=>`<svg viewBox="0 0 110 50"><path d="M6 18 Q55 4 104 18 L94 44 Q55 52 16 44Z" fill="#5BA7D9" ${s(2.6)}/><ellipse cx="55" cy="18" rx="48" ry="8" fill="#B9DDF5" ${s(2)}/>${o&&o.full?`<g fill="#C9965A" ${s(1)}>${[[36,16],[46,13],[56,15],[66,13],[74,16],[50,18],[61,18],[42,19]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.2"/>`).join('')}</g>`:''}<text x="55" y="38" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="Mali,sans-serif">MỤT RUỒI</text></svg>`,
 feeder:(o)=>`<svg viewBox="0 0 70 110"><rect x="10" y="6" width="50" height="70" rx="8" fill="#E6ECF2" ${s(2.6)}/><rect x="18" y="16" width="34" height="18" rx="3" fill="#2B3440"/><text x="35" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#7CE36B" font-family="monospace">${o&&o.n!=null?o.n:'--'}</text><path d="M4 76 H66 L58 100 H12Z" fill="#9FD0F2" ${s(2.4)}/></svg>`,
 litter:(o)=>o&&o.robo?`<svg viewBox="0 0 120 110"><path d="M10 100 Q10 14 60 14 Q110 14 110 100Z" fill="#F2F2F4" ${s(2.8)}/><path d="M34 100 Q34 52 60 52 Q86 52 86 100Z" fill="#3A3540" ${s(2)}/><rect x="4" y="96" width="112" height="12" rx="4" fill="#B9C2CC" ${s(2.4)}/><circle cx="60" cy="32" r="4" fill="#7CE36B"/></svg>`:
   `<svg viewBox="0 0 120 70"><path d="M6 20 H114 L104 64 H16Z" fill="#7FB8E6" ${s(2.8)}/><path d="M12 22 Q60 10 108 22" fill="#EADBC2" ${s(2)}/>${o&&o.dirt?`<g fill="#8A6A44" ${s(1.2)}>${o.dirt>1?'<ellipse cx="40" cy="18" rx="8" ry="4"/><ellipse cx="80" cy="17" rx="7" ry="4"/>':''}<ellipse cx="60" cy="19" rx="8" ry="4"/></g>`:''}</svg>`,
 tub:(o)=>`<svg viewBox="0 0 200 130"><path d="M150 36 q0 -26 20 -26 q16 0 16 16" fill="none" ${s(3)}/><path d="M180 26 l8 10" ${s(3)}/><path d="M6 50 H194 Q190 120 100 122 Q10 120 6 50Z" fill="#FFFFFF" ${s(3)}/><path d="M6 50 H194" ${s(4)}/><path d="M30 120 l-8 8 M170 120 l8 8" ${s(3)}/>${o&&o.foam?`<g fill="#fff" ${s(1.6)}>${[[40,44],[66,36],[92,42],[118,34],[144,42],[164,46],[80,48]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${12+i%3*3}"/>`).join('')}</g>`:`<path d="M14 58 H186" stroke="#9FD0F2" stroke-width="6" opacity=".8"/>`}</svg>`,
 cabinet:(o)=>`<svg viewBox="0 0 100 90"><rect x="4" y="4" width="92" height="82" rx="4" fill="#FFFFFF" ${s(2.8)}/><path d="M50 4 v82" ${s(2)}/><path d="M50 30 v34 M26 47 h48" stroke="#FF3B4E" stroke-width="9" opacity=".85"/><circle cx="42" cy="70" r="3" fill="${K}"/><circle cx="58" cy="70" r="3" fill="${K}"/></svg>`,
 nem:(o)=>o&&o.none?`<svg viewBox="0 0 170 70"><ellipse cx="85" cy="40" rx="80" ry="26" fill="none" stroke="${K}" stroke-width="2.2" stroke-dasharray="8 6" opacity=".6"/><text x="85" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="${K}" opacity=".7" font-family="Mali,sans-serif">chỗ để nệm</text></svg>`:
   `<svg viewBox="0 0 170 70"><ellipse cx="85" cy="40" rx="80" ry="26" fill="#FF9DC4" ${s(2.8)}/><ellipse cx="85" cy="32" rx="60" ry="14" fill="#FFD3E4" ${s(2)}/>${[30,58,112,140].map(x=>`<circle cx="${x}" cy="50" r="3" fill="#fff"/>`).join('')}</svg>`,
 wardrobe:(o)=>`<svg viewBox="0 0 130 250"><rect x="4" y="4" width="122" height="236" rx="6" fill="#C98E5E" ${s(3)}/><path d="M65 4 v236" ${s(2.4)}/><g class="wwl"><rect x="10" y="12" width="52" height="220" fill="#D9A06C" ${s(2)}/><circle cx="54" cy="122" r="4" fill="#FFD23A" ${s(1.4)}/></g><g class="wwr"><rect x="68" y="12" width="52" height="220" fill="#D9A06C" ${s(2)}/><circle cx="76" cy="122" r="4" fill="#FFD23A" ${s(1.4)}/></g><path d="M0 244 h130" ${s(3)}/><path d="M40 30 l25 -20 l25 20" fill="none" ${s(1.4)} opacity=".4"/></svg>`,
 mirror:()=>`<svg viewBox="0 0 70 120"><ellipse cx="35" cy="56" rx="30" ry="50" fill="#DFF3FF" ${s(3)}/><path d="M20 30 q6 -12 16 -14 M16 50 q2 -6 6 -10" stroke="#fff" stroke-width="4" fill="none"/><path d="M35 106 v12" ${s(3)}/></svg>`,
 petshop:()=>`<svg viewBox="0 0 170 230"><rect x="6" y="40" width="158" height="186" fill="#FFE9A8" ${s(3)}/><path d="M0 40 H170 V70 H0Z" fill="#FF7AA8" ${s(2.8)}/>${[...Array(7)].map((_,i)=>`<path d="M${i*24.3} 70 q12 16 24.3 0" fill="${i%2?'#FF7AA8':'#fff'}" ${s(1.8)}/>`).join('')}<rect x="12" y="6" width="146" height="32" rx="6" fill="#FFFCF3" ${s(2.6)}/><text x="85" y="28" text-anchor="middle" font-size="17" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Tiệm Thú Cưng</text>
   <rect x="16" y="104" width="62" height="60" fill="#BFE6FF" ${s(2.4)}/><circle cx="36" cy="140" r="9" fill="#FF7AA8" ${s(1.6)}/><path d="M50 156 l10 -22 l10 22z" fill="#FFD23A" ${s(1.6)}/><rect x="94" y="104" width="60" height="122" fill="#B57A4F" ${s(2.6)}/><circle cx="104" cy="168" r="4" fill="#FFD23A"/><rect x="100" y="112" width="48" height="40" fill="#BFE6FF" ${s(1.8)}/><text x="124" y="137" text-anchor="middle" font-size="11" font-weight="700" fill="#2B8A3E" font-family="Mali,sans-serif">MỞ</text></svg>`,
 vet:()=>`<svg viewBox="0 0 130 200"><rect x="6" y="30" width="118" height="166" fill="#FFFFFF" ${s(3)}/><path d="M0 30 L65 2 L130 30Z" fill="#9FD0F2" ${s(2.8)}/><rect x="45" y="44" width="40" height="40" rx="6" fill="#fff" ${s(2)}/><path d="M65 50 v28 M51 64 h28" stroke="#FF3B4E" stroke-width="9"/><text x="65" y="106" text-anchor="middle" font-size="14" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Thú y</text><rect x="40" y="118" width="50" height="78" fill="#9FD0F2" ${s(2.4)}/><path d="M65 118 v78" ${s(1.6)}/></svg>`,
 board:(o)=>`<svg viewBox="0 0 100 150"><path d="M20 150 v-60 M80 150 v-60" ${s(4)}/><rect x="4" y="10" width="92" height="84" fill="#C9965A" ${s(3)}/><rect x="12" y="18" width="76" height="68" fill="#E6C79A"/><rect x="18" y="24" width="26" height="30" fill="#fff" ${s(1.2)} transform="rotate(-8 31 39)"/><rect x="54" y="26" width="24" height="22" fill="#FFE9A8" ${s(1.2)} transform="rotate(6 66 37)"/>${o&&o.flyer?`<g transform="rotate(-4 50 56)"><rect x="28" y="30" width="48" height="56" fill="#FFF9E8" ${s(1.8)}/><text x="52" y="44" text-anchor="middle" font-size="8.5" font-weight="700" fill="#E0233D" font-family="Mali,sans-serif">TÌM MÈO</text><rect x="38" y="48" width="28" height="22" fill="#E6E2DA" ${s(1)}/><circle cx="47" cy="58" r="2" fill="${K}"/><circle cx="56" cy="60" r="3" fill="${K}"/><circle cx="52" cy="30" r="3" fill="#E0233D"/></g>`:''}</svg>`,
 sign:(o)=>`<svg viewBox="0 0 110 150"><path d="M30 150 v-110" ${s(4)}/><path d="M8 24 H88 L104 40 L88 56 H8Z" fill="#FFD86B" ${s(2.8)}/><text x="50" y="45" text-anchor="middle" font-size="13" font-weight="700" fill="${K}" font-family="Mali,sans-serif">${o&&o.t||'Nhà thi đấu'}</text></svg>`,
 house:()=>`<svg viewBox="0 0 150 210"><path d="M6 70 L75 6 L144 70Z" fill="#D9825A" ${s(3)}/><rect x="16" y="70" width="118" height="136" fill="#F4E6D2" ${s(3)}/><rect x="56" y="120" width="40" height="86" fill="#B57A4F" ${s(2.6)}/><circle cx="88" cy="164" r="3.4" fill="#FFD23A"/><rect x="26" y="88" width="26" height="24" fill="#BFE6FF" ${s(2)}/><rect x="100" y="88" width="26" height="24" fill="#BFE6FF" ${s(2)}/><text x="75" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="Mali,sans-serif">Nhà Na</text></svg>`,
 hallb:()=>`<svg viewBox="0 0 170 220"><rect x="6" y="50" width="158" height="166" fill="#B57BFF" ${s(3)}/><path d="M0 50 Q85 -10 170 50Z" fill="#FF4FB0" ${s(3)}/>${[30,62,94,126].map(x=>`<circle cx="${x+8}" cy="28" r="4" fill="#FFE14D" ${s(1)}/>`).join('')}<rect x="20" y="64" width="130" height="28" rx="6" fill="#FFFCF3" ${s(2.2)}/><text x="85" y="84" text-anchor="middle" font-size="13" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Nhà thi đấu</text><path d="M54 216 V140 Q85 110 116 140 V216" fill="#2A1640" ${s(2.6)}/><text x="85" y="180" text-anchor="middle" font-size="22" fill="#FFE14D">★</text></svg>`,
 exit:(o)=>`<svg viewBox="0 0 80 150"><rect x="4" y="4" width="72" height="142" fill="#B57A4F" ${s(3)}/><rect x="14" y="16" width="52" height="40" fill="#BFE6FF" ${s(2)}/><circle cx="62" cy="88" r="4" fill="#FFD23A"/><rect x="10" y="66" width="60" height="22" rx="4" fill="#FFFCF3" ${s(1.6)}/><text x="40" y="81" text-anchor="middle" font-size="11" font-weight="700" fill="${K}" font-family="Mali,sans-serif">${o&&o.t||'Ra phố'}</text></svg>`,
 booth:()=>`<svg viewBox="0 0 130 190"><rect x="6" y="40" width="118" height="146" fill="#FFD23A" ${s(3)}/><path d="M0 40 H130 L118 14 H12Z" fill="#E6334E" ${s(2.8)}/><rect x="22" y="58" width="86" height="56" rx="6" fill="#2A1640" ${s(2.4)}/><text x="65" y="92" text-anchor="middle" font-size="15" font-weight="700" fill="#FFE14D" font-family="Mali,sans-serif">BÁN VÉ</text><path d="M6 124 h118" ${s(2.4)}/><path d="M40 140 h50 v20 h-50z" fill="#FF7AA8" ${s(1.8)}/></svg>`,
 poster:(o)=>`<svg viewBox="0 0 110 150"><rect x="4" y="4" width="102" height="142" fill="#FFF1C9" ${s(3)}/><rect x="4" y="4" width="102" height="30" fill="#FF4FB0" ${s(2.4)}/><text x="55" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Mali,sans-serif">GIẢI TUẦN</text><text x="55" y="120" text-anchor="middle" font-size="11" font-weight="700" fill="${K}" font-family="Mali,sans-serif">${(o&&o.t)||''}</text><path d="M55 44 l8 18 l20 2 l-15 13 l5 20 l-18 -11 l-18 11 l5 -20 l-15 -13 l20 -2z" fill="#FFD23A" ${s(2)}/></svg>`,
 counter:()=>`<svg viewBox="0 0 180 120"><rect x="4" y="30" width="172" height="86" fill="#C98E5E" ${s(3)}/><path d="M0 30 H180" ${s(5)}/><rect x="120" y="4" width="40" height="26" rx="4" fill="#E6ECF2" ${s(2)}/><path d="M128 14 h24" stroke="#7CE36B" stroke-width="4"/></svg>`,
 shelf:(o)=>`<svg viewBox="0 0 340 30"><path d="M4 8 H336 V22 H4Z" fill="#C98E5E" ${s(2.6)}/><path d="M24 22 l-6 8 M316 22 l6 8" ${s(2.4)}/></svg>`,
 rack:()=>`<svg viewBox="0 0 340 40"><path d="M10 10 H330" ${s(4)}/><path d="M10 10 v30 M330 10 v30" ${s(4)}/></svg>`
};
function obj(id,o){return (O[id]||O.gift)(o||{})}
// người bán hàng: chú chó lông xù đeo tạp dề (khác nét Mụt Ruồi)
function keeper(){return `<svg viewBox="0 0 120 130"><ellipse cx="60" cy="80" rx="40" ry="44" fill="#E9C38E" ${s(2.6)}/><path d="M24 50 q-20 10 -12 44 q14 -6 18 -30z M96 50 q20 10 12 44 q-14 -6 -18 -30z" fill="#A8743E" ${s(2.4)}/><circle cx="46" cy="70" r="5" fill="${K}"/><circle cx="74" cy="70" r="5" fill="${K}"/><ellipse cx="60" cy="86" rx="9" ry="6" fill="${K}"/><path d="M50 98 q10 8 20 0" fill="none" ${s(2)}/><path d="M30 112 h60 v18 h-60z" fill="#5BA7D9" ${s(2.2)}/></svg>`}
return {WP,W,H,scene,obj,keeper,BG,O,s,wallFloor,planks,tiles,win,dots};
})();
// Đợt 2: sân vườn, tiệm cây giống, tiệm nội thất, đồ trang trí theo bộ
(function(A){
const K='#2A2522',s=A.s,W=360,H=540;
A.BG.vuon=n=>{const sky=n===2?'#2B3570':n===1?'#FFC49A':'#BFE6FF';
  return `<rect width="${W}" height="${H}" fill="${sky}"/>${n===2?A.dots(16,0,0,W,160,'#fff',1.3):`<circle cx="300" cy="60" r="20" fill="#FFE14D" ${s(2)}/><path d="M40 70 q10 -16 26 -8 q12 -12 24 2 q14 0 10 14 H40Z" fill="#fff"/>`}
  <path d="M0 220 Q90 190 180 214 T360 200 V${H} H0Z" fill="#9BD08A"/><path d="M0 220 Q90 190 180 214 T360 200" fill="none" ${s(2.4)}/>
  ${[...Array(13)].map((_,i)=>`<path d="M${i*30} 232 v-44 l8 -10 l8 10 v44" fill="#F4E6D2" ${s(1.8)}/>`).join('')}<path d="M0 206 H${W} M0 222 H${W}" ${s(2)}/>
  <path d="M0 240 H${W} V${H} H0Z" fill="#8CC77A"/>${A.dots(60,0,250,W,280,'#6FAE5F',1.8)}
  <path d="M150 540 Q170 420 200 300 Q206 270 230 250" fill="none" stroke="#E3CBA8" stroke-width="26" stroke-linecap="round"/><path d="M150 540 Q170 420 200 300 Q206 270 230 250" fill="none" stroke="${K}" stroke-width="1.6" stroke-dasharray="10 14" opacity=".4"/>
  <rect x="300" y="120" width="56" height="90" fill="#D9825A" ${s(2.4)}/><path d="M292 124 L328 96 L364 124Z" fill="#B85C3A" ${s(2.4)}/><rect x="316" y="160" width="22" height="50" fill="#8A5A3C" ${s(1.8)}/>`};
A.BG.seedshop=n=>A.wallFloor('#EAF5DF','#D8C2A8',{fp:A.planks(400,'#BFA484'),fy:400})+`<path d="M0 0 H${W} V40 H0Z" fill="#6FAE5F"/>${[...Array(9)].map((_,i)=>`<path d="M${i*40} 40 q20 22 40 0" fill="${i%2?'#6FAE5F':'#E3F2D6'}" ${s(1.8)}/>`).join('')}<path d="M0 40 H${W}" ${s(2.4)}/>${[30,120,250,320].map(x=>`<path d="M${x} 395 q-6 -30 6 -50 q8 24 -2 50z" fill="#7CC48A" ${s(1.6)}/>`).join('')}`;
A.BG.furn=n=>A.wallFloor('#FDE9DE','#D9B48E',{fp:A.planks(400,'#BB9268'),fy:400})+`<path d="M0 0 H${W} V40 H0Z" fill="#B57BFF"/>${[...Array(9)].map((_,i)=>`<path d="M${i*40} 40 q20 22 40 0" fill="${i%2?'#B57BFF':'#F0E3FF'}" ${s(1.8)}/>`).join('')}<path d="M0 40 H${W}" ${s(2.4)}/>`;
const O=A.O;
// mặt tiền
O.furnshop=()=>`<svg viewBox="0 0 160 230"><rect x="6" y="44" width="148" height="182" fill="#F0E3FF" ${s(3)}/><path d="M0 44 H160 V72 H0Z" fill="#B57BFF" ${s(2.8)}/><rect x="10" y="6" width="140" height="34" rx="6" fill="#FFFCF3" ${s(2.6)}/><text x="80" y="29" text-anchor="middle" font-size="16" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Nội Thất Xinh</text>
  <rect x="16" y="88" width="74" height="70" fill="#BFE6FF" ${s(2.4)}/><path d="M24 150 h58 v-20 q-29 -18 -58 0z" fill="#FF9F6B" ${s(1.6)}/><circle cx="72" cy="104" r="8" fill="#FFE14D" ${s(1.4)}/><rect x="100" y="104" width="48" height="122" fill="#8A5A3C" ${s(2.6)}/><circle cx="108" cy="166" r="4" fill="#FFD23A"/></svg>`;
O.seedshopf=()=>`<svg viewBox="0 0 150 220"><rect x="6" y="44" width="138" height="172" fill="#E3F2D6" ${s(3)}/><path d="M0 44 H150 V70 H0Z" fill="#6FAE5F" ${s(2.8)}/><rect x="10" y="6" width="130" height="34" rx="6" fill="#FFFCF3" ${s(2.6)}/><text x="75" y="29" text-anchor="middle" font-size="16" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Cây Giống</text>
  <rect x="88" y="96" width="50" height="120" fill="#8A5A3C" ${s(2.6)}/><circle cx="96" cy="156" r="4" fill="#FFD23A"/>${[[18,150],[44,150],[30,190],[60,190]].map(([x,y])=>`<path d="M${x} ${y} h20 l-4 20 h-12z" fill="#D9825A" ${s(1.6)}/><path d="M${x+10} ${y} q-10 -18 0 -26 q10 8 0 26z" fill="#7CC48A" ${s(1.4)}/>`).join('')}<circle cx="40" cy="106" r="10" fill="#FF7AA8" ${s(1.4)}/><circle cx="64" cy="112" r="8" fill="#FFE14D" ${s(1.4)}/></svg>`;
// vườn
const CROP={comeo:['#7CC48A','#4E9A5B'],cachua:['#7CC48A','#E8473C'],dau:['#7CC48A','#E8304F'],hoa:['#7CC48A','#FFD23A']};
O.plot=(o)=>{o=o||{};const st=o.st||'empty',cr=CROP[o.c]||CROP.comeo,dry=o.dry;
  let plant='';
  if(st==='seed')plant=`<g fill="#6B4A2E">${[34,50,66].map(x=>`<circle cx="${x}" cy="44" r="2.6"/>`).join('')}</g>`;
  if(st==='sprout')plant=[34,50,66].map(x=>`<path d="M${x} 44 v-12" ${s(1.8)}/><path d="M${x} 34 q-8 -6 -10 2 q6 2 10 -2z M${x} 34 q8 -6 10 2 q-6 2 -10 -2z" fill="${cr[0]}" ${s(1.2)}/>`).join('');
  if(st==='grow')plant=[30,50,70].map(x=>`<path d="M${x} 44 v-26" ${s(2)}/><path d="M${x} 30 q-12 -8 -14 4 q8 2 14 -4z M${x} 24 q12 -8 14 4 q-8 2 -14 -4z M${x} 18 q-6 -12 0 -16 q6 4 0 16z" fill="${cr[0]}" ${s(1.3)}/>`).join('');
  if(st==='ripe')plant=[30,50,70].map(x=>`<path d="M${x} 44 v-28" ${s(2)}/><path d="M${x} 32 q-12 -8 -14 4 q8 2 14 -4z M${x} 26 q12 -8 14 4 q-8 2 -14 -4z" fill="${cr[0]}" ${s(1.3)}/>${o.c==='comeo'?`<path d="M${x} 16 q-6 -12 0 -18 q6 6 0 18z" fill="${cr[1]}" ${s(1.3)}/>`:o.c==='hoa'?`<circle cx="${x}" cy="12" r="8" fill="${cr[1]}" ${s(1.4)}/><circle cx="${x}" cy="12" r="3.4" fill="#8A5A3C"/>`:`<circle cx="${x-5}" cy="20" r="5" fill="${cr[1]}" ${s(1.2)}/><circle cx="${x+5}" cy="14" r="5" fill="${cr[1]}" ${s(1.2)}/>`}`).join('')+`<g fill="#FFE14D">${[18,82].map(x=>`<path d="M${x} 8 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1z"/>`).join('')}</g>`;
  return `<svg viewBox="0 0 100 70"><ellipse cx="50" cy="52" rx="46" ry="16" fill="${dry?'#B99A6E':'#7A5638'}" ${s(2.6)}/><path d="M14 50 q36 8 72 0" stroke="${dry?'#9C7E52':'#5E4029'}" stroke-width="2" fill="none"/>${plant}${dry&&st!=='empty'?`<path d="M84 10 q6 8 0 12 q-6 -4 0 -12z" fill="#9FD0F2" ${s(1.2)}/>`:''}${st==='empty'?`<text x="50" y="57" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF3DC" font-family="Mali,sans-serif">gieo hạt</text>`:''}</svg>`};
O.can=(o)=>`<svg viewBox="0 0 90 70"><path d="M20 24 h40 v36 q-20 6 -40 0z" fill="${o&&o.gold?'#FFD23A':'#5BA7D9'}" ${s(2.6)}/><path d="M60 34 L84 18" ${s(5)}/><path d="M60 34 L84 18" stroke="${o&&o.gold?'#FFD23A':'#5BA7D9'}" stroke-width="2.6"/><path d="M26 24 q14 -22 28 0" fill="none" ${s(2.6)}/><ellipse cx="86" cy="16" rx="5" ry="3" fill="#fff" ${s(1.4)}/></svg>`;
O.pond=()=>`<svg viewBox="0 0 160 80"><ellipse cx="80" cy="44" rx="74" ry="30" fill="#5BA7D9" ${s(3)}/>${[[30,44],[60,24],[120,36],[100,62],[44,66]].map(([x,y])=>`<ellipse cx="${x}" cy="${y-30+28}" rx="9" ry="6" fill="#A8A08E" ${s(1.6)}/>`).join('')}<g class="koi"><path d="M70 44 q12 -8 22 0 q-10 8 -22 0z M92 44 l7 -5 v10z" fill="#FF8A3D" ${s(1.4)}/></g><g class="koi k2"><path d="M50 50 q10 -6 18 0 q-8 6 -18 0z M68 50 l6 -4 v8z" fill="#fff" ${s(1.4)}/><circle cx="58" cy="49" r="2.4" fill="#E8473C"/></g><circle cx="122" cy="40" r="7" fill="#7CC48A" ${s(1.4)}/></svg>`;
O.swing=()=>`<svg viewBox="0 0 110 160"><path d="M10 160 L28 10 L82 10 L100 160" fill="none" ${s(4)}/><path d="M22 10 H88" ${s(5)}/><g class="swg"><path d="M40 12 V112 M70 12 V112" ${s(1.8)}/><rect x="32" y="110" width="46" height="9" rx="3" fill="#D9A15A" ${s(2)}/></g></svg>`;
O.lantern=()=>`<svg viewBox="0 0 320 60"><path d="M0 8 Q160 40 320 8" fill="none" ${s(1.6)}/>${[30,80,130,190,240,290].map((x,i)=>{const y=8+32*Math.sin(Math.PI*x/320);return `<path d="M${x} ${y} v4" ${s(1.2)}/><ellipse cx="${x}" cy="${y+14}" rx="9" ry="11" fill="${['#FF4B5C','#FFD23A','#FF7AA8'][i%3]}" ${s(1.6)}/>`}).join('')}</svg>`;
O.gnome=()=>`<svg viewBox="0 0 60 90"><path d="M14 40 L30 2 L46 40Z" fill="#E8473C" ${s(2.2)}/><ellipse cx="30" cy="46" rx="14" ry="11" fill="#F2C9A6" ${s(2)}/><path d="M16 52 q14 30 28 0 q-14 8 -28 0z" fill="#fff" ${s(2)}/><path d="M14 60 h32 l4 28 h-40z" fill="#4E9A5B" ${s(2.2)}/><circle cx="26" cy="44" r="2" fill="${K}"/><circle cx="34" cy="44" r="2" fill="${K}"/></svg>`;
O.hbasket=(o)=>`<svg viewBox="0 0 90 70"><path d="M10 28 q35 -36 70 0" fill="none" ${s(3)}/>${o&&o.n?`<circle cx="34" cy="26" r="9" fill="#E8473C" ${s(1.6)}/><path d="M50 30 q-6 -14 0 -20 q6 6 0 20z" fill="#4E9A5B" ${s(1.4)}/><circle cx="60" cy="26" r="7" fill="#FFD23A" ${s(1.4)}/>`:''}<path d="M6 28 h78 l-8 38 h-62z" fill="#D9A15A" ${s(2.6)}/>${[40,52].map(y=>`<path d="M10 ${y} h70" stroke="#9A6A33" stroke-width="1.8"/>`).join('')}</svg>`;
// biểu tượng nông sản, hạt giống
const IC={
 h_comeo:`<rect x="20" y="14" width="60" height="76" rx="6" fill="#E3F2D6" ${s(2.4)}/><path d="M50 72 v-30 M50 50 q-14 -10 -16 4 q8 2 16 -4z M50 44 q14 -10 16 4 q-8 2 -16 -4z" fill="#4E9A5B" ${s(1.6)}/><text x="50" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="${K}" font-family="Mali,sans-serif">CỎ MÈO</text>`,
 h_cachua:`<rect x="20" y="14" width="60" height="76" rx="6" fill="#FFE3DC" ${s(2.4)}/><circle cx="50" cy="58" r="14" fill="#E8473C" ${s(2)}/><path d="M42 46 l8 4 l8 -4 l-4 6 h-8z" fill="#4E9A5B" ${s(1.2)}/><text x="50" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="${K}" font-family="Mali,sans-serif">CÀ CHUA</text>`,
 h_dau:`<rect x="20" y="14" width="60" height="76" rx="6" fill="#FFDDE6" ${s(2.4)}/><path d="M38 50 q12 -6 24 0 q-2 22 -12 26 q-10 -4 -12 -26z" fill="#E8304F" ${s(2)}/><path d="M40 50 l10 -8 l10 8" fill="#4E9A5B" ${s(1.2)}/><text x="50" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="${K}" font-family="Mali,sans-serif">DÂU TÂY</text>`,
 h_hoa:`<rect x="20" y="14" width="60" height="76" rx="6" fill="#FFF6C9" ${s(2.4)}/>${[0,60,120,180,240,300].map(a=>`<ellipse cx="${50+9*Math.cos(a*Math.PI/180)}" cy="${58+9*Math.sin(a*Math.PI/180)}" rx="6" ry="6" fill="#FFD23A" ${s(1.2)}/>`).join('')}<circle cx="50" cy="58" r="6" fill="#8A5A3C"/><text x="50" y="30" text-anchor="middle" font-size="9.5" font-weight="700" fill="${K}" font-family="Mali,sans-serif">HƯỚNG DƯƠNG</text>`,
 phan:`<path d="M24 22 H76 L72 90 H28Z" fill="#A07A44" ${s(2.4)}/><path d="M24 22 q26 -10 52 0" fill="none" ${s(2.4)}/><rect x="32" y="44" width="36" height="26" rx="4" fill="#E3F2D6" ${s(1.6)}/><path d="M50 66 v-14 M50 56 q-8 -6 -10 2 q6 2 10 -2z" fill="#4E9A5B" ${s(1.2)}/>`,
 binh_vang:`<path d="M20 34 h40 v40 q-20 6 -40 0z" fill="#FFD23A" ${s(2.6)}/><path d="M60 44 L86 26" ${s(5)}/><path d="M60 44 L86 26" stroke="#FFD23A" stroke-width="2.6"/><path d="M26 34 q14 -22 28 0" fill="none" ${s(2.6)}/><path d="M14 20 l4 6 M84 64 l6 2" ${s(2)}/>`,
 comeo:`<path d="M50 88 v-50 M50 62 q-20 -14 -24 6 q12 4 24 -6z M50 52 q20 -14 24 6 q-12 4 -24 -6z M50 40 q-8 -20 0 -28 q8 8 0 28z" fill="#4E9A5B" ${s(2)}/><path d="M36 86 h28" ${s(3)}/>`,
 cachua:`<circle cx="50" cy="56" r="28" fill="#E8473C" ${s(2.4)}/><path d="M36 32 l14 8 l14 -8 l-6 10 h-16z" fill="#4E9A5B" ${s(1.6)}/><path d="M36 50 q4 -8 10 -8" stroke="#fff" stroke-width="3" fill="none"/>`,
 dau:`<path d="M26 40 q24 -10 48 0 q-4 40 -24 48 q-20 -8 -24 -48z" fill="#E8304F" ${s(2.4)}/><path d="M30 40 l20 -16 l20 16" fill="#4E9A5B" ${s(1.6)}/>${[[40,52],[56,50],[48,64],[58,68],[42,72]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#FFE14D"/>`).join('')}`,
 hoa:`<path d="M50 90 v-44" ${s(2.4)}/>${[0,45,90,135,180,225,270,315].map(a=>`<ellipse cx="${50+16*Math.cos(a*Math.PI/180)}" cy="${36+16*Math.sin(a*Math.PI/180)}" rx="9" ry="9" fill="#FFD23A" ${s(1.4)}/>`).join('')}<circle cx="50" cy="36" r="11" fill="#8A5A3C" ${s(1.6)}/>`,
 xich_du:O.swing().replace(/^<svg viewBox="0 0 110 160">/,'').replace(/<\/svg>$/,''),
 ho_ca:O.pond().replace(/^<svg viewBox="0 0 160 80">/,'').replace(/<\/svg>$/,''),
 den_long:O.lantern().replace(/^<svg viewBox="0 0 320 60">/,'').replace(/<\/svg>$/,''),
 chu_lun:O.gnome().replace(/^<svg viewBox="0 0 60 90">/,'').replace(/<\/svg>$/,'')
};
const VB={xich_du:'0 0 110 160',ho_ca:'0 0 160 80',den_long:'0 0 320 60',chu_lun:'0 0 60 90'};
A.icon2=id=>IC[id]?`<svg viewBox="${VB[id]||'0 0 100 100'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${IC[id]}</svg>`:'';
// ---------- đồ trang trí theo bộ: tran (đèn trần), tuong (tranh tường), san (thảm), giay (giấy dán tường) ----------
const D={
 go_tran:`<path d="M50 0 v30" ${s(2)}/><path d="M24 60 q26 -46 52 0z" fill="#D9A15A" ${s(2.6)}/>${[34,44,56,66].map(x=>`<path d="M${x} ${42-(Math.abs(50-x)/3)} L${x-2} 60" stroke="#9A6A33" stroke-width="1.6"/>`).join('')}<ellipse cx="50" cy="64" rx="10" ry="5" fill="#FFF3C4"/>`,
 go_tuong:`<rect x="6" y="30" width="88" height="10" fill="#C98E5E" ${s(2.4)}/><rect x="6" y="62" width="88" height="10" fill="#C98E5E" ${s(2.4)}/><path d="M14 30 h12 l-2 -16 h-8z" fill="#D9825A" ${s(1.6)}/><path d="M20 14 q-8 -10 0 -14 q6 6 0 14z" fill="#7CC48A" ${s(1.2)}/><rect x="40" y="10" width="10" height="20" fill="#5BA7D9" ${s(1.4)}/><rect x="52" y="14" width="10" height="16" fill="#E8473C" ${s(1.4)}/><circle cx="78" cy="52" r="9" fill="#FFF9E8" ${s(1.6)}/><path d="M20 62 v-14 h20 v14" fill="#FFE9A8" ${s(1.6)}/>`,
 go_san:`<ellipse cx="50" cy="50" rx="48" ry="20" fill="#E3C58E" ${s(2.6)}/><ellipse cx="50" cy="50" rx="36" ry="14" fill="none" stroke="#B8935A" stroke-width="2"/><ellipse cx="50" cy="50" rx="22" ry="8" fill="none" stroke="#B8935A" stroke-width="2"/>`,
 keo_tran:`<path d="M50 0 v24" ${s(2)}/><circle cx="50" cy="44" r="22" fill="#FF9DC4" ${s(2.6)}/><path d="M50 22 a22 22 0 0 1 0 44 a12 12 0 0 1 0 -24 a6 6 0 0 0 0 -12" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="50" cy="70" rx="8" ry="4" fill="#FFF3C4"/>`,
 keo_tuong:`<rect x="10" y="6" width="80" height="70" fill="#FFF9E8" ${s(2.6)}/><path d="M28 62 h44 v-18 h-44z" fill="#FFB6CF" ${s(1.8)}/><path d="M32 44 v-12 h36 v12" fill="#FFF3DC" ${s(1.8)}/><path d="M50 32 v-8" ${s(1.6)}/><path d="M50 24 q-3 -6 0 -9 q3 3 0 9z" fill="#FFD23A"/><circle cx="40" cy="52" r="2.4" fill="#E8304F"/><circle cx="60" cy="52" r="2.4" fill="#5BA7D9"/>`,
 keo_san:`<ellipse cx="50" cy="50" rx="48" ry="20" fill="#E3A86A" ${s(2.6)}/><ellipse cx="50" cy="48" rx="40" ry="15" fill="#FF9DC4"/><ellipse cx="50" cy="48" rx="13" ry="5" fill="#F3ECDC" ${s(2)}/>${[[24,44,'#FFE14D'],[36,56,'#5BA7D9'],[66,40,'#fff'],[74,54,'#7CE36B'],[58,58,'#FFE14D']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="6" height="2.4" rx="1" fill="${c}" transform="rotate(${x*7} ${x} ${y})"/>`).join('')}`,
 vutru_tran:`<path d="M50 0 v22" ${s(2)}/><circle cx="50" cy="44" r="18" fill="#B57BFF" ${s(2.6)}/><ellipse cx="50" cy="46" rx="36" ry="9" fill="none" stroke="#FFD23A" stroke-width="4" transform="rotate(-14 50 46)"/><ellipse cx="50" cy="46" rx="36" ry="9" fill="none" ${s(1.4)} transform="rotate(-14 50 46)"/><circle cx="44" cy="38" r="4" fill="#D9C2FF"/>`,
 vutru_tuong:`<rect x="10" y="6" width="80" height="70" fill="#1F2A5C" ${s(2.6)}/>${A.dots(10,14,10,72,60,'#fff',1.2)}<circle cx="50" cy="40" r="16" fill="#FFFCF3" ${s(2)}/><circle cx="50" cy="40" r="10" fill="#BFE6FF" ${s(1.4)}/><path d="M42 26 l4 -8 4 8 M54 26 l4 -8 4 8" fill="#FFFCF3" ${s(1.4)}/><circle cx="46" cy="40" r="2" fill="${K}"/><circle cx="54" cy="40" r="2" fill="${K}"/>`,
 vutru_san:`<ellipse cx="50" cy="50" rx="48" ry="20" fill="#2B3570" ${s(2.6)}/>${A.dots(14,10,36,80,26,'#fff',1.3)}<path d="M20 52 q30 -14 60 0" stroke="#B57BFF" stroke-width="5" fill="none" opacity=".7"/>`,
 nhiet_tran:`<path d="M50 0 v18" ${s(2)}/><path d="M36 30 q14 -26 28 0" fill="#7CC48A" ${s(2)}/><ellipse cx="50" cy="50" rx="18" ry="22" fill="#FFD23A" ${s(2.6)}/><path d="M36 40 l28 20 M36 56 l28 -18" stroke="#E0A800" stroke-width="2"/>`,
 nhiet_tuong:`<path d="M50 80 v-30" ${s(2.4)}/><path d="M50 50 q-46 -10 -36 -40 q36 0 36 40z" fill="#4E9A5B" ${s(2.4)}/><path d="M50 50 q40 -6 34 -40 q-34 4 -34 40z" fill="#6FAE5F" ${s(2.4)}/><path d="M22 22 l12 10 M30 14 l8 14 M76 20 l-12 10" stroke="#F3ECDC" stroke-width="3"/>`,
 nhiet_san:`<path d="M4 50 a46 22 0 0 0 92 0z" fill="#7CC48A" ${s(2.6)}/><path d="M10 50 a40 17 0 0 0 80 0z" fill="#FF6B7A"/><path d="M4 50 H96" ${s(2.6)}/>${[30,44,58,70].map(x=>`<ellipse cx="${x}" cy="${56+(x%3)}" rx="2" ry="3" fill="${K}"/>`).join('')}`
};
const GIAY={go:['#E8D2B0','<path d="M0 0 v40 M10 0 v40" stroke="#C9AE88" stroke-width="2"/>',20],keo:['#FFE3EE','<path d="M0 0 h20 v40 h-20z" fill="#FFC7DC"/>',40],vutru:['#3B2F6B','<circle cx="10" cy="10" r="1.6" fill="#fff"/><path d="M30 28 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#FFE14D"/>',40],nhiet:['#E3F2D6','<path d="M8 36 q-6 -20 12 -30 q4 18 -12 30z" fill="#9BD08A"/>',40]};
A.deco=(id,o)=>{const [set,kind]=id.split('_');if(kind==='giay'){const g=GIAY[set];return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${g[0]}" ${s(2.4)}/><g transform="scale(1)">${[0,1,2].map(i=>`<g transform="translate(${i*g[2]} 0)">${g[1]}</g><g transform="translate(${i*g[2]} 50)">${g[1]}</g>`).join('')}</g></svg>`}
  return `<svg viewBox="${kind==='san'?'0 28 100 44':kind==='tran'?'0 0 100 80':'0 0 100 86'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${D[id]||''}</svg>`};
A.wallpaper=(set,uid)=>{const g=GIAY[set];if(!g)return null;const w=g[2]*2;return fy=>`<defs><pattern id="wp${uid}" width="${w}" height="40" patternUnits="userSpaceOnUse">${g[1]}<g transform="translate(${g[2]} 20)">${g[1]}</g></pattern></defs><rect width="360" height="${fy}" fill="${g[0]}"/><rect width="360" height="${fy}" fill="url(#wp${uid})" opacity=".8"/>`};
})(WArt);
// Đợt 3: spa mèo, chợ cá, công viên bướm, gác mái kho báu
(function(A){
const K='#2A2522',s=A.s,W=360,H=540,dots=A.dots;
const awn=(c1,c2)=>`<path d="M0 0 H${W} V40 H0Z" fill="${c1}"/>${[...Array(9)].map((_,i)=>`<path d="M${i*40} 40 q20 22 40 0" fill="${i%2?c1:c2}" ${s(1.8)}/>`).join('')}<path d="M0 40 H${W}" ${s(2.4)}/>`;
A.BG.spa=n=>A.wallFloor('#FFE8F1','#F3D9E4',{fp:A.tiles(0,400,W,140,30,'#E5BFD0'),fy:400})+awn('#FF8FC0','#FFE3EE')+
  `<circle cx="300" cy="120" r="34" fill="#FFF9E8" ${s(2.4)}/><path d="M282 112 q18 -20 36 0 q-18 30 -36 0z" fill="#FFB6CF" ${s(1.6)}/>${[[40,90],[80,130],[130,96]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="#fff" opacity=".7" ${s(1.4)}/><circle cx="${x-3}" cy="${y-3}" r="3" fill="#fff"/>`).join('')}`;
A.BG.cho=n=>{const sky=n===2?'#2B3570':n===1?'#FFC49A':'#BFE6FF';
  return `<rect width="${W}" height="${H}" fill="${sky}"/>${n===2?dots(14,0,0,W,120,'#fff',1.3):''}<path d="M0 120 H${W} V400 H0Z" fill="#E9DCC5"/>${A.tiles(0,120,W,280,40,'#D8C8AC')}
  ${awn('#3E8ED0','#DDF0FF').replace('M0 0 H360 V40 H0Z','M0 100 H360 V140 H0Z').replace(/M(\d+) 40 q20 22 40 0/g,(m,x)=>`M${x} 140 q20 22 40 0`).replace('M0 40 H360','M0 140 H360')}
  <path d="M0 400 H${W} V${H} H0Z" fill="#A9B4B8"/>${A.tiles(0,400,W,140,36,'#929EA3')}<path d="M0 400 H${W}" ${s(2.8)}/>
  <path d="M20 110 L20 60 H340 V110" fill="none" ${s(3)}/><rect x="110" y="40" width="140" height="38" rx="8" fill="#FFFCF3" ${s(2.6)}/><text x="180" y="66" text-anchor="middle" font-size="18" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Chợ Cá</text>`};
A.BG.park=n=>{const sky=n===2?'#2B3570':n===1?'#FFC49A':'#CDEBFF',g=n===2?'#5E8F57':'#9BD08A';
  return `<rect width="${W}" height="${H}" fill="${sky}"/>${n===2?dots(20,0,0,W,200,'#fff',1.3)+'<circle cx="290" cy="70" r="16" fill="#FFF3C4"/>':'<circle cx="60" cy="70" r="22" fill="#FFE14D" '+s(2)+'/>'}
  <path d="M0 230 Q120 190 240 220 T360 210 V${H} H0Z" fill="${g}"/><path d="M0 230 Q120 190 240 220 T360 210" fill="none" ${s(2.4)}/>
  ${[[30,190,46],[300,180,52],[200,170,36]].map(([x,y,r])=>`<rect x="${x-6}" y="${y}" width="12" height="60" fill="#8A5A3C" ${s(2)}/><circle cx="${x}" cy="${y-r*.4}" r="${r}" fill="#6FAE5F" ${s(2.4)}/><circle cx="${x-r*.4}" cy="${y-r*.6}" r="${r*.35}" fill="#8CC77A"/>`).join('')}
  ${dots(50,0,260,W,270,'#7CB86B',1.8)}${[[50,330,'#FF7AA8'],[90,360,'#FFE14D'],[300,300,'#fff'],[330,350,'#B57BFF'],[30,470,'#FFE14D'],[320,480,'#FF7AA8'],[180,500,'#fff']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}" ${s(1.2)}/><circle cx="${x}" cy="${y}" r="1.6" fill="#E0A800"/>`).join('')}
  <path d="M120 540 Q150 420 180 300 Q190 260 220 240" fill="none" stroke="#E3CBA8" stroke-width="30" stroke-linecap="round"/>`};
A.BG.gac=n=>`<rect width="${W}" height="${H}" fill="#C9A47A"/><path d="M0 0 L180 0 L0 220Z M360 0 L180 0 L360 220Z" fill="#8A5A3C" ${s(2.6)}/>${[40,80,120,160].map(x=>`<path d="M${x} 0 L0 ${x*1.22}" stroke="#6B4A2E" stroke-width="2"/><path d="M${W-x} 0 L${W} ${x*1.22}" stroke="#6B4A2E" stroke-width="2"/>`).join('')}
  <path d="M0 380 H${W} V${H} H0Z" fill="#B28A5E"/>${A.planks(380,'#9C7A55')}
  <circle cx="180" cy="120" r="44" fill="${n===2?'#26306B':n===1?'#FFB38A':'#BFE6FF'}" ${s(3)}/><path d="M136 120 H224 M180 76 V164" ${s(2.4)}/>${n===2?`<circle cx="196" cy="104" r="6" fill="#FFF3C4"/>`:''}
  <path d="M0 380 H${W}" ${s(2.8)}/><path d="M10 40 q20 30 0 60 M10 40 l30 10 M10 70 l26 -6" stroke="#fff" stroke-width="1.2" opacity=".7" fill="none"/><path d="M350 30 q-20 30 0 60 M350 30 l-30 10 M350 60 l-26 -6" stroke="#fff" stroke-width="1.2" opacity=".7" fill="none"/>`;
const O=A.O;
// mặt tiền phố 4
O.spaf=()=>`<svg viewBox="0 0 150 220"><rect x="6" y="44" width="138" height="172" fill="#FFE3EE" ${s(3)}/><path d="M0 44 H150 V70 H0Z" fill="#FF8FC0" ${s(2.8)}/><rect x="10" y="6" width="130" height="34" rx="6" fill="#FFFCF3" ${s(2.6)}/><text x="75" y="29" text-anchor="middle" font-size="16" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Spa Mèo</text>
  <rect x="16" y="86" width="60" height="60" rx="30" fill="#BFE6FF" ${s(2.4)}/><path d="M30 130 q16 -26 32 0" fill="#FFB6CF" ${s(1.6)}/><circle cx="38" cy="112" r="3" fill="${K}"/><circle cx="54" cy="112" r="3" fill="${K}"/><rect x="88" y="100" width="48" height="116" fill="#B57BFF" ${s(2.6)}/><circle cx="96" cy="160" r="4" fill="#FFD23A"/>${[20,60].map(x=>`<circle cx="${x}" cy="180" r="9" fill="#fff" opacity=".8" ${s(1.4)}/>`).join('')}</svg>`;
O.chof=()=>`<svg viewBox="0 0 170 210"><path d="M10 60 V206 M160 60 V206" ${s(4)}/><path d="M0 40 H170 L160 70 H10Z" fill="#3E8ED0" ${s(2.6)}/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${10+i*18.75} 70 q9 14 18.75 0" fill="${i%2?'#3E8ED0':'#DDF0FF'}" ${s(1.6)}/>`).join('')}<rect x="30" y="6" width="110" height="32" rx="6" fill="#FFFCF3" ${s(2.6)}/><text x="85" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Chợ Cá</text>
  <rect x="14" y="140" width="142" height="40" fill="#C98E5E" ${s(2.6)}/><path d="M14 140 q71 -22 142 0" fill="#BFE6FF" ${s(2)}/>${[[40,132,'#9FB8C8'],[80,128,'#FF9F6B'],[120,132,'#9FB8C8']].map(([x,y,c])=>`<path d="M${x-16} ${y} q16 -10 30 0 q-14 10 -30 0z M${x+14} ${y} l8 -6 v12z" fill="${c}" ${s(1.4)}/><circle cx="${x-8}" cy="${y-1}" r="1.6" fill="${K}"/>`).join('')}</svg>`;
O.parkgate=()=>`<svg viewBox="0 0 150 200"><path d="M14 200 V50 M136 200 V50" ${s(6)}/><path d="M14 50 Q75 0 136 50" fill="none" stroke="#4E9A5B" stroke-width="14"/><path d="M14 50 Q75 0 136 50" fill="none" ${s(2)}/>${[[30,36],[60,22],[90,22],[120,36]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" fill="${['#FF7AA8','#FFE14D','#fff','#B57BFF'][i]}" ${s(1.2)}/>`).join('')}<rect x="34" y="62" width="82" height="28" rx="6" fill="#FFFCF3" ${s(2.4)}/><text x="75" y="82" text-anchor="middle" font-size="13" font-weight="700" fill="${K}" font-family="Mali,sans-serif">Công viên</text>
  <path d="M30 130 q-14 -40 10 -60 q16 30 -10 60z M120 130 q14 -40 -10 -60 q-16 30 10 60z" fill="#6FAE5F" ${s(1.6)}/></svg>`;
// spa
O.dyechair=()=>`<svg viewBox="0 0 150 170"><path d="M30 150 h90 M75 150 v-30" ${s(4)}/><path d="M24 120 h102 q4 -40 -10 -50 h-82 q-14 10 -10 50z" fill="#FF8FC0" ${s(2.6)}/><path d="M34 70 q-6 -50 41 -54 q47 4 41 54" fill="#FFB6CF" ${s(2.6)}/><path d="M50 40 q25 -14 50 0" stroke="#fff" stroke-width="4" fill="none"/>
  ${[['#FFC2DE',18],['#BDF0DA',40],['#D8C2FF',62],['#FFF09A',84]].map(([c,x])=>`<rect x="${x+20}" y="132" width="16" height="14" rx="3" fill="${c}" ${s(1.4)}/>`).join('')}</svg>`;
O.nailbar=()=>`<svg viewBox="0 0 140 120"><rect x="8" y="54" width="124" height="16" rx="4" fill="#FFF9E8" ${s(2.6)}/><path d="M20 70 v46 M120 70 v46" ${s(3)}/>${[['#E8304F',30],['#3DF5B2',52],['#FFD23A',74],['#2A2522',96]].map(([c,x])=>`<rect x="${x}" y="30" width="14" height="24" rx="3" fill="${c}" ${s(1.4)}/><rect x="${x+3}" y="20" width="8" height="10" fill="#fff" ${s(1.2)}/>`).join('')}<ellipse cx="116" cy="46" rx="10" ry="6" fill="#FFB6CF" ${s(1.4)}/></svg>`;
O.massage=()=>`<svg viewBox="0 0 170 110"><path d="M10 60 h150 v20 h-150z" fill="#BFE6FF" ${s(2.6)}/><path d="M18 80 v26 M152 80 v26" ${s(3)}/><path d="M14 60 q0 -18 22 -18 h40 q10 0 10 18" fill="#fff" ${s(2.2)}/>${[[110,30],[130,20],[150,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff" opacity=".8" ${s(1.3)}/>`).join('')}<path d="M100 56 q10 -14 20 0 q10 -14 20 0" fill="none" stroke="#FF8FC0" stroke-width="3"/></svg>`;
// chợ cá
O.stall=(o)=>`<svg viewBox="0 0 110 80"><rect x="4" y="30" width="102" height="46" fill="#C98E5E" ${s(2.6)}/><path d="M4 30 q51 -16 102 0" fill="#DDF0FF" ${s(2)}/>${[22,40,58,76,94].map(x=>`<circle cx="${x}" cy="${24-(x%3)}" r="3" fill="#fff" opacity=".9"/>`).join('')}${o&&o.deal?`<path d="M70 2 l34 0 l-4 22 h-26z" fill="#FFE14D" ${s(1.6)}/><text x="86" y="17" text-anchor="middle" font-size="11" font-weight="800" fill="${K}" font-family="Mali,sans-serif">-50%</text>`:''}</svg>`;
O.fishing=(o)=>`<svg viewBox="0 0 130 140"><ellipse cx="65" cy="112" rx="58" ry="22" fill="#5BA7D9" ${s(2.8)}/><path d="M30 110 q10 -6 20 0 M80 116 q10 -6 20 0" stroke="#DFF3FF" stroke-width="2.4" fill="none"/><path d="M20 124 L100 10" ${s(3.4)}/><path d="M100 10 Q108 60 86 104" fill="none" stroke="${K}" stroke-width="1.2"/><circle cx="86" cy="104" r="5" fill="${o&&o.wait?'#B9B0A2':'#E8473C'}" ${s(1.4)}/><rect x="4" y="96" width="30" height="30" fill="#8FA7B3" ${s(2.2)}/><path d="M4 96 h30" ${s(3)}/></svg>`;
O.fishmonger=()=>`<svg viewBox="0 0 110 130"><ellipse cx="55" cy="44" rx="30" ry="30" fill="#F2C9A6" ${s(2.6)}/><path d="M22 40 q33 -40 66 0 q-33 -14 -66 0z" fill="#3E8ED0" ${s(2.4)}/><circle cx="44" cy="46" r="3" fill="${K}"/><circle cx="66" cy="46" r="3" fill="${K}"/><path d="M46 58 q9 8 18 0" fill="none" ${s(2)}/><path d="M18 130 q0 -50 37 -54 q37 4 37 54z" fill="#fff" ${s(2.6)}/><path d="M30 92 h50 v38 h-50z" fill="#9FD0F2" ${s(2)}/></svg>`;
// công viên
const BF=[['Bướm vàng','#FFD23A','#E0A800'],['Bướm hồng','#FF9DC4','#E8608E'],['Bướm trắng','#FFFFFF','#B9B0A2'],['Bướm xanh','#6CC4FF','#2F7FC0'],['Bướm cam','#FF9F4D','#C95A1E'],['Bướm tím','#C9A2FF','#7A4FC9'],['Bướm chấm bi','#FFF3C4','#2A2522'],['Bướm cầu vồng','#FF6B7A','#6CC4FF'],['Bướm vàng kim','#FFE680','#C9A000']];
A.BFLY=BF;
O.bfly=(o)=>{const b=BF[o.k||0],rb=o.k===7;return `<svg viewBox="0 0 60 50"><g class="bfw"><path d="M30 24 Q8 -2 4 16 Q2 30 30 26Z" fill="${rb?'url(#rb'+(o.id||'')+')':b[1]}" ${s(1.6)}/><path d="M30 26 Q10 34 14 46 Q24 48 30 28Z" fill="${b[1]}" ${s(1.4)}/></g><g class="bfw r"><path d="M30 24 Q52 -2 56 16 Q58 30 30 26Z" fill="${rb?'url(#rb'+(o.id||'')+')':b[1]}" ${s(1.6)}/><path d="M30 26 Q50 34 46 46 Q36 48 30 28Z" fill="${b[1]}" ${s(1.4)}/></g>
  ${rb?`<defs><linearGradient id="rb${o.id||''}"><stop offset="0" stop-color="#FF6B7A"/><stop offset=".33" stop-color="#FFE14D"/><stop offset=".66" stop-color="#7CE36B"/><stop offset="1" stop-color="#6CC4FF"/></linearGradient></defs>`:''}<circle cx="14" cy="14" r="3" fill="${b[2]}"/><circle cx="46" cy="14" r="3" fill="${b[2]}"/>${o.k===8?'<path d="M8 8 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1z" fill="#fff"/>':''}<path d="M30 14 v20" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/><path d="M30 14 q-4 -8 -8 -10 M30 14 q4 -8 8 -10" fill="none" ${s(1.2)}/></svg>`};
O.bench=()=>`<svg viewBox="0 0 160 100"><rect x="10" y="30" width="140" height="12" rx="3" fill="#C98E5E" ${s(2.4)}/><rect x="10" y="50" width="140" height="12" rx="3" fill="#C98E5E" ${s(2.4)}/><path d="M24 62 v34 M136 62 v34 M24 42 v8 M136 42 v8" ${s(4)}/><rect x="96" y="36" width="34" height="16" rx="2" fill="#FFF9E8" ${s(1.8)}/><path d="M113 36 v16" ${s(1.4)}/><path d="M100 42 q4 -3 8 0 M118 42 q4 -3 8 0" stroke="#FF9DC4" stroke-width="1.6" fill="none"/></svg>`;
O.fountain=()=>`<svg viewBox="0 0 150 130"><ellipse cx="75" cy="104" rx="70" ry="22" fill="#A8A08E" ${s(2.8)}/><ellipse cx="75" cy="100" rx="58" ry="15" fill="#5BA7D9"/><rect x="66" y="48" width="18" height="52" fill="#D9D2C6" ${s(2.2)}/><ellipse cx="75" cy="48" rx="30" ry="9" fill="#D9D2C6" ${s(2.4)}/><g class="fnt"><path d="M75 40 q-30 -36 -40 10 M75 40 q30 -36 40 10 M75 40 v-30" fill="none" stroke="#9FD0F2" stroke-width="4" stroke-linecap="round"/></g></svg>`;
O.leash=()=>`<svg viewBox="0 0 80 90"><path d="M16 20 q-12 30 10 50 q30 22 44 -6" fill="none" stroke="#E8473C" stroke-width="5" stroke-linecap="round"/><path d="M16 20 q-12 30 10 50 q30 22 44 -6" fill="none" ${s(1.2)}/><circle cx="16" cy="16" r="10" fill="none" stroke="#E8473C" stroke-width="6"/><circle cx="16" cy="16" r="10" fill="none" ${s(1.2)}/><circle cx="70" cy="62" r="6" fill="#FFD23A" ${s(1.6)}/></svg>`;
// gác mái
O.chest=(o)=>{const op=o&&o.open;return `<svg viewBox="0 0 130 110"><rect x="10" y="50" width="110" height="56" rx="4" fill="#A0642E" ${s(2.8)}/>${[30,64,98].map(x=>`<path d="M${x} 50 v56" stroke="#FFD23A" stroke-width="5"/><path d="M${x} 50 v56" ${s(1)}/>`).join('')}
  ${op?`<path d="M10 50 L18 6 H112 L120 50" fill="#7A4A1E" ${s(2.6)}/><path d="M20 48 q45 -30 90 0" fill="#FFE680" opacity=".9"/>${[[40,40],[64,30],[88,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#FFD23A" ${s(1.4)}/>`).join('')}`:`<path d="M10 50 q55 -40 110 0z" fill="#B97436" ${s(2.8)}/><path d="M30 50 q0 -24 0 -26 M98 50 v-26" stroke="#FFD23A" stroke-width="5"/>`}
  <rect x="56" y="${op?52:42}" width="18" height="22" rx="3" fill="#FFD23A" ${s(2)}/><circle cx="65" cy="${op?60:50}" r="3" fill="${K}"/></svg>`};
O.scope=()=>`<svg viewBox="0 0 110 160"><path d="M55 90 L25 156 M55 90 L85 156 M55 90 V156" ${s(3.4)}/><g transform="rotate(-30 55 80)"><rect x="20" y="66" width="80" height="26" rx="6" fill="#3E5BA9" ${s(2.6)}/><rect x="92" y="62" width="14" height="34" rx="4" fill="#FFD23A" ${s(2.2)}/><rect x="8" y="72" width="14" height="14" fill="#2A2522"/></g></svg>`;
O.boxes=()=>`<svg viewBox="0 0 150 120"><rect x="6" y="50" width="80" height="66" fill="#D9A15A" ${s(2.6)}/><path d="M6 50 l14 -14 h80 l-14 14" fill="#E8BE7A" ${s(2.2)}/><rect x="74" y="20" width="70" height="96" fill="#C98E5E" ${s(2.6)}/><path d="M86 40 h46 M86 52 h30" ${s(1.6)}/><rect x="20" y="70" width="40" height="18" fill="#FFF9E8" ${s(1.4)}/><text x="40" y="83" text-anchor="middle" font-size="10" font-weight="700" fill="${K}" font-family="Mali,sans-serif">ĐỒ CŨ</text><path d="M120 4 q10 10 0 20" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/></svg>`;
O.oldframe=()=>`<svg viewBox="0 0 90 100"><rect x="6" y="6" width="78" height="88" fill="#C9A000" ${s(2.6)}/><rect x="16" y="16" width="58" height="68" fill="#F3E2C4" ${s(1.8)}/><circle cx="45" cy="44" r="14" fill="#FBF7F0" ${s(1.6)}/><circle cx="51" cy="50" r="2" fill="${K}"/><path d="M28 84 q17 -26 34 0" fill="#FBF7F0" ${s(1.6)}/><path d="M33 34 l-3 -10 8 6 M57 34 l3 -10 -8 6" fill="#FBF7F0" ${s(1.4)}/></svg>`;
// biểu tượng món mới
const IC={
 ca_tuoi:`<path d="M14 52 q34 -30 66 0 q-32 30 -66 0z M78 52 l16 -14 v28z" fill="#9FB8C8" ${s(2.4)}/><circle cx="30" cy="48" r="4" fill="#fff" ${s(1.4)}/><circle cx="30" cy="48" r="1.6" fill="${K}"/><path d="M44 42 q6 10 0 20 M56 42 q6 10 0 20" stroke="#6E8A99" stroke-width="1.8" fill="none"/>`,
 tom:`<path d="M70 30 q-46 -10 -50 30 q4 30 34 26" fill="none" stroke="#FF8A5C" stroke-width="16" stroke-linecap="round"/><path d="M70 30 q-46 -10 -50 30 q4 30 34 26" fill="none" ${s(1.6)}/><path d="M54 86 l18 4 -8 -14z" fill="#FF8A5C" ${s(1.6)}/><path d="M70 30 l20 -12 M70 30 l22 -2" ${s(1.4)}/><circle cx="66" cy="28" r="2.4" fill="${K}"/>`,
 ca_hoi:`<path d="M10 40 h70 l10 30 h-70z" fill="#FF9F6B" ${s(2.4)}/>${[24,40,56,72].map(x=>`<path d="M${x} 42 q6 14 0 26" stroke="#fff" stroke-width="3" fill="none"/>`).join('')}<path d="M10 40 l10 30" ${s(2)}/>`,
 muc:`<path d="M30 20 q20 -14 40 0 v40 h-40z" fill="#F3D9B0" ${s(2.4)}/>${[34,42,50,58,66].map(x=>`<path d="M${x} 60 q-4 14 2 26" stroke="#E3B87A" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="42" cy="44" r="3" fill="${K}"/><circle cx="58" cy="44" r="3" fill="${K}"/>`,
 ung:`<path d="M30 20 h26 v46 h20 v20 h-46z" fill="#7A5638" ${s(2.4)}/><path d="M30 86 h46" ${s(3)}/>`
};
const prev=A.icon2;A.icon2=id=>IC[id]?`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${IC[id]}</svg>`:prev(id);
})(WArt);
