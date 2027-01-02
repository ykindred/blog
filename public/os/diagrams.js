'use strict';
function treeGraphic(v){
 const {n,d,a,b,root,leaf,group1,group2,single}=v
 function row(kind,label,nodes,leafCount,start,used){
  const through=nodes.map(t=>`<b>${t}</b>`).join('<i>→</i>')
  return `<div class="treebranch ${used?'':'idle'}"><div><strong>${kind}</strong><small>${label}</small></div><div class="treeroute">${through}<i>→</i><div><b>${leafCount} 块数据</b><small>${leafCount?'逻辑块 '+start+' 至 '+(start+leafCount-1):'本文件未用'}</small></div></div></div>`
 }
 return `<div class="treegraphic"><div class="rootlabel">${svg('file')}文件节点里的 10 个地址</div>${row('直接','前 '+d+' 格',['块号'],Math.min(n,d),0,n)}${row('一次','中间 '+a+' 格',[single+' 张表'],group1,d,group1)}${row('二次','最后 '+b+' 格',[root+' 张总表',leaf+' 张分表'],group2,d+a*128,group2)}</div>`
}
function nestingPicture(m,i){
 const outer=m?'磁盘':'时钟',inner=m?'时钟':'磁盘'
 const lanes=[['PX 的应用',0,4], [outer+'处理',1,3],[inner+'处理',2,1]]
 return `<div class="nestedgraphic" aria-label="中断处理的先后次序"><div>${lanes.reverse().map(([name,at,len],j)=>`<div class="lane"><span class="${(2-j===[0,1,2,1,-1,-1][i])?'now':''} ${i<at?'future':''}" style="grid-column:${at+1}/span ${len}">${name}</span></div>`).join('')}<div class="lane lower"><span class="${i===4?'now':''} ${i<4?'future':''}" style="grid-column:5">PB</span><span class="${i===5?'now':''} ${i<5?'future':''}" style="grid-column:6">${m?'滴答':'PA'}</span></div><div class="lane track">${[1,2,3,4,5,6].map((e,j)=>`<b class="${i===j?'here':''}">${e}</b>`).join('')}</div></div><small>横向数字表示步骤。上层任务暂时打断下层任务，深绿色标出谁正在执行。</small></div>`
}
function shapeSwap(i){
 const out=i>=4,inside=i===5
 return `<div class="swapmap"><label>内存</label><div class="region">${!out?'<b style="flex:4">P1 · 40 KB</b>':!inside?'<i style="flex:4">空闲 40 KB</i>':'<b style="flex:3">P3 · 30 KB</b><i style="flex:1">余 10</i>'}<b style="flex:3">P2 · 30 KB</b></div><label>盘上</label><div class="region diskregion">${inside?'':`<b>P3 · 30 KB</b>`}${out?'<b>P1 · 40 KB</b>':''}</div></div>`
}
function alarmPicture(i){
 const sec=[1000,1010,1020,1030,1030,1100,1110][i]
 return `<div class="alarmplot">${['A','B','C'].map((n,j)=>{
 const late=[1100,1110,1030][j],start=[1000,1010,1020][j]
 return `<div><b>${n}</b><span><i style="left:${(start-1000)/1.1}%;width:${(late-start)/1.1}%;background:${sec>=late?'#eba650':sec<start?'transparent':'#58ab86'}"></i><em style="left:${(sec-1000)/1.1}%"></em></span><small>${sec<start?'未设置':late+' 秒'}</small></div>`
 }).join('')}<div class="caption">竖线标在第 ${sec} 秒。横条从设置时刻延伸到各自的到期时刻。</div></div>`
}
function serviceTime(s){
 const multi=s.m===1
 const plan=multi?[[['A',0,20],['B',20,35],['C',35,40],['A',40,60],['C',60,70],['B',70,80]],[['A',20,30]],[['B',35,55]],[['C',40,48]]]:[[['A',0,20],['A',30,50],['B',50,65],['B',85,95],['C',95,100],['C',108,118]],[['A',20,30]],[['B',65,85]],[['C',100,108]]]
 return titlebar('同一组任务，两种运行方式')+pick(['一次只放一个程序','多个程序共同驻留'],s.m,'mode')+
 `<div class="service">${plan.map((row,n)=>`<div><b>${['处理器','硬盘','键盘','网卡'][n]}</b><span>${row.map(([name,a,b])=>`<i class="color${'ABC'.indexOf(name)+1}" style="left:${100*a/118}%;width:${100*(b-a)/118}%" title="${name} · ${a} 到 ${b} 毫秒">${name}</i>`).join('')}</span></div>`).join('')}<div><b>毫秒</b><span>${[0,20,40,60,80,100,118].map(n=>`<small style="left:${n/1.18}%">${n}</small>`).join('')}</span></div></div>`+
 `<div class="reason"><b>${multi?'总用时 80 毫秒':'总用时 118 毫秒'}</b>${multi?'A 在第 20 毫秒开始等硬盘，B 立刻接手计算。第 35 毫秒 B 去等键盘，C 接着计算。第 40 毫秒以后，A、C、B 按照各自完成输入的先后顺序做完剩余计算。':'系统先让 A 完成计算、等硬盘、再计算。B 和 C 也各自做完，下一位才能入场。处理器一共算了 80 毫秒，又空等了 10 + 20 + 8 = 38 毫秒。'}</div>`
}
