import * as THREE from 'three';

export const GTSYNC_V2_FRONT_PHOTO='https://knowledge.rtds.com/hc/article_attachments/42981902187031';
export function createGtsyncV2Front(doc=null){
 const group=new THREE.Group();group.name='rtds-gtsync-v2-photo-front';
 const bag=new Set(),keep=r=>(bag.add(r),r);
 const mat=(color,metalness=0,roughness=.58)=>keep(new THREE.MeshStandardMaterial({color,metalness,roughness}));
 const black=mat(0x222328,.2,.54),lid=mat(0x353439,.19,.56),cut=mat(0x111217),silver=mat(0xbebcaa,.58,.34),spring=mat(0x696964,.45,.43),gold=mat(0xb68739,.45),led=mat(0x414346),reset=mat(0xcabe87);
 const face=17;
 function add(name,g,m,x=0,y=0,z=0){const mesh=new THREE.Mesh(keep(g),m);mesh.position.set(x,y,z);mesh.name=name;group.add(mesh);return mesh;}
 const box=(name,m,w,h,d,x,y,z)=>add(name,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 function rect(w,h,x=0,y=0,T=THREE.Shape){const p=new T();p.moveTo(x-w/2,y-h/2);p.lineTo(x+w/2,y-h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x-w/2,y+h/2);p.closePath();return p;}
 function slot(w,h,x,y){const p=new THREE.Path(),r=h/2,a=x-w/2+r,b=x+w/2-r;p.moveTo(a,y-r);p.lineTo(b,y-r);p.absarc(b,y,r,-Math.PI/2,Math.PI/2,false);p.lineTo(a,y+r);p.absarc(a,y,r,Math.PI/2,Math.PI*1.5,false);p.closePath();return p;}
 function circ(r,x=0,y=0,T=THREE.Shape){const p=new T();p.absarc(x,y,r,0,2*Math.PI,T===THREE.Path);return p;}
 const extrude=(name,m,s,d,x,y,z)=>add(name,new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,x,y,z);
 const ST=[-66,-47,-28,-9,16],ST_Y=-11,MON=-91,BNC=[47,78],BNC_Y=-12,ETH=122,SFP=144,GT=172;
 const steel=rect(440,41);
 steel.holes.push(slot(9,3.8,MON,-13));
 for(const x of ST)steel.holes.push(circ(4.4,x,ST_Y,THREE.Path));
 for(const x of BNC)steel.holes.push(circ(5.0,x,BNC_Y,THREE.Path));
 for(const y of [4,-11])steel.holes.push(rect(14.5,11,ETH,y,THREE.Path));
 for(const y of [4,-10])steel.holes.push(rect(13.1,10.3,SFP,y,THREE.Path));
 steel.holes.push(rect(14,11.2,GT,-12,THREE.Path));
 const panel=extrude('front-cut-metal',black,steel,2.1,0,0,face-2.1);
 panel.userData.evidence='photographed front face only';
 for(const sign of [-1,1]){
  const ears=rect(20,44.45);
  for(const y of [-15.1,15.1])ears.holes.push(slot(10.5,6.6,sign*1.5,y));
  extrude(sign<0?'rack-ear-left':'rack-ear-right',black,ears,2,sign*231.25,0,face-1.0);
  box('folded-ear-return',black,2.2,40,12,sign*220.5,0,face-6.5);
 }
 // Top and visible bevel by photo. Depth is not a measured installation dimension.
 box('visible-top-cover',lid,437,1.9,83,0,20,face-43.2);
 box('upper-fold-highlight',mat(0x414148,.35),437,1.4,3.4,0,19.7,face-2.8);
 box('bottom-edge-fold',black,438,2.2,4.6,0,-19.8,face-2.3);
 for(const x of [-219,219])box('short-side-fold',lid,1.8,40,81,x,0,face-42.4);
 box('dark-recess-floor',cut,438,39,1.0,0,0,face-9.5);
 for(const x of [-99,2,102]){const h=add('dark-cover-fastener',new THREE.CylinderGeometry(1.04,1.04,.30,16),black,x,21.03,face-10.7);h.scale.z=.85;}
 for(const x of [-168,-147,-134,-121])add('unlit-front-status-light',new THREE.SphereGeometry(1.43,12,8),led,x,-11.4,face+0.05).scale.z=.28;
 box('small-ivory-reset',reset,3.6,3.6,.77,-192,-12.4,face+.14);
 const monitor=rect(9.4,4.1);monitor.holes.push(slot(7.9,2.55,0,0));
 extrude('monitor-bezel',silver,monitor,.46,MON,-13,face-.07);
 box('monitor-dark-cavity',cut,8.7,3.1,1.1,MON,-13,face-2.7);
 for(const x of ST){
  const ring=circ(4.5);ring.holes.push(circ(3.24,0,0,THREE.Path));
  extrude('visible-st-timing-collar',spring,ring,4.3,x,ST_Y,face-.55);
  const cap=circ(3.03);extrude('observed-st-cover',cut,cap,3.7,x,ST_Y,face+1.3);
  for(const offset of [-3.85,3.85])box('st-collar-key',silver,1.05,1.55,1.75,x+offset,ST_Y+.15,face+2.2);
 }
 for(const [i,x] of BNC.entries()){
  const bezel=circ(5.28);bezel.holes.push(circ(3.65,0,0,THREE.Path));
  const socket=extrude(i?'bnc-in':'bnc-out',silver,bezel,7.55,x,BNC_Y,face-1.1);
  const gasket=circ(3.64);gasket.holes.push(circ(.86,0,0,THREE.Path));
  extrude('recessed-bnc-dielectric',reset,gasket,1.35,x,BNC_Y,socket.position.z+3.2);
  for(const d of [-1,1])box('bnc-bayonet-lug',silver,2.15,1.72,2.3,x+d*5.12,BNC_Y,face+4.4);
  add('coax-center-recess',new THREE.CircleGeometry(.72,16),gold,x,BNC_Y,face+.57);
 }
 function portFrame(name,x,y,w,h,wall,depth){
  const f=rect(w,h);f.holes.push(rect(w-2*wall,h-2*wall,0,0,THREE.Path));
  extrude(name,silver,f,depth,x,y,face-.3);
 }
 for(const [y,name] of [[4,'ethernet-upper-well'],[-11,'ethernet-lower-well']]){
  portFrame('rj45-metal-edge',ETH,y,15.4,11.9,1.26,2.0);
  box(name,cut,12.7,9.5,1,ETH,y,face-4.9);
  box('keyed-rj45-step',cut,5.1,1.6,1.7,ETH,y-3.7,face-.44);
  for(let i=0;i<8;i++)box('rj45-contact-glint',gold,.36,.57,2.1,ETH+(i-3.5)*1.01,y+3.22,face-1.31);
 }
 for(const y of [4,-10]){
  portFrame(y===4?'sfp-cage':'sfp-lower-cage',SFP,y,14.1,11.45,.9,2.05);
  box(y===4?'dark-sfp-recess':'covered-sfp-aperture',cut,12.1,9.1,y===4?1:4.7,SFP,y,face-(y===4?4.3:.7));
  for(const addX of [-5.6,5.6])box('cage-spring-glint',silver,.48,1.87,2.0,SFP+addX,y+2.72,face+.72);
 }
 portFrame('dedicated-gt-cage',GT,-12,15,12.3,1.0,2.25);
 box('capped-dedicated-gt',cut,12.9,9.3,4.5,GT,-12,face+1.53);
 box('gt-cover-pull-edge',black,11.8,1.29,1.3,GT,-15.9,face+4.06);
 if(doc){
  const cv=doc.createElement('canvas');cv.width=2640;cv.height=246;const c=cv.getContext('2d');
  if(c){
   c.translate(1320,123);c.scale(6,-6);c.fillStyle='#e5eaf1';c.strokeStyle='#e5eaf1';c.textBaseline='middle';
   function mark(text,x,y,mm=3.5,align='center'){c.save();c.translate(x,y);c.scale(1,-1);c.font='bold '+mm+'px Arial, sans-serif';c.textAlign=align;c.fillText(text,0,0);c.restore();}
   function brace(a,b,y){c.beginPath();c.moveTo(a,y-2);c.lineTo(a,y);c.lineTo(b,y);c.lineTo(b,y-2);c.lineWidth=.46;c.stroke();}
   mark('RTDS',-191,10.3,9);mark('Technologies',-191,3.6,3.52);
   mark('GTSYNC V2',-131,8.6,8.4);
   [['RST',-192],['PWR',-168],['Boot',-147],['Sync',-134],['Error',-121],['MONITOR',MON]].forEach(([n,x])=>mark(n,x,-5));
   brace(-66,-9,12.2);mark('ST OUT',-37.5,15,3.86);ST.slice(0,4).forEach((x,i)=>mark(String(i+1),x,6.4));
   mark('ST IN',16,12.9,4);brace(47,78,12.2);mark('BNC (5V)',62.5,15,3.6);mark('OUT',47,6.4);mark('IN',78,6.4);
   mark('RJ45',ETH,13.9);mark('ETH0',109,4);mark('ETH1',109,-10);
   mark('SFP',SFP,13.9);mark('GT',GT,.0);c.save();c.translate(158,-.6);c.rotate(Math.PI/2);mark('GT LINK ON',0,0,2.55);c.restore();
   const texture=keep(new THREE.CanvasTexture(cv));texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
   add('original-front-label-lettering',new THREE.PlaneGeometry(440,41),keep(new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false})),0,0,face+.04);
  }
 }
 return {group,dispose(){for(const r of bag)r.dispose();}};
}
