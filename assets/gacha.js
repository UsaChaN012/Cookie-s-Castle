/* กาชาทิพย์ + คำนวณคริสตัลรายวัน  (ใช้ $, esc, frame, T, st จาก index.html) */
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{say('บันทึกลงเครื่องไม่ได้ เบราว์เซอร์นี้ปิดการเก็บข้อมูลหรือพื้นที่เต็ม');return false}}};
const nf=n=>(+n).toLocaleString('en-US',{maximumFractionDigits:2});
const GEM='<svg class="cry" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10l5 7-10 13L2 9z" fill="#35b8e8"/><path d="M7 2l5 7 5-7zM2 9h10L7 2z" fill="#9be6ff"/><path d="M12 9h10L12 22z" fill="#1888c4"/></svg>';
let sayT;function say(m,undo){document.querySelector('.say')?.remove();const d=document.createElement('div');d.className='say';d.setAttribute('role','status');d.textContent=m;
 if(undo){const b=document.createElement('button');b.textContent='เลิกทำ';b.onclick=()=>{undo();d.remove()};d.append(b)}document.body.append(d);clearTimeout(sayT);sayT=setTimeout(()=>d.remove(),undo?8000:4000)}
const tile=(t,x='',cls='')=>`<button class="it ${cls}" data-tr="${t.id}"${x}>${frame(t)}<span>${esc(t.n)}</span></button>`;

/* ================= กาชา ================= */
const S=DB.site, POOL=DB.treasures.filter(t=>t.r>0);
const PW=t=>t.c.includes('owned_effects');
/* เลือกเพิ่มอัตราได้: ระดับ S จากหีบสมบัติระดับสูงสุด ที่ไม่ใช่ POWER+ */
const CAN=POOL.filter(t=>t.g=='S'&&t.s=='chest'&&t.t=='n'&&!PW(t));
const G0=()=>({pick:[],spent:0,n:0,got:{},last:[]});
let G=(g=>{const o={...G0(),...g};o.pick=(Array.isArray(o.pick)?o.pick:[]).filter(i=>CAN.some(t=>t.id==i)).slice(0,3);o.last=(Array.isArray(o.last)?o.last:[]).filter(i=>T[i]);o.got=Object.fromEntries(Object.entries(o.got||{}).filter(([i,n])=>T[i]&&n>0));o.spent=+o.spent||0;o.n=+o.n||0;return o})(LS.get('crc.gacha',{}));
let gview='last',fresh=false;
const wt=t=>t.r*(G.pick.includes(t.id)?S.up:1);
function one(a){let s=0;for(const t of a)s+=wt(t);let x=Math.random()*s;for(const t of a)if((x-=wt(t))<0)return t;return a.at(-1)}
/* ชุด 7 ชิ้น: สุ่มตามอัตรา 7 ครั้ง ถ้า S ไม่ถึงจำนวนการันตี เปลี่ยนชิ้นที่ไม่ใช่ S เป็นการสุ่มเฉพาะ S จนครบ */
function seven(){const o=Array.from({length:7},()=>one(POOL)),s=POOL.filter(t=>t.g=='S');
  while(s.length&&o.filter(t=>t.g=='S').length<Math.min(S.g,7)){const r=o.map((t,i)=>t.g=='S'?-1:i).filter(i=>i>=0);o[r[Math.random()*r.length|0]]=one(s)}return o}
