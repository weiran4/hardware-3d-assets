import * as THREE from 'three';

// A functional marker, deliberately not the face of an amplifier. The
// direction arrows share a single point; neither arrow is another socket.
export function createAuroraFunctionSymbol(own){
 const group=new THREE.Group();
 group.name='aurora-functional-symbol';
 const endpoint=new THREE.Object3D();
 endpoint.position.set(-.103,0,.085);
 group.add(endpoint);

 const ink=color=>own(new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
 const ring=new THREE.Mesh(own(new THREE.RingGeometry(.008,.013,32)),ink(0x94621d));
 ring.name='open-logical-endpoint';
 ring.position.copy(endpoint.position);
 group.add(ring);

 function arrow(name,from,to,y,color){
  const mark=new THREE.Group();
  mark.name=name;
  group.add(mark);
  const material=ink(color);
  const stroke=(x1,y1,x2,y2)=>{
   const geometry=own(new THREE.PlaneGeometry(Math.hypot(x2-x1,y2-y1)+.002,.004));
   const line=new THREE.Mesh(geometry,material);
   line.position.set((x1+x2)/2,(y1+y2)/2,.085);
   line.rotation.z=Math.atan2(y2-y1,x2-x1);
   mark.add(line);
  };
  stroke(from,y,to,y);
  const tail=to+Math.sign(from-to)*.016;
  stroke(tail,y+.009,to,y);
  stroke(tail,y-.009,to,y);
 }
 arrow('command-left',.088,-.012,.015,0x94621d);
 arrow('measurement-right',-.012,.088,-.015,0x2c647a);
 return {group,endpoint};
}
