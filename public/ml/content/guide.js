'use strict';
// 每行依次为掌握标准、难点、必练、选做、章内练习分钟。
const goals=[null,
 ['辨析任务','教练在比赛开始前预测成绩。表中每行代表谁的哪次经历？哪些列能作输入，哪一列是预测目标，教练又该用哪批队员检验模型？','F01 F02','F04',10],
 ['计算与辨析','两个模型的绝对误差和平方误差排名相反，哪一个更适合任务？如果教练比较五组设置，每组做三折验证，最终模型还要重训，程序共需训练几次？','F05 F07','F08',14],
 ['手算与推导','三条记录怎样决定直线的斜率、截距和残差？如果设计矩阵多了一列重复特征，正规方程、最优系数和训练预测分别会发生什么变化？','F10 P01','F09 F12',15],
 ['手算与推导','模型在同一批数据上同时更新斜率和截距。两个偏导数各用哪组参数？学习率在什么范围内会让参数来回跨过最低点，损失却仍下降？','F14 F15','P02',13],
 ['条件辨析','模型的训练误差继续下降，验证误差却开始上升。哪种改动可能缩小差距？在只有一个权重时，平方惩罚和绝对值惩罚分别会把它推到哪里？','F17 F19','F37 F20',12],
 ['手算与推导','两个模型在相同阈值下全都分对了，为什么交叉熵仍有高低？从标签的联合概率出发，模型如何得到单个样本对权重梯度的贡献？','F22 F23','F24 P03',14],
 ['综合计算','系统降低拦截阈值后，哪些格子里的计数会变化？各个指标的分母分别是哪一群人？一条新增误报怎样改变 ROC 曲线上的点？','F25 F28','F26 F27',16],
 ['几何与计算','两组样本的平均分相距很远，为什么这个投影方向仍可能不好？类别数增加以后，分类器要训练几个模型，近邻法又怎样决定类别？','F29 F30','P04 F40',15],
 ['手算建树','餐厅有三种属性可以作为第一问。哪个属性让顾客是否等位的不确定性下降最多？到了某个分支，算法为什么需要重新计算各类比例？','G36 G02','P05 G03',16],
 ['综合应用','一个编号能单独认出每个顾客，决策树为什么可能放弃它？如果目标从是否等位变成等待分钟数，树应当怎样比较两个切分点？','G37 G06','G07',15],
 ['推导与构造','一名同学给出一个误分类样本，感知机该怎样修正权重？两个隐藏单元怎样表示异或，为什么连续的线性层做不到？','G09 G10','P06 G38',13],
 ['重点推导','一个隐藏单元同时影响两个输出。两条路径各贡献多少梯度？权重更新前，哪些中间量仍然需要使用旧值？','G13 G15','G14 P07',18],
 ['综合计算','一个卷积核在许多位置重复使用。哪些量决定输出的高和宽，哪些量决定参数个数？窗口移动一步后，卷积和池化的数值各会怎样变化？','G19 G20','G21 P08',16],
 ['诊断与解释','网络加深后验证误差变高。训练曲线怎样帮助我们分清优化困难和过拟合？初始化、残差连接与随机失活各能缓解哪一类困难？','G22 G24','G25 G26',13],
 ['重点证明','两条直线都能正确分类，哪一条离最近的样本更远？间隔约束怎样变成对偶问题？哪些样本能让我们从乘子恢复偏置？','G27 G28','G29 G30',19],
 ['条件与证明','一个样本的乘子等于上界，分类器就一定分错了吗？惩罚系数和核带宽各改变哪个环节？给定特征映射时，哪个内积才是对应的核？','G32 G34','G40 P09',17],
 ['概率计算','同一台检测仪在两个人群中的检出率相同。为什么阳性结果对应的患病概率可能不同？最大似然和最大后验各使用了哪些信息？','S01 S33','P10 S03',12],
 ['综合计算','某项特征从未在负类中出现。平滑前后，两类的分数和后验概率有什么变化？如果属性仍有依赖关系，信念网怎样改写联合分布？','S06 S08','S34 S07',15],
 ['迭代计算','五组投掷记录都没有注明硬币。每组给两枚硬币分别贡献多少期望正面和反面？算法在更新正面率时，为什么仍用旧参数算出的权重？','S09','P11 S11',10],
 ['手算与比较','一条训练记录成为袋外样本的概率是多少？如果这一轮的弱分类器把它判错，下一轮它的权重会变成多少？两种训练方法怎样利用不同模型的分歧？','S12 S14','S13 S15',16],
 ['推导与手算','一棵新树要拟合标签、残差还是负梯度？父节点的梯度和已经为零时，哪种切分仍能让目标下降？两片叶子分别修正多少？','S16 S17','S18 S19',17],
 ['手算与证明','样本和中心各固定一次时，哪一步改变了分组，哪一步改变了均值？两步为什么都不会增大簇内平方和？另一组起点能否得到不同的终点？','S20 S21','P12 P13',14],
 ['分类讨论','同一张距离表换一种链接准则后，哪些簇会先合并？邻域半径变化时，哪些点能成为核心点？评价聚类时，题目有没有提供参考类别？','S24 S25','S26 S27',16],
 ['上届拓展','研究者将中心化样本投到一条直线上。哪个方向保留的方差最大？原坐标怎样重构？协方差的分母换成样本数减一，平均重构误差还等于舍弃的特征值之和吗？','S29 S30','P15 S32',10]
];
function lessonGoal(c){
 const [what,task,core,extra,mins]=goals[c.id];
 const practice=ids=>ids.split(' ').map(id=>{const q=byId(id);return `<a href="#quiz/q/${id}">${id} · ${esc(q.topic)}${ico('arrow-up-right',14)}</a>`}).join('');
 return `<details class="goal"><summary>${ico('target',16)} 学习目标与练习分配　<span>${what}</span>${ico('chevron-down',16)}</summary><p>${task}</p><small>正文与实验约 ${c.minutes-mins} 分钟，主线练习约 ${mins} 分钟</small><div class="row wrap"><strong>主线</strong>${practice(core)}</div><div class="row wrap"><strong>进阶</strong>${practice(extra)}</div></details>`
}
function evidencePage(){
 return head('资料索引','课件与考试线索','已收集的 201 条记录按来源分组，重复档案保留原定位。相关练习用于训练同一方法。',link('题目来源','sources','book-marked'))+
 `<div class="inset evidenceintro"><b>怎样看这份对照</b><p>${ref('A01','同教师题型回忆')}只提到选择题为主和一道大题，未能核实 100237 的完整原卷。优先看本学期课件与同济复习思考题，再用软件工程课程的考试截图和小测练手。题签存疑的材料单列，不能用来推断命题频率。</p></div>
 <div class="row wrap filters"><select id="evGroup" aria-label="资料类别"><option value="">全部资料类型</option>${[...new Set(EVIDENCE.map(x=>x[1]))].map(t=>`<option>${t}</option>`).join('')}</select><select id="evUnit" aria-label="对应章节"><option value="">全部章节</option>${chapterNames()}<option value="0">题型或范围外</option></select><input id="evWord" type="search" placeholder="输入记录号或关键词" aria-label="资料关键词"></div><div id="evResult"></div>`
}
function updateEvidence(){
 const g=$('#evGroup').value,n=$('#evUnit').value,v=$('#evWord').value.trim().toLowerCase();
 const rows=EVIDENCE.filter(t=>(g===''||g===t[1])&&(n===''||+n===t[4])&&t.join(' ').toLowerCase().includes(v));
 $('#evResult').innerHTML=`<div class="muted">共 ${rows.length} 条资料记录</div><div class="evrows">${rows.map(([id,group,pos,txt,c,q,note,k])=>{
 const pg=pos.match(/PDF\s*(\d+)/)?.[1]||0;
 return `<div class="evitem"><div><span class="kicker">${esc(id)}</span>　<small>${group}</small><p>${esc(txt)}</p>${note?'<small>'+esc(note)+'</small><br>':''}${ref(k,refText(k)+' · '+pos,pg)}</div>
 <div class="row wrap">${c?link('第 '+c+' 章','read/'+c,'book-open','plain'):''}${q?link('练 '+q,'quiz/q/'+q,'pencil','ghost'):''}</div></div>`
 }).join('')}</div>`;icons()
}
function goalPlan(n){
 const cs=daily(n),t=cs.reduce((m,c)=>m+goals[c.id][4],0);
 const status=attemptsMap();
 return `<details class="goal dailygoal"><summary>${ico('notebook-pen',16)} 主线练习与时间分配　<span>${t} 分钟</span>${ico('chevron-down',16)}</summary>
 <p>阅读与实验约 ${duration(mins(cs)-t)}，练习约 ${duration(t)}。你可以先独立作答。如果某个等式让你停了下来，你可以记下疑问，再展开提示核对。</p>
 ${cs.map(c=>{const [,goal,ids,,m]=goals[c.id];return `<div class="goalrow"><a href="#read/${c.id}">${pad(c.id)} · ${esc(c.title)}</a><small>${c.minutes-m} 分钟学习　${m} 分钟练习</small><p>${goal}</p><div class="row wrap">${ids.split(' ').map(id=>`<a href="#quiz/q/${id}">${id} · ${esc(byId(id).topic)}${status.has(id)?ico(status.get(id).at(-1).ok?'check':'rotate-ccw',15):''}</a>`).join('')}</div></div>`}).join('')}
 ${link('按顺序练习第 '+n+' 天','quiz/core/'+n,'pencil','primary')}</details>`
}
function goalsFor(n){
 const keys=(n?daily(n):COURSE).flatMap(c=>goals[c.id][2].split(' '));
 return keys.map(byId)
}
