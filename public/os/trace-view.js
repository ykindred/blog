'use strict';
// Each board has a stable DOM. The moving markers interpolate between state snapshots.
const traceHead={address:'地址加 4 后，程序怎样读出权限？',stack:'中断时，谁把什么放上了栈？',read:'A 读一个字节，谁在用处理器？'}
const tracePart=(key,v,tone='')=>`<div class="tm-part ${tone}"><small>${key}</small><b>${esc(v)}</b></div>`
const traceBand=(name,v)=>`<div class="tm-band"><span>${name}</span><b>${esc(v)}</b></div>`
const traceFacts=(...pairs)=>`<div class="tm-facts" style="--n:${pairs.length}">${pairs.map(a=>tracePart(...a)).join('')}</div>`
const tracePins=(cursor,bar,off=cursor<0)=>`<div class="tm-pin ${off?'off':''}" style="--pos:${Math.max(0,cursor)}"><b>${bar}</b></div>`
const traceRail=(title,pos,labels,tone='')=>`<div class="tm-rail ${tone}"><span>${title}</span><div class="tm-railrow"><i style="--pos:${pos}"></i>${labels.map((s,j)=>`<b class="${pos===j?'on':''}">${s}</b>`).join('')}</div></div>`
function traceBoard(name,frame){
 const s=frame.state
 if(name==='address')return traceAddress(s)
 if(name==='stack'){
  const names={SS:'原栈段',ESP:'原栈顶',EFLAGS:'运算标志与开关',CS:'原代码段',EIP:'下条指令的位置'}
  const slots=s.reg.map((r,i)=>[r,names[r],s.n>i]).concat([['入口程序','栈帧和其余寄存器',s.extra],['处理函数','自己的栈帧',s.handler]])
  const count=s.n+(+s.extra)+(+s.handler)
  return traceBand('A 的核心栈',s.phase)+`<div class="tm-tower">
   <div class="tm-stack" style="--rows:${slots.length}">${slots.slice().reverse().map(([r,n,on],j)=>`<div class="tm-slot ${on?'there':''} ${j<2?'extra':''} ${slots.length-j===count?'peek':''}"><b>${r}</b><span>${n}</span></div>`).join('')}<span class="tm-topmark ${count?'':'off'}" style="--level:${count-1}">栈顶 ›</span></div>
   <div class="tm-count">${tracePart('当前权限',s.mode)}${tracePart('硬件记录',s.n+' / '+s.reg.length)}${tracePart('当前进程','A')}</div></div>`
 }
 if(name==='read'){
  const flow=['请求发出','硬盘正在读','数据到达缓存','A 取到数据']
  return traceBand('一次 read',s.phase)+`<div class="tm-read">
   <div class="tm-cards" style="--n:3">${tracePins(s.owner,'处理器')}${['A','0 号','B'].map((n,j)=>`<div class="tm-person ${s.owner===j?'scanning':''}"><b>${n}</b><span>${[s.a,s.owner===1?'选择下一位':'等待',s.b][j]}</span></div>`).join('')}</div>
   <div class="tm-io io${s.disk}"><span>${svg('disk')}硬盘</span><i></i><span>${svg('cache')}缓存</span><i></i><span>${svg('cpu')}应用 A</span></div>
   <div class="tm-io-label">${flow[s.disk]}</div></div>`
 }
 if(name==='entry'){
  const cells=[['第一片',s.origin==='00'?'EIP · CS 等 3 项':'EIP · CS 等 5 项'],['入口栈帧','旧 EBP 和局部变量'],['第二片','其他寄存器']]
  return traceBand('B 的核心栈',s.phase)+`<div class="tm-entryboard">
   <div class="tm-stack">${cells.reverse().map(([k,n],j)=>`<div class="tm-slot ${s.layers>=3-j?'there':''} ${s.active===2-j?'peek':''} ${j===1?'extra':''}"><b>${k}</b><span>${n}</span></div>`).join('')}</div>
   <div class="tm-bit ${frame.line===8?'mask':''}"><small>CS 低两位</small><span>${s.origin.split('').map(ch=>`<b>${ch}</b>`).join('')}</span><small>context</small><strong>${s.cx}</strong></div></div>`+
   traceFacts(['执行者',s.owner],['模式',s.bMode],['中断',s.flag],['RunRun',s.request])
 }
 if(name==='sleep'){
  return traceBand('A 的进程表记录',s.phase)+`<div class="tm-fields"><div class="tm-cards" style="--n:3">${tracePins(s.active,'写入')}${[['p_wchan','等待地址',s.chan],['p_stat','状态',s.stat],['p_pri','优先数',s.pri]].map(([key,t,v],j)=>`<div class="tm-person ${s.active===j?'scanning':''}"><small>${key}</small><span>${t}</span><b>${v}</b></div>`).join('')}</div></div>`+
   traceFacts(['执行者',s.owner],['中断',s.flag],['RunIn',s.runin],['0 号',s.zero])
 }
 if(name==='swtch'){
  const labels=['A','0 号','B']
  return traceBand('两次切换',s.phase)+`<div class="tm-switch">${traceRail('专用区指向',s.map,labels)}${traceRail('栈位置来自',s.stack,labels,'cool')}</div>`+
    traceFacts(['中断',s.flag],['A 的栈',s.saved?'已保存':'使用中'],['用户映射',s.app],['SSWAP',s.special])
 }
 const wake=name==='wake'
 return traceBand(wake?'等待地址 · '+s.chan:'第 '+s.round+' 轮查表',s.phase)+
 `<div class="tm-cards ${wake?'tm-scanwake':''}" style="--n:4">${tracePins(s.i,!wake&&frame.line===7?'刚查':'正查')}${s.records.map((row,j)=>{
  const [who,stat,info]=row,val=wake?row[3]:row[2],ram=wake?row[4]:row[3]
  return `<div class="tm-person ${s.i===j?'scanning':''} ${s.best===j?'best':''}">
   <b><small>${j}</small>${who}</b>
   <span class="${stat==='就绪'?'tm-ready':''}">${stat}</span>
   <span>${wake?info:ram?'内存':'盘上'}</span>
   <em>${val}</em><small class="tm-badge">${wake?ram?'内存':'盘上':s.best===j?'✓ 候选':'　'}</small>
   </div>`
 }).join('')}</div>`+(wake?traceFacts(['下标 i',s.i<0?'—':s.i],['CurPri',s.cur],['RunRun',s.request],['RunOut',s.runout]):traceFacts(['best',s.best],['priority',s.min],['CurPri',s.cur],['上次下标',s.last]))
}
function patchTrace(target,next,animate){
 if(target.nodeType===3){
  if(target.nodeValue!==next.nodeValue){
   target.nodeValue=next.nodeValue
   const parent=target.parentElement
   if(animate&&parent.matches('b,em,span,strong')&&!parent.closest('.tm-railrow,.tm-pin')){
    parent.animate([{opacity:.4,transform:'translateY(-5px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'})
   }
  }
  return
 }
 if(target.nodeType!==1)return
 for(const attr of [...next.attributes])if(target.getAttribute(attr.name)!==attr.value)target.setAttribute(attr.name,attr.value)
 if(target.childNodes.length!==next.childNodes.length){target.innerHTML=next.innerHTML;return}
 const nextChildren=next.childNodes
 target.childNodes.forEach((el,i)=>{
  if(el.nodeName!==nextChildren[i].nodeName)el.replaceWith(nextChildren[i].cloneNode(true))
  else patchTrace(el,nextChildren[i],animate)
 })
}
function traceCode(code){
 const clean=esc(code)
 // Highlight only escaped source, including types and control flow.
 return clean.replace(/\b(if|else|while|for|break|continue|return|void|true|static|unsigned|int|long|struct)\b/g,'<span class="tm-kw">$1</span>').replace(/\b(RunRun|SSLEEP|SWAIT|SLOAD|SSWAP|SRUN|USER_MODE|RunIn|RunOut|CurPri|NPROC)\b/g,'<span class="tm-var">$1</span>')
}
function traceBar(name){
 const hasCode=!!traceLessons[name]
 return `<div class="tm-tools">
  <button type="button" data-tr="restart" title="回到开头" aria-label="回到开头">${svg('reset')}</button>
  <button type="button" data-tr="prev">${svg('left')}上一步</button>
  <button type="button" data-tr="toggle">${svg('play')}播放</button>
  <button type="button" data-tr="next">下一步${svg('right')}</button>
  <select data-rate aria-label="每步播放时长" title="每步播放时长">${[4,8,12,20].map(v=>`<option value="${v}" ${v===(hasCode?8:4)?'selected':''}>${v} 秒</option>`).join('')}</select>
 </div><div class="tm-seek"><span></span><input type="range" min="0" step="1" aria-label="拖动查看每一步">${hasCode?`<label>跳到行 ${svg('down')}<select data-goto aria-label="跳到指定源码行"><option value="">选择源码行</option>${traceLessons[name].rows.map(([c],i)=>`<option value="${i+1}">${pad(i+1)}　${esc(c.trim())}</option>`).join('')}</select></label>`:''}</div>`
}
function tracePanel(name,linkHTML){
 const info=traceLessons[name],runs=traceRuns[name],head=info?.title||traceHead[name]
 const intro=info?`<p class="tm-focus">${info.focus}</p><p class="codelead">${info.guide}</p><details class="tm-helper" open><summary>这段代码里的写法 ${svg('down')}</summary><div>${esc(info.syntax)}${name==='entry'?'<code class="tm-asm">__asm__ __volatile__("movl %%ebp, %0; addl $0x4, %0" : "+m" (context));</code>课件用 __asm__ 把汇编指令嵌进函数，__volatile__ 要求编译器保留这段操作。编译器负责把代码翻译成处理器能执行的指令。这里的 "+m" 把 %0 对应到可读写的内存位置 context。':''}</div></details>`:''
 const tablist=runs.length===1?'':`<div class="tm-tabs" role="group" aria-label="选择演示情景">${runs.map((r,j)=>`<button data-case="${j}" aria-pressed="${j===0}">${r.label}</button>`).join('')}</div>`
 const control=`<div class="tm-player" role="group" aria-label="${head}动画">
  ${tablist}<p class="tm-setup">${runs[0].setup}</p>
  <div class="tm-desk">${traceBar(name)}
  ${info?'<div class="tm-line"><b></b><code></code></div>':''}
  <div class="tm-board"></div>
  ${info?`<div class="tm-change"><span></span><div><s></s>${svg('arrow')}<b></b></div></div>`:''}
  <div class="tm-copy" aria-live="polite" aria-atomic="true">${(info?['做了什么','为什么','执行后']:['这一步']).map(x=>`<div><b>${x}</b><p></p></div>`).join('')}</div>
  </div></div>`
 const source=!info?'':`${explainCode(name)}<div class="tm-refbar"><b>逐行对照 · ${info.rows.length} 行</b><div class="codebar"><button data-open="1">展开全部注释</button><button data-open="0">遮住全部注释</button></div></div>
 <p class="tm-sourcehint">网页把花括号并到相邻语句上。你可以展开任意一行，再点“看这一步”。如果当前情景没有执行它，动画会切到能执行它的情景。</p>
 <div class="codeview tm-list">${info.rows.map(([code,what,why,result],i)=>`<details data-row="${i+1}"><summary><small>${pad(i+1)}</small><code>${traceCode(code)}</code>${svg('down')}</summary><div class="tm-dossier">
  ${[[what,'做了什么'],[why,'为什么'],[result,'执行后']].map(([msg,t])=>`<div><b>${t}</b><span>${esc(msg)}</span></div>`).join('')}
  <button data-locate="${i+1}">${svg('play')}看这一步</button></div></details>`).join('')}</div>`
 return `<div class="tm-shell"><div class="labtop"><strong>${head}</strong>${info?linkHTML:'<small>分步动画</small>'}</div>${intro}${control}${source}</div>`
}
let playingTrace=null
function stopTrace(){playingTrace?.stop()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTrace()})
window.addEventListener('pagehide',stopTrace)
window.addEventListener('hashchange',stopTrace)
function attachTrace(el,name){
 const find=q=>el.querySelector(q),all=q=>Array.from(el.querySelectorAll(q)),runs=traceRuns[name]
 const info=traceLessons[name],player=find('.tm-player'),desk=find('.tm-desk'),board=find('.tm-board')
 const slider=find('.tm-seek input'),speed=find('[data-rate]'),toggle=find('[data-tr=toggle]'),jump=find('[data-goto]')
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
 let m=0,k=0,timer=0,observer=null,prevLine=0
 const controller={stop}
 function showControl(){
  const playing=playingTrace===controller
  toggle.innerHTML=playing?'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>暂停':svg('play')+(k===runs[m].steps.length-1?'重播':'播放')
  toggle.setAttribute('aria-pressed',String(playing))
  player.classList.toggle('running',playing)
  find('.tm-copy').setAttribute('aria-live',playing?'off':'polite')
 }
 function stop(){
  clearTimeout(timer);observer?.disconnect();observer=null
  if(playingTrace===controller)playingTrace=null
  showControl()
 }
 function show(fresh=false){
  const {steps,setup}=runs[m],s=steps[k],row=info?.rows[s.line-1]
  if(fresh){
   all('[data-case]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===m)))
   find('.tm-setup').textContent=setup
  }
  slider.max=steps.length-1;slider.value=k
  slider.style.setProperty('--played',100*k/(steps.length-1)+'%')
  slider.setAttribute('aria-valuetext','第 '+(k+1)+' 步，共 '+steps.length+' 步')
  find('.tm-seek>span').textContent=(k+1)+' / '+steps.length+' 步'
  find('[data-tr=prev]').disabled=k===0
  find('[data-tr=next]').disabled=k===steps.length-1
  const motion=!fresh&&!reduced.matches
  if(info){
   if(s.line!==prevLine||fresh){
    find('.tm-line b').textContent=pad(s.line)
    const code=find('.tm-line code')
    code.innerHTML=traceCode(row[0].trim())
    if(motion)code.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:240})
    find('.tm-list .now')?.classList.remove('now')
    find('[data-row="'+s.line+'"]').classList.add('now')
    prevLine=s.line
   }
   find('.tm-change>span').textContent=s.metric
   find('.tm-change s').textContent=s.from
   const after=find('.tm-change b')
   after.textContent=s.to
   if(motion)after.animate([{opacity:.35,transform:'translateX(-12px)'},{opacity:1,transform:'translateX(0)'}],{duration:440,easing:'ease-out'})
   const nextLine=steps[k+1]?.line
   const changedPath=nextLine&&nextLine!==s.line+1
   const tail=changedPath?(nextLine===s.line?'画面下一步仍在这一行。':'程序接下来走到第 '+pad(nextLine)+' 行。'):''
   const copy=[row[1],row[2],s.example+tail]
   all('.tm-copy p').forEach((p,j)=>p.textContent=copy[j])
  }else find('.tm-copy p').textContent=s.example
  const rendered=traceBoard(name,s)
  if(fresh)board.innerHTML=rendered
  else{
   const next=document.createElement('div')
   next.innerHTML=rendered
   if(next.childNodes.length!==board.childNodes.length)board.innerHTML=rendered
   else board.childNodes.forEach((c,index)=>patchTrace(c,next.childNodes[index],motion))
  }
  showControl()
 }
 function updateTimer(){
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(!el.isConnected||document.hidden||playingTrace!==controller||document.querySelector('dialog[open]')){stop();return}
   k=Math.min(k+1,runs[m].steps.length-1)
   if(k===runs[m].steps.length-1)stop()
   show()
   if(playingTrace===controller)updateTimer()
  },Number(speed.value)*1000)
 }
 function play(){
  if(playingTrace===controller){stop();return}
  stopTrace()
  if(k===runs[m].steps.length-1){k=0;show(true)}
  playingTrace=controller
  showControl();updateTimer()
  if('IntersectionObserver' in window){
   observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()})
   observer.observe(desk)
  }
 }
 function goTo(line,fromList){
  stopTrace()
  const found=row=>row.line===line
  const current=m
  if(!runs[m].steps.some(found))m=runs.findIndex(r=>r.steps.some(found))
  k=runs[m].steps.findIndex(found)
  show(m!==current)
  if(fromList||current!==m){
   player.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
   jump.focus({preventScroll:true})
  }
  if(m!==current)say('当前情景跳过了这一行。动画已切换到“'+runs[m].label+'”。')
 }
 function step(d){
  stopTrace();k=Math.max(0,Math.min(k+d,runs[m].steps.length-1));show()
 }
 el.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const a=b.dataset
  if(a.open!==undefined){all('.codeview>details').forEach(it=>it.open=a.open==='1');return}
  if(a.locate){goTo(+a.locate,true);return}
  if(a.case!==undefined){stopTrace();m=+a.case;k=0;show(true);return}
  if(a.tr==='toggle'){play();return}
  if(a.tr==='restart'){stopTrace();k=0;show(true);return}
  if(a.tr==='prev'||a.tr==='next')step(a.tr==='prev'?-1:1)
 })
 player.addEventListener('keydown',e=>{
  if(e.target.tagName!=='BUTTON'||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();step(e.key==='ArrowLeft'?-1:1)
  }
 })
 jump?.addEventListener('change',()=>{if(jump.value)goTo(+jump.value,false);jump.value=''})
 speed.addEventListener('change',()=>{if(playingTrace===controller)updateTimer()})
 slider.addEventListener('input',()=>{stopTrace();k=+slider.value;show()})
 show(true)
}
function traceIntro(id){
 if(id!==3&&id!==4)return ''
 const links=id===3?[['stack','中断时的栈'],['address','查找权限位'],['entry','磁盘中断入口']]:[['read','一次读盘'],['sleep','入睡'],['wake','唤醒'],['swtch','切换栈'],['select','选择进程']]
 const copy=id===3?'你可以先看处理器把哪些值留在栈上，再看入口代码怎样把它们取回来。图里的地址只为演算方便。':'你可以先看 A 读一个字节的全过程，再分段观察它何时睡下、谁把它叫醒，以及处理器怎样回到它手里。'
 return `<aside class="tm-intro"><b>${svg('play')}本课动画</b><p>${copy}你可以先按“下一步”自己推演，再播放核对。每组动画都有独立的起始条件。第一次复习时，你可以只看默认情景。</p><nav aria-label="本课动画">${links.map(([n,t])=>`<a href="#learn/${id}/${n}">${t}${svg('right')}</a>`).join('')}</nav></aside>`
}
function traceAddress(s){
 const bits=(str,start,kind)=>`<div class="tm-bits ${kind} ${s.stage>=start?'revealed':''}">${str.split('').map((x,j)=>`<b class="${j<2?'upper':'lower'}" style="--j:${j}">${x}</b>`).join('')}</div>`
 return traceBand('栈上地址 · 字节',s.phase)+`<div class="tm-cards tm-address" style="--n:3">
 ${tracePins(s.pos,['EBP','context','context','读取 xcs','读取 xcs','读取 xcs'][s.stage])}
 ${['旧 EBP','EIP','CS'].map((label,i)=>`<div class="tm-person ${i===s.pos?'scanning':''}"><b>${label}</b><span>${1000+4*i}</span></div>`).join('')}</div>
 <div class="tm-logic"><div class="tm-pointers">${tracePart('EBP','1000')}${tracePart('context',s.cx)}</div>
 <div class="tm-calculation"><span>旧 CS</span>${bits(s.cs,3,'cs')}<span>&amp; 0011</span>${bits(s.mask,4,'mask')}<span>结果</span>${bits(s.out,5,'answerbits')}</div></div>`
}
