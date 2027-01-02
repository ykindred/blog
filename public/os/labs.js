'use strict';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const cells=(v,active=-1)=>`<div class="cells">${v.map((x,i)=>`<div class="${active===i?'active':''}">${x}</div>`).join('')}</div>`
const meters=(label,rows)=>`<div class="metrics">${rows.map(([n,v])=>`<div><small>${n}</small><strong>${v}</strong></div>`).join('')}</div>${label?`<p>${label}</p>`:''}`
const labdata={
 state:['A 的状态变化',['A 在排队','A 被选中','A 发出读盘请求','硬盘送来数据','A 再次被选中','A 用完时间片'],[
 ['就绪','B','A 有指令可以执行，处理器还在为 B 做计算。'],
 ['运行','A','系统把处理器交给 A。B 还有计算要做，它回到就绪状态。'],
 ['阻塞','B','A 需要的数据还没有到。A 主动让出处理器，系统选 B 接着算。'],
 ['就绪','B','系统唤醒 A。此刻 B 仍在运行，A 只是在排队。'],
 ['运行','A','调度程序选中 A，A 终于能使用读到的文字。'],
 ['就绪','B','A 还有事要做。它还具备运行条件，只需要重新排队。']
 ]],
 timer:['上届试卷 · 三个进程共用一个闹钟',['第 1000 秒','第 1010 秒','第 1020 秒','第 1030 秒','逐个复查','第 1100 秒','第 1110 秒'],[
 [1100,'睡到 1100','尚未设置','尚未设置','A 请求睡 100 秒。旧时刻已经无效，所以 A 登记 1100。'],
 [1100,'睡到 1100','睡到 1110','尚未设置','B 请求睡 100 秒。1110 比 1100 晚，B 保留原先的 tout。'],
 [1030,'睡到 1100','睡到 1110','睡到 1030','C 只睡 10 秒。1030 更早，C 把公共闹钟拨到 1030。'],
 [1030,'就绪','就绪','就绪','Clock 发现 time 等于 tout，唤醒全部三人。谁先上处理器还要看 Select。'],
 [1100,'再次入睡','再次入睡','等待结束','假设 A 先检查，它把过期的 1030 改成 1100。B 保留 1100。C 到期，可以返回。即使 B 先检查，A 随后也会把 1110 改成 1100。'],
 [1110,'等待结束','再次入睡','等待结束','Clock 唤醒 A、B。A 已到期，B 再等 10 秒，并把 tout 设成 1110。'],
 [1110,'等待结束','等待结束','等待结束','B 到期。此后没人等待，这个过期的 tout 可以保留。']
 ]],
 fork:['父子进程分别打印什么？',['创建前','创建后','各走一支','公共语句'],[
 ['i = 10','还没有子进程','只有原进程执行了变量初始化。'],
 ['x > 0，i = 10','x = 0，i = 10','fork 让两个进程接着执行。每个进程有自己的一份 i。'],
 ['i = 20，输出 20','i = 10，输出 10','父进程给 i 加 10。子进程绕过这个加法。'],
 ['再次输出 20','再次输出 10','最后一条打印语句位于两个分支之外，父子双方都会执行。程序总共输出两个 20、两个 10。题目没有限制双方的交错顺序。']
 ]],
 swap:['P3 在硬盘上等到数据后',['初始状态','P2 读盘','P2 恢复','P3 被唤醒','0 号换出 P1','P3 换入'],[
 ['P2','低睡 · 内存','运行 · 内存','低睡 · 盘上','0 号进程等在 RunOut。P1 从 0x00408000 开始占 40 KB，P2 从 0x00430000 开始占 30 KB。'],
 ['空转','低睡 · 内存','高睡 · 内存','低睡 · 盘上','P2 缺少文件数据而入睡。系统没有合格的 SRUN，0 号进程执行空转等待。'],
 ['P2','低睡 · 内存','运行 · 内存','低睡 · 盘上','题目指定 P2 已完成自己的读盘，回到应用。此时 P3 等待的另一项操作完成。'],
 ['P2','低睡 · 内存','处理中断','就绪 · 盘上','P2 执行处理程序，唤醒 P3，也唤醒等在 RunOut 的 0 号进程。P3 尚无 SLOAD。'],
 ['0 号','低睡 · 盘上','就绪 · 内存','就绪 · 盘上','0 号以 −100 获选。P1 处于 SWAIT，代价低。它被换出后留下了 40 KB 连续空间。'],
 ['P3','低睡 · 盘上','就绪 · 内存','运行 · 内存','P3 用原 P1 的地址 0x00408000，余下 10 KB。P1 和 P3 的驻留时间清零。0 号重新等在 RunOut，P3 接着完成下半段。']
 ]],
 path:['路径 /usr/ast/Jerry',['从根出发','查 usr','取得 usr','查 ast','取得 ast','查 Jerry','打开 Jerry'],[
 [0,0,'根目录的 1 号 inode 已经在内存。它告诉系统，根目录的内容放在 101 号块。'],
 [1,0,'系统读 101 号块，找到名字 usr。这一项登记的 inode 号是 56。'],
 [2,1,'系统读取 56 号 inode，得知 usr 的目录数据在 132 号块。'],
 [3,1,'系统读 132 号块，找到 ast 的编号 30。'],
 [4,2,'系统读 30 号 inode，得知 ast 的目录数据在 406 号块。'],
 [5,2,'系统读 406 号块，找到 Jerry 的编号 80。如果题目只问目录搜索，系统到这里共读盘 5 次。'],
 [6,3,'如果 open 还需加载目标的 80 号 inode，且该记录也未命中，系统再读一次。此时还没读取 Jerry 的正文。']
 ]],
 jerry:['Jerry 文件的读写位置',['刚打开','定位','读 12 字节','读 238 字节','写 274 字节','写 26 字节'],[
 [0,750,0,'文件长度是 750。open 完成后，位置指向第一个字节。'],
 [500,750,0,'seek 从文件开头跳到 500。这条语句没有复制数据。'],
 [512,750,12,'系统读入物理块 123 的最后 12 字节，位置刚好来到编号为 1 的逻辑块开头。逻辑块从 0 编号。'],
 [750,750,250,'系统从命中的 124 取出剩下的 238 字节，到达文件末尾。read 一共返回 250。'],
 [1024,1024,274,'一次新的 write 请求写 300 字节。系统先写完 124 的后 274 字节，碰到块尾，安排异步写。'],
 [1050,1050,300,'系统给逻辑块 2 分配一个新盘块。按题目给出的流程，系统先从硬盘读入这一块，再改前 26 字节。系统把改动留在缓存里，稍后才写回硬盘。']
 ]]
}
const nestData=[
 [
 ['PX · 应用','没有',0,'PX 在用户态运行。PA 的定时器将到期，PB 还在等磁盘。'],
 ['PX · 时钟','没有',0,'时钟先到。PX 把整秒时间推进到 900，随后执行 STI 并发送 EOI。'],
 ['PX · 时钟 / 磁盘','PB',1,'控制器已经收到 EOI。磁盘请求进入，PX 唤醒 PB。内层原先是核心态，PX 要先回到时钟处理程序。'],
 ['PX · 时钟','PB、PA',2,'PX 接着检查闹钟，唤醒 PA。PB 和 PA 各带来一次重选请求，计数是 1 + 1 = 2。外层中断打断了用户态程序，所以 PX 现在交出处理器。'],
 ['PB · 读盘下半段','PA',0,'Select 清除本轮请求。PB 的 −50 小于 PA 的 90，PB 先完成 read，恢复用户级优先数并请求重选。'],
 ['PA · 定时下半段','没有',0,'下一轮选择让 PA 检查到期时刻并结束等待。随后三个应用都能参与调度。']
 ],[
 ['PX · 应用','没有',0,'PX 正在运行应用。磁盘请求即将到达，PA 此时还在等待闹钟。'],
 ['PX · 磁盘','没有',0,'PX 已进入核心态。磁盘处理程序开放外部中断后，优先级更高的时钟可以插进来。'],
 ['PX · 磁盘 / 时钟','没有',0,'Clock 把 lbolt 加到 60。它打断的是 SRUN 进程的核心态代码，整秒工作推迟，PA 仍然睡着。'],
 ['PX · 磁盘','PB',1,'PX 从内层回到磁盘处理程序，唤醒 PB。外层返回用户态前发生重选。'],
 ['PB · 读盘下半段','没有',0,'PB 完成 read。系统重选后，PX、PB 都可能回到应用。此刻 PA 还没有被唤醒。'],
 ['应用 · 下一次滴答','PA',1,'假设一个应用正在运行，下一拍使 lbolt 从 60 变成 61。Clock 扣掉 60，再推进 time 到 900，唤醒 PA。这里的 1 只计本次唤醒带来的请求。']
 ]]
