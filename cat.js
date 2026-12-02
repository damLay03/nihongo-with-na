/* ---------- Game nuôi mèo Mụt Ruồi (tab Mèo) ----------
   Dữ liệu trong S: cat (trạng thái mèo, gộp theo mod), cbuy (sổ mua), cwin (sổ thưởng: g:ngày = thưởng mục tiêu + vé thi, c:... = giải),
   cres (kết quả thi), cgift (quà anh tặng). Mọi sổ gộp hợp giữa các máy nên không mất sao. */
var CatGame=(function(){
'use strict';
const C=window.CatSim,N=()=>window.NWN,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hourOf=ts=>new Date(ts).getHours();
const S=()=>N().S,fmtN=n=>Math.round(n);
let timer=null,armed=null,armT=0;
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
function ageText(c){const d=Math.floor((Date.now()-c.born)/864e5);return d<1?'mới về nhà hôm nay':`về nhà được ${d} ngày`}
function intro(){const n=N();n.app.innerHTML=`<div class="stack catv"><div class="top"><div><h1>Mèo</h1><div class="muted" style="font-weight:800">Có con mèo đi lạc trước cửa nè</div></div></div>
  <div class="card stack"><div class="cscene live">${room(null,ensure())}<div class="cpet" style="pointer-events:none">${MR.svg({shape:'cao',mood:'buon',flies:5,id:'mri'})}</div></div>
   <h2>Mụt Ruồi</h2><p style="margin:0">Một con mèo trắng đen, răng hô, có mụt ruồi đen ở mép, ruồi bay quanh. Nó lườm em, nhưng có vẻ đói.</p>
   <ul class="cintro"><li>Học thẻ ra sao. Xong mục tiêu ngày thì được thưởng thêm sao và <b>1 vé thi</b>.</li><li>Lấy sao mua đồ ăn, cát, thuốc, đồ chơi cho nó. Nó đói, bẩn, buồn theo giờ thật, cả ban đêm.</li><li>Mua quần áo càng lòe loẹt càng xấu, mang đi <b>thi thời trang</b> kiếm thật nhiều sao.</li><li>Bỏ bê 2 ngày là nó bỏ nhà đi đó.</li></ul>
   <button class="btn wide" id="adopt">Nhận nuôi Mụt Ruồi</button><p class="muted" style="margin:0;font-size:.85rem;text-align:center">Tặng kèm 1 gói hạt và 1 túi cát</p></div></div>`;
  $('#adopt').onclick=()=>{snd('meo3');const s=ensure(),now=Date.now();s.cat=C.newCat(now);s.cbuy['start-hat']={it:'hat',n:1,p:0,at:now};s.cbuy['start-cat']={it:'cat',n:1,p:0,at:now};n.save();n.sync();cur={a:'house',i:1};view();setTimeout(()=>n.rain(20),200)}}
// ---------- thế giới: các phòng và khu, chạm đồ vật thay nút bấm ----------
const AREAS={house:{name:'Nhà Na',rooms:['ngu','khach','bep','tam']},pho:{name:'Con phố',rooms:['pho1','pho2']},shop:{name:'Tiệm thú cưng',rooms:['shopA','shopB','shopC']},hall:{name:'Nhà thi đấu',rooms:['hall']}};
const RNAME={ngu:'Phòng ngủ',khach:'Phòng khách',bep:'Bếp',tam:'Nhà tắm',pho1:'Trước nhà',pho2:'Cuối phố',shopA:'Kệ đồ ăn, vệ sinh',shopB:'Kệ đồ chơi, thiết bị',shopC:'Sạp quần áo',hall:'Sân khấu'};
const AREA_OF={};for(const [a,v] of Object.entries(AREAS))v.rooms.forEach(r=>AREA_OF[r]=a);
const BGOF={pho1:'pho',pho2:'pho',shopA:'shop',shopB:'shop',shopC:'shop'};
const LOCKS={ngu:{p:150,it:'r_ngu',d:'Phòng ngủ có tủ áo to, nệm êm, Mụt Ruồi ngủ ngon hơn'}};
let cur={a:'house',i:1},panelOpen=false,tipShown=false;
const roomNow=()=>AREAS[cur.a].rooms[cur.i];
const unlocked=r=>!LOCKS[r]||C.owns(ensure(),LOCKS[r].it);
const nightLv=()=>{const h=new Date().getHours();return h>=6&&h<17?0:h>=17&&h<19?1:2};
// mèo ở đâu: em vừa chăm ở phòng nào thì nó chạy tới đó 10 phút; còn lại đi theo nhu cầu
function catRoom(c){if(!c||c.away)return null;const now=Date.now();
  if(c.here&&now-c.here.t<10*60000&&AREA_OF[c.here.r]==='house')return c.here.r;
  const m=C.mood(c,new Date().getHours(),now);
  if(m==='ngu')return unlocked('ngu')&&C.owns(ensure(),'nem')?'ngu':'khach';
  if(c.st.f<30)return 'bep';if(c.st.c<25)return 'tam';
  const pool=['khach','khach','bep'].concat(unlocked('ngu')?['ngu']:[]);return pool[Math.floor(now/(25*60000))%pool.length]}
function callCat(r){const c=S().cat;if(!c||c.away)return false;const was=catRoom(c);c.here={r,t:Date.now()};return was!==r}
// vị trí theo hệ 360x540
const P=(x,y,w)=>({x,y,w});
const SPOT={khach:P(120,300,150),bep:P(200,296,130),tam:P(124,392,110),ngu:P(100,300,140)};
function shelfItems(ids,y,x0,gap,w){return ids.map((id,i)=>({id:'it:'+id,x:x0+i*gap,y,w,art:icon(id),lab:()=>{const x=C.BY[id],s=ensure(),own=(x.k==='choi'||x.k==='may'||x.k==='mac')&&C.owns(s,id);return own?'Có rồi':`${x.p}★`},tap:()=>itemPanel(id)}))}
function objs(r){const s=ensure(),c=s.cat,o=[],has=id=>C.owns(s,id),gift=Object.entries(s.cgift).find(([k,v])=>!v.seen);
  if(r==='khach'){o.push({id:'door',x:262,y:222,w:84,art:WArt.obj('door'),lab:()=>'Ra phố',tap:el=>travel('pho',0,el)});
    o.push({id:'mirror',x:96,y:236,w:44,art:WArt.obj('mirror'),lab:()=>'Gương',tap:()=>wardrobe()});
    o.push({id:'basket',x:16,y:402,w:96,art:WArt.obj('basket'),lab:()=>'Đồ chơi',tap:()=>toyPanel()});
    if(has('cay'))o.push({id:'post',x:150,y:226,w:44,art:WArt.obj('post'),tap:()=>{snd('cat');react('Cào cào cào','vui')}});
    if(has('nem')&&!unlocked('ngu'))o.push({id:'nem',x:200,y:452,w:150,art:WArt.obj('nem'),tap:()=>{callCat('khach');snd('purr');react('Nằm ườn','ngu')}});
    if(gift)o.push({id:'gift',x:24,y:318,w:62,art:WArt.obj('gift'),cls:'wbounce',lab:()=>'Quà của anh!',tap:el=>openGift(gift[0],el)});
    if(c&&c.away)o.push({id:'note',x:120,y:420,w:120,art:CatIcons.svg('toroi'),lab:()=>'Mụt Ruồi bỏ đi rồi',tap:()=>{say('Ra bảng tin cuối phố dán tờ rơi tìm nó nha');travel('pho',1)}})}
  if(r==='bep'){o.push({id:'fridge',x:12,y:180,w:100,art:WArt.obj('fridge'),lab:()=>'Tủ lạnh',tap:()=>stockPanel('Tủ lạnh',['pate','cakho','sua'],'bep')});
    o.push({id:'bag',x:150,y:402,w:62,art:WArt.obj('bag',{n:C.stock(s,'hat')}),lab:()=>'Hạt khô',drag:'bowl',tap:()=>feed('hat')});
    o.push({id:'bowl',x:232,y:470,w:104,art:WArt.obj('bowl',{full:c&&c.st.f>60}),lab:()=>'Bát ăn',tap:()=>feed('hat')});
    if(has('may_an'))o.push({id:'feeder',x:296,y:218,w:52,art:WArt.obj('feeder',{n:C.stock(s,'hat')}),lab:()=>'Máy cho ăn',tap:()=>say(`Máy tự đổ hạt khi nó đói, còn ${C.stock(s,'hat')} bữa`)})}
  if(r==='tam'){const robo=has('may_cat');o.push({id:'litter',x:8,y:robo?390:446,w:robo?100:108,art:WArt.obj('litter',{robo,dirt:c?(c.st.c<25?2:c.st.c<55?1:0):0}),lab:()=>'Khay cát',tap:()=>clean()});
    o.push({id:'tub',x:156,y:326,w:196,art:WArt.obj('tub'),lab:()=>'Bồn tắm',tap:el=>bath(el)});
    o.push({id:'cab',x:252,y:118,w:84,art:WArt.obj('cabinet'),lab:()=>'Tủ thuốc',tap:()=>stockPanel('Tủ thuốc',['vita','thuoc'],'tam')})}
  if(r==='ngu'){o.push({id:'wardrobe',x:222,y:146,w:124,art:WArt.obj('wardrobe'),lab:()=>'Tủ áo',tap:el=>{el.classList.add('open');snd('door');setTimeout(wardrobe,350)}});
    o.push({id:'nem',x:120,y:430,w:170,art:WArt.obj('nem',{none:!has('nem')}),lab:()=>has('nem')?'Nệm của Mụt Ruồi':'Chưa có nệm',tap:()=>{if(!has('nem'))return goShop('shopB','nem');callCat('ngu');snd('purr');react('Khò khò','ngu')}})}
  if(r==='pho1'){o.push({id:'house',x:8,y:196,w:150,art:WArt.obj('house'),lab:()=>'Về nhà',tap:el=>travel('house',1,el)});
    o.push({id:'petshop',x:176,y:178,w:176,art:WArt.obj('petshop'),lab:()=>'Tiệm thú cưng',tap:el=>{snd('bell');travel('shop',0,el)}})}
  if(r==='pho2'){o.push({id:'vet',x:14,y:208,w:132,art:WArt.obj('vet'),lab:()=>'Thú y',tap:()=>vetPanel()});
    o.push({id:'board',x:160,y:268,w:92,art:WArt.obj('board',{flyer:c&&c.away&&c.back}),lab:()=>'Bảng tin',tap:()=>boardPanel()});
    o.push({id:'sign',x:258,y:268,w:100,art:WArt.obj('sign'),lab:()=>'Đi nhà thi đấu',tap:el=>travel('hall',0,el)})}
  if(r==='shopA'){o.push(...shelfItems(['hat','pate','cakho','sua'],86,14,86,64),...shelfItems(['cat','tam','vita','thuoc'],226,14,86,64));
    o.push({id:'keeper',x:220,y:330,w:110,art:WArt.keeper(),deco:1,tap:()=>say('Gâu! Chạm món nào trên kệ để xem nha')});
    o.push({id:'exit',x:16,y:352,w:62,art:WArt.obj('exit'),lab:()=>'Ra phố',tap:el=>travel('pho',0,el)})}
  if(r==='shopB'){o.push(...shelfItems(['hop','len','chuot','long','laser'],86,10,68,58),...shelfItems(['cay','nem','may_an','may_cat'],250,14,86,70))}
  if(r==='shopC'){C.SLOTS.forEach(([k],row)=>{const ids=C.ITEMS.filter(x=>x.k==='mac'&&x.s===k).map(x=>x.id);o.push(...shelfItems(ids,74+row*112,8,49,46))})}
  if(r==='hall'){const wid=C.weekId(Date.now());o.push({id:'booth',x:16,y:248,w:120,art:WArt.obj('booth'),lab:()=>`Quầy vé · ${tickets().length} vé`,tap:()=>boothPanel()});
    o.push({id:'poster',x:226,y:112,w:104,art:WArt.obj('poster',{t:C.weekTheme(wid)[1]}),lab:()=>'Giải tuần',tap:()=>weekPanel()});
    o.push({id:'stage',x:70,y:404,w:220,art:'<svg viewBox="0 0 220 60"></svg>',lab:()=>'Kết quả thi',tap:()=>resultsPanel()});
    o.push({id:'exit',x:290,y:292,w:60,art:WArt.obj('exit',{t:'Ra phố'}),lab:()=>'Ra phố',tap:el=>travel('pho',1,el)})}
  return o}
// ---------- vẽ màn ----------
function stageSize(){const app=N().app,w0=Math.min(app.clientWidth||360,560),nav=document.querySelector('.nav'),nh=nav&&!nav.hidden?nav.offsetHeight:0,h0=innerHeight-nh-24-58;const w=Math.min(w0,h0*2/3);return [Math.round(w),Math.round(w*1.5)]}
function view(){const n=N();n.nav('cat');const s=ensure();onStudy();
  if(!s.cat)return intro();
  const c=adv();n.save();
  if(c.home){delete c.home;commit(false);cur={a:'house',i:1};setTimeout(()=>{snd('meo3');n.toast('08_an_mung','Có người thấy tờ rơi, mang Mụt Ruồi về rồi! Chăm nó kỹ nha em',3200)},400)}
  const [w,h]=stageSize();
  n.app.innerHTML=`<div class="wv" style="--sw:${w}px;--sh:${h}px"><div class="wstage" id="ws"><div class="wtrack" id="wt"></div>
   <div class="whud"><div class="wst" id="wst"></div><div class="wwal"><span>${CatIcons.svg('star')}<b id="cbal">${bal()}</b></span><span>${CatIcons.svg('ticket')}<b>${tickets().length}</b></span></div></div>
   <div class="wfoot"><button class="wmapb" id="wmapb" aria-label="Bản đồ">${MAPICON}</button><div class="wname" id="wname"></div><div class="wdots" id="wdots"></div></div>
   <button class="wedge l" id="wl" aria-label="Sang trái"></button><button class="wedge r" id="wr" aria-label="Sang phải"></button>
   <div class="wsay" id="wsay" hidden></div><div class="wlayer" id="wlayer"></div></div></div>`;
  n.app.querySelector('.wv').appendChild(n.app.querySelector('.wfoot'));
  draw();bindSwipe();
  $('#wmapb').onclick=()=>mapPanel();$('#wl').onclick=()=>move(-1);$('#wr').onclick=()=>move(1);
  clearInterval(timer);timer=setInterval(()=>{if(location.hash!=='#cat'){clearInterval(timer);return}if(!panelOpen)refresh()},30000);
  if(!tipShown&&!(N().S.cat.tip)){tipShown=true;setTimeout(()=>say('Chạm vào đồ vật để dùng. Vuốt ngang để qua phòng khác nha',4200),700)}}
const MAPICON='<svg viewBox="0 0 40 40"><path d="M5 9 L15 5 L25 9 L35 5 V31 L25 35 L15 31 L5 35Z" fill="#FFE9A8" stroke="#2A2522" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 5 V31 M25 9 V35" stroke="#2A2522" stroke-width="2"/><circle cx="20" cy="18" r="3.4" fill="#E8604C"/></svg>';
function roomHTML(r){const s=ensure(),c=s.cat,nl=nightLv(),here=catRoom(c)===r,sp=SPOT[r];
  const lock=!unlocked(r);
  const os=lock?[]:objs(r);
  return `<div class="wroom${lock?' locked':''}" data-r="${r}">${WArt.scene(BGOF[r]||r,nl)}${nl===2&&AREA_OF[r]==='house'?'<div class="wnight"></div>':''}
   ${os.map((o,i)=>`<button class="wo${o.deco?' deco':''}${o.cls?' '+o.cls:''}" data-oi="${i}" data-oid="${o.id}" style="left:${o.x/3.6}%;top:${o.y/5.4}%;width:${o.w/3.6}%;--hd:${(i*1.3)%5}s" aria-label="${esc(o.lab?o.lab():o.id)}">${o.art}${o.lab?`<span class="wlab">${esc(o.lab())}</span>`:''}</button>`).join('')}
   ${here&&sp&&!lock?`<button class="wcat live" id="wcat" style="left:${sp.x/3.6}%;top:${sp.y/5.4}%;width:${sp.w/3.6}%" aria-label="Vuốt ve Mụt Ruồi">${catSVG(c,{id:'mrw'+r})}</button>`:''}
   ${lock?`<button class="wlock" data-unlock="${r}">${CatIcons.svg('kham').replace('#FF3B4E','#FFD23A')}<b>${RNAME[r]} đang khóa</b><small>${esc(LOCKS[r].d)}</small><span class="wprice">Mở phòng · ${LOCKS[r].p}★</span></button>`:''}
   ${r==='shopA'||r==='shopB'?`<div class="wshelves ${r}"></div>`:''}${r==='shopC'?'<div class="wracks"></div>':''}</div>`}
function draw(){const rooms=AREAS[cur.a].rooms,t=$('#wt');if(!t)return;
  t.innerHTML=rooms.map(roomHTML).join('');t.style.transition='none';t.style.transform=`translateX(${-cur.i*100}%)`;
  rooms.forEach(r=>{const el=t.querySelector(`[data-r="${r}"]`),os=unlocked(r)?objs(r):[];el.querySelectorAll('.wo').forEach(b=>{const o=os[+b.dataset.oi];b.onclick=e=>{if(dragged)return;o.tap&&o.tap(b,e)};if(o.drag)makeDrag(b,o)})});
  const cat=$('#wcat');if(cat)cat.onclick=()=>{if(!dragged)pet()};
  t.querySelectorAll('[data-unlock]').forEach(b=>b.onclick=()=>unlockRoom(b.dataset.unlock,b));
  hud()}
function hud(){const c=S().cat,rooms=AREAS[cur.a].rooms,r=roomNow();
  const st=$('#wst');if(st)st.innerHTML=c.away?`<b class="wstn">Mụt Ruồi đi lạc</b>`:[['f','#F2A24F','hat'],['c','#5BA7D9','cat'],['j','#FF7AA8','len'],['h','#43B58A','thuoc']].map(([k,col,ic])=>{const v=Math.round(c.st[k]);return `<span class="wg${v<30?' low':''}" title="${{f:'No',c:'Sạch',j:'Vui',h:'Khỏe'}[k]} ${v}">${CatIcons.svg(ic)}<i><b style="height:${v}%;background:${col}"></b></i></span>`}).join('');
  const nm=$('#wname');if(nm)nm.innerHTML=`<b>${RNAME[r]}</b><small>${AREAS[cur.a].name}${catRoom(c)&&catRoom(c)!==r&&cur.a==='house'?` · Mụt Ruồi đang ở ${RNAME[catRoom(c)].toLowerCase()}`:''}</small>`;
  const d=$('#wdots');if(d){d.innerHTML=rooms.length>1?rooms.map((x,i)=>`<button aria-label="${RNAME[x]}" aria-current="${i===cur.i}" data-gi="${i}">${catRoom(c)===x?'🐾':''}</button>`).join(''):'';d.querySelectorAll('[data-gi]').forEach(b=>b.onclick=()=>go(+b.dataset.gi))}
  const L=$('#wl'),R=$('#wr');if(L)L.hidden=cur.i===0;if(R)R.hidden=cur.i===rooms.length-1;
  const e=$('#cbal');if(e)e.textContent=bal()}
function refresh(){const c=adv();if(!c)return;draw()}
// ---------- đi lại ----------
function go(i,silent){const rooms=AREAS[cur.a].rooms;i=Math.max(0,Math.min(rooms.length-1,i));if(i===cur.i&&!silent){slideTo();return}
  cur.i=i;if(!silent)snd('step');slideTo();hud()}
function slideTo(){const t=$('#wt');if(!t)return;t.style.transition='transform .5s cubic-bezier(.3,.8,.3,1)';t.style.transform=`translateX(${-cur.i*100}%)`}
function move(d){go(cur.i+d)}
function travel(a,i,el){const ws=$('#ws');if(!ws)return;snd('door');if(el)el.classList.add('open');
  const ir=document.createElement('div');ir.className='wiris';ws.appendChild(ir);
  setTimeout(()=>{cur={a,i:i||0};draw();snd('step');ir.classList.add('out');setTimeout(()=>ir.remove(),520)},520)}
function goShop(room,id){const rs=AREAS.shop.rooms;travel('shop',rs.indexOf(room));if(id)setTimeout(()=>itemPanel(id),1100)}
let dragged=false;
function bindSwipe(){const ws=$('#ws'),t=$('#wt');let x0=null,y0=0,dx=0,on=false,id=null;
  ws.addEventListener('pointerdown',e=>{if(panelOpen||e.target.closest('.wpanel,.wfoot,.whud'))return;x0=e.clientX;y0=e.clientY;dx=0;on=false;dragged=false;id=e.pointerId});
  ws.addEventListener('pointermove',e=>{if(x0==null||e.pointerId!==id||ws.classList.contains('dragging'))return;dx=e.clientX-x0;
    if(!on&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(e.clientY-y0)){on=true;dragged=true;t.style.transition='none'}
    if(on)t.style.transform=`translateX(calc(${-cur.i*100}% + ${dx}px))`});
  const end=()=>{if(x0==null)return;x0=null;if(on){const n=AREAS[cur.a].rooms.length;if(dx<-60&&cur.i<n-1)go(cur.i+1);else if(dx>60&&cur.i>0)go(cur.i-1);else slideTo()}setTimeout(()=>{dragged=false},30)};
  ws.addEventListener('pointerup',end);ws.addEventListener('pointercancel',end);
  addEventListener('resize',onResize)}
function onResize(){if(location.hash!=='#cat'){removeEventListener('resize',onResize);return}const v=document.querySelector('.wv');if(!v)return;const [w,h]=stageSize();v.style.setProperty('--sw',w+'px');v.style.setProperty('--sh',h+'px')}
// kéo bao hạt thả vào bát
function makeDrag(b,o){let sx,sy,on=false;b.style.touchAction='none';
  b.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;on=false;b.setPointerCapture(e.pointerId);e.stopPropagation()});
  b.addEventListener('pointermove',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!on&&Math.hypot(dx,dy)>8){on=true;dragged=true;b.classList.add('drag');$('#ws').classList.add('dragging')}if(on)b.style.transform=`translate(${dx}px,${dy}px) rotate(${Math.max(-40,Math.min(40,dx/3))}deg)`});
  b.addEventListener('pointerup',e=>{if(sx==null)return;sx=null;const ws=$('#ws');ws&&ws.classList.remove('dragging');
    if(on){const tg=b.parentNode.querySelector(`[data-oid="${o.drag}"]`),r=tg&&tg.getBoundingClientRect(),hit=r&&e.clientX>r.left-20&&e.clientX<r.right+20&&e.clientY>r.top-30&&e.clientY<r.bottom+20;
      b.classList.remove('drag');b.style.transform='';if(hit){b.classList.add('pour');setTimeout(()=>b.classList.remove('pour'),700);o.tap(b)}else snd('flip');setTimeout(()=>{dragged=false},50)}})}
