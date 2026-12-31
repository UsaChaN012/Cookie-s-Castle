/* รวมข้อมูลที่แก้จากศูนย์ควบคุม (custom.js) ทับข้อมูลที่สร้างจากไฟล์เกม (data.js) — ใช้ร่วมกันทั้งหน้าเว็บและศูนย์ควบคุม */
const SITE0={title:'คุกกี้รันคลาสสิค',c1:25,c7:119,g:3,up:3,inf:1};
const LISTS=['cookies','pets','treasures','materials','boosters','achievements','towers'];
const DEF={cookies:{ln:['other'],ab:'',st:'',sk:'',pw:'',un:'',en:'',i:'',tr:'',bo:[],hb:[],f:[]},pets:{ln:['other'],ht:'',ab:'',st:'',sk:'',sm:'',i:'',tr:'',bo:[],hb:[]},
 treasures:{e:[],d:'',h:'',i:'',s:'event',c:['other'],t:'n'},materials:{d:'',i:'',ep:'0'},boosters:{e:'',d:'',i:''},achievements:{k:'',i:'once'},towers:{v:'n',o:'',m:[],r:[],f:0}};
function mergeCustom(db,x){
  x=x||{};
  for(const l of LISTS){
    const c=x[l]||{},del=new Set(c.del||[]),ed=c.edit||{};
    db[l]=[...db[l],...(c.add||[])].filter(r=>!del.has(r.id)).map(r=>{
      const p=ed[r.id],o={...DEF[l],...r,...p};
      if(l=='cookies'&&p&&'i'in p)o.f=[];           // เปลี่ยนรูปแล้ว ไม่ใช้ภาพจาก Spritesheet เดิม
      for(const k in o)if(o[k]===null)delete o[k];
      return o});
  }
  db.site={...SITE0,...x.site};
  return db;
}