const tag=(t)=>`<span class="tag">${t}</span>`
const pick=(vals,on,fn)=>`<div class="pick">${vals.map((x,i)=>`<button data-${fn}="${i}" aria-pressed="${i===on}">${x}</button>`).join('')}</div>`
function stepper(title,i,total,head,plot,desc,options='',back='上一步',next='下一步'){
return `<div class="labtop"><strong>${title}</strong><small>${i+1} / ${total}</small></div>${options}<div class="plot">${plot}</div><div class="reason" aria-live="polite"><b>${head}</b>${desc}</div><div class="controls"><button data-step="-1" ${i===0?'disabled':''}>${svg('left')}${back}</button><button class="reset" data-step="reset" aria-label="回到第一步">${svg('reset')} 重置</button><button data-step="1" ${i===total-1?'disabled':''}>${next}${svg('right')}</button></div>`
}
const swapClockCases=[
 [
  ['T0 · 时钟打断用户程序','PA','盘上睡眠','等待任务','PA 在用户态执行应用。PB 的定时等待到期，时钟中断到来。你先判断处理器刚才处在哪种模式。'],
  ['时钟处理程序唤醒两个进程','PA','盘上就绪','就绪','时钟打断了用户程序，所以内核可以做整秒检查。它唤醒 PB，发现 PB 还在盘上，又唤醒了在 RunOut 上睡眠的 0 号。'],
  ['0 号先获选','0 号','盘上就绪','正在换入','PA 在回到用户态前交出处理器。0 号的优先数是 −100，它先获选。内存够用，它直接为 PB 申请空间。'],
  ['PB 终于可以参加调度','0 号','内存就绪','完成换入','0 号把 PB 换回内存，设上 SLOAD 并清零停留时间。它找不到下一项任务，接着会在 RunOut 上睡下。'],
  ['PB 接着完成 sleep','PB','内存运行','等待任务','0 号已经睡下。PB 先从上次暂停的地方继续，核对到期时刻。内核随后为 PB 重算优先数，PB 在回用户态前交出处理器。'],
  ['两名进程轮流执行应用','PA、PB','内存就绪或运行','等待任务','PA 和 PB 随后轮流使用处理器。整个过程中，0 号没有换出任何进程。']
 ],[
  ['T1 · 时钟打断磁盘处理程序','PA','盘上睡眠','等待任务','PA 正在核心态处理磁盘中断。磁盘处理程序唤醒了 PX，并用 RunRun 提醒系统稍后重新调度。此时 PC 到期，时钟中断也来了。'],
  ['PC 这一次没有醒','PA','盘上睡眠','等待任务','时钟处理程序发现它打断的是核心态的执行。它保留累计滴答，推迟整秒检查。PC 仍在睡，所以 0 号也没有新的换入任务。'],
  ['PX 先获选','PX','盘上睡眠','等待任务','PA 处理完两层中断，在回到用户态前交出处理器。PX 已经在内存里，它先做完系统调用的下半段，随后与 PA 轮流执行应用。'],
  ['时钟下一次打断用户程序','PA 或 PX','盘上就绪','就绪','这次时钟处理程序补做上次推迟的整秒检查，唤醒 PC。PC 仍在盘上，所以内核还要唤醒 0 号。'],
  ['0 号换入 PC','0 号','内存就绪','完成换入','0 号获选后找到足够大的空闲区，直接把 PC 换入。它随后再查一遍，没有别的任务就回到 RunOut 上睡眠。'],
  ['PC 接着完成 sleep','PC','内存运行','等待任务','0 号睡下后，PC 得到处理器。它先接着完成 sleep 的下半段，再恢复应用程序的优先数。'],
  ['三名进程轮流执行应用','PA、PX、PC','内存就绪或运行','等待任务','PA、PX、PC 都可以运行应用程序。上一次整秒检查推迟了，所以 PC 比第一题里的 PB 多等了一次合适的时钟中断。']
 ]
]
function panel(name,s){
 if(modelList[name])return modelPanel(name)
 const i=s.i, m=s.m
 if(name==='service')return serviceTime(s)
 if(traceRuns[name]){
  const link=traceLessons[name]?.ref
  return tracePanel(name,link?fileLink(link):'')
 }
 if(linework[name]){
  const link=linework[name][1]
  return lineworkPanel(name,fileLink(link))
 }
 if(annotations[name]){
 const [title,link,lines]=annotations[name]
 return `<div class="labtop"><strong>${title}</strong>${fileLink(link)}</div><p class="codelead">${esc(codeLead[name])}</p><div class="codesub">这份练习节选了课件中的代码，并合并了部分语句。你可以先口述注释，再点开每行核对。</div>${explainCode(name)}<div class="codebar"><button data-open="1">展开全部注释</button><button data-open="0">遮住全部注释</button></div><div class="codeview">${lines.map(([x,y],k)=>`<details><summary><small>${String(k+1).padStart(2,'0')}</small><code>${esc(x)}</code>${svg('down')}</summary><p>${y}</p></details>`).join('')}</div>`
 }
 if(name==='swapClock'){
  const steps=swapClockCases[m], [headline,owner,place,zero,reason]=steps[i]
  return stepper('时钟到来前，PA 正在做什么？',i,steps.length,headline,
    meters('',[['处理器',owner],[m?'PC 的状态':'PB 的状态',place],['0 号进程',zero]]),reason,
    pick(['例 1 · 执行应用','例 2 · 处理中断'],m,'mode'))
 }
 if(name==='nest'){
 const r=nestData[m][i]
 return stepper('第 900 秒的两个请求',i,6,`第 ${i+1} 步`,nestingPicture(m,i)+meters('',[['当前执行',r[0]],['已醒待选',r[1]],['RunRun',r[2]]]),r[3],pick(['时钟先到','磁盘先到'],m,'mode'))
 }
 if(labdata[name]){
 const [title,labels,rows]=labdata[name],r=rows[i]
 let plot=''
 if(name==='state'){
 const item=(x,y,w,k)=>`<g><rect x="${x}" y="${y}" width="${w}" height="42" rx="7" fill="${k===r[0]?'#12624e':'#fff'}" stroke="#498576"/><text x="${x+w/2}" y="${y+27}" font-size="17" font-weight="700" fill="${k===r[0]?'white':'#194039'}">${k}</text></g>`
 plot=`<svg viewBox="0 0 440 185" class="states" role="img" aria-label="进程 A 目前${r[0]}"><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#508174"/></marker></defs><g stroke="#508174" fill="none" stroke-width="1.6" marker-end="url(#ar)"><path d="M112 38 H325"/><path d="M325 56H112"/><path d="M365 69V151H270"/><path d="M170 151H70V69"/></g><g font-size="14" text-anchor="middle" fill="#315950"><text x="220" y="28">系统选中 A</text><text x="220" y="77">A 用完时间片</text><text x="126" y="124">系统唤醒 A</text><text x="313" y="124">A 等数据</text>${item(22,26,90,'就绪')}${item(325,26,90,'运行')}${item(170,130,100,'阻塞')}</g></svg><div class="center">${tag('A 的状态 · '+r[0])} ${tag('处理器 · '+r[1])}</div>`
 } else if(name==='timer')plot=alarmPicture(i)+meters('',[['公共 tout',r[0]],['A',r[1]],['B',r[2]],['C',r[3]]])
 else if(name==='fork')plot=`<div class="center">${tag('原进程 · i = 10')}<div class="splitline">↙　　　　　↘</div></div>`+meters('',[['父进程',r[0]],['子进程',r[1]]])
 else if(name==='swap')plot=shapeSwap(i)+meters('',[['处理器',r[0]],['P1 · 40 KB',r[1]],['P2 · 30 KB',r[2]],['P3 · 30 KB',r[3]]])
 else if(name==='path')plot=cells(['根目录<br>1 号','usr<br>56 号','ast<br>30 号','Jerry<br>80 号'],r[1])+`<div class="center">${tag('累计读盘 '+r[0]+' 次')}</div>`
 else if(name==='jerry')plot=`<div class="bytebar"><em style="width:${100*r[1]/1536}%"></em><i style="left:${100*r[0]/1536}%"></i><span>块 0</span><span>块 1</span><span>块 2</span></div>`+meters('',[['位置',r[0]],['文件长度',r[1]],['本次累计传输',r[2]]])
 return stepper(title,i,rows.length,labels[i],plot,r.at(-1))
 }
 return customPanel(name,s)
}
