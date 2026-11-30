import * as THREE from 'three';

export const sg1024Evidence=Object.freeze({
 model:'TL-SG1024',revision:'TL-SG1024(UN) Ver 11.0',
 photo:'https://i.ebayimg.com/images/g/RSoAAeSw5-9p~jWn/s-l1200.jpg',
 photo2:'https://i.ebayimg.com/images/g/mR8AAeSwdRNp~jW4/s-l1200.jpg',
 rearPhoto:'https://i.ebayimg.com/images/g/4rcAAeSwPIZp~jW3/s-l1200.jpg',
 datasheet:'https://static.tp-link.com/TL-SG1016%28UN%29_12.0_%26_TL-SG1024%28UN%29_11.0_1479042368044m.pdf',
});

export function createCabinetSg1024Exterior(doc=null){
 const group=new THREE.Group();group.name='tp-link-tl-sg1024-un-v11-exterior';
 const geoms=new Set(),mats=new Set(),textures=new Set();
 const material=(color,metalness=0,roughness=.66)=>{const m=new THREE.MeshStandardMaterial({color,metalness,roughness});mats.add(m);return m;};
 const top=material(0x17191c,.16,.57), side=material(0x29292b,.25),face=material(0x191b20,.06), black=material(0x080a0d),plastic=material(0x141619),steel=material(0x999787,.59,.30),pins=material(0x6b5a3a,.47,.42),glass=material(0x273b2d);
 function mesh(geometry,mat,name,p,target=group){
  geoms.add(geometry);const m=new THREE.Mesh(geometry,mat);m.position.set(...p);m.name=name;target.add(m);return m;
 }
 const box=(w,h,d,m,name,p,target)=>mesh(new THREE.BoxGeometry(w,h,d),m,name,p,target);
 function polygon(points,Type=THREE.Shape){
  const s=new Type();s.moveTo(...points[0]);for(const x of points.slice(1))s.lineTo(...x);s.closePath();return s;
 }
 function rect(w,h,x=0,y=0,Type=THREE.Shape){return polygon([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],Type);}
 function hole(s,x,y,r){const h=new THREE.Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h);}
 function panel(s,d,m,name,p,ry=0,target=group){
  const n=mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:3}),m,name,p,target);n.rotation.y=ry;return n;
 }
 function dial(radius,depth,m,name,p,ry=0){
  const n=mesh(new THREE.CylinderGeometry(radius,radius,depth,20),m,name,p);n.rotation.set(Math.PI/2,ry,0,'YXZ');return n;
 }
 box(.440,.0018,.178,top,'folded-steel-lid',[0,.0211,.0005]);
 box(.437,.0013,.177,side,'base-tray',[0,-.0212,0]);
 box(.002,.041,.175,side,'unmarked-left-wall',[-.2184,0,0]);
 box(.429,.040,.126,black,'internal-shadow-volume',[0,0,-.006]);
 const fascia=rect(.432,.040);
 for(const x of [.032,.096,.160])fascia.holes.push(rect(.0625,.026,x,0,THREE.Path));
 panel(fascia,.0014,face,'front-recessed-fascia',[0,0,.0878]);
 for(const x of [-.2174,.2174])box(.005,.042,.006,top,'wrapped-front-corner',[x,0,.0869]);
 box(.432,.0012,.002,top,'upper-front-return',[0,.0204,.0886]);
 box(.432,.0012,.002,top,'lower-front-return',[0,-.0204,.0886]);
 // One steel surround for each paired 4-column block. Apertures and floors differ in depth.
 const banks=new THREE.Group();banks.name='three-shielded-port-banks';group.add(banks);
 const aperture=[[-.00645,-.0044],[.00645,-.0044],[.00645,.0033],[.0031,.0033],[.0031,.0049],[-.0031,.0049],[-.0031,.0033],[-.00645,.0033]];
 const contact=new THREE.BoxGeometry(.00044,.00042,.0035);
 for(const [bankIndex,cx] of [.032,.096,.160].entries()){
  const bank=new THREE.Group();banks.add(bank);bank.position.x=cx;
  const shield=rect(.0627,.0264);
  for(let col=0;col<4;col++)for(const sign of [1,-1]){
   const x=(col-1.5)*.01505,y=sign*.00655;
   shield.holes.push(polygon(aperture.map(([u,v])=>[u+x,v*sign+y]),THREE.Path));
  }
  panel(shield,.00085,steel,'punched-metal-surround',[0,0,.0886],0,bank);
  for(let col=0;col<4;col++)for(const sign of [1,-1]){
   const port=new THREE.Group();port.name='rj45-'+(bankIndex*8+col*2+(sign===1?1:2));
   port.position.set((col-1.5)*.01505,sign*.00655,.0884);bank.add(port);
   box(.0131,.0092,.001,black,'recess-back',[0,0,-.010],port);
   for(const x of [-.00625,.00625])box(.00074,.0089,.009,plastic,'molded-side-wall',[x,0,-.005],port);
   box(.0127,.00075,.009,plastic,'molded-latch-wall',[0,sign*.00425,-.005],port);
   box(.0127,.00075,.009,plastic,'molded-contact-wall',[0,-sign*.0042,-.005],port);
   for(let k=0;k<8;k++)mesh(contact,pins,'contact-glint',[(k-3.5)*.00105,-sign*.0031,-.0084],port).rotation.x=sign*.23;
  }
 }
 for(const y of [.0059,-.0062])for(let i=0;i<12;i++)box(.0018,.0012,.00025,glass,'unlit-indicator',[-.080+i*.0035,y,.0893]);
 box(.002,.0013,.00025,glass,'unlit-power-indicator',[-.087,-.0062,.0893]);
 const right=rect(.174,.039);
 for(let row=0;row<5;row++)for(let i=0;i<24;i++)hole(right,-.041+i*.00342+(row%2)*.00171,(row-2)*.00324,.00137);
 for(const x of [-.074,-.058])for(const y of [-.0135,.0135])hole(right,x,y,.0019);
 panel(right,.0011,side,'right-perforated-panel',[.2186,0,.0005],Math.PI/2);
 dial(.0027,.00044,side,'side-fastener',[.2198,0,.071],Math.PI/2);
 const rear=rect(.433,.039);
 for(let row=0;row<6;row++)for(let i=0;i<82;i++)hole(rear,-.199+i*.00375+(row%2)*.001875,(row-2.5)*.00315,.00128);
 const inlet=[[-.013,-.0085],[.013,-.0085],[.013,.0038],[.0085,.0085],[-.0085,.0085],[-.013,.0038]];
 const rearX=.153;
 rear.holes.push(polygon(inlet.map(([x,y])=>[x+rearX,y+.0006]),THREE.Path));
 panel(rear,.0012,side,'rear-perforated-panel',[0,0,-.0886],Math.PI);
 const socket=rect(.031,.021);
 socket.holes.push(polygon(inlet,THREE.Path));
 panel(socket,.0013,plastic,'rear-recessed-inlet',[-rearX,.0006,-.0887],Math.PI);
 box(.025,.015,.001,black,'rear-inlet-floor',[-rearX,.0006,-.079]);
 for(const [x,y] of [[-.006,-.002],[0,.004],[.006,-.002]])box(.0018,.00085,.004,steel,'recessed-inlet-contact',[-rearX+x,y,-.0815]);
 dial(.0031,.00065,steel,'rear-ground-fastener',[-.196,.0006,-.090],Math.PI);
 const screw=material(0x252625,.20);
 for(const x of [-.117,.078,.209])dial(.0023,.0005,screw,'rear-panel-fastener',[x,.0148,-.0898],Math.PI);
 if(doc){
  const cv=doc.createElement('canvas');cv.width=2048;cv.height=192;const ctx=cv.getContext('2d');
  if(ctx){
   const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;textures.add(tx);
   const print=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false});mats.add(print);
   ctx.fillStyle='#d0d2d2';ctx.font='bold 33px Arial';ctx.fillText('tp-link',80,58);
   ctx.font='20px Arial';ctx.fillText('TL-SG1024',94,130);ctx.fillText('24-Port Gigabit Switch',94,153);
   ctx.fillStyle='#a6a5a0';ctx.font='14px Arial';ctx.fillText('Power',576,129);ctx.fillText('Link / Act',840,75);ctx.fillText('1000Mbps',840,123);
   const px=x=>2048*(x/.432+.5);ctx.textAlign='center';ctx.font='14px Arial';
   for(let n=0;n<24;n++){const x=.032+Math.floor(n/8)*.064+((Math.floor(n/2)%4)-1.5)*.01505;
    ctx.fillText(String(n+1),px(x),n%2?168:30);}
   for(let k=0;k<12;k++){ctx.fillText(String(k*2+1),px(-.080+k*.0035),79);ctx.fillText(String(k*2+2),px(-.080+k*.0035),132);}
   mesh(new THREE.PlaneGeometry(.432,.041),print,'original-front-legends',[0,0,.08975]);
  }
 }
 return {group,dispose(){for(const t of textures)t.dispose();for(const g of geoms)g.dispose();for(const m of mats)m.dispose();}};
}
