import * as THREE from 'three';
import {createCabinetHlgExterior,hlg100hEvidence as evidence} from './rtds-cabinet-hlg100h.js';
import {createInspectionControls} from './rtds-camera.js';

export function initCabinetHlgView(root){
 const trigger=root.querySelector('[data-cabinet-led-button]'),panel=root.querySelector('#cabinet-led-exterior');
 panel.innerHTML=`<div class="cabinet-led-head"><div><h5>Mean Well ${evidence.model}</h5><p>机柜照明驱动器 · B 型 · 外观参考</p></div><button type="button" data-cabinet-led-reset disabled>回到照片角度</button></div>
 <div class="cabinet-led-stage" role="img" aria-label="银色带散热肋的机柜照明驱动器，左端一条线、右端两条线，仅显示外部护套"></div>
 <p class="cabinet-led-status" role="status">可拖动近看顶面与侧面。</p>
 <p><a href="${evidence.photo}" target="_blank" rel="noopener noreferrer">看同型号实物照片 ↗</a> · <a href="${evidence.datasheet}" target="_blank" rel="noopener noreferrer">厂商 B 型外形图 ↗</a></p>
 <p class="cabinet-note">只看外观。外伸线缆已截短，不显示现场端头或接法。它是 LED 照明驱动器，不是 GTIO 电源；也不代表实机安装位置或替代件兼容性。</p>`;
 const stage=panel.querySelector('.cabinet-led-stage'),status=panel.querySelector('.cabinet-led-status'),reset=panel.querySelector('[data-cabinet-led-reset]');
 let viewport=false,live=null,failed=false;
 function stop(){
  if(!live)return;
  live.dispose();live=null;stage.dataset.rendered='false';reset.disabled=true;
 }
 function refresh(){
  const opened=!panel.hidden&&viewport&&root.checkVisibility();
  if(!opened){stop();return;}
  if(live||failed)return;
  try{live=start(stage);reset.disabled=false;status.textContent='可拖动近看顶面与侧面。';}
  catch{failed=true;stage.dataset.rendered='unavailable';status.textContent='3D 视图不可用，可直接打开同型号实物照片。';}
 }
 trigger.addEventListener('click',()=>{
  panel.hidden=!panel.hidden;trigger.setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden){failed=false;delete stage.dataset.rendered;refresh();}else stop();
 });
 reset.addEventListener('click',()=>live?.reset());
 // Render on user actions only. Release the WebGL context out of view, including after route/parent collapse.
 new IntersectionObserver(entries=>{viewport=entries.some(e=>e.isIntersecting);refresh();}).observe(stage);
}
function start(stage){
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.04,4),renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 renderer.domElement.setAttribute('aria-hidden','true');
 const exterior=createCabinetHlgExterior(stage.ownerDocument);scene.add(exterior.group);
 scene.add(new THREE.HemisphereLight(0xffffff,0xc9d3df,1.35));
 for(const [intensity,location] of [[3.4,[-.45,1,.38]],[1.35,[0,.45,-.9]],[.45,[.2,.12,.9]]]){
  const light=new THREE.DirectionalLight(0xffffff,intensity);light.position.set(...location);scene.add(light);
 }
 stage.append(renderer.domElement);
 const render=()=>{if(!stage.clientWidth||!stage.clientHeight)return;renderer.render(scene,camera);stage.dataset.triangles=String(renderer.info.render.triangles);stage.dataset.rendered='true';};
 const controls=createInspectionControls(camera,renderer.domElement,render);
 Object.assign(controls,{enablePan:false,enableZoom:false,minAzimuthAngle:-.46,maxAzimuthAngle:.46,minPolarAngle:.22,maxPolarAngle:1.3});
 const reset=()=>{camera.position.set(-.038,.55,.40);controls.target.set(0,.015,.005);controls.update();render();};
 const resize=()=>{
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const hw=Math.max(.174,.069*w/h),hh=hw*h/w;
  Object.assign(camera,{left:-hw,right:hw,top:hh,bottom:-hh});camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();
 };
 const ro=new ResizeObserver(resize);ro.observe(stage);reset();resize();
 return {reset,dispose(){ro.disconnect();controls.dispose();exterior.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}};
}