// ---------- mèo phản ứng ----------
function say(t,ms){const el=$('#wsay');if(!el)return;el.textContent=t;el.hidden=false;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>{el.hidden=true},ms||2600)}
function react(txt,mood,walked){const c=S().cat;draw();const p=$('#wcat');if(!p)return;p.innerHTML=catSVG(c,{id:'mrr',mood:mood||'vui'});if(walked)p.classList.add('walkin');else{p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop')}
  N().floatText(p,txt);clearTimeout(react.t);react.t=setTimeout(()=>{const q=$('#wcat');if(q)q.innerHTML=catSVG(S().cat,{id:'mrw'})},2600)}
function pet(){const c=adv(),now=Date.now();if(!c||c.away)return;
  if(now-(c.pet||0)<20*60000){snd('hiss');say('Mụt Ruồi lườm em: vuốt hoài bực đó, lát nữa nha');react('😾','luom');return}
  c.st.j=Math.min(100,c.st.j+6);c.pet=now;commit(true);snd('purr');react('+6 vui ♥','vui')}
function apply(id){const s=ensure(),c=adv(),x=C.BY[id],now=Date.now(),st=c.st;
  if(x.f)st.f=Math.min(100,st.f+x.f);if(x.c)st.c=Math.min(100,st.c+x.c);if(x.j)st.j=Math.max(0,Math.min(100,st.j+x.j));if(x.h)st.h=Math.min(100,st.h+x.h);
  if(x.k==='an')c.lastFeed=now;c.used[id]=(c.used[id]||0)+1}
function need(id){const x=C.BY[id],perm=x.k==='choi'||x.k==='may';snd('no');
  panel(perm?'Chưa có':'Hết rồi',`<div class="wdet"><span class="sic big">${icon(id)}</span><p>${perm?`Nhà chưa có ${esc(x.name.toLowerCase())}.`:`Hết ${esc(x.name.toLowerCase())} rồi.`} Tiệm thú cưng ngoài phố có bán, ${x.p}★.</p><button class="wprice" id="wgo">Đi tiệm mua</button></div>`,'tag');
  $('#wgo').onclick=()=>{panelClose();goShop(['hop','len','chuot','long','laser','cay','nem','may_an','may_cat'].includes(id)?'shopB':'shopA',id)}}
function feed(id){const s=ensure(),c=adv();if(!c||c.away)return say('Mụt Ruồi đi lạc rồi, ăn ai đâu');
  if(C.stock(s,id)<=0)return need(id);if(c.st.f>=95)return say('Mụt Ruồi no căng rồi, không thèm ăn nữa');
  const came=callCat('bep');apply(id);commit(true);panelClose();snd('an');setTimeout(()=>snd('meo3'),900);react(`Măm măm +${C.BY[id].f}`,'vui',came)}
function clean(){const s=ensure(),c=adv();if(!c||c.away)return;if(c.st.c>=95)return say('Khay cát sạch bong rồi nè');if(C.stock(s,'cat')<=0)return need('cat');
  apply('cat');commit(true);snd('cat');const l=document.querySelector('[data-oid="litter"]');if(l){l.classList.add('scoop')}react('Sạch +60','binh')}
function bath(el){const s=ensure(),c=adv();if(!c||c.away)return;if(C.stock(s,'tam')<=0)return need('tam');if(c.st.c>=95)return say('Nó sạch rồi, tắm nữa nó cào em đó');
  const came=callCat('tam');apply('tam');commit(true);snd('nuoc');setTimeout(()=>snd('meo2'),700);draw();const t=document.querySelector('[data-oid="tub"]');if(t)t.innerHTML=WArt.obj('tub',{foam:1});react('Ướt nhẹp! Sạch bong','luom',came)}
function useStock(id,room){const s=ensure(),c=adv(),x=C.BY[id];if(!c||c.away)return;if(C.stock(s,id)<=0)return need(id);
  if(x.k==='an')return feed(id);
  if(id==='thuoc'&&c.st.h>=90){return say('Nó đâu có ốm, để dành thuốc nha')}
  const came=callCat(room);apply(id);commit(true);panelClose();snd('thuoc');setTimeout(()=>snd('meo'),700);react(`Khỏe +${x.h}`,'vui',came)}
function playToy(id){const s=ensure(),c=adv(),x=C.BY[id],now=Date.now();if(!c||c.away)return;
  if(!C.owns(s,id))return need(id);if(c.toy[id]&&now-c.toy[id]<x.cd*60000)return say(`Mụt Ruồi chán ${x.name.toLowerCase()} rồi, ${Math.ceil((c.toy[id]+x.cd*60000-now)/60000)} phút nữa chơi lại`);
  const came=callCat(roomNow()==='ngu'||roomNow()==='khach'?roomNow():'khach');c.st.j=Math.min(100,c.st.j+x.j);c.toy[id]=now;commit(true);panelClose();
  if(AREA_OF[roomNow()]!=='house'||!['khach','ngu'].includes(roomNow()))cur={a:'house',i:1};draw();
  snd(id==='laser'?'laser':'squeak');setTimeout(()=>snd('meo3'),500);
  const p=$('#wcat');if(p){const t=document.createElement('div');t.className='wtoy';t.innerHTML=icon(id);p.parentNode.appendChild(t);setTimeout(()=>t.remove(),1800)}
  react(`+${x.j} vui`,'vui',came)}
// ---------- bảng trong thế giới (thay sheet) ----------
function panel(title,html,cls){panelClose();const l=$('#wlayer');if(!l)return;panelOpen=true;
  l.innerHTML=`<div class="wpanel ${cls||''}" role="dialog" aria-label="${esc(title)}"><div class="wph"><b>${esc(title)}</b><button class="wx" id="wx" aria-label="Đóng">✕</button></div><div class="wpb">${html}</div></div>`;
  l.classList.add('on');$('#wx').onclick=panelClose;l.onclick=e=>{if(e.target===l)panelClose()};snd('flip')}
function panelClose(){const l=$('#wlayer');if(l){l.innerHTML='';l.classList.remove('on')}panelOpen=false}
function stockPanel(title,ids,room){const s=ensure();
  panel(title,`<div class="wgrid">${ids.map(id=>{const x=C.BY[id],n=C.stock(s,id);return `<button class="wit2${n?'':' empty'}" data-u="${id}"><span class="sic">${icon(id)}</span><b>${esc(x.name)}</b><small>${n?`còn ${n} · ${esc(x.d)}`:'hết rồi · chạm để đi mua'}</small></button>`}).join('')}</div>`,'fridge');
  document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const id=b.dataset.u;if(!C.stock(ensure(),id)){panelClose();return need(id)}useStock(id,room)})}
