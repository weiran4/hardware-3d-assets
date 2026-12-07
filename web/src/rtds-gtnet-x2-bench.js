import './rtds-network-lab.css';
import {createX2Scene} from './rtds-gtnet-x2-scene.js';
import {x2Pairs,wireX2} from './rtds-gtnet-x2-bench-state.js';
import {checkGtnetX2} from './rtds-gtnet-x2-state.js';
import {x2BoardPhoto} from './rtds-gtnet-x2-board-photo.js';
import {rex640Evidence} from './rtds-gtnet-x2-rex640.js';
import {SEL_421_PHOTO_URL} from './rtds-gtnet-x2-sel421.js';
import {sel2730m} from './rtds-gtnet-x2-sel2730m.js';
import {gs316v3Spec} from './rtds-network-gs316.js';
import {useX2Gs316} from './rtds-gtnet-x2-switch-photo.js';
const overviewName='GTNETx2 三维协议接线实验';
export function initX2Bench(root,getState,setState,onHidden=()=>{},onInspect=()=>{}){
 const host=document.createElement('div');host.className='network-lab x2-bench';
 host.innerHTML=`<p>课件32 · 普通铜缆例的两台交换机使用 GS316v3 外观和实际 RJ45 位置；接线视图里的 GTNETx2 和 IED 端口只表示逻辑关系；下方 ABB REX640 与独立操作屏仅供实物对照，不连接示意线；GTNETx2 实物板卡可单独查看。普通模式演示SV发送与GOOSE返回，PRP演示单SV冗余。电源、交换机到IED、适用协议/固件/许可和网络参数预设就绪，不是自动配置。</p><output class="x2-live" aria-live="polite"></output><div class="network-stage" role="img" aria-label="GTNETx2三维协议接线实验"><div class="network-labels"></div><span data-x2-rex640-caption hidden>ABB REX640 · 实物外观 · 未接线</span><p class="network-loading">正在加载3D…</p></div><div class="network-actions"><label>介质 <select data-medium><option value="gt">GT专用光纤</option><option value="ethernet">Ethernet（按下方介质参数）</option></select></label><button data-retry hidden>重试3D</button></div><div class="x2-sel421-tools" hidden><div class="network-actions"><button type="button" data-x2-board-focus disabled aria-pressed="false">看 GTNETx2 实物板卡</button> <button type="button" data-x2-rex640-focus disabled aria-pressed="false">看 ABB REX640 实物</button> <button type="button" data-sel421-focus aria-pressed="false" disabled>看 SEL-421 系列 5U 正面</button> <button type="button" data-x2-gs316-focus hidden disabled aria-pressed="false">看 GS316v3 正面</button> <button type="button" data-x2-sel2730m-front hidden disabled aria-pressed="false">看 SEL-2730M 正面</button> <button type="button" data-x2-sel2730m-rear hidden disabled aria-pressed="false">看 SEL-2730M 背面</button> <button type="button" data-sel421-reset hidden>返回接线全景</button></div><p data-x2-switch-ref hidden><a data-x2-switch-photo href="${gs316v3Spec.front}" target="_blank" rel="noopener noreferrer">NETGEAR GS316v3 厂家实物照片</a>。S_A 指向 1–3 号、S_B 指向 1–2 号铜 RJ45，仅用来说明端口位置，不验证 SV、GOOSE、VLAN 或实际网络性能。PRP、光纤、直连设置不套用这台设备的物理端口。</p><p><a data-x2-board-photo href="${x2BoardPhoto}" target="_blank" rel="noopener noreferrer">RTDS GTNETx2 元件侧实物照片</a>。按照片重建板卡外形、双处理区、安装挡板和四个金属模块。此视角不确认模块介质或正面插口编号，不把动画的 GT_A、GT_B、LAN_A、LAN_B 映射到实物。背面未复刻。</p><p data-x2-rex640-ref><a data-x2-rex640-photo href="${rex640Evidence.photo}" target="_blank" rel="noopener noreferrer">ABB 七槽 REX640 和 LHMI 实物照片（图 01）</a>。<a href="${rex640Evidence.caseStudy}" target="_blank" rel="noopener noreferrer">公开 RTDS 实验照片</a>展示了 REX640 经交换机与 GTNETx2 交换 SV 和 GOOSE 的用例。这里复刻厂家照片的端子侧与独立操作屏，插卡配置不等同于实验室设备，不映射 IED A/B 端口，不参与接线。</p><p data-sel421-ref><a href="${SEL_421_PHOTO_URL}" target="_blank" rel="noopener noreferrer">SEL-421 系列 5U 厂家实物照片</a>。照片为系列 5U 外观，不代表本仿真实验采用的实物版本或选件。SEL-421-7 的 SV 订阅机型为 <a href="https://selinc.com/api/download/120794#page=21" target="_blank" rel="noopener noreferrer">4U</a>，不以此模型示范其接线。屏幕为静态示意，背面未复刻。</p><p data-x2-sel2730m-ref hidden>SEL-2730M 是 <a href="${sel2730m.prp}" target="_blank" rel="noopener noreferrer">SEL 厂家 PRP 示例</a>里的 LAN A/B 内部交换机，不是两网之间的桥或冗余终端。本处只看独立外观，不接入上方逻辑路径，未验证 RTDS 实际选件、SV 性能或配线。对照厂家 <a data-x2-sel2730m-photo="front" href="${sel2730m.front}" target="_blank" rel="noopener noreferrer">正面照片</a>、<a data-x2-sel2730m-photo="rear" href="${sel2730m.rear}" target="_blank" rel="noopener noreferrer">该混合配置背面照片</a>及<a href="${sel2730m.data}" target="_blank" rel="noopener noreferrer">数据表</a>。背面为照片中的混合接口与 A/C 电源模块，不代表所有订货选件。</p></div><p class="x2-choice" role="status">选择两个端口以接线或拆线。</p><div class="network-actions x2-ports"></div><p class="x2-direct" hidden>当前选择直连：此3D台仅展示经交换机接线，因此暂停3D信号。直连请参考下方条件检查，图中交换机不得当成直连示意。</p><p>蓝线为Ethernet，棕线为GT专用光纤。交换机到IED的线为预接；普通模式两交换机互联且只接IED A，PRP时为独立A/B网络。按下方播放/暂停/重放同时查看3D与路径。亮点是角色示意，不表示测量延时。</p>`;
 root.querySelector('.gbh-grid > div').prepend(host);host.querySelector('.network-stage').before(root.querySelector('#gtnet-x2-play').parentElement);const stage=host.querySelector('.network-stage'),labels=host.querySelector('.network-labels'),status=host.querySelector('.x2-choice');
 const specimen=host.querySelector('.x2-sel421-tools'),caption=stage.querySelector('[data-x2-rex640-caption]'),focus=host.querySelector('[data-sel421-focus]'),reset=host.querySelector('[data-sel421-reset]'),gsFocus=host.querySelector('[data-x2-gs316-focus]'),prpFront=host.querySelector('[data-x2-sel2730m-front]'),prpRear=host.querySelector('[data-x2-sel2730m-rear]');
 const boardFocus=host.querySelector('[data-x2-board-focus]');
 const rexFocus=host.querySelector('[data-x2-rex640-focus]');
 const isPrpSpecimen=v=>v==='sel2730m-front'||v==='sel2730m-rear';
 let inspecting=null;let selected=null,scene=null,loading=false,id=0,phase=null,inView=true,disposed=false;
 // IO is a wake-up signal, not readiness state: its last delivery can predate
 // asynchronous GLB/layout completion. Read current geometry before painting.
 const visible=()=>{const r=stage.getBoundingClientRect();return !root.hidden&&!document.hidden&&!disposed&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;};
 function reflectView(value){
  if(!!inspecting!==!!value)onInspect(!!value);
  inspecting=value;
  boardFocus.setAttribute('aria-pressed',String(value==='board'));
  rexFocus.setAttribute('aria-pressed',String(value==='rex640'));
  focus.setAttribute('aria-pressed',String(value==='sel421'));
  gsFocus.setAttribute('aria-pressed',String(value==='gs316'));
  prpFront.setAttribute('aria-pressed',String(value==='sel2730m-front'));
  prpRear.setAttribute('aria-pressed',String(value==='sel2730m-rear'));
  reset.hidden=!value;labels.hidden=!!value;
  stage.dataset.x2Inspect=value||'wiring';
  if(value)caption.hidden=true;
  stage.setAttribute('aria-label',value==='board'?'GTNETx2 实物元件侧，外观对照，未接线':value==='rex640'?'ABB REX640 七槽继电器与独立 LHMI，外观对照，未接线':value==='sel421'?'SEL-421 系列 5U 正面外观，未接线':value==='gs316'?'NETGEAR GS316v3 正面外观，未接线':value==='sel2730m-front'?'SEL-2730M 正面外观，未接线':value==='sel2730m-rear'?'SEL-2730M 背面外观，未接线':overviewName);
 }
 function showSpecimen(value){
  const prp=getState().mode==='prp';
  if(!scene||((value==='sel421'||value==='rex640')&&prp)||(value==='gs316'&&!useX2Gs316(getState()))||(isPrpSpecimen(value)&&!prp))return;
  reflectView(value);scene.showSpecimen(value);
 }
 function inspect(value){showSpecimen(value);if(!reset.hidden){stage.scrollIntoView({block:'center'});reset.focus({preventScroll:true});}}
 boardFocus.onclick=()=>inspect('board');
 rexFocus.onclick=()=>inspect('rex640');
 focus.onclick=()=>inspect('sel421');gsFocus.onclick=()=>inspect('gs316');
 prpFront.onclick=()=>inspect('sel2730m-front');prpRear.onclick=()=>inspect('sel2730m-rear');
 reset.onclick=()=>{const former=inspecting;showSpecimen(null);stage.scrollIntoView({block:'center'});(former==='board'?boardFocus:former==='rex640'?rexFocus:former==='gs316'?gsFocus:former==='sel2730m-front'?prpFront:former==='sel2730m-rear'?prpRear:focus).focus({preventScroll:true});};
 function select(port){if(!selected){selected=port;status.textContent='已选 '+port+'，请选择对端。';return;}const s=getState(),next=wireX2(s,selected,port,host.querySelector('[data-medium]').value);status.textContent=JSON.stringify(next)===JSON.stringify(s)?'端口或介质不匹配；GT不能代替Ethernet。本实验仅允许所列固定配对。':'接线已更新。';selected=null;setState(next);}
 for(const port of [...new Set(Object.values(x2Pairs).flatMap(p=>[p.a,p.b]))]){const b=document.createElement('button');b.dataset.x2Port=port;b.textContent=port;b.onclick=()=>select(port);host.querySelector('.x2-ports').append(b);}
 function update(p=null){phase=p;const s=getState(),r=checkGtnetX2(s);const prp=s.mode==='prp';specimen.hidden=false;focus.hidden=prp;focus.disabled=!scene||prp;
 prpFront.hidden=prpRear.hidden=!prp;prpFront.disabled=prpRear.disabled=!scene||!prp;
 boardFocus.disabled=!scene;
 rexFocus.hidden=prp;rexFocus.disabled=!scene||prp;host.querySelector('[data-x2-rex640-ref]').hidden=prp;
 host.querySelector('[data-sel421-ref]').hidden=prp;
 host.querySelector('[data-x2-sel2730m-ref]').hidden=!prp;
 const switchPhoto=useX2Gs316(s);gsFocus.hidden=!switchPhoto;gsFocus.disabled=!scene||!switchPhoto;host.querySelector('[data-x2-switch-ref]').hidden=!switchPhoto;
 if(s.mode==='prp')caption.hidden=true;
 if(((inspecting==='sel421'||inspecting==='rex640')&&s.mode==='prp')||(inspecting==='gs316'&&!switchPhoto)||(isPrpSpecimen(inspecting)&&!prp))reflectView(null);
 host.querySelector('.x2-live').textContent=r.status==='match'?(s.mode==='prp'?'单SV冗余：A/B同一数据，GT B仅配置用':'SV → IED → GOOSE返回：A/B各一个协议'):r.message;if(!scene)return;const valid=!s.direct&&r.status==='match'&&s.stage==='runtime',links=Object.entries(x2Pairs).filter(([k])=>s[k]).map(([k,v])=>({a:v.a,b:v.b,network:v.medium,signal:{gtA:0,lanA:1,lanB:2,gtB:3}[k],reverse:s.mode==='normal'&&['gtB','lanB'].includes(k)}));links.push({a:'S_A.p2',b:'IED.A',network:'ethernet',signal:1,returnPath:s.mode==='normal'},s.mode==='prp'?{a:'S_B.p2',b:'IED.B',network:'ethernet',signal:2}:{a:'S_B.p2',b:'S_A.p3',network:'ethernet',signal:2,reverse:true});
 scene.setActive(visible());scene.update({links,prp:s.mode==='prp',switchPhoto,enabled:{gt:valid,ethernet:valid}},valid?p:null);host.dataset.mode=s.mode;host.dataset.direct=String(s.direct);host.querySelector('.x2-direct').hidden=!s.direct;host.dataset.valid=String(valid);}
 async function load(){if(loading||disposed)return;loading=true;const token=++id;scene?.dispose();scene=null;host.querySelector('.network-loading').hidden=false;host.querySelector('[data-retry]').hidden=true;try{const next=await createX2Scene(stage,points=>{host.querySelector('.network-loading').hidden=true;labels.replaceChildren();
 const p=points.rex640Caption;caption.hidden=inspecting||!p?.visible;
 if(!caption.hidden){caption.style.left=Math.max(108,Math.min(stage.clientWidth-108,p.x))+'px';caption.style.top=Math.max(4,Math.min(stage.clientHeight-27,p.y))+'px';}
 for(const [port,pos]of Object.entries(points)){if(!Object.values(x2Pairs).some(p=>p.a===port||p.b===port)||!pos.visible)continue;const b=document.createElement('button');b.textContent=port;const offsets={'X.GT_A':[-42,-28],'X.LAN_A':[42,-28],'X.GT_B':[-42,25],'X.LAN_B':[42,25],'N.GT1':[-25,-20],'N.GT2':[25,20],'S_A.p1':[-23,28],'S_B.p1':[25,28]};const [dx,dy]=offsets[port]||[0,0];b.style.left=Math.max(30,Math.min(stage.clientWidth-40,pos.x+dx))+'px';b.style.top=Math.max(15,Math.min(stage.clientHeight-15,pos.y+dy))+'px';b.onclick=()=>select(port);labels.append(b);}});if(disposed||token!==id){next.dispose();return;}scene=next;reflectView(null);update(phase);if(!root.hidden&&!document.hidden)scene.paintStatic();host.querySelector('.network-loading').hidden=stage.dataset.loaded==='true';}catch{scene?.dispose();scene=null;reflectView(null);boardFocus.disabled=rexFocus.disabled=focus.disabled=gsFocus.disabled=prpFront.disabled=prpRear.disabled=true;caption.hidden=true;stage.setAttribute('aria-label','三维实验不可用');host.querySelector('.network-loading').hidden=false;host.querySelector('.network-loading').textContent='3D未能加载，可继续用端口按钮检查接线。';host.querySelector('[data-retry]').hidden=false;}finally{loading=false;}}
 host.querySelector('[data-retry]').onclick=load;const mo=new MutationObserver(()=>{if(!root.hidden&&!scene&&!loading)load();update(phase);});mo.observe(root,{attributes:true,attributeFilter:['hidden']});const io=new IntersectionObserver(es=>{inView=es[0].isIntersecting;if(!inView)onHidden();update(phase);});io.observe(stage);const vis=()=>update(phase);document.addEventListener('visibilitychange',vis);stage.addEventListener('x2-scene-error',()=>{onHidden();scene?.dispose();scene=null;reflectView(null);boardFocus.disabled=rexFocus.disabled=focus.disabled=gsFocus.disabled=prpFront.disabled=prpRear.disabled=true;caption.hidden=true;labels.replaceChildren();stage.setAttribute('aria-label','三维实验不可用');host.querySelector('.network-loading').hidden=false;host.querySelector('.network-loading').textContent='3D渲染已中断，接线保留。';host.querySelector('[data-retry]').hidden=false;});if(!root.hidden)load();return {update,dispose(){disposed=true;++id;scene?.dispose();mo.disconnect();io.disconnect();document.removeEventListener('visibilitychange',vis);}};
}
