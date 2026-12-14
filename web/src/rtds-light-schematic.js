import {DoubleSide,Group,Mesh,MeshBasicMaterial,PlaneGeometry,RingGeometry} from 'three';

// Diagram ink only. Positions are inherited teaching nodes, never estimates of a real socket.
export function createLightSchematic(parent,kind,own){
 const group=new Group();
 group.name='flat-light-schematic-'+kind;
 parent.add(group);
 const ink=own(new MeshBasicMaterial({color:kind==='sync'?0x926124:kind==='data'?0x236685:0x5a747e,side:DoubleSide}));
 function piece(geometry,material,x,y,z){
  const m=new Mesh(own(geometry),material);
  m.position.set(x,y,z);
  group.add(m);
  return m;
 }
 function line(x0,y0,x1,y1,z,w=.0034){
  const m=piece(new PlaneGeometry(Math.hypot(x1-x0,y1-y0)+w*.35,w),ink,(x0+x1)/2,(y0+y1)/2,z);
  m.rotation.z=Math.atan2(y1-y0,x1-x0);
 }
 if(kind==='chassis'){
  // A dashed grouping boundary; no face, faceplate, or slot bays.
  for(const y of [-.119,.125])for(let i=0;i<8;i++)line(-.208+i*.053,y,-.176+i*.053,y,.075,.0023);
  for(const x of [-.217,.217])for(let i=0;i<4;i++)line(x,-.104+i*.059,x,-.070+i*.059,.075,.0023);
 }else if(kind==='sync'){
  // A three-branch clock distribution symbol, not the GBH port layout.
  for(const [a,b,c,d] of [[-.062,0,.061,0],[0,0,0,.025],[-.014,.025,.014,.025],[-.009,.034,.009,.034]])line(a,b,c,d,.05);
 }else if(kind==='data'){
  for(const [a,b,c,d] of [[-.062,0,-.030,0],[-.030,0,0,.024],[0,.024,.030,0],[.030,0,0,-.024],[0,-.024,-.030,0],[.030,0,.062,0]])line(a,b,c,d,.05);
 }
 return {
  endpoint([x,y,z],color){
   const material=own(new MeshBasicMaterial({color,side:DoubleSide}));
   return piece(new RingGeometry(.008,.012,32),material,x,y,z);
  }
 };
}