function toyPanel(){const s=ensure(),c=S().cat,now=Date.now(),toys=C.ITEMS.filter(x=>x.k==='choi');
  panel('Giỏ đồ chơi',`<div class="wgrid">${toys.map(x=>{const own=C.owns(s,x.id),cd=own&&c.toy[x.id]?Math.max(0,c.toy[x.id]+x.cd*60000-now):0;return `<button class="wit2${own?'':' empty'}" data-t="${x.id}"><span class="sic">${icon(x.id)}</span><b>${esc(x.name)}</b><small>${!own?`chưa có · ${x.p}★ ở tiệm`:cd?`nghỉ ${Math.ceil(cd/60000)} phút`:esc(x.d)}</small></button>`}).join('')}</div>`,'basket');
  document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const id=b.dataset.t;if(!C.owns(ensure(),id)){panelClose();return goShop('shopB',id)}playToy(id)})}
function itemPanel(id){const s=ensure(),x=C.BY[id],perm=x.k==='choi'||x.k==='may'||x.k==='mac',own=perm&&C.owns(s,id);
  panel(x.name,`<div class="wdet"><span class="sic big">${icon(id)}</span><p>${esc(x.k==='mac'?`${x.pt} điểm thời trang. Mặc vô càng lòe loẹt càng được điểm.`:x.d)}${x.pack?`<br><small>${esc(x.pack)}${x.n?` · nhà còn ${C.stock(s,id)}`:''}</small>`:''}</p>
   ${own?`<span class="wprice done">Nhà có rồi</span>`:`<button class="wprice" id="wbuy">Mua · ${x.p}★</button><small class="wbal">Em có ${bal()} sao</small>`}</div>`,'tag');
  const b=$('#wbuy');if(b)b.onclick=()=>{if(buy(id,b)){panelClose();draw();const it=document.querySelector(`[data-oid="it:${id}"]`);if(it){it.classList.add('bought');N().floatText(it,'Đã mua!')}}}}
