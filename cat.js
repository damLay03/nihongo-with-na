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
const icon=id=>{const x=C.BY[id];if(!x)return CatIcons.svg(id);if(x.k==='mac')return MR.icon(id);if(x.k==='deco')return WArt.deco(id);if(id==='o_dat')return WArt.obj('plot',{st:'lock'});if(x.k==='hg'||x.k==='vuon'||FISH.includes(id))return WArt.icon2(id);return CatIcons.svg(id)};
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
function catSVG(c,o){o=o||{};const now=Date.now();return MR.svg({shape:o.shape||C.shape(c),mood:o.mood||C.mood(c,new Date().getHours(),now),wear:o.wear||c.wear||{},fur:o.fur!==undefined?o.fur:spaCol(c.dye),nail:o.nail!==undefined?o.nail:spaCol(c.nail),flies:o.flies!=null?o.flies:flies(c),id:o.id||'mr'+Math.random().toString(36).slice(2,6)})}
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
const AREAS={house:{name:'Nhà Na',rooms:['ngu','khach','bep','tam','vuon','gac']},pho:{name:'Con phố',rooms:['pho1','pho2','pho3','pho4']},spa:{name:'Spa mèo',rooms:['spa']},cho:{name:'Chợ cá',rooms:['cho']},park:{name:'Công viên',rooms:['park']},shop:{name:'Tiệm thú cưng',rooms:['shopA','shopB','shopC']},furn:{name:'Tiệm nội thất',rooms:['furn']},seed:{name:'Tiệm cây giống',rooms:['seed']},hall:{name:'Nhà thi đấu',rooms:['hall']}};
const RNAME={ngu:'Phòng ngủ',khach:'Phòng khách',bep:'Bếp',tam:'Nhà tắm',pho1:'Trước nhà',pho2:'Giữa phố',pho3:'Cuối phố',pho4:'Góc phố mới',gac:'Gác mái',spa:'Spa Mèo',cho:'Chợ Cá',park:'Công viên bướm',vuon:'Sân vườn',furn:'Nội Thất Xinh',seed:'Cây Giống',shopA:'Kệ đồ ăn, vệ sinh',shopB:'Kệ đồ chơi, thiết bị',shopC:'Sạp quần áo',hall:'Sân khấu'};
const AREA_OF={};for(const [a,v] of Object.entries(AREAS))v.rooms.forEach(r=>AREA_OF[r]=a);
const BGOF={pho1:'pho',pho2:'pho',pho3:'pho',pho4:'pho',furn:'furn',seed:'seedshop',shopA:'shop',shopB:'shop',shopC:'shop'};
const LOCKS={ngu:{p:150,it:'r_ngu',d:'Phòng ngủ có tủ áo to, nệm êm, Mụt Ruồi ngủ ngon hơn'},vuon:{p:200,it:'r_vuon',d:'Trồng cỏ mèo, rau quả mang bán lấy sao, làm hồ cá với xích đu'},gac:{p:250,it:'r_gac',d:'Gác mái có rương kho báu. Ngày nào học xong mục tiêu là được mở 1 lần'}};
let cur={a:'house',i:1},panelOpen=false,tipShown=false;
const roomNow=()=>AREAS[cur.a].rooms[cur.i];
const unlocked=r=>!LOCKS[r]||C.owns(ensure(),LOCKS[r].it);
const nightLv=()=>{const h=new Date().getHours();return h>=6&&h<17?0:h>=17&&h<19?1:2};
// mèo ở đâu: em vừa chăm ở phòng nào thì nó chạy tới đó 10 phút; còn lại đi theo nhu cầu
function catRoom(c){if(!c||c.away)return null;const now=Date.now();
  if(c.here&&now-c.here.t<(c.here.carry?45:10)*60000&&(AREA_OF[c.here.r]==='house'||c.here.r==='park'||c.here.r==='spa'))return c.here.r;
  const m=C.mood(c,new Date().getHours(),now);
  if(m==='ngu')return unlocked('ngu')&&C.owns(ensure(),'nem')?'ngu':'khach';
  if(c.st.f<30)return 'bep';if(c.st.c<25)return 'tam';
  const pool=['khach','khach','bep'].concat(unlocked('ngu')?['ngu']:[],unlocked('vuon')?['vuon']:[],unlocked('gac')?['gac']:[]);return pool[Math.floor(now/(25*60000))%pool.length]}
