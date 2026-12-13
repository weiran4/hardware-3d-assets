import * as THREE from 'three';

// Open circuit symbols, never physical socket geometry. Anchor coordinates are
// the original lesson datums; both physical reference views remain separate.
export function createX2SchematicMap(parent,ports,own){
 const ink=own(new THREE.MeshBasicMaterial({color:0x567784,side:THREE.DoubleSide}));
 const anchors={};
 const ys=ports.map(([,p])=>p[1]);
 const middle=(Math.min(...ys)+Math.max(...ys))/2;
 for(const [key,p,color] of ports){
  const datum=new THREE.Group();datum.position.fromArray(p);
  const ring=new THREE.Mesh(own(new THREE.RingGeometry(.0048,.0106,24)),
   own(new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide})));
  datum.add(ring);parent.add(datum);anchors[key]=datum;
  // The isolated stubs must not draw a shared bus across media or across LAN A/B.
  const stub=new THREE.Mesh(own(new THREE.PlaneGeometry(.013,.0036)),ink);
  stub.rotation.z=Math.PI/2;
  stub.position.set(p[0],p[1]+(p[1]>middle?1:-1)*.016,p[2]-.001);
  parent.add(stub);
 }
 return anchors;
}