const cost=n=>Math.floor(n/7)*S.c7+n%7*S.c1;
const pull=n=>{const o=[];while(n>=7){o.push(...seven());n-=7}while(n--)o.push(one(POOL));return o};
function drawN(n){const r=pull(n);G.last=r.map(t=>t.id);G.spent+=cost(n);G.n+=n;for(const t of r)G.got[t.id]=(G.got[t.id]||0)+1;gview='last';fresh=true;LS.set('crc.gacha',G);gRes();
  const y=$('#gr').getBoundingClientRect();if(y.top>innerHeight*.72)$('.dr').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
const pct=(t,s=POOL.reduce((a,x)=>a+wt(x),0))=>(wt(t)/s*100).toFixed(2)+'%';
function gacha(){
  $('#main').innerHTML=`<div class="gm"><section class="pn"><div class="hd"><h2>เลือกสมบัติเพิ่มอัตรา ${nf(S.up)} เท่า</h2>${G.pick.length?'<button class="btn l" data-ga="unpick">ล้างที่เลือก</button>':''}</div>
   <p class="sub">เลือกได้สูงสุด 3 ชิ้น เฉพาะระดับ S จากหีบสมบัติระดับสูงสุดที่ไม่ใช่ POWER+</p><div class="slots">${[0,1,2].map(i=>{const t=T[G.pick[i]];return `<button class="slot" data-ga="pick">${t?`${frame(t)}<b>${esc(t.n)}</b><small>โอกาส ${pct(t)}</small>`:'<span class="em">+</span><b>เลือกสมบัติ</b>'}</button>`}).join('')}</div></section>
  <section class="pn dr"><h2>หีบสมบัติระดับสูงสุด</h2><p class="sub">ทุก 7 ชิ้น (${nf(S.c7)} คริสตัล) การันตีระดับ S อย่างน้อย ${S.g} ชิ้น</p>
   <div class="draws">${[1,7,50,100].map(n=>`<button data-draw="${n}">${n} ชิ้น<span class="num">${GEM}${nf(cost(n))}</span></button>`).join('')}</div>
   <dl class="sums num" id="gs" aria-live="polite"></dl></section></div>
  <section class="pn" id="gr"></section>
  <details class="pn rt"><summary>อัตราสุ่มของสมบัติทั้ง ${POOL.length} ชิ้น</summary>
   <p class="sub">อ้างอิง <a href="https://cookierun.zendesk.com/hc/ko/articles/28813434627993" target="_blank" rel="noopener">ประกาศอัตราสุ่มทางการของคุกกี้รันคลาสสิค</a> สมบัติที่เลือกคิดเป็น ${nf(S.up)} เท่าของอัตราในตาราง ตัวเลขทางการปัดเศษไว้ ผลรวมจึงไม่ใช่ 100% พอดี ระบบปรับตามสัดส่วนให้ครบ 100% ตอนสุ่ม</p>
   <ul class="rts">${[...POOL].sort((a,b)=>G.pick.includes(b.id)-G.pick.includes(a.id)||(b.g=='S')-(a.g=='S')||b.r-a.r).map(t=>`<li class="${G.pick.includes(t.id)?'up':''}"><span>${esc(t.n)} (${t.g})</span><span class="num">${(+wt(t).toFixed(3))}%</span></li>`).join('')}</ul></details>`;
  gRes();
}
function gRes(){
  const E=Object.entries(G.got),s=E.reduce((a,[i,n])=>a+(T[i].g=='S'?n:0),0),pk=G.pick.reduce((a,i)=>a+(G.got[i]||0),0);
  $('#gs').innerHTML=`<div><dt>ใช้คริสตัลไป</dt><dd>${GEM}${nf(G.spent)}</dd></div><div><dt>เปิดแล้ว</dt><dd>${nf(G.n)} ชิ้น</dd></div><div><dt>ระดับ S</dt><dd>${nf(s)} ชิ้น${G.n?` (${(s/G.n*100).toFixed(1)}%)`:''}</dd></div>${G.pick.length?`<div><dt>ชิ้นที่เลือก</dt><dd>${nf(pk)} ชิ้น</dd></div>`:''}`;
  const all=E.map(([i,n])=>[T[i],n]).sort((a,b)=>G.pick.includes(b[0].id)-G.pick.includes(a[0].id)||(b[0].g=='S')-(a[0].g=='S')||b[1]-a[1]);
  $('#gr').innerHTML=`<div class="hd"><div class="seg"><button data-gview="last" aria-pressed="${gview=='last'}">ครั้งล่าสุด</button><button data-gview="all" aria-pressed="${gview=='all'}">สะสมทั้งหมด</button></div><button class="btn l" data-ga="reset"${G.n?'':' disabled'}>ล้างค่าการสุ่ม</button></div>
  ${!G.n?'<p class="emp">กดจำนวนที่ต้องการเปิดด้านบน ผลการสุ่มจะแสดงตรงนี้</p>':gview=='last'?`<div class="res${fresh?' pop':''}">${G.last.map((i,k)=>tile(T[i],` style="--i:${Math.min(k,40)}"`,G.pick.includes(i)?'pk':'')).join('')}</div>`:`<p class="sub">ได้ ${all.length} จาก ${POOL.length} แบบ</p><div class="res">${all.map(([t,n])=>tile(t,'',G.pick.includes(t.id)?'pk':'').replace(/<\/button>$/,`<span class="ct num">×${nf(n)}</span></button>`)).join('')}</div>`}`;
  fresh=false;
}

/* ================= หน้าต่างเลือกสมบัติ (ใช้ทั้งสองระบบ) ================= */
let PK=null;
function picker(o){PK=o;const d=$('#dlg');d.className='pk';d.innerHTML=`<div class="ph"><h2 id="dt">${o.title}</h2><input id="pq" type="search" autocomplete="off" placeholder="ค้นหาชื่อหรือความสามารถ" aria-label="ค้นหาสมบัติ"><button class="x" data-x aria-label="ปิด">×</button></div><div class="pg" id="pg"></div><div class="pf"><span id="pn" role="status"></span><button class="btn" data-x>เสร็จสิ้น</button></div>`;pgrid('');if(!d.open)d.showModal();d.scrollTop=0;$('#pq').focus()}
function pgrid(q){const w=q.split(/\s+/),a=PK.list.filter(t=>w.every(x=>t.q.includes(norm(x))));
  $('#pg').innerHTML=a.map(t=>`<button data-pk="${t.id}" aria-pressed="${PK.has(t.id)}"${!PK.has(t.id)&&PK.full()?' aria-disabled="true"':''} title="${esc(t.e.join('\n'))}">${frame(t)}<span>${esc(t.n)}</span>${PK.note?`<small>${PK.note(t)}</small>`:''}</button>`).join('')||'<p class="emp" style="grid-column:1/-1">ไม่พบสมบัติที่ค้นหา</p>';$('#pn').textContent=PK.count()}

/* ================= คริสตัลรายวัน ================= */
const p2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const okDay=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&ymd(dt(s))==s;
const tf=(d,o)=>d.toLocaleDateString('th-TH-u-ca-gregory',o);
const CR=DB.treasures.filter(t=>t.cr),amt=(t,lv)=>Array.isArray(t.cr.a)?t.cr.a[lv]:t.cr.a,ended=t=>t.cr.x&&t.cr.x<ymd(new Date);
const int=v=>{v=String(v??'').replace(/[,\s]/g,'');return /^\d{1,9}$/.test(v)?+v:null};
/* days[วัน] = {m:'bal',b:ยอดล่าสุด,b0?:ยอดตั้งต้น,sp:ใช้ไป} หรือ {m:'tr',tr:{รหัส:[ครั้ง,จำนวนต่อครั้ง]},sp} */
function clean(x){const o={days:{},mine:[]};if(!x||typeof x!='object')return o;
  for(const[k,v]of Object.entries(x.days||{})){if(!okDay(k)||!v)continue;const sp=int(v.sp)||0;
    if(v.m=='bal'&&int(v.b)!=null){o.days[k]={m:'bal',b:int(v.b),sp};if(int(v.b0)!=null)o.days[k].b0=int(v.b0)}
    else if(v.m=='tr'&&v.tr){const tr={};for(const[i,c]of Object.entries(v.tr))if(/^\w+$/.test(i)&&Array.isArray(c)&&int(c[0])&&int(c[1]))tr[i]=[int(c[0]),int(c[1])];o.days[k]={m:'tr',tr,sp}}}
  for(const m of Array.isArray(x.mine)?x.mine:[])if(T[m?.id]?.cr&&!o.mine.some(z=>z.id==m.id))o.mine.push({id:m.id,n:Math.max(1,int(m.n)||1),lv:Math.min(9,int(m.lv)??9)});
  return o}
let K=clean(LS.get('crc.crystal',null)),F=null,V={p:'week',o:0};
const saveK=()=>LS.set('crc.crystal',K);
const trSum=tr=>Object.values(tr).reduce((a,c)=>a+c[0]*c[1],0);
/* ยอดสะสมเดินตามวันที่: วันที่บันทึกด้วยสมบัติจะบวกเข้ายอด เพื่อไม่ให้วันถัดไปนับซ้ำ */
function calc(days=K.days){let R=null;return Object.keys(days).sort().map(d=>{const x=days[d],base=R;let g;
  if(x.m=='tr'){g=trSum(x.tr);if(R!=null)R=Math.max(0,R+g-x.sp)}else{const b=R??x.b0??x.b;g=x.b-b+x.sp;R=x.b}return{d,x,g,base,first:base==null&&x.m=='bal',bal:R}})}
const before=d=>{let r=null;for(const c of calc())if(c.d<d&&c.bal!=null)r=c;return r};
function form(d=ymd(new Date),m){const x=K.days[d],p=before(d);F={d,m:m||x?.m||F?.m||'bal',b:x?.m=='bal'?x.b:'',b0:x?.b0??'',sp:x?.sp||'',tr:{},had:!!x};
  if(x?.m=='tr')for(const[i,c]of Object.entries(x.tr)){F.tr[i]=c[0];if(T[i]?.cr&&!K.mine.some(z=>z.id==i))K.mine.push({id:i,n:c[0],lv:9})}F.p=p}
const exp=(z,t=T[z.id])=>ended(t)?0:z.n*amt(t,z.lv)*t.cr.p[z.lv]/100/(t.cr.d?7:1);
function crystal(){
  if(!F)form();const td=ymd(new Date);
  $('#main').innerHTML=`<dl class="kp num" id="kp"></dl><section class="pn"><div class="hd"><h2>บันทึกคริสตัล</h2><div class="seg"><button data-fm="bal" aria-pressed="${F.m=='bal'}">จากยอดคริสตัล</button><button data-fm="tr" aria-pressed="${F.m=='tr'}">จากสมบัติ</button></div></div>
  <form class="fm" id="cf" novalidate><div class="fs"><label class="fd">วันที่<input type="date" id="fd" value="${F.d}" max="${td}" required></label>
  ${F.m=='bal'?`${F.p?'':`<label class="fd">ยอดก่อนรับคริสตัลวันนี้<input id="fb0" inputmode="numeric" autocomplete="off" value="${F.b0}"><small>ใช้เป็นยอดตั้งต้น เว้นว่างได้ถ้าเริ่มนับจากพรุ่งนี้</small></label>`}<label class="fd">คริสตัลที่มีตอนนี้<input id="fb" inputmode="numeric" autocomplete="off" value="${F.b}"><small>${F.p?`ยอดครั้งก่อน ${nf(F.p.bal)} (${tf(dt(F.p.d),{day:'numeric',month:'short'})})`:'ดูจากมุมบนของหน้าจอในเกม'}</small></label>`:''}
  <label class="fd">คริสตัลที่ใช้ไป (ถ้ามี)<input id="fsp" inputmode="numeric" autocomplete="off" value="${F.sp}"><small>${F.p?'นับตั้งแต่บันทึกครั้งก่อน':'เฉพาะของวันนี้'}</small></label></div>
  ${F.m=='tr'?`<ul class="own" id="own"></ul><div><button type="button" class="btn l" data-ga="addcr">เพิ่มสมบัติที่ให้คริสตัล</button></div>`:''}
  <div class="eq num" id="eq" role="status"></div><div><button class="btn">${F.had?'บันทึกทับของเดิม':'บันทึก'}</button></div></form></section>
  <section class="pn" id="hist"></section>
  <section class="pn"><div class="hd"><div><h2>ข้อมูลในเครื่องนี้</h2><p class="sub">ข้อมูลเก็บในเบราว์เซอร์ของเครื่องนี้เท่านั้น ถ้าล้างข้อมูลเบราว์เซอร์หรือเปลี่ยนเครื่องจะหายไป ควรสำรองไว้</p></div><div class="row"><button class="btn l" data-ga="export">สำรองข้อมูล</button><button class="btn l" data-ga="import">นำเข้าข้อมูล</button><button class="btn l" data-ga="wipe">ล้างทั้งหมด</button></div></div><input type="file" id="imp" accept=".json,application/json" hidden></section>`;
  if(F.m=='tr')own();eq();hist();
}
function own(){$('#own').innerHTML=K.mine.map(z=>{const t=T[z.id];return `<li data-own="${z.id}">${frame(t)}<p>${esc(t.n)}<small>ครั้งละ ${amt(t,z.lv)} คริสตัล โอกาส ${t.cr.p[z.lv]}%${t.cr.d?' ทุกวันพุธ':''}${ended(t)?' (หมดช่วงให้คริสตัลแล้ว)':''}</small></p>
  <label>จำนวนที่มี<input data-o="n" inputmode="numeric" value="${z.n}"></label><label>อัปเกรด<select data-o="lv">${t.cr.p.map((_,i)=>`<option value="${i}"${i==z.lv?' selected':''}>+${i}</option>`).join('')}</select></label>
  <label>ให้คริสตัลวันนี้ (ชิ้น)<span class="stp"><button type="button" data-st="-1" aria-label="ลด">−</button><input data-o="t" inputmode="numeric" value="${F.tr[z.id]||0}"><button type="button" data-st="1" aria-label="เพิ่ม">+</button></span></label>
  <button type="button" class="rm" data-rm aria-label="เอา ${esc(t.n)} ออก">×</button></li>`}).join('')||'<li style="display:block;border:0" class="emp">เพิ่มสมบัติ POWER+ ที่มี แล้วกรอกว่าวันนี้ชิ้นไหนให้คริสตัลบ้าง รายการจะจำไว้ใช้วันถัดไป</li>'}
/* อ่านฟอร์ม -> {day, err, html} */
function read(){
  const sp0=$('#fsp').value.trim(),sp=sp0?int(sp0):0,num='กรอกเป็นตัวเลขจำนวนเต็ม';
  if(!okDay(F.d)||F.d>ymd(new Date))return{err:'เลือกวันที่ไม่เกินวันนี้'};
  if(sp==null)return{err:'คริสตัลที่ใช้ไป: '+num};
  if(F.m=='tr'){const tr={};for(const z of K.mine){const n=F.tr[z.id]|0;if(n)tr[z.id]=[n,amt(T[z.id],z.lv)]}
    const g=trSum(tr),av=K.mine.reduce((a,z)=>a+exp(z),0);
    return{day:{m:'tr',tr,sp},html:`วันนี้ได้ <b>${GEM}${nf(g)}</b>${K.mine.length?`<br>จากสมบัติที่มี เฉลี่ยวันละ ${nf(av)} สัปดาห์ละ ${nf(av*7)} เดือนละ ${nf(av*30)} คริสตัล`:''}`,err:Object.keys(tr).length?'':'กรอกจำนวนสมบัติที่ให้คริสตัลวันนี้',soft:1}}
  const b=int($('#fb').value);if($('#fb').value.trim()==='')return{err:'กรอกคริสตัลที่มีตอนนี้',soft:1,html:'กรอกยอดคริสตัล ระบบจะลบกับยอดครั้งก่อนให้'};if(b==null)return{err:'คริสตัลที่มีตอนนี้: '+num};
  let base,day={m:'bal',b,sp};
  if(F.p)base=F.p.bal;else{const v=$('#fb0').value.trim(),z=v?int(v):b;if(z==null)return{err:'ยอดก่อนรับคริสตัล: '+num};base=z;day.b0=z}
  const g=b-base+sp;if(g<0)return{err:`ยอดน้อยกว่าครั้งก่อน ${nf(base-b)} คริสตัล ถ้าใช้คริสตัลไป ให้กรอกช่อง "คริสตัลที่ใช้ไป" อย่างน้อย ${nf(base-b)}`};
  return{day,html:`${nf(b)} − ${nf(base)}${sp?` + ใช้ไป ${nf(sp)}`:''} = ได้ <b>${GEM}${nf(g)}</b>`}
}
function eq(){const r=read(),e=$('#eq');e.className='eq num'+(r.err&&!r.soft?' bad':'');e.innerHTML=r.err&&!r.soft?esc(r.err):r.html}
const mon=d=>{const x=new Date(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return x};
function range(p,o){const n=new Date;n.setHours(0,0,0,0);if(p=='week'){const a=mon(n);a.setDate(a.getDate()+7*o);const b=new Date(a);b.setDate(b.getDate()+6);return[a,b]}return[new Date(n.getFullYear(),n.getMonth()+o,1),new Date(n.getFullYear(),n.getMonth()+o+1,0)]}
const sumIn=(c,[a,b])=>{a=ymd(a);b=ymd(b);return c.reduce((s,x)=>s+(x.d>=a&&x.d<=b?x.g:0),0)};
function hist(){
  const c=calc(),by=Object.fromEntries(c.map(x=>[x.d,x])),td=ymd(new Date),all=c.reduce((s,x)=>s+x.g,0),long={weekday:'short',day:'numeric',month:'short',...(V.p=='all'?{year:'numeric'}:{})};
  $('#kp').innerHTML=[['วันนี้',by[td]?.g||0],['สัปดาห์นี้',sumIn(c,range('week',0))],['เดือนนี้',sumIn(c,range('month',0))],['ได้รับทั้งหมด',all]].map(x=>`<div><dt>${x[0]}</dt><dd>${GEM}${nf(x[1])}</dd></div>`).join('');
  let bars,rows,ttl,sum;const seg=[['week','รายสัปดาห์'],['month','รายเดือน'],['all','ทั้งหมด']];
  if(V.p=='all'){const m={};c.forEach(x=>m[x.d.slice(0,7)]=(m[x.d.slice(0,7)]||0)+x.g);bars=Object.keys(m).sort().slice(-12).map(k=>[tf(dt(k+'-01'),{month:'short',year:'2-digit'}),m[k]]);rows=c;ttl='ทุกวันที่บันทึก';sum=all}
  else{const[a,b]=range(V.p,V.o);bars=[];for(let d=new Date(a);d<=b;d.setDate(d.getDate()+1)){const k=ymd(d);bars.push([V.p=='week'?tf(d,{weekday:'short'}):(d.getDate()==1||d.getDate()%5==0?d.getDate():''),by[k]?.g||0,tf(d,{day:'numeric',month:'short'})])}
    rows=c.filter(x=>x.d>=ymd(a)&&x.d<=ymd(b));sum=sumIn(c,[a,b]);ttl=V.p=='month'?tf(a,{month:'long',year:'numeric'}):tf(a,{day:'numeric',month:'short'})+' – '+tf(b,{day:'numeric',month:'short',year:'numeric'})}
  const mx=Math.max(1,...bars.map(b=>b[1])),dn=bars.length>12;
  $('#hist').innerHTML=`<div class="hd"><h2>คริสตัลที่ได้รับ</h2><div class="seg">${seg.map(s=>`<button data-vp="${s[0]}" aria-pressed="${V.p==s[0]}">${s[1]}</button>`).join('')}</div></div>
  <div class="hd" style="margin-top:10px"><div class="pr">${V.p=='all'?ttl:`<button data-vo="-1" aria-label="ก่อนหน้า">‹</button><span>${ttl}</span><button data-vo="1" aria-label="ถัดไป"${V.o>=0?' disabled':''}>›</button>`}</div><div class="num">รวม <b style="font-weight:600;font-size:20px">${GEM}${nf(sum)}</b></div></div>
  ${!c.length?'<p class="emp">ยังไม่มีบันทึก เริ่มจากกรอกยอดคริสตัลด้านบน</p>':`<div class="bars${dn?' d':''}" aria-hidden="true">${bars.map(b=>`<div title="${b[2]||b[0]}: ${nf(b[1])} คริสตัล">${b[1]>0&&!dn?nf(b[1]):''}<i style="height:${b[1]>0?Math.max(2,b[1]/mx*84):0}%"></i></div>`).join('')}</div><div class="axl" aria-hidden="true">${bars.map(b=>`<span>${b[0]}</span>`).join('')}</div>
  ${rows.length?`<table class="tb"><thead><tr><th>วันที่</th><th class="r">ได้รับ</th><th class="r">ใช้ไป</th><th class="r">ยอดคงเหลือ</th><th></th></tr></thead><tbody>${[...rows].reverse().map(x=>`<tr><td>${tf(dt(x.d),long)}${x.first&&x.g==0?'<br><small>ยอดตั้งต้น</small>':x.x.m=='tr'?'<br><small>จากสมบัติ</small>':''}${x.g<0?'<br><small style="color:#a32a10">ยอดไม่ต่อเนื่อง กดแก้ไขเพื่อใส่จำนวนที่ใช้ไป</small>':''}</td><td class="r"><b style="font-weight:600">${x.g>0?'+':''}${nf(x.g)}</b></td><td class="r">${x.x.sp?nf(x.x.sp):'–'}</td><td class="r">${x.bal!=null?nf(x.bal):'–'}</td><td class="r"><button data-ed="${x.d}">แก้ไข</button><button data-dl="${x.d}">ลบ</button></td></tr>`).join('')}</tbody></table>`:'<p class="emp">ช่วงนี้ยังไม่มีบันทึก</p>'}`}`;
}

/* ================= เหตุการณ์ ================= */
const GV=[['gacha','กาชาทิพย์'],['crystal','คำนวณคริสตัลรายวัน']];
const gTools=()=>`<div class="row"><div class="seg av">${GV.map(v=>`<button data-k="gv" data-v="${v[0]}" aria-pressed="${st.gv==v[0]}">${v[1]}</button>`).join('')}</div></div>`;
const gBody=()=>st.gv=='crystal'?crystal():gacha();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
  if(s.draw)drawN(+s.draw);
  else if(s.gview){gview=s.gview;gRes();$(`[data-gview=${gview}]`).focus()}
  else if(s.ga=='pick')picker({title:'เลือกสมบัติเพิ่มอัตรา',list:CAN,has:i=>G.pick.includes(i),full:()=>G.pick.length>=3,count:()=>`เลือกแล้ว ${G.pick.length} จาก 3 ชิ้น`,tog(i){if(G.pick.includes(i))G.pick=G.pick.filter(x=>x!=i);else if(G.pick.length<3)G.pick.push(i);else return;LS.set('crc.gacha',G)},done:gacha});
  else if(s.ga=='unpick'){const o=G.pick;G.pick=[];LS.set('crc.gacha',G);gacha();say('ล้างสมบัติที่เลือกแล้ว',()=>{G.pick=o;LS.set('crc.gacha',G);if(st.tab=='gacha')gBody()})}
  else if(s.ga=='reset'){const o=G;G={...G0(),pick:o.pick};LS.set('crc.gacha',G);gRes();say('ล้างค่าการสุ่มแล้ว',()=>{G={...o,pick:G.pick};LS.set('crc.gacha',G);if(st.tab=='gacha')gBody()})}
  else if(s.ga=='addcr')picker({title:'สมบัติ POWER+ ที่ให้คริสตัล',list:[...CR].sort((a,b)=>!!ended(a)-!!ended(b)||a.s.localeCompare(b.s)),has:i=>K.mine.some(z=>z.id==i),full:()=>false,count:()=>`เลือกแล้ว ${K.mine.length} แบบ`,note:t=>ended(t)?'หมดช่วงแล้ว':`ครั้งละ ${Array.isArray(t.cr.a)?t.cr.a[0]+'–'+t.cr.a[9]:t.cr.a}`,tog(i){if(this.has(i)){K.mine=K.mine.filter(z=>z.id!=i);delete F.tr[i]}else K.mine.push({id:i,n:1,lv:9});saveK()},done(){own();eq()}});
  else if(s.pk){PK.tog(s.pk);const y=$('#dlg').scrollTop;pgrid($('#pq').value.trim());$('#dlg').scrollTop=y;$(`[data-pk="${s.pk}"]`)?.focus({preventScroll:true})}
  else if(s.fm){form(F.d,s.fm);crystal();$(`[data-fm=${s.fm}]`).focus()}
  else if(s.st){const li=b.closest('li'),i=li.querySelector('[data-o=t]');i.value=Math.max(0,(int(i.value)||0)+ +s.st);i.dispatchEvent(new Event('input',{bubbles:true}))}
  else if('rm'in s){const i=b.closest('li').dataset.own,o=[...K.mine],n=F.tr[i];K.mine=K.mine.filter(z=>z.id!=i);delete F.tr[i];saveK();own();eq();say('เอาสมบัติออกแล้ว',()=>{K.mine=o;if(n)F.tr[i]=n;saveK();if($('#own')){own();eq()}})}
  else if(s.vp){V={p:s.vp,o:0};hist();$(`[data-vp=${s.vp}]`).focus()}
  else if(s.vo){V.o+=+s.vo;hist();$(`[data-vo="${s.vo}"]:not(:disabled)`)?.focus()}
  else if(s.ed){form(s.ed);crystal();$('#cf').scrollIntoView({block:'center'});($('#fb')||$('#fsp')).focus({preventScroll:true})}
  else if(s.dl){const d=s.dl,o=K.days[d];delete K.days[d];saveK();form(F.d);crystal();say('ลบบันทึกแล้ว',()=>{K.days[d]=o;saveK();form(F.d);if($('#cf'))crystal()})}
  else if(s.ga=='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(K)],{type:'application/json'}));a.download=`crystal-${ymd(new Date)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
  else if(s.ga=='import')$('#imp').click();
  else if(s.ga=='wipe'){const o=K;if(!Object.keys(o.days).length&&!o.mine.length)return say('ยังไม่มีข้อมูลให้ล้าง');K=clean(null);F=null;saveK();crystal();say('ล้างข้อมูลคริสตัลแล้ว',()=>{K=o;F=null;saveK();if($('#cf'))crystal()})}
});
document.addEventListener('input',e=>{const i=e.target;if(i.id=='pq')return pgrid(i.value.trim());if(!i.closest('#cf'))return;
  const li=i.closest('[data-own]');if(li){const z=K.mine.find(z=>z.id==li.dataset.own),v=int(i.value);
    if(i.dataset.o=='n'){z.n=Math.max(1,v||1);if((F.tr[z.id]|0)>z.n){F.tr[z.id]=z.n;li.querySelector('[data-o=t]').value=z.n}saveK()}
    else if(i.dataset.o=='t'){F.tr[z.id]=v||0;if(v>z.n){z.n=v;li.querySelector('[data-o=n]').value=v;saveK()}}
    else if(i.dataset.o=='lv'){z.lv=+i.value;saveK();own();$(`[data-own="${z.id}"] select`).focus()}}
  if(i.id!='fd')eq()});
document.addEventListener('change',e=>{const i=e.target;
  if(i.id=='fd'){if(okDay(i.value)&&i.value<=ymd(new Date)){form(i.value,F.m);crystal();$('#fd').focus()}else{F.d=i.value;eq()}}
  else if(i.id=='imp'&&i.files[0])i.files[0].text().then(t=>{let x;try{x=clean(JSON.parse(t))}catch{}if(!x||!Object.keys(x.days).length&&!x.mine.length)return say('ไฟล์นี้ไม่ใช่ข้อมูลสำรองคริสตัล');const o=K;K=x;F=null;saveK();crystal();say(`นำเข้าแล้ว ${Object.keys(x.days).length} วัน`,()=>{K=o;F=null;saveK();if($('#cf'))crystal()})})});
document.addEventListener('submit',e=>{if(e.target.id!='cf')return;e.preventDefault();const r=read();if(r.err){const q=$('#eq');q.className='eq num bad';q.textContent=r.err;return}
  K.days[F.d]=r.day;if(!saveK())return;const g=calc().find(c=>c.d==F.d).g;form(F.d,F.m);V.o=V.p=='all'?0:V.o;crystal();say(`บันทึกแล้ว ได้ ${nf(g)} คริสตัล`)});
$('#dlg').addEventListener('close',()=>{$('#dlg').className='';if(PK){const p=PK;PK=null;p.done()}});
/* เปิดหลายแท็บพร้อมกัน: ใช้ข้อมูลล่าสุดเสมอ */
addEventListener('storage',e=>{if(e.key=='crc.crystal'){K=clean(LS.get('crc.crystal',null));F=null;if($('#cf'))crystal()}else if(e.key=='crc.gacha'){G={...G0(),...LS.get('crc.gacha',{})};if($('#gr'))gacha()}});