function vetPanel(){const c=adv();if(!c)return;
  panel('Phòng khám thú y',`<div class="wdet"><span class="sic big">${CatIcons.svg('kham')}</span><p>Bác sĩ khám tổng quát, chích thuốc. Sức khỏe về 100, khỏi ốm liền.<br><small>Sức khỏe Mụt Ruồi bây giờ: ${Math.round(c.st.h)}/100</small></p><button class="wprice" id="wkham">Khám · 70★</button><small class="wbal">Em có ${bal()} sao</small></div>`,'tag');
  $('#wkham').onclick=()=>{const b=$('#wkham');if(c.away)return say('Mụt Ruồi đi lạc, đâu có ở đây mà khám');if(c.st.h>=95)return say('Mụt Ruồi khỏe re, khỏi khám nha');if(bal()<70){snd('no');return say(`Còn thiếu ${70-bal()} sao nữa`)}
    if(!confirmTap(b,'Chắc chưa? Chạm lần nữa'))return;const s=ensure();s.cbuy['kham-'+uid()]={it:'kham',n:1,p:70,at:Date.now()};c.st.h=100;commit(true);N().sync();panelClose();snd('buy');setTimeout(()=>snd('meo3'),600);say('Bác sĩ chích một mũi, Mụt Ruồi khỏe re rồi!',3000);hud()}}
