import * as THREE from 'three';
export const qlEvidence=Object.freeze({
 model:'9926252015',
 photo:'https://cdn.radwell.com/productgoogleimages/b01ff0b9d8b4467ab8e430fb559064d7.jpg',
 photo2:'https://cdn.radwell.com/productgoogleimages/815180e99d9a475c860543e4a3c2f13c.jpg',
 datasheet:'https://assets.dam.weidmueller.com/assets/api/667ffa05-31b5-4f79-b747-8572131c4260/Original/LIT1948-QL-Series-Circuit-Breaker-Datasheet-FINAL.pdf#page=7',
});
export function createCabinetQlExterior(doc=null){
 const group=new THREE.Group();group.name='weidmueller-9926252015-exterior';
 const gs=new Set(),ms=new Set(),ts=[];
 const mat=(color,metalness=0,roughness=.69)=>{const m=new THREE.MeshStandardMaterial({color,metalness,roughness});ms.add(m);return m;};
 const body=mat(0x2c3035),rim=mat(0x1c2228),dark=mat(0x0d1014),steel=mat(0xc0c5c7,.52,.34),ivory=mat(0xe5dfc9),yellow=mat(0xe4b422);
 const mesh=(g,m,name,p=[0,0,0],target=group)=>{gs.add(g);const n=new THREE.Mesh(g,m);n.name=name;n.position.fromArray(p);target.add(n);return n;};
 const box=(w,h,d,m,name,p,target)=>mesh(new THREE.BoxGeometry(w,h,d),m,name,p,target);
 const shape=(points)=>{const s=new THREE.Shape();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.closePath();return s;};
 const trim=(w,h,c)=>shape([[-w/2+c,-h/2],[w/2-c,-h/2],[w/2,-h/2+c],[w/2,h/2-c],[w/2-c,h/2],[-w/2+c,h/2],[-w/2,h/2-c],[-w/2,-h/2+c]]);
 const extrusion=(s,d,m,name,p,target)=>mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:20}),m,name,p,target);
 // Shared stepped escutcheon profile: the rear recess is formed in the outline.
 const profile=shape([[.021,-.041],[.027,-.041],[.027,-.037],[.030,-.037],[.030,-.022],[.026,-.020],[.026,.015],[.030,.017],[.030,.042],[.021,.042],[.017,.0486],[-.016,.0486],[-.017,.044],[-.017,.026],[-.024,.025],[-.030,.024],[-.033,.022],[-.033,.004],[-.029,.002],[-.029,-.010],[-.033,-.012],[-.033,-.021],[-.024,-.024],[-.017,-.025],[-.017,-.043],[-.015,-.0486],[.016,-.0486]]);
 for(const [i,key] of ['pole-left','pole-right'].entries()){
  const p=extrusion(profile,.0127,body,key,[-.013+i*.0133,0,0]);p.rotation.y=Math.PI/2;
 }
 const wells=new THREE.Group();wells.name='four-terminal-wells';group.add(wells);
 for(const x of [-.0066,.0066])for(const y of [-.037,.037]){
  const w=new THREE.Group();w.position.set(x,y,.020);wells.add(w);
  const s=trim(.0119,.0137,.0011),cut=new THREE.Path();cut.absarc(0,0,.004,0,Math.PI*2,true);s.holes.push(cut);
  extrusion(s,.007,rim,'terminal-rim',[0,0,0],w);
  const floor=mesh(new THREE.CylinderGeometry(.00395,.00395,.001,24),dark,'well-back',[0,0,-.0022],w);floor.rotation.x=Math.PI/2;
  const screw=mesh(new THREE.CylinderGeometry(.0024,.0024,.0016,20),steel,'recessed-screw',[0,0,-.0013],w);screw.rotation.x=Math.PI/2;
  box(.0032,.00044,.0001,dark,'recessed-drive-shadow',[0,0,-.00044],w);
 }
 for(const x of [-.0065,.0065]){
  box(.011,.012,.002,dark,'lever-recess',[x,-.003,.030]);
  const pivot=mesh(new THREE.CylinderGeometry(.0041,.0041,.0068,22),rim,'front-pivot',[x,-.003,.0315]);pivot.rotation.z=Math.PI/2;
  const stem=box(.0033,.009,.0045,ivory,'coupled-lever-stem',[x,.0005,.035]);stem.rotation.x=-.38;
 }
 const handle=mesh(new THREE.CylinderGeometry(.00205,.00205,.0243,22),ivory,'coupled-ivory-lever',[0,.0042,.0382]);handle.rotation.z=Math.PI/2;
 for(const side of [-1,1])for(const [y,z]of [[.029,-.019],[.019,.013],[-.029,-.018],[-.018,.014],[-.037,.006]]){
  const r=mesh(new THREE.CylinderGeometry(.0016,.0016,.00045,18),steel,'side-rivet',[side*.01298,y,z]);r.rotation.z=Math.PI/2;
 }
 box(.021,.014,.0035,yellow,'yellow-rear-din-latch',[0,-.034,-.0301]);
 for(const x of [-.0044,.0044])box(.007,.009,.0015,dark,'moulded-latch-relief',[x,-.033,-.032]);
 function label(w,h,x,y,z,rot,draw,name){
  if(!doc)return;
  const cv=doc.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');if(!c)return;draw(c);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;ts.push(t);
  const m=new THREE.MeshBasicMaterial({map:t,transparent:true});ms.add(m);
  const p=mesh(new THREE.PlaneGeometry(w,h),m,name,[x,y,z]);p.rotation.y=rot;
 }
 label(.033,.023,.01325,-.004,-.008,Math.PI/2,c=>{
  c.fillStyle='#edece6';c.beginPath();c.roundRect(8,9,496,238,22);c.fill();
  c.fillStyle='#292d2e';c.font='bold 37px Arial';c.fillText('QL-2(13)-DM-KM-15A',30,75);
  c.font='30px Arial';c.fillText('TWO-POLE  ·  DIN',30,139);c.fillText('外观参考  /  15 A',30,198);
 },'original-side-identity');
 label(.021,.016,0,-.018,.0331,0,c=>{
  c.fillStyle='#e6e8e7';c.font='bold 72px Arial';c.fillText('15 A',284,90);
  c.font='45px Arial';c.fillText('QL-2 (13)',22,203);
 },'original-front-identity');
 return{group,dispose(){for(const t of ts)t.dispose();for(const g of gs)g.dispose();for(const m of ms)m.dispose();}};
}
