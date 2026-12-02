import * as THREE from 'three';

export const x2BoardPhoto='https://knowledge.rtds.com/hc/article_attachments/360065595773';

// Photo coordinates describe proportions only, not millimetres or PCB routing.
// +Z is the photographed component side. No real port anchors or serial data.
export function buildX2BoardExterior(own=x=>x){
 const root=new THREE.Group();root.name='gt-net-x2 component-side specimen';
 const k=.0005, sx=x=>(x-360)*k, sy=y=>(272-y)*k;
 const mat=(color,metalness=.07)=>own(new THREE.MeshStandardMaterial({color,metalness,roughness:.57}));
 const blue=mat(0x060f30),rim=mat(0x514822,.30),steel=mat(0xb5b1a0,.50),shadowMetal=mat(0x757366,.47),gold=mat(0xc28a32,.51), lid=mat(0xbdab8e,.45);
 const dark=mat(0x111317),charcoal=mat(0x1c1c20),offWhite=mat(0xc8ba92),silver=mat(0x818586,.40),orange=mat(0xc38730),bone=mat(0xa3976d),silk=mat(0x888a9c);
 const geom=own(new THREE.BoxGeometry(1,1,1));
 const zMat=own(new THREE.LineBasicMaterial({color:0x293a73,opacity:.43,transparent:true,depthWrite:false}));
 function slab(parent,x,y,w,h,depth,z,m,name=''){
  const v=new THREE.Mesh(geom,m);v.name=name;v.position.set(sx(x),sy(y),z);v.scale.set(w*k,h*k,depth*k);parent.add(v);return v;
 }
 function array(name,items,m){
  const batch=new THREE.InstancedMesh(geom,m,items.length),o=new THREE.Object3D();batch.name=name;
  items.forEach(([x,y,w,h,d,z],i)=>{o.position.set(sx(x),sy(y),z);o.scale.set(w*k,h*k,d*k);o.updateMatrix();batch.setMatrixAt(i,o.matrix);});
  root.add(batch);return batch;
 }
 function cy(x,y,d,z,m,name=''){
  const v=new THREE.Mesh(cyl,m);v.name=name;v.position.set(sx(x),sy(y),z);v.scale.set(d*k,d*k,d*k);root.add(v);return v;
 }
 const cyl=own(new THREE.CylinderGeometry(.5,.5,.36,16).rotateX(Math.PI/2));
 const annulus=own(new THREE.RingGeometry(.31,.50,16));
 function ring(x,y,d,z,m){
  const v=new THREE.Mesh(annulus,m);v.position.set(sx(x),sy(y),z);v.scale.setScalar(d*k);root.add(v);
 }
 slab(root,341,272,568,477,4,0,rim,'thin PCB edge');
 slab(root,342,271,562,469,1,.00115,blue,'navy component side');
 const traces=[];
 function line(points){
  for(let i=1;i<points.length;i++)traces.push(sx(points[i-1][0]),sy(points[i-1][1]),.00170,sx(points[i][0]),sy(points[i][1]),.00170);
 }
 // Graphical traces convey manufacturing texture; this is not a netlist.
 for(const y of [96,327])for(let i=0;i<18;i++){
  const a=i*2.8;
  line([[91,y+a],[115,y+a],[186+a*.38,y+a-43],[219+a*.6,y+a-43],[248+a*.62,y+a-21],[274+a*.51,y+a-21]]);
  line([[118,y+82+a],[166,y+82+a],[204+a*.3,y+58+a],[242+a*.44,y+58+a],[262,y+74+a],[329,y+74+a]]);
  line([[351,y+107+a],[398,y+107+a],[476,y+39+a],[540,y+39+a],[580,y+61+a]]);
 }
 for(let i=0;i<36;i++){
  const x=190+i*10;
  line([[x,44],[x,54+i%3*4],[x+34,88+i%3*4],[x+34,107+i%5*7]]);
  line([[x,469-i%4*6],[x+13,455-i%4*6],[x+13,436-i%3*5]]);
 }
 const tracing=own(new THREE.BufferGeometry());tracing.setAttribute('position',new THREE.Float32BufferAttribute(traces,3));root.add(new THREE.LineSegments(tracing,zMat));
 slab(root,52,272,8,534,20,.0008,steel,'folded mounting bracket');
 slab(root,46.5,272,2.2,526,21,.001,shadowMetal);
 for(const y of [34,507]){
  slab(root,32,y,21,18,13,.0015,shadowMetal,'mounting ear');
  slab(root,26,y,6,36,11,.003,steel);
  slab(root,39,y,9,20,16,.004,steel);
 }
 for(const y of [12,535]){
  slab(root,42,y,18,12,11,.004,steel,'bracket fastener');
  cy(40,y,12,.007,steel);
 }
 for(const [x,y] of [[69,44],[98,44],[68,164],[68,301],[69,497],[99,497],[590,42],[617,42],[617,497],[608,229]]){ring(x,y,8,.002,gold);cy(x,y,3,.0019,offWhite);}
 slab(root,624.5,136,45,177,9,.0035,charcoal,'backplane connector housing');
 slab(root,631,137,33,184,10,.005,offWhite,'backplane connector outer comb');
 array('backplane-fingers',Array.from({length:46},(_,i)=>[626,52+i*3.76,36,1.38,1.2,.0080]),gold);
 array('socket dark gaps',Array.from({length:46},(_,i)=>[615,53.8+i*3.76,15,1.4,1,.0081]),dark);
 const chips=[],pads=[],small=[],solder=[];
 for(const [section,y] of [['upper',182],['lower',411]]){
  slab(root,304,y,58,57,5,.003,offWhite);
  slab(root,304,y,50,49,2.5,.0051,lid,section+' processor lid');
  slab(root,210,y-7,43,33,4,.0031,dark,section+' companion package');
  for(let i=0;i<18;i++){pads.push([192+i*2.1,y-25,1.3,3,1,.0023],[192+i*2.1,y+11,1.3,3,1,.0023]);}
  for(let i=0;i<4;i++){
   const x=293+i*22;
   slab(root,x,y-70,16,25,4,.003,dark,'memory package');
   for(let j=0;j<7;j++)pads.push([x-9,y-79+j*2.7,2,1,1,.0024],[x+9,y-79+j*2.7,2,1,1,.0024]);
  }
  slab(root,250,y-123,49,25,4,.0030,shadowMetal,'switch bank surround');
  slab(root,250,y-123,46,20,1,.0043,dark);
  array(section+' switch levers',Array.from({length:8},(_,i)=>[231+i*5.4,y-124,2.7,8,2,.0052]),offWhite);
  for(const [x,dy,w,h] of [[208,-76,27,20],[310,-120,30,16],[435,-56,31,21],[418,23,24,24],[480,-67,25,26],[450,42,38,24],[399,70,25,33],[496,34,52,19],[159,-12,19,28],[141,-16,10,27]])chips.push([x,y+dy,w,h,3,.0032]);
  for(const [py,w,h,m] of [[y-81,19,46,dark],[y-20,28,43,silver],[y+30,16,40,offWhite],[y+78,24,30,steel]]){
   slab(root,72,py,w,h,14,.005,m,'bracket-side hardware silhouette');
   slab(root,68,py,w*.66,h*.67,4,.010,m===dark?charcoal:shadowMetal);
  }
  for(let j=0;j<13;j++)pads.push([96,y-39+j*3.13,10,1.15,1,.0022]);
  for(let i=0;i<6;i++)small.push([360+(i%2)*8,y-7+Math.floor(i/2)*8,7,5,2,.0027]);
 }
 const blocks=[[516,59,41,18],[516,94,40,17],[568,56,18,16],[568,87,18,15],[483,215,38,24],[485,257,25,23],[435,239,25,24],[378,270,19,20],[580,207,43,23],[608,288,27,30],[514,310,27,23],[508,468,27,24],[467,485,24,23],[430,339,30,23]];
 for(const [x,y,w,h] of blocks)chips.push([x,y,w,h,4,.0035]);
 for(const y of [146,174]){cy(577,y,24,.005,dark,'cylindrical component');cy(577,y,16,.0080,steel);}
 slab(root,594,247,50,12,7,.0038,shadowMetal,'retaining detail');
 slab(root,595,248,25,5,6,.0068,steel);
 // Deterministic surface populations, omitted where they would cover prominent landmarks.
 let seed=86247;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 for(const [x,y,w,h,n] of [[120,49,80,90,43],[100,134,106,64,58],[200,103,46,47,26],[337,39,153,111,104],[342,191,204,108,159],[77,316,151,105,129],[342,310,186,174,245],[233,445,103,43,40],[492,94,70,106,55],[532,218,60,106,50]]){
  for(let i=0;i<n;i++){
   const px=x+rng()*w,py=y+rng()*h;
   if(chips.some(([a,b,c,d])=>Math.abs(px-a)<c*.58&&Math.abs(py-b)<d*.60)||[182,411].some(a=>Math.abs(py-a)<34&&Math.abs(px-304)<35)||[137,327].some(a=>Math.abs(py-a)<10&&Math.abs(px-132)<31))continue;
   const ww=1.3+rng()*3.5,hh=1.1+rng()*2,depth=1+rng();
   (i%3?small:solder).push([px,py,ww,hh,depth,.0020+depth*.00013]);
   if(i%4===0)pads.push([px+ww*.44,py,1,hh,.7,.00245],[px-ww*.44,py,1,hh,.7,.00245]);
  }
 }
 array('secondary black ICs',chips,charcoal);array('individual solder contacts',pads,gold);
 array('surface mount components',small,bone);array('silver solder sites',solder,silver);
 array('orange capacitors',[[355,182,15,8,5,.004],[357,197,13,7,5,.004],[355,408,15,8,5,.004],[356,423,13,7,5,.004],[494,210,14,5,4,.003],[496,219,14,5,4,.003]],orange);
 for(const y of [86,319])slab(root,145,y,61,17,1,.0023,offWhite,'blank equipment label');
 slab(root,226,492,77,17,1,.0022,offWhite,'blank ID label');
 for(const [y,short] of [[346,true],[386,false],[441,true],[483,false]]){
  const g=new THREE.Group();g.name='module sleeve '+y;g.position.y=sy(y);g.userData.nose=short?'dark':'metal';root.add(g);
  slab(g,593,272,110,28,12,.005,silver,'metal module body');
  for(const u of [-13,13])slab(g,594,272+u,108,1.7,1.7,.0082,steel,'stamped edge');
  for(let i=0;i<7;i++)for(const v of [-5,5])slab(g,554+i*13,272+v,2.4,2.5,1.2,.0086,shadowMetal,'dimple');
  slab(g,short?656:671,272,short?24:48,22,13,.005,short?dark:steel,'pictured module nose');
  if(!short)slab(g,695,272,7,11,8,.004,gold,'retaining lip');
  for(const side of [-1,1])slab(g,short?666:689,272+side*4.5,3,3,2,.0087,dark,'retainer detail');
 }
 // Minimal silk marks in repeatable original geometry; no copied ID or label image.
 const glyphs={R:[7,5,7,6,5],T:[7,2,2,2,2],D:[6,5,5,5,6],S:[7,4,7,1,7],G:[7,4,5,5,7],N:[5,7,7,7,5],E:[7,4,7,4,7]};
 function mark(str,x,y,step){const bits=[];[...str].forEach((ch,i)=>glyphs[ch].forEach((n,r)=>{for(let c=0;c<3;c++)if(n&(4>>c))bits.push([x+(i*4+c)*step,y+r*step,step*1.05,step*1.05,.3,.00195]);}));array('original silkscreen '+str,bits,silk);}
 mark('RTDS',117,209,7.0);mark('GTNET',194,449,3.3);
 return root;
}
