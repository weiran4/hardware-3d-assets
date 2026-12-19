import * as THREE from 'three';

export const rex640Evidence=Object.freeze({
 photo:'https://library.e.abb.com/public/288e35c43e6f41ab85779efc2feb8600/UniGear%20ZS1_Catalogue_EN_1YHA000372_REV%20A%2011-2023.pdf#page=43',
 caseStudy:'https://knowledge.rtds.com/hc/en-us/article_attachments/32380537960727#page=9',
});
// ABB catalogue p43 photo 01, not the terminal option fitted to the lab specimen.
// +Z faces the photographed terminal side; no anchor or mapping to the lesson.
export function buildRex640Exterior(own=x=>x){
 const root=new THREE.Group(), relay=new THREE.Group(), display=new THREE.Group();
 root.name='rex640-standard-photo-specimen';relay.name='standard-relay';display.name='separate-lhmi';
 root.add(relay,display);relay.position.set(-.095,0,0);display.position.set(.159,-.031,.060);display.rotation.y=-.10;
 const mat=(color,metalness=.12,roughness=.48)=>own(new THREE.MeshStandardMaterial({color,metalness,roughness}));
 const shell=mat(0xa3a5a8,.42), steel=mat(0xb3b5b7,.37), seam=mat(0x686c70,.44), fastener=mat(0x8b8f93,.55), graphite=mat(0x24282a), recess=mat(0x121415), pin=mat(0xc4b9a8,.48), bone=mat(0xd0d1ca), orange=mat(0xbd562d), white=mat(0xdfded7), lcd=mat(0xd6dcd8), black=mat(0x1c2022), slate=mat(0x535f68), red=mat(0xa5211e), blue=mat(0x2d5d8d);
 const cache=new Map();
 function mesh(g,p,m,name,parent){const b=new THREE.Mesh(g,m);b.name=name||'';b.position.set(...p);parent.add(b);return b;}
 function box(size,p,m,name='',parent=relay){
  const key=size.join(',');if(!cache.has(key))cache.set(key,own(new THREE.BoxGeometry(...size)));
  return mesh(cache.get(key),p,m,name,parent);
 }
 const round=own(new THREE.CylinderGeometry(1,1,1,12));
 function circle(r,h,p,m,name='',parent=relay){const b=mesh(round,p,m,name,parent);b.scale.set(r,h,r);b.rotation.x=Math.PI/2;return b;}
 function screw(x,y,z,parent=relay){
  circle(.0031,.001,[x,y,z],fastener,'panel screw',parent);
  box([.0039,.00065,.0003],[x,y,z+.00058],recess,'slot',parent);
 }
 box([.247,.203,.168],[0,0,-.003],shell,'metal chassis');
 for(const y of [-.105,.105]){
  box([.258,.004,.181],[0,y,-.003],steel,'folded horizontal seam');
  box([.253,.003,.003],[0,y*.94,.087],seam,'rail shadow');
 }
 for(const x of [-.124,.124])box([.004,.205,.177],[x,0,-.003],steel,'return edge');
 for(const x of [-.075,-.020,.041,.095]){
  box([.034,.0014,.124],[x,.108,-.005],shell,'pressed top stiffener');
  box([.027,.0008,.113],[x,.1089,-.005],steel);
 }
 for(const y of [-.083,-.020,.075]){const b=circle(.0012,.0007,[-.126,y,.038],fastener,'side fastener');b.rotation.y=Math.PI/2;}
 // The left cover sits between folded retaining rails. The visible rear edge
 // is a return flange on the cover, not a model of the unphotographed rear.
 box([.0019,.194,.155],[-.1248,0,-.003],shell,'left side inset cover');
 for(const z of [-.081,.075]){
  box([.0025,.196,.0035],[-.1264,0,z],seam,'side return seam');
  box([.0033,.196,.0016],[-.1272,0,z-.0026],steel,'folded side return');
 }
 for(const y of [-.101,.102]){
  box([.0043,.0029,.162],[-.1272,y,-.005],steel,'left horizontal hem');
  box([.0011,.0013,.149],[-.1295,y*.978,-.005],seam,'thin side seam shadow');
 }
 // One mold reused for the four photographed light connector banks. Its
 // ten openings have physical walls; all details are non-wirable.
 function rectangle(x,y,w,h,Type){
  const p=new Type();p.moveTo(x-w/2,y-h/2);p.lineTo(x+w/2,y-h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x-w/2,y+h/2);p.closePath();return p;
 }
 const terminalCenters=Array.from({length:10},(_,j)=>.0225-.005*j);
 const terminalBank=rectangle(0,0,.034,.056,THREE.Shape);
 for(const yy of terminalCenters)terminalBank.holes.push(rectangle(.001,yy,.026,.0035,THREE.Path));
 const terminalMold=own(new THREE.ExtrudeGeometry(terminalBank,{depth:.005,bevelEnabled:false}));
 const widths=[.026,.028,.028,.028,.053,.052,.026];
 let left=-.122;
 for(const [i,w] of widths.entries()){
  const x=left+w/2;left+=w;const letter='ABCDEFG'[i];
  box([w-.0016,.197,.0045],[x,0,.0856],i%2?steel:shell,'rex640-slot-'+letter);
  for(const y of [-.094,.094]){screw(x-w*.28,y,.089);screw(x+w*.28,y,.089);}
  if(i===0){
   box([.014,.059,.003],[x,.050,.090],graphite,'upper communication carrier');
   for(let j=0;j<4;j++){
    const y=.072-j*.0143;
    for(const dx of [-.0048,.0048])box([.0016,.011,.0046],[x+dx,y,.092],fastener,'jack wall');
    for(const dy of [-.0048,.0048])box([.008,.0016,.0046],[x,y+dy,.092],fastener,'jack wall');
    box([.008,.008,.0006],[x,y,.0919],recess,'recessed jack face');
    box([.0035,.0011,.0016],[x,y-.003,.0929],graphite);
   }
   for(const y of [.004,-.010,-.024,-.038,-.069]){
    box([.012,.009,.0039],[x,y,.0915],graphite,'lower connector surround');
    box([.008,.006,.0007],[x,y,.0936],recess);
   }
   for(const y of [-.049,-.058]){circle(.0044,.0031,[x,y,.092],graphite,'round connector rim');circle(.0026,.0008,[x,y,.0938],recess);}
   for(const y of [-.001,-.017,-.029,-.040])box([.0015,.0016,.0009],[x-.008,y,.090],bone);
  }else for(const [row,y] of [[1,.049],[2,-.046]]){
   if([1,2,3,6].includes(i)){
    box([.009,.082,.006],[x,y,.092],graphite,'dark-strip-'+letter+'-'+row);
    box([.0057,.078,.0014],[x,y,.0954],recess);
    for(let j=0;j<19;j++)box([.0023,.0012,.0009],[x+.0004,y+.036-j*.004,.0962],pin);
    for(const d of [-.041,.041])screw(x,y+d,.0944);
   }else{
    mesh(terminalMold,[x,y,.089],bone,'pale-block-'+letter+'-'+row,relay);
    for(const dy of terminalCenters){
     const yy=y+dy;
     box([.0258,.0034,.0007],[x+.001,yy,.090],recess,'pale terminal well');
     box([.0036,.0022,.0012],[x-.009,yy,.0921],orange,'recessed orange latch');
     box([.0084,.00145,.00085],[x+.0072,yy,.0917],pin,'recessed metal contact');
    }
    for(const d of [-.033,.033])screw(x,y+d,.0891);
   }
  }
 }
 // The separate frame follows ABB figure 02: a thin metal perimeter,
 // light faceplate, inset screen and a separate circular Home opening.
 box([.139,.100,.027],[-.004,0,.001],seam,'LHMI recessed body',display);
 box([.007,.083,.011],[-.072,0,.004],graphite,'LHMI side retainer',display);
 box([.008,.012,.014],[-.073,.045,.004],graphite,'LHMI upper mounting clip',display);
 box([.008,.012,.014],[-.073,-.045,.004],graphite,'LHMI lower mounting clip',display);
 box([.153,.123,.004],[0,0,.016],steel,'LHMI perimeter',display);
 const face=rectangle(0,0,.150,.120,THREE.Shape);
 face.holes.push(rectangle(0,.005,.111,.067,THREE.Path));
 const home=new THREE.Path();home.absarc(0,-.044,.0053,0,Math.PI*2,true);
 face.holes.push(home);
 mesh(own(new THREE.ExtrudeGeometry(face,{depth:.003,bevelEnabled:false})),[0,0,.018],white,'LHMI face',display);
 box([.111,.067,.001],[0,.005,.0188],black,'display recess surround',display);
 box([.107,.062,.0007],[0,.005,.0195],lcd,'static phasor view',display);
 box([.107,.0068,.0005],[0,.033,.01995],graphite,'top status header',display);
 for(const [x,y] of [[-.032,.013],[.032,.013],[0,-.015]]){
  mesh(own(new THREE.RingGeometry(.009,.0096,28)),[x,y,.0200],slate,'phasor plot',display);
  for(const [a,m] of [[-1.3,red],[.6,blue],[2.9,graphite]]){
   const line=box([.0093,.00065,.0003],[x+Math.cos(a)*.0046,y+Math.sin(a)*.0046,.0200],m,'vector',display);
   line.rotation.z=a;
  }
  for(let k=0;k<3;k++)box([.013-k*.0013,.00055,.00025],[x,y-.0125-k*.0024,.0200],slate,'data line',display);
 }
 for(const [x,y] of [[0,.019],[-.034,-.014],[.034,-.014]]){
  for(let k=0;k<4;k++)box([.024-k*.0013,.00055,.00027],[x,y-k*.0024,.0200],slate,'readout row',display);
 }
 circle(.0048,.001,[0,-.044,.0193],black,'home button',display);
 box([.0032,.0028,.00035],[0,-.044,.020],white,'home icon',display);
 // Small graphic mark; the screen and all surface detail are original geometry.
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)box([.0021,.0052,.0007],[.054+i*.0042+j*.0017,.049,.021],red,'display maker mark',display);
 return root;
}
