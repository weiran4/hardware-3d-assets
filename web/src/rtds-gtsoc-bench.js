import {createGtsocScene} from './rtds-gtsoc-scene.js';
import {defaultGtsoc,evaluateGtsoc} from './rtds-gtsoc-bench-state.js';
const reference={sv:'SV：既有铜16外观配置。前部可换SFP用于SV收发；主时间步和子步模式能力不同。这里仅展示真实外观与用途，不演示未核对的发布/订阅配置。',tline:'T-line：GTSOC承担频率相关线路/电缆计算，通过接口线路连接NovaCor侧网络。资料给出1–3 µs模型时间步范围，不是光链路时延。本模式尚无线路动态实验。',gpes:'GPES：用于自定义拓扑电力电子计算，外部控制经Aurora传入触发脉冲。资料给出约235 ns模型时间步，不是通信延时；本模式尚无拓扑求解实验。',blackbox:'Black box：控制库运行在ARM处理器，与NovaCor经主机光链路交换数据。第37页有独立的黑盒闭环基础实验；本页仅作应用参考。手册529/531前后面板表述冲突，后部功能组获官方资料支持，编号映射仍不作演示。'};
export function mountGtsocBench(root){
 const host=document.createElement('section');host.className='gtsoc-bench';root.append(host);
 host.innerHTML=`<h3 id="gtsoc-heading" tabindex="-1">课件36 · GTSOC V2 固件应用与MMC闭环</h3><p>先选择活动应用，再核对接口条件。MMC 左侧（手机上方）展示 GTSOC V2 前部 SFP 应用组，另一台是 B-Box RCP，默认看它的后部 SFP 组。SV 单独展示装有铜模块的配置。</p><div class="gtsoc-controls"><label>应用<select data-gtsoc="app"><option value="mmc">MMC · 外部控制闭环</option><option value="sv">SV · 铜16外观参考</option><option value="tline">频率相关线路 · 证据参考</option><option value="gpes">GPES · 证据参考</option><option value="blackbox">Black box · 单独课件37</option></select></label><label>活动固件（离线假设）<select data-gtsoc="firmware"><option value="mmc">MMC模型</option><option value="sv">SV应用（对MMC错误）</option></select></label><label>GTSOC接口组<select data-gtsoc="group"><option value="front">前部应用光接口组 · 无编号</option><option value="rear">后部主机组（错误用途）</option></select></label><label>介质<select data-gtsoc="medium"><option value="optical">已匹配光模块与光纤</option><option value="copper">铜SFP Ethernet（错误）</option></select></label><label><input type="checkbox" data-gtsoc="compatible" checked>双方光学/Aurora/MMC帧映射已核对（假设）</label><label><input type="checkbox" data-gtsoc="returnPath" checked>测量反馈映射完整（假设）</label></div><div class="gtsoc-actions"><button data-gtsoc-connect>连接闭环</button><button data-gtsoc-play>播放</button><button data-gtsoc-replay>重放</button><button data-gtsoc-step>静态步进</button><button data-gtsoc-retry hidden>重试3D</button></div><output class="gtsoc-status" aria-live="polite"></output><div class="gtsoc-stage" role="group" aria-label="GTSOC与外部控制器三维接口组示意"><p class="gtsoc-loading">选择此课程后加载3D…</p></div><p class="gtsoc-inspect" hidden><button type="button" data-gtsoc-inspect aria-pressed="false">查看 B-Box RCP 3.0 后面板</button> <a href="https://imperix.com/wp-content/uploads/document/B-Box-RCP_upgradeKit.pdf#page=5" target="_blank" rel="noopener">原厂同款实拍（第 5 页）</a></p><p class="gtsoc-direction"></p><ul class="gtsoc-issues"></ul><details><summary>版本、来源与覆盖边界</summary><p>课件36；手册PDF529–531；<a href="https://knowledge.rtds.com/hc/en-us/articles/7817390306199-GTSOC-V2-Multi-Function-Auxiliary-Simulation-Hardware" target="_blank" rel="noopener">RTDS GTSOC V2官方资料</a>（July2026参考版）：前部16个应用SFP组、后部4个主机/黑盒光口组，支持NovaCor1.0/2.0。功能取决于活动固件，不表示所有应用同时运行。<a href="https://imperix.com/doc/help/sfp-communication-with-an-rtds-mmc-simulator" target="_blank" rel="noopener">Imperix PN122</a>确认B-Box控制器通过MMC专用驱动及Aurora 8B/10B连接GTSOC模型；不是任意Aurora设备通用兼容。</p><p>本批仅MMC基础闭环方向/条件，其他应用为参考，课件36部分覆盖。机箱按厂商图重建，不是厂家机械模型。GTSOC 正面只展示 SFP 笼位，未建模具体光模块。接线标记在两侧功能组外，不是插入动画，也没有指定 GTSOC 插孔编号。<a href="https://imperix.com/wp-content/uploads/document/B-Box_Datasheet.pdf" target="_blank" rel="noopener">B-Box RCP 前后面板</a>：PN122 配套项目默认使用后部 SFP2（DOWN 1），不是前部红色光 PWM 输出。本PN122示例只用于HIL，不能直接控制真实功率模块。未展示NovaCor侧网络耦合、供电、真实波形、性能测量或固件刷写。双方固件、采样/帧结构、光模块具体规格及编号需项目资料进一步核对。动画时间与亮点不表示延时或MMC求解结果。</p></details>`;
 let state={...defaultGtsoc},scene=null,active=false,disposed=false,busy=false,playing=false,phase=0,last=0,frame=0,generation=0,visual=null,inspecting=false;
 const stage=host.querySelector('.gtsoc-stage'),loading=host.querySelector('.gtsoc-loading'),play=host.querySelector('[data-gtsoc-play]'),retry=host.querySelector('[data-gtsoc-retry]'),inspect=host.querySelector('[data-gtsoc-inspect]'),media=matchMedia('(prefers-reduced-motion: reduce)');
 function pause(){playing=false;cancelAnimationFrame(frame);frame=0;last=0;host.dataset.playing='false';play.textContent='播放';play.setAttribute('aria-pressed','false');}
 function paint(){const result=evaluateGtsoc(state),mmc=state.app==='mmc';host.dataset.status=result.status;
 for(const el of host.querySelectorAll('[data-gtsoc]')){const key=el.dataset.gtsoc;if(el.type==='checkbox')el.checked=!!state[key];else el.value=state[key];el.disabled=key!=='app'&&!mmc;}
 inspect.parentElement.hidden=!mmc;inspect.disabled=!scene;inspect.setAttribute('aria-pressed',String(inspecting));inspect.textContent=inspecting?'返回 MMC 台架':'查看 B-Box RCP 3.0 后面板';
 host.querySelector('[data-gtsoc-connect]').disabled=!mmc;host.querySelector('[data-gtsoc-connect]').textContent=state.connected?'断开闭环':'连接闭环';
 host.querySelector('.gtsoc-status').textContent=result.ready?'MMC闭环前提满足（离线假设）':result.status==='reference'?'应用参考模式：未验收该应用的交互闭环':result.status==='blocked'?'条件不匹配：停止数据示意':'尚未连接光学接口组';
 host.querySelector('.gtsoc-issues').replaceChildren(...result.issues.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));
 host.querySelector('.gtsoc-direction').textContent=!mmc?reference[state.app]:!result.ready?'无传输：先连接并满足固件、光学和帧映射条件。':Math.floor(phase)%2?'GTSOC模型测量反馈 → 控制器（示意）':'控制器PWM/触发帧 → GTSOC MMC模型（示意）';
 const links=mmc&&state.connected&&state.group==='front'&&state.medium==='optical'?[{a:'C.optical',b:'S.front',network:state.medium,reverse:Math.floor(phase)%2===1}]:[];
 visual={app:state.app,links,enabled:{optical:result.ready,copper:false}};scene?.setActive(active&&!document.hidden);scene?.update(visual,phase);scene?.setInspection(inspecting);
 play.disabled=inspecting||!scene||!result.ready||media.matches;host.querySelector('[data-gtsoc-replay]').disabled=play.disabled;host.querySelector('[data-gtsoc-step]').disabled=inspecting||!result.ready;return result;}
 function tick(t){if(!playing||!active||document.hidden){pause();return;}const before=Math.floor(phase);phase=(phase+(last?(t-last)/2200:0))%2;last=t;if(before!==Math.floor(phase)){for(const link of visual.links)link.reverse=Math.floor(phase)%2===1;host.querySelector('.gtsoc-direction').textContent=Math.floor(phase)%2?'GTSOC模型测量反馈 → 控制器（示意）':'控制器PWM/触发帧 → GTSOC MMC模型（示意）';}scene?.update(visual,phase);frame=requestAnimationFrame(tick);}
 function start(){if(!active||!scene||media.matches||!evaluateGtsoc(state).ready)return;playing=true;host.dataset.playing='true';play.textContent='暂停';play.setAttribute('aria-pressed','true');frame=requestAnimationFrame(tick);}
 host.querySelectorAll('[data-gtsoc]').forEach(el=>el.onchange=()=>{
  const key=el.dataset.gtsoc,value=el.type==='checkbox'?el.checked:el.value;
  if(state[key]===value)return;
  pause();state[key]=value;phase=0;
  if(key==='app'){state.connected=false;inspecting=false;++generation;busy=false;clearScene();if(active)load();}
  paint();
 });
 host.querySelector('[data-gtsoc-connect]').onclick=()=>{pause();state.connected=!state.connected;phase=0;paint();};play.onclick=()=>playing?pause():start();host.querySelector('[data-gtsoc-replay]').onclick=()=>{pause();phase=0;paint();start();};host.querySelector('[data-gtsoc-step]').onclick=()=>{pause();phase=(phase+1)%2;paint();};
 inspect.onclick=()=>{pause();inspecting=!inspecting;paint();};
 function clearScene(){
  scene?.dispose();scene=null;stage.dataset.loaded='false';
  for(const key of ['asset','modelCount','anchorScope','anchorCount','view','wires','links','frames','triangles'])delete stage.dataset[key];
  loading.hidden=false;loading.textContent='正在加载当前应用的 3D 模型…';retry.hidden=true;
 }
 function failed(){pause();inspecting=false;clearScene();loading.textContent='3D不可用，应用与连接条件检查仍可使用。';retry.hidden=false;paint();}
 async function load(){
  if(disposed||busy)return;
  busy=true;const token=++generation,app=state.app,current=()=>!disposed&&token===generation;
  retry.hidden=true;loading.textContent='正在加载当前应用的 3D 模型…';
  try{
   const next=await createGtsocScene(stage,()=>{loading.hidden=true;},app,current);
   if(!current()){next.dispose();return;}
   scene=next;paint();if(active)scene.paintStatic();
  }catch{if(current())failed();}finally{if(current())busy=false;}
 }
 retry.onclick=load;stage.addEventListener('gtsoc-scene-error',failed);const visibility=()=>{if(document.hidden)pause();paint();};document.addEventListener('visibilitychange',visibility);const reduce=()=>{pause();paint();};media.addEventListener('change',reduce);const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)pause();});io.observe(stage);
 pause();paint();return {element:host,setActive(v){const changed=active!==!!v;active=!!v;if(!active)pause();if(changed){paint();if(active&&scene)scene.paintStatic();}if(active&&!scene&&!busy)load();},dispose(){disposed=true;++generation;pause();scene?.dispose();io.disconnect();media.removeEventListener('change',reduce);document.removeEventListener('visibilitychange',visibility);stage.removeEventListener('gtsoc-scene-error',failed);host.remove();}};
}
