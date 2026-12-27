'use strict';
// 每行依次为掌握标准、难点、必练、选做、章内练习分钟。
const goals=[null,
 ['辨析任务','程序设计竞赛校队的教练想在模拟赛开始前预测每名学生能通过几道题。往期成绩表中的一行记录了谁参加哪一场比赛？当时有哪些信息已经可供模型使用？比赛结束后，教练才能知道哪一项结果？','F01 F02','F04',10],
 ['计算与辨析','模型对几名学生的比赛成绩作出预测。为什么用绝对误差和平方误差评价，两个模型的排名可能不同？教练如果想比较五种统计学生练习时长的方法，每种都做三折交叉验证，最后再用全部记录训练一次模型，程序共需训练几次？','F05 F07','F08',14],
 ['手算与推导','我们怎样根据三名学生的赛前练习时长与比赛通过题数，计算回归直线的斜率、截距和每人的残差？如果设计矩阵里有两列完全相同，最优的回归系数和训练集上的预测值还各自唯一吗？','F10 P01','F09 F12',15],
 ['手算与推导','训练程序要同时调整回归直线的斜率和截距。为什么两个偏导数都要用更新前的参数计算？对于只有一个参数的二次损失函数，学习率取什么值时，参数会在最低点两侧交替靠近？','F14 F15','P02',13],
 ['条件辨析','模型的训练误差还在下降，验证误差却开始上升。我们有哪些办法能改善模型对新样本的预测？如果模型只有一个权重，L1 和 L2 惩罚会怎样改变这个权重的最优值？','F17 F19','F37 F20',12],
 ['手算与推导','两个模型都正确预测了每名学生能否在模拟赛中通过至少三题。为什么它们的交叉熵仍然不同？单个样本的达标概率和实际标签怎样决定损失对模型权重的梯度？','F22 F23','F24 P03',14],
 ['综合计算','钓鱼网站检测系统降低拦截阈值后，混淆矩阵里哪些计数可能上升？计算查准率和查全率时，分母分别包括哪些网站？系统多拦截一个正常网站时，ROC 曲线上的点会朝哪边移动？','F25 F28','F26 F27',16],
 ['几何与计算','两类样本投影后的平均位置相隔很远，为什么这个投影方向仍可能不利于分类？一对一和一对其余两种策略各需要训练几个二分类器？近邻法怎样根据已有样本判断新样本的类别？','F29 F30','P04 F40',15],
 ['手算建树','决策树要根据餐厅客流、菜系和顾客是否饥饿来预测顾客是否愿意等位。哪个属性最适合作为第一次划分的依据？算法到了子节点以后，为什么需要重新统计两种回答各占多少？','G36 G02','P05 G03',16],
 ['综合应用','顾客编号可以把每个人单独分到一组，决策树为什么仍可能选择其他属性？如果餐厅想预测每位顾客实际等待的分钟数，回归树怎样比较两个候选切分点？','G37 G06','G07',15],
 ['推导与构造','感知机把一个负类样本判成正类后，应该怎样调整权重和偏置？如果两个开关恰好只有一个接通时灯才亮，两个隐藏单元怎样表示这种异或关系？连续的线性层为什么做不到？','G09 G10','P06 G38',13],
 ['重点推导','当一个隐藏单元影响两个输出时，损失函数的导数怎样沿两条路径传回这个单元？计算第一层权重的梯度时，程序为什么仍要使用第二层的旧权重？','G13 G15','G14 P07',18],
 ['综合计算','同一个卷积核在图像的许多位置重复使用。哪些量决定输出特征图的高度和宽度？哪些量决定网络需要学习的参数个数？卷积窗口和池化窗口各自怎样把一组像素值变成一个输出值？','G19 G20','G21 P08',16],
 ['诊断与解释','神经网络增加几层后，验证误差反而升高。我们怎样根据训练误差的变化判断网络是难以训练，还是出现了过拟合？权重初始化、残差连接与随机失活各能缓解什么问题？','G22 G24','G25 G26',13],
 ['重点证明','两条直线都能正确区分训练集中的两类样本。哪条直线与它最近的样本相隔更远？硬间隔支持向量机怎样把距离要求写成约束，再从对偶问题的解恢复分类边界？','G27 G28','G29 G30',19],
 ['条件与证明','某个样本对应的拉格朗日乘子达到了上限，软间隔支持向量机就一定把它分错了吗？惩罚系数和高斯核的带宽分别影响模型的哪个环节？给定特征映射后，我们怎样写出对应的核函数？','G32 G34','G40 P09',17],
 ['概率计算','假设两个群体中，患者被检测为阳性的比例相同，健康者被误报为阳性的比例也相同。如果两个群体的患病率不同，各自阳性人群中实际患病的比例还会相同吗？最大似然估计和最大后验估计分别会用到哪些信息？','S01 S33','P10 S03',12],
 ['综合计算','用朴素贝叶斯判断天气是否适合打网球时，如果过去所有阴天都适合打球，模型怎样计算今天是阴天却不适合打球的可能性？加一平滑怎样改变预测？若天气特征之间存在依赖关系，信念网怎样表示联合概率？','S06 S08','S34 S07',15],
 ['迭代计算','实验员做了五组硬币投掷实验，却没有记下各组用的是哪枚硬币。EM 算法怎样把每组的正面和反面次数分配给两枚硬币？算法更新正面概率时，为什么要保留本轮开始时算出的分配比例？','S09','P11 S11',10],
 ['手算与比较','在装袋法中，一条记录被某棵树的训练集完全遗漏的概率是多少？在 AdaBoost 中，如果一棵树把这条记录分错，下一轮它的训练权重会怎样变化？','S12 S14','S13 S15',16],
 ['推导与手算','梯度提升中的新树应该拟合真实标签、残差还是损失的负梯度？XGBoost 中某个父节点的一阶导数之和已经是零，为什么把它分成两个子节点仍可能降低总损失？','S16 S17','S18 S19',17],
 ['手算与证明','羽毛球馆按顾客每月到馆练球的次数给顾客分组。K-means 怎样根据原来的组中心分配顾客？分组后，新的中心又怎样确定？这两步为什么都不会增大簇内平方和？','S20 S21','P12 P13',14],
 ['分类讨论','凝聚式层次聚类怎样根据簇间距离决定先合并哪两组样本？DBSCAN 的邻域半径变化时，哪些样本会成为核心点？研究者有无参考类别时，可以分别用哪些指标评价聚类结果？','S24 S25','S26 S27',16],
 ['上届拓展','研究者想把每个样本的多个特征压缩成一个坐标。哪条投影轴能保留最大的方差？模型怎样从投影坐标重构原来的特征？协方差的分母换成样本数减一时，平均重构误差和舍弃的特征值之和是什么关系？','S29 S30','P15 S32',10]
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
