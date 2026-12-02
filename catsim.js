/* Mèo Mụt Ruồi: danh mục đồ + mô phỏng chỉ số theo giờ thật. Dùng chung cho app (window.CatSim) và scripts/remind.mjs (require).
   Chỉ số 0..100: f no bụng, c sạch sẽ, j vui vẻ, h sức khỏe. Mỗi bước 10 phút. Ban đêm vẫn đói (Nhân chọn). */
(function(root){
'use strict';
const HR=3600e3,STEP=10*60e3;
const RATE={f:9,c:4.5,j:8};          // điểm mất mỗi giờ: no 100→0 khoảng 11 giờ, sạch 22 giờ, vui 12,5 giờ
const AWAY_AFTER=48*HR,WARN_AFTER=36*HR,BACK_AFTER=2*HR,FLYER=40,GOAL_BONUS=20;
// loại: an (đồ ăn, dùng hết), ve (vệ sinh), thuoc, choi (đồ chơi, giữ mãi), may (thiết bị), mac (quần áo)
// Đồ ăn/vệ sinh/thuốc bán theo gói: n = số lần dùng mỗi gói.
const ITEMS=[
 {id:'hat',k:'an',name:'Hạt khô',pack:'gói 6 bữa',n:6,p:15,f:35,d:'No +35'},
 {id:'pate',k:'an',name:'Pate cá ngừ',pack:'1 hộp',n:1,p:6,f:60,j:8,d:'No +60, vui +8'},
 {id:'cakho',k:'an',name:'Cá khô',pack:'gói 4 con',n:4,p:10,f:15,j:15,d:'No +15, vui +15'},
 {id:'sua',k:'an',name:'Sữa cho mèo',pack:'hộp 3 lần',n:3,p:9,f:20,h:5,d:'No +20, khỏe +5'},
 {id:'cat',k:'ve',name:'Cát vệ sinh',pack:'túi 5 lần',n:5,p:12,c:60,d:'Dọn khay: sạch +60'},
 {id:'tam',k:'ve',name:'Sữa tắm',pack:'chai 4 lần',n:4,p:16,c:100,j:-12,d:'Sạch bong, nhưng nó ghét tắm: vui −12'},
 {id:'vita',k:'thuoc',name:'Vitamin',pack:'lọ 5 viên',n:5,p:20,h:12,j:5,d:'Khỏe +12, vui +5'},
 {id:'thuoc',k:'thuoc',name:'Thuốc',pack:'vỉ 2 viên',n:2,p:30,h:40,d:'Khỏe +40, khỏi ốm'},
 {id:'hop',k:'choi',name:'Thùng các-tông',p:10,j:15,cd:90,d:'Vui +15'},
 {id:'len',k:'choi',name:'Cuộn len',p:20,j:18,cd:90,d:'Vui +18'},
 {id:'chuot',k:'choi',name:'Chuột nhồi bông',p:30,j:22,cd:90,d:'Vui +22'},
 {id:'long',k:'choi',name:'Cần câu lông vũ',p:35,j:28,cd:90,d:'Vui +28'},
 {id:'laser',k:'choi',name:'Đèn laser',p:60,j:40,cd:180,d:'Vui +40, 3 giờ chơi 1 lần'},
 {id:'cay',k:'may',name:'Trụ cào móng',p:90,d:'Bớt chán: vui giảm chậm hơn 25%'},
 {id:'nem',k:'may',name:'Nệm ngủ',p:70,d:'Đêm ngủ ngon: vui giảm nửa, khỏe tăng dần'},
 {id:'may_an',k:'may',name:'Máy cho ăn tự động',p:180,d:'Tự đổ hạt khi đói, cả lúc em ngủ (cần có hạt khô)'},
 {id:'may_cat',k:'may',name:'Khay cát tự dọn',p:220,d:'Khay bẩn chậm một nửa'},
 // đợt 3: đồ tươi ở chợ cá
 {id:'ca_tuoi',k:'an',name:'Cá nục tươi',pack:'1 con',n:1,p:8,f:45,j:15,d:'No +45, vui +15'},
 {id:'tom',k:'an',name:'Tôm sú',pack:'1 bịch',n:1,p:14,f:30,j:30,d:'No +30, vui +30'},
 {id:'ca_hoi',k:'an',name:'Cá hồi phi lê',pack:'1 miếng',n:1,p:28,f:70,j:30,h:10,d:'No +70, vui +30, khỏe +10'},
 {id:'muc',k:'an',name:'Mực khô',pack:'gói 2 con',n:2,p:12,f:10,j:35,d:'No +10, vui +35'},
 // đợt 2: hạt giống (hg), phân bón, đồ sân vườn (vuon, giữ mãi), đồ trang trí (deco, mỗi món đặt được 1 chỗ)
 {id:'h_comeo',k:'hg',name:'Hạt cỏ mèo',pack:'1 gói gieo 1 ô',n:1,p:6,gh:3,yl:1,d:'Lớn trong 3 giờ tưới. Cắt cho Mụt Ruồi ăn: vui +25'},
 {id:'h_cachua',k:'hg',name:'Hạt cà chua',pack:'1 gói gieo 1 ô',n:1,p:8,gh:6,yl:3,sell:4,d:'Lớn trong 6 giờ tưới, ra 3 quả, bán 4★ một quả'},
 {id:'h_dau',k:'hg',name:'Hạt dâu tây',pack:'1 gói gieo 1 ô',n:1,p:14,gh:10,yl:3,sell:7,d:'Lớn trong 10 giờ tưới, ra 3 quả, bán 7★ một quả'},
 {id:'h_hoa',k:'hg',name:'Hạt hướng dương',pack:'1 gói gieo 1 ô',n:1,p:20,gh:20,yl:2,sell:16,d:'Lớn trong 20 giờ tưới, ra 2 bông, bán 16★ một bông'},
 {id:'phan',k:'hg',name:'Phân bón',pack:'bao bón 3 ô',n:3,p:12,d:'Bón vào ô đang trồng: lớn nhanh gấp đôi'},
 {id:'binh_vang',k:'vuon',name:'Bình tưới vàng',p:120,d:'Tưới 1 lần ẩm cả ngày (bình thường 6 giờ)'},
 {id:'o_dat',k:'vuon',name:'Ô đất mới',p:40,d:'Thêm 1 ô trồng, tối đa 6 ô'},
 {id:'chu_lun',k:'vuon',name:'Chú lùn giữ vườn',p:40,b:20,d:'Đẹp +20'},
 {id:'den_long',k:'vuon',name:'Dây đèn lồng',p:60,b:30,d:'Đẹp +30, tối sáng lung linh'},
 {id:'xich_du',k:'vuon',name:'Xích đu',p:90,b:40,j:14,cd:60,d:'Đẹp +40. Mụt Ruồi đu: vui +14'},
 {id:'ho_ca',k:'vuon',name:'Hồ cá koi',p:180,b:60,j:18,cd:60,d:'Đẹp +60. Mụt Ruồi rình cá: vui +18'},
 {id:'go_tran',k:'deco',set:'go',slot:'tran',name:'Đèn mây tre',p:30,b:15,d:'Bộ Gỗ mộc. Đẹp +15'},
 {id:'go_tuong',k:'deco',set:'go',slot:'tuong',name:'Kệ gỗ treo tường',p:35,b:17,d:'Bộ Gỗ mộc. Đẹp +17'},
 {id:'go_san',k:'deco',set:'go',slot:'san',name:'Thảm cói tròn',p:30,b:15,d:'Bộ Gỗ mộc. Đẹp +15'},
 {id:'go_giay',k:'deco',set:'go',slot:'giay',name:'Giấy vân gỗ',p:40,b:20,d:'Bộ Gỗ mộc. Đẹp +20'},
 {id:'nhiet_tran',k:'deco',set:'nhiet',slot:'tran',name:'Đèn trái dứa',p:50,b:25,d:'Bộ Nhiệt đới. Đẹp +25'},
 {id:'nhiet_tuong',k:'deco',set:'nhiet',slot:'tuong',name:'Lá chuối treo tường',p:60,b:30,d:'Bộ Nhiệt đới. Đẹp +30'},
 {id:'nhiet_san',k:'deco',set:'nhiet',slot:'san',name:'Thảm dưa hấu',p:50,b:25,d:'Bộ Nhiệt đới. Đẹp +25'},
 {id:'nhiet_giay',k:'deco',set:'nhiet',slot:'giay',name:'Giấy lá xanh',p:70,b:35,d:'Bộ Nhiệt đới. Đẹp +35'},
 {id:'keo_tran',k:'deco',set:'keo',slot:'tran',name:'Đèn kẹo mút',p:60,b:30,d:'Bộ Kẹo ngọt. Đẹp +30'},
 {id:'keo_tuong',k:'deco',set:'keo',slot:'tuong',name:'Tranh bánh kem',p:70,b:35,d:'Bộ Kẹo ngọt. Đẹp +35'},
 {id:'keo_san',k:'deco',set:'keo',slot:'san',name:'Thảm donut',p:60,b:30,d:'Bộ Kẹo ngọt. Đẹp +30'},
 {id:'keo_giay',k:'deco',set:'keo',slot:'giay',name:'Giấy sọc hồng',p:85,b:42,d:'Bộ Kẹo ngọt. Đẹp +42'},
 {id:'vutru_tran',k:'deco',set:'vutru',slot:'tran',name:'Đèn hành tinh',p:90,b:45,d:'Bộ Vũ trụ. Đẹp +45'},
 {id:'vutru_tuong',k:'deco',set:'vutru',slot:'tuong',name:'Tranh mèo phi hành gia',p:110,b:55,d:'Bộ Vũ trụ. Đẹp +55'},
 {id:'vutru_san',k:'deco',set:'vutru',slot:'san',name:'Thảm ngân hà',p:90,b:45,d:'Bộ Vũ trụ. Đẹp +45'},
 {id:'vutru_giay',k:'deco',set:'vutru',slot:'giay',name:'Giấy trời sao',p:125,b:62,d:'Bộ Vũ trụ. Đẹp +62'},
 // quần áo: s = chỗ mặc, pt = điểm thời trang (càng lòe loẹt càng xấu càng cao), tg = hợp chủ đề tuần
 {id:'m_len',k:'mac',s:'mu',name:'Mũ len cũ',p:15,pt:6,tg:[]},
 {id:'m_no',k:'mac',s:'mu',name:'Nơ hồng bự',p:35,pt:16,tg:['dethuong']},
 {id:'m_bh',k:'mac',s:'mu',name:'Mũ bảo hiểm dán sticker',p:65,pt:30,tg:['pho']},
 {id:'m_chop',k:'mac',s:'mu',name:'Mũ chóp neon chấm bi',p:90,pt:42,tg:['choi']},
 {id:'m_vm',k:'mac',s:'mu',name:'Vương miện nhựa',p:130,pt:60,tg:['hoanggia','lap']},
 {id:'m_dua',k:'mac',s:'mu',name:'Mũ trái dứa',p:180,pt:85,tg:['bien','vuon']},
 {id:'m_ga',k:'mac',s:'mu',name:'Mũ gà trống',p:250,pt:115,tg:['vuon','di']},
 {id:'k_tron',k:'mac',s:'kinh',name:'Kính tròn',p:20,pt:8,tg:['pho']},
 {id:'k_tim',k:'mac',s:'kinh',name:'Kính tim hồng',p:55,pt:26,tg:['dethuong']},
 {id:'k_sao',k:'mac',s:'kinh',name:'Kính ngôi sao',p:95,pt:45,tg:['lap','choi']},
 {id:'k_3d',k:'mac',s:'kinh',name:'Kính 3D',p:125,pt:58,tg:['di','pho']},
 {id:'k_lo',k:'mac',s:'kinh',name:'Kính mắt lồi lò xo',p:230,pt:105,tg:['di']},
 {id:'c_chuong',k:'mac',s:'co',name:'Vòng cổ chuông',p:18,pt:7,tg:['dethuong']},
 {id:'c_khan',k:'mac',s:'co',name:'Khăn rằn',p:40,pt:18,tg:['pho','vuon']},
 {id:'c_beo',k:'mac',s:'co',name:'Cổ xếp bèo 7 màu',p:100,pt:48,tg:['choi','hoanggia']},
 {id:'c_vang',k:'mac',s:'co',name:'Dây chuyền vàng bự',p:160,pt:75,tg:['lap','hoanggia']},
 {id:'c_vit',k:'mac',s:'co',name:'Phao vịt vàng',p:200,pt:95,tg:['bien']},
 {id:'a_thun',k:'mac',s:'ao',name:'Áo thun trắng',p:20,pt:8,tg:['pho']},
 {id:'a_len',k:'mac',s:'ao',name:'Áo len sọc',p:48,pt:22,tg:['dethuong']},
 {id:'a_zz',k:'mac',s:'ao',name:'Áo zigzag 7 màu',p:115,pt:55,tg:['choi']},
 {id:'a_hw',k:'mac',s:'ao',name:'Áo hoa Hawaii',p:150,pt:70,tg:['bien']},
 {id:'a_cong',k:'mac',s:'ao',name:'Váy công chúa voan',p:190,pt:90,tg:['hoanggia','dethuong']},
 {id:'a_kl',k:'mac',s:'ao',name:'Bộ đồ khủng long',p:270,pt:125,tg:['di','vuon']},
 {id:'a_bao',k:'mac',s:'ao',name:'Áo kim tuyến da báo',p:310,pt:145,tg:['lap','choi']}
];
const BY={};ITEMS.forEach(x=>BY[x.id]=x);
const DSETS=[['go','Gỗ mộc'],['nhiet','Nhiệt đới'],['keo','Kẹo ngọt'],['vutru','Vũ trụ']],DSLOTS=[['tran','Đèn trần'],['tuong','Treo tường'],['san','Thảm'],['giay','Giấy dán tường']],SET_BONUS=40;
const SLOTS=[['mu','Mũ'],['kinh','Kính'],['co','Cổ'],['ao','Áo']];
// mặc đủ bộ thì nhân điểm
const SETS=[{id:'bien',name:'Đi biển',ids:['m_dua','c_vit','a_hw'],x:1.25},{id:'hg',name:'Hoàng gia',ids:['m_vm','c_vang','a_cong'],x:1.25},
 {id:'qv',name:'Quái vật',ids:['m_ga','k_lo','a_kl'],x:1.25},{id:'chl',name:'Chói lóa',ids:['m_chop','k_sao','c_beo','a_zz'],x:1.3}];
const THEMES=[['bien','Lễ hội biển'],['hoanggia','Dạ tiệc hoàng gia'],['lap','Đêm lấp lánh'],['di','Siêu dị'],['vuon','Hội chợ nhà vườn'],['choi','Chói lóa'],['dethuong','Dễ thương giả trân'],['pho','Dạo phố']];
// cấp thi: điểm nền đối thủ và thưởng hạng 1/2/3/còn lại
const TIERS=[
 {name:'Trong xóm',base:30,prize:[30,20,12,5]},
 {name:'Cả phường',base:70,prize:[50,32,20,6]},
 {name:'Thành phố',base:130,prize:[80,50,30,8]},
 {name:'Toàn quốc',base:210,prize:[130,80,45,10]},
 {name:'Châu Á',base:320,prize:[200,120,70,12]},
 {name:'Thế giới',base:460,prize:[320,190,110,15]}];

const clamp=v=>Math.max(0,Math.min(100,v));
function newCat(now){return {v:1,name:'Mụt Ruồi',born:now,at:now,mod:now,st:{f:70,c:90,j:70,h:100},care:now,away:0,back:0,used:{},wear:{},auto:0,lastFeed:now,pet:0,toy:{}}}
// số lượng còn lại của món dùng hết: mua + được tặng − đã dùng
function bought(S,id){let n=0;for(const v of Object.values(S.cbuy||{}))if(v&&v.it===id)n+=(v.n||1);for(const g of Object.values(S.cgift||{}))if(g&&g.it===id)n+=(g.n||1);return n}
function stock(S,id){const it=BY[id];if(!it)return 0;const units=bought(S,id)*(it.n||1);return Math.max(0,units-((S.cat&&S.cat.used&&S.cat.used[id])||0))}
function owns(S,id){return bought(S,id)>0}
// mô phỏng từ cat.at tới now. hourOf(ts) trả giờ địa phương 0..23
function advance(S,now,hourOf){const cat=S.cat;if(!cat)return null;if(now<=cat.at)return cat;
  const st=cat.st,has=id=>owns(S,id);const feeder=has('may_an'),robo=has('may_cat'),tree=has('cay'),bed=has('nem');
  let t=cat.at;const beauty=1-Math.min(.3,(cat.beauty||0)/600); // nhà đẹp thì mèo đỡ chán
  if(cat.away){ // đi lạc: chỉ số đứng yên; dán tờ rơi rồi thì tới giờ là về
    if(cat.back&&now>=cat.back){cat.away=0;cat.back=0;cat.care=now;st.f=Math.max(st.f,30);st.j=Math.max(st.j,35);st.c=Math.max(st.c,50);cat.home=now}
    cat.at=now;return cat}
  while(t<now){const dt=Math.min(STEP,now-t),hr=dt/HR,hh=hourOf(t+dt/2),night=hh>=23||hh<7,sick=st.h<40;
    st.f=clamp(st.f-RATE.f*hr);
    st.c=clamp(st.c-RATE.c*hr*(robo?.5:1));
    st.j=clamp(st.j-RATE.j*hr*beauty*(tree?.75:1)*(sick?1.5:1)*(night&&bed?.5:1));
    let dh=0;if(st.f<=0)dh-=5;if(st.c<15)dh-=4;if(st.f>40&&st.c>40)dh+=2;if(night&&bed)dh+=1;st.h=Math.max(5,Math.min(100,st.h+dh*hr));
    if(feeder&&st.f<30&&stock(S,'hat')>0){st.f=clamp(st.f+BY.hat.f);cat.used.hat=(cat.used.hat||0)+1;cat.auto=(cat.auto||0)+1;cat.lastFeed=t+dt}
    t+=dt;
    if(now-cat.care>AWAY_AFTER&&t-cat.care>=AWAY_AFTER){cat.away=cat.care+AWAY_AFTER;cat.back=0;break}}
  cat.at=now;return cat}
// dáng: đói lâu thì cao kều, lười chơi thì nằm ườn, còn lại tròn khoai
function shape(cat){const s=cat.st;return s.f<25?'cao':s.j<30?'dai':'goc'}
function mood(cat,hour,now){const s=cat.st;if(s.h<40)return 'om';if((hour>=23||hour<7)&&s.f>=25)return 'ngu';if(s.f<30)return 'doi';if(now-(cat.pet||0)<4000)return 'vui';if(s.j<35||s.c<25)return 'buon';if(s.j<60)return 'luom';return 'binh'}
function need(cat){const s=cat.st,o=[];if(s.h<40)o.push(['h','Mụt Ruồi đang ốm, cần thuốc']);if(s.f<30)o.push(['f','Đói meo rồi']);if(s.c<25)o.push(['c','Khay cát bẩn, ruồi bu']);if(s.j<30)o.push(['j','Chán đời, chơi với nó đi']);return o}
function outfitScore(wear,theme){let pt=0;const ids=Object.values(wear||{}).filter(id=>BY[id]);
  for(const id of ids){const it=BY[id];pt+=it.pt*(theme&&it.tg.includes(theme)?1.6:1)}
  let x=1;const sets=[];for(const s of SETS)if(s.ids.every(i=>ids.includes(i))){x=Math.max(x,s.x);sets.push(s.name)}
  return {pt:Math.round(pt*x),sets}}
function condFactor(cat){const s=cat.st;return .6+.5*((s.j+s.c+s.h)/300)}
function weekId(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function weekTheme(wid){const n=Math.round(Date.parse(wid+'T00:00:00Z')/(7*864e5));return THEMES[((n%THEMES.length)+THEMES.length)%THEMES.length]}
const api={DSETS,DSLOTS,SET_BONUS,HR,AWAY_AFTER,WARN_AFTER,BACK_AFTER,FLYER,GOAL_BONUS,ITEMS,BY,SLOTS,SETS,THEMES,TIERS,newCat,bought,stock,owns,advance,shape,mood,need,outfitScore,condFactor,weekId,weekTheme};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CatSim=api;
})(typeof self!=='undefined'?self:this);
