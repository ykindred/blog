'use strict';
const codeLead={
alarm:'前六组语句属于时钟处理函数 Clock，后六组属于执行定时等待的函数 Sys_Sslep。代码用 current 指向当前进程，用 u.u_arg[0] 取出应用传来的第一个参数。复合运算符 -= 表示先做减法，再把结果写回原变量。你可以试着说清楚，哪个时刻属于一个进程，哪个时刻决定大家何时一起醒。'
}
const annotations={
 ...Object.fromEntries(Object.entries(traceLessons).map(([key,info])=>[key,[info.title,info.ref,info.rows]])),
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
  '这道题把两名进程的角色调换了。A 正在用户态运行，B 在等磁盘。硬盘完成后，处理器先在 A 的核心栈上保存返回信息。',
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
  line=tracePromptLines[name]?.[line]||line
  return `<div class="writeone"><code>${pad(line)}　${esc(annotations[name][2][line-1][0].trim())}</code><label>${ask}<textarea data-note="${key}" rows="2" placeholder="我的解释">${esc(data.notes[key]||'')}</textarea></label><details><summary>参考解释 ${svg('down')}</summary><p>${ref}</p></details></div>`
 }).join('')}</div></details>`
}
