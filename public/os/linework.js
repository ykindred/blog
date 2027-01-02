'use strict';
// Draft keys follow the exercise and statement, independent of chapter order.
const linework={}
linework.forkNotes=['一次 fork，四个输出','q11:3','基础题 11 的例 1 假设进程创建成功。题目把取返回值和判断写在了一起。一个等号把右边的值存入左边的变量，两个等号才比较两边是否相等。条件里的 0 表示假，非零表示真。输出格式里的 \\t 让下一次输出与这次隔开。',[
 ['int i = 10, x;','原进程把 i 设成 10，并给 x 留出位置。这时只有一个进程，x 还没有值。'],
 ['if (x = fork()) {','原进程创建子进程。父进程把孩子的正编号存入自己的 x，条件为真。子进程把 0 存入自己的 x，条件为假。两边的 i 都从 10 开始。'],
 ['    i += 10;','只有父进程走到这里。它把自己的 i 加 10，得到 20。子进程保留自己的 10。'],
 ['    printf("%d\\t", i);','父进程第一次输出 20。子进程跳过这一句。'],
 ['} else','子进程的 x 为 0，所以它执行 else 后面紧跟的一条语句。父进程会跳过这一条。'],
 ['    printf("%d\\t", i);','子进程第一次输出 10。这里的 else 没有用花括号括住多条语句，所以它到这一行就结束了。'],
 ['printf("%d\\t", i);','父子双方都走到这行。父进程再输出 20，子进程再输出 10。两边一共执行四次打印，题目没有固定两边交替的顺序。']
]]
linework.shellNotes=['命令解释器怎样启动程序？','3.2:38','课件 3.2 第 38 页用一个循环说明命令解释器的工作。练习保留了其中的一轮，把等待写成 wait(&status)，并补上了两种失败分支。变量 cmdLine 保存用户输入的一行字，argv 保存拆开的各项。你可以假设用户输入了 /bin/ls 和参数 -l。',[
 ['printf("$");','命令解释器先显示提示符 $，让用户知道它正在等命令。'],
 ['readLine(cmdLine);','命令解释器把用户输入的一整行存进 cmdLine。这里的 readLine 代表读入一行的步骤。'],
 ['parse(cmdLine, argv);','命令解释器把这行字拆成程序路径和参数。argv[0] 保存 /bin/ls，argv[1] 保存 -l，最后一项用空指针标出结尾。'],
 ['int pid = fork();','命令解释器尝试创建子进程，新旧进程各自保存返回值。命令解释器稍后还要接收命令，所以它把运行新程序的工作交给孩子。'],
 ['if (pid == 0) {','只有子进程得到 0。它沿这条路装入用户指定的程序。'],
 ['    execv(argv[0], argv);','子进程用第一项找到程序，把整组参数交给它。装入成功后，子进程沿用原编号，从新程序的启动代码开始执行。旧程序的下一行没有机会执行。'],
 ['    exit(1);','只有装入失败、execv 返回时，子进程才以 1 结束。这样它就不会跑回循环，再开一个命令解释器。'],
 ['} else if (pid > 0) {','父进程拿到正的子进程编号，才有一个孩子可等。创建失败时，返回值是 −1，程序会跳过这个分支。'],
 ['    int status;','父进程给终止状态留出一个整数的位置，内核随后可以往这里写入结果。'],
 ['    wait(&status);','本例中命令解释器只有这一个孩子。父进程把 status 的地址交给内核，等孩子终止并收回记录。wait 成功时返回孩子的编号，这一行没有另外保存它。'],
 ['} else {','父进程在创建失败时走到这里，系统没有新建子进程。'],
 ['    printf("fork failed"); }','父进程报告创建失败。它不用等一个并不存在的孩子，下一轮可以重新读命令。']
]]
linework.childNotes=['两个孩子，父进程只等一次','3.3:31','课件例 4 中，2 号进程连续两次成功创建孩子。3 号要睡 2 秒。按例题给出的运行顺序，4 号在 3 号醒来前退出。课件用 \\n 表示换行，用 i 记孩子的编号，用 j 记终止状态。你先找出每一行由几号执行，再预测屏幕上的顺序。',[
 ['int i, j;','2 号为两个结果分别留出位置。两个孩子随后各有自己的变量副本。'],
 ['if (fork()) {','2 号创建 3 号。2 号得到 3，执行第一个分支。3 号得到 0，直接跳到最外层的 else。'],
 ['    printf("father.\\n");','只有 2 号打印 father。此时它还没有创建 4 号。'],
 ['    if (fork()) {','只有 2 号执行第二次创建，所以 4 号和 3 号是兄弟。2 号得到 4，4 号得到 0，4 号走内层的 else。'],
 ['        i = wait(&j);','2 号等任意一个孩子终止。按题设，4 号先终止，2 号回收它的记录。wait 把编号 4 交给 i，内核通过 &j 写入终止状态。'],
 ['        printf("exit child = %d, exit status = %d.\\n", i, j);','2 号按课件给出的输出格式报告编号 4 和退出值 3。2 号随后走到程序末尾，1 号回收它，并接管仍然活着的 3 号。'],
 ['    } else {','4 号在第二次创建时得到 0，所以它只执行这个内层分支。'],
 ['        printf("second child.\\n");','4 号先打印 second child。2 号的 wait 这时还没有收到它的终止记录。'],
 ['        exit(3);','4 号以 3 结束，内核留下终止记录。正在等待的 2 号因此有机会醒来，收取这份记录。4 号不会接着往下执行。'],
 ['    }\n} else {','这里的 else 配对的是第一次 fork。只有 3 号会走这条路。'],
 ['    sleep(2);','3 号请求定时等待 2 秒。内核记下到期时刻，3 号让出处理器。定时等待结束后，3 号还要等系统选中它。'],
 ['    printf("first child.\\n");','3 号重新获选并结束等待后才打印 first child。这里的 first 指创建顺序，所以它在本题中反而最后打印。'],
 ['    exit(5); }','3 号以 5 结束。原来的父进程已经退出，1 号回收 3 号的记录。2 号只调用过一次 wait，收不到这个 5。']
]]
linework.forkReturn=['内核怎样让父子看到不同的返回值？','3.1:24','处理器用名为 EAX 的寄存器把结果交给应用。内核把寄存器的值暂存在 u.u_ar0 里。这里的 NewProc 是内核用来建立进程的函数。它的返回值帮助内核分路，应用随后才从 EAX 取出 fork 的结果。练习省去了计时字段的初始化。',[
 ['if (this->NewProc()) {','内核创建孩子。子进程首次恢复到这里时，NewProc 交回 1，它走第一个分支。父进程得到 0，走下面的 else。'],
 ['    u.u_ar0[User::EAX] = 0;','内核把子进程将要恢复的 EAX 改成 0。子进程回到应用时，程序因此读到 fork 返回 0。'],
 ['} else {','父进程在内核中走这一支。变量 child 指向刚建好的子进程记录。'],
 ['    u.u_ar0[User::EAX] = child->p_pid; }','内核把子进程编号写进父进程将要恢复的 EAX。假如孩子是 3 号，父进程的应用就得到 3。']
]]
linework.execReturn=['exec 成功后从哪一行开始？','3.2:25','在本课的 Unix V6++ 中，新程序先执行一小段启动代码，再由它调用主函数。内核用 pContext 指向稍后要恢复的现场。eip 记录下一条指令的地址，esp 记录栈顶的位置。下面三句节选了内核为这次返回做的准备。',[
 ['u.u_ar0[User::EAX] = parser.EntryPointAddress;','内核把新程序主函数的入口地址放进将要恢复的 EAX，启动代码随后就能找到主函数。'],
 ['pContext->eip = 0x00000000;','内核把返回位置改成新程序启动代码的入口。本课把它放在虚地址 0，所以处理器不会返回旧程序里 exec 的下一句。'],
 ['pContext->esp = esp;','内核让处理器在恢复时改用刚准备好的用户栈。新程序启动后就能从自己的栈中取得参数。']
]]
linework.exitRecord=['孩子退出后，父进程还能读到什么？','3.3:17','本组按执行顺序串起课件 3.3 第 17、18、24、25 页的节选。前三句属于子进程的 Exit，后四句属于父进程的 Wait。blkno 记下终止资料所在的磁盘块号。两个函数各自用 i 给进程表的行编号。孩子退出时，i 指向父进程所在的行。父进程回收记录时，i 指向孩子所在的行。',[
 ['current->p_addr = blkno;','子进程已经归还内存。内核把磁盘块号记在它的进程表项中，父进程稍后就能找到终止资料。'],
 ['current->p_stat = Process::SZOMB;','内核把子进程标为已终止、待回收。它不能再运行，但父进程仍需取走结果，所以系统暂时保留这条记录。'],
 ['procMgr.WakeUpAll((unsigned long)&procMgr.process[i]);','子进程已经找到了父进程的表项。内核用这个表项的地址唤醒在此等待的父进程，让它有机会继续执行 Wait。'],
 ['u.u_ar0[User::EAX] = process[i].p_pid;','父进程在 Wait 中找到了已终止的孩子。内核先把孩子的编号留给返回寄存器，随后清理表项时才不会丢掉这个编号。'],
 ['process[i].p_stat = Process::SNULL;','内核把孩子的表项标成空闲。父进程随后按课件步骤从磁盘读回孩子的资料，读盘期间它仍可能睡眠。'],
 ['int* pInt = (int *)u.u_arg[0];','父进程调用 wait(&j) 时传入了 j 的地址。内核用 pInt 保存这个地址，准备把结果写回父进程。'],
 ['*pInt = pUser->u_arg[0];','内核从读回的孩子资料中取出终止状态，写进 pInt 指向的 j。父进程因此既能拿到孩子的编号，也能查看它怎样结束。']
]]
linework.swapFind=['Sched 怎样挑出要换入的进程？','3.4:9','0 号进程执行这段代码。process[i] 是进程表的第 i 项。变量 pSelected 记住暂时领先的进程，seconds 记住它等了多少秒。你可以假设盘上有两个就绪进程，甲等了 2 秒，乙等了 5 秒。',[
 ['loop: X86Assembly::CLI();','0 号进程从名叫 loop 的位置开始一轮检查。它先暂时关中断，避免检查期间中断处理程序改动相关状态。'],
 ['seconds = -1;','0 号把当前最长时间设为 −1。实际停留时间至少为 0，所以第一名合格者一定能替换它。'],
 ['for (int i = 0; i < NPROC; i++) {','0 号从第 0 项开始逐项检查进程表。NPROC 表示表项总数，每次循环结束时 i 加 1。'],
 ['  if (process[i].p_stat == SRUN','0 号只考虑已经就绪的进程。仍在等待事件的进程即使回到内存，也不能马上执行。'],
 ['      && (process[i].p_flag & SLOAD) == 0','0 号再检查进程是否还在盘上。括号里的单个 & 只取出 SLOAD 这一位。结果为 0，说明它还没在内存里。'],
 ['      && process[i].p_time > seconds) {','0 号比较盘上停留时间。乙的 5 大于甲的 2，乙会取代甲。两者时间相等时，先找到的进程留下。'],
 ['    pSelected = &process[i];','0 号把这名候选者的表项地址记在 pSelected 中。这里的 & 放在变量前面，表示取地址。'],
 ['    seconds = pSelected->p_time; } }','0 号把最长时间也更新为新候选者的时间。后面的进程都要和这个新值比较。'],
 ['if (seconds == -1) {','0 号查完整张表后才检查这个起始值。它如果没变，盘上就没有就绪进程。甲、乙都存在时，程序跳过这个分支。'],
 ['  RunOut++;','0 号把等待任务的标记加一。以后有盘上进程就绪时，内核就知道有人在等这件事。'],
 ['  u.u_procp->Sleep((unsigned long)&RunOut, PSWP);','0 号在 RunOut 的地址上睡眠并让出处理器。PSWP 是课件给它的优先数 −100。'],
 ['  goto loop; }','0 号醒来并再次获选之后，从 loop 重新查表。刚才使它醒来的进程未必是现在等得最久的那一个。'],
 ['X86Assembly::STI();','0 号找到换入目标后重新开中断。它接下来要为这个目标申请内存。']
]]
linework.swapSpace=['内存够不够，系统怎么算？','3.4:9','这组代码接着上一组执行。假设乙自己的可交换部分占 30 KB，几名进程可以共用的正文段占 10 KB。p_textp 指向正文段的记录，x_ccount 表示内存里有几个进程在用这份正文。NULL 表示没有有效地址。',[
 ['size = pSelected->p_size;','0 号先把乙自己的可交换部分计入申请量。此时 size 是 30 KB。'],
 ['if (pSelected->p_textp != NULL','0 号检查乙有没有对应的正文段。它只有先确认记录存在，才能去读记录里的数字。'],
 ['    && pSelected->p_textp->x_ccount == 0) {','0 号检查内存中是否还没有进程使用这份正文。如果已有进程在用，乙就能共用，系统不用再装一份。'],
 ['  size += pSelected->p_textp->x_size; }','内存里还没有这份正文时，0 号把 10 KB 加上去。本例一共要 40 KB。若正文已在内存，这句就会跳过，申请量仍是 30 KB。'],
 ['desAddress = userPageManager.AllocMemory(size);','0 号请求一块足够大的连续内存。管理内存的程序会把起始地址交给 desAddress，失败时交回空地址。'],
 ['if (desAddress != NULL) goto found2;','0 号拿到地址就直接跳到换入处 found2。它只有在分配失败时，才继续寻找可以换出的进程。']
]]
linework.swapChoose=['内存满时，谁可以先搬走？','3.4:10','课件把系统进程标为 SSYS，把暂时不能移动的进程标为 SLOCK。下面的 p 代表本轮正在检查的 process[i]。练习按课件的文字规则改写了两次查表，省略了循环外壳。第一轮先找低代价候选。第二轮才比较时间。',[
 ['if ((p.p_flag & (SSYS | SLOCK | SLOAD)) == SLOAD','0 号只检查这三位。结果只有 SLOAD，说明进程在内存、不是系统进程，而且没有被锁定。其他标志不会干扰判断。'],
 ['    && (p.p_stat == SWAIT || p.p_stat == SSTOP)) {','0 号优先选低优先级睡眠或暂停的进程。这两类进程暂时都不急着用处理器。'],
 ['  pSelected = &p;','0 号把指针改为指向要搬走的内存进程。此刻 pSelected 的含义已经从“谁要进来”变成了“谁要出去”。'],
 ['  goto found1; }','0 号跳到换出步骤。低代价候选已经出现，这条路径无需检查 3 秒和 2 秒这两个门槛。'],
 ['if (seconds < 3) goto sloop;','0 号找不到低代价候选时才走到这里。seconds 仍是盘上目标的停留时间。它未满 3 秒，0 号就去 sloop 等内存条件改变。'],
 ['seconds = -1;','盘上目标已经等够 3 秒。0 号把比较值重置为 −1，因为接下来比较的是内存进程的停留时间。'],
 ['if ((p.p_flag & (SSYS | SLOCK | SLOAD)) == SLOAD','0 号开始第二轮查表。它仍然只挑在内存、未锁定的普通进程。'],
 ['    && (p.p_stat == SSLEEP || p.p_stat == SRUN)','0 号这次考虑高优先级睡眠进程和就绪进程。它们可能很快就需要处理器，系统搬走它们的代价更高。'],
 ['    && p.p_time > seconds) {','0 号只保留目前在内存里停留最久的合格者。刚换进来的进程不宜立刻又被换走。'],
 ['  pSelected = &p;','0 号记住新的换出候选者。这一步还没有移动它。'],
 ['  seconds = pSelected->p_time; }','0 号把候选者在内存里的停留时间记下来，后面的表项要与它比较。'],
 ['if (seconds < 2) goto sloop;','0 号查完后，如果它没有找到候选者，或者候选者在内存里待的时间还不到 2 秒，它就等待重试。恰好 2 秒已满足条件，程序会接着走到 found1。']
]]
linework.swapWrite=['XSwap 为什么有时保留原内存？','3.4:8','课件第 8、11 页都调用了 XSwap。它把进程的可交换部分写到硬盘。第一个参数指定进程，第二个参数决定是否释放原内存，第三个参数给出写入量。开头两句给出两种不同的调用场合，你每次只选其中一句，再往下读函数内部的操作。',[
 ['this->XSwap(child, false, 0);','父进程为孩子申请内存失败。孩子的初始内容取自父进程，父进程还得继续用原内存，所以它传入 false，让内核保留这块内存。'],
 ['this->XSwap(pSelected, true, 0);','另一种情况是 0 号已经在 found1 选中了换出对象。它要为盘上进程腾位置，所以它传入 true，让内核在写盘成功后归还原内存。'],
 ['if (size == 0) size = pProcess->p_size;','XSwap 把参数 0 解释为“按可交换部分的全部大小写入”。例如，P1 占 40 KB 时，函数就要写 40 KB。'],
 ['int blkno = swapperMgr.AllocSwap(pProcess->p_size);','内核在盘交换区申请空间，并把起始块号存入 blkno。这个块号用来找回进程。'],
 ['if (blkno == 0) Utility::Panic("Out of Swapper Space");','内核发现分配失败时会报告盘交换区已满并停止。后面的语句只处理分配成功的情况。'],
 ['if (pProcess->p_textp != NULL) pProcess->p_textp->XccDec();','如果进程使用共享正文，内核就把内存中使用这份正文的进程数减一。最后一个使用者离开后，内核可以归还正文占的内存。'],
 ['pProcess->p_flag |= SLOCK;','内核设置锁定标志，防止其他操作在写盘途中搬动这块内存。'],
 ['if (!bufMgr.Swap(blkno, pProcess->p_addr, size, B_WRITE))','内核从 p_addr 指向的内存取出 size 大小的内容，写到 blkno 起始的盘区。B_WRITE 表示写盘，前面的叹号让失败时的条件成立。'],
 ['  Utility::Panic("Swap I/O Error");','内核在写盘失败时报告错误并停止。它不能把一份没有写好的数据当成可用副本。'],
 ['if (bFreeMemory) userPageMgr.FreeMemory(size, pProcess->p_addr);','第二个参数为 true 时，内核归还这块内存。创建孩子的那条路径传的是 false，所以父进程的内存仍在。'],
 ['pProcess->p_addr = blkno;','内核把位置记录改为盘上的起始块号。此时你在状态表里不能再把 p_addr 当作有效的内存地址。'],
 ['pProcess->p_flag &= ~(SLOAD | SLOCK);','内核清掉在内存和正在锁定这两个标志，保留其他标志。进程现在位于盘上，不能直接上处理器。'],
 ['pProcess->p_time = 0;','进程刚搬到盘上。内核从 0 开始重新计算它在这个位置停留的时间。'],
 ['if (RunOut) {','内核检查 0 号是否正在等盘上出现就绪进程。0 号如果正在执行这次换出，就没有睡在这里。'],
 ['  RunOut = 0;','内核先清掉这次等待的标记，避免其他进程重复报告同一件事。'],
 ['  WakeUpAll((unsigned long)&RunOut); }','内核唤醒等在这个地址的 0 号进程。0 号重新获选后会查表，决定谁应当换入。']
]]
linework.swapRead=['found1 和 found2 各把谁搬到哪里？','3.4:11','课件给两个跳转位置起了名字。found1 处理换出，found2 处理换入。0 号每次只走其中一条路，随后回到 loop。变量 desAddress 表示空闲内存的起点，pText 指向共享正文的记录。B_READ 表示从盘上读回。',[
 ['found1: X86Assembly::STI();','0 号找到可以换出的进程后重新开中断。接下来的磁盘操作需要设备通知系统它已经完成。'],
 ['pSelected->p_flag &= ~SLOAD;','0 号先清掉换出对象的在内存标志。调度程序暂时不能再把它选来执行。'],
 ['this->XSwap(pSelected, true, 0);','0 号把选中进程的可交换部分写到盘上，成功后归还原内存。进程原先如果在等事件，它搬走后仍然等待那个事件。'],
 ['goto loop;','0 号回到开头查表，再为盘上目标申请空间。一次换出不一定能腾出足够大的连续空间。'],
 ['found2: BufferManager& bufMgr = Kernel::Instance().GetBufferManager();','另一条路径上，0 号已经拿到足够大的内存。它取得负责读写磁盘的管理对象 bufMgr。这里的 pSelected 指向要换进来的进程。'],
 ['if (pSelected->p_textp != NULL) {','0 号先检查这个进程是否使用共享正文。它如果没有，程序就直接去读可交换部分。'],
 ['  Text* pText = pSelected->p_textp;','0 号用 pText 记住这份正文的记录，后续几句都可以通过它查找地址和长度。'],
 ['  if (pText->x_ccount == 0) {','0 号发现内存里还没有进程使用这份正文时，才需要从磁盘读回一份。'],
 ['    if (!bufMgr.Swap(pText->x_daddr, desAddress, pText->x_size, B_READ)) goto err;','0 号把正文从盘上读到申请区的起点。读盘失败时，程序跳到 err 报错，后面的成功步骤不会执行。'],
 ['    pText->x_caddr = desAddress;','内核记住正文在内存里的起始地址。使用同一份正文的其他进程也可以找到它。'],
 ['    desAddress += pText->x_size; }','0 号把下一段的起点向后移一个正文的长度。这样它随后读入的数据就不会盖住刚装好的正文。'],
 ['  pText->x_ccount++; }','内核把使用这份正文的内存进程数加一。即使系统直接共用已有正文，这一行也要执行。'],
 ['if (!bufMgr.Swap(pSelected->p_addr, desAddress, pSelected->p_size, B_READ)) goto err;','0 号从 p_addr 记录的盘块读回可交换部分，放到 desAddress 指向的内存。读盘失败时，程序仍会跳到 err。'],
 ['swapperMgr.FreeSwap(pSelected->p_size, pSelected->p_addr);','内核确认读盘成功后，才按原来的盘块号归还交换区空间。下一句会改写这个位置记录，所以两句的顺序很重要。'],
 ['pSelected->p_addr = desAddress;','内核把原先的盘块号换成可交换部分的内存起始地址。基础题 12 例 2 中，P3 在这里得到 P1 原来的地址。'],
 ['pSelected->p_flag |= SLOAD;','内核把进程标为已经在内存。它本来就处于 SRUN，现在才同时满足获选的两个条件。'],
 ['pSelected->p_time = 0;','内核把进程在新位置的停留时间清零。原先在盘上等的秒数不能算成在内存里待的时间。'],
 ['goto loop;','0 号回头再查盘上是否还有就绪进程。如果没有，0 号才在 RunOut 上睡眠。'],
 ['err: Utility::Panic("Swap Error");','内核只在上面某次读盘失败并跳到 err 时报告错误。成功路径已经跳回 loop，执行不到这一行。']
]]
linework.swapRetry=['谁来唤醒等在 RunIn 上的 0 号？','3.4:16','前两句来自课件 3.4 第 7 页的 Sched，后三句来自第 16 页的时钟处理程序。sloop 是 0 号暂时找不到换出办法时跳到的位置。这里假定盘上有任务，但目标还没等够 3 秒，内存中也没有低代价候选。',[
 ['sloop: this->RunIn++;','0 号把等内存条件改善的标记加一。其他进程或时钟处理程序看到这个标记，就知道有人在等重试。'],
 ['u.u_procp->Sleep((unsigned long)&RunIn, PSWP);','0 号以 −100 的优先数睡在 RunIn 的地址上，交出处理器。它再次获选后会从下面的 loop 重新查表。'],
 ['if (procMgr.RunIn != 0) {','时钟处理程序在执行整秒检查时，先看 0 号是否正在等内存条件改变。这一秒内可能已有进程终止并归还内存。'],
 ['  procMgr.RunIn = 0;','时钟处理程序清除这次等待的标记。这个动作本身既没有释放内存，也没有搬动进程。'],
 ['  procMgr.WakeUpAll((unsigned long)&procMgr.RunIn); }','时钟处理程序唤醒睡在这个地址的 0 号。0 号获得的是重试机会。它如果仍然找不到办法，就会再次睡下。']
]]
for(const [name,[title,ref,,lines]] of Object.entries(linework)){
 annotations[name]=[title,ref,lines]
}
function lineworkPanel(name,source){
 const [title,,lead,lines]=linework[name],key=k=>'line-'+name+'-'+k
 const writing=lines.some((_,k)=>data.notes[key(k)])
 return `<details class="linegroup" ${['forkNotes','swapFind'].includes(name)||writing?'open':''}>
 <summary><strong>${esc(title)}</strong><span>${lines.length} 行 ${svg('down')}</span></summary>
 <p class="codelead">${esc(lead)}</p>
 <div class="labtop">${source}</div>
 <div class="codebar"><button data-open="1">展开全部注释</button><button data-open="0">遮住全部注释</button></div>
 <input type="checkbox" class="linewrite" id="write-${name}" ${writing?'checked':''}><label for="write-${name}">我来写注释</label>
 <small class="linehelp">你可以点开任意一行核对。浏览器会在本机保存你的文字。</small>
 <div class="codeview linecode">${lines.map(([code,answer],k)=>`<details>
 <summary><small>${pad(k+1)}</small><code>${esc(code)}</code>${svg('down')}</summary>
 <p>${esc(answer)}</p></details><textarea aria-label="${esc(title)} 第 ${k+1} 行的注释" data-note="${key(k)}" rows="2" placeholder="谁执行了这句？它为什么这样做？结果有什么变化？">${esc(data.notes[key(k)]||'')}</textarea>`).join('')}</div>
 </details>`
}
