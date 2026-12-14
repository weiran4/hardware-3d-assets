// Original visible holster loft for Fluke 87V part 2074974.
// Source: front and oblique manufacturer gallery photographs. Intermediate
// sections are visual estimates; 98 x 201 x 52 mm is the outer envelope.
// No kickstand, seams, screws or other unverified rear features are modeled.
export const flukePose={pitch:5,yaw:-15};
const N=128;

export function buildFlukeHolster(){
 const segments=[
  [[8,5],[49,-5],[89,5]],[[89,5],[98,7],[98,18]],[[98,18],[97,74]],[[97,74],[95,133]],[[95,133],[96,175]],[[96,175],[94,186]],[[94,186],[93,194],[84,197]],[[84,197],[49,205],[15,197]],[[15,197],[5,195],[3,185]],[[3,185],[2,173]],[[2,173],[2,137]],[[2,137],[1,76]],[[1,76],[0,18]],[[0,18],[0,8],[8,5]],
 ];
 const lengths=segments.map(s=>s.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-s[i][0],p[1]-s[i][1]),0));
 const sum=lengths.reduce((a,b)=>a+b,0);
 let j=0,start=0;
 const perimeter=Array.from({length:N},(_,i)=>{
  const at=sum*i/N;
  while(at>start+lengths[j]){start+=lengths[j];j++;}
  const t=(at-start)/lengths[j],v=1-t,s=segments[j];
  return s[0].map((a,k)=>s.length===2?a*v+s[1][k]*t:a*v*v+2*s[1][k]*v*t+s[2][k]*t*t);
 });
 const sections=[
  [0,1,1],[-5,1,1],[-12,.989,.995],[-29,.955,.978],[-43,.926,.944],[-49,.899,.914],[-52,.86,.887],
 ];
 const rings=sections.map(([z,sx,sy])=>perimeter.map(([x,y])=>[49+(x-49)*sx,100.5+(y-100.5)*sy,z]));
 const faces=rings.slice(1).flatMap((back,k)=>rings[k].map((p,i)=>{
  const j=(i+1)%N;return [p,back[i],back[j],rings[k][j]];
 }));
 return {rings,faces};
}

export function drawFlukeHolster(svg){
 const rad=Math.PI/180,a=flukePose.pitch*rad,b=flukePose.yaw*rad;
 const project=([x,y,z])=>{
  const dx=x-49,dy=y-100.5,c=Math.cos(b)*z-Math.sin(b)*dx;
  return [49+Math.cos(b)*dx+Math.sin(b)*z,100.5+Math.cos(a)*dy-Math.sin(a)*c,Math.sin(a)*dy+Math.cos(a)*c];
 };
 const {rings,faces}=buildFlukeHolster();
 const paths=faces.map(f=>{
  const p=f.map(project),u=p[1].map((x,i)=>x-p[0][i]),v=p[3].map((x,i)=>x-p[0][i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const light=(.35*n[0]-.47*n[1]+.81*n[2])/Math.hypot(...n);
  return {p,visible:n[2]>0,light,depth:p.reduce((x,v)=>x+v[2],0)/4};
 }).filter(f=>f.visible).sort((l,r)=>l.depth-r.depth);
 const path=points=>points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('')+'Z';
 const color=l=>`hsl(42 ${84+4*l}% ${40+10*l}%)`;
 // The rear closure is purely an occlusion silhouette, not an inspectable rear face.
 svg.innerHTML='<path d="'+path(rings.at(-1).map(project))+'" fill="#b57511"/>'+
  paths.map(({p,light})=>'<path d="'+path(p)+'" fill="'+color(light)+'" stroke="'+color(light)+'" stroke-width=".18"/>').join('');
 svg.nextElementSibling.style.transform=`rotateX(${flukePose.pitch}deg) rotateY(${flukePose.yaw}deg)`;
}
