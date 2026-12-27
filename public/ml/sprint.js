'use strict';
// 每次只渲染一个单元。练习共用判分和历史，阅读进度、草稿和计时归速成路线。
const sprint=(()=>{
 const hours=['建模、回归与分类','树、神经网络与间隔','概率、集成与聚类'];
 const names=['任务与标签','验证与误差','最小二乘','梯度下降','过拟合与正则化','逻辑回归','分类指标与 ROC','多分类、近邻与 LDA','ID3 与信息增益','回归树与剪枝','感知机与异或','反向传播','卷积与池化','深层网络训练','支持向量与间隔','软间隔与核函数','贝叶斯决策','朴素贝叶斯','EM 算法','装袋与 AdaBoost','GBDT 与 XGBoost','K-means','密度与层次聚类','PCA · 上届拓展'];
 const all=SPRINT.map((t,i)=>({...t,name:names[i],from:SPRINT.slice(0,i).reduce((sum,a)=>sum+a.min,0)}));
 const unit=n=>all.find(t=>t.id===Number(n));
 const group=n=>all.filter(t=>day(t.id)===n);
 const here=()=>route==='sprint'&&unit(arg);
 const path=n=>'sprint/'+n;
 const hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
 const elapsed=ms=>hhmm(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60);
 const spent=s=>Object.values(s.ms).reduce((m,t)=>m+t,0);
 const clean=(st)=>{
  const raw=st.sprint||{};
  const ids=a=>all.filter(t=>Array.isArray(a)&&a.includes(t.id)).map(t=>t.id);
  const s={last:unit(raw.last)?.id||0,done:ids(raw.done),flags:ids(raw.flags),paused:raw.paused===true,ms:{},answers:{},retries:ids(raw.retries),hints:{},draft:{}};
  for(const t of all){
   const {id,q}=t,j=raw.answers?.[q],v=raw.ms?.[id],d=raw.draft?.[q],h=raw.hints?.[q];
   if(Number.isFinite(v)&&v>=0&&v<1e12)s.ms[id]=v;
   if(Number.isInteger(j)&&j>=0&&st.attempts[j]?.id===q)s.answers[q]=j;
   if(Number.isInteger(h)&&h>0)s.hints[q]=Math.min(h,byId(q).hints.length);
   if(Array.isArray(d?.choices)&&d.choices.every(Number.isInteger))s.draft[q]={choices:d.choices};
   if(Array.isArray(d?.vals)&&d.vals.every(x=>typeof x==='string'))s.draft[q]={vals:d.vals};
  }
  st.sprint=s;return s
 };
 const data=()=>state.sprint||clean(state);
 const done=t=>data().done.includes(t.id);
 const flagged=t=>data().flags.includes(t.id);
 const prior=t=>state.attempts[data().answers[t.q]];
 const result=t=>prior(t)&&state.attempts.findLast(a=>a.id===t.q);
 const review=t=>flagged(t)||result(t)?.ok===false;
 const next=()=>all.find(t=>!done(t)&&t.id===data().last)||all.find(t=>!done(t));
 const later=t=>all.find(x=>x.id>t.id&&!done(x))||all.find(x=>!done(x));
 const mark=(list,id,yes)=>{if(yes&&!list.includes(id))list.push(id);else if(!yes&&list.includes(id))list.splice(list.indexOf(id),1)};
 const lead=t=>t?path(t.id):'sprint/review';
 const title=t=>pad(t.id)+' · '+t.name;

 // 只在单元前台可见时计时，切换页面、导入或关闭窗口前结算。计时不占用模考的 tick。
 let clock=null,clockAt=0,clockId=0,back='';
 function settle(){
  if(!clockId)return;
  const ms=data().ms,now=performance.now();
  ms[clockId]=(ms[clockId]||0)+Math.max(0,now-clockAt);clockAt=now
 }
 function paintClock(){
  const t=here(),node=$('#sprint-time');if(!t||!node)return;
  const s=data(),now=(s.ms[t.id]||0)+(clockId?performance.now()-clockAt:0);
  node.textContent=elapsed(now).replace(/^00:/,'');
  node.parentElement.classList.toggle('warning',now>=t.min*60000);
  const label=$('#sprint-total-time');if(label)label.textContent=elapsed(spent(s)+now-(s.ms[t.id]||0))
 }
 function halt(){
  if(!clockId)return;
  settle();clearInterval(clock);clock=null;clockId=0;save()
 }
 function run(){
  const t=here();if(!t||document.hidden||clockId||data().paused)return;
  clockId=t.id;clockAt=performance.now();
  clock=setInterval(()=>{paintClock();if(performance.now()-clockAt>=10000){settle();save()}},500)
 }
 function clockControl(){
  const b=$('#sprint-pause');if(!b)return;
  const paused=data().paused;
  b.innerHTML=ico(paused?'play':'pause',15);
  b.title=paused?'继续计时':'暂停计时';b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-pressed',String(paused));paintClock()
 }
 document.addEventListener('visibilitychange',()=>document.hidden?halt():run());
 window.addEventListener('pagehide',halt);
 window.addEventListener('pageshow',run);

 function fromPage(to){
  halt();
  if(route==='sprint'&&['read','formula','terms','quiz','list','evidence','lab','recap','wrong'].includes(to)){
   back=here()?path(here().id):['methods','review'].includes(arg)?path(arg):'sprint'
  }else if(!['read','formula','terms','quiz','list','evidence','lab','recap','wrong','history'].includes(to))back=''
 }
 function returnLink(){
  return back?link('返回速成',back,'corner-up-left','plain sp-back'):''
 }
 function summary(){
  const s=data(),n=all.filter(prior).length;
  return `<div class="sp-summary row between wrap">${link('三小时速成','sprint','timer','plain')}<span>${s.done.length} / 24 讲完成 · ${n} / 24 题已练 · 累计 ${elapsed(spent(s))}</span>${link('查看复盘','sprint/review','arrow-up-right','plain')}</div>`
 }
 function marker(t){
  if(review(t))return `<span class="sp-num flagged" aria-label="待复习">${ico('flag',15)}</span>`;
  return `<span class="sp-num ${done(t)?'pass':''}">${done(t)?ico('check',16)+'<span class="sp-sr">已完成</span>':pad(t.id)}</span>`
 }
 function routeItem(t){
  return `<a class="sp-route" href="#sprint/${t.id}" ${here()===t?'aria-current="step"':''} title="${hhmm(t.from)}–${hhmm(t.from+t.min)} · ${esc(t.title)}">${marker(t)}<span>${esc(t.name)}</span><small>${t.min} 分</small></a>`
 }
 function progress(items){
  return `<div class="sp-progress" aria-hidden="true">${items.map(t=>`<i style="flex:${t.min}" class="${done(t)?'complete':here()===t?'current':''}"></i>`).join('')}</div>`
 }
 function switcher(){
  return `<div class="sp-tabs">${[['','三小时路线','route'],['methods','题型解法','notebook-text'],['review','复盘与推导','list-checks']].map(([dest,label,icon])=>link(label,dest?path(dest):'sprint',icon,'sp-tab'+((arg||'')===dest?' selected':''))).join('')}</div>`
 }
 function cover(){
  const s=data(),goNext=next(),pending=all.filter(review).length;
  return `<div class="sprint sp-index">
  ${switcher()}
  <header class="sp-intro">
   <div><div class="kicker">同济大学 · 100237　/　180 分钟</div><h1>三小时速成</h1>
   <p>每讲用一道例题说明考点和解法，再展示条件变化后该怎么做。你可以用随堂题检验自己，把没把握的题标为“再看”。</p></div>
   <div class="sp-launch">${link((!goNext?'查看复盘':s.last?'继续第 '+pad(goNext.id)+' 讲':'开始第 01 讲')+ico('arrow-right',17),lead(goNext),'','primary')}
    <small>${goNext?esc(goNext.name)+' · '+goNext.min+' 分钟':'24 讲已完成'}</small></div>
  </header>
  <div class="sp-ledger row between wrap"><span>已完成 <b>${s.done.length} / 24</b> 讲</span><span>已作答 <b>${all.filter(prior).length} / 24</b> 题</span><span>累计用时 <b>${elapsed(spent(s))}</b></span>${link('待复习 '+pending+' 讲','sprint/review','flag','plain')}</div>
  <div class="sp-groups">${hours.map((h,j)=>{const rows=group(j+1);return `<section class="sp-hour"><div class="row between"><span class="kicker">第 ${j+1} 小时</span><small>${hhmm(j*60)} – ${hhmm((j+1)*60)}</small></div>
  <h2>${h}</h2>${progress(rows)}${rows.map(routeItem).join('')}</section>`}).join('')}</div>
  <p class="sp-foot">每讲的建议时间包含随堂练习。推导和独立模考另计。计时器只在单元页可见时运行，你可以随时暂停，超时仍能继续作答。第 24 讲来自上届课件，时间紧时可以跳过。</p>
  <details class="sp-detail"><summary>题型依据与时间分配</summary><div>${ref('A01','同教师的学生课评')}提到选择题和一道大题，没有给出各章分值。本站以本学期 10 份课件为范围，前 23 讲侧重辨析条件、表格计数和分步计算。例题由本站编写，部分取材于${ref('B01','同济数据科学复习提纲')}中的问题。随堂练习包括 6 道多选题和 18 道分步计算题，每题下方都标注了来源。练习配比只用于安排复习。${link('核对资料','evidence','files','plain')}</div></details></div>`
 }
 function prepare(t){
  const s=data(),q=byId(t.q);
  s.last=t.id;
  session={list:[q],index:0,revealed:s.hints[t.q]||0,self:false,result:s.retries.includes(t.id)?null:result(t)||null};
  save()
 }
 function syncPractice(){
  const t=here();if(!t||currentQ()?.id!==t.q)return;
  const s=data(),a=session.result;
  if(a)s.answers[t.q]=state.attempts.indexOf(a);
  mark(s.retries,t.id,!a&&!!prior(t));
  s.hints[t.q]=session.revealed;save()
 }
 function flagButton(t){
  return `<button class="plain sp-flag" data-act="sp:flag" aria-pressed="${flagged(t)}">${ico('flag',16)}${flagged(t)?'已标再看':'标为再看'}</button>`
 }
 function finish(t){
  const last=all.every(x=>x===t||done(x)),completed=done(t);
  return `<div class="sp-actions row between wrap">
    <div class="row wrap">${t.id>1?link('上一讲',path(t.id-1),'chevron-left','plain'):''}${flagButton(t)}
    ${completed?btn('取消完成','sp:undo','','plain'):''}</div>
    <div class="row wrap">${!completed?link(t.id===24?'跳过并复盘':'先跳过',t.id===24?'sprint/review':path(t.id+1),'','plain'):''}
    ${btn((completed?(last?'查看复盘':'下一讲'):(last?'完成并复盘':'完成并继续'))+ico('arrow-right',16),'sp:finish','','primary')}</div>
   </div>`
 }
 function status(){
  const t=here();if(!t)return;
  const node=$('#sp-lesson-status');
  if(node)node.textContent=done(t)?'已完成':result(t)?.ok===false?'待重练':result(t)?'已答对':'第 '+pad(t.id)+' / 24 讲';
  const rail=$('#sp-rail');if(rail)rail.innerHTML=group(day(t.id)).map(routeItem).join('');
  const controls=$('#sp-controls');if(controls)controls.innerHTML=finish(t);
  const count=$('#sp-done-count');if(count)count.textContent=data().done.length;
  const meter=$('#sp-current-progress');if(meter)meter.innerHTML=progress(group(day(t.id)))
 }
 // 对照例题中的分数顺序，横轴统计误报，纵轴统计命中。
 function plotROC(k){
  const labels=[1,0,1,0],positive=labels.filter(Boolean).length,negative=labels.length-positive;
  let tp=0,fp=0,area=0;
  const points=[[0,0]];
  for(const y of labels){
   if(y)tp++;
   else{fp++;area+=tp/(positive*negative)}
   points.push([fp/negative,tp/positive])
  }
  const pos=([x,y])=>[28+134*x,155-134*y],line=pts=>pts.map(p=>pos(p).join(',')).join(' ');
  const [x,y]=points[k],[cx,cy]=pos(points[k]);
  return `<svg viewBox="0 0 188 190" role="img" aria-label="横轴为假正率，纵轴为查全率，当前点为 ${x}、${y}">
    <path d="M28 21H162V155 M28 88H162 M95 21V155" stroke="var(--line)" fill="none"/>
    <polygon points="${line(points)} 162,155" fill="var(--mint)"/>
    <path d="M28 21V155H162" stroke="currentColor" fill="none"/>
    <g fill="currentColor" font-size="12"><text x="5" y="13">查全率</text><text x="12" y="169">0</text><text x="1" y="92">0.5</text><text x="12" y="26">1</text><text x="86" y="170">0.5</text><text x="159" y="170">1</text><text x="124" y="186">假正率</text></g>
    <polyline points="${line(points)}" fill="none" stroke="var(--muted)" stroke-dasharray="3,3"/>
    <polyline points="${line(points.slice(0,k+1))}" fill="none" stroke="var(--green)" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="5" fill="var(--gold)"/></svg>
   <div><strong>${k?'前 '+k+' 件进入报警名单':'系统尚未报警'}</strong>
   <div>假正率 ${x*negative}/${negative}，查全率 ${y*positive}/${positive}</div><div>曲线上的位置为 (${x}, ${y})。</div>
   <p>两段台阶下的面积分别为 0.25 和 0.5，整条曲线下的面积 AUC 为 ${area}。</p></div>`
 }
 function visual(id){
  if(id===7)return `<figure class="sp-figure"><div id="sp-roc" aria-live="polite">${plotROC(2)}</div>
   <label for="sp-step">阈值越低，系统报警的产品就越多。</label>
   <input id="sp-step" type="range" min="0" max="4" step="1" value="2" aria-label="报警产品数，按得分从高到低加入">
   <div class="sp-ticks"><span>起点</span><span>正</span><span>负</span><span>正</span><span>负</span></div></figure>`;
  if(id===23){
   const points=[0,.2,.4,1,2,3,3.6,3.8,4,7],x=p=>15+50*p;
   const n=p=>points.filter(q=>Math.abs(q-p)<=1).length;
   return `<figure class="sp-figure"><svg class="sp-axis" viewBox="0 0 381 88" role="img" aria-label="点 2 的闭邻域从 1 延伸到 3，仅含 1、2、3 三个样本。">
    <rect x="65" width="100" y="27" height="30" fill="var(--warm)" stroke="var(--gold)" stroke-dasharray="3 3"/>
    <text x="115" y="18" text-anchor="middle" fill="var(--gold)" font-size="15">点 2 的邻域</text>
    <path d="M7 42H376" stroke="var(--muted)"/>
    ${points.map(p=>`<circle cx="${x(p)}" cy="42" r="4.5" fill="var(--${n(p)>=4?'green':p===2?'gold':'muted'})"><title>位置 ${p}，邻域有 ${n(p)} 个点</title></circle>${Number.isInteger(p)?`<text text-anchor="middle" x="${x(p)}" y="77" fill="currentColor" font-size="16">${p}</text>`:''}`).join('')}</svg>
    <figcaption>边界点 2 同时靠近两个簇。它的邻域只有三个点，比核心点的门槛少一个。</figcaption></figure>`
  }
  return ''
 }
 function lookup(c){
  return `<details class="sp-detail sp-lookup"><summary>随手查 · ${c.formulas.length} 条公式与 ${c.terms.length} 个术语</summary>
    <div><div class="row wrap">${c.terms.map(([name],i)=>btn(esc(name),'term:'+c.id+':'+i,'','plain')).join('')}</div>
    ${c.formulas.map(([name,f,note,j])=>`<div class="ref-row">${link(esc(name),toSection(c.id,j),'book-open','plain')}${math(f,true)}${md(note)}</div>`).join('')}</div></details>`
 }
 function lesson(t){
  prepare(t);
  const c=chapter(t.id),h=day(t.id),qs=prompts.filter(x=>x.c===t.id),ready=qs.filter(x=>state.memory?.[x.key]===2);
  return `<div class="sprint sp-lesson">
  <div class="sp-toolbar row between">
    ${link('三小时路线','sprint','chevron-left','plain')}
    <span class="sp-segment">第 ${h} 小时　/　${hhmm(t.from)} – ${hhmm(t.from+t.min)}</span>
    <div class="row sp-clock"><span>本讲 <b id="sprint-time">00:00</b> / ${t.min} 分</span><button id="sprint-pause" data-act="sp:pause" class="square" aria-label="暂停计时"></button></div>
  </div>
  <div class="sp-reader">
  <article>
   <div class="row wrap sp-label"><span id="sp-lesson-status"></span> <span class="tag">${esc(t.tag)}</span>${flagButton(t)} </div>
   <h1>${esc(t.title)}</h1>
   <div class="sp-question prose">${md(t.ask)}</div>
   <div class="sp-solution prose textsec" data-section="${c.sections.length}">${md(t.solve)}</div>
   ${visual(t.id)}
   <div class="sp-change"><h2>${ico('repeat-2',18)}题目换个条件</h2><div class="prose">${md(t.change)}</div></div>
   ${lookup(c)}
   <div class="sp-run row between wrap"><h2>轮到你了</h2><span class="muted">随堂练习 · ${t.q}　系统会把错题记入错题本</span></div>
   <div id="workspaceQ">${practiceBody()}</div>
   <div id="sp-controls"></div>
   <section class="sp-optionals">
    <div class="caption">有余力再看</div>
    <details class="sp-detail"><summary>其他考法与易错条件</summary><div class="prose">${md(t.extra)}</div></details>
    <details class="sp-detail"><summary>推导与原理 · 第 ${t.id} 章</summary>
    <div class="sp-material">${t.more.map(i=>link(esc(c.sections[i].title),toSection(t.id,i),'book-open','plain')).join('')}
     <div class="row wrap">${link('查看公式','formula/'+t.id,'square-function','plain')}${link('相关题源','evidence/'+t.id,'files','plain')}${link('同章训练','quiz/chapter/'+t.id,'pencil','plain')}</div>
     <div class="muted">课件页序　${chapterSource(c)}</div></div>
    </details>
    <details class="sp-detail" id="sp-recall"><summary>提纲自查 · 已掌握 <span id="mastered">${ready.length}</span> / ${qs.length}</summary><div></div></details>
   </section>
  </article>
  <aside class="sp-side">
   <div class="row between"><span>第 ${h} 小时</span><small><span id="sp-done-count"></span> / 24 讲完成</small></div>
   <div id="sp-current-progress"></div><div id="sp-rail"></div>
   <div class="sp-railfoot"><small>累计 <b id="sprint-total-time"></b> / 03:00:00</small>
    ${btn('跳到随堂题','sp:practice','pencil','plain')}
    ${link('按题型查解法','sprint/methods','notebook-text','plain')}
    ${link('复盘与推导','sprint/review','list-checks','plain')}</div>
  </aside></div></div>`
 }

 // 学生可以按题干找入口，举例选用课堂同型题，不涉及模拟卷。
 const methods=[
  ['判断与多选','题干写了“一定”“只能”或“必然”','你可以先找一个满足前提却让结论失败的例子。正类分数刚刚超过零时，分类器已经分对了，合页损失仍可能大于零。多选题的每个选项都要分别检查。',[1,5,11,16]],
  ['训练次数与参数量','题目给出折数、批大小或多层尺寸','交叉验证次数等于候选组数乘折数，最终重训另算。更新次数由批大小决定。神经网络的参数只数独立权重和偏置，卷积核每移动一次不会增加参数。',[2,4,11,13]],
  ['指标与作图','题干给出真值、分数或阈值','你先指定正类，再填命中、误报、漏报和正确放行四格。画 ROC 时，样本按分数从高到低进入，同分样本一起移动。横轴与纵轴分别对真实负例数和真实正例数归一化。',[7,17]],
  ['表格计算','题目要求选根、分类或求后验','决策树先分组，组内算不纯度，组间按样本数加权。朴素贝叶斯先按标签分组，每类的先验乘上各个类内条件概率。题目若要求后验，各类得分还要除以总和。',[9,10,18]],
  ['一轮更新','题目给了初始值和学习率','你可以留两列，左边只写旧参数和中间量，右边写新参数。反传沿每条路径相乘，在分叉处相加。批量 K-means 先分完所有点，再移动中心。题目若指定逐样本更新，每条记录会用到上一条更新后的参数。',[4,12,19,22]],
  ['综合计算','题目有多轮、多步或连续小问','第一行写清标签编码、偏置和损失中有没有除以样本数。每轮结束时保留未四舍五入的值。AdaBoost 要核对样本权重之和为 1，梯度提升要用更新后的累计预测重算下轮目标。',[13,20,21]],
  ['模型选择与简答','题目让你推荐方法并说明依据','你先指出数据的结构，再说明这个结构会让哪一步出问题，最后写改用的办法。例如两条弯月彼此环绕，最近中心的直线边界容易切断同一条弯月，密度足够均匀时可以让 DBSCAN 沿核心点扩展。',[5,8,14,23]],
  ['推导与证明','题干要求证明最优、求梯度或写对偶','你先写目标和约束，再说明采用的条件，最后核验结论。最小二乘题需要交代何时可逆，SVM 题需要核对可行性与互补松弛，交替优化题需要分别说明两步固定了什么。',[3,12,15,22,24]]
 ];
 function byType(){
  return `<div class="sprint sp-index">${switcher()}${head('按题干查找','题型解法','你可以先根据题目要求确定第一步，再打开对应例题核对数字。')}
  <div class="sp-methods">${methods.map(([title,cue,how,ids],i)=>`<section><div><small>${pad(i+1)}</small><h2>${title}</h2></div><div><h3>${cue}</h3><p>${how}</p><div class="row wrap">${ids.map(id=>link(unit(id).name,path(id),'arrow-up-right','plain')).join('')}</div></div></section>`).join('')}</div></div>`
 }
 const deep=[
  [3,3,'从平方损失写出正规方程','F12'],
  [6,3,'从似然推到交叉熵梯度','F24'],
  [12,4,'从 Softmax 算出输出层梯度','G14'],
  [15,4,'从间隔约束推到对偶问题','G29'],
  [22,2,'说明每轮聚类为什么不增加误差','P13'],
  [24,2,'PCA · 证明最大方差与最小重构误差等价','S32']
 ];
 function report(){
  const s=data(),weak=all.filter(review),missing=all.filter(t=>!prior(t)),tries=all.filter(prior);
  const correct=tries.filter(t=>result(t).ok).length;
  const flaggedFirst=[...deep].sort((a,b)=>Number(review(unit(b[0])))-Number(review(unit(a[0]))));
  return `<div class="sprint sp-index">${switcher()}
  ${head('第二轮 · 按需选读','复盘与推导',`你完成了 ${s.done.length} 讲，作答 ${tries.length} 题，其中 ${correct} 题最近一次答对。速成用时 ${elapsed(spent(s))}。`,
   next()?link('继续第 '+pad(next().id)+' 讲',lead(next()),'play','primary'):link('限时模考','exam','timer','primary'))}
  <div class="sp-report">
   <section><h2>优先再看 <small>${weak.length} 讲</small></h2>
   ${weak.length?weak.map(t=>`<div class="sp-weak"><div>${link(esc(title(t)),path(t.id),'','plain')}<small>${[flagged(t)?'已标再看':'',result(t)?.ok===false?'最近一次未答对':''].filter(Boolean).join(' · ')}</small></div>
   ${result(t)?.ok===false?btn('重练 '+t.q,'sp:redo:'+t.id,'rotate-ccw','ghost'):link('回到例题',path(t.id),'arrow-right','ghost')}</div>`).join(''):'<p>目前没有标记或错题。你可以在例题旁点“标为再看”，也可以直接补做下方的练习。</p>'}
   <details class="sp-detail" ${missing.length&&missing.length<7?'open':''}><summary>还没作答的随堂题 · ${missing.length}</summary><div class="sp-material">${missing.map(t=>link(title(t)+' · '+t.q,path(t.id)+'/try','pencil','plain')).join('')||'24 道随堂题都已作答。'}</div></details>
   <div class="row wrap space">${link('题库错题本','wrong','bookmark','plain')}${link('闭卷自查','list','list-checks','plain')}</div></section>
   <section><h2>有时间再补的推导</h2><p>左侧链接定位到推导开始的小节，右侧题号可以直接练习。系统会把你标记或答错的章节排在前面。</p>
   ${flaggedFirst.map(([id,i,label,q])=>`<div class="sp-weak">${link(esc(label),toSection(id,i),'book-open','plain')}${link(q,'quiz/q/'+q,'pencil','ghost')}</div>`).join('')}
   <div class="row wrap space">${link('完整三天计划','plan','calendar-days','plain')}${link('独立模考 · 90 分钟','exam','timer','plain')}</div>
   </section></div><div class="sp-foot row between wrap">${link('回到三小时路线','sprint','arrow-left','plain')}${btn('重新开始本轮速成','sp:reset','rotate-ccw','plain')}</div></div>`
 }
 function view(){
  if(here())return lesson(here());
  if(arg==='methods'){document.title='题型解法 · 三小时速成';return byType()}
  if(arg==='review'){document.title='复盘与推导 · 三小时速成';return report()}
  return cover()
 }
 function mount(){
  const t=here();if(!t)return;
  document.title=title(t)+' · 三小时速成';
  glossaryLinks(chapter(t.id));
  bindAnswers(currentQ(),false);status();clockControl();run();
  const step=$('#sp-step');
  if(step)step.oninput=()=>{$('#sp-roc').innerHTML=plotROC(+step.value)};
  $('#sp-recall').ontoggle=e=>{
   const d=e.currentTarget;if(!d.open||d.lastElementChild.childElementCount)return;
   d.lastElementChild.innerHTML=prompts.filter(x=>x.c===t.id).map(recallEntry).join('');icons()
  };
  icons();
  if(part==='try')$('#workspaceQ').scrollIntoView({block:'start'})
 }
 function action(v,w){
  const s=data(),t=here();
  if(v==='reset'){
   modal(modalHead('开始新一轮速成')+`<p>新一轮会清空速成计时、完成标记、再看标记和本轮随堂草稿。题库作答历史、错题、精读进度和笔记都会保留。</p><div class="row wrap">${btn('开始新一轮','sp:clear','rotate-ccw','primary')}${btn('取消','close')}</div>`);return
  }
  if(v==='clear'){halt();delete state.sprint;clean(state);save();go('sprint');return}
  if(v==='redo'&&unit(w)){
   const x=unit(w);mark(s.retries,x.id,true);s.hints[x.q]=0;delete s.draft[x.q];save();go(path(x.id)+'/try');return
  }
  if(!t)return;
  if(v==='practice'){$('#workspaceQ').scrollIntoView({block:'start'});return}
  if(v==='pause'){s.paused=!s.paused;s.paused?halt():run();clockControl();save();icons();return}
  if(v==='finish'){
   mark(s.done,t.id,true);save();go(lead(later(t)));return
  }
  if(v==='undo')mark(s.done,t.id,false);
  if(v==='flag'){
   mark(s.flags,t.id,!flagged(t));
   const focused=document.activeElement.closest('#sp-controls')?'#sp-controls':'.sp-label';
   $('.sp-label .sp-flag').outerHTML=flagButton(t);
   status();icons();$(focused+' .sp-flag').focus({preventScroll:true});save();return
  }
  save();status();icons()
 }
 function search(push){
  push('速成','三小时速成','sprint','180 分钟 · 24 讲');
  for(const t of all)push('速成 '+pad(t.id),t.name+' · '+t.title,path(t.id),[t.tag,t.ask,t.solve,t.change,t.extra,t.q].join(' '));
  for(const [title,cue,how] of methods)push('题型',title,'sprint/methods',cue+' '+how)
 }
 return {clean,data,view,returnLink,fromPage,mount,halt,settle,summary,action,syncPractice,search,status}
})();
