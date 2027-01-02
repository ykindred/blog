'use strict';
const codeLead={
entry:'内核中负责操作一种设备的代码叫驱动程序。这里的 ATA 指硬盘使用的接口，ATAHandler 负责处理硬盘通知。代码用 struct 声明一组相关数据，用星号标出存放地址的变量。两条直接描述机器操作的指令叫汇编指令，movl 复制一个值，addl 在这个值上做加法。第一段练习里，你可以先找出入口程序把两份现场存在了哪里。',
sleep:'函数名前的 void 表示它不向调用者交回数值。int 表示整数，unsigned long 表示不带负号的长整数，内核在这里用它存地址。条件成立时，程序执行 if 后的分支。条件不成立时，程序执行 else 后的分支。你可以分别代入磁盘的 −50 和键盘的 10，看看两条路在哪里分开。',
wake:'唤醒函数 WakeUpAll 会检查整张进程表。表格有 NPROC 个位置，process[i] 表示下标为 i 的记录。for 括号里的三部分依次说明从哪里开始、什么时候继续和每轮怎样改变 i。IsSleepOn 核对等待原因，SetRun 把匹配的进程改为就绪。你可以找一找，哪一行只请求重新选择，哪一行真的改变了进程状态。',
swtch:'代码让 u 代表当前进程的 User 记录。u.u_rsav 中的点表示取出记录里名叫 u_rsav 的一项。SwtchUStruct 改变专用区对应的页框，MapToPageTable 更新应用使用的地址映射。SSWAP 是一个特殊标志，提醒内核改用另一份保存位置。~ 把每一位的 0 和 1 对调，&= 把按位与的结果写回左边。两者合用可以只清掉一个标志。你要特别留意两次 RetU 之后，处理器各自在用谁的栈。',
select:'代码把目前最小的优先数记作 priority，把对应的下标记作 best。static 让变量在两次调用之间保留数值。continue 让程序重新开始下一轮循环，return 结束这次调用并把结果交回去。你可以在纸上排两列，逐格记下 best 和 priority 的值。',
alarm:'前六组语句属于时钟处理函数 Clock，后六组属于执行定时等待的函数 Sys_Sslep。代码用 current 指向当前进程，用 u.u_arg[0] 取出应用传来的第一个参数。复合运算符 -= 表示先做减法，再把结果写回原变量。你可以试着说清楚，哪个时刻属于一个进程，哪个时刻决定大家何时一起醒。'
}
const annotations={
entry:['磁盘中断入口','2.2:33',[
['SaveContext();','入口程序把硬件尚未保存的寄存器压入当前进程的核心栈，形成第二片现场。'],
['SwitchToKernel();','入口程序设置核心态要用的段寄存器。此时处理器已经通过中断进入内核。'],
['CallHandler(ATADriver, ATAHandler);','入口程序调用硬盘驱动程序里的处理函数。驱动程序是内核中负责操作这种设备的代码。'],
['struct pt_context *context;','变量 context 保存第一片现场的地址。星号说明变量里放的是地址，程序员把这种变量叫指针。'],
['movl %ebp, …   /   addl $0x4, …','第一条指令复制 EBP 里的地址。第二条指令把副本加 4，跨过旧 EBP 占用的 4 字节。现在 context 指向硬件保存的现场。'],
['if (context->xcs & USER_MODE) {','入口程序只保留原来 CS 的最低两位。核心态的 00 让程序跳过分支。用户态的 11 是非零值，程序才进入分支检查 RunRun。'],
['  while (true) { X86Assembly::CLI();','入口程序在每次检查 RunRun 之前暂时关闭可屏蔽中断，避免检查被打断。'],
['    if (procMgr.RunRun > 0) {','只要系统仍有重选请求，入口程序就继续执行调度分支。'],
['      X86Assembly::STI(); procMgr.Swtch();','入口程序先开放中断，再让当前进程交出处理器。该进程将来恢复运行时还会回到循环检查。'],
['    } else break;  }  }','当 RunRun 为 0 时，入口程序跳出循环，准备恢复现场。'],
['RestoreContext();','入口程序恢复第二片现场里的寄存器。'],
['Leave();','入口程序撤掉自己的栈帧，让 ESP 回到硬件保存的第一片现场。'],
['InterruptReturn();','处理器执行 IRET，从第一片现场恢复原任务。原来处在核心态时，它会回到被打断的内核代码。']
]],
sleep:['Sleep · 入睡','2.2:31',[
['void Process::Sleep(unsigned long chan, int pri)','调用者给出等待地址 chan 和醒来后要用的优先数 pri。void 表示这个函数不交回数值。'],
['if (pri <= 0) {','内核把优先数不大于 0 的等待归为 SSLEEP。'],
['  X86Assembly::CLI();','处理器先关中断，避免唤醒操作看到只写了一半的睡眠记录。'],
['  this->p_wchan = chan;','进程记下自己在等哪件事。'],
['  this->p_stat = Process::SSLEEP;','进程进入高优先级睡眠，系统暂时不能挑它运行。'],
['  this->p_pri = pri;','进程设置将来继续做下半段时的优先数。'],
['  X86Assembly::STI(); procMgr.Swtch();','进程重新开放中断，主动交出处理器。它获选后才从这里继续。'],
['} else { X86Assembly::CLI();','优先数大于 0 时，进程走另一条分支，也先关中断。'],
['  this->p_wchan = chan;','进程登记等待的通道。'],
['  this->p_stat = Process::SWAIT;','进程进入低优先级睡眠。0 号进程可以优先考虑把它换出。'],
['  this->p_pri = pri; X86Assembly::STI();','进程写好优先数后开放中断。'],
['  if (procMgr.RunIn != 0) {','系统检查 0 号进程是否正在等可用的内存。'],
['    procMgr.RunIn = 0;','进程先清除等待标记。'],
['    procMgr.WakeUpAll((unsigned long)&procMgr.RunIn); }','进程通知等待内存的 0 号进程。刚进入低优先级睡眠的进程能给其他人腾地方。'],
['  procMgr.Swtch(); }','低优先级睡眠进程主动交出处理器。']
]],
wake:['WakeUpAll 和 SetRun · 唤醒','2.2:32',[
['void ProcessManager::WakeUpAll(unsigned long chan)','调用者给出刚刚发生的事件所对应的等待地址。'],
['for (int i = 0; i < NPROC; i++)','这个循环从表的第 0 格开始，每次前进一格，遍历整个进程表。'],
['  if (process[i].IsSleepOn(chan))','系统核对等待地址，还要确认进程处在 SSLEEP 或 SWAIT。'],
['    process[i].SetRun();','系统对每一个符合条件的进程调用 SetRun。循环会继续找下一个。'],
['void Process::SetRun()','系统从这里开始更新一个被唤醒进程的记录。'],
['this->p_wchan = 0;','该进程清除原来的等待地址。'],
['this->p_stat = Process::SRUN;','该进程恢复就绪状态，保留原优先数。'],
['if (this->p_pri < procMgr.CurPri)','系统把刚醒者的优先数和当前进程获选时的优先数比较。'],
['  procMgr.RunRun++;','刚醒者优先级更高时，系统登记一次调度请求。'],
['if (procMgr.RunOut != 0 && (this->p_flag & Process::SLOAD) == 0) {','系统发现 0 号进程正在等任务，并且刚醒的进程还在盘上。这里的 p_flag 集中保存一组状态标志。'],
['  procMgr.RunOut = 0;','系统先撤掉等待换入任务的标记。'],
['  procMgr.WakeUpAll((unsigned long)&procMgr.RunOut); }','系统再唤醒 0 号进程，让它安排换入。']
]],
swtch:['Swtch · 交出处理器','2.2:29',[
['User& u = Kernel::Instance().GetUser();','内核找到当前进程 A 的 User 记录。这里类型后面的 & 表示 u 是原记录的另一个名字。'],
['SaveU(u.u_rsav);','A 把核心态 ESP 和 EBP 存到自己的 u_rsav，保住 Swtch 栈帧的位置。'],
['Process* procZero = &process[0];','内核取出 0 号进程的管理记录地址。'],
['X86Assembly::CLI();','处理器暂时关中断，保护接下来的页表和栈切换。'],
['SwtchUStruct(procZero);','内核把核心页表第 1023 项改指 0 号进程的专用区并刷新快表。'],
['RetU();','处理器从 0 号进程的 u_rsav 恢复 ESP、EBP，改用 0 号进程的核心栈。'],
['X86Assembly::STI();','处理器重新开放外部中断。'],
['Process* selected = Select();','0 号进程挑选内存中优先数最小的 SRUN 进程，假设选中 B。'],
['X86Assembly::CLI();','处理器在第二次切换专用区前再次关中断。'],
['SwtchUStruct(selected);','内核把核心页表对应项改为 B 的专用区并刷新快表。'],
['RetU();','处理器从 B 的 u_rsav 恢复 B 的核心栈位置。'],
['X86Assembly::STI();','处理器恢复响应中断的能力。'],
['User& newu = Kernel::Instance().GetUser();','此时同一个虚地址已经指向 B 的 User 记录。'],
['newu.u_MemoryDescriptor.MapToPageTable();','B 按自己的内存描述信息建立用户空间虚地址和物理地址的对应关系。'],
['if (newu.u_procp->p_flag & Process::SSWAP) {','内核检查特殊恢复标记 SSWAP。某些经盘交换区准备的新进程需要走这条返回路径。'],
['  newu.u_procp->p_flag &= ~Process::SSWAP;','内核清掉已经使用的 SSWAP 标志，保留其他标志。'],
['  aRetU(newu.u_ssav); }','内核改用 u_ssav 中预留的位置恢复特殊栈帧，例如新进程创建时的栈帧。'],
['return 1;','普通路径中的 B 从自己的栈帧返回到自己的断点。最初调用 Swtch 的 A 还得等下一次获选。']
]],
select:['Select · 选出下一位','2.2:30',[
['static int lastSelect = 0;','变量 lastSelect 只在第一次初始化，以后每次调用都记得上次选中的下标。'],
['while (true) { this->RunRun = 0;','系统开始新一轮选择，清掉已经响应的调度请求。'],
['  int priority = 256; int best = -1;','系统先用大于正常优先数上限的 256 作比较基准。−1 表示还没选到人。'],
['  for (int count = 0; count < NPROC; count++) {','系统检查进程表中的每个位置一次。'],
['    int i = (lastSelect + 1 + count) % NPROC;','系统从上次选中的下一格出发，到表尾后回到表头。'],
['    if (Process::SRUN == process[i].p_stat && (process[i].p_flag & Process::SLOAD) != 0)','本轮选择只考虑在内存中的 SRUN 进程。'],
['      if (process[i].p_pri < priority) {','新候选的数字必须更小。数字相等时，系统保留先遇见的人。'],
['        best = i; priority = process[i].p_pri; } }','系统同步更新最佳下标和用于比较的优先数。'],
['  if (-1 == best) {','系统找遍全表仍没有合格的进程。'],
['    __asm__ __volatile__("hlt"); continue; }','处理器暂停，等待中断。中断返回后，continue 让循环从头再查。'],
['  this->CurPri = priority;','系统记录新进程获选时的优先数。'],
['  lastSelect = best;','系统记住这次的下标，为下一轮查找确定起点。'],
['  return &process[best]; }','Select 把选中进程的记录地址交给 Swtch。']
]],
alarm:['Clock 和 Sys_Sslep · 计时与等待','2.4:12',[
['current->p_cpu = Min(++current->p_cpu, 1024);','Clock 先把当前进程的近期用量增加一拍，并把上限限制在 1024。'],
['if (++Time::lbolt < HZ) { … return; }','Clock 先记这一拍，再检查是否够一秒。没满时，它通知中断控制器本次服务结束后就返回。'],
['if (current->p_stat == SRUN && (context->xcs & USER_MODE) == KERNEL_MODE) { … return; }','时钟若打断正在运行的内核任务，这次就推迟整秒处理，保留 lbolt 的累计值。'],
['Time::lbolt -= HZ; Time::time++;','Clock 扣掉一秒对应的滴答数，把系统时间向前推进一秒。'],
['if (Time::time == Time::tout)','Clock 判断本秒是否到了公共检查时刻。'],
['  procMgr.WakeUpAll((unsigned long)&Time::tout);','Clock 把所有睡在这个地址的进程变为就绪。后续的优先数更新见课件第 15 至 16 页。'],
['unsigned int wakeTime = Time::time + u.u_arg[0];','定时睡眠函数把当前秒数加上应用传来的第一个参数，得到自己的到期时刻。'],
['while (wakeTime > Time::time) {','每次重新得到处理器时，调用者都要复查自己是否还得等。'],
['  if (Time::tout <= Time::time || Time::tout > wakeTime)','进程检查公共时刻是否已过期，或者自己是否比原计划更早到期。'],
['    Time::tout = wakeTime;','只要上面的条件满足，进程就更新公共检查时刻。'],
['  u.u_procp->Sleep((unsigned long)&Time::tout, PSLEP); }','调用者在公共地址睡眠。PSLEP 代表优先数 90。它醒来后会回到循环条件处。'],
['X86Assembly::STI(); return 0;','自己的时间已到，进程才退出循环并结束定时睡眠。']
]]}
const explainPrompts={
 entry:[
  '磁盘请求到来前，进程 A 正在用户态运行。B 正在等磁盘。硬盘完成后，入口程序先在 A 的核心栈上准备返回记录。',
  [5,'如果 EBP 里是 1000，context 会指向哪里？','旧 EBP 占了 1000 到 1003 这 4 个字节。入口程序把 1000 加 4，得到硬件返回记录的起点 1004。'],
  [6,'A 原来在哪种模式？程序怎样用这里的数字判断？','A 在用户态，所以保存的 CS 末两位是 11。11 和 11 按位与仍是 11，结果非零，入口程序会继续检查调度请求。'],
  [8,'假设唤醒 B 后 RunRun 是 1。这一行能直接决定谁运行吗？','1 表示内核需要重新选择。这个条件成立后，A 才会走到交出处理器的语句。选择函数还要比较候选人的优先数。']
 ],
 sleep:[
  'A 要等一次读盘。内核调用 Sleep(chan, −50)，chan 是本次请求对应的地址。',
  [2,'内核会走哪条分支？','−50 小于 0，条件成立。A 会走进高优先级睡眠的分支。'],
  [4,'内核在这里记下了什么？硬盘读完后，内核怎样用这个地址找到等待数据的进程？','内核把本次读盘对应的地址记在 A 的 p_wchan 里。硬盘完成时，唤醒函数用这个地址找到等待这次读取的进程。'],
  [7,'A 执行到 Swtch 后，什么时候才能从这里接着往下走？','A 先让出处理器。读盘完成后，唤醒函数把 A 改成就绪状态。A 还得等系统再次选中它，才能从 Swtch 返回。']
 ],
 wake:[
  'A 和 B 都在内存里睡眠。A 的等待通道与通知相符，优先数是 −50。B 在另一个通道等待。当前进程的 CurPri 是 100，RunRun 是 0。',
  [3,'这次通知会匹配谁？','唤醒函数逐个核对等待地址。只有 A 在等这个地址对应的事件，B 会继续等待。'],
  [7,'A 写入新状态以后，处理器立刻交给 A 吗？','A 的状态变成 SRUN。它现在能参加选择。当前进程还在执行唤醒函数。'],
  [9,'RunRun 会变成多少？这个数告诉内核什么？','A 的 −50 小于 100，所以 RunRun 从 0 加到 1。内核收到了重新选择的请求。']
 ],
 swtch:[
  'A 要等磁盘。0 号进程随后选中已经就绪的 B。A 和 B 的核心栈上分别留着自己的执行记录。',
  [2,'A 在这里保存了哪两个值？返回地址又在哪里？','A 把核心态的 ESP 和 EBP 存进自己的 u_rsav。栈帧里已经记着返回地址，A 以后能沿着自己的栈继续执行。'],
  [6,'程序第一次执行 RetU 时，为什么取到的是 0 号进程的栈？','上一行已经让专用区的地址指向 0 号进程。RetU 从这里取出 0 号保存的 ESP 和 EBP，处理器随即使用 0 号的栈。'],
  [11,'同一条 RetU 再执行一次，处理器会使用哪份记录？','第二次执行前，内核已经把专用区切到 B。处理器恢复 B 的核心栈。B 从自己原来暂停的那次调用继续。']
 ],
 select:[
  '系统上次选了下标 8。只有下标 3、5、9 是 SRUN。3 在硬盘上，优先数为 −50。5 和 9 都在内存中，优先数都是 100。',
  [5,'第一轮的 count 是 0，系统从哪个下标开始查？','系统从上次位置的下一格开始。8 + 1 + 0 = 9。进程表里有下标 9，说明表里至少有 10 格。总格数 NPROC 大于 9，所以 9 除以 NPROC 的余数仍是 9。'],
  [6,'系统绕回表头后，为什么跳过下标 3？','3 虽然是 SRUN，内容却还在硬盘上。它没有内存驻留标记 SLOAD，所以这次不能参加比较。'],
  [7,'下标 5 和 9 的优先数相同，程序最后保留谁？','系统先看见 9，把最小值记成 100。后来 5 的 100 并没有小于 100，所以 best 仍然是 9。']
 ],
 alarm:[
  'A 想睡到第 110 秒，B 想睡到第 105 秒，两者都在 &tout 上等待。公共检查时刻 tout 为 105。时钟正常推进到第 105 秒，系统随后先选中 A。',
  [6,'这一行会唤醒谁？','A、B 的等待地址相同。时钟检查到 time 等于 tout 后，唤醒函数让两者都进入就绪状态。'],
  [8,'A 获选以后为什么还要检查循环条件？','A 的目标时刻是 110，当前时间是 105。110 大于 105，A 还需继续等。B 获选时就可以结束等待。'],
  [10,'A 再次入睡前，公共检查时刻会怎样变化？','原来的 105 已经到期。A 把自己的 110 写入 tout，再回到同一个地址上等待。']
 ]
}
function explainCode(name){
 const [setup,...items]=explainPrompts[name]
 return `<details class="writecode"><summary>我来写注释 <span>3 行代码 · 自己核对</span>${svg('down')}</summary><div class="codebody"><p>${setup}</p><p class="muted">你可以先写出每行做了什么、为什么要做，再展开参考解释。网页会在本机保存你的文字。</p>${items.map(([line,ask,ref])=>{
  const key='code-'+name+'-'+line
  return `<div class="writeone"><code>${pad(line)}　${esc(annotations[name][2][line-1][0].trim())}</code><label>${ask}<textarea data-note="${key}" rows="2" placeholder="我的解释">${esc(data.notes[key]||'')}</textarea></label><details><summary>参考解释 ${svg('down')}</summary><p>${ref}</p></details></div>`
 }).join('')}</div></details>`
}