function callCat(r){const c=S().cat;if(!c||c.away)return false;const was=catRoom(c);c.here={r,t:Date.now()};return was!==r}
// vị trí theo hệ 360x540
const P=(x,y,w)=>({x,y,w});
const SPOT={khach:P(120,300,150),bep:P(200,296,130),tam:P(124,392,110),ngu:P(100,300,140),vuon:P(160,226,96),gac:P(30,400,110),park:P(170,300,100),spa:P(40,420,96)};
function shelfItems(ids,y,x0,gap,w){return ids.map((id,i)=>({id:'it:'+id,x:x0+i*gap,y,w,art:icon(id),lab:()=>{const x=C.BY[id],s=ensure(),own=permOf(id)&&C.owns(s,id),nb=x.k==='deco'?C.bought(s,id):0,pr=priceOf(id);return own?'Có rồi':nb?`có ${nb} · ${pr}★`:id==='o_dat'&&nPlots()>=6?'Đủ 6 ô':pr<x.p?`${pr}★ giảm nửa`:`${pr}★`},tap:()=>itemPanel(id)}))}
function objs(r){const s=ensure(),c=s.cat,o=[],has=id=>C.owns(s,id),gift=Object.entries(s.cgift).find(([k,v])=>!v.seen);
  if(DPOS.san[r]){const d=(c&&c.deco&&c.deco[r])||{};['san','tran','tuong'].forEach(k=>{if(d[k]&&C.BY[d[k]]){const q=DPOS[k][r];o.push({id:'dc-'+k,x:q.x,y:q.y,w:q.w,art:WArt.deco(d[k]),deco:1,tap:()=>decoPanel(r)})}})}
  if(r==='khach'){o.push({id:'door',x:262,y:222,w:84,art:WArt.obj('door'),lab:()=>'Ra phố',tap:el=>travel('pho',0,el)});
    o.push({id:'mirror',x:96,y:236,w:44,art:WArt.obj('mirror'),lab:()=>'Gương',tap:()=>wardrobe()});
    o.push({id:'basket',x:16,y:402,w:96,art:WArt.obj('basket'),lab:()=>'Đồ chơi',tap:()=>toyPanel()});
    if(has('cay'))o.push({id:'post',x:150,y:226,w:44,art:WArt.obj('post'),tap:()=>{snd('cat');react('Cào cào cào','vui')}});
    if(has('nem')&&!unlocked('ngu'))o.push({id:'nem',x:200,y:452,w:150,art:WArt.obj('nem'),tap:()=>{callCat('khach');snd('purr');react('Nằm ườn','ngu')}});
    if(gift)o.push({id:'gift',x:24,y:318,w:62,art:WArt.obj('gift'),cls:'wbounce',lab:()=>'Quà của anh!',tap:el=>openGift(gift[0],el)});
    if(c&&c.away)o.push({id:'note',x:120,y:420,w:120,art:CatIcons.svg('toroi'),lab:()=>'Mụt Ruồi bỏ đi rồi',tap:()=>{say('Ra bảng tin cuối phố dán tờ rơi tìm nó nha');travel('pho',2)}})}
  if(r==='bep'){o.push({id:'fridge',x:12,y:180,w:100,art:WArt.obj('fridge'),lab:()=>'Tủ lạnh',tap:()=>stockPanel('Tủ lạnh',['pate','cakho','sua',...FISH.filter(id=>C.stock(ensure(),id)>0)],'bep')});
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
  if(r==='vuon'){const now=Date.now(),ps=plots(),np=nPlots();
    if(has('den_long'))o.push({id:'lantern',x:20,y:64,w:320,art:WArt.obj('lantern'),deco:1,tap:()=>say('Đèn lồng đung đưa, đẹp ghê')});
    o.push(has('ho_ca')?{id:'pond',x:8,y:250,w:146,art:WArt.obj('pond'),lab:()=>'Hồ cá koi',tap:()=>gardenToy('ho_ca')}:ghost('pond','ho_ca',8,250,146));
    o.push(has('xich_du')?{id:'swing',x:266,y:222,w:84,art:WArt.obj('swing'),lab:()=>'Xích đu',tap:()=>gardenToy('xich_du')}:ghost('swing','xich_du',266,222,84));
    if(has('chu_lun'))o.push({id:'gnome',x:236,y:250,w:32,art:WArt.obj('gnome'),deco:1,tap:()=>{snd('squeak');say('Chú lùn canh vườn, không cho chuột vào')}});
    o.push({id:'can',x:112,y:302,w:56,art:WArt.obj('can',{gold:has('binh_vang')}),lab:()=>'Bình tưới',tap:el=>water([0,1,2,3,4,5].slice(0,nPlots()),el)});
    PL.forEach(([x,y],i)=>{if(i>=np){o.push({id:'plot'+i,x,y,w:100,art:WArt.obj('plot',{st:'lock'}),cls:'ghost',lab:()=>`Ô mới · ${C.BY.o_dat.p}★`,tap:el=>buyPlot(el)});return}
      const p=ps[i],q=pState(p,now);o.push({id:'plot'+i,x,y,w:100,art:WArt.obj('plot',{st:q.st,c:p&&p.c,dry:q.dry}),cls:q.st==='ripe'?'wbounce':'',lab:p?()=>q.st==='ripe'?'Thu hoạch!':q.dry?'Khô, tưới đi':`${PNAME[p.c]} ${Math.round(q.r*100)}%`:null,tap:el=>plotTap(i,el)})})}
  if(r==='pho2'){o.push({id:'furnshop',x:10,y:184,w:160,art:WArt.obj('furnshop'),lab:()=>'Tiệm nội thất',tap:el=>{snd('bell');travel('furn',0,el)}});
    o.push({id:'seedshop',x:192,y:196,w:156,art:WArt.obj('seedshopf'),lab:()=>'Tiệm cây giống',tap:el=>{snd('bell');travel('seed',0,el)}})}
  if(r==='pho4'){o.push({id:'spaf',x:4,y:228,w:116,art:WArt.obj('spaf'),lab:()=>'Spa mèo',tap:el=>{snd('bell');travel('spa',0,el)}});
    o.push({id:'chof',x:122,y:246,w:124,art:WArt.obj('chof'),lab:()=>'Chợ cá',tap:el=>travel('cho',0,el)});
    o.push({id:'parkgate',x:250,y:258,w:106,art:WArt.obj('parkgate'),lab:()=>'Công viên',tap:el=>travel('park',0,el)})}
  if(r==='spa'){o.push({id:'dye',x:16,y:226,w:150,art:WArt.obj('dyechair'),lab:()=>'Nhuộm lông',tap:()=>spaPanel('dye')});
    o.push({id:'nails',x:200,y:290,w:140,art:WArt.obj('nailbar'),lab:()=>'Sơn móng',tap:()=>spaPanel('nail')});
    o.push({id:'massage',x:176,y:430,w:170,art:WArt.obj('massage'),lab:()=>'Tỉa lông, mát xa',tap:()=>groom()});
    o.push({id:'exit',x:10,y:404,w:50,art:WArt.obj('exit'),lab:()=>'Ra phố',tap:el=>travel('pho',3,el)})}
  if(r==='cho'){const dl=dealId();o.push({id:'st1',x:14,y:236,w:160,art:WArt.obj('stall',{deal:FISH.indexOf(dl)<2}),deco:1},{id:'st2',x:186,y:236,w:160,art:WArt.obj('stall',{deal:FISH.indexOf(dl)>=2}),deco:1});
    o.push(...shelfItems(FISH,222,26,86,56));
    o.push({id:'monger',x:250,y:350,w:96,art:WArt.obj('fishmonger'),deco:1,tap:()=>say(`Cá tươi rói nè! Hôm nay ${C.BY[dl].name.toLowerCase()} giảm nửa giá`,2800)});
    o.push({id:'fishing',x:20,y:380,w:130,art:WArt.obj('fishing'),lab:()=>{const w=fishWait();return w?`Câu lại sau ${fmtH(w)}`:'Câu cá miễn phí'},tap:el=>fishTap(el)});
    o.push({id:'exit',x:170,y:420,w:50,art:WArt.obj('exit'),lab:()=>'Ra phố',tap:el=>travel('pho',3,el)})}
  if(r==='park'){o.push({id:'fountain',x:100,y:228,w:150,art:WArt.obj('fountain'),deco:1,tap:()=>{snd('nuoc');say('Nước mát rượi. Bướm hay bay quanh đài phun nước lắm')}});
    o.push({id:'bench',x:8,y:404,w:150,art:WArt.obj('bench'),lab:()=>'Sổ bướm',tap:()=>albumPanel()});
    o.push({id:'leash',x:262,y:420,w:64,art:WArt.obj('leash'),lab:()=>'Dắt đi dạo',tap:()=>walk()});
    o.push({id:'exit',x:300,y:286,w:50,art:WArt.obj('exit'),lab:()=>'Ra phố',tap:el=>travel('pho',3,el)});
    flies3().forEach(b=>o.push({id:'bf'+b.i,x:b.x,y:b.y,w:b.k>=7?54:46,art:WArt.obj('bfly',{k:b.k,id:b.i}),cls:'wbf',tap:el=>catchBf(b,el)}))}
  if(r==='gac'){const op=s.cwin['ruong:'+dk(0)]!=null;
    o.push({id:'frame',x:40,y:170,w:66,art:WArt.obj('oldframe'),deco:1,tap:()=>say(`Ảnh Mụt Ruồi ngày mới về nhà, ${new Date(c.born).toLocaleDateString('vi-VN')}. Hồi đó nó lườm em y chang bây giờ`,3400)});
    o.push({id:'scope',x:256,y:196,w:90,art:WArt.obj('scope'),lab:()=>'Kính viễn vọng',tap:()=>say(nightLv()===2?'Thấy chòm sao hình con cá khô. Mụt Ruồi nhìn mà chảy nước miếng':'Ban ngày chỉ thấy mây. Tối quay lại ngắm sao nha',3000)});
    o.push({id:'boxes',x:8,y:300,w:130,art:WArt.obj('boxes'),lab:()=>'Hộp kỷ niệm',tap:()=>resultsPanel()});
    o.push({id:'chest',x:150,y:372,w:150,art:WArt.obj('chest',{open:op}),cls:op?'':'wbounce',lab:()=>op?'Mai mở tiếp':'Rương kho báu',tap:el=>chestTap(el)})}
  if(r==='pho3'){o.push({id:'vet',x:14,y:208,w:132,art:WArt.obj('vet'),lab:()=>'Thú y',tap:()=>vetPanel()});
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
    o.push({id:'exit',x:290,y:292,w:60,art:WArt.obj('exit',{t:'Ra phố'}),lab:()=>'Ra phố',tap:el=>travel('pho',2,el)})}
  if(r==='furn'){C.DSLOTS.forEach(([k],row)=>o.push(...shelfItems(C.DSETS.map(([st])=>st+'_'+k),[60,150,250,310][row],14,86,64)));
    o.push({id:'keeper',x:236,y:408,w:96,art:WArt.keeper(),deco:1,tap:()=>say('Gâu! Mua đồ rồi về nhà bấm cây cọ để trang trí nha')});
    o.push({id:'exit',x:10,y:404,w:50,art:WArt.obj('exit'),lab:()=>'Ra phố',tap:el=>travel('pho',1,el)})}
  if(r==='seed'){o.push(...shelfItems(['h_comeo','h_cachua','h_dau','h_hoa'],62,14,86,64),...shelfItems(['phan','binh_vang','o_dat'],188,40,100,64),...shelfItems(['chu_lun','den_long','xich_du','ho_ca'],290,14,86,64));
    o.push({id:'sell',x:236,y:414,w:96,art:WArt.obj('hbasket',{n:bagCount()}),lab:()=>bagCount()?`Bán ${bagCount()} món`:'Quầy thu mua',tap:()=>sellPanel()});
    o.push({id:'exit',x:10,y:404,w:50,art:WArt.obj('exit'),lab:()=>'Ra phố',tap:el=>travel('pho',1,el)})}
  return o}
// ---------- vẽ màn ----------
function stageSize(){const app=N().app,w0=Math.min(app.clientWidth||360,560),nav=document.querySelector('.nav'),nh=nav&&!nav.hidden?nav.offsetHeight:0,h0=innerHeight-nh-24-58;const w=Math.min(w0,h0*2/3);return [Math.round(w),Math.round(w*1.5)]}
function view(){const n=N();n.nav('cat');const s=ensure();onStudy();
  if(!s.cat)return intro();
  const c=adv();n.save();
  if(c.home){delete c.home;commit(false);cur={a:'house',i:1};setTimeout(()=>{snd('meo3');n.toast('08_an_mung','Có người thấy tờ rơi, mang Mụt Ruồi về rồi! Chăm nó kỹ nha em',3200)},400)}
  c.beauty=beauty();
  const [w,h]=stageSize();
  n.app.innerHTML=`<div class="wv" style="--sw:${w}px;--sh:${h}px"><div class="wstage" id="ws"><div class="wtrack" id="wt"></div>
   <div class="whud"><div class="wst" id="wst"></div><div class="wwal"><span>${CatIcons.svg('star')}<b id="cbal">${bal()}</b></span><span>${CatIcons.svg('ticket')}<b>${tickets().length}</b></span></div></div>
   <div class="wfoot"><button class="wmapb" id="wmapb" aria-label="Bản đồ">${MAPICON}</button><button class="wmapb" id="wdeco" aria-label="Trang trí phòng">${BRUSH}</button><div class="wname" id="wname"></div><div class="wdots" id="wdots"></div></div>
   <button class="wedge l" id="wl" aria-label="Sang trái"></button><button class="wedge r" id="wr" aria-label="Sang phải"></button>
   <div class="wsay" id="wsay" hidden></div><div class="wlayer" id="wlayer"></div></div></div>`;
  n.app.querySelector('.wv').appendChild(n.app.querySelector('.wfoot'));
  draw();bindSwipe();
  $('#wmapb').onclick=()=>mapPanel();$('#wdeco').onclick=()=>decoPanel();$('#wl').onclick=()=>move(-1);$('#wr').onclick=()=>move(1);
  clearInterval(timer);timer=setInterval(()=>{if(location.hash!=='#cat'){clearInterval(timer);return}if(!panelOpen)refresh()},30000);
  if(!tipShown&&!(N().S.cat.tip)){tipShown=true;setTimeout(()=>say('Chạm vào đồ vật để dùng. Vuốt ngang để qua phòng khác nha',4200),700)}}
const BRUSH='<svg viewBox="0 0 40 40"><path d="M24 6 L34 16 L20 30 L10 20Z" fill="#FF9DC4" stroke="#2A2522" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 20 L20 30 Q14 36 6 34 Q4 26 10 20Z" fill="#FFD23A" stroke="#2A2522" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 6 l4 -2 8 8 -2 4" fill="#8A5A3C" stroke="#2A2522" stroke-width="2"/></svg>';
const MAPICON='<svg viewBox="0 0 40 40"><path d="M5 9 L15 5 L25 9 L35 5 V31 L25 35 L15 31 L5 35Z" fill="#FFE9A8" stroke="#2A2522" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 5 V31 M25 9 V35" stroke="#2A2522" stroke-width="2"/><circle cx="20" cy="18" r="3.4" fill="#E8604C"/></svg>';
function roomHTML(r){const s=ensure(),c=s.cat,nl=nightLv(),here=catRoom(c)===r,sp=SPOT[r];
  const lock=!unlocked(r);
  const os=lock?[]:objs(r);
  const gy=!lock&&c&&c.deco&&c.deco[r]&&c.deco[r].giay;WArt.WP.v=gy?WArt.wallpaper(gy.split('_')[0],r):null;const bg=WArt.scene(BGOF[r]||r,nl);WArt.WP.v=null;
  return `<div class="wroom${lock?' locked':''}" data-r="${r}">${bg}${nl===2&&AREA_OF[r]==='house'?'<div class="wnight"></div>':''}
   ${os.map((o,i)=>`<button class="wo${o.deco?' deco':''}${o.cls?' '+o.cls:''}" data-oi="${i}" data-oid="${o.id}" style="left:${o.x/3.6}%;top:${o.y/5.4}%;width:${o.w/3.6}%;--hd:${(i*1.3)%5}s" aria-label="${esc(o.lab?o.lab():o.id)}">${o.art}${o.lab?`<span class="wlab">${esc(o.lab())}</span>`:''}</button>`).join('')}
   ${here&&sp&&!lock?(q=>`<button class="wcat live" id="wcat" style="left:${q.x/3.6}%;top:${q.y/5.4}%;width:${sp.w/3.6}%" aria-label="Vuốt ve Mụt Ruồi, giữ rồi kéo để bế qua phòng khác">${wrapCat(c,catSVG(c,{id:'mrw'+r}))}</button>`)(c.here&&c.here.r===r&&c.here.x!=null&&Date.now()-c.here.t<(c.here.carry?45:10)*60000?{x:c.here.x,y:c.here.y}:sp):''}
   ${lock?`<button class="wlock" data-unlock="${r}">${CatIcons.svg('kham').replace('#FF3B4E','#FFD23A')}<b>${RNAME[r]} đang khóa</b><small>${esc(LOCKS[r].d)}</small><span class="wprice">Mở phòng · ${LOCKS[r].p}★</span></button>`:''}
   ${r==='shopA'||r==='shopB'?`<div class="wshelves ${r}"></div>`:''}${r==='shopC'?'<div class="wracks"></div>':''}</div>`}
function draw(){const rooms=AREAS[cur.a].rooms,t=$('#wt');if(!t)return;
  t.innerHTML=rooms.map(roomHTML).join('');t.style.transition='none';t.style.transform=`translateX(${-cur.i*100}%)`;
  rooms.forEach(r=>{const el=t.querySelector(`[data-r="${r}"]`),os=unlocked(r)?objs(r):[];el.querySelectorAll('.wo').forEach(b=>{const o=os[+b.dataset.oi];b.onclick=e=>{if(dragged)return;o.tap&&o.tap(b,e)};if(o.drag)makeDrag(b,o)})});
  const cat=$('#wcat');if(cat){cat.onclick=()=>{if(!dragged)pet()};carry(cat)}
  t.querySelectorAll('[data-unlock]').forEach(b=>b.onclick=()=>unlockRoom(b.dataset.unlock,b));
  hud()}
function hud(){const c=S().cat,rooms=AREAS[cur.a].rooms,r=roomNow();
  const st=$('#wst');if(st)st.innerHTML=c.away?`<b class="wstn">Mụt Ruồi đi lạc</b>`:[['f','#F2A24F','hat'],['c','#5BA7D9','cat'],['j','#FF7AA8','len'],['h','#43B58A','thuoc']].map(([k,col,ic])=>{const v=Math.round(c.st[k]);return `<span class="wg${v<30?' low':''}" title="${{f:'No',c:'Sạch',j:'Vui',h:'Khỏe'}[k]} ${v}">${CatIcons.svg(ic)}<i><b style="height:${v}%;background:${col}"></b></i></span>`}).join('');
  const nm=$('#wname');if(nm)nm.innerHTML=`<b>${RNAME[r]}</b><small>${AREAS[cur.a].name}${catRoom(c)&&catRoom(c)!==r&&cur.a==='house'?` · Mụt Ruồi đang ở ${RNAME[catRoom(c)].toLowerCase()}`:''}</small>`;
  const d=$('#wdots');if(d){d.innerHTML=rooms.length>1?rooms.map((x,i)=>`<button aria-label="${RNAME[x]}" aria-current="${i===cur.i}" data-gi="${i}">${catRoom(c)===x?'🐾':''}</button>`).join(''):'';d.querySelectorAll('[data-gi]').forEach(b=>b.onclick=()=>go(+b.dataset.gi))}
  const db=$('#wdeco');if(db)db.hidden=!(DPOS.san[r]&&unlocked(r));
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
function goShop(room,id){const a=AREA_OF[room];travel(a,AREAS[a].rooms.indexOf(room));if(id)setTimeout(()=>itemPanel(id),1100)}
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
// ---------- bế mèo: giữ rồi kéo, kéo sát mép màn để qua phòng bên cạnh ----------
function wrapCat(c,svg){const m=c?C.mood(c,new Date().getHours(),Date.now()):'vui';return `<span class="wwalk${c&&m!=='ngu'&&m!=='om'?' on':''}">${svg}</span>`}
function carry(btn){let sx,sy,on=false,ghost=null,edgeT=null,pid=null;btn.style.touchAction='none';
  const ws=$('#ws');
  const canHold=r=>SPOT[r]&&unlocked(r)&&(AREA_OF[r]==='house'||r==='park'||r==='spa');
  btn.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;on=false;pid=e.pointerId;btn.setPointerCapture(e.pointerId);e.stopPropagation()});
  btn.addEventListener('pointermove',e=>{if(sx==null||e.pointerId!==pid)return;const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!on&&Math.hypot(dx,dy)>10){on=true;dragged=true;ws.classList.add('dragging');const r=btn.getBoundingClientRect(),wr=ws.getBoundingClientRect();
      ghost=document.createElement('div');ghost.className='wcarry';ghost.style.width=r.width+'px';ghost.innerHTML=catSVG(S().cat,{id:'mrc',mood:'luom'});ws.appendChild(ghost);btn.style.visibility='hidden';snd('meo2');say('Bế Mụt Ruồi rồi. Kéo sát mép màn để qua phòng khác, thả ra là nó ở đó',2600)}
    if(!on)return;const wr=ws.getBoundingClientRect(),x=e.clientX-wr.left,y=e.clientY-wr.top;ghost.style.left=x+'px';ghost.style.top=y+'px';
    const side=x<34?-1:x>wr.width-34?1:0;
    if(side&&!edgeT){edgeT=setTimeout(()=>{edgeT=null;const rooms=AREAS[cur.a].rooms,ni=cur.i+side;if(ni<0||ni>=rooms.length)return;if(!canHold(rooms[ni])){snd('no');say(`${RNAME[rooms[ni]]} chưa mở, không bế qua được`);return}go(ni)},450)}
    if(!side&&edgeT){clearTimeout(edgeT);edgeT=null}});
  const end=e=>{if(sx==null)return;sx=null;clearTimeout(edgeT);edgeT=null;ws.classList.remove('dragging');if(!on)return;
    const wr=ws.getBoundingClientRect(),r=roomNow(),c=S().cat,sp=SPOT[r];ghost&&ghost.remove();btn.style.visibility='';
    if(!canHold(r)){draw();setTimeout(()=>{dragged=false},50);return}
    const w=sp.w,x=Math.max(0,Math.min(360-w,(e.clientX-wr.left)/wr.width*360-w/2)),y=Math.max(150,Math.min(540-w*1.05,(e.clientY-wr.top)/wr.height*540-w*.6));
    c.here={r,t:Date.now(),carry:1,x:Math.round(x),y:Math.round(y)};commit(false);snd('meo3');draw();const p=$('#wcat');if(p){p.classList.add('hop');N().floatText(p,'Thả xuống!')}
    setTimeout(()=>{dragged=false},50)};
  btn.addEventListener('pointerup',end);btn.addEventListener('pointercancel',end)}
