'use strict';
const vocab=[
['处理器 · CPU','电脑中执行指令的部件。题目只给一个核心时，同一时刻只有一个进程能用它运行。',1],
['内存与硬盘','内存临时存放处理器正在使用的内容。硬盘能在断电后保留已经写进去的数据。',1],
['进程 · PID · PCB','系统用整数 PID 标识一个进程。PCB 是系统为它维护的管理记录。比如 process[3].p_pid 等于 27 时，3 是下标，27 是进程编号。',1],
['Process · process[i] · NPROC','Process 是一行记录的类型。进程管理器的数组 process 有 NPROC 个位置。process[i] 表示下标 i 的那行，空行的状态为 SNULL。',1],
['p_pid · p_ppid · p_uid','p_pid 是进程自己的编号，p_ppid 是父进程的编号。p_uid 标识运行程序的用户。同一个用户可以同时拥有多个进程。',1],
['User · u_procp · getpid','每个进程有自己的 User 记录。它的 u_procp 指向自己的进程表项。内核顺着 u.u_procp 读 p_pid，就能回答应用的 getpid 请求。',3],
['p_stat · p_flag · SLOAD','p_stat 一次只取一个调度状态。p_flag 可以同时记录多个标志。内核用按位与检查其中的 SLOAD 位，判断进程图像是否已在内存。',1],
['就绪 · SRUN · SLOAD','就绪进程只缺处理器。SRUN 同时表示就绪或运行，SLOAD 表示进程所需内容在内存。',1],
['I/O · 输入输出','电脑和外设互相传递数据的过程叫输入输出。读盘是输入，写盘是输出。',1],
['FIFS · FCFS · SJF · RR','系统可以先服务先来者、挑已到达的短任务，或给队伍中的每个人轮流分一小段时间。',2],
['周转时间与带权周转时间','一个任务从到达到完成所经历的时间叫周转时间。你把它除以实际运行时长，就得到带权周转时间。',2],
['内核 · 模式切换','内核是管理硬件和资源的系统代码。处理器从执行应用变为执行内核代码，或反过来，就发生了模式切换。',3],
['中断 · 系统调用','中断让处理器暂时转去处理事件。应用请求内核帮忙叫系统调用，本课系统用 int 0x80 进入内核。',3],
['栈 · 栈帧','栈按最后放入、最先取出的规则保存内容。函数每调用一次用的一层空间叫栈帧。',3],
['寄存器 · EIP · ESP · EBP','处理器用寄存器暂存信息。EIP 指向下一条指令，ESP 指向栈顶，EBP 标记当前栈帧的基准位置。',3],
['pt_context · pt_regs · IRET','硬件保存的返回现场叫 pt_context。入口程序另存的寄存器构成 pt_regs。IRET 用硬件保存的记录完成中断返回。',3],
['RunRun · CurPri · SetPri','RunRun 大于 0 表示系统需要重选。CurPri 是当前进程获选时的优先数。SetPri 可以重算应用级优先数。',4],
['Sleep · SSLEEP · SWAIT','内核函数 Sleep 让进程等事件。优先数不大于 0 的进程用 SSLEEP，优先数大于 0 的进程用 SWAIT。',4],
['WakeUpAll · SetRun · p_wchan','p_wchan 记录进程等待的事件地址。WakeUpAll 为同一地址上的每个睡眠者调用 SetRun，让它恢复就绪。',4],
['Swtch · Select · lastSelect','Swtch 负责换进程，0 号进程在其中调用 Select 选人。lastSelect 记录上一次选中的格子。',4],
['SaveU · RetU · u_rsav','SaveU 把核心栈的 ESP 和 EBP 存进 u_rsav。RetU 在新的专用区里恢复这两个值。',4],
['页表 · PPDA · TLB','页表说明虚地址对应哪片实际内存。PPDA 保存进程专用资料。TLB 暂存最近的地址转换结果。',4],
['p_cpu · p_pri · p_nice','p_cpu 表示近期用量，p_nice 是应用调节量。系统用这两项计算应用级优先数 p_pri。',5],
['tick · HZ · lbolt · time','时钟每秒发 HZ 次请求。每次间隔叫一个 tick。lbolt 记录滴答，time 记录整秒。',5],
['sleep(seconds) · tout · wakeTime','应用用 sleep 定时等待。wakeTime 记录一个进程的到期时刻，tout 记录下一次公共检查时刻。',5],
['CLI · STI · EOI','CLI 关掉可屏蔽中断，STI 重新开启。EOI 告诉中断控制器本次服务已经结束。',6],
['fork · exec','fork 创建子进程。exec 成功后，调用者换用新程序，进程编号仍然不变。',7],
['exit · wait · SZOMB','exit 结束进程。父进程用 wait 取回终止记录。已经结束而记录尚未取走的进程处在 SZOMB。',7],
['Sched · RunIn · RunOut','0 号进程用 Sched 搬进程图像。RunIn 对应等待内存，RunOut 对应等待盘上出现可运行任务。',8],
['柱面 · 寻道 · SSTF','各盘面半径相同的磁道合成一个柱面。移动磁头去另一个柱面叫寻道。SSTF 每次都选择最近的柱面请求。',9],
['缓存 · LRU · 脏块','缓存把用过的磁盘块留在内存。LRU 优先淘汰最久没用的块。脏块保存了尚未写回硬盘的改动。',10],
['同步、异步与延迟写','同步操作要求发起者等完成。异步写已提交请求，发起者可以继续。延迟写先把修改放在内存，系统稍后才提交。',10],
['超级块 · SuperBlock','文件卷开头的管理记录保存卷的信息和可分配的空闲资源编号。',11],
['目录项 · inode · DiskInode','目录项把名字对应到编号。编号找到的 inode 记录文件属性和数据位置。DiskInode 是存在盘上的版本。',11],
['逻辑块、物理块与索引块','逻辑块号说明数据在文件中排第几块。物理块号说明数据实际住在哪一块。索引块专门存放块号。',11],
['fd · File · f_offset · i_size','fd 是进程打开文件表的下标。它指向一次打开记录 File。f_offset 是下次读写的位置，i_size 是文件当前长度。',12],
['open · read · write · lseek · close','应用依次可以请求打开、读取、写入、移动读写位置、关闭。单独移动位置不会增加文件长度。',12]
]
const sheets=[
['进程表','进程表的下标告诉你去哪里读。p_pid 告诉你这一行是谁。p_ppid 告诉你父进程是谁。你可以按 p_ppid 找孩子，再按 p_stat 判断孩子是否已经终止。',1],
['状态转换','进程等事件会阻塞，事件满足后它先就绪。系统选中它以后，它才运行。Select 只选在内存里的 SRUN。',1],
['调度表','你只能在已经到达的作业中选择。完成时刻减到达时刻就是周转时间。你把每个作业的周转时间除以自己的运行时长，再求平均，就能得到平均带权周转时间。',2],
['两份现场','硬件和中断入口把应用现场留在核心栈。SaveU 把核心 ESP、EBP 留在 u_rsav，RetU 恢复它们。',4],
['例行调度','入口在先前为用户态且 RunRun 大于 0 时调用 Swtch。Select 从上次的下一格开始找。它选优先数最小的进程。数字相同时，它保留先遇到的那个。',4],
['时钟与到期','系统每秒计 60 拍，每次整秒更新给近期用量减 20，最低到 0。公共 tout 到期时，所有睡眠者醒来复查自己的 wakeTime。',5],
['嵌套','时钟优先于键盘，键盘优先于磁盘。下半段却按 −50、10、90 排序。内层返回核心态时，系统不执行例行调度。',6],
['父子进程','你逐句注释时要写清谁执行。fork 成功时，父进程得到子进程编号，子进程得到 0。exec 成功后，原程序的下一句不会执行。sleep 让调用者定时等待。exit 留下终止记录。父进程每次成功调用 wait 只收一份记录。',7],
['盘交换区','你逐句注释时要分清唤醒和换入。唤醒把状态改成 SRUN，换入才把位置改成 SLOAD。0 号先找连续空间，再找低睡或暂停进程。高代价对换要求盘上满 3 秒、内存满 2 秒。',8],
['寻道与缓存','你把柱面号逐段相减取绝对值。部分写未命中时，系统先读旧块。写到块尾时，系统再发异步写。',10],
['混合索引','每张表容纳 128 个块号。课件的入口是 6、2、2，上届卷面是 8、1、1。你要把索引块和数据块分开计数。',11],
['目录与读写','搜索找到目标编号后就结束，open 还要取得目标节点。读写位置按实际传输量前移。写后长度取旧长度和写入终点中较大者。',12]
]
function listItems(items){return items.map(([term,t,id])=>`<a class="entry" href="#learn/${id}"><b>${term}</b><small>第 ${id} 课 ${svg('right')}</small><p>${t}</p></a>`).join('')}
const normalized=s=>s.toLowerCase().replace(/[\s()（）/._-]/g,'')
function searchList(query){
 const q=normalized(query)
 const matched=vocab.filter(([k,t])=>normalized(k+t).includes(q))
 if(!q)return listItems(vocab)
 const results=lessons.filter(l=>normalized(l.title+l.sub+JSON.stringify(l.content)+Object.values(annotations).filter(x=>l.content.some(p=>p[1].includes('data-lab="'+Object.keys(annotations).find(k=>annotations[k]===x)+'"'))).flat(Infinity).join('')).includes(q))
 return v6Matches(query,5)+listItems(matched)+matchingModels(q)+results.map(courseRow).join('')||`<div class="empty">词典里还没有这个词。你可以试试“时钟”“进程”或“inode”。</div>`
}
function openDialog(title,html,large=false){
 popup.className=large?'large':''
 popup.innerHTML=`<div class="pophead"><h2>${title}</h2><button data-exit aria-label="关闭">${svg('close')}</button></div><div class="popbody">${html}</div>`
 stopTrace()
 if(!popup.open)popup.showModal()
 popup.querySelector('.popbody').scrollTop=0
}
function showPop(what){
 if(what==='fields')return v6Directory()
 if(what==='models')return openDialog('交互图解',modelDirectory())
 if(what==='dict'||what==='search'){
 openDialog('考点与术语速查',`<div class="searchline">${svg('search')}<input id="query" placeholder="输入中文、字段名或函数名" autocomplete="off" aria-label="检索术语与考点"></div><div id="hits">${searchList('')}</div>`)
 $('#query').focus();return
 }
 if(what==='saved')openDialog('我的收藏',lessons.filter(l=>fav(l.id)).map(courseRow).join('')||`<div class="empty">${svg('bookmark')}<h3>你还没有收藏课程</h3><p>你可以在每一课的标题上方收藏本课，稍后回到这里继续读。</p>${btn('learn/'+nextLesson(),'去读一课')}</div>`)
 if(what==='toc')openDialog('课程目录',lessons.map(courseRow).join(''))
 if(what==='review')openDialog('考前速记',listItems(sheets))
 if(what==='code')openDialog('源码动画与注释',`<p>第 3、4 课的动画会逐行显示代码和运行结果。第 7、8 课要求逐句注释。你可以勾选“我来写注释”，给每条语句写下解释，再点开代码核对。</p>`+Object.entries(annotations).map(([nm,[t,ln,v]])=>{
 const lesson=lessons.find(l=>l.content.some(x=>x[1].includes(`data-lab="${nm}"`)))
 return `<a class="entry" href="#learn/${lesson.id}/${nm}"><b>${t}</b><small>${v.length} 行${traceLessons[nm]?' · '+traceRuns[nm].length+' 种情景':''} ${svg('right')}</small><p>${srcLabels[ln.split(':')[0]]||'课件 '+ln.split(':')[0]} · 第 ${ln.split(':')[1]} 页</p></a>`
 }).join(''))
 if(what==='sources')openReferences()
 if(what==='outline')openDialog('今年考纲划了哪些范围？',`<p>课程采用 Unix V6++ 的实现。老师已修订考纲第三、四项。第 7、8 课都要求逐句注释，都不要求代码填空。</p>`+listItems([
 ['调度理论 · 第 1、2 课','你要会画状态转换图，区分可剥夺和不可剥夺，并计算先来先服务、短作业优先和时间片轮转的结果。',1],
 ['中断与调度 · 第 3 至 6 课','考纲要求你能注释 Swtch、Select、Sleep、WakeUpAll 和中断入口，解释保存现场、时钟计时、定时等待及嵌套返回。基础题 7、8 值得重做。',3],
 ['系统调用 · 第 7 课','老师要求你能在应用程序中使用 fork、exec、exit、wait、sleep，能给课件代码逐句注释。考试不要求代码填空。基础题 11、12 可以用来练习。',7],
 ['盘交换区 · 第 8 课','老师要求你能给课件 3.4 的代码逐句注释，完全掌握情景分析例题。考试不要求代码填空。你可以先对照第 17、18 页的两种中断，再做基础题 12 的两张状态表。',8],
 ['外设管理 · 第 9、10 课','你要会优化寻道、计算缓存读写次数。旋转延迟优化和缓存队列操作细节不在要求内。',9],
 ['文件管理 · 第 11、12 课','你要会画文件系统的静态结构、打开关系，追踪目录搜索和五个文件调用。老师列出的星号题可以跳过。',11]
 ])+`<p class="muted">老师明确排除了异常处理和信号处理。去年试卷的分值只用于练习，不能推断今年的分值。</p><button class="btn soft" data-pop="sources">查看资料索引</button>`)
}
let remaining=3600,deadline=0
function tick(){
 if(deadline){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));if(!remaining){deadline=0;say('本轮计时结束。你可以展开解析，复查每步理由。')}}
 if($('#timer')){$('#timer').textContent=pad(Math.floor(remaining/60))+':'+pad(remaining%60);$('[data-timer="toggle"]').textContent=deadline?'暂停':remaining===3600?'开始计时':remaining?'继续':'再来一轮'}
}
setInterval(tick,500)
function showTarget(){
 if(route!=='learn'||!extra){window.scrollTo(0,0);return}
 const dest=[...app.querySelectorAll('[data-lab],.chapter,#worksheet,[data-v6-block]')].find(e=>e.id===extra||e.dataset.lab===extra||('src-'+e.dataset.v6Block===extra&&e.hasAttribute('data-v6-block')))
 const fold=dest?.closest('.v6-fold')
 if(fold)fold.open=true
 const group=dest?.querySelector('.linegroup')
 if(group)group.open=true
 if(dest)dest.scrollIntoView({block:'start'})
}
function render(){
 if(popup.open)popup.close()
 const [r,num,part]=(location.hash.slice(1)||'home').split('/')
 let original=route,old=ident
 route=menu.some(a=>a[0]===r)?r:'home'
 ident=Number(num)||0;extra=part
 if(route==='learn'){
 ident=lessons[ident-1]?.id||data.recent||1
 if(original==='learn'&&old===ident&&app.querySelector('.article')){showTarget();return}
 }
 if(route!=='quiz')retrySet=[]
 document.title=(route==='learn'?nameList[ident-1]:menu.find(v=>v[0]===route)[1])+' · 操作系统期末复习'
 app.className='page '+(route==='video'?'media':route)
 if(route==='home')app.innerHTML=home()
 if(route==='learn'){app.innerHTML=lessonView(lessons[ident-1]);mountV6Fields();mountLabs()}
 if(route==='quiz')app.innerHTML=quizView()
 if(route==='exam'){app.innerHTML=examView();tick()}
 if(route==='video')app.innerHTML=videosView()
 header();save();showTarget();onScroll()
}
function onScroll(){
 $('#top').hidden=scrollY<600
 let ratio=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)
 $('#scrollbar').style.width=route==='learn'?Math.min(1,ratio)*100+'%':'0%'
 if(route==='learn'){
 const active=[...document.querySelectorAll('.chapter')].filter(x=>x.getBoundingClientRect().top<160).at(-1)
 document.querySelectorAll('.rail a[href^="#"]').forEach(a=>a.classList.toggle('active',!!active&&a.hash.endsWith('/'+active.id)))
 }
}
function setFont(){document.documentElement.style.setProperty('--bodytext',data.font?'19px':'16.5px')}
function updateQuestion(n){
 const root=$(`[data-question="${n}"]`)
 if(!root)return
 root.outerHTML=retain(n,route==='quiz'?'page':'')
 if(route==='quiz'){
 const div=document.createElement('div')
 div.innerHTML=quizView()
 const nav=$('.qnav'),y=nav.scrollTop;$('.quizside').replaceWith(div.querySelector('.quizside'));$('.qnav').scrollTop=y
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(a){
 if(popup.open)popup.close()
 if(a.hash===location.hash){e.preventDefault();showTarget()}
 return
 }
 if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close();return}
 const b=e.target.closest('button')
 if(!b)return
 const t=b.dataset
 if('exit' in t)popup.close()
 if('v6' in t)return v6Detail(t.v6)
 if('pop' in t)showPop(t.pop)
 if('day' in t){data.day=+t.day;save();$('.daybox').innerHTML=dayList(data.day);document.querySelectorAll('[data-day]').forEach(e=>e.setAttribute('aria-pressed',e===b?'true':'false'))}
 if('font' in t){data.font=Number(!data.font);save();setFont();say(data.font?'正文已放大':'正文已恢复默认字号')}
 if('fav' in t){let id=+t.fav;data.saved=fav(id)?data.saved.filter(x=>x!==id):[...data.saved,id];save();b.outerHTML=bookmarkBtn(id);header();$('.side').outerHTML=sidebar(id);say(fav(id)?'本课已加入收藏':'本课已移出收藏')}
 if('done' in t){
 let id=+t.done
 data.done=done(id)?data.done.filter(x=>x!==id):[...data.done,id];save()
 b.outerHTML=markButton(id);$('.side').outerHTML=sidebar(id)
 say(done(id)?`你已完成 ${data.done.length} / 12 课`:'本课已恢复为未完成')
 }
 if('answer' in t){
 const [n,v]=t.answer.split('-').map(Number);saveResponse(n,v)
 }
 if('retry' in t){delete data.answers[t.retry];save();updateQuestion(+t.retry)}
 if('jump' in t)$(`[data-question="${t.jump}"]`)?.scrollIntoView({block:'start'})
 if('redo' in t){
 const ids=t.redo.split(',').map(Number)
 openDialog('重新练习本组题目',`<p>网页将清除这一组 ${ids.length} 道题的作答记录。课程进度和真题笔记会保留。</p><div class="actions"><button class="btn primary" data-clear="${t.redo}">重新练习</button><button class="btn outline" data-exit>取消</button></div>`)
 }
 if('clear' in t){const ids=t.clear.split(',').map(Number);if(location.hash==='#quiz/wrong')retrySet=ids;ids.forEach(n=>delete data.answers[n]);if(location.hash!=='#quiz/wrong')data.missed=data.missed.filter(n=>!ids.includes(n));save();render()}
 if('timer' in t){if(t.timer==='reset'){remaining=3600;deadline=0}else if(deadline){tick();deadline=0}else{if(!remaining)remaining=3600;deadline=Date.now()+remaining*1000}tick()}
 if('ref' in t)openReferences(t.ref)
 if(b.id==='top')scrollTo(0,0)
})
document.addEventListener('input',e=>{
 if(e.target.id==='v6-lookup')$('#v6-hits').innerHTML=v6Matches(e.target.value)||'<p class="empty">没有找到这个名字。你可以试试 p_stat、进程状态或 Process.h。</p>'
 if(e.target.id==='query')$('#hits').innerHTML=searchList(e.target.value)
 if(e.target.dataset.note){data.notes[e.target.dataset.note]=e.target.value;save()}
})
document.addEventListener('change',e=>{if(e.target.id==='quizFilter')go('quiz/'+e.target.value)})
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!popup.open&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){e.preventDefault();showPop('search')}})
window.addEventListener('hashchange',render)
window.addEventListener('scroll',onScroll,{passive:true})
history.scrollRestoration='manual'
setFont();render()
