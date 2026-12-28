// 1. Basis data ion, senyawa, Ksp, aturan kelarutan, dan skenario.
const C={Na:{h:'Na',z:1,at:{Na:1}},K:{h:'K',z:1,at:{K:1}},NH4:{h:'NH<sub>4</sub>',z:1,p:1,at:{N:1,H:4}},H:{h:'H',z:1,at:{H:1}},Ca:{h:'Ca',z:2,at:{Ca:1}},Mg:{h:'Mg',z:2,at:{Mg:1}},Ba:{h:'Ba',z:2,at:{Ba:1}},Cu:{h:'Cu',z:2,at:{Cu:1}},Fe:{h:'Fe',z:3,at:{Fe:1}},Ag:{h:'Ag',z:1,at:{Ag:1}},Al:{h:'Al',z:3,at:{Al:1}}};
const A={Cl:{h:'Cl',z:1,at:{Cl:1}},NO3:{h:'NO<sub>3</sub>',z:1,p:1,at:{N:1,O:3}},SO4:{h:'SO<sub>4</sub>',z:2,p:1,at:{S:1,O:4}},CO3:{h:'CO<sub>3</sub>',z:2,p:1,at:{C:1,O:3}},OH:{h:'OH',z:1,p:1,at:{O:1,H:1}},I:{h:'I',z:1,at:{I:1}},HCO3:{h:'HCO<sub>3</sub>',z:1,p:1,at:{H:1,C:1,O:3}},AC:{h:'CH<sub>3</sub>COO',z:1,p:1,at:{C:2,H:3,O:2}}};
const CMP={NaCl:['Na','Cl','natrium klorida'],Na2CO3:['Na','CO3','natrium karbonat'],Na2SO4:['Na','SO4','natrium sulfat'],NaOH:['Na','OH','natrium hidroksida'],KI:['K','I','kalium iodida'],KNO3:['K','NO3','kalium nitrat'],CaCl2:['Ca','Cl','kalsium klorida'],CaNO32:['Ca','NO3','kalsium nitrat'],MgSO4:['Mg','SO4','magnesium sulfat'],MgCl2:['Mg','Cl','magnesium klorida'],BaCl2:['Ba','Cl','barium klorida'],CuSO4:['Cu','SO4','tembaga(II) sulfat'],FeCl3:['Fe','Cl','besi(III) klorida'],AgNO3:['Ag','NO3','perak nitrat'],NH4Cl:['NH4','Cl','amonium klorida'],HCl:['H','Cl','asam klorida'],HNO3:['H','NO3','asam nitrat'],H2SO4:['H','SO4','asam sulfat'],K2CO3:['K','CO3','kalium karbonat'],KOH:['K','OH','kalium hidroksida'],MgNO32:['Mg','NO3','magnesium nitrat'],NH42SO4:['NH4','SO4','amonium sulfat'],CaOH2:['Ca','OH','kalsium hidroksida'],NaHCO3:['Na','HCO3','soda kue'],KCl:['K','Cl','kalium klorida, pupuk KCl'],Alum:['Al','SO4','tawas kalium'],HAc:['H','AC','cuka dapur, asam asetat']};
const KSP={'Ca|SO4':4.9e-5,'Ca|CO3':3.4e-9,'Mg|CO3':6.8e-6,'Ba|CO3':2.6e-9,'Ba|SO4':1.1e-10,'Ag|Cl':1.8e-10,'Ag|I':8.5e-17,'Ag|SO4':1.2e-5,'Ag|CO3':8.5e-12,'Ca|OH':5.5e-6,'Mg|OH':5.6e-12,'Cu|OH':2.2e-20,'Cu|CO3':1.4e-10,'Fe|OH':2.8e-39};
const PCOL={'Cu|OH':'#5b9bd5','Cu|CO3':'#4fb3a0','Fe|OH':'#a0522d','Fe|CO3':'#a0522d','Ag|I':'#f2e36b','Ag|CO3':'#e9dfa6','Ag|Cl':'#f4f4f4'};
const MIN={'Al|OH':'gibsit (Al(OH)₃), mineral utama bauksit','Ca|CO3':'kalsit (CaCO₃), penyusun batu gamping dan kerak pada pipa atau sumur','Ca|SO4':'gipsum (CaSO₄·2H₂O), kerak umum pada air bersulfat tinggi','Ba|SO4':'barit (BaSO₄), kerak yang sangat sulit larut pada sumur migas','Mg|OH':'brusit (Mg(OH)₂)','Mg|CO3':'magnesit (MgCO₃)','Fe|OH':'hidroksida besi, sumber warna karat pada air tanah'};
const RULE={Cl:'Klorida larut, kecuali dengan Ag⁺.',NO3:'Nitrat selalu larut.',SO4:'Sulfat larut, kecuali dengan Ba²⁺ (Ca²⁺ dan Ag⁺ sedikit larut).',CO3:'Karbonat tidak larut, kecuali dengan Na⁺, K⁺, NH₄⁺.',OH:'Hidroksida tidak larut, kecuali dengan golongan 1, NH₄⁺, Ba²⁺ (Ca²⁺ sedikit larut).',I:'Iodida larut, kecuali dengan Ag⁺.',HCO3:'Bikarbonat umumnya larut.',AC:'Asetat (CH₃COO⁻) selalu larut.'};
const SCEN=[
['Kesadahan air tanah','CaCl2','Na2CO3',1,'Ca²⁺ dalam air tanah bertemu karbonat dan membentuk kerak kalsit.'],
['Kerak barit','BaCl2','Na2SO4',1,'Model pencampuran air laut (sulfat) dengan air formasi (barium) di sumur migas.'],
['Kerak gipsum','CaCl2','Na2SO4',2,'Coba ubah konsentrasi jadi 0,001 M dan lihat endapan hilang.'],
['Hujan asam pada gamping','HCl','Na2CO3',1,'Asam + karbonat melepas CO₂, model sederhana pelarutan batu gamping (karst).'],
['Air sadah Mg','MgSO4','NaOH',1,'Mg²⁺ + hidroksida membentuk brusit.']];
// 2. Helper rumus kimia, klasifikasi kelarutan, produk, dan penyetaraan.
const $=id=>document.getElementById(id);
const gcd=(a,b)=>b?gcd(b,a%b):a;
const plain=h=>h.replace(/<sub>(\d+)<\/sub>/g,(m,d)=>[...d].map(x=>'₀₁₂₃₄₅₆₇₈₉'[x]).join('')).replace(/<[^>]+>/g,'');
function comp(c,a){const g=gcd(C[c].z,A[a].z),nc=A[a].z/g,na=C[c].z/g;
const part=(o,n)=>(o.p&&n>1)?'('+o.h+')<sub>'+n+'</sub>':o.h+(n>1?'<sub>'+n+'</sub>':'');
const at={};for(const k in C[c].at)at[k]=(at[k]||0)+C[c].at[k]*nc;for(const k in A[a].at)at[k]=(at[k]||0)+A[a].at[k]*na;
return{h:(c=='H'&&a=='AC')?'CH<sub>3</sub>COOH':part(C[c],nc)+part(A[a],na),at,nc,na,c,a}}
const W={h:'H<sub>2</sub>O',at:{H:2,O:1},st:'l'},CO2={h:'CO<sub>2</sub>',at:{C:1,O:2},st:'g'},NH3={h:'NH<sub>3</sub>',at:{N:1,H:3},st:'g'};
function sol(c,a){if(['Na','K','NH4','H'].includes(c)||a=='NO3'||a=='HCO3'||a=='AC')return'aq';
if(a=='Cl'||a=='I')return c=='Ag'?'ppt':'aq';
if(a=='SO4')return c=='Ba'?'ppt':(c=='Ca'||c=='Ag')?'slight':'aq';
if(a=='CO3')return'ppt';
return c=='Ba'?'aq':c=='Ca'?'slight':'ppt'}
function prods(c,a){
if(c=='H'&&a=='OH')return{list:[W],kind:'water'};
if(c=='H'&&(a=='CO3'||a=='HCO3'))return{list:[W,CO2],kind:'gas'};
if((c=='Al'||c=='Fe')&&(a=='CO3'||a=='HCO3')){const x=comp(c,'OH');x.st='s';return{list:[x,CO2],kind:'hyd',x}}
if(c=='NH4'&&a=='OH')return{list:[NH3,W],kind:'gas'};
const k=sol(c,a),x=comp(c,a);x.st=k=='aq'?'aq':'s';return{list:[x],kind:k,x}}
function bal(rs,ps){const all=[...rs,...ps],n=all.length,el=new Set();all.forEach(s=>Object.keys(s.at).forEach(e=>el.add(e)));
let best=null;const co=Array(n).fill(1);
(function rec(i){if(i==n){for(const e of el){let l=0,r=0;rs.forEach((s,j)=>l+=co[j]*(s.at[e]||0));ps.forEach((s,j)=>r+=co[rs.length+j]*(s.at[e]||0));if(l!=r)return}
const sm=co.reduce((a,b)=>a+b);if(!best||sm<best.s)best={s:sm,c:[...co]};return}
for(let k=1;k<=(n>5?6:8);k++){co[i]=k;rec(i+1)}})(0);return best?best.c:null}
const sp=(s,k)=>(k>1?k:'')+s.h+'<span class="st">('+s.st+')</span>';
const ch=(o,n)=>o.h+'<sup>'+(o.z>1?o.z:'')+(n?'−':'+')+'</sup>';
const ex=q=>{const[m,e]=q.toExponential(2).split('e');return m+' × 10<sup>'+parseInt(e)+'</sup>'};

