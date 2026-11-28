import * as THREE from 'three';

export const sel2730m=Object.freeze({
 front:'https://selinc.com/v3/assets/bltea08f3d94a418a1b/blt0d63a50daf3478cf/63654c85ccb6bd2ef30a4410/2730M.png',
 rear:'https://selinc.com/v3/assets/bltea08f3d94a418a1b/blt0cb45bb2b93dce13/6a3024fcce9a0e68744b97fe/2730M_Back.png',
 data:'https://selinc.com/api/download/100426/#page=3',
 prp:'https://cms-cdn.selinc.com/assets/Web/Events/Event%20Assets/SEL%20Mexico/Event%20Presentations/Bogota%202019/03%20SEL%20RTAC%20and%20SEL%20AXION.pdf?v=20190917-184041',
 dimensions:Object.freeze([.4825,.0437,.2321])
});

// The blue faces are original geometry and lettering. No third-party image is used as a texture.
// Rear photo specimen: four SFP cages, four fixed copper jacks, two banks of copper,
// two banks with visible paired optical faces, and visibly different A/C power modules.
export function buildSel2730m(own,makeCanvas=()=>document.createElement('canvas')){
 const root=new THREE.Group();root.name='SEL-2730M rack specimen';
 const colors={body:0x747d83,sheet:0xa8b3b9,blue:0x223b62,front:0x263957,black:0x10191d,metal:0xc0c7c8,white:0xe8eae2,lip:0x777f79,gold:0xb08838,green:0x476f41,light:0xa2d36d,amber:0xbca76c};
 const materials=Object.fromEntries(Object.entries(colors).map(([key,color])=>[key,own(new THREE.MeshStandardMaterial({color,roughness:key==='metal'?.46:.8,metalness:key==='metal'?.26:.08}))]));
 const geos=new Map();
 function mesh(parent,kind,args,color,x,y,z){
  const key=kind+args.join(',');if(!geos.has(key))geos.set(key,own(kind==='box'?new THREE.BoxGeometry(...args):new THREE.CylinderGeometry(...args)));
  const m=new THREE.Mesh(geos.get(key),materials[color]);m.position.set(x,y,z);if(kind==='round')m.rotation.x=Math.PI/2;parent.add(m);return m;
 }
 const box=(p,w,h,d,c,x=0,y=0,z=0)=>mesh(p,'box',[w,h,d],c,x,y,z);
 const disc=(p,r,d,c,x,y,z)=>mesh(p,'round',[r,r,d,12],c,x,y,z);
 function group(p,name,x=0,y=0,z=0){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;}
 function words(p,text,w,h,x,y,z,align='center'){
  const canvas=makeCanvas();if(!canvas)return;canvas.height=64;canvas.width=Math.round(64*w/h);
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle='#f3f5f3';ctx.font='bold 42px Arial';
  ctx.fillText(text,align==='center'?canvas.width/2:2,33,canvas.width-4);
  const tex=own(new THREE.CanvasTexture(canvas));tex.colorSpace=THREE.SRGBColorSpace;
  const mat=own(new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
  const m=new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),mat);m.position.set(x,y,z);p.add(m);
 }
 function frame(p,w,h,z,t=.0013,c='metal'){
  box(p,w,t,.004,c,0,h/2-t/2,z);box(p,w,t,.004,c,0,-h/2+t/2,z);
  for(const sign of [-1,1])box(p,t,h-2*t,.004,c,sign*(w/2-t/2),0,z);
 }
 function jack(parent,name,x,y,z,role){
  const p=group(parent,name,x,y,z);p.userData.portRole=role;
  const optical=role==='paired-optical-face',sfp=role==='sfp-cage';
  const w=optical?.016:sfp?.018:.0145,h=optical?.013:sfp?.011:.0125;
  box(p,w,h,.002,'black',0,0,.0002);
  frame(p,w,h,.0027,.0013,optical?'white':'metal');
  if(optical){
   box(p,w-.0028,h-.003,.002,'white',0,0,.0017);
   for(const dx of [-.0037,.0037])disc(p,.00135,.0009,'gold',dx,0,.003);
   box(p,.00065,h-.003,.001,'lip',0,0,.003);
  }else if(sfp){
   box(p,w-.004,.0013,.006,'lip',0,-.0018,.0034);
   box(p,w-.005,.0013,.006,'metal',0,.002,.0034);
  }else{
   box(p,.007,.0024,.001,'black',0,-.004,.0018);
   for(let i=0;i<8;i++)box(p,.00043,.002,.0006,'gold',(i-3.5)*.00108,.0031,.0017);
  }
  return p;
 }
 function terminal(p,w,x,y,z){
  const t=group(p,'recessed-terminal-face',x,y,z);
  box(t,w,.009,.002,'black');frame(t,w,.009,.001,.0008,'metal');
  box(t,w-.002,.0068,.002,'green',0,0,.0026);
  for(let i=-1;i<=1;i++)disc(t,.00125,.001,'gold',i*(w/4),0,.0041);
  box(t,.002,.001,.001,'amber',0,.0031,.004);
 }
 box(root,.463,.039,.225,'body');
 box(root,.463,.0018,.224,'sheet',0,.0196,0);
 box(root,.463,.0018,.224,'sheet',0,-.0196,0);
 const front=group(root,'front-panel',0,0,.1138);
 const rear=group(root,'rear-panel',0,0,-.1138);rear.rotation.y=Math.PI;
 box(front,.457,.041,.004,'sheet');
 box(front,.452,.0378,.003,'front',0,0,.00225);
 box(rear,.453,.042,.002,'sheet');
 box(rear,.449,.0376,.003,'blue',0,0,.0018);
 // Front ears span the 19-inch rack width; ring faces mark bolt openings.
 for(const sign of [-1,1]){
  box(front,.020,.0437,.004,'metal',sign*.23125,0,.0001);
  for(const y of [-.0136,.0136]){disc(front,.0032,.0007,'lip',sign*.232,y,.0025);disc(front,.0025,.00075,'black',sign*.232,y,.003);}
 }
 const status=group(front,'front-status',-.202,0,.0042);
 disc(status,.0041,.0011,'metal',0,-.006,.0007);disc(status,.0033,.001,'lip',0,-.006,.0014);
 words(status,'LAMP TEST',.013,.0032,0,.004,.002);
 for(const [x,label] of [[.018,'ENABLED'],[.039,'PWR A']]){
  disc(status,.0011,.001,'light',x-.007,-.004,.0014);words(status,label,.016,.0026,x,-.004,.002);
  disc(status,.0011,.001,'amber',x-.007,-.010,.0014);words(status,label==='ENABLED'?'ALARM':'PWR B',.016,.0026,x,-.010,.002);
 }
 for(let r=0;r<2;r++)for(let i=0;i<8;i++)disc(front,.00065,.00082,r===1?'amber':'light',-.150+i*.0061,-.004-r*.006,.0047);
 for(let r=0;r<4;r++)for(let i=0;i<8;i++)disc(front,.00065,.00082,r%2?'amber':'light',-.097+i*.0061,.009-r*.0052,.0047);
 frame(group(front,'status-panel-lines',-.124,-.001,0),.134,.027,.004,.00052,'sheet');
 words(front,'SEL-2730M MANAGED ETHERNET SWITCH',.122,.0053,.144,.0134,.0052);
 jack(front,'front-eth-f',.194,-.002,.0049,'front-management-appearance');
 words(front,'ETH F',.018,.003,.194,.009,.005);
 frame(group(front,'management-recess',.173,-.002,.0005),.069,.024,.004,.0006,'sheet');
 // Rear specimen geometry is laid out left-to-right as in the exact rear photo.
 const X=p=>(p-625)*.00036;
 terminal(rear,.022,X(152),.005,.004);
 words(rear,'ALARM',.017,.003,X(152),.013,.0041);
 disc(rear,.00125,.001,'light',X(35),.006,.0042);disc(rear,.00125,.001,'amber',X(35),.001,.0042);
 words(rear,'ENABLED',.023,.003,X(67),.006,.0045);words(rear,'ALARM',.018,.003,X(66),.001,.0045);
 for(let n=1;n<=24;n++){
  const col=n<=4?[35,80,125,174][n-1]:n<=8?[249,289][(n-5)%2]:[344,401,457,515,571,627,683,741][(n-9)%8];
  const y=n<=4?-.0116:n<=6?-.0072:n<=8?.0031:n<=16?-.0061:.0094;
  jack(rear,'rear-port-'+n,X(col),y,.0041,n<=4?'sfp-cage':n<=16?'rj45':'paired-optical-face');
  words(rear,String(n),.0057,.0022,X(col),n<=4?-.018:n<=6?-.0146:n<=8?.011:n<=16?-.0144:.0018,.0048);
 }
 words(rear,'SEL-2730M',.028,.0037,X(278),.0156,.0045);
 for(const [col,variant] of [[900,'A'],[1111,'C']]){
  const p=group(rear,'power-'+variant,X(col),0,0);
  box(p,.074,.041,.004,'sheet',0,0,.0033);
  box(p,.067,.0378,.003,'blue',0,0,.0045);
  for(const x of [-.0358,.0358])box(p,.0024,.0405,.0016,'metal',x,0,.0060);
  terminal(p,.025,-.004,-.008,.0064);
  words(p,'SEL-9330-'+variant,.025,.004,.018,.013,.0066);
  words(p,'POWER SUPPLY',.022,.0028,.018,.0084,.0066);
  disc(p,.0011,.001,'light',.020,-.008,.0069);
  for(const y of [-.011,.013]){disc(p,.0018,.001,'metal',.034,y,.005);box(p,.0023,.00035,.0006,'lip',.034,y,.0057);}
 }
 disc(rear,.0028,.0015,'metal',X(1221),-.015,.004);
 root.userData.appearanceOnly=true;
 return root;
}