function boardPanel(){const s=ensure(),c=adv(),now=Date.now();
  if(!c.away)return panel('Bảng tin khu phố',`<div class="wdet"><p>Bảng tin dán đủ thứ: tìm chó lạc, bán xe đạp, học thêm tiếng Nhật.<br><small>Nếu Mụt Ruồi bỏ nhà đi thì dán tờ rơi tìm nó ở đây.</small></p></div>`,'tag');
  if(c.back)return panel('Bảng tin khu phố',`<div class="wdet"><span class="sic big">${CatIcons.svg('toroi')}</span><p>Tờ rơi đã dán. Khoảng ${Math.max(1,Math.ceil((c.back-now)/60000))} phút nữa có người mang Mụt Ruồi về.</p></div>`,'tag');
  panel('Dán tờ rơi tìm mèo',`<div class="wdet"><span class="sic big">${CatIcons.svg('toroi')}</span><p>Em bỏ bê Mụt Ruồi 2 ngày nên nó giận bỏ đi lang thang. Dán tờ rơi khắp xóm, khoảng 2 giờ là có người mang về.</p><button class="wprice" id="wfly">Dán tờ rơi · ${C.FLYER}★</button><small class="wbal">Em có ${bal()} sao</small></div>`,'tag');
  $('#wfly').onclick=()=>{if(bal()<C.FLYER){snd('no');return say(`Còn thiếu ${C.FLYER-bal()} sao, học thêm vài thẻ nha em`)}
    s.cbuy['toroi-'+uid()]={it:'toroi',n:1,p:C.FLYER,at:Date.now()};c.back=Date.now()+C.BACK_AFTER;commit();N().sync();snd('paper');panelClose();draw();say('Dán xong rồi! Chờ người ta báo về nha',3000)}}