// 3. Mesin prediksi: tukar ion, cek Ksp, tentukan produk, dan susun penjelasan.
function run(k1,k2,lvl,m1,m2){
const[c1,a1]=CMP[k1],[c2,a2]=CMP[k2],r1=comp(c1,a1),r2=comp(c2,a2);r1.st=r2.st='aq';
const R={k1,k2,why:[],net:'',geo:[],cav:[],q:[],solids:[],gas:false,sol:null};
if(k1==k2||c1==c2||a1==a2){R.react=false;R.title='Tidak terjadi reaksi';
R.sub='Kedua larutan memakai '+(k1==k2?'senyawa yang sama':c1==c2?'kation yang sama':'anion yang sama')+', jadi pertukaran ion tidak menghasilkan senyawa baru.';
R.eq=sp(r1,1)+' + '+sp(r2,1)+' → tidak ada reaksi';R.tint=tint([c1,c2],[]);return R}
const P=[prods(c1,a2),prods(c2,a1)];
P.forEach((p,i)=>{if(p.x&&(p.kind=='ppt'||p.kind=='slight')&&lvl==2){const k=p.x.c+'|'+p.x.a;
const mc=i?m2:m1,ma=i?m1:m2,rc=i?r2:r1,ra=i?r1:r2;
if(KSP[k]){const Q=Math.pow(mc*rc.nc/2,p.x.nc)*Math.pow(ma*ra.na/2,p.x.na);R.q.push({h:p.x.h,Q,K:KSP[k],m:Math.pow(KSP[k]/(Math.pow(rc.nc/2,p.x.nc)*Math.pow(ra.na/2,p.x.na)),1/(p.x.nc+p.x.na))});
if(Q<=KSP[k]){p.x.st='aq';p.kind='aq'}}}});
const list=[...P[0].list,...P[1].list].filter((s,i,r)=>r.findIndex(t=>t.h==s.h)==i);
const solids=P.filter(p=>p.x&&p.x.st=='s').map(p=>p.x),gas=list.filter(s=>s.st=='g'),neut=P.some(p=>p.kind=='water');
R.solids=solids;R.gas=gas.length>0;R.gasl=gas;R.aql=list.filter(s=>s.st=='aq');R.react=solids.length>0||R.gas||neut;
const ps=[];if(solids.length)ps.push('endapan '+solids.map(s=>plain(s.h)).join(' dan '));
if(gas.length)ps.push('gas '+gas.map(s=>plain(s.h)).join(' dan '));if(neut&&!gas.length)ps.push('air (netralisasi)');
R.title=R.react?'Reaksi terjadi: terbentuk '+ps.join(' dan '):'Tidak terjadi reaksi';
R.sub=R.react?'':(R.q.length?'Pada konsentrasi ini Q masih di bawah Ksp, jadi semua produk tetap larut.':'Kedua produk hasil pertukaran ion tetap larut dan tidak ada gas atau air yang terbentuk.');
if(lvl==1&&solids.some(s=>sol(s.c,s.a)=='slight'))R.sub='Produk ini hanya sedikit larut. Coba Level 2 untuk melihat pengaruh konsentrasi.';
const hy=P.some(p=>p.kind=='hyd');let rs=[r1,r2],co=R.react?bal(rs,list):null;if(!co&&hy){rs=[r1,r2,W];co=bal(rs,list)}
R.eq=R.react&&co?rs.map((s,i)=>sp(s,co[i])).join(' + ')+' → '+list.map((s,i)=>sp(s,co[rs.length+i])).join(' + '):sp(r1,1)+' + '+sp(r2,1)+' → tidak ada reaksi';
R.net=solids.map(x=>(x.nc>1?x.nc:'')+ch(C[x.c],0)+'(aq) + '+(x.na>1?x.na:'')+ch(A[x.a],1)+'(aq) → '+x.h+'<span class="st">(s)</span>').join('<br>');
P.forEach((p,i)=>{const[c,a]=i?[c2,a1]:[c1,a2];
if(p.kind=='hyd')R.why.push('<b>'+p.x.h+' + CO<sub>2</sub></b> terbentuk karena kation bermuatan 3+ terhidrolisis oleh ion karbonat atau bikarbonat. Ini bukan metatesis murni.');else if(p.x){const grp=['Na','K','NH4','H'].includes(c);const st=p.x.st=='s'?(p.kind=='slight'?'sedikit larut, mengendap':'tidak larut, mengendap'):'larut';
R.why.push('<b>'+p.x.h+'</b> '+st+'. '+(grp?'Garam Na⁺, K⁺, NH₄⁺ dan asam umumnya larut. ':'')+RULE[a])}
else R.why.push('<b>'+p.list.map(s=>s.h).join(' + ')+'</b> terbentuk dari '+(p.kind=='water'?'H⁺ + OH⁻ menjadi air (elektrolit lemah).':'pembentukan asam atau basa lemah yang terurai menjadi gas dan air.'))});
R.q.forEach(q=>R.why.push('Level 2: Q ('+q.h+') = '+ex(q.Q)+(q.Q>q.K?' lebih besar dari ':' tidak lebih besar dari ')+'Ksp = '+ex(q.K)+(q.Q>q.K?', maka mengendap.':', maka tidak mengendap.')+' Bila kedua larutan sama pekatnya, endapan mulai muncul sekitar '+ex(q.m)+' M.'));
solids.forEach(x=>{const m=MIN[x.c+'|'+x.a];if(m)R.geo.push('Di alam produk ini dikenal sebagai '+m+'.')});
if(c1=='H'&&a2=='CO3'||c2=='H'&&a1=='CO3')R.geo.push('Asam + karbonat melepas CO₂, model sederhana pelarutan batu gamping oleh air hujan asam (pembentukan karst).');
if([[c1,a2],[c2,a1]].some(([c,a])=>(c=='Cu'||c=='Fe')&&a=='I'))R.cav.push('Cu²⁺ atau Fe³⁺ dengan I⁻ sebenarnya reaksi redoks (I₂ terbentuk), di luar model metatesis ini.');
if([[c1,a2],[c2,a1]].some(([c,a])=>c=='Fe'&&a=='CO3'))R.cav.push('Fe³⁺ dengan karbonat terhidrolisis menjadi Fe(OH)₃ dan CO₂, sehingga hasil nyata bisa berbeda dari prediksi.');
if([[c1,a2],[c2,a1]].some(([c,a])=>(c=='Al'||c=='Fe')&&(a=='CO3'||a=='HCO3')&&!(c=='Fe'&&a=='CO3')))R.cav.push('Al³⁺ atau Fe³⁺ dengan karbonat/bikarbonat terhidrolisis menjadi hidroksida dan CO₂. Ini bukan metatesis murni, jadi dibahas sebagai batas model.');
if([[c1,a2],[c2,a1]].some(([c,a])=>(c=='Ca'||c=='Mg')&&a=='HCO3'))R.cav.push('Ca(HCO₃)₂ dan Mg(HCO₃)₂ larut, tetapi pada konsentrasi cukup tinggi dapat perlahan melepas CO₂ dan mengendapkan karbonatnya. Ini kasus batas.');
if([k1,k2].includes('Alum'))R.cav.push('Tawas kalium, KAl(SO₄)₂·12H₂O, dimodelkan sebagai sumber Al³⁺ dan SO₄²⁻ sehingga persamaan memakai Al₂(SO₄)₃. Ion K⁺ hanya penonton.');
if([c1,c2].some(c=>['Ba','Ag','Cu'].includes(c)))R.cav.push('Keamanan: senyawa Ba²⁺, Ag⁺, dan Cu²⁺ berbahaya jika tertelan atau mencemari lingkungan. Konsultasikan ke laboran.');
R.tint=tint([c1,c2],P);R.app=solids[0]?APP[solids[0].c+'|'+solids[0].a]:null;R.look=[...solids.map(x=>{const a=APP[x.c+'|'+x.a];return a?plain(x.h)+': endapan '+a[0]+', '+a[1]+'; '+a[2]+'.':null}),...gas.map(s=>s.h.indexOf('CO<sub>2')>=0?'Gas CO₂ tak berwarna dan tak berbau, hanya terlihat sebagai gelembung.':s.h.indexOf('NH<sub>3')>=0?'Gas NH₃ tak berwarna tetapi berbau menyengat. Jangan dihirup langsung.':null),R.tint=='#7fb8e6'?'Larutan tampak biru karena ion Cu²⁺.':R.tint=='#e8c35a'?'Larutan tampak kuning kecokelatan karena ion Fe³⁺.':null].filter(Boolean);R.pc=solids[0]?(PCOL[solids[0].c+'|'+solids[0].a]||'#f7f7f7'):null;return R}
// 4. Rendering hasil ke gelas, persamaan, warna, dan panel penjelasan.
function tint(cs,P){let t=null;
P.forEach(p=>{if(p.x&&p.x.st=='aq'){if(p.x.c=='Cu')t='#7fb8e6';else if(p.x.c=='Fe'&&!t)t='#e8c35a'}});
if(!P.length){if(cs.includes('Cu'))t='#7fb8e6';else if(cs.includes('Fe'))t='#e8c35a'}return t}

