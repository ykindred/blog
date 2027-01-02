'use strict';
const paths={
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 gantt:'M3 3v17h18M7 6h11M7 11h6M14 16h6',
 layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 switch:'M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 nested:'M14 4h6v6M9 15 20 4M4 4v16h16M9 8v7h7',
 branch:'M9 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 8v8m0 0a3 3 0 1 1 0 6 3 3 0 1 1 0-6M6 14c0-5 12 0 12-6m0 0a3 3 0 1 1 0-6 3 3 0 1 1 0 6',
 swap:'M3 6h18v12H3zM7 6v6m5-6v6m5-6v6M7 18v3m5-3v3m5-3v3',
 disk:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 10a6 6 0 0 1 4-4m8 8a6 6 0 0 1-4 4',
 cache:'M4 6a8 3 0 1 1 16 0 8 3 0 1 1-16 0M4 6v12a8 3 0 1 0 16 0V6M4 12a8 3 0 1 0 16 0',
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 11h18',
 file:'M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h5',
 check:'m5 12 4 4L19 6',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0m-2 5.5 5 5',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',down:'m5 9 7 7 7-7',arrow:'M4 12h16m-7-7 7 7-7 7',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',pen:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',close:'m6 6 12 12M18 6 6 18',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',play:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4z',bookmark:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z',external:'M13 4h7v7m0-7L9 15M10 5H4v15h15v-6',list:'M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1',bulb:'M9 18h6M10 21h4m-5-6c0-2-3-2-3-7a6 6 0 0 1 12 0c0 5-3 5-3 7z',calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',target:'M20 10a8 8 0 1 1-6-6m1 9a3.5 3.5 0 1 1-4-4m1 3L21 3m-4 0v4h4',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',plus:'M5 12h14M12 5v14',minus:'M5 12h14',up:'M12 20V4M5 11l7-7 7 7',timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 0v4m0 8 3-3M18 6l2-2',pause:'M8 5v14M16 5v14'
}
function svg(n){return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`}
const videos={
 5:['操作系统的运行机制','14:13','处理器为什么要区分两种权限？'],
 6:['中断和异常','15:23','处理器如何暂停原工作？你只需看中断部分。'],
 7:['系统调用','11:43','应用怎样请求内核读文件？'],
 12:['进程的概念与组成','19:05','系统为一次运行保存了哪些资料？'],
 13:['进程的状态与转换','14:23','为什么事件完成后，进程只回到就绪？'],
 21:['进程调度的时机与切换','14:38','系统在什么时刻能换人运行？'],
 22:['调度器和闲逛进程','05:53','就绪队列为空时，处理器做什么？'],
 23:['调度算法的评价指标','10:44','周转时间与等待时间有什么区别？'],
 24:['先来先服务与短作业优先','33:56','新作业到达时，当前作业能否被抢占？'],
 25:['时间片轮转与优先级','41:09','时间片太短会带来什么代价？'],
 45:['进程的内存映像','10:29','一个进程需要哪些内存区域？'],
 46:['覆盖与交换','14:23','盘上的进程为什么不能直接运行？'],
 64:['文件的物理结构（下）','24:20','系统如何用索引找到数据？'],
 67:['文件的基本操作','16:40','打开文件以后，系统保留了什么？'],
 71:['文件系统布局','10:41','磁盘的不同区域各自保存什么？'],
 75:['I/O 控制方式','29:44','硬件怎样参与数据搬运？'],
 81:['缓冲区管理','22:37','内存里的临时区域有什么用？'],
 82:['磁盘的结构','09:33','你怎样辨认磁道、柱面和扇区？'],
 84:['磁盘调度算法','24:23','电梯法在什么位置折返？'],
 p3:['进程 API','28:05','父子进程怎样判断各自的分支？'],
 p33:['文件和目录','51:31','文件名如何对应到文件记录？']
}
const srcLabels={q5:'基础题 5',q6:'基础题 6',q7:'基础题 7',q8:'基础题 8',q9:'基础题 9',q10:'基础题 10',q11:'基础题 11',q12:'基础题 12',file1:'文件静态结构',file2:'文件系统的使用',io1:'外设管理 1、2',io2:'外设管理 3',f1:'格式化习题',f2:'完整读写过程',f3:'文件综合题',f3a:'文件综合题答案'}
const sourceNames={
 '2.0':'进程状态与状态转换','2.1':'调度理论','2.2':'Unix V6++ 进程管理','2.3':'系统调用与调度',
 '2.4':'时钟中断与调度','2.5':'外设与中断嵌套','2.6':'阶段复习','3.0':'Unix 系统概貌',
 '3.1':'fork 创建进程','3.2':'exec、命令解释器与进程树','3.3':'进程终止','3.4':'盘交换区的使用',
 q5:'中断和系统调用',q6:'调度计算',q7:'时间片与定时器',q8:'中断嵌套与并发读写',
 q9:'缓存与读写',q10:'磁盘寻道与缓存',q11:'进程与用户',q12:'进程终止与换入换出'
}
function refName(ref,full=false){
 const [id,page]=ref.split(':')
 const title=srcLabels[id]||'课件 '+id
 const detail=full&&sourceNames[id]?'《'+sourceNames[id]+'》':''
 return title+detail+' · '+(/^3\.[1-4]$/.test(id)?'幻灯片 '+page:'第 '+page+' 页')
}
function fileLink(ref){
 return `<button class="source" data-ref="${ref}" aria-label="查看出处和相关课程，${refName(ref,true)}">${refName(ref)}${svg('book')}</button>`
}
function refsFor(l){
 const refs=new Set(l.links)
 for(const [name,[,ref]] of Object.entries(annotations)){
  if(l.content.some(([,body])=>body.includes(`data-lab="${name}"`)))refs.add(ref)
 }
 return [...refs]
}
function openReferences(ref=''){
 const matches=r=>!ref||r.split(':')[0]===ref.split(':')[0]
 const rows=lessons.map(l=>{
  const refs=refsFor(l).filter(matches)
  if(!refs.length)return ''
  return `<a class="entry" href="#learn/${l.id}"><b>${pad(l.id)}　${nameList[l.id-1]}</b><small>回看讲解 ${svg('right')}</small><p>${refs.map(r=>refName(r,true)).join('<br>')}</p></a>`
 }).join('')
 const intro=ref?'下列课程都用到了这份资料。你可以点开课程复习相关内容。':'你可以按课次核对讲义和习题的页码。页码对应同济大学本课程的资料。本站提供讲解与练习，课件和试卷原件由课程组分发。'
 openDialog(ref?refName(ref,true):'课程资料索引',`<p>${intro}</p>${rows}${ref?'<button class="btn soft" data-pop="sources">全部课程资料</button>':'<a class="entry" href="#exam"><b>2025 / 2026 学年期末 A 卷</b><small>逐题练习 '+svg('right')+'</small><p>网页按原题顺序整理了 8 道大题，并在每道题下方标明原卷页码。</p></a>'}`)
}
function videoCard(id){
 const [label,time,desc]=videos[id],other=String(id).startsWith('p'),p=String(id).replace('p','')
 return `<a class="video" href="https://www.bilibili.com/video/${other?'BV1rU4y1n7o2':'BV1YE411D7nH'}/?p=${p}" target="_blank" rel="noopener noreferrer"><span class="vidicon">${svg('play')}</span><div><small>${other?'图宁完备 · 操作系统导论':'王道计算机'} · P${p} <i> / </i> ${time}</small><b>${label}</b><p>${desc}</p></div>${svg('external')}</a>`
}