function unlockRoom(r,b){const L=LOCKS[r];if(bal()<L.p){snd('no');return say(`Mở ${RNAME[r].toLowerCase()} cần ${L.p} sao, em còn thiếu ${L.p-bal()}`,3000)}
  const pr=b.querySelector('.wprice');if(!confirmTap(pr,'Chạm lần nữa để mở'))return;
  const s=ensure();s.cbuy['room-'+r]={it:L.it,n:1,p:L.p,at:Date.now()};commit(false);N().sync();snd('fanfare');N().rain(24);draw();say(`Mở ${RNAME[r].toLowerCase()} rồi!`,3000)}
// ---------- tủ đồ ----------
function wardrobe(){const s=ensure(),c=adv(),wid=C.weekId(Date.now()),[th,thName]=C.weekTheme(wid),sc=C.outfitScore(c.wear,null),scT=C.outfitScore(c.wear,th);
  panel('Tủ áo của Mụt Ruồi',`<div class="wmir"><div class="wmirc live">${catSVG(c,{id:'mrm',mood:'binh',flies:1})}</div><div><b class="wpts">${sc.pt} điểm</b><small>${sc.sets.length?'Đủ bộ '+esc(sc.sets.join(', '))+'<br>':''}Giải tuần “${esc(thName)}”: ${scT.pt} điểm</small></div></div>
   ${C.SLOTS.map(([k,l])=>`<div class="wslot"><b>${l}</b><div class="wrow">${['',...C.ITEMS.filter(x=>x.k==='mac'&&x.s===k).map(x=>x.id)].map(id=>{const own=!id||C.owns(s,id),x=C.BY[id];return `<button class="wit${own?'':' lk'}" aria-pressed="${id?c.wear[k]===id:!c.wear[k]}" data-w="${k}:${id}">${id?MR.icon(id):'<span class="wnone">✕</span>'}<small>${!id?'bỏ':own?x.pt+' đ':x.p+'★'}</small></button>`}).join('')}</div></div>`).join('')}`,'wardrobe');
  document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.w.split(':');
    if(id&&!C.owns(ensure(),id)){panelClose();return goShop('shopC',id)}
    if(id)c.wear[k]=id;else delete c.wear[k];commit(false);snd(id?'wear':'flip');const sy=document.querySelector('.wpb').scrollTop;wardrobe();document.querySelector('.wpb').scrollTop=sy})}
