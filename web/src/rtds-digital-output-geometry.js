import * as THREE from 'three';
import {outputWires} from './rtds-digital-output-state.js';
export function createOutputAssembly(template,bankNumber=1){
 const board=template.clone(true),lookup=new Map();board.traverse(n=>{if(n.userData.sid)lookup.set(n.userData.sid,n);});
 const sources={};
 for(const [name,port,label]of [['output',`bank${bankNumber}_odd`,String((bankNumber-1)*8+1)],['vplus',`bank${bankNumber}_odd`,'V+'],['vminus',`bank${bankNumber}_even`,'V-']]){
  const bank=lookup.get('gtdo-v2-2.00.'+port);if(!bank)throw Error('GTDO 模型缺少接口 '+port);
  let record;try{record=JSON.parse(bank.userData.port_record);}catch{throw Error('GTDO 接口缺少元数据');}
  const index=record.contact_labels?.indexOf(label),source=lookup.get(`gtdo-v2-2.00.${port}.wire_recess${index}`);
  if(index<0||!Number.isInteger(index)||!source)throw Error('GTDO 接口缺少已核对触点 '+label);sources[name]={source,portId:record.id,contactLabel:label};
 }
 const group=new THREE.Group(),ownedGeometry=new Set(),ownedMaterials=new Set(),anchors={};group.name='digital-output-lab';
 const material=(color,extra={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.65,...extra});ownedMaterials.add(m);return m;};
 const paint=material(0xe0e6e3),ink=material(0x263741),metal=material(0x9ba8ab,{metalness:.55,roughness:.38}),blue=material(0x32647e),red=material(0xb8483d);
 function mesh(geo,mat,parent=group){ownedGeometry.add(geo);const m=new THREE.Mesh(geo,mat);parent.add(m);return m;}
 function box(size,pos,mat=paint,parent=group){const m=mesh(new THREE.BoxGeometry(...size),mat,parent);m.position.fromArray(pos);return m;}
 function node(pos,parent=group,name=''){const n=new THREE.Object3D();n.position.fromArray(pos);n.name=name;parent.add(n);return n;}
 function cylinder(r,depth,pos,mat,parent){const m=mesh(new THREE.CylinderGeometry(r,r,depth,20),mat,parent);m.rotation.x=Math.PI/2;m.position.fromArray(pos);return m;}
 function device(name,pos){const g=new THREE.Group();g.name=name;g.position.fromArray([pos[0]+shift,pos[1],pos[2]]);g.rotation.y=-.10;g.userData={origin:'schematic-symbol',mechanicalAccuracy:'circuit symbol, not a physical device'};group.add(g);return g;}
 board.rotation.set(Math.PI/2,0,0);board.position.set(.102,.005,0);group.add(board);
 const shift=bankNumber===2?-.23:0;
 for(const [name,{source,portId,contactLabel}]of Object.entries(sources)){anchors[name]=node([0,0,0],source,name);anchors[name].userData={portId,contactLabel,sourceSid:source.userData.sid,mapping:'functional-illustration'};}
 box([.43,.009,.20],[0,-.118,.012],material(0xdce4e1));for(const x of [.065,.14]){box([.014,.013,.064],[x,-.106,.008],metal);box([.006,.065,.007],[x,-.074,-.008],metal);}
 // Keep exact anchor positions, but replace invented equipment with flat circuit notation.
 const devices={load:device('schematic-resistive-load',[-.112,.037,.024]),supply:device('schematic-ideal-dc-source',[-.112,-.075,.024])};
 const load=devices.load,supply=devices.supply;
 const resistor=material(0x263741),sourceMark=material(0x263741);
 function line(parent,name,xy,z,mat,stroke=.0017){
  const [x1,y1,x2,y2]=xy,dx=x2-x1,dy=y2-y1;
  const m=box([Math.hypot(dx,dy)+stroke,stroke,.00048],[(x1+x2)/2,(y1+y2)/2,z],mat,parent);
  m.name=name;m.rotation.z=Math.atan2(dy,dx);return m;
 }
 const loadZ=.034,sourceZ=.029,r=.014;
 for(const [x,y] of [[-.012,.009],[-.012,-.019]]){
  const end=y>0?.015:-.025;
  line(load,'resistor-lead',[x,y,x,end],loadZ,ink);
  line(load,'resistor-lead',[x,end,.048,end],loadZ,ink);
 }
 for(const xy of [[-.020,.009,-.004,.009],[-.020,-.019,-.004,-.019],[-.020,-.019,-.020,.009],[-.004,-.019,-.004,.009]])line(load,'iec-resistor-outline',xy,loadZ,resistor);
 const circle=mesh(new THREE.RingGeometry(r-.0017,r,48),sourceMark,supply);circle.name='iec-source-circle';circle.position.set(-.012,-.001,sourceZ);
 for(const y of [-.016,.014])line(supply,'source-lead',[-.012,y,.048,y],sourceZ,ink);
 for(const xy of [[-.015,.005,-.009,.005],[-.012,.002,-.012,.008],[-.015,-.007,-.009,-.007]])line(supply,'source-polarity',xy,sourceZ,ink);
 function terminal(parent,pos,color,name){
  const pad=cylinder(.0036,.0008,pos,color,parent);pad.name='schematic-junction';
  const a=node([pos[0],pos[1],pos[2]+.002],parent,name);a.userData.mapping='functional-illustration';return a;
 }
 anchors.loadIn=terminal(load,[.048,.015,loadZ],blue,'loadIn');anchors.loadReturn=terminal(load,[.048,-.025,loadZ],ink,'loadReturn');anchors.plus=terminal(supply,[.048,.014,sourceZ],red,'plus');anchors.minus=terminal(supply,[.048,-.016,sourceZ],ink,'minus');
 anchors.loadLabel=node([-.112+shift,.110,.024]);anchors.supplyLabel=node([-.112+shift,-.108,.024]);anchors.boardLabel=node([.102,.123,.015]);
 if(bankNumber===2){group.updateMatrixWorld(true);for(const name of ['output','vplus','vminus'])group.attach(anchors[name]);board.visible=false;}
 group.updateMatrixWorld(true);const world=n=>n.getWorldPosition(new THREE.Vector3()),cables={};
 for(const [id,def]of Object.entries(outputWires)){
  const [start,end]=def.ends,a=world(anchors[start]),b=world(anchors[end]),h={supply:-.064,reference:-.099,signal:.052,return:.006,conflict:.078}[id];
  const curve=new THREE.CatmullRomCurve3([a,new THREE.Vector3(a.x+.020,a.y,.080),new THREE.Vector3(.005+shift/2,h,.092+bankNumber*.008),new THREE.Vector3(b.x+.022,b.y,.075),b]);
  const line=mesh(new THREE.TubeGeometry(curve,64,.0014,8,false),material(def.color));line.visible=false;
  const pulse=mesh(new THREE.SphereGeometry(.0032,12,8),material(0xffeab5,{emissive:0xffbb55,emissiveIntensity:.8}));pulse.visible=false;
  cables[id]={mesh:line,pulse,curve,start,end};
 }
 let disposed=false;
 function update(state,result,phase=null){
  if(disposed)return;const wires=new Set(state.wires||[]),complete=['supply','reference','signal','return'].every(k=>wires.has(k))&&!wires.has('conflict');
  const current=state.power===true&&state.logic===true&&complete&&result?.status==='ready'&&result?.flow===true;
  const animate=current&&Number.isFinite(phase)&&phase>=0&&phase<=1;
  for(const [id,c]of Object.entries(cables)){c.mesh.visible=wires.has(id);c.pulse.visible=animate&&c.mesh.visible&&id!=='conflict';if(c.pulse.visible)c.pulse.position.copy(c.curve.getPoint(id==='reference'?1-phase:phase));}
  resistor.color.setHex(current?0x186d48:0x263741);
  sourceMark.color.setHex(state.power?0x186d48:0x263741);
  group.userData.loadActive=current;group.userData.flow=animate;group.userData.logic=!!state.logic;group.updateMatrixWorld(true);
 }
 update({power:false,logic:false,wires:[]},{flow:false},null);
 return {group,board,devices,anchors,cables,update,dispose(){if(disposed)return;disposed=true;for(const g of ownedGeometry)g.dispose();for(const m of ownedMaterials)m.dispose();}};
}