function draw(R){const L=$('liq');L.style.fill=R.tint||'var(--glass)';L.style.animation='none';void L.getBoundingClientRect();L.style.animation='';
const sed=$('sed'),bub=$('bub');sed.innerHTML='';bub.innerHTML='';
if(R.solids.length){const tx=texOf(R);for(let i=0;i<tx.n;i++){const fy=tx.y0+Math.random()*tx.dy,sy=95+Math.random()*60;
sed.insertAdjacentHTML('beforeend','<circle class="p" cx="'+(52+Math.random()*116)+'" cy="'+fy+'" r="'+(tx.r0+Math.random()*tx.dr)+'" fill="'+R.pc+'" fill-opacity="'+tx.o+'" stroke="var(--line)" stroke-width=".7" style="--dy:'+(sy-fy)+'px;animation-delay:'+(Math.random()*.9)+'s"/>')}}
if(R.gas){for(let i=0;i<14;i++)bub.insertAdjacentHTML('beforeend','<circle class="b" cx="'+(52+Math.random()*116)+'" cy="215" r="'+(2+Math.random()*3)+'" fill="none" stroke="currentColor" stroke-width="1.3" style="animation-delay:'+(Math.random()*2)+'s"/>')}}

function show(R){CUR=R;draw(R);inspect(1);const v=$('verdict');v.className='verdict'+(R.react?'':' no');v.innerHTML='<b>'+R.title+'</b>'+(R.sub?'<small>'+R.sub+'</small>':'');
$('eqm').innerHTML=R.eq;$('netw').style.display=R.net?'':'none';$('eqn').innerHTML=R.net;
$('why').innerHTML=(R.why||[]).map(w=>'<li>'+w+'</li>').join('')||'<li>Tidak ada pasangan ion baru yang terbentuk.</li>';
$('extra').innerHTML=(R.look&&R.look.length?'<div class="geo"><b>Yang akan terlihat:</b><br>'+R.look.join('<br>')+'</div>':'')+R.geo.map(g=>'<div class="geo">'+g+'</div>').join('')+R.cav.map(c=>'<div class="note">'+c+'</div>').join('');
R.pred=R.title;ask(R)}

// 5. Validasi eksperimen: simpan log, hitung skor, dan bangun tabel.
let LOG=[];try{LOG=JSON.parse(localStorage.getItem('gp-log')||'[]')}catch(e){}
function save(){try{localStorage.setItem('gp-log',JSON.stringify(LOG))}catch(e){}}
function ask(R){$('ask').innerHTML='Prediksi untuk <b>'+plain(CMP[R.k1][2])+' + '+plain(CMP[R.k2][2])+'</b>: '+R.title.toLowerCase()+'. Hasil percobaanmu?<div class="row"><button id="yes">Sesuai prediksi</button><button id="nop">Tidak sesuai</button></div>';
const add=ok=>{LOG.push({a:plain(comp(...CMP[R.k1]).h),b:plain(comp(...CMP[R.k2]).h),p:R.react?'bereaksi':'tidak bereaksi',ok});save();renderLog();$('ask').textContent='Tersimpan. Pilih campuran lain untuk lanjut.'};
$('yes').onclick=()=>add(true);$('nop').onclick=()=>add(false)}
function renderLog(){const ok=LOG.filter(x=>x.ok).length;
$('score').textContent=LOG.length?'Prediksi benar '+ok+' dari '+LOG.length+' percobaan ('+Math.round(ok/LOG.length*100)+'%)':'';
$('logt').innerHTML=LOG.length?'<tr><th>No</th><th>Campuran</th><th>Prediksi</th><th>Percobaan</th><th>Catatan pengamatan</th><th>Tautan foto</th></tr>'+LOG.map((x,i)=>'<tr><td>'+(i+1)+'</td><td>'+x.a+' + '+x.b+'</td><td>'+x.p+'</td><td>'+(x.ok?'sesuai':'tidak sesuai')+'</td><td><input type="text" class="nt" data-i="'+i+'" value="'+esc(x.n||'')+'" aria-label="Catatan pengamatan '+(i+1)+'"></td><td><input type="text" class="ft" data-i="'+i+'" value="'+esc(x.f||'')+'" placeholder="tempel tautan Drive" aria-label="Tautan foto '+(i+1)+'"></td></tr>').join(''):'';renderSum()}