// ---------- nhà thi đấu ----------
function boothPanel(){const s=ensure(),c=adv(),tk=tickets(),top=topTier(),G=N().dayGoal(),gd=s.cwin['g:'+dk(0)]!=null;
  const block=c.away?'Mụt Ruồi đang đi lạc, tìm nó về trước đã':c.st.h<40?'Mụt Ruồi đang ốm, cho uống thuốc rồi mới thi được':'';
  panel('Quầy bán vé',`<p class="wnote">Em có <b>${tk.length} vé</b>. ${gd?'Hôm nay em lấy vé rồi.':`Học xong mục tiêu hôm nay (còn ${G.left} thẻ) là được 1 vé.`} Vé giữ 3 ngày.</p>${block?`<p class="wwarn">${block}</p>`:''}
   ${C.TIERS.map((t,i)=>{const open=i<=top;return `<button class="wtier${open?'':' lk'}" data-run="${i}" ${open&&tk.length&&!block?'':'disabled'}><b>${t.name}</b><small>${open?`Nhất ${t.prize[0]}★ · nhì ${t.prize[1]}★ · ba ${t.prize[2]}★`:'Vào top 3 cấp dưới để mở'}</small><span>${open?'1 vé':'🔒'}</span></button>`}).join('')}`,'booth');
  document.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>{panelClose();run(b.dataset.run)})}
