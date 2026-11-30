import * as THREE from 'three';
import {createCabinetHlgExterior,hlg100hEvidence} from './rtds-cabinet-hlg100h.js';
import {createCabinetRsenExterior,rsenEvidence} from './rtds-cabinet-rsen2020d.js';
import {createCabinetQlExterior,qlEvidence} from './rtds-cabinet-ql-breaker.js';
import {createCabinetSg1024Exterior,sg1024Evidence} from './rtds-cabinet-sg1024.js';
import {createInspectionControls} from './rtds-camera.js';

const led={trigger:'[data-cabinet-led-button]',evidence:hlg100hEvidence,create:createCabinetHlgExterior,name:'Mean Well',description:'机柜照明驱动器 · B 型 · 外观参考',aria:'银色带散热肋的机柜照明驱动器，左端一条线、右端两条线，仅显示外部护套',notice:'外伸线缆已截短，不显示现场端头或接法。它是 LED 照明驱动器，不是 GTIO 电源；也不代表实机安装位置或替代件兼容性。',drawing:'厂商 B 型外形图',pose:[-.038,.55,.40],target:[0,.015,.005],width:.174,height:.069};
const rsen={trigger:'[data-cabinet-rsen-button]',evidence:rsenEvidence,create:createCabinetRsenExterior,name:'TDK-Lambda',description:'机柜电源线 EMC 滤波器 · DIN 版 · 外观参考',aria:'黑色阶梯形滤波器，两端有透明端子防护罩，底部为带黄色卡扣的 DIN 底座',notice:'透明罩与螺钉是静态外观，不标针脚、不展示市电接线；也不推断实机安装位置或电气兼容性。',drawing:'厂商 DIN 版外形图',pose:[-.29,.59,.39],target:[0,.021,0],width:.083,height:.061,minAzimuth:-.79,maxAzimuth:.60};
const ql={trigger:'[data-cabinet-ql-button]',evidence:qlEvidence,create:createCabinetQlExterior,name:'Weidmüller',description:'QL-2-13-DM-KM-15 · 两极 DIN 断路器 · 外观参考',aria:'黑色阶梯形两极断路器，四个凹入端口，正面有横向白色联动手柄',notice:'公开实拍样品带 CBI 标志，侧铭牌为相同 QL 型号代码，仅用于核对外形；不据此判断品牌可互换、实机装配或接线。模型不模拟通断或跳闸。',drawing:'厂商两极 DIN 外形图',pose:[.53,.22,.86],target:[0,0,.003],width:.054,height:.063,minAzimuth:-.70,maxAzimuth:.88};
const sg1024={trigger:'[data-cabinet-sg1024-button]',evidence:sg1024Evidence,create:createCabinetSg1024Exterior,name:'TP-Link',description:'以太网交换机 · UN 硬件 Ver 11.0 实拍样机',aria:'宽矮黑色机架交换机，前部左侧铭文和指示灯区，右侧三组双排网口，侧面和背面有散热孔',notice:'只还原公开照片中的 TL-SG1024(UN) Ver 11.0 样机。手册未明确柜内硬件版本，不据此判断实际接线、供电、兼容性或运行状态。',drawing:'厂商 Ver 11.0 规格书',pose:[.23,.39,.94],rearPose:[.11,.25,-.94],target:[0,0,0],width:.255,height:.076,minAzimuth:-.62,maxAzimuth:Math.PI};
export function initCabinetExteriorViews(root){for(const item of [led,rsen,ql,sg1024])wireView(root,item);}
function wireView(root,config){
 const {evidence}=config,trigger=root.querySelector(config.trigger),panel=root.querySelector('#'+trigger.getAttribute('aria-controls'));
 panel.innerHTML=`<div class="cabinet-led-head"><div><h5>${config.name} ${evidence.model}</h5><p>${config.description}</p></div><button type="button" data-cabinet-led-reset disabled>回到照片角度</button>${config.rearPose?'<button type="button" data-cabinet-rear disabled>看背面</button>':''}</div>
 <div class="cabinet-led-stage" role="img" aria-label="${config.aria}"></div>
 <p class="cabinet-led-status" role="status">可拖动近看顶面与侧面。</p>
 <p><a href="${evidence.photo}" target="_blank" rel="noopener noreferrer">看同型号实物照片 ↗</a>${evidence.photo2?` · <a href="${evidence.photo2}" target="_blank" rel="noopener noreferrer">另一张同型号实物照 ↗</a>`:''}${evidence.rearPhoto?` · <a href="${evidence.rearPhoto}" target="_blank" rel="noopener noreferrer">实物背面 ↗</a>`: ''} · <a href="${evidence.datasheet}" target="_blank" rel="noopener noreferrer">${config.drawing} ↗</a></p>
 <p class="cabinet-note">只看外观。${config.notice}</p>`;
 const stage=panel.querySelector('.cabinet-led-stage'),status=panel.querySelector('.cabinet-led-status'),reset=panel.querySelector('[data-cabinet-led-reset]'),rear=panel.querySelector('[data-cabinet-rear]');
 let viewport=false,live=null,failed=false;
 function stop(){
  if(!live)return;
  live.dispose();live=null;stage.dataset.rendered='false';reset.disabled=true;if(rear)rear.disabled=true;
 }
 function refresh(){
  const opened=!panel.hidden&&viewport&&root.checkVisibility();
  if(!opened){stop();return;}
  if(live||failed)return;
  try{live=start(stage,config);reset.disabled=false;if(rear)rear.disabled=false;status.textContent='可拖动近看顶面与侧面。';}
  catch{failed=true;stage.dataset.rendered='unavailable';status.textContent='3D 视图不可用，可直接打开同型号实物照片。';}
 }
 const close=()=>{panel.hidden=true;trigger.setAttribute('aria-expanded','false');stop();};
 root.addEventListener('cabinet-exterior-open',event=>{if(event.detail!==trigger)close();});
 trigger.addEventListener('click',()=>{
  if(!panel.hidden){close();return;}
  root.dispatchEvent(new CustomEvent('cabinet-exterior-open',{detail:trigger}));
  panel.hidden=false;trigger.setAttribute('aria-expanded','true');failed=false;delete stage.dataset.rendered;refresh();
 });
 reset.addEventListener('click',()=>live?.reset());
 rear?.addEventListener('click',()=>live?.showRear());
 // Render on user actions only. Release the WebGL context out of view, including after route/parent collapse.
 new IntersectionObserver(entries=>{viewport=entries.some(e=>e.isIntersecting);refresh();}).observe(stage);
}
function start(stage,config){
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.04,4),renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 renderer.domElement.setAttribute('aria-hidden','true');
 const exterior=config.create(stage.ownerDocument);scene.add(exterior.group);
 scene.add(new THREE.HemisphereLight(0xffffff,0xc9d3df,1.35));
 for(const [intensity,location] of [[3.4,[-.45,1,.38]],[1.35,[0,.45,-.9]],[.45,[.2,.12,.9]]]){
  const light=new THREE.DirectionalLight(0xffffff,intensity);light.position.set(...location);scene.add(light);
 }
 stage.append(renderer.domElement);
 const render=()=>{if(!stage.clientWidth||!stage.clientHeight)return;renderer.render(scene,camera);stage.dataset.triangles=String(renderer.info.render.triangles);stage.dataset.rendered='true';};
 const controls=createInspectionControls(camera,renderer.domElement,render);
 Object.assign(controls,{enablePan:false,enableZoom:false,minAzimuthAngle:config.minAzimuth??-.46,maxAzimuthAngle:config.maxAzimuth??.46,minPolarAngle:.22,maxPolarAngle:1.3});
 const position=(pose)=>{camera.position.set(...pose);controls.target.set(...config.target);controls.update();if(config.rearPose)stage.dataset.facing=camera.position.z>0?'front':'rear';render();};
 const reset=()=>position(config.pose);
 const resize=()=>{
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const hw=Math.max(config.width,config.height*w/h),hh=hw*h/w;
  Object.assign(camera,{left:-hw,right:hw,top:hh,bottom:-hh});camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();
 };
 const ro=new ResizeObserver(resize);ro.observe(stage);reset();resize();
 return {reset,showRear:()=>position(config.rearPose),dispose(){ro.disconnect();controls.dispose();exterior.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}};
}