const DCOL=k=>{const c=CMP[k][0];return c=='Cu'?'#7fb8e6':c=='Fe'?'#e8c35a':'var(--glass)'};
['sa','sb'].forEach((id,i)=>{$(id).innerHTML=Object.keys(CMP).map(k=>'<option value="'+k+'">'+plain(comp(CMP[k][0],CMP[k][1]).h)+' ('+CMP[k][2]+')</option>').join('');
$(id).onchange=()=>{$(i?'db':'da').style.background=DCOL($(id).value)}});
const lv=()=>+document.querySelector('input[name=lv]:checked').value;
document.querySelectorAll('input[name=lv]').forEach(r=>r.onchange=()=>$('conc').classList.toggle('on',lv()==2));
const mix=()=>{$('da').style.background=DCOL($('sa').value);$('db').style.background=DCOL($('sb').value);
const m1=parseFloat($('ma').value),m2=parseFloat($('mb').value);
if(lv()==2&&!(m1>0&&m2>0)){$('verdict').className='verdict no';$('verdict').innerHTML='<b>Konsentrasi belum valid</b><small>Isi angka lebih dari 0 untuk kedua larutan.</small>';return}
show(run($('sa').value,$('sb').value,lv(),m1,m2));kunyit()};
$('go').onclick=mix;
$('chips').innerHTML=SCEN.map((s,i)=>'<button class="chip" data-i="'+i+'">'+s[0]+'</button>').join('');
$('chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const s=SCEN[b.dataset.i];$('sa').value=s[1];$('sb').value=s[2];
document.querySelector('input[name=lv][value="'+s[3]+'"]').checked=true;$('conc').classList.toggle('on',s[3]==2);mix();
$('extra').insertAdjacentHTML('afterbegin','<div class="geo"><b>'+s[0]+':</b> '+s[4]+'</div>')};
$('reset').onclick=()=>{LOG=[];save();renderLog()};
const UN=['Fe|CO3','Fe|HCO3','Al|CO3','Al|HCO3','Cu|I','Fe|I'],AN=Object.keys(A),LB={aq:'larut',slight:'sedikit',ppt:'endapan',un:'tak stabil'};
let mh='<div></div>'+AN.map(a=>'<div class="h">'+A[a].h+'<sup>'+(A[a].z>1?A[a].z:'')+'−</sup></div>').join('');
Object.keys(C).forEach(c=>{mh+='<div class="h">'+C[c].h+'<sup>'+(C[c].z>1?C[c].z:'')+'+</sup></div>';AN.forEach(a=>{
const t=UN.includes(c+'|'+a)?'un':(c=='H'&&(a=='CO3'||a=='OH'))?'gas':sol(c,a);
mh+='<button class="'+t+'" data-c="'+c+'" data-a="'+a+'" aria-pressed="false">'+(t=='gas'?(a=='OH'?'air':'gas'):LB[t])+'</button>'})});
$('mx').innerHTML=mh;
$('mx').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#mx button').forEach(x=>x.setAttribute('aria-pressed',x==b));
const c=b.dataset.c,a=b.dataset.a,k=c+'|'+a;let s;
if(UN.includes(k))s='Pasangan ini tidak stabil di air (hidrolisis atau redoks), jadi tidak dimodelkan sebagai garam biasa.';
else if(c=='H'&&a=='CO3')s='Asam karbonat tidak stabil dan terurai menjadi H₂O dan CO₂ (gas).';
else if(c=='H'&&a=='OH')s='H⁺ dan OH⁻ bergabung membentuk air.';
else s='<b>'+comp(c,a).h+'</b> '+({aq:'larut',slight:'sedikit larut',ppt:'tidak larut dan mengendap'})[sol(c,a)]+'. '+RULE[a]+(KSP[k]?' Ksp contoh: '+ex(KSP[k])+'.':'')+(MIN[k]?' Di alam: '+MIN[k]+'.':'');
$('mxd').innerHTML=s};
let QS={r:0,n:0},QC=null;
function nextQ(){const ks=Object.keys(CMP);let k1,k2,R;
do{k1=ks[Math.random()*ks.length|0];k2=ks[Math.random()*ks.length|0];R=run(k1,k2,1,.1,.1)}while(k1==k2||R.cav.some(c=>/redoks|terhidrolisis/.test(c)));
QC=R;const f=k=>plain(comp(CMP[k][0],CMP[k][1]).h);
$('qa').innerHTML='<p style="font-size:1.1rem;margin:0">Jika larutan <b>'+f(k1)+'</b> dicampur dengan <b>'+f(k2)+'</b>, apakah terjadi reaksi?</p><div class="row"><button id="qy">Bereaksi</button><button id="qn">Tidak bereaksi</button></div><div id="qf"></div>';
$('qy').onclick=()=>answerQ(true);$('qn').onclick=()=>answerQ(false)}
function answerQ(v){const ok=v===QC.react;QS.n++;if(ok)QS.r++;
$('qy').disabled=$('qn').disabled=true;
$('qf').innerHTML='<div class="verdict'+(ok?'':' no')+'" style="margin-top:12px"><b>'+(ok?'Benar':'Belum tepat')+'</b><small>'+QC.title+'</small></div><div class="eq">'+QC.eq+'</div><div class="row"><button id="qx">Soal berikutnya</button></div>';
$('qs').textContent='Skor: '+QS.r+' dari '+QS.n+' soal';$('qx').onclick=nextQ;$('qx').focus()}
function logPair(k1,k2,pred,ok){LOG.push({a:plain(comp(...CMP[k1]).h),b:plain(comp(...CMP[k2]).h),p:pred?'bereaksi':'tidak bereaksi',ok});save();renderLog()}
let PL=[];
function buildPlan(){if($('pm').value=='dok')return buildDoc();const ks=Object.keys(CMP).filter(k=>!$('safe').checked||!['Ba','Ag','Cu'].includes(CMP[k][0])),Y=[],N=[];
for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const[c1,a1]=CMP[ks[i]],[c2,a2]=CMP[ks[j]];if(c1==c2||a1==a2)continue;
const R=run(ks[i],ks[j],1,.1,.1);if(R.cav.some(c=>/redoks/.test(c)))continue;(R.react?Y:N).push({k1:ks[i],k2:ks[j],R})}
const pick=(L,n)=>L.length<=n?L:Array.from({length:n},(_,i)=>L[Math.floor(i*L.length/n)]);
PL=[...pick(Y,12),...pick(N,8)];
$('plan').innerHTML='<tr><th>Campuran</th><th>Prediksi</th><th>Hasil percobaan</th></tr>'+PL.map((p,i)=>'<tr><td>'+plain(comp(...CMP[p.k1]).h)+' + '+plain(comp(...CMP[p.k2]).h)+'</td><td>'+p.R.title.replace('Reaksi terjadi: terbentuk ','Bereaksi: ')+'</td><td><button data-i="'+i+'" data-v="1">Sesuai</button> <button data-i="'+i+'" data-v="0">Tidak</button> <button data-i="'+i+'" data-v="o">Buka</button></td></tr>').join('')}
$('plan').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=PL[b.dataset.i];
if(b.dataset.v=='o'){$('sa').value=p.k1;$('sb').value=p.k2;document.querySelector('input[name=lv][value="1"]').checked=true;$('conc').classList.remove('on');mix();$('predictor').scrollIntoView();return}
logPair(p.k1,p.k2,p.R.react,b.dataset.v=='1');b.closest('td').textContent=b.dataset.v=='1'?'sesuai':'tidak sesuai'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function renderSum(){const n=LOG.length,ok=LOG.filter(x=>x.ok).length,bad=LOG.map((x,i)=>[x,i]).filter(([x])=>!x.ok);
$('sumt').innerHTML=n?'Dari <b>'+n+'</b> percobaan, prediksi benar <b>'+ok+'</b> ('+Math.round(ok/n*100)+'%). '+(bad.length?'Ada <b>'+bad.length+'</b> kasus yang meleset. Jelaskan dugaan penyebabnya di bawah.':'Semua prediksi sesuai. Tetap bahas batas model, misalnya garam sedikit larut atau konsentrasi sangat rendah.'):'Belum ada percobaan yang dicatat. Catat hasilnya di bagian Uji dengan percobaan nyata atau Rencana uji eksperimen.';
$('badl').innerHTML=bad.map(([x,i])=>'<div class="bad"><b>'+(i+1)+'. '+x.a+' + '+x.b+'</b> (prediksi: '+x.p+', percobaan: tidak sesuai)<label for="cs'+i+'">Dugaan penyebab</label><input type="text" class="cs" id="cs'+i+'" data-i="'+i+'" value="'+esc(x.c||'')+'" placeholder="misalnya endapan sangat halus atau konsentrasi terlalu rendah"></div>').join('')}
$('logt').oninput=e=>{const t=e.target;if(t.classList.contains('nt')){LOG[t.dataset.i].n=t.value;save()}if(t.classList.contains('ft')){LOG[t.dataset.i].f=t.value;save()}};
$('badl').oninput=e=>{const t=e.target;if(t.classList.contains('cs')){LOG[t.dataset.i].c=t.value;save()}};
try{$('bm').value=localStorage.getItem('gp-bm')||''}catch(e){}
$('bm').oninput=()=>{try{localStorage.setItem('gp-bm',$('bm').value)}catch(e){}};
$('cptab').onclick=()=>copyText('No\tCampuran\tPrediksi\tHasil percobaan\tCatatan pengamatan\tTautan foto\n'+LOG.map((x,i)=>[i+1,x.a+' + '+x.b,x.p,x.ok?'sesuai':'tidak sesuai',x.n||'',x.f||''].join('\t')).join('\n'),$('cptab'));
$('cpsum').onclick=()=>{const n=LOG.length,ok=LOG.filter(x=>x.ok).length;copyText('Hasil validasi: prediksi benar '+ok+' dari '+n+' percobaan'+(n?' ('+Math.round(ok/n*100)+'%)':'')+'.\n'+LOG.filter(x=>!x.ok).map(x=>'- '+x.a+' + '+x.b+': '+(x.c||'penyebab belum diisi')).join('\n')+'\nBatas model: '+$('bm').value,$('cpsum'))};
// 6. Visualisasi partikel dan kamera 3D pada hasil reaksi.
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAM={on:false,t0:0,last:0,raf:0,ang:.6,drag:null,P:[],L:[]};
const chg=(z,s)=>(z>1?(z==2?'\u00b2':'\u00b3'):'')+s;
const ionT=(t,k)=>t=='c'?plain(C[k].h)+chg(C[k].z,'\u207a'):plain(A[k].h)+chg(A[k].z,'\u207b');
const ez=u=>1-Math.pow(1-u,3),cl=u=>Math.max(0,Math.min(1,u)),cm=v=>Math.max(-.2,Math.min(.2,v));
function camBuild(R){
const[c1,a1]=CMP[R.k1],[c2,a2]=CMP[R.k2],CC=['#f0a04b','#e46a9a','#9a7be0','#e8d04a'],AC=['#4ab3e8','#3cc49a','#7f8ff0','#58c6d6'],col={};let ci=0,ai=0;
const co=(t,k)=>col[t+k]||(col[t+k]=t=='c'?CC[ci++%4]:AC[ai++%4]);
let fr=R.react&&R.aql?R.aql.filter(s=>s.c).flatMap(s=>[['c',s.c],['a',s.a]]):[['c',c1],['c',c2],['a',a1],['a',a2]];
fr=fr.filter((s,i,r)=>r.findIndex(u=>u[0]==s[0]&&u[1]==s[1])==i);
const P=[],L=[],rnd=()=>Math.random()*2-1;
fr.forEach(([t,k])=>{const first=P.length;for(let i=0;i<12;i++)P.push({x:rnd()*.95,y:rnd()*.8,z:rnd()*.95,vx:rnd()*.1,vy:rnd()*.1,vz:rnd()*.1,r:t=='c'?6:9,c:co(t,k),m:'f'});L.push({t:ionT(t,k),s:'ion bebas',c:co(t,k),ref:P[first]})});
const x=R.solids&&R.solids[0];
if(x){let mid=null;for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){const ty=(i+j+k)%2?'a':'c',p={x:rnd(),y:rnd()*.8,z:rnd(),tx:(i-1)*.2,ty:.5-j*.2,tz:(k-1)*.2,r:ty=='c'?6:9,c:co(ty,ty=='c'?x.c:x.a),m:'s'};P.push(p);if(i==1&&j==0&&k==1)mid=p}
L.push({t:'Kristal '+plain(x.h),s:'ion tersusun teratur',c:co('c',x.c),ref:mid})}
if(R.gas&&R.gasl){const first=P.length;for(let i=0;i<6;i++)P.push({x:rnd()*.7,y:rnd(),z:rnd()*.7,r:8,c:'#cfd8dc',m:'g'});L.push({t:'Gas '+R.gasl.map(s=>plain(s.h)).join(', '),s:'molekul gas naik',c:'#cfd8dc',ref:P[first]})}
CAM.P=P;CAM.L=L}
function camFrame(ts){const cv=$('cv'),g=cv.getContext('2d'),W=cv.clientWidth,H=cv.clientHeight,d=devicePixelRatio||1;
if(cv.width!=Math.round(W*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
const t=(ts-CAM.t0)/1000,dt=Math.min(.05,CAM.last?(ts-CAM.last)/1000:.016);CAM.last=ts;
const zs=RM?1:.2+.8*ez(cl(t/1.3)),fm=RM?1:ez(cl((t-1.2)/2.5));
if(CAM.drag==null&&!RM)CAM.ang+=.18*dt;
const ca=Math.cos(CAM.ang),sa=Math.sin(CAM.ang),cx=W*.3,cy=H*.5,S=W*.26*zs,Q=[];
CAM.P.forEach((p,i)=>{let X=p.x,Y=p.y,Z=p.z;
if(p.m=='f'&&!RM)['x','y','z'].forEach(a=>{const v='v'+a;p[v]=cm(p[v]+(Math.random()-.5)*.6*dt);p[a]+=p[v]*dt;const b=a=='y'?.8:.95;if(Math.abs(p[a])>b){p[a]=Math.sign(p[a])*b;p[v]*=-1}});
if(p.m=='f'){X=p.x;Y=p.y;Z=p.z}
else if(p.m=='s'){X=p.x+(p.tx-p.x)*fm+Math.sin(t*8+i)*.005*fm;Y=p.y+(p.ty-p.y)*fm;Z=p.z+(p.tz-p.z)*fm}
else{if(!RM){p.y-=.25*dt;if(p.y<-.9)p.y=.9}X=p.x;Y=p.y;Z=p.z}
const xr=X*ca+Z*sa,zr=-X*sa+Z*ca,f=3.2/(3.2-zr);p.sx=cx+xr*f*S;p.sy=cy+Y*f*S;Q.push({p,f,zr})});
Q.sort((a,b)=>a.zr-b.zr);
Q.forEach(({p,f})=>{const r=p.r*f*zs*(W/340);g.globalAlpha=cl(.35+.35*f)*(RM?1:cl(t/.6));g.beginPath();g.arc(p.sx,p.sy,r,0,7);g.fillStyle=p.c;g.fill();g.globalAlpha*=.5;g.beginPath();g.arc(p.sx-r*.3,p.sy-r*.3,r*.35,0,7);g.fillStyle='#fff';g.fill()});
g.globalAlpha=1;g.fillStyle='#8fb0ba';g.font='11px system-ui,sans-serif';g.fillText('Di dalam larutan',12,20);
const n=CAM.L.length,xL=W*.6,y0=H/2-(n-1)*21;
CAM.L.forEach((l,i)=>{const p=RM?1:cl((t-1.5-i*.15)/.6),ly=y0+i*42;if(p<=0)return;
const sx=l.ref.sx,sy=l.ref.sy,mx=sx+(xL-8-sx)*p,my=sy+(ly-sy)*p;
g.strokeStyle=l.c;g.lineWidth=1.4;g.beginPath();g.moveTo(sx,sy);g.lineTo(mx,my);g.stroke();
g.fillStyle=l.c;g.beginPath();g.arc(sx,sy,3,0,7);g.fill();
if(p>.9){g.globalAlpha=(p-.9)*10;g.fillStyle='#eaf3f6';g.font='600 12.5px system-ui,sans-serif';g.fillText(l.t,xL,ly+1);g.fillStyle='#8fb0ba';g.font='10.5px system-ui,sans-serif';g.fillText(l.s,xL,ly+15);g.globalAlpha=1}})}
function camLoop(ts){camFrame(ts);if(CAM.on)CAM.raf=requestAnimationFrame(camLoop)}
function camOpen(){if(!CUR)return;CAM.on=true;$('cam').classList.add('on');camBuild(CUR);CAM.t0=performance.now();CAM.last=0;cancelAnimationFrame(CAM.raf);CAM.raf=requestAnimationFrame(camLoop);$('zoom').textContent='Keluar dari zoom';$('zoom').setAttribute('aria-pressed',true)}
function camClose(){CAM.on=false;cancelAnimationFrame(CAM.raf);$('cam').classList.remove('on');$('zoom').textContent='Zoom ke dalam larutan';$('zoom').setAttribute('aria-pressed',false)}
$('zoom').onclick=()=>CAM.on?camClose():camOpen();
$('cv').addEventListener('pointerdown',e=>{CAM.drag=e.clientX;$('cv').setPointerCapture(e.pointerId)});
$('cv').addEventListener('pointermove',e=>{if(CAM.drag!=null){CAM.ang+=(e.clientX-CAM.drag)*.01;CAM.drag=e.clientX}});
['pointerup','pointercancel'].forEach(ev=>$('cv').addEventListener(ev,()=>{CAM.drag=null}));
$('bk').after($('cam'));
const SC={on:false,t0:0,last:0,raf:0,az:.6,el:0,drag:null,mv:0,hit:[],S:[],B:[],R:null};
function scBuild(R){SC.R=R;const rn=Math.random;SC.S=[];SC.B=[];
if(R.solids&&R.solids.length){const tx=texOf(R),gel=tx.o<1,N2=gel?26:tx.n+10;for(let i=0;i<N2;i++){const a=rn()*6.283,r=Math.sqrt(rn())*.9;SC.S.push({x:Math.cos(a)*r,z:Math.sin(a)*r,y:gel?.1+rn()*.8:.04+rn()*.06,r:gel?.09+rn()*.05:(.03+tx.r0*.01+rn()*.02),a:tx.o})}}
if(R.gas)for(let i=0;i<14;i++){const a=rn()*6.283,r=Math.sqrt(rn())*.8;SC.B.push({x:Math.cos(a)*r,z:Math.sin(a)*r,y:rn()*.9,r:.05+rn()*.04,v:.18+rn()*.2})}}
function scProj(x,y,z,W,H){const ca=Math.cos(SC.az),sa=Math.sin(SC.az),ce=Math.cos(SC.el),se=Math.sin(SC.el);y-=.85;
const x1=x*ca+z*sa,z1=-x*sa+z*ca,y2=y*ce-z1*se,z2=y*se+z1*ce,dp=4.6-z2,F=H*1.35;return{x:W*.32+x1*F/dp,y:H*.54-y2*F/dp,d:dp,s:F/dp}}
function scFrame(ts){const cv=$('cv'),g=cv.getContext('2d'),W=cv.clientWidth,H=cv.clientHeight,dpr=devicePixelRatio||1;
if(cv.width!=Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
const t=(ts-SC.t0)/1000,dt=Math.min(.05,SC.last?(ts-SC.last)/1000:.016);SC.last=ts;
const goal=$('elev').value*Math.PI/180;SC.el=RM?goal:goal*ez(cl(t/1.3));
if(SC.drag==null&&!RM)SC.az+=.15*dt;
const cs=getComputedStyle(document.documentElement),ink=cs.getPropertyValue('--ink').trim()||'#10303B',acc=cs.getPropertyValue('--acc').trim()||'#0B6E8A';
const Rr=SC.R||{},lc=Rr.tint||'#8ec9de',pc=Rr.pc||'#f4f4f4',N=56,Ht=1.7,Hl=1.0,P=(x,y,z)=>scProj(x,y,z,W,H);
const ring=y=>Array.from({length:N},(_,i)=>{const a=i/N*6.283;return P(Math.cos(a),y,Math.sin(a))});
const path=pts=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath()};
const rb=ring(0),rl=ring(Hl),rt=ring(Ht);
g.fillStyle=lc;g.globalAlpha=.16;
for(let i=0;i<N;i++){const j=(i+1)%N;g.beginPath();g.moveTo(rb[i].x,rb[i].y);g.lineTo(rb[j].x,rb[j].y);g.lineTo(rl[j].x,rl[j].y);g.lineTo(rl[i].x,rl[i].y);g.closePath();g.fill()}
path(rb);g.globalAlpha=.28;g.fill();
const it=[];SC.S.forEach(o=>{const p=P(o.x,o.y,o.z);it.push({p,r:o.r*p.s,k:0,a:o.a||1})});
SC.B.forEach(o=>{if(!RM){o.y+=o.v*dt;if(o.y>Hl)o.y=.05}const p=P(o.x,o.y,o.z);it.push({p,r:o.r*p.s,k:1})});
it.sort((a,b)=>b.p.d-a.p.d);
it.forEach(({p,r,k,a})=>{g.beginPath();g.arc(p.x,p.y,Math.max(1.2,r),0,7);if(k){g.globalAlpha=.3;g.fillStyle='#fff';g.fill();g.globalAlpha=.7;g.strokeStyle=ink;g.lineWidth=1;g.stroke()}else{g.globalAlpha=a||1;g.fillStyle=pc;g.fill();g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=.7;g.stroke()}});
path(rl);g.globalAlpha=.3;g.fillStyle=lc;g.fill();g.globalAlpha=.45;g.strokeStyle=ink;g.lineWidth=1;g.stroke();
g.globalAlpha=1;g.strokeStyle=ink;g.lineWidth=2;path(rt);g.stroke();path(rb);g.stroke();
const mn=a=>a.reduce((m,p,i)=>p.x<a[m].x?i:m,0),mx=a=>a.reduce((m,p,i)=>p.x>a[m].x?i:m,0);
[mn,mx].forEach(f=>{const b=f(rb),u=f(rt);g.beginPath();g.moveTo(rb[b].x,rb[b].y);g.lineTo(rt[u].x,rt[u].y);g.stroke()});
const pr=SC.R?parts(SC.R):[],xL=W*.62,n=pr.length,y0=H/2-(n-1)*22;SC.hit=[];
pr.forEach((q,i)=>{const a3=q.k=='gelas'?[1,Ht,0]:(q.k=='gas'&&SC.B[0])?[SC.B[0].x,SC.B[0].y,SC.B[0].z]:q.k=='endapan'?[0,.08,0]:[.4,.5,.1];
const a=P(a3[0],a3[1],a3[2]),ly=y0+i*44,p=RM?1:cl((t-1.2-i*.15)/.6),on=q.k==ACT;if(p<=0)return;
const mx2=a.x+(xL-8-a.x)*p,my=a.y+(ly-a.y)*p;
g.strokeStyle=on?acc:ink;g.lineWidth=on?2.4:1.4;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(mx2,my);g.stroke();
g.fillStyle=acc;g.beginPath();g.arc(a.x,a.y,3.5,0,7);g.fill();
if(p>.9){g.globalAlpha=(p-.9)*10;g.fillStyle=on?acc:ink;g.font='600 12.5px system-ui,sans-serif';g.fillText(q.t,xL,ly+4);g.globalAlpha=1}
SC.hit.push({k:q.k,x:xL-4,y:ly-12,w:W-xL,h:26,ax:a.x,ay:a.y})});g.globalAlpha=1}
function scLoop(ts){scFrame(ts);if(SC.on)SC.raf=requestAnimationFrame(scLoop)}
function scOpen(){if(!CUR)return;SC.on=true;scBuild(CUR);SC.t0=performance.now();SC.last=0;$('bk').style.display='none';$('cam').classList.add('on');cancelAnimationFrame(SC.raf);SC.raf=requestAnimationFrame(scLoop)}
function scClose(){SC.on=false;cancelAnimationFrame(SC.raf);$('bk').style.display='';$('cam').classList.remove('on')}
const scAt=e=>{const b=$('cv').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,h=SC.hit.find(h=>(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)||Math.hypot(x-h.ax,y-h.ay)<14);if(h&&h.k!=ACT)setAct(h.k)};
$('cv').addEventListener('pointerdown',e=>{SC.drag=e.clientX;SC.mv=0});
$('cv').addEventListener('pointermove',e=>{if(SC.drag!=null){const dx=e.clientX-SC.drag;SC.az+=dx*.01;SC.mv+=Math.abs(dx);SC.drag=e.clientX}else scAt(e)});
['pointerup','pointercancel'].forEach(ev=>$('cv').addEventListener(ev,e=>{if(SC.drag!=null&&SC.mv<4)scAt(e);SC.drag=null}));
// 7. Mode inspeksi: label bagian gelas dan penjelasan interaktif.
let CUR=null,INS=false,ACT=null;
const HINT='Arahkan atau klik gelas, larutan, endapan, atau gelembung untuk melihat nama dan penjelasannya.';
function parts(R){const nm=a=>a.map(s=>plain(s.h)).join(', '),P=[];
P.push({k:'gelas',t:'Gelas kimia',ax:180,ay:70,ly:34,el:'#gl',i:'Wadah reaksi. Dindingnya bening sehingga perubahan warna, endapan, dan gelembung bisa diamati.'});
if(R.gas)P.push({k:'gas',t:'Gas '+nm(R.gasl),ax:115,ay:105,ly:84,el:'#bub',i:'Gelembung '+nm(R.gasl)+' terbentuk karena produk antara yang tidak stabil (asam atau basa lemah) terurai menjadi gas.'});
P.push({k:'larutan',t:'Larutan',ax:150,ay:145,ly:134,el:'#liq',i:(R.aql&&R.aql.length?'Fase cair berisi '+nm(R.aql)+', yang tetap terlarut karena garamnya larut.':'Fase cair berisi ion-ion yang tidak membentuk produk baru yang terpisah.')+(R.tint?' Warnanya berasal dari ion berwarna (Cu²⁺ atau Fe³⁺).':'')});
if(R.solids.length)P.push({k:'endapan',t:'Endapan '+plain(R.solids[0].h)+(R.solids.length>1?' dst.':''),ax:150,ay:216,ly:200,el:'#sed',i:R.solids.map(x=>plain(x.h)+' tidak larut sehingga memisah dari larutan dan jatuh ke dasar'+(MIN[x.c+'|'+x.a]?'. Di alam dikenal sebagai '+MIN[x.c+'|'+x.a]:'')).join('. ')+'.'});
return P}
function setAct(k){ACT=k;const P=CUR?parts(CUR):[];
document.querySelectorAll('#bk .hl').forEach(e=>e.classList.remove('hl'));
document.querySelectorAll('#lead [data-k]').forEach(g=>g.classList.toggle('on',g.dataset.k==k));
const a=P.find(p=>p.k==k);if(a)document.querySelector(a.el).classList.add('hl');
$('inf').innerHTML=a?'<b>'+a.t+'</b>. '+a.i:HINT}
function inspect(fresh){const g=$('lead'),bk=$('bk');g.innerHTML='';bk.classList.toggle('insp',INS);
document.querySelectorAll('#bk .hl').forEach(e=>e.classList.remove('hl'));
if(!INS&&SC.on)scClose();
if(!INS||!CUR){$('inf').hidden=true;return}
if(SC.on&&fresh)scBuild(CUR);
const P=parts(CUR);
g.innerHTML=P.map(p=>'<g data-k="'+p.k+'" tabindex="0" role="button" aria-label="'+p.t+'"><circle class="ld" cx="'+p.ax+'" cy="'+p.ay+'" r="4"/><polyline class="ln" points="'+p.ax+','+p.ay+' 205,'+p.ly+' 214,'+p.ly+'"/><text class="lt" x="219" y="'+(p.ly+4)+'">'+p.t+'</text></g>').join('');
if(fresh){bk.classList.add('fresh');setTimeout(()=>bk.classList.remove('fresh'),800)}
$('inf').hidden=false;setAct(P.some(p=>p.k==ACT)?ACT:null)}
const hit=e=>{if(!INS)return;const t=e.target,l=t.closest('[data-k]');let k=null;
if(l)k=l.dataset.k;else if(t.closest('#sed'))k='endapan';else if(t.closest('#bub'))k='gas';else if(t.id=='liq')k='larutan';else if(t.id=='gl')k='gelas';
if(k&&k!=ACT)setAct(k)};
['click','mouseover','focusin'].forEach(ev=>$('bk').addEventListener(ev,hit));
$('bk').addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.dataset&&e.target.dataset.k){e.preventDefault();setAct(e.target.dataset.k)}});
$('insp').onclick=()=>{INS=!INS;$('insp').setAttribute('aria-pressed',INS);$('insp').textContent='Mode inspeksi: '+(INS?'aktif':'mati');inspect(1);if(INS)scOpen()};
// 8. Rencana eksperimen dan pemetaan pasangan dari dokumen.
const DK={A:'NaCl',B:'Na2CO3',C:'NaHCO3',D:'MgSO4',E:'CaCl2',F:'Alum',G:'CaOH2',H:'HAc',I:'KCl'};
const DOCP=[['E','B','Endapan putih CaCO₃'],['E','C','Kasus batas: keruh lambat, mungkin ada gelembung CO₂'],['E','D','CaSO₄ putih, muncul lambat'],['E','F','CaSO₄ putih, muncul lambat'],['E','A','Tidak bereaksi'],['E','I','Tidak bereaksi'],['E','G','Tidak bereaksi'],['E','H','Tidak bereaksi'],['D','B','Endapan putih magnesium karbonat'],['D','C','Tidak bereaksi'],['D','G','Keruh putih Mg(OH)₂'],['D','A','Tidak bereaksi'],['F','G','Gumpalan gel Al(OH)₃'],['F','B','Gel Al(OH)₃ dan gelembung CO₂'],['F','C','Gel Al(OH)₃ dan gelembung CO₂'],['F','A','Tidak bereaksi'],['H','B','Gelembung CO₂'],['H','C','Gelembung CO₂'],['H','G','Terbentuk air (warna indikator kunyit)'],['B','G','Endapan putih CaCO₃']];
const lab=k=>k=='Alum'?'KAl(SO₄)₂ (tawas)':k=='HAc'?'CH₃COOH (cuka)':plain(comp(...CMP[k]).h);
function buildDoc(){PL=DOCP.map(([a,b,e])=>({k1:DK[a],k2:DK[b],e,R:run(DK[a],DK[b],1,.1,.1)}));
$('plan').innerHTML='<tr><th>No</th><th>Campuran</th><th>Prediksi web</th><th>Menurut dokumen</th><th>Hasil percobaan</th></tr>'+PL.map((p,i)=>'<tr><td>'+(i+1)+'</td><td>'+lab(p.k1)+' + '+lab(p.k2)+'</td><td>'+p.R.title.replace('Reaksi terjadi: terbentuk ','Bereaksi: ')+(p.R.cav.some(c=>/batas/.test(c))?' (batas model)':'')+'</td><td>'+p.e+'</td><td><button data-i="'+i+'" data-v="1">Sesuai</button> <button data-i="'+i+'" data-v="0">Tidak</button> <button data-i="'+i+'" data-v="o">Buka</button></td></tr>').join('')}
$('pm').onchange=buildPlan;
// 9. Kalkulator massa larutan dan bentuk hidrat.
const AM={Na:22.99,K:39.098,N:14.007,H:1.008,C:12.011,O:15.999,Cl:35.45,S:32.06,I:126.904,Ca:40.078,Mg:24.305,Ba:137.327,Cu:63.546,Fe:55.845,Ag:107.868,Al:26.982};
const FORMS={CaCl2:[['anhidrat',110.98],['dihidrat, CaCl₂·2H₂O',147.01]],MgSO4:[['heptahidrat, MgSO₄·7H₂O (garam Inggris)',246.47],['anhidrat',120.37]],CuSO4:[['pentahidrat, CuSO₄·5H₂O',249.69],['anhidrat',159.61]],FeCl3:[['heksahidrat, FeCl₃·6H₂O',270.30],['anhidrat',162.20]],Na2CO3:[['anhidrat (soda abu)',105.99],['dekahidrat, Na₂CO₃·10H₂O',286.14]],Alum:[['KAl(SO₄)₂·12H₂O (tawas)',474.39]]};
const opt=k=>(k=='Alum'||k=='HAc')?lab(k):lab(k)+' ('+CMP[k][2]+')';
$('kc').innerHTML=Object.keys(CMP).map(k=>'<option value="'+k+'">'+opt(k)+'</option>').join('');
function kform(){const f=FORMS[$('kc').value]||[];$('kf').innerHTML=f.map((x,i)=>'<option value="'+i+'">'+x[0]+'</option>').join('');$('kfw').style.display=f.length>1?'':'none';calc()}
function calc(){const k=$('kc').value,M=parseFloat($('km').value),V=parseFloat($('kv').value),f=FORMS[k],o=comp(...CMP[k]);
if(CMP[k][0]=='H'){$('kr').innerHTML='<b>'+lab(k)+'</b> berupa larutan cair, jadi tidak ditimbang. Siapkan dengan pengenceran dari larutan stok memakai C₁ × V₁ = C₂ × V₂, dan periksa konsentrasi stok pada labelnya.';return}
if(!(M>0&&V>0)){$('kr').textContent='Isi konsentrasi dan volume dengan angka lebih dari 0.';return}
const mr=f?f[+$('kf').value||0][1]:Object.entries(o.at).reduce((s,[e,n])=>s+AM[e]*n,0),g=M*V/1000*mr;
let s='Timbang <b>'+g.toFixed(2).replace('.',',')+' g</b> '+lab(k)+' (Mr = '+mr.toFixed(2).replace('.',',')+' g/mol), larutkan dalam sedikit akuades, lalu tambahkan akuades sampai volume akhir '+V+' mL.';
if(g<.05)s+='<div class="note">Massa ini terlalu kecil untuk timbangan berketelitian 0,01 g. Buat larutan yang lebih pekat lalu encerkan.</div>';
if(k=='CaOH2')s+='<div class="note">Ca(OH)₂ hanya larut sekitar 0,02 M. Untuk percobaan, pakai air kapur jenuh bagian bening.</div>';
if(k=='CaCl2')s+='<div class="note">Larutkan CaCl₂ pelan-pelan karena larutannya menjadi hangat.</div>';
if(M>1)s+='<div class="note">Konsentrasi di atas 1 M kemungkinan melebihi kelarutan atau tidak aman untuk percobaan sederhana.</div>';
$('kr').innerHTML=s+'<div style="margin-top:6px;color:var(--mute);font-size:.86rem">Massa molar dihitung dari massa atom standar. Cocokkan dengan label kemasan bahan.</div>'}
$('kc').onchange=kform;$('kf').onchange=calc;$('km').oninput=calc;$('kv').oninput=calc;kform();
// 10. Tampilan endapan, indikator kunyit, salin data, dan event UI.
const APP={'Ca|CO3':['putih','serbuk halus','keruh seperti susu dan langsung muncul'],'Ca|SO4':['putih','kristal halus','muncul lambat, larutan bisa tampak bening beberapa menit'],'Ba|SO4':['putih','serbuk sangat halus','keruh putih seketika'],'Ba|CO3':['putih','serbuk halus','langsung muncul'],'Mg|CO3':['putih','serbuk halus','keruh putih'],'Mg|OH':['putih','gel','keruh putih seperti gelatin'],'Ca|OH':['putih','serbuk halus','sedikit larut'],'Al|OH':['putih','gel','gumpalan bening seperti gel'],'Fe|OH':['cokelat kemerahan','gel','gumpalan warna karat'],'Cu|OH':['biru muda','gel','gumpalan biru'],'Cu|CO3':['biru kehijauan','serbuk halus','endapan biru kehijauan'],'Ag|Cl':['putih','dadih (menggumpal seperti keju)','menggelap bila terkena cahaya'],'Ag|I':['kuning pucat','dadih (menggumpal)','langsung menggumpal'],'Ag|CO3':['kuning pucat','serbuk halus','kuning keputihan']};
const texOf=R=>{const a=R.app&&R.app[1]||'';return /gel/.test(a)?{n:24,y0:130,dy:85,r0:5,dr:4,o:.65}:/dadih/.test(a)?{n:20,y0:200,dy:18,r0:4,dr:3,o:1}:/kristal/.test(a)?{n:40,y0:204,dy:16,r0:2.5,dr:2,o:1}:{n:60,y0:205,dy:15,r0:1.6,dr:1.5,o:1}};
const BASIC=['NaOH','KOH','CaOH2','Na2CO3','K2CO3'];
function kunyit(){if(!$('kun').checked)return;const a=$('sa').value,b=$('sb').value;
const sw=k=>{const bs=BASIC.includes(k),wk=k=='NaHCO3';return '<span class="dot" style="background:'+(bs?'#9a4a1c':wk?'#d9871a':'#e3b623')+'"></span>'+lab(k)+': '+(bs?'merah kecokelatan (basa)':wk?'kuning agak kemerahan (basa lemah)':'kuning (asam atau netral)')};
const ab=(CMP[a][0]=='H')!=(CMP[b][0]=='H')&&(BASIC.includes(a)||BASIC.includes(b));
$('extra').insertAdjacentHTML('beforeend','<div class="geo"><b>Indikator kunyit</b><br>'+sw(a)+'<br>'+sw(b)+(ab?'<br>Pasangan asam dan basa: teteskan asam sedikit demi sedikit sampai warna kembali kuning. Itu tanda basa sudah habis dinetralkan.':'')+'</div>')}
$('blk').onchange=()=>$('bk').classList.toggle('dark',$('blk').checked);
$('safe').onchange=buildPlan;
function copyText(t,el){try{navigator.clipboard.writeText(t).then(()=>el.textContent='Tersalin',()=>el.textContent='Salin diblokir browser')}catch(e){el.textContent='Salin tidak didukung'}}
$('cpplan').onclick=()=>copyText(PL.map((p,i)=>(i+1)+'. '+plain(comp(...CMP[p.k1]).h)+' + '+plain(comp(...CMP[p.k2]).h)+' → '+p.R.title).join('\n'),$('cpplan'));
$('cplog').onclick=()=>copyText('campuran,prediksi,hasil\n'+LOG.map(x=>x.a+' + '+x.b+','+x.p+','+(x.ok?'sesuai':'tidak sesuai')).join('\n'),$('cplog'));
// 11. Inisialisasi halaman dan prediksi awal.
(()=>{let s='';for(let i=0;i<26;i++)s+='<circle class="pt" cx="'+(105+Math.random()*110)+'" cy="'+(256+Math.random()*16)+'" r="'+(2.5+Math.random()*2.5)+'" fill="#fff" stroke="var(--line)" stroke-width=".8" style="animation-delay:'+(Math.random()*.9)+'s"/>';$('hp').innerHTML=s})();
buildPlan();
nextQ();
$('sa').value='CaCl2';$('sb').value='Na2CO3';renderLog();mix();

