import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {publishedModels} from './rtds-models.js';
import {createDell7080} from './rtds-udp-dell.js';
import {createG308Exterior} from './rtds-udp-g308.js';

// Only NovaCor uses photo-inspected mating anchors; the Dell is a detached exterior reference.
const colors={fiber:0x9a6330,gt:0x9a6330,'gt-fiber':0x9a6330,'st-timing-fiber':0xc18b34,'st-ethernet-fiber':0x2478ac,coax:0x60717f,ethernet:0x2478ac};
export async function createUdpScene(container,project){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0xffffff,1);renderer.domElement.setAttribute('aria-hidden','true');
 let template;try{template=(await new GLTFLoader().loadAsync(new URL(publishedModels['novacor-2.0'].glb,document.baseURI).href)).scene;}catch(e){renderer.dispose();throw e;}
 const scene=new THREE.Scene(),group=new THREE.Group(),wireGroup=new THREE.Group(),camera=new THREE.PerspectiveCamera(36,1,.01,30);scene.add(group,wireGroup);scene.add(new THREE.HemisphereLight(0xffffff,0x7a9293,2.7));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(-1,2,4);scene.add(light);
 const pcExterior=createDell7080(),switchExterior=createG308Exterior(),owned=new Set();let switchCaption,switchDiagram;let deviceView='all';let compact=container.clientWidth<600,anchors={},cables=[],state=null,phase=null,layout=0,signature='',active=true,disposed=false,frame=0,frames=0;
 container.append(renderer.domElement);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.enablePan=false;controls.minDistance=.3;controls.maxDistance=12;controls.addEventListener('change',invalidate);
 function own(x){owned.add(x);return x;}
 // The signal path terminates at diagram nodes, not at either detached device.
 function diagramMark(parent,geometry,material,pos){const m=new THREE.Mesh(own(geometry),own(material));m.position.fromArray(pos);parent.add(m);return m;}
 function diagramPort(parent,key,pos){
  const a=new THREE.Object3D();a.position.fromArray(pos);parent.add(a);anchors[key]=a;
  diagramMark(a,new THREE.RingGeometry(.007,.013,24),new THREE.MeshBasicMaterial({color:0x236685,side:THREE.DoubleSide}),[0,0,0]);
 }
 function diagramLine(parent,points){
  const geometry=own(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))));
  const material=own(new THREE.LineBasicMaterial({color:0x236685}));parent.add(new THREE.Line(geometry,material));
 }
 function label(text,pos,width=.24,parent=group){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=96;const c=canvas.getContext('2d');c.fillStyle='#ffffff';c.fillRect(0,0,768,96);c.fillStyle='#193a4c';c.font='bold 56px sans-serif';c.textAlign='center';c.fillText(text,384,61);const texture=own(new THREE.CanvasTexture(canvas));texture.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(own(new THREE.SpriteMaterial({map:texture,depthTest:false})));sprite.scale.set(width,width/8,1);sprite.position.fromArray(pos);sprite.renderOrder=20;parent.add(sprite);return sprite;}
 function clearWires(){for(const c of cables){c.mesh.geometry.dispose();c.mesh.material.dispose();c.dot.geometry.dispose();c.dot.material.dispose();}cables=[];wireGroup.clear();signature='';}
 function clearLayout(){clearWires();group.clear();for(const r of owned)r.dispose();owned.clear();anchors={};}
 function find(root,suffix){let result;root.traverse(n=>{if(n.userData.sid?.endsWith('.'+suffix))result=n;});if(!result)throw Error('Confirmed NovaCor anchor unavailable: '+suffix);return result;}

 function rebuild(){
 clearLayout();layout=1;
 const model=template.clone(true);model.scale.setScalar(.6);model.rotation.y=Math.PI;model.position.set(compact?0:.40,compact?-.28:.12,0);group.add(model);

 group.updateMatrixWorld(true);
 for(const key of ['udp','wif','gt21'])anchors['N.'+key]=find(model,key);
 const ring=new THREE.BoxHelper(anchors['N.udp'],0xff7d00);ring.material.depthTest=false;ring.renderOrder=30;group.add(ring);owned.add(ring.geometry);owned.add(ring.material);
 label('NovaCor 2.0 · ETH UDP',[compact?0:.48,compact?-.12:.27,.06],.38);
 const pc=new THREE.Group();pc.position.set(compact?-.12:-.42,compact?.40:.18,0);group.add(pc);
 diagramPort(pc,'PC.nic',[.17,-.07,.055]);
 label('PC NIC · 接收示意',[.17,-.019,.055],.36,pc);
 group.add(pcExterior.group);
 label('7080 MICRO · 未接线',[compact?-.255:-.54,compact?.118:.065,.085],compact?.28:.29);
 container.dataset.pcModel=pcExterior.group.name;
 const sw=new THREE.Group();sw.position.set(compact?.15:-.32,compact?.12:-.14,.03);group.add(sw);switchDiagram=sw;
 diagramPort(sw,'SW.in',[-.105,0,.07]);diagramPort(sw,'SW.out',[.105,0,.07]);
 diagramLine(sw,[[-.092,0,.07],[-.024,0,.07]]);
 diagramLine(sw,[[.024,0,.07],[.092,0,.07]]);
 diagramLine(sw,[[-.024,0,.07],[0,.014,.07],[.024,0,.07],[0,-.014,.07],[-.024,0,.07]]);
 label('交换机 · 转发示意',[0,-.044,.08],.30,sw);
 group.add(switchExterior.group);
 switchCaption=label('EDS-G308 · 未接线',[compact?.335:.41,compact?.249:-.388,.09],compact?.225:.265);
 group.updateMatrixWorld(true);container.dataset.modelCount='4';container.dataset.anchorCount=String(Object.keys(anchors).length);fit();
 }
 function world(key){return anchors[key]?.getWorldPosition(new THREE.Vector3());}
 function buildWires(){const sig=JSON.stringify(state.links);if(sig===signature)return;clearWires();signature=sig;group.updateMatrixWorld(true);
  state.links.forEach((link,i)=>{const a=world(link.a),b=world(link.b);if(!a||!b)return;const color=colors[link.network]||0xc64b40;const lift=.18+(i%7)*.012;const curve=new THREE.CatmullRomCurve3([a,a.clone().add(new THREE.Vector3(0,0,.045)),new THREE.Vector3((a.x+b.x)/2,(a.y+b.y)/2,lift),b.clone().add(new THREE.Vector3(0,0,.045)),b]);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,32,.0018,5,false),new THREE.MeshStandardMaterial({color,roughness:.6}));wireGroup.add(mesh);const dot=new THREE.Mesh(new THREE.SphereGeometry(.005,10,7),new THREE.MeshBasicMaterial({color:0xffc22b}));wireGroup.add(dot);cables.push({mesh,dot,curve,network:link.network,index:i,signal:link.signal,reverse:link.reverse,returnPath:link.returnPath});});container.dataset.wires=String(cables.length);container.dataset.links=JSON.stringify(state.links);container.dataset.wireEndpoints=JSON.stringify(state.links.filter(l=>anchors[l.a]&&anchors[l.b]).map(l=>({a:l.a,b:l.b,start:world(l.a).toArray(),end:world(l.b).toArray()})));
 }
 function render(force=false){frame=0;if(disposed||(!active&&!force)||document.hidden||!state||!container.clientWidth||!container.clientHeight)return;buildWires();for(const c of cables){const on=!!state.enabled[c.network];c.mesh.material.opacity=on?1:.24;c.mesh.material.transparent=!on;c.dot.visible=on&&Number.isFinite(phase);if(c.dot.visible){const f=((phase%1)+1)%1;c.dot.position.copy(c.curve.getPoint((c.reverse||(c.returnPath&&Math.floor(phase)===2))?1-f:f));}}

  renderer.render(scene,camera);const points={};for(const key of Object.keys(anchors)){const v=world(key).project(camera);points[key]={x:(v.x*.5+.5)*container.clientWidth,y:(.5-v.y*.5)*container.clientHeight,visible:deviceView==='all'&&(!key.startsWith('SW.')||state.topology==='switch')&&Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z>-1&&v.z<1};}project(points);container.dataset.loaded='true';container.dataset.frames=String(++frames);container.dataset.triangles=String(renderer.info.render.triangles);
 }
 function invalidate(){if(!disposed&&active&&!document.hidden&&!frame)frame=requestAnimationFrame(()=>render());}
 function fit(){
  const isolated=deviceView!=='all',pc=pcExterior.group,sw=switchExterior.group;
  const switching=state?.topology==='switch',switchFocus=deviceView.startsWith('switch-');
  const focus=switchFocus?sw:pc;
  for(const n of group.children)n.visible=isolated?n===focus:((n!==sw&&n!==switchCaption&&n!==switchDiagram)||switching);
  if(switchDiagram)container.dataset.switchDiagramVisible=String(switchDiagram.visible);
  if(switching)container.dataset.switchModel=sw.name;else delete container.dataset.switchModel;
  wireGroup.visible=!isolated;container.dataset.deviceView=deviceView;container.dataset.wiresVisible=String(wireGroup.visible);
  if(switchFocus){
   sw.position.set(0,0,0);sw.rotation.set(deviceView==='switch-rear'?.15:.29,deviceView==='switch-rear'?Math.PI-.55:-.62,0);sw.scale.setScalar(1);
   controls.target.set(0,.008,0);camera.position.set(-.007,.026,.375);
  }else if(isolated){
   pc.position.set(0,0,0);pc.rotation.set(0,deviceView==='rear'?Math.PI-.10:.25,0);pc.scale.setScalar(1);
   controls.target.set(0,0,0);camera.position.set(-.007,.021,.437);
  }else{
   pc.position.set(compact?-.255:-.54,compact?.255:.205,.025);pc.rotation.set(0,compact?.40:.55,0);pc.scale.setScalar(compact?1.24:1.34);
   sw.position.set(compact?.335:.41,compact?.35:-.264,0);sw.rotation.set(.12,-.50,0);sw.scale.setScalar(compact?1.18:1.36);
   const width=compact?.75:1.35,height=compact?1.05:switching?.78:.65;const centerY=compact?.15:switching?-.004:.06;const distance=Math.max(height,width/Math.max(.3,camera.aspect))/(2*Math.tan(THREE.MathUtils.degToRad(18)))*1.2;
   controls.target.set(-.02,centerY,.035);camera.position.set(-.02,centerY+.12,distance);
  }
  controls.update();invalidate();
 }
 function resize(){if(disposed)return;const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;const nextCompact=w<600;if(nextCompact!==compact){compact=nextCompact;if(layout)rebuild();}renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();fit();}
 const ro=new ResizeObserver(resize);ro.observe(container);resize();const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else invalidate();};document.addEventListener('visibilitychange',visibility);
 const lost=e=>{e.preventDefault();active=false;cancelAnimationFrame(frame);frame=0;container.dataset.loaded='false';container.dispatchEvent(new CustomEvent('udp-scene-error'));};renderer.domElement.addEventListener('webglcontextlost',lost);
 // A single static readiness frame is independent of stale intersection delivery.
 // It does not start animation, and is requested only for the selected lesson.
 return {paintStatic(){cancelAnimationFrame(frame);frame=0;render(true);},update(s,p=null){const changed=state?.topology!==s.topology;state=s;phase=p;if(!layout)rebuild();else if(changed)fit();invalidate();},setActive(v){active=!!v;controls.enabled=active;if(!active){cancelAnimationFrame(frame);frame=0;}else invalidate();},setDeviceView(v){if(deviceView===v)return;deviceView=v;fit();},fit,dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);ro.disconnect();document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('webglcontextlost',lost);controls.dispose();clearLayout();pcExterior.dispose();switchExterior.dispose();delete container.dataset.switchModel;delete container.dataset.switchDiagramVisible;delete container.dataset.pcModel;delete container.dataset.deviceView;delete container.dataset.wiresVisible;const resources=new Set();template.traverse(n=>{if(n.geometry)resources.add(n.geometry);for(const m of n.material?Array.isArray(n.material)?n.material:[n.material]:[]){resources.add(m);for(const v of Object.values(m))if(v?.isTexture)resources.add(v);}});for(const r of resources)r.dispose();renderer.dispose();renderer.domElement.remove();container.dataset.loaded='false';}};
}

