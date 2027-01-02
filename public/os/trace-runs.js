'use strict';
// Every step stores its complete post-state. Scrubbing, reversing and replaying are deterministic.
function makeRun(label,setup,initial){
 let state=initial
 const steps=[]
 function step(line,metric,from,to,example,changes={}){
  state={...state,...changes}
  steps.push({line,metric,from:String(from),to:String(to),example,state})
 }
 return {label,setup,steps,step}
}
function entryRun(kind){
 const core=kind===1,ask=kind!==2,dest=core?'核心态':'用户态'
 const run=makeRun(['返回前重选','中断打断内核','无需重选'][kind],[
  'B 在用户态运行，A 正在等这次读盘。硬盘完成后，B 会唤醒 A。假设 A 比 B 优先，且二者都在内存里。',
  'B 正在核心态执行内核代码，硬盘刚读完 A 要的数据。A 比 B 优先。你可以观察 B 在哪一行跳过了调度检查。',
  'B 在用户态运行，这次读盘没有进程在等。系统起初也没有待办的重选请求。你可以观察这一轮循环在哪里结束。'
 ][kind],{layers:0,owner:'B',bMode:dest,cx:'未声明',request:0,origin:core?'00':'11',flag:'原值',active:0,phase:'进入核心栈',a:ask?'等读盘':'无人等待'})
 const p=run.step
 p(1,'处理器权限',dest,'核心态',core?'B 沿用自己的核心栈。硬件这次只保存 EFLAGS、CS 和 EIP，B 不需要换栈。':'硬件把 B 的 SS、ESP、EFLAGS、CS 和 EIP 存到 B 的核心栈里。入口程序随后保存旧 EBP。',{layers:2,bMode:'核心态',flag:'关闭',active:1,phase:'硬件和入口就位'})
 p(2,'核心栈','第一片现场','两片现场','栈顶多了一组寄存器值。B 的返回地址还在第一片现场里。',{layers:3,active:2,phase:'寄存器入栈'})
 p(3,'数据段设置',core?'内核段':'应用段','内核段',core?'B 原来就在内核中。这一步再次建立内核需要的设置，权限没有变化。':'B 现在可以访问驱动所需的数据，操作权限仍是核心态。',{active:2,phase:'准备内核数据段'})
 p(4,ask?'A 的状态':'调度请求',ask?'睡眠':'0',ask?'就绪':'0',ask?'B 唤醒 A，登记 1 次重选请求。驱动已经开放中断。B 从处理函数回到了入口程序。':'驱动开放了中断，处理完了通知。系统没有唤醒等待者，RunRun 保持为 0。',{a:ask?'A 已就绪':'无人等待',request:ask?1:0,flag:'允许',active:2,phase:'驱动已返回'})
 p(5,'指针 context','未声明','还未赋值','入口程序给指针留出了存放地址的位置。它还不能沿这个指针查找旧 CS。',{cx:'未赋值',active:1,phase:'声明指针'})
 p(6,'指针 context','未赋值','1000','我们用 1000 代表 EBP 里的地址。旧 EBP 占据 1000 到 1003 这四个字节。',{cx:'1000',active:1,phase:'复制 EBP'})
 p(7,'指针 context','1000','1004','入口程序算出 1000 + 4 = 1004。这个地址处保存着 EIP，再往后 4 字节才是 CS。',{cx:'1004',active:0,phase:'越过旧 EBP'})
 p(8,'旧 CS 与 11',core?'00 & 11':'11 & 11',core?'00 · 跳过':'11 · 进入',core?'结果为零。即使 RunRun 为 1，B 也要先回到内核代码，所以下一步直接恢复寄存器。':'结果是二进制 11，也就是十进制 3。它是非零值，B 进入循环检查 RunRun。',{active:0,phase:core?'跳过检查':'准备检查'})
 if(!core){
  const round=again=>{
   const n=ask&&!again?1:0
   p(9,'检查轮次',again?'第 1 轮':'尚未检查',again?'第 2 轮':'第 1 轮',again?'B 刚从自己的 Swtch 返回。B 要重新读取请求计数，不能用上一次的判断结果。':'入口程序第一次执行循环。它接下来先关闭可屏蔽中断。',{phase:again?'重新检查':'第一次检查',active:2})
   p(10,'中断开关','允许','关闭','B 在检查前暂时关闭可屏蔽中断。RunRun 仍为 '+n+'。',{flag:'关闭',phase:'保护检查'})
   p(11,'RunRun > 0',n+' > 0',n?'成立':'不成立',n?'入口程序读到 1。B 接下来先允许中断，随后交出处理器。':'入口程序读到 0，所以它走到 else 后面的 break。',{phase:n?'进入调度分支':'准备退出循环'})
  }
  round(false)
  if(ask){
   p(12,'中断开关','关闭','允许','B 仍在用自己的核心栈。这个动作只改变中断开关。',{flag:'允许',phase:'允许外部中断'})
   p(13,'处理器归属','B','0 号 → A','B 保留了两片现场。0 号选择 A，清掉旧请求。A 从自己等待硬盘的位置继续，B 的入口函数暂停在这一行。',{owner:'A',a:'A 继续读盘',request:0,phase:'B 的栈保留',active:-1})
   p(13,'处理器归属','A','0 号 → B','一段时间后，系统再次选中 B。处理器恢复 B 的栈，B 这时才从自己的 Swtch 返回。这里假设没有新的请求。',{owner:'B',a:'A 已读完',phase:'B 重新获选',active:2})
   round(true)
  }
  p(14,'循环','检查中','已退出','B 不再重复检查。栈中的两片现场还都在，接下来按相反顺序取回。',{phase:'退出循环'})
 }
 p(15,'核心栈','两片现场','第一片现场','处理器取回 B 的通用寄存器和段寄存器。下一步要处理入口函数留下的旧 EBP。',{layers:2,active:1,phase:'第二片出栈'})
 p(16,'栈顶 ESP','入口栈帧','1004','入口程序取回旧 EBP。栈顶正好移到硬件保存的 EIP，局部指针已不再使用。',{layers:1,active:0,cx:'已撤销',phase:'撤掉入口栈帧'})
 p(17,'处理器权限','核心态',dest,core?'B 接着执行先前中断的内核工作。请求 1 仍然保留，外层入口准备回用户态时再处理它。':'B 回到应用，用户栈恢复到中断前的位置。处理器接着执行保存的 EIP 所指的指令。',{layers:0,bMode:dest,active:-1,flag:'原值',phase:'中断返回'})
 return run
}
function sleepRun(kind){
 const high=!kind,need=kind===1,pri=high?'−50':'10',chan=high?'磁盘地址':'键盘地址',stat=high?'SSLEEP':'SWAIT'
 const run=makeRun(['等硬盘','等键盘 · 要腾内存','等键盘 · 无需腾内存'][kind],
 'A 起初正在运行，优先数为 100。'+(high?'硬盘还没读完，A 把本次读盘请求的地址和 −50 交给 Sleep。':'A 在等键盘输入，传入键盘的等待地址和 10。'+(need?'0 号进程正在等内存，RunIn 是 1。':'0 号进程没有在等内存，RunIn 是 0。')),
 {owner:'A',flag:'允许',chan:'0',stat:'SRUN',pri:'100',runin:need?1:0,zero:need?'等内存':'未等内存',active:-1,phase:'收到参数'})
 const p=run.step
 p(1,'输入参数','尚未传入',pri,'A 传入'+chan+'和优先数 '+pri+'。参数已经有值，进程表里的优先数还是 100。')
 p(2,'别名 u','尚未绑定','A 的 User','u 和原记录指的是同一份资料。A 还没有睡下。',{phase:'取得私人记录'})
 p(3,'别名 procMgr','尚未绑定','进程管理对象','A 可以借助这个对象访问 RunIn。此时 RunIn 的值是 '+(need?1:0)+'。',{phase:'取得管理对象'})
 p(4,'pri ≤ 0',pri+' ≤ 0',high?'成立':'不成立',high?'−50 小于 0，A 进入高优先级睡眠分支。':'10 大于 0，A 跳过高优先级睡眠分支，直接到 else。',{phase:high?'进入高睡分支':'进入低睡分支'})
 if(!high)p(11,'执行路径','if 条件为假','else','A 将进入 SWAIT。课件略去了考纲未要求的信号处理部分。')
 const k=high?0:7
 p(k+5,'中断开关','允许','关闭','下面三次写入需要配合起来看。处理器现在暂不接收可屏蔽的外部请求。',{flag:'关闭',phase:'保护写入'})
 p(k+6,'等待地址','0',chan,'内核记录的是'+chan+'。这时状态栏仍然写着 SRUN，所以这份记录还未填完。',{chan,active:0,phase:'写入等待地址'})
 p(k+7,'状态','SRUN',stat,'A 眼下不能再参加选择。处理器仍在替 A 写完记录，所以画面上方的执行者暂时还是 A。',{stat,active:1,phase:'写入睡眠状态'})
 p(k+8,'优先数','100',pri,'A 以后被叫醒时会先沿用 '+pri+'。系统现在已经记齐了本次等待的三项信息。',{pri,active:2,phase:'写入优先数'})
 p(k+9,'中断开关','关闭','允许','本例假设设备还没完成。A 写完记录后继续执行 Sleep。',{flag:'允许',active:-1,phase:'三项已写完'})
 if(!high){
  p(17,'RunIn ≠ 0',need?'1 ≠ 0':'0 ≠ 0',need?'成立':'不成立',need?'0 号确实在等内存。A 先通知它，再让出处理器。':'没有人等这次通知，A 跳过两行，直接调用 Swtch。',{phase:'检查 0 号'})
  if(need){
   p(18,'RunIn','1','0','A 把值改成 0，但变量的地址没有变。0 号仍在等待这个地址。',{runin:0,phase:'撤下等待标记'})
   p(19,'0 号状态','等内存','就绪','A 调用唤醒函数。0 号的等待地址正是 &RunIn，因此它被唤醒，可以重新检查内存。',{zero:'就绪',phase:'通知 0 号'})
  }
 }
 p(high?10:20,'处理器归属','A','0 号','处理器转到 0 号。A 仍在等'+(high?'硬盘':'键盘')+'。只有等到设备通知并且再次获选，A 才能从这一行返回。',{owner:'0 号',phase:'A 暂停在调用处'})
 return run
}
function wakeRun(kind){
 const pair=kind===1,disk=kind===2,tie=kind===3,chan=pair?'闹钟':'磁盘',pri=pair?90:tie?10:-50
 const records=[
  ['0 号','等任务','RunOut',-100,true],
  ['A','睡眠',chan,pri,!disk],
  ['B','运行','—',tie?10:100,true],
  ['C','睡眠',pair?chan:'键盘',pair?90:10,true]
 ]
 const current=records[2][3]
 const run=makeRun(['唤醒 A','同一地址两人','A 还在盘上','优先数相同'][kind],
  ['B 在替硬盘处理通知。A 等这次读盘，C 等键盘。0 号正在等换入任务。','B 在处理时钟中断。A 和 C 都在等同一个闹钟，优先数都是 90。0 号在等换入任务。','B 在处理磁盘通知。A 还在盘上，0 号在等换入任务。你可以看第二次查表怎样叫醒 0 号。','这次 B 正处理键盘通知。A 正在等这个键盘地址。两者优先数都是 10。C 在等另一个事件。'][kind]+'图里用 4 格代表整张进程表。',
  {i:-1,request:0,runout:1,cur:current,phase:'收到通知',records:null,chan:tie?'键盘':chan})
 if(tie){records[1][2]='键盘';records[3][2]='另一处'}
 let request=0,runout=1
 const snapshot=()=>records.map(r=>r.slice())
 function scan(target,inner){
  const p=(n,key,a,b,msg,i=-1)=>run.step(n,key,a,b,msg,{i,request,runout,chan:target,records:snapshot(),phase:inner?'内层 · 找 0 号':'外层 · 找等待者'})
  p(1,'目标地址',inner?chan:'尚未指定',target,inner?'原来的查找暂时停在 A 这一格。新的调用从表头开始，只找等在 &RunOut 上的进程。':'B 把'+target+'对应的地址传给唤醒函数。B 仍在使用处理器。')
  for(let i=0;i<records.length;i++){
   const row=records[i], [who,status,addr,level,here]=row
   const match=addr===target&&(status==='睡眠'||status==='等任务')
   p(2,'下标 i',i?i-1:'起点',i,'下标 '+i+' 小于 4，函数接着检查 '+who+' 的记录。',i)
   p(3,'等待匹配',who,match?'符合':'跳过',match?who+' 正在睡眠，而且等待地址与这次通知一致。':(status==='运行'||status==='就绪')?who+' 的状态是 SRUN，当前没有在等这个事件。':who+' 等的地址对应“'+addr+'”，这次通知对应“'+target+'”。两者不同。',i)
   if(!match)continue
   p(4,'执行位置','WakeUpAll','SetRun','函数暂停查表，先更新 '+who+'。返回时循环会接着检查下一格。',i)
   p(5,'this 指向','管理对象',who+' 的记录','B 负责执行这段代码。下面要改的是 '+who+' 的记录。',i)
   p(6,'CurPri','尚未读取',current,'这份管理对象记着 B 获选时的优先数 '+current+'。系统还没有发出新的请求。',i)
   row[2]='—'
   p(7,who+' 的等待地址',addr,'0','原来的等待已经结束。'+who+' 的状态栏还没有改成 SRUN。',i)
   row[1]='就绪'
   p(8,who+' 的状态',status,'SRUN',who+' 的优先数仍是 '+level+'。'+(here?'它已经在内存中，可以参加下次选择。':'它还在盘上，系统必须先把它换回内存。'),i)
   p(9,'优先数比较',level+' < '+current,level<current?'成立':'不成立',level<current?who+' 比 B 的优先数小。程序下一步会增加一次请求。':'两个数相等，'+who+' 可以就绪，但这次比较不会增加请求。',i)
   if(level<current){request++;p(10,'RunRun',request-1,request,who+' 增加了一次重选请求。当前处理器仍在执行 B 的中断处理代码。',i)}
   const alert=runout&&!here
   p(11,'是否通知 0 号','RunOut = '+runout,alert?'需要':'跳过',!runout?'等待标记已经清零，程序不再重复通知。':here?who+' 已经在内存中，0 号没有新的换入任务。':who+' 在盘上，而且 0 号在等新任务。两个条件都满足。',i)
   if(alert){
    runout=0
    p(12,'RunOut','1','0','0 号的等待地址没变。A 的状态已经是 SRUN，但它还在硬盘上。',i)
    p(13,'新的查找',target,'RunOut','B 把 &RunOut 交给下一次 WakeUpAll。原来的循环会保留下标 1。',i)
    scan('RunOut',true)
    p(13,'返回位置','内层查找','外层下标 1','0 号已经就绪。B 回到刚才检查 A 的位置，接着查 B 和 C。',i)
   }
  }
  p(2,'结束条件','i = 4','4 < 4 为假',inner?'内层循环结束。程序把控制权交回原先暂停的 SetRun。':'B 已查完全部 4 格。RunRun 现在为 '+request+'。'+(disk?'0 号稍后才能安排 A 换入。':'B 还要完成中断返回前的检查。'))
 }
 scan(tie?'键盘':chan,false)
 return run
}
function switchRun(first){
 const run=makeRun(first?'B 首次恢复':'B 正常恢复',first?'A 主动让出处理器。新进程 B 已经换入内存，系统为它准备了特殊栈帧，并设置了 SSWAP。':'A 在等磁盘。B 先前因等待输入而睡下，现在已经就绪。0 号接下来会选中 B。',
  {map:0,stack:0,flag:'允许',saved:false,app:'A',chosen:'未选择',special:first?'有':'无',phase:'A 进入切换函数'})
 const p=run.step
 p(1,'执行者','A','A','A 还在执行内核代码。下面几行会留下 A 将来继续工作的线索。')
 p(2,'u 指向','未绑定','A 的记录','专用区现在对应 A，所以函数取得 A 的 User。',{phase:'定位 A 的记录'})
 p(3,'A 的 u_rsav','旧位置','当前栈位置','A 留下这次的栈顶和栈帧基准。A 的返回地址已经保存在自己的栈帧里。',{saved:true,phase:'保存 A 的栈位置'})
 p(4,'procZero','未赋值','0 号记录地址','内核已经知道往哪里切，图中两枚标记仍停在 A。',{phase:'找到 0 号'})
 p(5,'中断开关','允许','关闭','处理器先保护接下来的两步。两枚标记会先后移动。',{flag:'关闭',phase:'保护第一次切换'})
 p(6,'专用区映射','A','0 号','上面一枚标记先移动。内核访问专用区时会读到 0 号的记录，栈寄存器里还留着 A 的数值。',{map:1,phase:'专用区已换，栈待恢复'})
 p(7,'栈位置来源','A','0 号','下面一枚标记跟了过来。处理器取回 0 号的 ESP 和 EBP，两个位置重新配套。',{stack:1,phase:'0 号接手'})
 p(8,'中断开关','关闭','允许','0 号已经可以在自己的栈上调用选择函数。',{flag:'允许',phase:'0 号准备选择'})
 p(9,'selected','尚未确定','B 的记录地址','0 号选中了 B。两枚标记仍指着 0 号，因为选择只是决定接下来往哪里切。',{chosen:'B',phase:'选中 B'})
 p(10,'中断开关','允许','关闭','处理器要把专用区从 0 号切到 B，所以又要保护一次。',{flag:'关闭',phase:'保护第二次切换'})
 p(11,'专用区映射','0 号','B','相同的虚地址已经可以读到 B 的 User。栈寄存器里的数值还来自 0 号。',{map:2,phase:'专用区已换，栈待恢复'})
 p(12,'栈位置来源','0 号','B','处理器从 B 的记录恢复 ESP 和 EBP。此后执行代码时，处理器使用 B 的核心栈。',{stack:2,phase:'B 接手'})
 p(13,'中断开关','关闭','允许','B 已经能安全地响应可屏蔽中断，处理器仍在核心态。',{flag:'允许',phase:'B 开放中断'})
 p(14,'newu 指向','未绑定','B 的记录','程序再次取 User，读到的是 B 的资料。A 的记录仍保留在 A 的专用区。',{phase:'读取 B 的资料'})
 p(15,'用户空间映射','原映射','B 的映射','此前两次替换的是专用区。直到本行，用户空间才按 B 的布局更新。',{app:'B',phase:'设置 B 的用户空间'})
 p(16,'特殊标记',first?'SSWAP = 1':'SSWAP = 0',first?'进入分支':'跳过分支',first?'B 第一次运行，需要使用预留的栈帧。内核会先清除标记。':'B 没有特殊标记。程序跳过接下来的两行。',{phase:'检查特殊栈帧'})
 if(first){
  p(17,'SSWAP','1','0','B 的 SLOAD 仍然是 1。内核只撤掉这次特殊恢复的标记。',{special:'已清除',phase:'清除一次性标记'})
  p(18,'栈位置来源','u_rsav','u_ssav','B 从创建时留好的记录里取回栈位置。下一行会沿这份预留的栈帧返回。',{phase:'使用预留栈帧',special:'已恢复'})
 }
 p(19,'返回位置','Swtch',first?'创建时的断点':'B 的 Sleep',first?'B 沿创建时准备好的路径继续。这个 1 是内核函数的返回值。第 7 课会讲新进程在应用中看到的另一个返回值。':'B 从自己那次 Swtch 返回到 Sleep，接着处理输入。A 的这次 Swtch 还没有结束。',{phase:'B 沿自己的栈返回'})
 return run
}
function selectRun(kind){
 const idle=kind===2,tie=kind===1
 const table=[['0 号','睡眠',-100,true],['A',idle?'睡眠':'就绪',tie?100:-50,true],['B',idle?'睡眠':'就绪',90,false],['C',idle?'睡眠':'就绪',100,true]]
 const run=makeRun(['较小的数胜出','同分时先到者留','没有合格进程'][kind],
 '本例把进程表缩成 4 格。系统上次选中了下标 2，所以这次按 3、0、1、2 的顺序查表。'+(idle?'所有进程起初都在睡。第一次查完后，磁盘会完成 A 的请求。':tie?'A 和 C 都有资格，优先数都是 100。B 在盘上。':'C 的优先数是 100，A 的是 −50。B 刚醒，还在盘上。0 号处于睡眠状态。'),
 {i:-1,best:'—',min:'—',last:2,cur:100,request:idle?0:1,records:table,round:1,phase:'准备查表'})
 const p=run.step
 p(1,'当前执行者','0 号','0 号','系统还在 0 号的核心栈上。它会先比较表中所有合格的人。')
 p(2,'上次下标','2','2','这次已经不是首次调用。程序沿用上次的 2，首行的 0 只在第一次初始化时生效。',{phase:'读上次下标'})
 let best=-1,min=256
 for(let round=1;round<=(idle?2:1);round++){
  const after=round===2,request=!idle||after?1:0
  p(3,'查找轮次',round-1,round,after?'新的通知已经唤醒 A，0 号需要重新查表。':'0 号进入循环，开始这一轮选择。',{round,phase:'第 '+round+' 轮',i:-1})
  p(4,'RunRun',request,0,request?'请求已经得到响应。这次清零没有改变任何进程的状态。':'本次没有待清理的旧请求，计数仍是 0。',{request:0,phase:'清理旧请求'})
  p(5,'priority',after?256:'未设定',256,'任何合格进程的优先数都小于 256，所以第一位合格者一定能留下。',{min:256,phase:'设置比较起点'})
  p(6,'best',after?'−1':'未设定','−1','目前没有选中任何进程。−1 不是有效下标。',{best:-1,phase:'清空候选人'})
  const records=table.map(r=>r.slice())
  if(after)records[1][1]='就绪'
  for(let count=0;count<4;count++){
   const i=(3+count)%4,[who,status,val,here]=records[i],eligible=status==='就绪'&&here
   p(7,'循环条件',count+' < 4','成立','程序已经检查了 '+count+' 格。'+count+' 小于 4，所以这一圈还没结束。下一行会算出接下来要查的下标。',{phase:'检查循环条件'})
   p(8,'下标 i','(2+1+'+count+') % 4',i,'程序用 '+(3+count)+' 除以 4，余数为 '+i+'，所以这次检查 '+who+'。',{i,phase:'访问 '+who})
   p(9,'参选资格',who,eligible?'通过':'跳过',eligible?who+' 处于 SRUN，而且在内存里。程序还要比较优先数。':status==='睡眠'?who+' 还在睡眠。'+(i===0?'0 号这时在替系统做选择。它自己还在等内存调换任务，不能作为候选人运行。':'它没有参选资格。'):who+' 虽然是 SRUN，却还在盘上。它不能进入下一步比较。',{phase:eligible?'可以参选':'本格不参选'})
   if(!eligible)continue
   const win=val<min
   p(10,'是否更小',val+' < '+min,win?'成立':'不成立',win?who+' 的数更小，程序将先改下标，再改优先数。':'两个数相等。程序保留先遇到的 '+records[best][0]+'，不会覆盖 best。',{phase:win?'出现更优候选':'保留先遇到的人'})
   if(!win)continue
   p(11,'best',best,i,'目前领先者变成 '+who+'。旧的比较值 '+min+' 还在，下一行才会改。',{best:i,phase:'只更新下标'})
   best=i
   p(12,'priority',min,val,'系统现在记住下标 '+i+' 和优先数 '+val+'。后面的合格者都要和这个数比较。',{min:val,phase:'同步更新优先数'})
   min=val
  }
  p(7,'循环条件','4 < 4','不成立','系统检查过全部 4 格。程序退出 for 循环，检查有没有胜出者。',{i:-1,phase:'一圈查完'})
  p(13,'是否无人可选',best+' == −1',best<0?'成立':'不成立',best<0?'本轮没有合格的进程，0 号进入等待分支。':'系统已经选中了 '+records[best][0]+'。程序跳过暂停指令和 continue。',{phase:best<0?'没有候选人':'候选人已确定'})
  if(best<0){
   p(14,'处理器','查表','等待中断','0 号暂时停在这里。下一步演示一次磁盘通知。',{phase:'暂停等待'})
   const fresh=table.map(r=>r.slice());fresh[1][1]='就绪'
   p(14,'外部事件','A 等硬盘','A 已就绪','硬盘发来通知。中断处理程序唤醒 A，产生一次重选请求。处理器回到 hlt 之后，A 这时还没有获选。',{request:1,records:fresh,phase:'磁盘已完成'})
   p(15,'查表路径','本轮结束','回到 while','0 号重新开始查表。上一轮没有选出人，lastSelect 仍为 2。',{phase:'开始重查'})
  }
 }
 p(16,'CurPri',100,min,'系统把 '+table[best][0]+' 的优先数 '+min+' 记作新的 CurPri。',{cur:min,phase:'记下获选优先数'})
 p(17,'lastSelect',2,best,'下一次查表会从下标 '+((best+1)%4)+' 开始。',{last:best,phase:'保存这次下标'})
 p(18,'返回给 Swtch','0 号选择中','&process['+best+']','0 号把 '+table[best][0]+' 的记录地址交给 Swtch。之后还要切换专用区和栈。',{phase:'返回 '+table[best][0]+' 的地址'})
 return run
}
const traceRuns={
 entry:[0,1,2].map(entryRun),
 sleep:[0,1,2].map(sleepRun),
 wake:[0,1,2,3].map(wakeRun),
 swtch:[false,true].map(switchRun),
 select:[0,1,2].map(selectRun)
}
// Two short introductions use the same controls as the line-by-line player.
function overviewRuns(){
 const stacks=[false,true].map(same=>{
  const reg=same?['EFLAGS','CS','EIP']:['SS','ESP','EFLAGS','CS','EIP']
  const run=makeRun(same?'原来在核心态':'原来在用户态',same?'A 正在执行内核代码。硬件沿用 A 的核心栈，只保存三项返回信息。我们假设这次中断没有产生重选请求。':'A 正在执行应用。硬件先换到 A 的核心栈，再把五项返回信息依次放上去。我们假设这次中断没有产生重选请求。',{reg,n:0,mode:same?'核心态':'用户态',extra:false,handler:false})
  const p=(phase,msg,n,patch={})=>run.step(0,'栈中条目',0,n,msg,{phase,n,...patch})
  p('中断到来前',same?'A 已经在用核心栈。图里只画本次中断新增加的部分。':'A 的函数调用记录还在用户栈。硬件会把这次中断的返回信息写到 A 自己的核心栈上。',0)
  const msg={SS:'硬件保存原栈段的标识，处理器以后才能找到用户栈所在的段。',ESP:'硬件保存原栈顶的位置。处理器回到用户态时还要从那里继续用栈。',EFLAGS:'硬件记下运算标志和中断开关，方便稍后恢复原来的工作状态。',CS:'硬件保存原来的代码段标识。入口程序稍后会看它的最低两位，判断原来的权限。',EIP:'硬件最后保存下一条指令的位置。这个值现在位于栈顶，返回时处理器会先取它。'}
  reg.forEach((r,i)=>p('硬件保存 '+r,msg[r],i+1,{mode:'核心态'}))
  p('入口程序继续保存','入口程序保存其余寄存器。图中把入口栈帧和第二片现场合并成一层，下一节会把它们分开。',reg.length,{extra:true})
  p('处理函数工作','处理函数用自己的栈帧处理通知。原先压入的各项仍然留在下方。',reg.length,{handler:true})
  p('处理函数返回','处理函数撤掉自己的栈帧。入口程序接下来恢复它先前保存的寄存器。',reg.length,{handler:false})
  p('入口程序完成恢复','入口程序把自己添加的这一层取走。栈顶再次指向硬件保存的 EIP。',reg.length,{extra:false})
  p('处理器执行 IRET',same?'硬件依次取回 EIP、CS、EFLAGS。A 回到中断前的内核代码，全程都在核心态。':'硬件依次取回 EIP、CS、EFLAGS、ESP、SS。A 继续执行自己的应用代码，用户栈也回到了原来的位置。',0,{mode:same?'核心态':'用户态'})
  return run
 })
 const r=makeRun('一次读盘','A 需要一个字节，数据还在硬盘上。B 也在等着做计算。图中移动的处理器标记表示这一刻谁在执行指令。',{})
 const p=(phase,owner,a,b,disk,example)=>r.step(0,'处理器',0,owner,example,{phase,owner,a,b,disk})
 p('A 请求读盘',0,'执行 read','就绪',0,'A 在用户态调用 read，处理器进入核心态。内核没有找到现成的副本，A 向硬盘发出了读取请求。')
 p('A 登记等待',0,'高睡 · −50','就绪',1,'A 执行 Sleep，填好等待地址，改成 SSLEEP，写入优先数 −50。A 仍要执行交出处理器的那一行。')
 p('A 交给 0 号',1,'等硬盘','就绪',1,'A 在 Swtch 里保存自己的栈位置。0 号运行 Select，发现 B 可以接着计算。')
 p('B 开始计算',2,'等硬盘','运行 · 100',1,'处理器取回 B 的栈位置。B 的优先数是 100。硬盘同时在为 A 工作。')
 p('硬盘通知 B',2,'等硬盘','处理中断',2,'硬盘把数据送到缓存。正在运行的 B 进入磁盘中断处理程序，A 还没有运行。')
 p('B 唤醒 A',2,'就绪 · −50','处理中断',2,'B 用 WakeUpAll 找到 A。A 的 −50 小于 100，所以 RunRun 从 0 变为 1。B 还要走完中断返回前的检查。')
 p('0 号重新选择',1,'就绪 · −50','就绪 · 100',2,'B 返回应用前调用 Swtch。0 号看见 A 和 B 都在内存里，A 的优先数较小，因而选中 A。')
 p('A 继续读数据',0,'读盘下半段','就绪',3,'A 从自己先前那次 Swtch 返回，再从 Sleep 返回。它把缓存里的那个字节复制给应用。')
 p('A 准备返回',0,'恢复优先数','就绪',3,'A 调用 SetPri 恢复应用级优先数，系统可能再次选择。B 将来恢复时仍然要回到它自己的中断入口。')
 return {stack:stacks,read:[r]}
}
Object.assign(traceRuns,overviewRuns())
// Small experiment, based on the three adjacent 4-byte slots used in lesson 3.
function addressRun(user){
 const cs=user?'1011':'1000',mask='0011',out=Array.from(cs,(bit,i)=>String(Number(bit)&Number(mask[i]))).join('')
 const run=makeRun(user?'原来在用户态':'原来在核心态','图中每格占 4 字节。数字是每格的起始地址。我们只写出 CS 末尾的 4 位，前面两位用来演示无关信息怎样被清掉。图中的数字只是算例。',{pos:0,cx:'未赋值',phase:'找到栈帧基准',cs,mask,out,stage:0})
 const step=(phase,msg,stage,extra)=>run.step(0,'',0,0,msg,{phase,stage,...extra})
 step('EBP 标记起点','现在的 EBP 里存着地址 1000。内核在这格放的是旧 EBP 的值。变量 context 还没有取得地址。',0)
 step('程序复制地址','程序把地址 1000 复制到 context 里。两个变量暂时指向同一格，栈里的内容没有移动。',1,{cx:'1000'})
 step('指针往后移 4 字节','旧 EBP 用了 1000 到 1003 这 4 个字节。程序给指针加 4，得到 1004。这里是第一片现场的起点，保存着 EIP。',2,{pos:1,cx:'1004'})
 step('程序读取 xcs','context 仍指向 1004。程序根据 xcs 在记录里的位置，跨过 4 字节的 EIP，从 1008 读出 CS。这个例子的末四位是 '+cs+'。',3,{pos:2})
 step('程序逐位比较','USER_MODE 的末四位写作 0011。左边的两个 0 让对应结果为 0，右边的两个 1 让结果保留 CS 的最低两位。',4)
 step(user?'结果非零，进入分支':'结果为零，跳过分支',user?'结果是 '+out+'，也就是十进制 3。入口程序要检查有没有重选请求。':'结果是 '+out+'。入口程序会先恢复被打断的内核代码，即使已经有了重选请求。',5)
 return run
}
traceRuns.address=[true,false].map(addressRun)