function weekPanel(){const s=ensure(),c=adv(),top=topTier(),wid=C.weekId(Date.now()),[th,thName]=C.weekTheme(wid),wk=s.cres['w:'+wid],daysLeft=7-((new Date().getDay()+6)%7);
  const block=c.away?'Mụt Ruồi đang đi lạc':c.st.h<40?'Mụt Ruồi đang ốm':'';
  panel('Giải lớn tuần này',`<div class="wdet"><span class="sic big">${WArt.obj('poster',{t:thName})}</span><p><b>${esc(thName)}</b> · cấp ${C.TIERS[top].name}<br>Đồ hợp chủ đề nhân 1,6 điểm. Nhất được ${Math.round(C.TIERS[top].prize[0]*2.5)}★. Không cần vé, mỗi tuần 1 lần, còn ${daysLeft} ngày.</p>
   ${wk?`<span class="wprice done">Đã thi: hạng ${wk.rank} · +${wk.prize}★</span>`:block?`<p class="wwarn">${block}</p>`:`<button class="wprice" id="wweek">Lên sàn diễn</button>`}</div>`,'tag');
  const b=$('#wweek');if(b)b.onclick=()=>{panelClose();run('w')}}
function resultsPanel(){const s=ensure(),recent=Object.values(s.cres).sort((a,b)=>b.at-a.at).slice(0,8);
  panel('Kết quả thi',recent.length?recent.map(r=>`<div class="wres"><span>${r.kind==='w'?'Giải tuần':C.TIERS[r.tier].name} · ${new Date(r.at).toLocaleDateString('vi-VN',{day:'numeric',month:'numeric'})}<small>${r.score} điểm</small></span><b>Hạng ${r.rank} · +${r.prize}★</b></div>`).join(''):'<p class="wnote">Mụt Ruồi chưa thi lần nào. Ra quầy vé mua vé nha.</p>','tag')}
// ---------- bản đồ ----------
function mapPanel(){const c=S().cat,cr=catRoom(c);
  const zones=[['house','Nhà Na',AREAS.house.rooms],['pho','Con phố',AREAS.pho.rooms],['shop','Tiệm thú cưng',AREAS.shop.rooms],['hall','Nhà thi đấu',AREAS.hall.rooms]];
  const soon=['Sân vườn','Tiệm nội thất','Tiệm cây giống','Spa mèo','Chợ cá','Công viên','Gác mái'];
  panel('Bản đồ',`<div class="wmap">${zones.map(([a,n,rs])=>`<div class="wmz"><b>${n}</b><div>${rs.map((r,i)=>`<button data-ma="${a}:${i}" aria-current="${cur.a===a&&cur.i===i}">${RNAME[r]}${cr===r?' 🐾':''}${unlocked(r)?'':' 🔒'}</button>`).join('')}</div></div>`).join('')}
   <div class="wmz soon"><b>Sắp mở</b><div>${soon.map(x=>`<span>${x}</span>`).join('')}</div></div></div>`,'map');
  document.querySelectorAll('[data-ma]').forEach(b=>b.onclick=()=>{const [a,i]=b.dataset.ma.split(':');panelClose();if(a===cur.a)go(+i);else travel(a,+i)})}
// ---------- quà anh tặng: hộp quà nằm ở phòng khách ----------
function openGift(k,el){const s=ensure(),v=s.cgift[k],x=C.BY[v.it],n=N();if(el)el.classList.add('open');snd('gift');
  setTimeout(()=>{panel('Quà của anh',`<div class="wdet">${x?`<span class="sic big">${icon(v.it)}</span><p><b>${esc(x.name)}${v.n>1?' × '+v.n:''}</b></p>`:''}${v.stars?`<p><b>+${v.stars}★</b></p>`:''}${v.msg?`<p class="wmsg">“${esc(v.msg)}”</p>`:''}<button class="wprice" id="gok">Nhận quà</button></div>`,'tag');
    $('#gok').onclick=()=>{v.seen=Date.now();n.save();n.sync();panelClose();n.rain(18);draw()}},450)}

// mua: chạm 2 lần cho chắc
function confirmTap(btn,txt){const now=Date.now();if(armed===btn&&now-armT<3500){armed=null;return true}if(armed&&armed!==btn&&armed._t)armed.textContent=armed._t;armed=btn;armT=now;btn._t=btn.textContent;btn.textContent=txt;setTimeout(()=>{if(armed===btn){btn.textContent=btn._t;armed=null}},3500);return false}
function buy(id,btn){const s=ensure(),x=C.BY[id],n=N();if(!x)return false;
  if(x.k==='choi'||x.k==='may'||x.k==='mac'){if(C.owns(s,id)){n.toast('n02_nghiem_tuc','Có rồi nè em',1600);return false}}
  if(bal()<x.p){snd('no');n.toast('n05_doi',`Còn thiếu ${x.p-bal()} sao nữa, học thêm hoặc đi thi nha em~`,2600);return false}
  if(btn&&!confirmTap(btn,`Mua ${x.p} sao?`)){snd('flip');return false}
  s.cbuy['b-'+uid()]={it:id,n:1,p:x.p,at:Date.now()};if(s.cat)s.cat.mod=Date.now();n.save();n.sync();snd('buy');
  n.toast('g1_cuoi_vui',x.k==='mac'?`Mua ${x.name} rồi! Vô Tủ đồ mặc cho Mụt Ruồi nha`:`Mua ${x.name} rồi!`,2000);return true}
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
