'use strict';
const pad=n=>String(n).padStart(2,'0')
const titlebar=t=>`<div class="labtop"><strong>${t}</strong></div>`
function schedule(m,q){
 const jobs=[80,85,90,91].map((at,i)=>({at,run:[10,4,2,1][i],left:[10,4,2,1][i],n:i+1}))
 const ready=[],segments=[]
 let next=0,t=80
 function join(){while(next<4&&jobs[next].at<=t)ready.push(jobs[next++])}
 join()
 while(ready.length){
 if(m===1)ready.sort((a,b)=>a.run-b.run||a.at-b.at)
 if(m===2)ready.sort((a,b)=>a.left-b.left||a.at-b.at)
 const a=ready.shift(),start=t
 if(a.start===undefined)a.start=t
 const dur=Math.min(a.left,m===3?q:m===2&&next<4?jobs[next].at-t:100)
 a.left-=dur;t+=dur
 if(m===2&&segments.at(-1)?.n===a.n)segments.at(-1).end=t
 else segments.push({n:a.n,start,end:t})
 join()
 if(a.left)ready.push(a)
 else a.end=t
 }
 const avg=jobs.reduce((v,j)=>v+j.end-j.at,0)/40
 const weight=jobs.reduce((v,j)=>v+(j.end-j.at)/j.run,0)/4
 return{jobs,segments,avg,weight}
}
function diskData(m,kind){
 const start=kind?100:20,wait=kind?[133,58,100,67,89,33]:[10,22,2,40,6,38],order=[start]
 if(!m)order.push(...wait)
 if(m===1){
 const x=wait.slice()
 while(x.length){x.sort((a,b)=>Math.abs(a-order.at(-1))-Math.abs(b-order.at(-1)));order.push(x.shift())}
 }
 if(m>=2){
 const up=wait.filter(x=>x>start).sort((a,b)=>a-b),down=wait.filter(x=>x<start).sort((a,b)=>b-a)
 order.push(...wait.filter(x=>x===start))
 if(m===2||(m===3&&(Math.max(...wait)-start<=start-Math.min(...wait))))order.push(...up,...down)
 else order.push(...down,...up)
 }
 const dist=order.slice(1).map((v,k)=>Math.abs(v-order[k]))
 return{start,wait,order,dist,total:dist.reduce((a,b)=>a+b)}
}
const choices={jobs:['先来先服务','短作业优先','最短剩余时间','时间片轮转'],disk:['先来先服务','最近优先','向上电梯','最短总路程']}
function fileBlocks(length,alt){
 const [d,a,b]=alt?[8,1,1]:[6,2,2]
 const n=Math.ceil(length/512),cap=d+128*a+128*128*b
 const indirect=Math.max(0,n-d),group1=Math.min(indirect,128*a),group2=indirect-group1
 const single=Math.ceil(group1/128),root=Math.ceil(group2/16384),leaf=Math.ceil(group2/128)
 const ix=single+root+leaf
 return {n,cap,single,root,leaf,ix,d,a,b,group1,group2}
}
function customPanel(name,s){
 const {i,m,k}=s
 if(name==='jobs'){
 const q=[1,2,4,10][k], {jobs,segments,avg,weight}=schedule(m,q)
 const bar=`<div class="timebar">${segments.map(a=>`<span class="color${a.n}" title="作业 ${a.n} · ${a.start/10} 至 ${a.end/10}" style="flex:${a.end-a.start}">${a.n}</span>`).join('')}</div>`
 return titlebar('四个作业的运行顺序')+pick(choices.jobs,m,'mode')+(m===3?pick(['0.1 小时','0.2 小时','0.4 小时','1 小时'],k,'kind'):'')+`<div class="plot">${bar}<div class="caption">每个色块中的数字代表作业号。下表中的时间以小时为单位。${m===3?'第二排按钮设定时间片长度。':''}</div><div class="route">${segments.map(a=>`<span>${(a.start/10).toFixed(1)} 至 ${(a.end/10).toFixed(1)} · 作业 ${a.n}</span>`).join('')}</div></div>`+
 tbl('作业|到达|用时|初次开始|完成|周转|带权',...jobs.map(j=>[j.n,j.at/10,j.run/10,j.start/10,j.end/10,(j.end-j.at)/10,(j.end-j.at)/j.run].join('|')))+
 meters(['系统按 1、2、3、4 的到达顺序服务。','9.0 时最短的可选作业是 3。','8.5 时，作业 2 的 0.4 小时比作业 1 剩下的 0.5 小时更短。剩余时长相同时，本图让原作业继续。','新到达的作业先入队，时间片用完的作业随后排到队尾。'][m],[['平均周转时间',avg+' 小时'],['平均带权周转时间',weight]])
 }
 if(name==='ticks'){
 const names=['A','B','C'],idx=[8,5,9],p=[0,0,0],times=[],runs=[]
 let now=0
 for(let j=0;j<6;j++){
 times.push(p.slice());runs.push(now)
 p.forEach((v,l)=>p[l]=Math.max(0,v+(now===l?60:0)-20))
 let rank=[0,1,2].sort((a,b)=>(Math.floor(p[a]/16)-Math.floor(p[b]/16))||((idx[a]-idx[now]+99)%100-(idx[b]-idx[now]+99)%100))
 now=rank[0]
 }
 const h=x=>100+Math.floor(x/16)
 return stepper('进程表下标 · A 8 / B 5 / C 9',i,6,i?'T + '+i+' 秒':'起点 T',cells(runs.map((n,j)=>`<small>T${j?'+'+j:''}</small><br>${j>i?'?':names[n]}`),i)+
 tbl('进程|上秒滴答|当前 p_cpu|当前 p_pri',...names.map((n,l)=>[n,i?(runs[i-1]===l?60:0):'起点',times[i][l],h(times[i][l])].join('|'))),
 i===0?'题目指定 A 先运行。三个进程此时的 p_cpu 都为 0。':`刚才是 ${names[runs[i-1]]} 运行。三个进程按规则更新完优先数后，系统从下标 ${idx[runs[i-1]]+1} 开始循环查表，选中 ${names[runs[i]]}。${i===1?'B 和 C 都是 100，系统先看见 C。':''}`)
 }
 if(name==='disk'){
 const {start,order,dist,total,wait}=diskData(m,k)
 const mx=Math.max(...order),mn=Math.min(...order),x=v=>38+(v-mn)/(mx-mn)*398,y=j=>18+j*26
 return titlebar('磁头的移动路线')+pick(['基础题 10','上届第 4 题'],k,'kind')+`<div class="codesub">磁头从 ${start} 出发。请求依次位于 ${wait.join('、')} 号柱面。</div>`+pick(choices.disk,m,'mode')+
 `<svg class="routeplot" viewBox="0 0 480 196" role="img" aria-label="移动路径 ${order.join('，')}">${[...new Set(order)].map(v=>`<path stroke="#cdded8" stroke-dasharray="3 3" d="M${x(v)} 9V186"/>`).join('')}<polyline fill="none" stroke="#287d65" stroke-width="2.5" points="${order.map((v,j)=>x(v)+','+y(j)).join(' ')}"/>${order.map((v,j)=>`<circle cx="${x(v)}" cy="${y(j)}" r="5" fill="${j?'#16735b':'#df8945'}"/><text x="${x(v)+(x(v)>240?-10:10)}" y="${y(j)+5}" fill="#173c35" font-size="15" text-anchor="${x(v)>240?'end':'start'}">${v}</text>`).join('')}</svg>`+
 `<div class="reason"><b>${order.join(' → ')}</b>磁头移动的总距离是 ${dist.join(' + ')} = ${total} 个柱面。${k?'上届试卷只要求排顺序。':'每个柱面要 6 毫秒，总耗时是 '+total*6+' 毫秒。'}</div>`
 }
 if(name==='cache'){
 const request=[556,600,782,891,900,556,556,556,556,556],slots=[],capacity=[2,5,0][m];let io=0,old,hit
 for(let j=0;j<=i;j++){
 let ix=slots.indexOf(request[j]);hit=ix>=0;old=null
 if(hit)slots.splice(ix,1)
 else {io++;if(capacity&&slots.length===capacity)old=slots.shift()}
 if(capacity)slots.push(request[j])
 }
 const cost=capacity?`${io}T + ${i+1}t`:`${io}T`
 return stepper('十次读取的开销',i,10,`第 ${i+1} 次 · ${request[i]} 号块`,cells(request,i)+(capacity?`<div class="caption">左边的块最久没用，右边的块刚刚用过。</div>`+cells(Array.from({length:capacity},(_,n)=>slots[n]??'空位'),slots.length-1):'')+meters('',[['累计读盘',io+' 次'],['累计耗时',cost]]),
 (capacity?hit?'缓存命中，系统只复制数据。':`缓存未命中，系统${old?'淘汰 '+old+'，再':''}从硬盘读入 ${request[i]}。`:'系统每次都直接从硬盘读。')+(i===9?`每次读取平均需要 ${capacity?io/10+'T + t':'T'}。`:''),pick(['2 个位置','5 个位置','不用缓存'],m,'mode'))
 }
 if(name==='write'){
 const [a,b]=[[0,511],[0,199],[300,511]][m],read=+(m!==0&&k===0),write=+(b===511)
 return titlebar('改写一个 512 字节的数据块')+pick(['未命中','已命中'],k,'kind')+pick(['整块覆盖','只写开头','只写末尾'],m,'mode')+
 `<div class="bytebar single"><em style="left:${a/5.12}%;width:${(b-a+1)/5.12}%"></em><span>0</span><span>${a} 至 ${b} 号字节</span><span>511</span></div>`+
 meters((read?'进程要先等硬盘读回原块。':m?'原内容已经在可用的缓存中，进程无须等读盘。':'本次写入覆盖了每个字节，进程无须先读。')+(write?'修改到达块尾，系统发起异步写，写入者无须等写完。':'本次修改未到块尾，系统把该块标脏并延迟写回。'),[['同步读盘',read+' 次'],['异步写盘',write+' 次'],['本次合计',read+write+' 次']])
 }
 if(name==='index'){
 const len=s.len??(m?5000:102400)
 return titlebar('一个文件占多少块？')+pick(['课件 · 6 / 2 / 2','上届 · 8 / 1 / 1'],m,'mode')+
 `<div class="numberrow"><label>文件长度（字节）<input type="number" aria-label="文件长度（字节）" min="0" step="1" value="${len}"></label><button data-size="5000">5000</button><button data-size="102400">102400</button><button data-size="134656">134656</button></div><div class="indexresult">${indexResult(len,m)}</div>`
 }
 if(name==='fd'){
 return titlebar('两种打开方式')+pick(['两次独立 open','先 open 再 fork'],m,'mode')+`<div class="fdplot"><div><strong>${m?'父进程':'进程 A'} · fd 3</strong><strong>${m?'子进程':'进程 B'} · fd 3</strong></div><span>${m?'↘<br>↗':'→<br>→'}</span><div><strong>File 甲<br>位置 ${i}</strong>${m?'':'<strong>File 乙<br>位置 0</strong>'}</div><span>${m?'→':'↘<br>↗'}</span><div><strong>同一个<br>Inode</strong></div></div><div class="reason">${m?'父子进程共用同一份 File。孩子':'B 有自己的一份 File。B'} 下一次从位置 ${m?i:0} 读。文件内容是 abcdefghijk，因此下个字符是 <b>${'abcdefghijk'[m?i:0]}</b></div><div class="controls"><button data-step="reset">重置</button><button data-step="1" ${i>=10?'disabled':''}>${m?'父进程':'A'} 读 1 字节 ${svg('right')}</button></div>`
 }
}
function indexResult(len,m){
 const {n,cap,single,root,leaf,ix,d,group1,group2}=fileBlocks(len,m)
 if(!Number.isSafeInteger(len)||len<0||len>cap*512)return `<p role="alert">这种结构能表示的文件长度为 0 至 ${cap*512} 字节。你可以输入这个范围内的整数。</p>`
 return treeGraphic(fileBlocks(len,m))+meters(`本例假设每一个逻辑块都有对应的物理块。${len} ÷ 512 向上取整得到 ${n}。一层索引用 ${single} 张表。两层索引用 ${root} 张总表和 ${leaf} 张分表。这种结构最多存 ${cap} 块数据，共 ${(cap*512).toLocaleString('en-US')} 字节。`,[['数据块',n],['索引块',ix],['数据区总块数',n+ix]])
}
function mountLabs(){
 const worksheet=document.getElementById('worksheet')
 if(worksheet)mountWorksheet(worksheet)
 document.querySelectorAll('[data-lab]').forEach(el=>{
 const name=el.dataset.lab,s={i:0,m:0,k:name==='jobs'?1:0}
 if(modelList[name]){mountModel(el,name);return}
 if(traceRuns[name]){el.innerHTML=panel(name,s);attachTrace(el,name);return}
 function rerender(keep){
 const t=el.getBoundingClientRect().top
 el.innerHTML=panel(name,s)
 if(keep){
 const focus=el.querySelector(keep)
 if(focus&&!focus.disabled)focus.focus({preventScroll:true})
 const drift=el.getBoundingClientRect().top-t
 if(Math.abs(drift)>1&&t<180)window.scrollBy(0,drift)
 }
 }
 el.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return
 if(btn.hasAttribute('data-ref'))return
 const {step,mode,kind,open,size}=btn.dataset
 if(open!==undefined){el.querySelectorAll('.codeview>details').forEach(d=>d.open=open==='1');return}
 if(mode!==undefined){s.m=+mode;s.i=0;if(name==='index')s.len=undefined}
 if(kind!==undefined){s.k=+kind;s.i=0}
 if(step!==undefined)s.i=step==='reset'?0:Math.max(0,s.i+(+step))
 if(size!==undefined)s.len=+size
 rerender('[data-'+Object.keys(btn.dataset)[0]+'="'+Object.values(btn.dataset)[0]+'"]')
 })
 el.addEventListener('input',e=>{
 if(name==='index'){
 s.len=e.target.valueAsNumber
 el.querySelector('.indexresult').innerHTML=indexResult(s.len,s.m)
 }
 })
 rerender()
 })
}
function mountWorksheet(el){
 const heads=['状态','位置','优先数','停留秒数']
 const choices=[['运行','就绪','高睡','低睡'],['内存','盘交换区'],['−50','90','100','101','102','101 或 102','103']]
 const matrix=[
  ['高睡','盘交换区','−50','0'],
  ['就绪','内存','101 或 102','3'],
  ['运行','内存','90','0']
 ]
 const why=[
  ['A 等的那次读盘还没有结束。','你可以比较 A、B 各自能腾出的连续空间。','你可以回顾第 4 课，进程等待磁盘时会用哪个优先数？','你先判断 A 的位置是否改变。'],
  ['题目问的是 C 刚获选的那一刻。B 此时还在等设备吗？','你可以检查系统有没有移动 B。','题目只给了 B 原先的优先数。你可以检查 p_cpu 增加 10 后，除以 16 的商是否只有一种可能。','这段时间里，时钟经过了几个整秒？'],
  ['题目指定了这一刻谁在使用处理器。','一个进程必须先到哪里，才能使用处理器？','C 还没做完系统调用的下半段，它刚醒来时会沿用哪个数？','你先判断 C 的位置是否改变。']
 ]
 el.innerHTML=`<form class="workpad"><strong>我来填状态表</strong><p>你可以先判断谁在运行，再填位置。最后两列分别记录优先数和 p_time。题目如果允许两个优先数，你就选包含两个数的那一项。</p><div class="workhead"><span>进程</span>${heads.map(h=>`<span>${h}</span>`).join('')}</div>${matrix.map((row,i)=>{
  const who='ABC'[i]
  return `<div class="workrow"><b>${who}</b>${row.map((_,j)=>{
   const key='swap-'+i+'-'+j,attrs=`aria-label="${who} 的${heads[j]}" data-note="${key}"`,v=data.notes[key]||''
   return `<label><span>${heads[j]}</span>${j===3?`<input type="text" inputmode="numeric" placeholder="秒" maxlength="3" ${attrs} value="${esc(v)}">`:`<select ${attrs}><option value="">请选择</option>${choices[j].map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select>`}<small></small></label>`
  }).join('')}</div>`
 }).join('')}<div class="workactions"><button type="submit" class="btn primary">核对表格</button><button type="button" class="btn outline" data-emptytable>重新填写</button></div><div role="status" aria-live="polite"></div></form>`
 const form=el.querySelector('form'),fields=Array.from(form.querySelectorAll('[data-note]')),status=form.querySelector('[role=status]')
 const clearCheck=x=>{x.removeAttribute('aria-invalid');x.nextElementSibling.textContent='';status.textContent=''}
 form.addEventListener('input',e=>clearCheck(e.target))
 form.querySelector('[data-emptytable]').onclick=()=>{
  fields.forEach(x=>{x.value='';delete data.notes[x.dataset.note];clearCheck(x)})
  save();fields[0].focus()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  let firstMiss,firstHint,right=0,blank=0
  fields.forEach((x,k)=>{
   const i=Math.floor(k/4),j=k%4,v=x.value.normalize('NFKC').trim()
   const ok=v===matrix[i][j]||(j===3&&/^\d+$/.test(v)&&+v===+matrix[i][j])
   if(!v)blank++
   if(ok)right++
   else if(v&&!firstHint)firstHint=`${'ABC'[i]} 的${heads[j]}　${why[i][j]}`
   if(!ok&&!firstMiss)firstMiss=x
   x.nextElementSibling.textContent=ok?'✓ 正确':v?'待修改':'未填'
   x.setAttribute('aria-invalid',String(!ok))
  })
  status.textContent=right===12?'你填对了全部 12 格。你可以再说说，为什么 B 的优先数有两个可能值？':`你填对了 ${right} 格。${blank?'表中还有 '+blank+' 格没有填。':''}${firstHint||''}`
  if(firstMiss&&firstMiss.getBoundingClientRect().top<70)firstMiss.scrollIntoView({block:'center'})
 }
}
