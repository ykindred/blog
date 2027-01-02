'use strict';
// Small independent experiments. Only the controls and the diagram of the current
// experiment change. The reading position, other exercises and drafts survive.
const modelList={}
function model(id,lesson,title,lead,source,initial,draw,action,ranges=[]){
 modelList[id]={id,lesson,title,lead,source,initial,draw,action,ranges}
}
const mxBtn=(key,val,label,on,off=false)=>`<button type="button" data-mkey="${key}" data-mval="${val}"${on===undefined?'':` aria-pressed="${!!on}"`}${off?' disabled':''}>${label}</button>`
const mxPick=(key,active,labels)=>`<div class="mx-pick">${labels.map((v,i)=>mxBtn(key,i,v,active===i)).join('')}</div>`
const mxLine=(code,note)=>`<div class="mx-line"><code>${esc(code)}</code>${note?`<span>${note}</span>`:''}</div>`
const mxRead=(title,why)=>`<div class="mx-read"><b>${title}</b><p>${why}</p></div>`
const mxCell=(caption,value,sub='',kind='')=>`<div class="mx-cell ${kind}"><span>${caption}</span><b>${value}</b>${sub?`<small>${sub}</small>`:''}</div>`
const mxFlow=(...cells)=>`<div class="mx-flow">${cells.join('<span class="mx-arrow" aria-hidden="true">→</span>')}</div>`
const mxGroup=(...cells)=>`<div class="mx-grid">${cells.join('')}</div>`
const mxNum=(value,width=2)=>'0x'+value.toString(16).toUpperCase().padStart(width,'0')
function mxSteps(i,n,quiz=false){
 return `<div class="mx-controls">${mxBtn('i',i-1,svg('left')+(quiz?'上一题':'上一步'),undefined,i===0)}<span>${i+1} / ${n}</span>${mxBtn('i',i+1,(quiz?'下一题':'下一步')+svg('right'),undefined,i===n-1)}</div>`
}
function mxTrace(s,rows,diagram){
 const [code,title,note]=rows[s.i]
 return diagram+mxLine(code)+mxRead(title,note)+mxSteps(s.i,rows.length)
}
function modelKeywordsForSearch(){return {
 pidTable:'PID PPID Process p_pid p_ppid 下标 进程表 进程编号',
 sameTable:'进程表 PCB PID p_stat p_wchan u_procp 睡眠 唤醒 读盘',
 pcbMap:'PCB 进程控制块 PID User u_procp p_uid p_ppid',
 stateBits:'状态 p_stat p_flag SRUN SLOAD SSYS SNULL SWAIT SSLEEP SZOMB SSTOP SIDL',
 byteLayout:'PCB Process User 指针 小端序 '+[...processFields,...userFields].map(x=>x[2]).join(' '),
 pcbQuiz:'进程表 PID 自测 PCB',shortFirst:'SJF FCFS 周转 等待',getpidPath:'getpid EAX u_ar0 u_procp',
 wakeRows:'WakeUpAll SetRun p_wchan',remap:'页表 PPDA SwtchUStruct RetU',cpuBudget:'SetPri p_cpu p_pri HZ',
 interruptGate:'中断嵌套 EOI STI',pidLife:'PID PPID fork Clone wait exit SZOMB SNULL 进程表',
 swapGates:'Sched RunIn 盘交换区 p_time',diskAddress:'磁盘 柱面 磁头 扇区',
 dirtyCache:'缓存 LRU 脏块 延迟写',blockRoute:'Bmap i_addr 索引 逻辑块',fdShare:'fork open fd f_count f_offset 文件描述符'
}}
function matchingModels(query){
 const modelKeywords=modelKeywordsForSearch()
 return Object.values(modelList).filter(m=>normalized(m.title+m.lead+m.source+(modelKeywords[m.id]||m.keywords||'')).includes(query)).sort((a,b)=>a.lesson-b.lesson).map(m=>`<a class="entry" href="#learn/${m.lesson}/${m.id}"><b>${m.title}</b><small>${m.practice?'推演':'图解'} · 第 ${m.lesson} 课 ${svg('right')}</small><p>${m.lead}</p></a>`).join('')
}
function modelDirectory(){
 return '<p>你可以按课次选图。交互图解让你改动数据，章末推演让你根据变化预测下一步。图下的文件名和行号对应 Unix V6++ V1 源码。</p>'+matchingModels('')
}
function modelPanel(name){
 const m=modelList[name],s=m.initial()
 return `<div class="mx-head"><span>${m.practice?'章末推演':'交互图解'} · ${pad(m.lesson)}</span><button type="button" data-mreset>${svg('reset')}重置</button></div><h3 class="mx-title">${m.practice?'你来推下一步':m.title}</h3><p class="mx-lead">${m.lead}</p>`+
 m.ranges.map(([id,label,low,high,unit])=>`<label class="mx-range"><span>${label}<output>${s[id]}${unit}</output></span><input type="range" data-mrange="${id}" min="${low}" max="${high}" value="${s[id]}"></label>`).join('')+
 `<div class="mx-live" aria-live="polite" aria-atomic="false">${m.draw(s)}</div><div class="mx-foot">${m.source?`<span>${m.source}</span>`:''}<button data-pop="models">全部图解 ${svg('right')}</button></div>`
}
function mountModel(el,name){
 const m=modelList[name]
 let s=m.initial()
 el.classList.add('model')
 el.innerHTML=modelPanel(name)
 const live=el.querySelector('.mx-live')
 function refresh(button){
  const top=button?.getBoundingClientRect().top
  live.innerHTML=m.draw(s)
  for(const [id,,,,unit] of m.ranges){
   const node=el.querySelector(`[data-mrange="${id}"]`)
   node.value=s[id]
   node.parentElement.querySelector('output').textContent=s[id]+unit
  }
  if(!button||button.isConnected)return
  const {mkey:k,mval:v}=button.dataset
  const selector=k==='i'&&button.closest('.mx-controls')?null:`[data-mkey="${k}"][data-mval="${v}"]`
  let target=selector?live.querySelector(selector):live.querySelector(button.matches(':last-child')?'.mx-controls button:last-child':'.mx-controls button:first-child')
  if(!target)target=live.querySelector(`[data-mkey="${k}"]:not(:disabled)`)
  if(!target)return
  const drift=target.getBoundingClientRect().top-top
  if(top>65&&Math.abs(drift)<230&&Math.abs(drift)>1)window.scrollBy(0,drift)
  if(target.disabled)target=target.parentElement.querySelector('button:not(:disabled)')
  target?.focus({preventScroll:true})
 }
 el.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if('mreset' in b.dataset){s=m.initial();refresh();return}
  if(!b.dataset.mkey)return
  const key=b.dataset.mkey,value=Number(b.dataset.mval)
  if(!m.action?.(s,key,value))s[key]=value
  refresh(b)
 })
 el.addEventListener('input',e=>{
  const key=e.target.dataset.mrange
  if(!key)return
  s[key]=e.target.valueAsNumber
  refresh()
 })
 el.addEventListener('submit',e=>{
  if(!e.target.matches('[data-mfind]'))return
  e.preventDefault()
  const v=e.target.querySelector('input').valueAsNumber
  if(Number.isSafeInteger(v)&&v>=0){m.action(s,'find',v);refresh();live.querySelector('[data-mfind] input').focus({preventScroll:true})}
 })
}
// Four ordinary entries are shown beside the two special slots. The remaining
// slots are empty in this example, and the allocation history is illustrative.
const mxTable=[[0,null,'0 号'],[1,0,'1 号'],[12,1,'启动程序'],[27,12,'编辑器 A'],[41,12,'编辑器 B'],null]
const mxSlot=pid=>mxTable.findIndex(p=>p&&p[0]===pid)
model('pidTable',1,'进程编号 27 究竟存在哪一格？','你可以点一行读取它的字段，也可以输入编号反查下标。你先试试 27，再试试 3，看看两次查询为什么不同。','src/include/ProcessManager.h · 67、167 行　/　src/include/Process.h · 76–78 行',()=>({slot:3,query:27,find:0}),s=>{
 const p=mxTable[s.slot],i=s.slot
 const rows=mxTable.map((r,j)=>`<button type="button" class="mx-record ${s.find&&j<(i<0?6:i)?'checked':''}" data-mkey="slot" data-mval="${j}" aria-pressed="${i===j}"><span>[${j}]</span><span>${r?r[0]:'—'}</span><span>${r?r[1]??'—':'—'}</span><span>${r?r[2]:'空位'}</span></button>`).join('')
 const form=`<form data-mfind><label>PID<input type="number" min="0" max="2147483647" step="1" required value="${s.query}" aria-label="要查找的 PID"></label><button type="submit">查找编号</button></form>`
 const table=`<div class="mx-sheet"><div class="mx-record"><span>下标 i</span><span>p_pid</span><span>p_ppid</span><span>示例</span></div>${rows}<small>本例中，下标 6 至 99 对应的格子都空着。</small></div>`
 const quick=`<div class="mx-pick">${[27,3,0].map(n=>mxBtn('find',n,'查 PID '+n,s.find&&s.query===n)).join('')}</div>`
 if(i<0)return form+quick+table+mxLine('if (p.p_stat != SNULL && p.p_pid == wanted) …')+mxRead('本例中没有编号为 '+s.query+' 的进程',`这次顺序查找检查了 100 格。它先跳过空位，再比较有效记录里的编号。${s.query<100?'数组虽然有下标 '+s.query+'，但那一格并没有保存这个编号。':'下标的上限是 99。进程编号可以大于 99，系统仍要逐一比较有效记录。'}`)
 if(!p)return form+quick+table+mxLine(`process[${i}].p_stat == Process::SNULL`)+mxRead('系统可以把这个位置分给新进程','SNULL 表示空位。系统不会把空位里残留的数字当成有效的进程编号。新进程以后占用这一行时，系统会给它分配新的编号。')
 const parent=p[1]
 return form+quick+table+mxFlow(mxCell('数组位置',`process[${i}]`,`第 ${i+1} 格`),mxCell('这一格的字段','p_pid','int · 整数'),mxCell('读到的值',p[0],p[2],'yes'))+
 mxLine(`process[${i}].p_pid == ${p[0]}`)+mxRead(s.find?`顺序查找到第 ${i+1} 格时命中`:`你刚读的是下标 ${i} 处的记录`,
 parent==null?'系统启动时专门建立了 0 号进程。编号 0 在这条有效记录里有意义。你还要看这一行是否为空，才能分清它和回收后的空位。':`这行的 p_ppid 是 ${parent}。系统要找它的父进程，就得再找一行 p_pid 等于 ${parent} 的记录。本例中那行的下标是 ${mxSlot(parent)}。`)+
 (parent==null?'':`<div class="mx-pick">${mxBtn('find',parent,'查它的父进程 · PID '+parent)}</div>`)
},(s,key,v)=>{
 if(key!=='find'&&key!=='slot')return false
 s.find=Number(key==='find');s.slot=s.find?mxSlot(v):v
 s.query=s.find?v:mxTable[v]?.[0]??s.query
 return true
})
model('pcbMap',1,'同一份进程记录，为什么拆成两部分？','你可以在两次运行之间切换，沿着 User 里的指针找回进程表的那一行。两次运行属于同一位用户。图中的用户编号和目录名称都是例子。','src/include/User.h · 97–99、130、147 行　/　src/include/Process.h · 76–94 行',()=>({m:0}),s=>{
 const i=3+s.m,[pid,ppid,name]=mxTable[i]
 const cwd=s.m?'笔记目录':'作业目录'
 return mxPick('m',s.m,['编辑器 A','编辑器 B'])+
 `<div class="mx-map"><div class="mx-node"><b>${name} 的 User</b><p>当前目录 <code>u_cdir</code></p><p>${cwd}的记录地址</p><strong>u_procp = &amp;process[${i}]</strong></div><div class="mx-bridge">指向 <span>→</span></div><div class="mx-node"><b>process[${i}]</b><p>p_uid = 7</p><p>p_ppid = ${ppid}</p><strong>p_pid = ${pid}</strong></div></div>`+
 mxLine(`Process* p = u.u_procp;\nint pid = p->p_pid;  // ${pid}`)+mxRead(`用户编号是 7，进程编号是 ${pid}`,`系统读 ${name} 的 User 时，u_procp 保存的是第 ${i+1} 格的地址。程序按这个地址读 p_pid，得到 ${pid}。如果你只知道用户编号 7，就无法区分 A 和 B。`)
})
const mxStates=[
 ['SNULL','空位','这一项还没有有效进程，或者系统已经回收了这条记录。'],
 ['SSLEEP','高优先级睡眠','进程仍然在等事件。比如，进程等硬盘读完文件时可以进入这种睡眠。'],
 ['SWAIT','低优先级睡眠','进程仍然在等事件。例如，进程可以等用户在键盘上输入文字。'],
 ['SRUN','运行或就绪','进程已经不用等事件。调度程序还要检查它需要的内容是否在内存里。'],
 ['SIDL','创建中的过渡状态','内核正在创建进程。本版本在内存不足时会暂时把执行创建工作的进程标成 SIDL。'],
 ['SZOMB','已终止，等待回收','进程已经终止，系统暂时保留它的记录，供父进程收取结果。'],
 ['SSTOP','暂停','系统暂停了这个进程。它必须先离开暂停状态，才可能再次参与调度。']
]
model('stateBits',1,'你能用两个字段复算调度条件吗？','你可以先改状态，再开关 SLOAD 和 SSYS。左边的判断一次比较一个状态，右边的判断只提取最低的一位。','src/include/Process.h · 16–33 行　/　src/proc/ProcessManager.cpp · 730–736 行',()=>({state:3,load:1,sys:1}),s=>{
 const [name,meaning,reason]=mxStates[s.state]
 const inactive=s.state===0,flag=inactive?0:s.load+2*s.sys,ok=s.state===3&&!!(flag&1)
 const bin=n=>n.toString(2).padStart(4,'0')
 return mxPick('state',s.state,mxStates.map(([n],i)=>i+' '+n))+
 `<div class="mx-pick">${mxBtn('load',1-s.load,'SLOAD · 在内存',!!(flag&1),inactive)}${mxBtn('sys',1-s.sys,'SSYS · 系统进程',!!(flag&2),inactive)}</div>`+
 mxGroup(mxCell('状态 p_stat',name,'值为 '+s.state,s.state===3?'yes':'no'),mxCell('标志 p_flag',mxNum(flag),'二进制 '+bin(flag),flag&1?'yes':'no'))+
 mxLine(`p_stat == SRUN        // ${s.state} == 3  → ${s.state===3?'真':'假'}\n(p_flag & SLOAD) != 0 // ${bin(flag)} & 0001 → ${bin(flag&1)}`)+
 mxRead(meaning+' · '+(ok?'通过筛选':'本轮不能选'),reason+(ok?` 两项检查都通过了。${flag===3?'标志值 3 还包含 SSYS，直接写 p_flag == SLOAD 就会漏掉它。':''}系统还要比较优先数，才能决定下一位。`:s.state===3?' SLOAD 这一位为 0，系统还得先把内容搬回内存。':'') )+
 '<small>这张图只演算筛选条件。你可以独立设置两个字段，真实进程未必会经历图中的每一种组合。</small>'
})
model('shortFirst',2,'长作业让短作业先做，究竟能省多少时间？','两个作业同时到达，系统先做完一个再做另一个。你可以拖动两段时长，比较两个顺序下的总等待时间。','课件 2.1 · FCFS 与 SJF　/　两项作业同时到达',()=>({a:8,b:2}),s=>{
 const t=s.a+s.b,d=Math.abs(s.a-s.b)
 const order=first=>{
  const a=first==='A',x=a?s.a:s.b,other=a?'B':'A'
  return `<div class="mx-tape"><div><b>${first} 先做</b><span>平均等待 ${x/2} 秒</span></div><div class="mx-lane"><span style="width:${100*x/t}%" class="${a?'ma':'mb'}">${first}</span><span class="${a?'mb':'ma'}">${other}</span></div><div><small>0</small><small>${first} 在 ${x} 秒结束</small><small>${t} 秒</small></div></div>`
 }
 return order('A')+order('B')+mxLine(`A 先做：(0 + ${s.a}) / 2 = ${s.a/2}\nB 先做：(0 + ${s.b}) / 2 = ${s.b/2}`)+mxRead(d?`${s.a<s.b?'A':'B'} 先做，每个作业平均少等 ${d/2} 秒`:'两个顺序的平均等待时间相同',`第一个作业不必等。第二个作业要等前一个完整跑完。所以平均等待时间的差是 |${s.a} − ${s.b}| ÷ 2。两种顺序的总运行时间都是 ${t} 秒。`)
},null,[['a','A 的运行时间',1,12,' 秒'],['b','B 的运行时间',1,12,' 秒']])
model('getpidPath',3,'应用怎样读到自己的 PID？','你可以从第 1 课的两个进程中任选一个。调用 getpid 后，处理器进入内核。你跟着指针读一遍，就能看出函数末尾的 0 和应用收到的结果有什么关系。','src/interrupt/SystemCall.cpp · 424–430 行　/　src/include/User.h · 17、99、110 行',()=>({i:0,m:0}),s=>{
 const slot=s.m+3,pid=mxTable[slot][0],a=s.m?'B':'A'
 const steps=[
 ['int id = getpid();',`${a} 在用户态请求自己的编号`,`应用知道自己要问什么。内核负责找到当前进程的记录并把结果带回来。这里假设没有其他调度请求。`],
 ['User& u = Kernel::Instance().GetUser();','内核找到当前进程的 User',`内核把 ${a} 的专用记录取名为 u。User& 表示引用，u 和原来的记录指同一个对象。`],
 ['u.u_procp->p_pid',`内核读到 ${pid}`,`内核先取 u_procp，它指向 process[${slot}]。内核再沿这个指针读 p_pid。它已经知道记录的地址，所以不必遍历数组。`],
 ['u.u_ar0[User::EAX] = u.u_procp->p_pid;','内核把编号写进保存现场的相应位置',`u_ar0 指向保存的寄存器值，User::EAX 在源码里是下标 0。内核把将来要恢复到 EAX 的值改为 ${pid}。`],
 ['return 0;','内核里的处理函数结束了',`这句 0 交给调用 Sys_Getpid 的内核代码。上一步写在返回现场的 ${pid} 仍然在那里。`],
 [`id = ${pid};  // 应用看到的结果`,`${a} 回到用户态，id 得到 ${pid}`,`返回路径恢复寄存器，应用从 EAX 拿到 ${pid}。这条路径有两次模式切换，始终由 ${a} 执行，进程切换次数为 0。`]
 ]
 const i=s.i
 return mxPick('m',s.m,['A · PID 27','B · PID 41'])+mxTrace(s,steps,mxFlow(mxCell(i===0||i===5?'用户态':'核心态',`${a} 的 User`,i?'u_procp':'发起请求',i<2?'yes':''),mxCell('指向表项',`[${slot}]`,i>=2?'p_pid = '+pid:'等待读取',i===2?'yes':''),mxCell(i===5?'应用变量 id':'保存的 EAX',i>=3?pid:'—',i===5?'已返回':'返回位置',i>=3?'yes':'')))
},(s,k,v)=>{if(k==='m')s.i=0})
model('wakeRows',4,'同一次唤醒会命中几行？','三个进程在等两个不同的事件。你可以先选事件地址，再让内核逐行检查。内核每次只改符合条件的记录。','src/proc/ProcessManager.cpp · 799–809 行　/　src/proc/Process.cpp · 22–37、60–66 行',()=>({m:0,i:0}),s=>{
 const input=['0xA0','0xB0','0xC0'][s.m]
 const table=[['A','SSLEEP','0xA0'],['B','SWAIT','0xB0'],['C','SSLEEP','0xA0'],['D','SRUN','0']]
 const match=([,state,addr])=>state!=='SRUN'&&input===addr
 const count=table.slice(0,s.i).filter(match).length
 const rows=table.map((r,j)=>{
  const hit=j<s.i&&match(r)
  return `<div class="mx-record ${hit?'hit':''} ${j+1===s.i?'scanning':''}"><span>${r[0]}</span><span>${hit?'SRUN':r[1]}</span><span>${hit?0:r[2]}</span><span>${j>=s.i?'未查':hit?'唤醒':'跳过'}</span></div>`
 }).join('')
 const r=table[s.i-1]
 const msg=s.i===0?'内核还没有修改表项。你可以先预测，哪几行既在睡眠，地址又相同。':(match(r)?`${r[0]} 在 ${input} 上睡眠。SetRun 把它的等待地址清零，把状态改为 SRUN。`:r[1]==='SRUN'?`${r[0]} 本来就处于 SRUN，内核不会再唤醒它。`:`${r[0]} 虽然在睡，但它等的是 ${r[2]}，所以内核保留原记录。`)
 return mxPick('m',s.m,['事件 0xA0','事件 0xB0','事件 0xC0'])+`<div class="mx-sheet"><div class="mx-record"><span>进程</span><span>p_stat</span><span>p_wchan</span><span>结果</span></div>${rows}</div>`+mxLine(`(p_stat == SWAIT || p_stat == SSLEEP)\n    && p_wchan == ${input}`)+mxRead(`内核已查 ${s.i} 行，唤醒 ${count} 个进程`,msg+(s.i===4?' 内核查到第一项匹配后还会继续查。唤醒结束时，原来的处理程序仍然可以继续执行。':''))+mxSteps(s.i,5)
},(s,k)=>{if(k==='m')s.i=0})
model('remap',4,'同一个地址，怎样从 A 的 User 读到 B 的 User？','这里沿用课件的固定虚地址。为了看清变化，图里假设 A、0 号、B 的专用区分别在 20、30、60 号页框。图中每个页框有 4096 字节。','src/include/Kernel.h · 24–25 行　/　src/kernel/Kernel.cpp · 166–169 行　/　src/proc/ProcessManager.cpp · 144–178 行',()=>({i:0}),s=>{
 const steps=[
 ['SaveU(u.u_rsav);','A 先记住自己的核心栈位置','内核把 A 的 ESP、EBP 保存到 A 的 u_rsav 中，日后还可以沿着这个栈返回。'],
 ['SwtchUStruct(procZero);','内核把专用区改指向 0 号','内核修改第 1023 号页表项并刷新地址转换。固定虚地址已经能找到 0 号的 User，但处理器还没有恢复 0 号的栈寄存器。'],
 ['RetU();','0 号恢复自己的核心栈','内核从现在能看见的 User 中读出保存的 ESP 和 EBP。此时处理器才能沿 0 号的核心栈继续。'],
 ['Process* selected = Select();','0 号选出 B','这里的 selected 保存 B 在进程表里的地址。选出 B 这一步本身还没有改变专用区的映射。'],
 ['SwtchUStruct(selected);','同一虚地址现在指向 B','内核更新页表项。B 的 User 已经可见，栈寄存器仍待恢复。A 的专用区始终留在原来的页框内。'],
 ['RetU();','B 恢复自己的核心栈','内核从 B 的 User 恢复这两个寄存器。接下来执行的返回指令将从 B 的核心栈找返回地址。'],
 ['newu.u_MemoryDescriptor.MapToPageTable();','B 的应用地址也有了正确的对应关系','专用区和用户空间分两步切换。内核现在为 B 建立用户空间的映射，随后可以接着完成 B 上次没有做完的工作。']
 ]
 const a=[0,1,1,1,2,2,2][s.i],b=[0,0,1,1,1,2,2][s.i],names=['A','0 号','B'],frames=[20,30,60]
 return mxTrace(s,steps,mxFlow(mxCell('固定虚地址','0xC03FF000','低 12 位为 0'),mxCell('页表项 [1023]',frames[a]+' 号页框','高位决定位置','yes'),mxCell('物理起点',mxNum(frames[a]*4096,5),'页框号 × 4096'))+mxGroup(...names.map((n,i)=>mxCell(n,`${frames[i]} 号页框`,(i===a?'User 可见':'')+(i===a&&i===b?' · ':'')+(i===b?'栈寄存器':''),i===a?'yes':i===b?'no':''))))
})
model('cpuBudget',5,'同样跑一秒，优先数为什么会不同？','本例中的进程只做计算。内核按时处理整秒更新，再调用计算优先数的函数 SetPri。你可以切换两套时钟参数，再拖动运行比例，观察除以 16 的整数商。','课件 2.4　/　src/include/TimeInterrupt.h · 12–14 行　/　src/interrupt/TimeInterrupt.cpp · 69–125 行　/　src/proc/Process.cpp · 40–56 行',()=>({m:0,old:0,share:60,nice:0}),s=>{
 const hz=s.m?120:60,ticks=s.share*(s.m+1),before=Math.min(s.old+ticks,1024),after=Math.max(0,before-20),q=Math.floor(after/16),rem=after%16,pri=Math.min(255,100+s.nice+q)
 return mxPick('m',s.m,['课件 · 60 次','V1 源码 · 120 次'])+
 mxFlow(mxCell('本秒增加','+'+ticks,`${hz} × ${s.share}/60`),mxCell('扣除前',before,'上限 1024'),mxCell('扣除后',after,'下限 0','yes'))+
 `<div class="mx-notch" aria-hidden="true">${Array.from({length:16},(_,j)=>`<i class="${j<rem?'fill':''}"></i>`).join('')}</div>`+
 mxLine(`p_cpu = max(0, min(1024, ${s.old} + ${ticks}) - 20) = ${after}\n${after} = 16 × ${q} + ${rem}\np_pri = min(255, 100 + ${s.nice} + ${q}) = ${pri}`)+
 mxRead(`本次优先数是 ${pri}`,`内核只取 ${q} 个完整的 16。图里着色的 ${rem} 格是余数，${rem?'它们还不够再凑一组。':'这次恰好整除。'}在 p_nice 固定时，p_cpu 从 ${16*q} 到 ${16*q+15} 得到的商都相同。优先数越大，进程越靠后。`)
},null,[['old','原来的 p_cpu',0,1024,''],['share','一秒中运行了几份',0,60,' / 60'],['nice','调节量 p_nice',0,20,'']])
const mxIrqNames=['时钟','键盘','磁盘']
model('interruptGate',6,'第二个请求现在能插进来吗？','外层处理程序还没有返回。你可以选择它已经执行到哪一步，再改变新请求的来源。本例假设没有其他正在服务或被屏蔽的请求。','课件 2.5　/　src/interrupt/TimeInterrupt.cpp · 82–98 行（整秒处理路径）',()=>({outer:0,phase:1,next:2}),s=>{
 const outer=mxIrqNames[s.outer],req=mxIrqNames[s.next]
 const cpu=s.phase>0,controller=s.phase===2||s.next<s.outer,permit=cpu&&controller
 return '<small>外层处理程序</small>'+mxPick('outer',s.outer,mxIrqNames)+mxPick('phase',s.phase,['入口关中断','已执行 STI','STI、EOI 都已执行'])+
 '<small>这时到来的新请求</small>'+mxPick('next',s.next,mxIrqNames)+
 mxFlow(mxCell('处理器',cpu?'允许':'暂缓',cpu?'中断已开':'中断已关',cpu?'yes':'no'),mxCell('控制器',controller?'放行':'暂缓',s.phase===2?'已收到 EOI':`${outer}服务中`,controller?'yes':'no'),mxCell('新请求',permit?'可以进入':'暂时等待',req,permit?'yes':'no'))+
 `<div class="mx-stack">${permit?`<div>${req}处理程序 <small>新的一层</small></div>`:''}<div>${outer}处理程序 <small>${permit?'暂停，等内层返回':'继续执行'}</small></div><div>原来的应用 <small>等外层返回</small></div></div>`+
 mxRead(permit?'处理器先完成内层，再返回外层':'处理器暂时不会再压入一层现场',!cpu?'外层还没有开中断。即使新请求的优先级更高，处理器也暂时不接受它。':!controller?`控制器仍然记着外层的${outer}请求。新来的${req}请求没有更高的优先级。`:(s.phase===2?'EOI 清掉了控制器对外层请求的服务记录，但处理器仍在执行外层代码。':'新请求的中断优先级更高。')+' 内层保存的返回地址指向外层代码，所以内层返回时，处理器继续做之前暂停的事。')
})
model('pidLife',7,'同一个表项先后记录了哪两个进程？','我们沿用第 1 课的进程表。假设 12 号进程创建新孩子，下标 0 至 4 都已占用，下一次可发的编号是 42。内存足够，期间没有别的进程申请表项。','src/proc/ProcessManager.cpp · 57–82、357–371、410–443 行　/　src/proc/Process.cpp · 239–246、276–295 行',()=>({i:0}),s=>{
 const rows=[
 ['Process* child = 0;','父进程还没有找到位置','12 号进程在下标 2。它以前创建的 27 号和 41 号还占着下标 3、4。计数器已经发过 41。它只负责发号，进程表另行记录哪些位置空着。'],
 ['if (process[i].p_stat == Process::SNULL)\n    child = &process[i];','内核找到第一个空位','内核从下标 0 开始查表。下标 5 是第一个空位，child 保存它的地址。此时内核还没有给孩子发号。'],
 ['proc.p_pid = ProcessManager::NextUniquePid();\nproc.p_ppid = this->p_pid;','内核在第 6 格填入 42 和 12','Clone 先把孩子标为 SRUN 和 SLOAD。计数器把旧值 42 交给 p_pid，再加到 43。父进程的编号 12 进入 p_ppid。孩子继承用户编号，但有自己的进程编号。'],
 ['int x = fork();','父子两边各自从 fork 返回','父进程拿到 x = 42，孩子拿到 x = 0。孩子自己调用 getpid() 会得到 42。这里的 0 标记子进程这条执行分支，没有改动进程表里的 p_pid。'],
 ['current->p_stat = Process::SZOMB;','42 号已经退出，这一格还不能重用','假设孩子先执行 exit(3)。内核把它标为 SZOMB，父进程还需要知道谁退出了。退出值 3 也不会覆盖进程编号 42。'],
 ['u.u_procp->p_pid == process[i].p_ppid\n    && process[i].p_stat == Process::SZOMB','父进程执行 wait，先找自己的孩子','本例把源码中先后两次判断合在一起。27、41、42 的父编号都等于 12，只有 42 号已经终止。内核先把 42 记在父进程的返回现场。'],
 ['process[i].p_stat = Process::SNULL;\nprocess[i].p_pid = 0;\nprocess[i].p_ppid = -1;','第 6 格重新空了出来','内核清掉旧记录的身份字段。这里的 0 和 −1 是清理后的值。SNULL 已经说明这格为空，没有多出一个 0 号进程。父进程完成 wait 时仍然收到 42。'],
 ['proc.p_pid = ProcessManager::NextUniquePid();','第 6 格这次记录了 43 号','12 号再次创建孩子。系统找到的空位仍是下标 5。发号计数器上次已经走到 43，这一次先交出 43，再变成 44。旧进程 42 的记录已经被回收。']
 ]
 const i=s.i,empty=i<2||i===6,child=i===7?43:42,dead=i===4||i===5
 const code=empty?'SNULL':dead?'SZOMB':'SRUN'
 const view=mxGroup(mxCell('下一次发号',i<2?42:i===7?44:43,'计数器'),mxCell('固定的下标','5','第 6 格','yes'))+
 `<div class="mx-sheet"><div class="mx-record"><span>下标</span><span>p_pid</span><span>p_ppid</span><span>p_stat</span></div><div class="mx-record"><span>[2]</span><span>12</span><span>1</span><span>SRUN</span></div><div class="mx-record hit"><span>[5]</span><span>${empty?i===6?0:'—':child}</span><span>${empty?i===6?-1:'—':12}</span><span>${code}</span></div></div>`
 return mxTrace(s,rows,view)
})
model('swapGates',8,'哪一步才需要看停留秒数？','盘上的甲需要 30 KB 连续内存。系统只有一个可换出的普通进程乙，占 40 KB，未锁定。你可以改变空闲区、乙的状态和两边的停留时间。图中采用课件的选择规则。','课件 3.4 · 第 9–12 页　/　对照 src/proc/ProcessManager.cpp · 253–302 行',()=>({room:0,low:0,disk:2,mem:4}),s=>{
 const direct=!!s.room,cheap=!!s.low,ok=s.disk>=3&&s.mem>=2,swap=!direct&&(cheap||ok)
 const result=direct?'直接换入':swap?'先换出乙':'等待 RunIn'
 const high=!direct&&!cheap
 return mxPick('room',s.room,['内存已满','已有连续 30 KB'])+mxPick('low',s.low,['乙在高睡 SSLEEP','乙在低睡 SWAIT'])+
 mxFlow(mxCell('甲在盘上',s.disk+' 秒',!high?'无需计时':'至少 3 秒',!high?'':s.disk>=3?'yes':'no'),mxCell('乙在内存',s.mem+' 秒',!high?'无需计时':s.disk<3?'尚未检查':'至少 2 秒',!high||s.disk<3?'':s.mem>=2?'yes':'no'))+
 `<div class="mx-memory"><div style="flex:${swap||direct?3:4}" class="${swap||direct?'ma':'mb'}">${swap||direct?'甲 30 KB':'乙 40 KB'}</div>${direct?'<div class="mb" style="flex:4">乙 40 KB</div>':swap?'<div style="flex:1">余 10 KB</div>':''}</div>`+
 mxRead(result,direct?'已有足够大的连续空间。系统把甲直接放进去，乙留在原处。':cheap?'乙处于低优先级睡眠。内核优先把它搬到盘上，甲使用腾出的前 30 KB。两道时间判断都不会执行。':s.disk<3?'甲在盘上还没满 3 秒。即使乙在内存里待了很久，0 号这轮也会去等待重试。':!ok?'甲已等够 3 秒，但乙在内存里还没满 2 秒。系统先不动乙，以免刚搬进来又搬出去。':'两边都满足门槛。0 号先把乙换出，再重新查表。这时只有甲需要换入，系统把它放进刚腾出的连续空间。')
},null,[['disk','甲在盘上的停留时间',0,6,' 秒'],['mem','乙在内存的停留时间',0,6,' 秒']])
model('diskAddress',9,'第 3680 号记录，磁头要停在哪里？','每个柱面有 8 个磁头可用，每条磁道有 8 个扇区。每个扇区存一条记录，所有编号都从 0 开始。你可以在 3679 和 3680 之间来回切换。','基础题 10 · 第 1 页　/　本图使用题设的磁盘参数',()=>({n:3680}),s=>{
 const c=Math.floor(s.n/64),r=s.n%64,h=Math.floor(r/8),q=r%8
 const grid=Array.from({length:8},(_,j)=>`<div><span>磁头 ${j}</span>${Array.from({length:8},(_,k)=>mxBtn('n',64*c+8*j+k,k,j===h&&q===k)).join('')}</div>`).join('')
 return `<div class="mx-pick">${[63,64,3679,3680,3712].map(n=>mxBtn('n',n,n,s.n===n)).join('')}</div><div class="mx-disk"><b>第 ${c} 号柱面 · 每行从扇区 0 到 7</b>${grid}</div>`+
 mxLine(`${s.n} = ${c} × 64 + ${r}\n${r} = ${h} × 8 + ${q}`)+mxRead(`位置为（${c}，${h}，${q}）`,`每填满 64 条，系统才走到下一个柱面。剩下的 ${r} 条又填满了 ${h} 条磁道。因此，第 ${s.n} 号记录落在磁头 ${h} 下方的第 ${q} 号扇区。你也可以点击格子，反过来求记录编号。`)
},null,[['n','记录编号',0,4095,'']])
function cacheStart(){return {slots:[],reads:0,writes:0,log:[],undo:[],note:'缓存最初是空的。你可以依次点“改 A”“读 B”“读 A”“读 C”，再观察最先被淘汰的是谁。'}}
function cacheAction(s,k,v){
 if(k==='undo'){const last=s.undo.pop();if(last)Object.assign(s,last);return true}
 if(k!=='access')return false
 s.undo.push({slots:s.slots.map(x=>({...x})),reads:s.reads,writes:s.writes,log:[...s.log],note:s.note})
 if(s.undo.length>50)s.undo.shift()
 const dirty=v>=3,name='ABC'[v%3]
 s.log=[...s.log,v===6?'写回':(dirty?'改':'读')+name].slice(-6)
 if(v===6){
  const n=s.slots.filter(x=>x.dirty).length
  s.writes+=n;s.slots.forEach(x=>x.dirty=false)
  s.note=`系统把 ${n} 个脏块写回硬盘。缓存里的副本仍然有效。本图保留它们原来的使用顺序。`
  return true
 }
 const i=s.slots.findIndex(x=>x.name===name)
 let x={name,dirty:false},desc=''
 if(i===-1){
  if(s.slots.length===2){
   const ev=s.slots.shift()
   if(ev.dirty){s.writes++;desc=`最久没用的 ${ev.name} 有修改，系统先把它写回一次。`}
   else desc=`最久没用的 ${ev.name} 没有待写回的内容，系统可以直接复用它的位置。`
  }
  s.reads++
  desc+=dirty?`系统只改 ${name} 的第一个字节，所以它先读入整块，保留其余 511 个字节。`:`缓存里没有 ${name}，系统从盘上读一次。`
 }else{
  x=s.slots.splice(i,1)[0]
  desc=`${name} 已经在缓存中。系统直接使用这份副本，本次不必读盘。`
 }
 if(dirty){x.dirty=true;desc+='修改没有到达块尾，系统先把它标为脏块。'}
 s.slots.push(x)
 s.note=desc+`${name} 刚被使用，所以它排在右边。`
 return true
}
model('dirtyCache',10,'你改过的块什么时候才会写盘？','本例只有两格缓存。每次“改”都只修改一块的第一个字节。图中只计算数据块的读写，系统不预读其他块。左边的块最久没用，右边的块最近刚用过。','src/fs/INode.cpp · 188–222 行　/　src/dev/BufferManager.cpp · 115、355–363、383–398 行',cacheStart,s=>{
 const buttons=['读 A','读 B','读 C','改 A','改 B','改 C'].map((v,j)=>mxBtn('access',j,v))
 const cells=[...s.slots]
 while(cells.length<2)cells.unshift(null)
 return `<div class="mx-access">${buttons.join('')}</div>`+
 mxGroup(...cells.map((x,i)=>x?mxCell(i?'最近使用':'较早使用','块 '+x.name,x.dirty?'脏 · 待写回':'干净',x.dirty?'no':'yes'):mxCell('缓存','空位','可用')))+
 `<div class="mx-pick">${mxBtn('access',6,'统一写回')}${mxBtn('undo',0,'撤销一步',undefined,!s.undo.length)}</div>`+
 mxRead(`读盘 ${s.reads} 次　写盘 ${s.writes} 次`,s.note)+`<small>最近操作　${s.log.join(' → ')||'空'}</small>`
},cacheAction)
function blockRoute(n){
 if(n<6)return [n]
 if(n<262)return [6+Math.floor((n-6)/128),(n-6)%128]
 const d=n-262
 return [8+Math.floor(d/16384),Math.floor(d/128)%128,d%128]
}
model('blockRoute',11,'逻辑块号怎样变成一串数组下标？','本图使用课件和 V1 源码的 6、2、2 结构。你可以试试 5 和 6、261 和 262 这两对相邻编号。每跨过一个边界，系统要多查一层。','src/include/INode.h · 46–50、145 行　/　src/fs/INode.cpp · 243–385 行',()=>({n:262}),s=>{
 const [slot,first,last]=blockRoute(s.n),depth=last!=null?2:first!=null?1:0,d=s.n-(depth===2?262:depth===1?6:0)
 const tabs=[5,6,9,133,134,261,262,390,16646,33029].map(n=>mxBtn('n',n,n,s.n===n)).join('')
 const address=Array.from({length:10},(_,j)=>`<span class="${slot===j?'lit':''}">${j}</span>`).join('')
 const flow=[mxCell('入口',`i_addr[${slot}]`,['直接地址','一次间接','二次间接'][depth],'yes')]
 if(depth)flow.push(mxCell(depth===2?'总表下标':'索引块内下标',`[${first}]`))
 if(depth===2)flow.push(mxCell('分表下标',`[${last}]`))
 const detail=depth===0?'这 6 个格子直接保存物理块号，系统不需要再读索引表。':depth===1?`前 6 块已有直接地址，所以系统先减 6。每张表能放 128 项，商告诉你用哪张表，余数告诉你查表内哪一项。`:`前 6 + 2 × 128 = 262 块已经有位置。每张总表管理 128 × 128 个数据块。系统先确定用哪张总表，再用剩下的数量除以 128。商给出分表编号，余数给出分表内的下标。`
 const expr=depth===0?`i_addr[${slot}]`:depth===1?`${s.n} − 6 = ${d} = ${slot-6} × 128 + ${first}\n入口下标 = 6 + ${slot-6} = ${slot}`:`${s.n} − 262 = ${d}\n${d} = ${slot-8} × 16384 + ${first} × 128 + ${last}\n入口下标 = 8 + ${slot-8} = ${slot}`
 return `<div class="mx-pick">${tabs}</div><div class="mx-index">${address}</div>`+mxFlow(...flow)+mxLine(expr)+mxRead(`从内存中的 Inode 出发，沿途有 ${depth} 个索引块`,detail+' 这些下标只告诉你查哪里。题目还要给出相应表项的内容，你才能写出最终的物理块号。')
},null,[['n','逻辑块号',0,33029,'']])
function fdStart(){return {m:0,offset:[0,0],open:[true,true],msg:'两边的描述符都等于 3。你可以让 A 先读 2 字节，再让 B 读 2 字节。'}}
function fdAction(s,k,v){
 if(k==='m'){Object.assign(s,fdStart(),{m:v});return true}
 if(!['close','read','seek'].includes(k))return false
 const who=v?'B':'A',idx=s.m?v:0,before=s.offset[idx]
 if(k==='close'){
  s.open[v]=false
  const remains=!s.m&&s.open[1-v]
  s.msg=`${who} 关闭了自己的 3 号描述符。`+(remains?'另一方还在引用这份 File，所以它的偏移量仍然保留。':'这份 File 的引用计数降到 0，系统可以释放它。磁盘上的文件仍然存在。')
 }else if(k==='seek'){
  s.offset[idx]=0
  s.msg=`${who} 把这份 File 的偏移量设回 0。`+(!s.m&&s.open[1-v]?'另一方下次也将从开头读。':'这个操作只改动这份打开记录。')
 }else{
  const chars='ABCDEFGHIJK'.slice(before,before+2)
  s.offset[idx]+=chars.length
  s.msg=chars.length?`${who} 从偏移量 ${before} 读到了 ${chars}，实际读入 ${chars.length} 个字节。这份 File 的 f_offset 变为 ${s.offset[idx]}。`:`${who} 已经到达文件末尾。本次 read 返回 0，偏移量保持在 11。`
 }
 return true
}
model('fdShare',12,'两个 3 号描述符会共用读写位置吗？','两个进程都能读同一份 11 字节文件。第一种模式让 B 继承 A 的打开记录，第二种模式让它们分别打开文件。你可以在两种模式里按相同顺序操作。','src/include/File.h · 32–34、47、79 行　/　src/proc/Process.cpp · 302–304 行　/　src/fs/FileManager.cpp · 361–372 行',fdStart,s=>{
 const count=s.open.filter(Boolean).length
 const row=j=>`<div class="mx-fd">${mxCell(`进程 ${j?'B':'A'}`,s.open[j]?'fd = 3':'已关闭',s.open[j]?`指向 File ${s.m?j:0}`:'空位')}<div class="mx-pick">${mxBtn('read',j,'读 2 字节',undefined,!s.open[j])}${mxBtn('seek',j,'回开头',undefined,!s.open[j])}${mxBtn('close',j,'关闭',undefined,!s.open[j])}</div></div>`
 const files=Array.from({length:s.m?2:1},(_,j)=>{
  const n=s.m?Number(s.open[j]):count,pos=s.offset[j]
  if(!n)return `<div class="mx-bytes"><b>File ${j} 已释放</b></div>`
  return `<div class="mx-bytes"><b>File ${j}　f_count = ${n}　f_offset = ${pos}</b><div>${Array.from('ABCDEFGHIJK·',(c,i)=>`<span class="${pos===i?'lit':''}">${c}</span>`).join('')}</div></div>`
 }).join('')
 return mxPick('m',s.m,['先 open 再 fork','两边独立 open'])+row(0)+row(1)+files+mxRead(count?'色块标出下一次读取的位置，末尾用 · 表示':'两份描述符都已关闭',s.msg)
},fdAction)
const processFields=[
 [0,2,'p_uid','所属用户','short',7,'同一位用户启动的两次编辑器都记着 7。系统不能只靠这项区分它们。'],
 [2,2,'对齐空隙','编译器留出的空间','无',null,'前面的 short 只占 2 字节。这个版本的编译器在这里留出 2 字节，让后面的 int 从 4 的整数倍处开始。内核没有给这两字节分配字段。'],
 [4,4,'p_pid','自己的进程编号','int',27,'程序可以向内核询问自己的编号。这个操作叫作 getpid，内核把这里的整数交给调用者。这个编号和记录的内存地址各有自己的用途。'],
 [8,4,'p_ppid','父进程的编号','int',12,'父进程 12 在下标 2。这里存 12，所以你要比较另一条记录的 p_pid，才知道它在第几格。'],
 [12,4,'p_addr','可交换部分的位置','unsigned long',null,'内核在进程驻留内存时用这一项记起始物理地址。进程换出后，这一项改记交换区里的位置。第 8 课会跟踪这次改写。'],
 [16,4,'p_size','可交换部分的大小','unsigned int',null,'这个数以字节为单位。内核把能够共用的程序代码另外管理，避免在这里重复计算。'],
 [20,4,'p_textp','共享代码的记录地址','Text*',null,'两个编辑器可以执行同样的指令。这个指针让内核找到描述这份共享代码的记录。'],
 [24,4,'p_stat','调度状态','ProcessState',3,'本例中的 3 表示 SRUN。这个值无法单独说明处理器此刻在运行谁。'],
 [28,4,'p_flag','组合标志','int',1,'本例的标志值是 1，最低位 SLOAD 已经置 1。它和前面值为 3 的状态字段是两项独立的数据。'],
 [32,4,'p_pri','优先数','int',102,'系统选进程时会比较这些数。第 4 课会解释，为什么较小的数反而会排在前面。'],
 [36,4,'p_cpu','近期处理器用量','int',40,'第 5 课会让你把本秒收到的滴答加进来，再扣掉整秒衰减量。'],
 [40,4,'p_nice','优先数调节量','int',0,'第 5 课会把它和近期处理器用量一起代入优先数公式。'],
 [44,4,'p_time','在当前位置停留的秒数','int',3,'第 8 课用这个数决定进程是否适合换入或换出。'],
 [48,4,'p_wchan','正在等待的事件地址','unsigned long',0,'本例中进程无需等待，字段为 0。第 4 课会让多个进程等在同一个地址上。'],
 [52,4,'p_sig','信号相关记录','int',null,'源码预留了处理信号所用的字段。考纲排除了信号处理，本课只标位置。'],
 [56,4,'p_ttyp','终端记录的地址','TTy*',null,'终端是进程用来与人交互的输入输出设备。这一项让内核找到相应记录。'],
 [60,4,'p_sigmap','信号相关标志','unsigned long',null,'这个字段占用最后 4 字节。下一项 Process 会从偏移 64 处开始。']
]
const userFields=[
 [0,8,'u_rsav','切换时保存的位置','unsigned long[2]',null,'第 4 课的 SaveU 在这里保存两个寄存器值。它们帮助进程找回暂停时使用的核心栈。'],
 [8,8,'u_ssav','额外的一组保存位置','unsigned long[2]',null,'内核在另一些恢复路径上需要单独保存寄存器。比如第 8 课里，子进程创建时可能就被放在盘上。'],
 [16,4,'u_procp','指向自己的表项','Process*',0,'内核先从这里取出表项地址，再按表项里 p_pid 的偏移量读取编号。'],
 [44,4,'u_ar0','寄存器保存区的地址','unsigned int*',null,'第 3 课的 getpid 沿这个指针写回编号。这里放的是地址，具体返回值放在它指向的保存区内。'],
 [228,4,'u_cdir','当前目录的记录地址','Inode*',null,'程序只给出相对路径时，内核需要从当前目录出发查找文件。第 12 课会从这里讲起。'],
 [440,60,'u_ofiles','打开文件的表','OpenFiles',null,'这个版本用 15 个指针保存打开的文件，每个指针占 4 字节，所以这张表正好占 60 字节。第 12 课会让你改动其中一格。']
]
function mxLayout(s){
 const slot=3+s.m,base=0x1000+64*slot
 const defs=s.scope?userFields:processFields
 const [offset,size,key,label,type,example,meaning]=defs[s.field]
 const value=key==='u_procp'?base:key==='p_pid'&&s.m?41:example
 const hex=value==null?'':Array.from({length:size},(_,j)=>mxNum((value>>>(j*8))&255).slice(2)).join(' ')
 const bits=value==null?'':`<div class="mx-byteRow">${hex.split(' ').map((v,i)=>`<div><small>+${offset+i}</small><b>${v}</b></div>`).join('')}</div>`
 const index=s.scope?`<div class="mx-fields">${defs.map(([start,len,id],j)=>mxBtn('field',j,`<small>+${start} … ${start+len-1}</small>${id}`,j===s.field)).join('')}</div>`:
 `<div class="mx-struct">${defs.map(([start,len,id],j)=>mxBtn('field',j,`<small>+${start}</small><b>${j===1?'空隙':id}</b>`,j===s.field)).join('')}</div>`
 const calc=s.scope?`User 的起点 + ${offset} 字节`:`process[${slot}]：0x1000 + ${slot} × 64 = ${mxNum(base)}\n${key}：${mxNum(base)} + ${offset} = ${mxNum(base+offset)}`
 let note=meaning
 if(key==='p_pid')note+=` 这次你选中的是 ${value} 号进程。编号的十六进制写法是 ${mxNum(value,8)}。这台 x86 机器把低位字节 ${mxNum(value)} 放在地址最小的位置。`
 if(key==='u_procp')note+=` 本例先取得 ${mxNum(base)}，再加 4，最终在 ${mxNum(base+4)} 读到 ${s.m?41:27}。`
 return mxPick('m',s.m,['A · PID 27','B · PID 41'])+mxPick('scope',s.scope,['Process · 64 字节','User · 512 字节'])+
 `<small>${s.scope?'下图只列常用成员，数字表示它们各自的字节范围。':'下图从左到右逐行排布。每个带 + 的数都是相对这一格起点的十进制偏移量。'}</small>`+
 index+mxLine(calc)+bits+mxRead(`${key} · ${label}`,`这段空间从偏移 ${offset} 到 ${offset+size-1}，共 ${size} 字节。${type==='无'?'':`源码把它声明为 ${type}。`}${note}`)
}
model('byteLayout',1,'一条 Process 记录里的 64 字节','这个版本的 Process 每格占 64 字节。图里的地址和字段值是算例，偏移量取自 V1 随附的编译结果。你可以改选 B，再点开 User 的 u_procp。','src/include/Process.h · 76–99 行　/　src/include/User.h · 97–147 行　/　targets/objs/process.o 的类型信息',()=>({m:0,scope:0,field:2}),mxLayout,(s,k)=>{if(k==='scope')s.field=2})
const mxDrills=[
 ['process[3].p_pid = 27，process[3].p_ppid = 12。内核要找父进程，应该查什么？',['process[12]','p_pid 等于 12 的有效表项','p_ppid 等于 27 的表项'],1,'12 是父进程的编号。它可以出现在任意有效表项里。第 1 课的例子里父进程恰好在下标 2。'],
 ['u.u_procp 保存 &process[3]，这一格的 p_pid 是 27。表达式 u.u_procp->p_pid 的值是多少？',['3','第 4 格的地址','27'],2,'u_procp 自己保存的是地址。箭头让程序顺着它再去读一个字段，所以最后得到 27。'],
 ['假设数组从地址 0x1000 开始。你要读 process[3].p_pid，应该从哪里读？',['0x10C4','0x10C0','0x100C'],0,'三格共 3 × 64 = 192 字节，即 0xC0。程序先走到 0x10C0，再加上 p_pid 的 4 字节偏移。'],
 ['一条记录的 p_stat 和 p_flag 都是 3。你只看这两个数，能确定什么？',['这个进程正在运行','这是空位','这个进程通过了状态和内存两项检查'],2,'p_stat 的 3 代表 SRUN。p_flag 的 3 同时含有 SLOAD 和 SSYS。你还没有看到当前进程的指针，不能断定它正在运行。'],
 ['两个进程的 p_uid 都是 7，p_ppid 都是 12，它们的 p_pid 可以分别是 27 和 41 吗？',['可以','不可以，它们必须使用同一个 PID'],0,'它们可以由同一位用户启动，也可以有同一个父进程。内核仍要分别标识这两次运行。']
]
model('pcbQuiz',1,'你能把编号、下标和地址分开吗？','你可以先在纸上写出一行代码，再选答案。每道题都沿用上面的例子。','第 1 课 · 进程表自测',()=>({i:0,answers:[]}),s=>{
 const [question,opts,correct,explain]=mxDrills[s.i],v=s.answers[s.i]
 const count=mxDrills.filter((q,i)=>s.answers[i]===q[2]).length
 return `<div class="mx-quiz"><b>${esc(question)}</b>${opts.map((label,j)=>mxBtn('answer',j,'ABC'[j]+'　'+esc(label),v===j)).join('')}</div>`+
 (v===undefined?'':mxRead(v===correct?'你选对了。':'正确选项是 '+('ABC'[correct])+'。',explain))+mxSteps(s.i,mxDrills.length,true)+`<small>你目前答对了 ${count} / ${mxDrills.length} 题。这组题用来随手检验理解，网页不把它计入题库成绩。</small>`
},(s,k,v)=>{if(k==='answer'){s.answers[s.i]=v;return true}})
model('sameTable',1,'A 等待读盘时，进程表哪里变了？','两个编辑器都在内存里。我们只看下标 3 和 4，其他进程暂时都在等事件。你可以先盯着 PID 看一遍，再看 p_stat 和表示当前进程的指针。','src/proc/Process.cpp · 22–37、70–121 行　/　src/proc/ProcessManager.cpp · 727–736 行',()=>({i:0}),s=>{
 const rows=[
 ['u.u_procp == &process[3]','A 正在运行，B 已经就绪','两行的状态都是 3，标志的最低位也都是 1。当前进程的指针指向下标 3，内核据此知道处理器正在为 A 工作。'],
 ['A: p_wchan = 0xA0; p_stat = SSLEEP;','A 等硬盘，B 接手处理器','A 发出了读盘请求。内核记下它在等哪个事件，把它的状态从 3 改成 1。A 让出处理器，系统随后选中 B。图中显示的是换到 B 之后的结果。'],
 ['A: p_wchan = 0; p_stat = SRUN;','硬盘已经读完，A 刚刚醒来','B 正在执行这次读盘完成后的处理程序。它找到等待地址匹配的 A，清掉 A 的等待地址并把状态改回 3。此刻还没重新调度，当前进程的指针仍然指向 B。'],
 ['u.u_procp == &process[3]','系统重新选择后，A 才继续执行','本例中，A 刚从读盘等待中醒来，它的优先数比 B 小。系统在合适的时机选中 A，A 从上次停下的位置继续。两行的 PID 和数组下标始终没有改变。']
 ]
 const b=s.i===1||s.i===2,sleep=s.i===1
 const table=`<div class="mx-sheet mx-same"><div class="mx-record"><span>下标</span><span>p_pid</span><span>p_stat</span><span>p_wchan</span></div>
 <div class="mx-record ${b?'':'hit scanning'}"><span>[3]</span><span>27</span><span>${sleep?'1 SSLEEP':'3 SRUN'}</span><span>${sleep?'0xA0':'0'}</span></div>
 <div class="mx-record ${b?'hit scanning':''}"><span>[4]</span><span>41</span><span>3 SRUN</span><span>0</span></div></div>`
 return mxTrace(s,rows,table+mxGroup(mxCell('处理器正在为谁工作',b?'B · PID 41':'A · PID 27','当前 User 的 u_procp','yes'),mxCell('指针指向',`process[${b?4:3}]`,sleep?'A 在等磁盘':b?'A 已就绪':'B 已就绪')))
})
