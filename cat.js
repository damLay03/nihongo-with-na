/* ---------- Game nuôi mèo Mụt Ruồi (tab Mèo) ----------
   Dữ liệu trong S: cat (trạng thái mèo, gộp theo mod), cbuy (sổ mua), cwin (sổ thưởng: g:ngày = thưởng mục tiêu + vé thi, c:... = giải),
   cres (kết quả thi), cgift (quà anh tặng). Mọi sổ gộp hợp giữa các máy nên không mất sao. */
var CatGame=(function(){
'use strict';
const C=window.CatSim,N=()=>window.NWN,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hourOf=ts=>new Date(ts).getHours();
const S=()=>N().S,fmtN=n=>Math.round(n);
let tab='nha',shopCat='an',timer=null,armed=null,armT=0;
const dk=(o)=>{const d=new Date();d.setDate(d.getDate()+(o||0));return N().dkey(d)};
function ensure(){const s=S();s.cbuy=s.cbuy||{};s.cwin=s.cwin||{};s.cres=s.cres||{};s.cgift=s.cgift||{};return s}
function adv(){const s=ensure();if(!s.cat)return null;C.advance(s,Date.now(),hourOf);return s.cat}
function commit(care){const c=S().cat,now=Date.now();c.mod=now;if(care)c.care=now;N().save()}
const bal=()=>N().starBal();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const snd=k=>{try{N().sfx(k)}catch(e){}};
const icon=id=>C.BY[id]&&C.BY[id].k==='mac'?MR.icon(id):CatIcons.svg(id);
// ---------- thưởng mục tiêu ngày + vé thi ----------
function onStudy(){const n=N();if(n.isT()||!n.code())return;const s=ensure(),d=dk(0);if(s.cwin['g:'+d]!=null)return;
  const G=n.dayGoal();if(!(G.total>0&&G.left===0))return;
  const bonus=C.GOAL_BONUS+2*Math.min(10,n.streakNow());s.cwin['g:'+d]=bonus;n.save();
  setTimeout(()=>n.toast('08_an_mung',`Xong mục tiêu hôm nay! Thưởng ${bonus} sao và 1 vé thi cho Mụt Ruồi nè~`,3200),3300)}
function tickets(){const s=ensure(),used=new Set(Object.values(s.cres).map(r=>r.tk).filter(Boolean)),out=[];
  for(let i=2;i>=0;i--){const d=dk(-i);if(s.cwin['g:'+d]!=null&&!used.has(d))out.push(d)}return out}
function topTier(){let t=0;for(const r of Object.values(ensure().cres))if(r.rank<=3&&r.tier>=t)t=Math.min(5,r.tier+1);return t}
const flies=c=>c.st.c<25?7:c.st.c<50?4:2;
// ---------- vẽ ----------
function catSVG(c,o){o=o||{};const now=Date.now();return MR.svg({shape:o.shape||C.shape(c),mood:o.mood||C.mood(c,new Date().getHours(),now),wear:o.wear||c.wear||{},flies:o.flies!=null?o.flies:flies(c),id:o.id||'mr'+Math.random().toString(36).slice(2,6)})}
function sky(h){if(h>=6&&h<17)return ['#BFE6FF','#E8F6FF',0];if(h>=17&&h<19)return ['#FFB38A','#FFD9A8',1];return ['#1F2A5C','#3B3F7A',2]}
function room(c,s){const h=new Date().getHours(),[a,b,n]=sky(h),K='#1E1B1C',st=w=>`stroke="${K}" stroke-width="${w||1.6}" stroke-linejoin="round" stroke-linecap="round"`,has=id=>C.owns(s,id);
  const dirty=c?c.st.c<50:false,very=c?c.st.c<25:false;
  return `<svg class="croom" viewBox="0 0 360 250" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="360" height="250" fill="#F6EEE3"/>${[...Array(28)].map((_,i)=>`<circle cx="${(i*53)%360}" cy="${12+(i*37)%140}" r="1.6" fill="#E6D5C2"/>`).join('')}
  <path d="M0 166 H360 V250 H0Z" fill="#E6D3BA"/><path d="M0 166 H360" ${st(1.8)}/>${[0,1,2,3].map(i=>`<path d="M0 ${186+i*18} H360" stroke="#CDB79A" stroke-width="1.2"/>`).join('')}${[40,130,220,310].map((x,i)=>`<path d="M${x+(i%2)*30} ${170+(i%2)*18} v18" stroke="#CDB79A" stroke-width="1.2"/>`).join('')}
  <rect x="22" y="22" width="92" height="76" rx="4" fill="url(#skyg)" ${st(2)}/>
  ${n===2?`<circle cx="88" cy="44" r="10" fill="#FFF3C4"/><circle cx="84" cy="41" r="9" fill="#2B3570"/>${[[36,36],[54,60],[70,30],[44,80],[100,74]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}`:n===1?`<circle cx="76" cy="78" r="14" fill="#FF7A3D" opacity=".85"/>`:`<path d="M40 54 q6 -12 18 -6 q8 -8 16 2 q10 0 8 10 H40Z" fill="#fff" opacity=".9"/><circle cx="96" cy="36" r="8" fill="#FFE14D"/>`}
  <path d="M68 22 V98 M22 60 H114" ${st(2)}/><path d="M16 98 H120" ${st(3)}/>
  <rect x="252" y="30" width="54" height="44" fill="#FFF9E8" ${st(1.6)}/><path d="M262 58 q10 -14 22 -2 q8 -10 14 4" fill="none" stroke="#57525A" stroke-width="2"/><circle cx="270" cy="46" r="3" fill="#57525A"/><circle cx="292" cy="44" r="3.4" fill="#57525A"/><path d="M279 26 l4 -8 l4 8" fill="none" ${st(1.2)}/>
  ${has('cay')?`<rect x="320" y="92" width="18" height="86" fill="#D8B27A" ${st()}/>${[0,1,2,3,4,5,6].map(i=>`<path d="M320 ${102+i*11} q9 4 18 0" stroke="#A07A44" stroke-width="1.4" fill="none"/>`).join('')}<rect x="306" y="84" width="46" height="10" rx="4" fill="#B57BFF" ${st()}/><rect x="306" y="176" width="46" height="8" rx="3" fill="#B57BFF" ${st()}/>`:''}
  ${has('may_an')?`<rect x="20" y="130" width="34" height="52" rx="6" fill="#E6ECF2" ${st()}/><rect x="26" y="138" width="22" height="11" rx="2" fill="#2B3440"/><circle cx="37" cy="143" r="2" fill="#7CE36B"/>`:''}
  <ellipse cx="62" cy="214" rx="26" ry="9" fill="#5BA7D9" ${st()}/><ellipse cx="62" cy="210" rx="20" ry="5" fill="#B9DDF5"/>${c&&c.st.f>40?`<g fill="#C9965A"><circle cx="56" cy="209" r="2.4"/><circle cx="62" cy="208" r="2.4"/><circle cx="68" cy="209" r="2.4"/></g>`:''}
  ${has('may_cat')?`<path d="M262 218 Q262 166 300 166 Q338 166 338 218Z" fill="#F2F2F4" ${st()}/><path d="M282 218 Q282 190 300 190 Q318 190 318 218Z" fill="#3A3540"/><rect x="256" y="216" width="88" height="10" rx="4" fill="#B9C2CC" ${st()}/>`:
   `<path d="M262 200 H338 L332 226 H268Z" fill="#7FB8E6" ${st()}/><path d="M266 202 Q300 194 334 202" fill="#EADBC2" ${st(1.2)}/>${dirty?`<g fill="#8A6A44"><ellipse cx="286" cy="200" rx="5" ry="3"/><ellipse cx="312" cy="199" rx="4" ry="2.6"/>${very?'<ellipse cx="298" cy="201" rx="5" ry="3"/>':''}</g>`:''}`}
  ${very?[0,1,2].map(i=>`<g class="rfly" style="--fd:${1.2+i*.4}s"><ellipse cx="${292+i*14}" cy="${184-i*6}" rx="2.4" ry="1.6" fill="${K}"/></g>`).join(''):''}
  ${has('nem')?`<ellipse cx="180" cy="222" rx="70" ry="16" fill="#FF9DC4" ${st()}/><ellipse cx="180" cy="217" rx="52" ry="9" fill="#FFD3E4"/>`:''}
  ${has('len')?`<circle cx="118" cy="226" r="9" fill="#FF7AA8" ${st(1.4)}/><path d="M110 222 q8 -6 16 2" stroke="#C83E72" stroke-width="1.4" fill="none"/>`:''}
  ${has('chuot')?`<path d="M232 232 q6 -12 18 -8 q8 2 8 8 Q244 236 232 232Z" fill="#B9B4BE" ${st(1.4)}/>`:''}
  ${has('hop')?`<path d="M206 178 L238 170 L246 176 L246 196 L214 204 L206 198Z" fill="#D8A86A" ${st(1.4)}/>`:''}
  </svg>`}
function bars(c){const R=[['f','No bụng','#F2A24F'],['c','Sạch sẽ','#5BA7D9'],['j','Vui vẻ','#FF7AA8'],['h','Sức khỏe','#43B58A']];
  return `<div class="cbars">${R.map(([k,l,col])=>{const v=fmtN(c.st[k]);return `<div class="cbar${v<30?' low':''}"><span>${l}</span><i><b style="width:${v}%;background:${col}"></b></i><em>${v}</em></div>`}).join('')}</div>`}
function bubbleText(c){const now=Date.now(),need=C.need(c),h=new Date().getHours();
  if(now-c.care>C.WARN_AFTER)return 'Em bỏ bê nó lâu quá, nó sắp bỏ nhà đi đó!';
  if(need.length)return need[0][1];if(h>=23||h<7)return 'Mụt Ruồi ngủ khò, ruồi vẫn bay vo ve';
  return ['Mụt Ruồi đang lườm em','Nó ngồi đó, răng hô, ngó em','Hôm nay Mụt Ruồi khá ổn','Mụt Ruồi chờ em đi thi đó'][Math.floor(now/600000)%4]}
// ---------- màn chính ----------
function view(){const n=N();n.nav('cat');const s=ensure();onStudy();
  if(!s.cat)return intro();
  const c=adv();n.save();
  const tk=tickets().length;
  const tabs=[['nha','Nhà'],['shop','Cửa hàng'],['tu','Tủ đồ'],['thi','Thi đấu']];
  n.app.innerHTML=`<div class="stack catv">
   <div class="top"><div><h1>${esc(c.name)}</h1><div class="muted" style="font-weight:800">Mèo của Na · ${ageText(c)}</div></div><div class="cwal"><span class="pill">${CatIcons.svg('star')}<b id="cbal">${bal()}</b></span><span class="pill">${CatIcons.svg('ticket')}<b>${tk}</b></span></div></div>
   <div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${tab===k}" data-ct="${k}">${l}</button>`).join('')}</div>
   <div id="cbody"></div></div>`;
  n.app.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{if(tab===b.dataset.ct)return;tab=b.dataset.ct;snd('flip');view()});
  ({nha:vNha,shop:vShop,tu:vTu,thi:vThi}[tab]||vNha)();
  gifts();clearInterval(timer);timer=setInterval(()=>{if(location.hash!=='#cat'){clearInterval(timer);return}if(tab==='nha'&&!$('#modalRoot').innerHTML)refresh()},30000)}
function ageText(c){const d=Math.floor((Date.now()-c.born)/864e5);return d<1?'mới về nhà hôm nay':`về nhà được ${d} ngày`}
function intro(){const n=N();n.app.innerHTML=`<div class="stack catv"><div class="top"><div><h1>Mèo</h1><div class="muted" style="font-weight:800">Có con mèo đi lạc trước cửa nè</div></div></div>
  <div class="card stack"><div class="cscene live">${room(null,ensure())}<div class="cpet" style="pointer-events:none">${MR.svg({shape:'cao',mood:'buon',flies:5,id:'mri'})}</div></div>
   <h2>Mụt Ruồi</h2><p style="margin:0">Một con mèo trắng đen, răng hô, có mụt ruồi đen ở mép, ruồi bay quanh. Nó lườm em, nhưng có vẻ đói.</p>
   <ul class="cintro"><li>Học thẻ ra sao. Xong mục tiêu ngày thì được thưởng thêm sao và <b>1 vé thi</b>.</li><li>Lấy sao mua đồ ăn, cát, thuốc, đồ chơi cho nó. Nó đói, bẩn, buồn theo giờ thật, cả ban đêm.</li><li>Mua quần áo càng lòe loẹt càng xấu, mang đi <b>thi thời trang</b> kiếm thật nhiều sao.</li><li>Bỏ bê 2 ngày là nó bỏ nhà đi đó.</li></ul>
   <button class="btn wide" id="adopt">Nhận nuôi Mụt Ruồi</button><p class="muted" style="margin:0;font-size:.85rem;text-align:center">Tặng kèm 1 gói hạt và 1 túi cát</p></div></div>`;
  $('#adopt').onclick=()=>{snd('meo3');const s=ensure(),now=Date.now();s.cat=C.newCat(now);s.cbuy['start-hat']={it:'hat',n:1,p:0,at:now};s.cbuy['start-cat']={it:'cat',n:1,p:0,at:now};n.save();n.sync();tab='nha';view();setTimeout(()=>n.rain(20),200)}}
function vNha(){const s=ensure(),c=s.cat,el=$('#cbody'),now=Date.now();
  if(c.away){const wait=c.back?Math.max(0,c.back-now):0;
    el.innerHTML=`<div class="card stack"><div class="cscene">${room(c,s)}<div class="cnote">${CatIcons.svg('toroi')}</div></div>
     <h2>Mụt Ruồi bỏ nhà đi rồi</h2><p style="margin:0">Em bỏ bê nó 2 ngày nên nó giận, bỏ đi lang thang. Dán tờ rơi khắp xóm để người ta thấy thì báo về nha.</p>
     ${c.back?`<p class="pill" style="align-self:flex-start">Đã dán tờ rơi · khoảng ${Math.ceil(wait/60000)} phút nữa có người mang nó về</p>`:`<button class="btn wide" id="flyer">Dán tờ rơi tìm mèo · ${C.FLYER} sao</button><p class="muted" style="margin:0;font-size:.85rem">Có ${bal()} sao. Dán xong khoảng 2 giờ là nó về.</p>`}</div>`;
    $('#flyer')&&($('#flyer').onclick=()=>{if(bal()<C.FLYER)return snd('no'),N().toast('n05_doi',`Còn thiếu ${C.FLYER-bal()} sao, học thêm vài thẻ nha em`,2600);
      s.cbuy['toroi-'+uid()]={it:'toroi',n:1,p:C.FLYER,at:now};c.back=now+C.BACK_AFTER;commit();N().sync();snd('paper');view()});return}
  const warn=now-c.care>C.WARN_AFTER;
  el.innerHTML=`<div class="card stack">
   ${warn?`<div class="cwarn">Mụt Ruồi giận vì em bỏ bê. Chăm nó ngay kẻo nó bỏ nhà đi!</div>`:''}
   <div class="cscene live" id="csc">${room(c,s)}<div class="cbub" id="cbub">${esc(bubbleText(c))}</div><button class="cpet" id="cpet" aria-label="Vuốt ve Mụt Ruồi">${catSVG(c,{id:'mrh'})}</button></div>
   <div id="cbars">${bars(c)}</div>
   <div class="cacts">${[['an','Cho ăn','hat'],['choi','Chơi','len'],['ve','Dọn dẹp','cat'],['thuoc','Thuốc','thuoc']].map(([k,l,ic])=>`<button class="cact" data-ca="${k}">${CatIcons.svg(ic)}<span>${l}</span></button>`).join('')}</div>
   <p class="muted" style="margin:0;font-size:.85rem">Chạm vào Mụt Ruồi để vuốt ve. ${C.owns(s,'may_an')?`Máy cho ăn tự đổ hạt khi nó đói (còn ${C.stock(s,'hat')} bữa).`:'Ban đêm nó vẫn đói, có máy cho ăn tự động thì đỡ lo.'}</p></div>`;
  if(c.home){delete c.home;commit(false);snd('meo3');N().toast('08_an_mung','Có người thấy tờ rơi, mang Mụt Ruồi về rồi! Chăm nó kỹ nha em',3200)}
  else if(!vNha.greeted){vNha.greeted=1;const m=C.mood(c,new Date().getHours(),now);setTimeout(()=>snd(m==='ngu'?'ngay':m==='doi'||m==='om'?'meo2':m==='luom'||m==='buon'?'meo':'meo3'),350);if(c.st.c<50)setTimeout(()=>snd('ruoi'),1400)}
  $('#cpet').onclick=pet;el.querySelectorAll('[data-ca]').forEach(b=>b.onclick=()=>actSheet(b.dataset.ca))}
function refresh(){const c=adv();if(!c)return;if(c.away)return view();const p=$('#cpet');if(p)p.innerHTML=catSVG(c,{id:'mrh'});const b=$('#cbars');if(b)b.innerHTML=bars(c);const u=$('#cbub');if(u)u.textContent=bubbleText(c)}
function react(txt,mood){const p=$('#cpet');if(!p)return;const c=S().cat;p.innerHTML=catSVG(c,{id:'mrh',mood:mood||'vui'});p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop');N().floatText(p,txt);
  const b=$('#cbars');if(b)b.innerHTML=bars(c);const u=$('#cbub');if(u)u.textContent=bubbleText(c);clearTimeout(react.t);react.t=setTimeout(refresh,2600)}
function pet(){const c=adv(),now=Date.now();if(c.away)return;
  if(now-(c.pet||0)<20*60000){snd('hiss');N().toast('na03_boi_roi','Mụt Ruồi lườm em: vuốt hoài bực đó, lát nữa nha',2200);react('😾','luom');return}
  c.st.j=Math.min(100,c.st.j+6);c.pet=now;commit(true);snd('purr');react('+6 vui','vui')}
// sheet chọn đồ để dùng
function actSheet(k){const s=ensure(),c=adv(),n=N();const ks=k==='thuoc'?['thuoc']:k==='ve'?['ve']:k==='an'?['an']:['choi'];
  const list=C.ITEMS.filter(x=>ks.includes(x.k));const now=Date.now();
  const row=x=>{const perm=x.k==='choi',have=perm?C.owns(s,x.id):C.stock(s,x.id)>0,cdLeft=perm&&c.toy[x.id]?Math.max(0,c.toy[x.id]+x.cd*60000-now):0;
    return `<div class="sitem row1"><span class="sic">${icon(x.id)}</span><span class="sinf"><b>${esc(x.name)}</b><small>${esc(x.d)}${perm?'':` · còn ${C.stock(s,x.id)}`}</small></span>
      ${have?`<button class="btn sm" data-use="${x.id}" ${cdLeft?'disabled':''}>${cdLeft?`Chờ ${Math.ceil(cdLeft/60000)} phút`:'Dùng'}</button>`:`<button class="btn ghost sm" data-buy="${x.id}">${x.p} sao</button>`}</div>`};
  const title={an:'Cho ăn',choi:'Chơi với Mụt Ruồi',ve:'Dọn dẹp',thuoc:'Thuốc men'}[k];
  n.openSheet(title,`<div class="row" style="justify-content:space-between"><h2>${title}</h2><button class="back" id="cls" aria-label="Đóng">✕</button></div>
   <p class="muted" style="margin:0;font-weight:700">Có ${bal()} sao · ${k==='an'?`No bụng ${fmtN(c.st.f)}`:k==='ve'?`Sạch sẽ ${fmtN(c.st.c)}`:k==='thuoc'?`Sức khỏe ${fmtN(c.st.h)}`:`Vui vẻ ${fmtN(c.st.j)}`}/100</p>
   ${list.map(row).join('')}
   ${k==='thuoc'?`<div class="sitem row1"><span class="sic">${CatIcons.svg('kham')}</span><span class="sinf"><b>Đi khám bác sĩ</b><small>Khỏe lại 100, khỏi ốm liền</small></span><button class="btn ghost sm" id="kham">70 sao</button></div>`:''}`);
  document.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>use(b.dataset.use,k));
  document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(buy(b.dataset.buy,b))actSheet(k)});
  $('#kham')&&($('#kham').onclick=()=>{if(c.st.h>=95)return n.toast('n02_nghiem_tuc','Mụt Ruồi khỏe re, khỏi đi khám nha',2000);if(!confirmTap($('#kham'),'Trả 70 sao?'))return;if(bal()<70)return snd('no'),n.toast('n05_doi','Chưa đủ sao rồi em',2000);
    s.cbuy['kham-'+uid()]={it:'kham',n:1,p:70,at:Date.now()};c.st.h=100;commit(true);n.closeModal();snd('buy');setTimeout(()=>snd('meo3'),600);react('Khỏe re!','vui');n.sync()})}
function use(id,k){const s=ensure(),c=adv(),x=C.BY[id],n=N(),now=Date.now(),st=c.st;
  if(x.k==='choi'){if(!C.owns(s,id))return;if(c.toy[id]&&now-c.toy[id]<x.cd*60000)return;st.j=Math.min(100,st.j+x.j);c.toy[id]=now;commit(true);n.closeModal();snd(id==='laser'?'laser':'squeak');setTimeout(()=>snd('meo3'),500);react(`+${x.j} vui`,'vui');return}
  if(C.stock(s,id)<=0)return;
  if(x.k==='an'&&st.f>=95)return n.toast('n02_nghiem_tuc','Mụt Ruồi no căng rồi, không thèm ăn nữa',2000);
  if(x.k==='ve'&&id==='cat'&&st.c>=95)return n.toast('n02_nghiem_tuc','Khay cát sạch bong rồi nè',2000);
  if(x.k==='thuoc'&&id==='thuoc'&&st.h>=90)return n.toast('n02_nghiem_tuc','Nó đâu có ốm, để dành thuốc nha',2000);
  if(x.f)st.f=Math.min(100,st.f+x.f);if(x.c)st.c=Math.min(100,st.c+x.c);if(x.j)st.j=Math.max(0,Math.min(100,st.j+x.j));if(x.h)st.h=Math.min(100,st.h+x.h);
  if(x.k==='an')c.lastFeed=now;c.used[id]=(c.used[id]||0)+1;commit(true);n.closeModal();
  if(x.k==='an'){snd('an');setTimeout(()=>snd('meo3'),900)}else if(id==='tam'){snd('nuoc');setTimeout(()=>snd('meo2'),700)}else if(id==='cat')snd('cat');else{snd('thuoc');setTimeout(()=>snd('meo'),700)}
  react(x.k==='an'?`Măm măm +${x.f}`:x.k==='ve'?(id==='tam'?'Ướt nhẹp! Sạch bong':'Sạch +60'):`Khỏe +${x.h}`,id==='tam'?'luom':'vui')}
// mua: chạm 2 lần cho chắc
function confirmTap(btn,txt){const now=Date.now();if(armed===btn&&now-armT<3500){armed=null;return true}if(armed&&armed!==btn&&armed._t)armed.textContent=armed._t;armed=btn;armT=now;btn._t=btn.textContent;btn.textContent=txt;setTimeout(()=>{if(armed===btn){btn.textContent=btn._t;armed=null}},3500);return false}
function buy(id,btn){const s=ensure(),x=C.BY[id],n=N();if(!x)return false;
  if(x.k==='choi'||x.k==='may'||x.k==='mac'){if(C.owns(s,id)){n.toast('n02_nghiem_tuc','Có rồi nè em',1600);return false}}
  if(bal()<x.p){snd('no');n.toast('n05_doi',`Còn thiếu ${x.p-bal()} sao nữa, học thêm hoặc đi thi nha em~`,2600);return false}
  if(btn&&!confirmTap(btn,`Mua ${x.p} sao?`)){snd('flip');return false}
  s.cbuy['b-'+uid()]={it:id,n:1,p:x.p,at:Date.now()};if(s.cat)s.cat.mod=Date.now();n.save();n.sync();snd('buy');
  n.toast('g1_cuoi_vui',x.k==='mac'?`Mua ${x.name} rồi! Vô Tủ đồ mặc cho Mụt Ruồi nha`:`Mua ${x.name} rồi!`,2000);return true}
// ---------- cửa hàng ----------
function vShop(){const s=ensure(),el=$('#cbody');const cats=[['an','Đồ ăn'],['ve','Vệ sinh'],['thuoc','Thuốc'],['choi','Đồ chơi'],['may','Thiết bị'],['mac','Quần áo']];
  const list=C.ITEMS.filter(x=>x.k===shopCat);
  el.innerHTML=`<div class="stack"><div class="chips">${cats.map(([k,l])=>`<button class="chip" aria-pressed="${shopCat===k}" data-sc="${k}">${l}</button>`).join('')}</div>
   ${shopCat==='mac'?`<p class="muted" style="margin:0;font-size:.88rem;font-weight:700">Đồ càng lòe loẹt càng xấu thì càng nhiều điểm thời trang. Mặc đủ bộ được nhân điểm.</p>`:''}
   <div class="shopg">${list.map(x=>{const own=(x.k==='choi'||x.k==='may'||x.k==='mac')&&C.owns(s,x.id);
     return `<div class="sitem"><span class="sic">${icon(x.id)}</span><b>${esc(x.name)}</b><small>${x.k==='mac'?`${x.pt} điểm thời trang`:esc(x.d)}${x.pack?' · '+esc(x.pack):''}${x.n?` · còn ${C.stock(s,x.id)}`:''}</small>
       ${own?`<span class="pill" style="align-self:center">Đã có</span>`:`<button class="btn sm${bal()<x.p?' ghost':''}" data-buy="${x.id}">${CatIcons.svg('star')} ${x.p}</button>`}</div>`}).join('')}</div></div>`;
  el.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{shopCat=b.dataset.sc;vShop()});
  el.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(buy(b.dataset.buy,b)){vShop();const e=$('#cbal');if(e)e.textContent=bal()}})}
// ---------- tủ đồ ----------
function vTu(){const s=ensure(),c=adv(),el=$('#cbody'),wid=C.weekId(Date.now()),[th,thName]=C.weekTheme(wid);
  const sc=C.outfitScore(c.wear,null),scT=C.outfitScore(c.wear,th);
  el.innerHTML=`<div class="card stack"><div class="cscene sm live">${room(c,s)}<div class="cpet" style="pointer-events:none">${catSVG(c,{id:'mrw',mood:'binh'})}</div></div>
   <div class="row" style="justify-content:space-between"><h3>Điểm thời trang</h3><span class="pill">${sc.pt} điểm${sc.sets.length?' · đủ bộ '+sc.sets.join(', '):''}</span></div>
   <p class="muted" style="margin:0;font-size:.85rem;font-weight:700">Chủ đề giải tuần này: <b>${esc(thName)}</b>. Đồ hợp chủ đề được nhân 1,6 (mặc bộ này thi giải tuần được ${scT.pt} điểm).</p></div>
   ${C.SLOTS.map(([k,l])=>{const items=C.ITEMS.filter(x=>x.k==='mac'&&x.s===k);return `<div class="card stack"><h3>${l}</h3><div class="wrow">
     <button class="wit" aria-pressed="${!c.wear[k]}" data-w="${k}:">Không mặc</button>
     ${items.map(x=>{const own=C.owns(s,x.id);return `<button class="wit${own?'':' lk'}" aria-pressed="${c.wear[k]===x.id}" data-w="${k}:${x.id}" ${own?'':`data-need="${x.id}"`}>${MR.icon(x.id)}<small>${own?x.pt+' điểm':x.p+' sao'}</small></button>`}).join('')}</div></div>`}).join('')}`;
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{if(b.dataset.need){shopCat='mac';tab='shop';N().toast('n02_nghiem_tuc','Món này chưa có, mua ở Cửa hàng nha',1800);return view()}
    const [k,id]=b.dataset.w.split(':');if(id)c.wear[k]=id;else delete c.wear[k];commit(false);snd(id?'wear':'flip');vTu()})}
// ---------- thi đấu ----------
function vThi(){const s=ensure(),c=adv(),el=$('#cbody'),tk=tickets(),top=topTier(),wid=C.weekId(Date.now()),[th,thName]=C.weekTheme(wid),wk=s.cres['w:'+wid];
  const block=c.away?'Mụt Ruồi đang đi lạc, tìm nó về trước đã':c.st.h<40?'Mụt Ruồi đang ốm, cho uống thuốc rồi mới thi được':'';
  const G=N().dayGoal(),gd=s.cwin['g:'+dk(0)]!=null;
  const daysLeft=7-((new Date().getDay()+6)%7);
  const recent=Object.entries(s.cres).sort((a,b)=>b[1].at-a[1].at).slice(0,6);
  el.innerHTML=`<div class="stack">
   <div class="card stack"><div class="row" style="justify-content:space-between"><h3>Vé thi</h3><span class="pill">${CatIcons.svg('ticket')} ${tk.length} vé</span></div>
    <p class="muted" style="margin:0;font-size:.88rem;font-weight:700">${gd?'Hôm nay em lấy vé rồi.':`Học xong mục tiêu hôm nay (còn ${G.left} thẻ) là được 1 vé.`} Vé giữ được 3 ngày.</p>${block?`<div class="cwarn">${block}</div>`:''}</div>
   <div class="card stack cweek"><div class="row" style="justify-content:space-between"><h3>Giải lớn tuần này</h3><span class="pill">còn ${daysLeft} ngày</span></div>
    <p style="margin:0"><b>${esc(thName)}</b> · cấp ${C.TIERS[top].name}. Đồ hợp chủ đề nhân 1,6 điểm. Thưởng hạng nhất ${Math.round(C.TIERS[top].prize[0]*2.5)} sao. Không cần vé, mỗi tuần thi 1 lần.</p>
    ${wk?`<p class="pill" style="align-self:flex-start">Đã thi: hạng ${wk.rank} · +${wk.prize} sao</p>`:`<button class="btn wide" data-run="w" ${block?'disabled':''}>Lên sàn diễn giải tuần</button>`}</div>
   <div class="card stack"><h3>Giải hằng ngày</h3>${C.TIERS.map((t,i)=>{const open=i<=top;const best=Math.min(...Object.values(s.cres).filter(r=>r.tier===i).map(r=>r.rank),99);
     return `<div class="tier${open?'':' lk'}"><span><b>${t.name}</b><small>${open?`Nhất ${t.prize[0]} · nhì ${t.prize[1]} · ba ${t.prize[2]} sao${best<99?` · tốt nhất hạng ${best}`:''}`:'Vào top 3 cấp dưới để mở'}</small></span>${open?`<button class="btn sm" data-run="${i}" ${tk.length&&!block?'':'disabled'}>Thi · 1 vé</button>`:'<span class="pill">Khóa</span>'}</div>`}).join('')}</div>
   ${recent.length?`<div class="card stack"><h3>Lần thi gần đây</h3>${recent.map(([k,r])=>`<div class="switch"><span>${r.kind==='w'?'Giải tuần':C.TIERS[r.tier].name} · ${new Date(r.at).toLocaleDateString('vi-VN',{day:'numeric',month:'numeric'})}<br><small class="muted">${r.score} điểm</small></span><span class="pill">Hạng ${r.rank} · +${r.prize}</span></div>`).join('')}</div>`:''}</div>`;
  el.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>run(b.dataset.run))}
function run(which){const s=ensure(),c=adv(),now=Date.now();if(c.away||c.st.h<40)return;
  const week=which==='w',wid=C.weekId(now),tier=week?topTier():+which;
  let tk=null;if(week){if(s.cres['w:'+wid])return}else{const t=tickets();if(!t.length)return;tk=t[0];if(tier>topTier())return}
  const theme=week?C.weekTheme(wid)[0]:null,o=C.outfitScore(c.wear,theme),f=C.condFactor(c),my=Math.max(1,Math.round(o.pt*f*(.88+Math.random()*.24)));
  const T=C.TIERS[tier],rv=Rivals.make(tier,week?wid:String(now),4).map(x=>Object.assign(x,{score:Math.round(T.base*(week?1.15:1)*(.72+Math.random()*.6))}));
  const rank=1+rv.filter(x=>x.score>my).length,prize=Math.round(T.prize[Math.min(rank-1,3)]*(week?2.5:1));
  const key=week?'w:'+wid:'d:'+now.toString(36);
  // chỉ giữ chi tiết đối thủ của 8 lần gần nhất cho nhẹ dữ liệu
  Object.entries(s.cres).sort((a,b)=>b[1].at-a[1].at).slice(7).forEach(([k,r])=>{delete r.rivals});
  s.cres[key]={kind:week?'w':'d',tier,tk,rank,score:my,pt:o.pt,sets:o.sets,theme,at:now,prize,wear:Object.assign({},c.wear),shape:C.shape(c),rivals:rv.map(x=>({name:x.name,kind:x.kind,opts:x.opts,score:x.score}))};
  s.cwin['c:'+key]=prize;c.st.j=Math.min(100,c.st.j+5);commit(true);N().sync();catwalk(s.cres[key])}
// ---------- sàn catwalk ----------
function catwalk(r){const n=N(),T=C.TIERS[r.tier],all=r.rivals.map((x,i)=>({name:x.name,score:x.score,svg:Rivals.draw(x,'cw'+i)}));
  const me={name:'Mụt Ruồi (nhà Na)',score:r.score,me:1,svg:MR.svg({shape:r.shape||'goc',mood:'luom',wear:r.wear,flies:3,id:'cwme'})};
  const seq=all.slice().concat([me]),rank=seq.slice().sort((a,b)=>b.score-a.score);
  const root=document.createElement('div');root.className='cw';root.id='cw';root.setAttribute('role','dialog');root.setAttribute('aria-label','Sàn diễn thời trang');
  root.innerHTML=`<div class="cw-sky"></div><div class="cw-run"></div><div class="cw-crowd">${[...Array(18)].map((_,i)=>`<i style="--d:${(i*.37)%2}s;left:${(i*5.7)%100}%"></i>`).join('')}</div>
   <div class="cw-top"><b>${r.kind==='w'?'Giải lớn tuần · '+esc((C.THEMES.find(t=>t[0]===r.theme)||['',''])[1]):'Giải '+esc(T.name)}</b><span id="cwi"></span></div>
   <div class="cw-cat" id="cwc"></div><div class="cw-name" id="cwn"></div>
   <div class="cw-j">${[0,1,2].map(i=>`<div class="jd"><i></i><b id="jd${i}">?</b></div>`).join('')}</div>
   <button class="cw-skip" id="cws">Bỏ qua</button>`;
  document.body.appendChild(root);snd('cw-on');
  let i=0,timers=[],done=false;const T_=(f,ms)=>timers.push(setTimeout(f,ms));
  const step=()=>{if(i>=seq.length)return results();const x=seq[i];$('#cwi').textContent=`Lượt ${i+1}/${seq.length}`;
    const cw=$('#cwc');cw.className='cw-cat';cw.innerHTML=x.svg;void cw.offsetWidth;cw.classList.add('walk');
    $('#cwn').textContent=x.name;$('#cwn').className='cw-name';[0,1,2].forEach(k=>{const e=$('#jd'+k);e.textContent='?';e.parentNode.classList.remove('up')});
    T_(()=>{$('#cwn').classList.add('on');flash();snd('flash')},900);T_(()=>{flash();snd('flash')},1500);
    const base=T.base*1.3;T_(()=>[0,1,2].forEach(k=>T_(()=>{const e=$('#jd'+k);if(!e)return;e.textContent=Math.max(1,Math.min(10,Math.round(x.score/base*10+(k-1)*(x.me?.6:.8))));e.parentNode.classList.add('up');snd('judge'+Math.min(3,Math.floor(+e.textContent/3.4)))},k*260)),2000);
    T_(()=>{$('#cwn').textContent=`${x.name} · ${x.score} điểm`},2900);
    T_(()=>{cw.classList.add('out')},3900);T_(()=>{i++;step()},4500)};
  const flash=()=>{root.querySelectorAll('.cw-crowd i').forEach(e=>{e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl')})};
  const results=()=>{if(done)return;done=true;timers.forEach(clearTimeout);const pod=rank.slice(0,3);snd('cw-off');snd('drum');setTimeout(()=>{snd(r.rank===1?'fanfare':r.rank<=3?'cheer':'sad');if(r.rank<=3)n.rain(r.rank===1?40:24)},1100);
    root.innerHTML=`<div class="cw-sky"></div><div class="cw-res"><h2>${r.rank===1?'Mụt Ruồi vô địch!':r.rank<=3?`Mụt Ruồi hạng ${r.rank}!`:`Mụt Ruồi hạng ${r.rank}`}</h2>
     <div class="pod">${[1,0,2].map(k=>pod[k]?`<div class="pd p${k+1}${pod[k].me?' me':''}"><div class="pc">${pod[k].svg.replace(/id="([^"]+)"/g,'id="$1p"').replace(/url\(#([^)]+)\)/g,'url(#$1p)')}</div><b>${k+1}</b><small>${esc(pod[k].name)}</small></div>`:'').join('')}</div>
     <div class="cw-list">${rank.map((x,k)=>`<div class="${x.me?'me':''}"><span>${k+1}. ${esc(x.name)}</span><b>${x.score}</b></div>`).join('')}</div>
     <p>Điểm đồ ${r.pt}${r.sets&&r.sets.length?' (đủ bộ '+esc(r.sets.join(', '))+')':''} × tâm trạng × may rủi = <b>${r.score}</b></p>
     <button class="btn wide" id="cwok">${CatIcons.svg('star')} Nhận ${r.prize} sao</button></div>`;
    $('#cwok').onclick=()=>{snd('coin');root.remove();view()}};
  $('#cws').onclick=results;step()}
// ---------- quà anh tặng ----------
function gifts(){const s=ensure();const g=Object.entries(s.cgift).filter(([k,v])=>!v.seen).sort((a,b)=>a[1].at-b[1].at)[0];if(!g||$('#modalRoot').innerHTML)return;
  const [k,v]=g,x=C.BY[v.it],n=N();
  n.openSheet('Quà của anh',`<div class="row" style="justify-content:space-between"><h2>Anh gửi quà cho Mụt Ruồi!</h2><button class="back" id="cls" aria-label="Đóng">✕</button></div>
   <div class="gfrow">${x?`<span class="sic">${icon(v.it)}</span><b>${esc(x.name)}${v.n>1?' × '+v.n:''}</b>`:''}${v.stars?`<span class="sic">${CatIcons.svg('star')}</span><b>${v.stars} sao</b>`:''}</div>
   ${v.msg?`<div class="bubble" style="margin:0">${esc(v.msg)}</div>`:''}<button class="btn wide" id="gok">Nhận quà</button>`);
  const ok=()=>{v.seen=Date.now();n.save();n.sync();n.closeModal();snd('gift');n.rain(18);setTimeout(()=>{view()},300)};$('#gok').onclick=ok;$('#cls').onclick=ok}
// ---------- thẻ ở trang Hôm nay ----------
function homeCard(){const s=ensure();if(!s.cat)return `<a class="card catcard" href="#cat"><span class="cmini">${MR.svg({shape:'cao',mood:'buon',flies:4,id:'mrhc'})}</span><span><b>Có con mèo đi lạc trước cửa</b><br><span class="muted" style="font-size:.85rem;font-weight:700">Vào nhận nuôi Mụt Ruồi nha</span></span><span class="chev" aria-hidden="true"></span></a>`;
  const c=adv(),tk=tickets().length,need=c.away?'Mụt Ruồi bỏ nhà đi rồi!':(C.need(c)[0]||[])[1]||bubbleText(c);
  return `<a class="card catcard${c.away||C.need(c).length?' warn':''}" href="#cat"><span class="cmini">${c.away?CatIcons.svg('toroi'):catSVG(c,{id:'mrhc'})}</span><span style="min-width:0"><b>${esc(need)}</b><br><span class="muted" style="font-size:.85rem;font-weight:700">${bal()} sao · ${tk} vé thi</span></span><span class="chev" aria-hidden="true"></span></a>`}
// ---------- trang giáo viên ----------
function teacher(){const n=N(),s=ensure();n.nav('t-home');
  const c0=s.cat?JSON.parse(JSON.stringify(s.cat)):null;let c=null;if(c0){const tmp=Object.assign({},s,{cat:c0});C.advance(tmp,Date.now(),hourOf);c=c0}
  const res=Object.values(s.cres).sort((a,b)=>b.at-a.at).slice(0,5),sent=Object.entries(s.cgift).sort((a,b)=>b[1].at-a[1].at).slice(0,10);
  n.app.innerHTML=`<div class="stack">${n.tTop('Mèo của Na','Xem Mụt Ruồi và gửi quà')}
   ${c?`<div class="card stack"><div class="cscene live">${room(c,s)}<div class="cbub">${esc(c.away?'Mụt Ruồi đang đi lạc':bubbleText(c))}</div><div class="cpet" style="pointer-events:none">${c.away?'':catSVG(c,{id:'mrt'})}</div></div>
     ${bars(c)}<p class="muted" style="margin:0;font-size:.85rem;font-weight:700">Na có ${bal()} sao · ${tickets().length} vé thi · Na chăm lần cuối ${new Date(c.care).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'numeric'})}</p></div>`
     :`<div class="card"><p style="margin:0">Na chưa nhận nuôi mèo. Mèo nằm ở tab Mèo của Na.</p></div>`}
   ${res.length?`<div class="card stack"><h3>Na thi gần đây</h3>${res.map(r=>`<div class="switch"><span>${r.kind==='w'?'Giải tuần':C.TIERS[r.tier].name} · ${r.score} điểm</span><span class="pill">Hạng ${r.rank}</span></div>`).join('')}</div>`:''}
   <div class="card stack"><h3>Gửi quà cho Mụt Ruồi</h3>
    <label class="field" for="gi">Món quà<select id="gi"><option value="">Không gửi đồ</option>${[['an','Đồ ăn'],['ve','Vệ sinh'],['thuoc','Thuốc'],['choi','Đồ chơi'],['may','Thiết bị'],['mac','Quần áo']].map(([k,l])=>`<optgroup label="${l}">${C.ITEMS.filter(x=>x.k===k).map(x=>`<option value="${x.id}">${esc(x.name)}${x.pack?' ('+esc(x.pack)+')':''}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <label class="field" for="gn">Số lượng<input id="gn" type="number" min="1" max="10" value="1"></label>
    <label class="field" for="gs">Tặng thêm sao<input id="gs" type="number" min="0" max="500" value="0"></label>
    <label class="field" for="gm">Lời nhắn<textarea id="gm" rows="2" maxlength="200" placeholder="Mua đồ ăn cho Mụt Ruồi nè em"></textarea></label>
    <button class="btn wide" id="gsend">Gửi quà</button></div>
   ${sent.length?`<div class="card stack"><h3>Quà đã gửi</h3>${sent.map(([k,g])=>`<div class="switch"><span>${g.it&&C.BY[g.it]?esc(C.BY[g.it].name)+(g.n>1?' × '+g.n:''):''}${g.it&&g.stars?' + ':''}${g.stars?g.stars+' sao':''}<br><small class="muted">${new Date(g.at).toLocaleDateString('vi-VN',{day:'numeric',month:'numeric'})}</small></span><span class="pill">${g.seen?'Na đã nhận':'Chưa mở'}</span></div>`).join('')}</div>`:''}</div>`;
  $('#gsend').onclick=async()=>{const it=$('#gi').value,nn=Math.max(1,Math.min(10,Math.round(+$('#gn').value)||1)),st=Math.max(0,Math.min(500,Math.round(+$('#gs').value)||0)),msg=$('#gm').value.trim();
    if(!it&&!st)return n.toast('n02_nghiem_tuc','Chọn món quà hoặc số sao đã nha',2000);
    s.cgift['g-'+uid()]={it:it||'',n:it?nn:0,stars:st,msg,at:Date.now(),seen:0};n.save();await n.sync();const pushed=n.syncOk()&&await n.ringNa();
    n.toast('02_ban_tay_tim',!n.syncOk()?'Đã lưu, có mạng là gửi nha.':pushed?'Gửi rồi! Khoảng 1 phút nữa máy Na báo.':'Gửi rồi! Na vào tab Mèo là thấy.',2600);teacher()}}
function teacherCard(){const s=ensure();if(!s.cat)return '';const c0=JSON.parse(JSON.stringify(s.cat));C.advance(Object.assign({},s,{cat:c0}),Date.now(),hourOf);
  return `<a class="card catcard" href="#t-cat"><span class="cmini">${c0.away?CatIcons.svg('toroi'):catSVG(c0,{id:'mrtc'})}</span><span><b>Mụt Ruồi của Na</b><br><span class="muted" style="font-size:.85rem;font-weight:700">${c0.away?'Đang đi lạc':`No ${fmtN(c0.st.f)} · sạch ${fmtN(c0.st.c)} · vui ${fmtN(c0.st.j)} · khỏe ${fmtN(c0.st.h)}`} · gửi quà</span></span><span class="chev" aria-hidden="true"></span></a>`}
return {view,onStudy,homeCard,teacher,teacherCard,tickets};
})();