// ---------- mèo phản ứng ----------
function say(t,ms){const el=$('#wsay');if(!el)return;el.textContent=t;el.hidden=false;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>{el.hidden=true},ms||2600)}
function react(txt,mood,walked){const c=S().cat;draw();const p=$('#wcat');if(!p)return;p.innerHTML=wrapCat(null,catSVG(c,{id:'mrr',mood:mood||'vui'}));if(walked)p.classList.add('walkin');else{p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop')}
  N().floatText(p,txt);clearTimeout(react.t);react.t=setTimeout(()=>{const q=$('#wcat');if(q)q.innerHTML=wrapCat(S().cat,catSVG(S().cat,{id:'mrw'}))},2600)}
function pet(){const c=adv(),now=Date.now();if(!c||c.away)return;
  if(now-(c.pet||0)<20*60000){snd('hiss');say('Mụt Ruồi lườm em: vuốt hoài bực đó, lát nữa nha');react('😾','luom');return}
  c.st.j=Math.min(100,c.st.j+6);c.pet=now;commit(true);snd('purr');react('+6 vui ♥','vui')}
function apply(id){const s=ensure(),c=adv(),x=C.BY[id],now=Date.now(),st=c.st;
  if(x.f)st.f=Math.min(100,st.f+x.f);if(x.c)st.c=Math.min(100,st.c+x.c);if(x.j)st.j=Math.max(0,Math.min(100,st.j+x.j));if(x.h)st.h=Math.min(100,st.h+x.h);
  if(x.k==='an')c.lastFeed=now;c.used[id]=(c.used[id]||0)+1}
function need(id){const x=C.BY[id],perm=x.k==='choi'||x.k==='may';snd('no');
  panel(perm?'Chưa có':'Hết rồi',`<div class="wdet"><span class="sic big">${icon(id)}</span><p>${perm?`Nhà chưa có ${esc(x.name.toLowerCase())}.`:`Hết ${esc(x.name.toLowerCase())} rồi.`} Tiệm thú cưng ngoài phố có bán, ${x.p}★.</p><button class="wprice" id="wgo">Đi tiệm mua</button></div>`,'tag');
  $('#wgo').onclick=()=>{panelClose();goShop(FISH.includes(id)?'cho':x.k==='hg'||x.k==='vuon'?'seed':x.k==='deco'?'furn':['choi','may'].includes(x.k)?'shopB':'shopA',id)}}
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
function itemPanel(id){const s=ensure(),x=C.BY[id],perm=permOf(id),own=perm&&C.owns(s,id)||id==='o_dat'&&nPlots()>=6;
  panel(x.name,`<div class="wdet"><span class="sic big">${icon(id)}</span><p>${esc(x.k==='mac'?`${x.pt} điểm thời trang. Mặc vô càng lòe loẹt càng được điểm.`:x.d)}${x.pack?`<br><small>${esc(x.pack)}${x.n?` · nhà còn ${C.stock(s,id)}`:''}</small>`:''}${x.k==='deco'?`<br><small>Nhà có ${C.bought(s,id)} món này. Mỗi món đặt được ở 1 phòng.</small>`:''}</p>
   ${own?`<span class="wprice done">${id==='o_dat'?'Đủ 6 ô rồi':'Nhà có rồi'}</span>`:`<button class="wprice" id="wbuy">Mua · ${priceOf(id)}★${priceOf(id)<x.p?' (giảm nửa hôm nay)':''}</button><small class="wbal">Em có ${bal()} sao</small>`}</div>`,'tag');
  const b=$('#wbuy');if(b)b.onclick=()=>{if(buy(id,b)){panelClose();if(x.b){const c=S().cat;c.beauty=beauty()}draw();const it=document.querySelector(`[data-oid="it:${id}"]`);if(it){it.classList.add('bought');N().floatText(it,'Đã mua!')}}}}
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
  panel('Tủ áo của Mụt Ruồi',`<div class="wmir"><div class="wmirc live">${catSVG(c,{id:'mrm',mood:'binh',flies:1})}</div><div><b class="wpts">${sc.pt+spaPts(c)} điểm</b><small>${spaPts(c)?`Spa cộng ${spaPts(c)} điểm<br>`:''}${sc.sets.length?'Đủ bộ '+esc(sc.sets.join(', '))+'<br>':''}Giải tuần “${esc(thName)}”: ${scT.pt+spaPts(c)} điểm</small></div></div>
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
// ---------- đợt 2: sân vườn ----------
const permOf=id=>{const x=C.BY[id];return !!x&&(['choi','may','mac'].includes(x.k)||x.k==='vuon'&&id!=='o_dat')};
const CROPS={comeo:'h_comeo',cachua:'h_cachua',dau:'h_dau',hoa:'h_hoa'},PNAME={comeo:'Cỏ mèo',cachua:'Cà chua',dau:'Dâu tây',hoa:'Hướng dương'};
const PL=[[10,356],[130,356],[250,356],[10,446],[130,446],[250,446]];
const WATER=()=>(C.owns(ensure(),'binh_vang')?24:6)*36e5;
const nPlots=()=>Math.min(6,3+C.bought(ensure(),'o_dat'));
function plots(){const c=S().cat;if(!Array.isArray(c.plots))c.plots=[null,null,null,null,null,null];return c.plots}
// cây chỉ lớn trong lúc đất còn ẩm (tưới xong ẩm 6 giờ, bình vàng 24 giờ); bón phân lớn gấp đôi
function growP(p,now){if(!p)return p;const a=Math.max(p.u,p.w||0),b=Math.min(now,(p.w||0)+WATER());if(b>a)p.g+=(b-a)*(p.fz?2:1);p.u=Math.max(p.u,now);return p}
function pState(p,now){if(!p)return {st:'empty'};growP(p,now);const need=C.BY[CROPS[p.c]].gh*36e5,r=p.g/need;
  return {st:r>=1?'ripe':r<.25?'seed':r<.6?'sprout':'grow',dry:r<1&&now>(p.w||0)+WATER(),r:Math.min(1,r),left:Math.max(0,need-p.g)/(p.fz?2:1)}}
const fmtH=ms=>{const m=Math.max(1,Math.round(ms/60000)),h=Math.floor(m/60);return h?`${h} giờ${m%60?' '+(m%60)+' phút':''}`:`${m} phút`};
const bagCount=()=>{const b=(S().cat&&S().cat.bag)||{};return Object.values(b).reduce((a,v)=>a+(v>0?v:0),0)};
function ghost(art,it,x,y,w){return {id:art,x,y,w,art:WArt.obj(art),cls:'ghost',lab:()=>`${C.BY[it].name} · ${C.BY[it].p}★`,tap:()=>itemPanel(it)}}
function plotTap(i,el){const s=ensure(),c=adv(),now=Date.now(),ps=plots(),p=ps[i];
  if(!p)return seedPanel(i);
  const q=pState(p,now),x=C.BY[CROPS[p.c]];
  if(q.st==='ripe'){ps[i]=null;snd('buy');
    if(p.c==='comeo'){if(!c.away){const came=callCat('vuon');c.st.j=Math.min(100,c.st.j+25);commit(true);setTimeout(()=>snd('purr'),400);react('Cỏ mèo! +25 vui','vui',came)}else{commit(false);draw()}return}
    c.bag=c.bag||{};c.bag[p.c]=(c.bag[p.c]||0)+x.yl;commit(false);draw();const e2=document.querySelector(`[data-oid="plot${i}"]`);if(e2)N().floatText(e2,`+${x.yl} ${PNAME[p.c].toLowerCase()}`);
    say(`Hái ${x.yl} ${PNAME[p.c].toLowerCase()} bỏ giỏ. Mang ra tiệm cây giống bán nha`,3000);return}
  if(q.dry)return water([i],el);
  const ph=C.stock(s,'phan');
  panel(PNAME[p.c],`<div class="wdet"><span class="sic big">${WArt.obj('plot',{st:q.st,c:p.c})}</span><p>Lớn ${Math.round(q.r*100)}%. Còn khoảng ${fmtH(q.left)} nếu đất luôn ẩm.<br><small>Đất còn ẩm ${fmtH((p.w||0)+WATER()-now)}.${p.fz?' Đã bón phân, lớn nhanh gấp đôi.':''}</small></p>${p.fz?'':`<button class="wprice" id="wfz">${ph?`Bón phân · còn ${ph}`:`Mua phân bón · ${C.BY.phan.p}★`}</button>`}</div>`,'tag');
  const b=$('#wfz');if(b)b.onclick=()=>{if(!C.stock(ensure(),'phan')){panelClose();return goShop('seed','phan')}growP(p,Date.now());p.fz=1;c.used.phan=(c.used.phan||0)+1;commit(false);snd('an');panelClose();draw();say('Bón phân rồi, cây lớn nhanh gấp đôi',2400)}}
function seedPanel(i){const s=ensure();
  panel('Gieo hạt',`<div class="wgrid">${Object.values(CROPS).map(id=>{const x=C.BY[id],n=C.stock(s,id);return `<button class="wit2${n?'':' empty'}" data-sd="${id}"><span class="sic">${icon(id)}</span><b>${esc(x.name)}</b><small>${n?`còn ${n} gói · ${esc(x.d)}`:`hết · ${x.p}★ ở tiệm cây giống`}</small></button>`}).join('')}</div>`,'fridge');
  document.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>{const id=b.dataset.sd,c=S().cat;if(!C.stock(ensure(),id)){panelClose();return goShop('seed',id)}
    const now=Date.now();plots()[i]={c:Object.keys(CROPS).find(k=>CROPS[k]===id),t:now,g:0,u:now,w:0};c.used[id]=(c.used[id]||0)+1;commit(false);snd('paper');panelClose();draw();say('Gieo xong! Bấm bình tưới để tưới nước nha',2600)})}
function water(idx){const ps=plots(),now=Date.now();idx=idx.filter(i=>ps[i]&&pState(ps[i],now).st!=='ripe'&&now>(ps[i].w||0)+WATER()-30*60000);
  if(!idx.length)return say(plots().some(Boolean)?'Đất còn ẩm, chưa cần tưới':'Chưa trồng gì hết. Chạm ô đất để gieo hạt');
  idx.forEach(i=>{growP(ps[i],now);ps[i].w=now});commit(false);snd('nuoc');
  const cn=document.querySelector('[data-oid="can"]');if(cn)cn.classList.add('pour');
  setTimeout(()=>{draw();idx.forEach(i=>{const e=document.querySelector(`[data-oid="plot${i}"]`);if(e)e.classList.add('wet')})},650);say(`Tưới ${idx.length} ô, đất ẩm ${C.owns(ensure(),'binh_vang')?'cả ngày':'6 tiếng'}`,2400)}
function buyPlot(el){if(nPlots()>=6)return;const x=C.BY.o_dat;if(bal()<x.p){snd('no');return say(`Mở thêm ô đất cần ${x.p} sao, còn thiếu ${x.p-bal()}`)}
  const lb=el.querySelector('.wlab')||el;if(!confirmTap(lb,'Chạm lần nữa'))return;const s=ensure();s.cbuy['b-'+uid()]={it:'o_dat',n:1,p:x.p,at:Date.now()};commit(false);N().sync();snd('fanfare');draw();say('Có thêm 1 ô đất rồi!')}
function gardenToy(id){const c=adv(),x=C.BY[id],now=Date.now();if(!c||c.away)return say('Mụt Ruồi đi lạc rồi');c.toy=c.toy||{};
  if(c.toy[id]&&now-c.toy[id]<x.cd*60000)return say(`Mụt Ruồi mới chơi ${x.name.toLowerCase()} xong, ${Math.ceil((c.toy[id]+x.cd*60000-now)/60000)} phút nữa nha`);
  const came=callCat('vuon');c.st.j=Math.min(100,c.st.j+x.j);c.toy[id]=now;commit(true);snd(id==='ho_ca'?'nuoc':'squeak');setTimeout(()=>snd('meo3'),500);react(id==='ho_ca'?`Rình cá +${x.j} vui`:`Đu đưa +${x.j} vui`,'vui',came)}
function sellPanel(){const c=S().cat,b=c.bag||{},ks=Object.keys(b).filter(k=>b[k]>0&&CROPS[k]),tot=ks.reduce((a,k)=>a+b[k]*C.BY[CROPS[k]].sell,0);
  panel('Quầy thu mua',ks.length?`<div class="wgrid">${ks.map(k=>`<div class="wit2"><span class="sic">${WArt.icon2(k)}</span><b>${PNAME[k]} × ${b[k]}</b><small>${C.BY[CROPS[k]].sell}★ một ${k==='hoa'?'bông':'quả'}</small></div>`).join('')}</div><div class="wdet"><button class="wprice" id="wsell">Bán hết · +${tot}★</button></div>`:`<div class="wdet"><span class="sic big">${WArt.obj('hbasket')}</span><p>Giỏ trống trơn. Trồng cà chua, dâu, hướng dương ở sân vườn rồi hái mang ra đây bán nha.</p></div>`,'tag');
  const bt=$('#wsell');if(bt)bt.onclick=()=>{const s=ensure();s.cwin['sell:'+uid()]=tot;c.bag={};commit(false);N().sync();snd('buy');N().rain(14);panelClose();draw();say(`Bán được ${tot} sao!`,2600)}}
// ---------- đợt 2: trang trí nhà ----------
const DPOS={tran:{khach:P(150,0,70),bep:P(60,0,64),tam:P(40,0,60),ngu:P(262,0,64)},tuong:{khach:P(148,100,78),bep:P(18,70,92),tam:P(40,96,84),ngu:P(30,110,92)},san:{khach:P(50,444,280),bep:P(14,468,200),tam:P(118,472,170),ngu:P(30,456,300)}};
function beauty(){const s=ensure(),c=s.cat;let b=0;if(!c)return 0;for(const d of Object.values(c.deco||{}))for(const id of Object.values(d||{}))if(C.BY[id])b+=C.BY[id].b||0;
  for(const x of C.ITEMS)if(x.k==='vuon'&&x.b&&C.owns(s,x.id))b+=x.b;return b}
function decoPanel(r){r=r||roomNow();if(!DPOS.san[r])return;const s=ensure(),c=S().cat,d=((c.deco=c.deco||{})[r])||{},bt=beauty();
  const where=id=>Object.keys(c.deco).filter(rr=>rr!==r&&c.deco[rr]&&Object.values(c.deco[rr]).includes(id));
  panel('Trang trí '+RNAME[r].toLowerCase(),`<p class="wnote">Nhà đẹp <b>${bt} điểm</b>: Mụt Ruồi đỡ chán ${Math.round(Math.min(30,bt/6))}%. Đủ 4 món cùng bộ trong 1 phòng thưởng ${C.SET_BONUS}★ (mỗi bộ 1 lần).</p>
   ${C.DSLOTS.map(([k,l])=>`<div class="wslot"><b>${l}</b><div class="wrow">${['',...C.DSETS.map(([st])=>st+'_'+k)].map(id=>{const n=id?C.bought(s,id):1,x=C.BY[id],used=id?where(id).length:0;
     return `<button class="wit dc${n?'':' lk'}" aria-pressed="${id?d[k]===id:!d[k]}" data-dc="${k}:${id}">${id?WArt.deco(id):'<span class="wnone">✕</span>'}<small>${!id?'bỏ':!n?x.p+'★':d[k]===id?'đang dán':used>=n?'ở phòng khác':'có'}</small></button>`}).join('')}</div></div>`).join('')}
   <div class="wdet"><button class="wprice" id="wfurn">Đi tiệm nội thất</button></div>`,'wardrobe');
  $('#wfurn').onclick=()=>{panelClose();travel('furn',0)};
  document.querySelectorAll('[data-dc]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.dc.split(':');
    if(id&&!C.bought(ensure(),id)){panelClose();return goShop('furn',id)}
    const dd=c.deco[r]=c.deco[r]||{};
    if(id){const ws=where(id);if(ws.length>=C.bought(s,id)){const from=ws[0];for(const kk of Object.keys(c.deco[from]))if(c.deco[from][kk]===id)delete c.deco[from][kk];say(`Gỡ ${C.BY[id].name.toLowerCase()} ở ${RNAME[from].toLowerCase()} mang qua đây`,2600)}dd[k]=id}else delete dd[k];
    c.beauty=beauty();commit(false);snd(id?'wear':'flip');
    const st=C.DSETS.find(([x])=>C.DSLOTS.every(([kk])=>dd[kk]===x+'_'+kk));
    if(st&&s.cwin['deco:'+st[0]]==null){s.cwin['deco:'+st[0]]=C.SET_BONUS;N().save();N().sync();setTimeout(()=>{snd('fanfare');N().rain(24);say(`Đủ bộ ${st[1]}! Thưởng ${C.SET_BONUS} sao`,3200)},300)}
    const sy=document.querySelector('.wpb').scrollTop;draw();decoPanel(r);document.querySelector('.wpb').scrollTop=sy})}
// ---------- đợt 3: spa, chợ cá, công viên, gác mái ----------
const FISH=['ca_tuoi','tom','ca_hoi','muc'];
const dayN=()=>Math.floor(Date.parse(dk(0)+'T00:00:00Z')/864e5);
const dealId=()=>FISH[dayN()%FISH.length];
const priceOf=id=>{const x=C.BY[id];return id===dealId()?Math.ceil(x.p/2):x.p};
const spaCol=v=>v&&v.until>Date.now()?v.col:undefined;
const spaPts=c=>(spaCol(c.dye)?12:0)+(spaCol(c.nail)?6:0);
const SPA={dye:{t:'Nhuộm lông',p:60,pt:12,it:'spa_nhuom',cols:[['#FFC2DE','Hồng kẹo'],['#BDF0DA','Xanh bạc hà'],['#D8C2FF','Tím khoai môn'],['#FFF09A','Vàng chanh'],['#9FD8FF','Xanh da trời'],['#FFB27A','Cam đào']]},
 nail:{t:'Sơn móng',p:25,pt:6,it:'spa_mong',cols:[['#E8304F','Đỏ cherry'],['#3DF5B2','Xanh neon'],['#FFD23A','Vàng kim'],['#2A2522','Đen bóng'],['#B57BFF','Tím mộng mơ']]}};
function spaPanel(k){const c=adv(),S0=SPA[k],cur=c[k],on=spaCol(cur);
  panel(S0.t,`<div class="wmir"><div class="wmirc live" id="spaprev">${catSVG(c,{id:'mrs',mood:'binh',flies:0})}</div><div><b class="wpts">${S0.p}★ · giữ 3 ngày</b><small>Mặc đi thi được cộng ${S0.pt} điểm thời trang.${on?`<br>Đang có: còn ${fmtH(cur.until-Date.now())}`:''}</small></div></div>
   <div class="wgrid">${S0.cols.map(([col,nm])=>`<button class="wit2" data-sp="${col}"><span class="sic"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="${col}" stroke="#2A2522" stroke-width="2.4"/></svg></span><b>${nm}</b><small>${on===col?'đang dùng':'chạm 1 lần xem thử, 2 lần là làm'}</small></button>`).join('')}</div>`,'wardrobe');
  document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{const col=b.dataset.sp,pv=$('#spaprev');if(pv)pv.innerHTML=catSVG(c,{id:'mrs',mood:'vui',flies:0,[k==='dye'?'fur':'nail']:col});
    if(c.away)return say('Mụt Ruồi đi lạc rồi');if(bal()<S0.p){snd('no');return say(`Còn thiếu ${S0.p-bal()} sao nữa`)}
    const sm=b.querySelector('small');if(!confirmTap(sm,`Chạm lần nữa: ${S0.p}★`))return;
    const s=ensure();s.cbuy['spa-'+uid()]={it:S0.it,n:1,p:S0.p,at:Date.now()};c[k]={col,until:Date.now()+3*864e5};callCat('spa');commit(true);N().sync();snd('wear');setTimeout(()=>snd('meo3'),500);panelClose();N().rain(12);react(k==='dye'?'Lông mới lòe loẹt!':'Móng bóng loáng!','vui')})}
function groom(){const c=adv();if(!c||c.away)return say('Mụt Ruồi đi lạc rồi');const p=30;
  if(c.st.c>=90&&c.st.j>=90)return say('Mụt Ruồi đang đẹp trai sạch sẽ, khỏi tỉa nha');if(bal()<p){snd('no');return say(`Tỉa lông mát xa ${p} sao, còn thiếu ${p-bal()}`)}
  const b=document.querySelector('[data-oid="massage"] .wlab');if(b&&!confirmTap(b,`Chạm lần nữa: ${p}★`))return;
  const s=ensure();s.cbuy['spa-'+uid()]={it:'spa_tia',n:1,p,at:Date.now()};c.st.c=Math.min(100,c.st.c+40);c.st.j=Math.min(100,c.st.j+15);const came=callCat('spa');commit(true);N().sync();snd('purr');react('Sạch +40, vui +15','vui',came)}
// câu cá miễn phí mỗi 3 giờ
const fishWait=()=>{const c=S().cat;return Math.max(0,(c.fishAt||0)+3*36e5-Date.now())};
function fishTap(el){const c=adv();if(fishWait())return say(`Cá chưa đói, ${fmtH(fishWait())} nữa câu tiếp nha`);
  c.fishAt=Date.now();commit(false);el.innerHTML=WArt.obj('fishing',{wait:1})+(el.querySelector('.wlab')?el.querySelector('.wlab').outerHTML:'');el.classList.add('scoop');snd('nuoc');say('Thả câu... chờ cá cắn',1500);
  setTimeout(()=>{const s=ensure(),r=Math.random(),day=dk(0);let it=null,stars=0;
    if(r<.42)it='ca_tuoi';else if(r<.58)it='tom';else if(r<.66)it='ca_hoi';else if(r<.78)stars=5;
    if(it)s.cbuy['cau-'+uid()]={it,n:1,p:0,at:Date.now()};if(stars)s.cwin['cau:'+uid()]=stars;commit(false);N().sync();
    snd(it||stars?'buy':'sad');panel('Câu được',`<div class="wdet"><span class="sic big">${it?icon(it):stars?CatIcons.svg('star'):WArt.icon2('ung')}</span><p>${it?`Một ${C.BY[it].name.toLowerCase()}! Đã bỏ vào tủ lạnh.`:stars?'Một túi tiền ai đánh rơi dưới hồ: +5★':'Một chiếc ủng rách. Mụt Ruồi nhìn em khinh bỉ.'}</p></div>`,'tag');draw()},1600)}
// công viên: bướm bay theo từng khung 20 phút
function rngS(n){let s=n%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647}
function flies3(){const c=S().cat,w=Math.floor(Date.now()/(20*60000)),R=rngS(w*7+3),got=c.bfw&&c.bfw.w===w?c.bfw.got:[],out=[];
  for(let i=0;i<3;i++){const r=R(),k=r<.03?8:r<.09?7:Math.floor(R()*7),x=20+Math.floor(R()*280),y=90+Math.floor(R()*260);if(!got.includes(i))out.push({i,k,x,y,w})}return out}
function catchBf(b,el){const s=ensure(),c=S().cat,day=dk(0),n=Object.keys(s.cwin).filter(k=>k.startsWith('bf:'+day)).length;
  c.bfw=c.bfw&&c.bfw.w===b.w?c.bfw:{w:b.w,got:[]};c.bfw.got.push(b.i);c.bf=c.bf||{};c.bf[b.k]=(c.bf[b.k]||0)+1;
  const st=n<8?(b.k===8?10:b.k===7?6:2):0;if(st)s.cwin['bf:'+day+':'+uid()]=st;
  const all=WArt.BFLY.every((_,k)=>c.bf[k]>0);let bonus=0;if(all&&s.cwin.bfall==null){s.cwin.bfall=80;bonus=80}
  commit(false);N().sync();el.classList.add('caught');snd(b.k>=7?'fanfare':'squeak');N().floatText(el,st?`${WArt.BFLY[b.k][0]} +${st}★`:WArt.BFLY[b.k][0]);
  setTimeout(()=>{draw();if(bonus){N().rain(30);say('Đủ 9 loại bướm trong sổ! Thưởng 80 sao',3200)}else if(!st)say('Hôm nay bắt đủ 8 con có thưởng rồi, giờ bắt chỉ để ghi sổ thôi',2800)},700)}
function albumPanel(){const c=S().cat,bf=c.bf||{},s=ensure();
  panel('Sổ bướm',`<p class="wnote">Bướm bay tới công viên mỗi 20 phút. Mỗi ngày 8 con đầu có thưởng sao, bướm hiếm nhiều hơn. Đủ 9 loại thưởng 80★${s.cwin.bfall!=null?' (đã nhận)':''}.</p><div class="wgrid">${WArt.BFLY.map((b,k)=>`<div class="wit2${bf[k]?'':' empty'}"><span class="sic">${bf[k]?WArt.obj('bfly',{k,id:'al'+k}):'<b style="font-size:1.6rem">?</b>'}</span><b>${bf[k]?b[0]:'Chưa gặp'}</b><small>${bf[k]?`bắt ${bf[k]} lần`:k>=7?'hiếm lắm':''}</small></div>`).join('')}</div>`,'fridge')}
function walk(){const c=adv(),now=Date.now();if(!c||c.away)return say('Mụt Ruồi đi lạc rồi');
  if(c.walk&&now-c.walk<3*36e5)return say(`Mụt Ruồi mỏi chân rồi, ${fmtH(c.walk+3*36e5-now)} nữa đi dạo tiếp`);
  c.walk=now;c.st.j=Math.min(100,c.st.j+20);const came=callCat('park');commit(true);snd('step');setTimeout(()=>snd('meo3'),600);react('Đi dạo! +20 vui','vui',came)}
// gác mái: rương mở mỗi ngày khi học xong mục tiêu
function chestTap(el){const s=ensure(),n=N(),day=dk(0),key='ruong:'+day;
  if(s.cwin[key]!=null)return say('Rương hôm nay mở rồi. Mai học xong mục tiêu lên mở tiếp nha',2800);
  if(s.cwin['g:'+day]==null){snd('no');const G=n.dayGoal();return say(`Rương khóa. Học xong mục tiêu hôm nay (còn ${G.left} thẻ) là mở được`,3000)}
  const pool=['hat','pate','cakho','vita','tom','ca_hoi','h_dau','h_hoa','phan',...C.ITEMS.filter(x=>x.k==='mac'&&x.p<=60&&!C.owns(s,x.id)).map(x=>x.id)];
  let it=null,stars=0;if(Math.random()<.5)stars=10+Math.floor(Math.random()*31);else it=pool[Math.floor(Math.random()*pool.length)];
  s.cwin[key]=stars;if(it)s.cbuy['ruong-'+day]={it,n:1,p:0,at:Date.now()};commit(false);n.sync();snd('gift');el.innerHTML=WArt.obj('chest',{open:1});el.classList.remove('wbounce');
  setTimeout(()=>{snd('fanfare');n.rain(16);panel('Rương kho báu',`<div class="wdet"><span class="sic big">${it?icon(it):CatIcons.svg('star')}</span><p>${it?`Được <b>${esc(C.BY[it].name)}</b>!${C.BY[it].k==='mac'?' Vô tủ áo mặc thử nha.':''}`:`Được <b>${stars} sao</b>!`}</p></div>`,'tag');draw()},600)}
// ---------- bản đồ ----------
function mapPanel(){const c=S().cat,cr=catRoom(c);
  const zones=Object.entries(AREAS).map(([a,v])=>[a,v.name,v.rooms]);
  panel('Bản đồ',`<div class="wmap">${zones.map(([a,n,rs])=>`<div class="wmz"><b>${n}</b><div>${rs.map((r,i)=>`<button data-ma="${a}:${i}" aria-current="${cur.a===a&&cur.i===i}">${RNAME[r]}${cr===r?' 🐾':''}${unlocked(r)?'':' 🔒'}</button>`).join('')}</div></div>`).join('')}
</div>`,'map');
  document.querySelectorAll('[data-ma]').forEach(b=>b.onclick=()=>{const [a,i]=b.dataset.ma.split(':');panelClose();if(a===cur.a)go(+i);else travel(a,+i)})}
// ---------- quà anh tặng: hộp quà nằm ở phòng khách ----------
function openGift(k,el){const s=ensure(),v=s.cgift[k],x=C.BY[v.it],n=N();if(el)el.classList.add('open');snd('gift');
  setTimeout(()=>{panel('Quà của anh',`<div class="wdet">${x?`<span class="sic big">${icon(v.it)}</span><p><b>${esc(x.name)}${v.n>1?' × '+v.n:''}</b></p>`:''}${v.stars?`<p><b>+${v.stars}★</b></p>`:''}${v.msg?`<p class="wmsg">“${esc(v.msg)}”</p>`:''}<button class="wprice" id="gok">Nhận quà</button></div>`,'tag');
    $('#gok').onclick=()=>{v.seen=Date.now();n.save();n.sync();panelClose();n.rain(18);draw()}},450)}

// mua: chạm 2 lần cho chắc
function confirmTap(btn,txt){const now=Date.now();if(armed===btn&&now-armT<3500){armed=null;return true}if(armed&&armed!==btn&&armed._t)armed.textContent=armed._t;armed=btn;armT=now;btn._t=btn.textContent;btn.textContent=txt;setTimeout(()=>{if(armed===btn){btn.textContent=btn._t;armed=null}},3500);return false}
function buy(id,btn){const s=ensure(),x=C.BY[id],n=N();if(!x)return false;
  if(permOf(id)||id==='o_dat'&&nPlots()>=6){if(C.owns(s,id)||id==='o_dat'){n.toast('n02_nghiem_tuc','Có rồi nè em',1600);return false}}
  const pr=priceOf(id);if(bal()<pr){snd('no');n.toast('n05_doi',`Còn thiếu ${pr-bal()} sao nữa, học thêm hoặc đi thi nha em~`,2600);return false}
  if(btn&&!confirmTap(btn,`Mua ${pr} sao?`)){snd('flip');return false}
  s.cbuy['b-'+uid()]={it:id,n:1,p:pr,at:Date.now()};if(s.cat)s.cat.mod=Date.now();n.save();n.sync();snd('buy');
  n.toast('g1_cuoi_vui',x.k==='mac'?`Mua ${x.name} rồi! Vô Tủ đồ mặc cho Mụt Ruồi nha`:x.k==='deco'?`Mua ${x.name} rồi! Về nhà bấm cây cọ để trang trí nha`:`Mua ${x.name} rồi!`,2000);return true}
function run(which){const s=ensure(),c=adv(),now=Date.now();if(c.away||c.st.h<40)return;
  const week=which==='w',wid=C.weekId(now),tier=week?topTier():+which;
  let tk=null;if(week){if(s.cres['w:'+wid])return}else{const t=tickets();if(!t.length)return;tk=t[0];if(tier>topTier())return}
  const theme=week?C.weekTheme(wid)[0]:null,o=C.outfitScore(c.wear,theme),f=C.condFactor(c),my=Math.max(1,Math.round((o.pt+spaPts(c))*f*(.88+Math.random()*.24)));
  const T=C.TIERS[tier],rv=Rivals.make(tier,week?wid:String(now),4).map(x=>Object.assign(x,{score:Math.round(T.base*(week?1.15:1)*(.72+Math.random()*.6))}));
  const rank=1+rv.filter(x=>x.score>my).length,prize=Math.round(T.prize[Math.min(rank-1,3)]*(week?2.5:1));
  const key=week?'w:'+wid:'d:'+now.toString(36);
  // chỉ giữ chi tiết đối thủ của 8 lần gần nhất cho nhẹ dữ liệu
  Object.entries(s.cres).sort((a,b)=>b[1].at-a[1].at).slice(7).forEach(([k,r])=>{delete r.rivals});
  s.cres[key]={kind:week?'w':'d',tier,tk,rank,score:my,pt:o.pt,sets:o.sets,theme,at:now,prize,wear:Object.assign({},c.wear),fur:spaCol(c.dye)||'',nail:spaCol(c.nail)||'',shape:C.shape(c),rivals:rv.map(x=>({name:x.name,kind:x.kind,opts:x.opts,score:x.score}))};
  s.cwin['c:'+key]=prize;c.st.j=Math.min(100,c.st.j+5);commit(true);N().sync();catwalk(s.cres[key])}
// ---------- sàn catwalk ----------
function catwalk(r){const n=N(),T=C.TIERS[r.tier],all=r.rivals.map((x,i)=>({name:x.name,score:x.score,svg:Rivals.draw(x,'cw'+i)}));
  const me={name:'Mụt Ruồi (nhà Na)',score:r.score,me:1,svg:MR.svg({shape:r.shape||'goc',mood:'luom',wear:r.wear,fur:r.fur||undefined,nail:r.nail||undefined,flies:3,id:'cwme'})};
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
