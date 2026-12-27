'use strict';
// 每次只渲染一个单元。练习共用判分和历史，阅读进度、草稿和计时归速成路线。
const sprint=(()=>{
 const hours=['建模、回归与分类','树、神经网络与间隔','概率、集成与聚类'];
 const names=['任务与标签','验证与误差','最小二乘','梯度下降','过拟合与正则化','逻辑回归','分类指标与 ROC','多分类与判别分析','ID3 与信息增益','回归树与剪枝','感知机与异或','反向传播','卷积与池化','深层网络训练','支持向量与间隔','软间隔与核函数','贝叶斯决策','朴素贝叶斯','EM 算法','装袋与 AdaBoost','GBDT 与 XGBoost','K-means','密度与层次聚类','PCA · 上届拓展'];
 const all=SPRINT.map((t,i)=>({...t,name:names[i],from:SPRINT.slice(0,i).reduce((sum,a)=>sum+a.min,0)}));
 const unit=n=>all.find(t=>t.id===Number(n));
 const main=all.filter(t=>t.min>0),count=main.length;
 const group=n=>main.filter(t=>day(t.id)===n);
 const inCourse=q=>/^L(?:[1-9]|10)$/.test(q.source);
 const past=EVIDENCE.filter(x=>x[7]==='D02');
 const pastFor=n=>past.filter(x=>x[4]===n);
 const slideQs=()=>BANK.filter(inCourse);
 const isExtension=(id,i)=>id===24||id===8&&i===6||id===19&&i===4;
 const fullPts=t=>SP_POINTS[t.id].map(([name,body],i)=>({i,name,body,extra:isExtension(t.id,i)}));
 const pointOf=q=>q.id==='F02'?0:q.section;
 const pts=t=>fullPts(t).filter(p=>!p.extra);
 const mockOpen=()=>state.exams.length>0&&!state.live;
 const setFor=t=>{
  const sorted=bankFor(t.id).sort((a,b)=>Number(b.id===t.q)-Number(a.id===t.q)||Number(inCourse(b))-Number(inCourse(a))||a.section-b.section);
  return mockOpen()?sorted.concat(MOCK.filter(q=>q.chapter===t.id)):sorted
 };
 const here=()=>route==='sprint'&&unit(arg);
 const path=n=>'sprint/'+n;
 const hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
 const elapsed=ms=>hhmm(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60);
 const spent=s=>main.reduce((v,t)=>v+(s.ms[t.id]||0),0);
 // 旧版每讲只有一题，重做记录曾以讲号保存。已答记录和草稿始终跟随原题号。
 const clean=st=>{
  const raw=st.sprint||{},valid=Array.isArray;
  const ids=a=>all.filter(t=>valid(a)&&a.includes(t.id)).map(t=>t.id);
  const s={last:unit(raw.last)?.id||0,done:ids(raw.done),flags:ids(raw.flags),paused:raw.paused===true,ms:{},answers:{},retries:[],hints:{},draft:{},pick:{},self:[],marks:{}};
  for(const t of all){
   const v=raw.ms?.[t.id],pick=raw.pick?.[t.id];
   if(Number.isFinite(v)&&v>=0&&v<1e12)s.ms[t.id]=v;
   if(bankFor(t.id).some(q=>q.id===pick))s.pick[t.id]=pick;
   else if(!raw.pick&&raw.draft?.[t.legacyQ])s.pick[t.id]=t.legacyQ;
   for(const p of fullPts(t)){
    const key=t.id+'.'+p.i;
    if(raw.marks?.[key]===true)s.marks[key]=true
   }
  }
  for(const q of [...BANK,...(st.exams?.length?MOCK:[])]){
   const id=q.id,j=raw.answers?.[id],d=raw.draft?.[id],h=raw.hints?.[id];
   if(Number.isInteger(j)&&j>=0&&st.attempts[j]?.id===id)s.answers[id]=j;
   if(Number.isInteger(h)&&h>0)s.hints[id]=Math.min(h,q.hints.length);
   if(q.options&&valid(d?.choices)&&d.choices.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length))s.draft[id]={choices:d.choices};
   if(q.parts&&valid(d?.vals)&&d.vals.every(x=>typeof x==='string'))s.draft[id]={vals:d.vals.slice(0,q.parts.length)};
   if(manual(q)&&typeof d?.essay==='string'){
    s.draft[id]={essay:d.essay,paper:!!d.paper};
    if(valid(raw.self)&&raw.self.includes(id)&&answered(q,s.draft[id]))s.self.push(id)
   }
   if(valid(raw.retries)&&raw.retries.some(r=>r===id||unit(r)?.legacyQ===id))s.retries.push(id)
  }
  st.sprint=s;return s
 };
 const data=()=>state.sprint||clean(state);
 const done=t=>data().done.includes(t.id);
 const flagged=t=>data().flags.includes(t.id);
 const previous=q=>state.attempts[data().answers[q.id]];
 const latest=q=>previous(q)&&state.attempts.findLast(a=>a.id===q.id);
 const result=t=>latest(byId(t.q));
 const prior=t=>previous(byId(t.q));
 const missed=t=>setFor(t).filter(q=>latest(q)?.ok===false);
 const review=t=>flagged(t)||missed(t).length>0;
 const next=()=>main.find(t=>!done(t)&&t.id===data().last)||main.find(t=>!done(t));
 const later=t=>main.find(x=>x.id>t.id&&!done(x))||main.find(x=>!done(x));
 const completedCount=()=>main.filter(done).length;
 const ptKey=(t,p)=>t.id+'.'+p.i;
 const known=(t,p)=>data().marks[ptKey(t,p)]===true;
 const markedCount=t=>pts(t).filter(p=>known(t,p)).length;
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
  const t=here();if(!t?.min||document.hidden||clockId||data().paused)return;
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
  if(route==='sprint'&&['read','formula','terms','quiz','list','evidence','lab','recap','wrong','history','exam'].includes(to)){
   back=here()?path(here().id)+(part?'/'+encodeURIComponent(part):''):arg==='questions'?'sprint/questions/'+(kinds.some(k=>k[0]===part)?part:'slides'):['methods','review','points'].includes(arg)?path(arg):'sprint'
  }else if(!['read','formula','terms','quiz','list','evidence','lab','recap','wrong','history','exam','review'].includes(to))back=''
 }
 function returnLink(){
  return back?link('返回速成',back,'corner-up-left','plain sp-back'):''
 }
 function summary(){
  const s=data(),n=BANK.filter(previous).length;
  return `<div class="sp-summary row between wrap">${link('三小时速成','sprint','timer','plain')}<span>${completedCount()} / ${count} 讲完成 · ${n} / ${BANK.length} 题已练 · 累计 ${elapsed(spent(s))}</span>${link('查看复盘','sprint/review','arrow-up-right','plain')}</div>`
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
  return `<div class="sp-tabs">${[['','速成路线','route'],['points','考点清单','notebook-tabs'],['questions','全部题目','library-big'],['methods','题型解法','notebook-text'],['review','复盘推导','list-checks']].map(([dest,label,icon])=>link(label,dest?path(dest):'sprint',icon,'sp-tab'+((arg||'')===dest?' selected':''))).join('')}</div>`
 }
 function cover(){
  const s=data(),goNext=next(),pending=all.filter(review).length;
  return `<div class="sprint sp-index">
  ${switcher()}
  <header class="sp-intro">
   <div><div class="kicker">同济大学 · 100237　/　180 分钟</div><h1>三小时速成</h1>
   <p>三小时分成 23 讲。每讲先用一道教学例题说明解法，再逐项讲清本学期课件涉及的考点。第一轮每讲做一道课件题，其余题目留给第二轮。</p></div>
   <div class="sp-launch">${link((!goNext?'查看复盘':s.last?'继续第 '+pad(goNext.id)+' 讲':'开始第 01 讲')+ico('arrow-right',17),lead(goNext),'','primary')}
    <small>${goNext?esc(goNext.name)+' · '+goNext.min+' 分钟':'23 讲已完成'}</small></div>
  </header>
  <div class="sp-ledger row between wrap"><span>已完成 <b>${completedCount()} / ${count}</b> 讲</span><span>首轮课件题 <b>${main.filter(prior).length} / ${count}</b></span><span>累计用时 <b>${elapsed(spent(s))}</b></span>${link('待复习 '+pending+' 讲','sprint/review','flag','plain')}</div>
  <div class="sp-doors">${link('本学期考点 · '+markTotal()+' / '+pointCount(),'sprint/points','list-checks','plain')}${link('本学期课件练习 · '+slideQs().length+' 题','sprint/questions/slides','book-open','plain')}${link('同济其他班期末截图 · '+past.length+' 题','sprint/questions/past','files','plain')}${link('全部练习 · '+BANK.length+' 题','sprint/questions/all','library-big','plain')}</div>
  <div class="sp-groups">${hours.map((h,j)=>{const rows=group(j+1);return `<section class="sp-hour"><div class="row between"><span class="kicker">第 ${j+1} 小时</span><small>${hhmm(j*60)} – ${hhmm((j+1)*60)}</small></div>
  <h2>${h}</h2>${progress(rows)}${rows.map(routeItem).join('')}</section>`}).join('')}</div>
  <div class="sp-border row between wrap"><span>上届课件 · 不计入 180 分钟</span>${link('第 24 讲　PCA 与特征选择','sprint/24','arrow-up-right','plain')}</div>
  <p class="sp-foot">${ref('A01','同教师的学生课评')}提到期末有选择题和一道大题。现有档案没有可核实为 100237 的期末题干。主线按 2026 年秋季的 10 份课件安排，同济软件工程方向的考试截图、学生提纲和外校题目供对照练习。</p>
  <details class="sp-detail"><summary>学习用时和练习范围</summary><div>你可以在每讲开头直达考点或选题，按自己的掌握情况安排阅读。讲解中的例题由本站编写。三小时是读例题、过考点和完成 23 道首轮题的建议用时。全量练习、自查、推导和 90 分钟模考另计。页面处于前台时才会累计时间，做加练时可以暂停。${link('核对资料','evidence','files','plain')}</div></details></div>`
 }
 function prepare(t){
  const s=data(),list=setFor(t),id=part==='try'?t.q:list.some(q=>q.id===part)?part:s.pick[t.id];
  const index=Math.max(0,list.findIndex(q=>q.id===id)),q=list[index];
  if(t.min)s.last=t.id;
  s.pick[t.id]=q.id;
  session={list,index,revealed:s.hints[q.id]||0,self:s.self.includes(q.id),result:s.retries.includes(q.id)?null:latest(q)||null};
  save()
 }
 function syncPractice(){
  const t=here(),q=currentQ();if(!t||!q||q.chapter!==t.id)return;
  const s=data(),a=session.result,id=q.id;
  if(a)s.answers[id]=state.attempts.indexOf(a);
  mark(s.retries,id,!a&&!!previous(q));
  mark(s.self,id,session.self);
  s.hints[id]=session.revealed;s.pick[t.id]=id;
  const tag=$('#sp-picker [aria-current] small:last-child');if(tag)tag.textContent=flagText(q);
  save()
 }
 function changeQuestion(index){
  const t=here(),q=session.list[index];if(t&&q)go(path(t.id)+'/'+q.id)
 }
 function flagButton(t){
  return `<button class="plain sp-flag" data-act="sp:flag" aria-pressed="${flagged(t)}">${ico('flag',16)}${flagged(t)?'已标再看':'标为再看'}</button>`
 }
 function finish(t){
  const last=!t.min||main.every(x=>x===t||done(x)),completed=done(t);
  return `<div class="sp-actions row between wrap">
    <div class="row wrap">${t.id>1?link('上一讲',path(t.id-1),'chevron-left','plain'):''}${flagButton(t)}
    ${completed?btn('取消完成','sp:undo','','plain'):''}</div>
    <div class="row wrap">${!completed?link(t.id>=count?'跳过并复盘':'先跳过',t.id>=count?'sprint/review':path(t.id+1),'','plain'):''}
    ${btn((completed?(last?'查看复盘':'下一讲'):(last?'完成并复盘':'完成并继续'))+ico('arrow-right',16),'sp:finish','','primary')}</div>
   </div>`
 }
 function status(){
  const t=here();if(!t)return;
  noteWideTables();
  const node=$('#sp-lesson-status');
  if(node)node.textContent=done(t)?'已完成':t.min?'第 '+pad(t.id)+' / '+count+' 讲':'参考 · 第 24 讲';
  const selector=$('#sp-picker');if(selector)selector.innerHTML=picker(t);
  const line=$('#sp-working');if(line)line.textContent=questionLine(t);
  const pt=$('#sp-marked');if(pt)pt.textContent=markedCount(t);
  const rail=$('#sp-rail');if(rail)rail.innerHTML=group(day(t.id)).map(routeItem).join('');
  const controls=$('#sp-controls');if(controls)controls.innerHTML=finish(t);
  const tally=$('#sp-done-count');if(tally)tally.textContent=completedCount();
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
   <div><strong>${k?'风险最高的 '+k+' 件产品触发了警报':'系统尚未报警'}</strong>
   <div>假正率 ${x*negative}/${negative}，查全率 ${y*positive}/${positive}</div><div>曲线上的位置为 (${x}, ${y})。</div>
   <p>两段台阶下的面积分别为 0.25 和 0.5，整条曲线下的面积 AUC 为 ${area}。</p></div>`
 }
 function visual(id){
  if(id===7)return `<figure class="sp-figure"><div id="sp-roc" aria-live="polite">${plotROC(2)}</div>
   <label for="sp-step">质检系统依次把风险得分最高的产品列入报警名单。</label>
   <input id="sp-step" type="range" min="0" max="4" step="1" value="2" aria-label="报警产品数，按得分从高到低加入">
   <div class="sp-ticks"><span>起点</span><span>次品</span><span>合格品</span><span>次品</span><span>合格品</span></div></figure>`;
  if(id===23){
   const points=[0,.2,.4,1,2,3,3.6,3.8,4,7],x=p=>15+50*p;
   const n=p=>points.filter(q=>Math.abs(q-p)<=1).length;
   return `<figure class="sp-figure"><svg class="sp-axis" viewBox="0 0 381 88" role="img" aria-label="点 2 的闭邻域从 1 延伸到 3，仅含 1、2、3 三个样本。">
    <rect x="65" width="100" y="27" height="30" fill="var(--warm)" stroke="var(--gold)" stroke-dasharray="3 3"/>
    <text x="121" y="18" text-anchor="middle" fill="var(--gold)" font-size="15">2 千米处监测站的邻域</text>
    <path d="M7 42H376" stroke="var(--muted)"/>
    ${points.map(p=>`<circle cx="${x(p)}" cy="42" r="4.5" fill="var(--${n(p)>=4?'green':p===2?'gold':'muted'})"><title>位置 ${p}，邻域有 ${n(p)} 个点</title></circle>${Number.isInteger(p)?`<text text-anchor="middle" x="${x(p)}" y="77" fill="currentColor" font-size="16">${p}</text>`:''}`).join('')}</svg>
    <figcaption>2 千米处的监测站同时靠近两个簇。它的邻域内只有三座监测站，比成为核心点所需的数量少一座。</figcaption></figure>`
  }
  return ''
 }
 function lookup(c){
  return `<details class="sp-detail sp-lookup"><summary>随手查 · ${c.formulas.length} 条公式与 ${c.terms.length} 个术语</summary>
    <div><div class="row wrap">${c.terms.map(([name],i)=>btn(esc(name),'term:'+c.id+':'+i,'','plain')).join('')}</div>
    ${c.formulas.map(([name,f,note,j])=>`<div class="ref-row">${link(esc(name),toSection(c.id,j),'book-open','plain')}${math(f,true)}${md(note)}</div>`).join('')}</div></details>`
 }
 // 题库视图始终按来源显示。索引条目和提纲不计入独立的判分题总数。
 const kinds=[['slides','本学期课件'],['past','同济其他班期末'],['all','全部练习'],['more','其他参考'],['recall','提纲自查'],['mock','独立模考']];
 const setSize=kind=>({slides:slideQs().length,past:past.length,all:BANK.length,more:BANK.length-slideQs().length,recall:prompts.length,mock:MOCK.length})[kind];
 const kindNow=()=>kinds.find(k=>k[0]===part)?.[0]||'slides';
 const sourceName=q=>MOCK.includes(q)?'模考重练':inCourse(q)?'课件 '+q.source:q.source==='D02'?'软件工程期末改编':q.chapter===24?'上届拓展':q.source==='原创'?'补充练习':/^D/.test(q.source)?'其他课程':/^(cm|uw|st)/.test(q.source)?'外校参考':/^U/.test(q.source)?'待核实题源':'课程参考';
 const flagText=q=>latest(q)?.ok===false?'待重练':latest(q)?'已答对':data().draft[q.id]?'有草稿':'未作答';
 const stateColor=q=>latest(q)?.ok===false?'warning':latest(q)?'accent':'muted';
 const dest=q=>path(q.chapter)+'/'+q.id;
 const miniLink=q=>link(q.id+' · '+esc(q.topic),dest(q),'pencil','plain');
 function questionLine(t){
  const q=currentQ();
  return (q.id===t.q&&t.min?'首轮题 · ':'')+q.id+'　'+sourceName(q)+' · '+(session.index+1)+' / '+session.list.length
 }
 function picker(t){
  const s=session.list,cur=currentQ();
  const groups=[['本学期课件',s.filter(inCourse)],['参考练习',s.filter(q=>!inCourse(q)&&!MOCK.includes(q))],['模考重练',s.filter(q=>MOCK.includes(q))]];
  return groups.filter(([,a])=>a.length).map(([label,a])=>`<div class="sp-set"><div class="sp-set-label">${label}</div><div>${a.map(q=>`<a class="sp-pick" href="#${dest(q)}" ${cur===q?'aria-current="true"':''}><b>${q.id}</b><span>${q.id===t.q&&t.min?'<em>首轮</em>':''}${esc(q.topic)}</span><small>${TYPES[q.type]}</small><small class="${stateColor(q)}">${flagText(q)}</small></a>`).join('')}</div></div>`).join('')
 }
 function paper(r){
  const [key,,position,stem,id,q,note]=r,num=key.split('-')[1],qs=num==='30'?[q,'G20','G21']:[q];
  return `<section class="sp-past" id="sp-${key}"><div class="row wrap between"><small>第 ${num} 题　·　${esc(position)}</small>${link('第 '+pad(id)+' 讲',path(id),'arrow-up-right','plain')}</div>
    <p>${esc(stem)}</p>${note?`<small>${esc(note)}</small>`:''}
    <details class="sp-detail"><summary>核对思路与解法</summary><div class="prose compact">${md(PAST_NOTES[num])}</div></details>
    <div class="row wrap sp-near"><small>对应练习</small>${qs.map(x=>miniLink(byId(x))).join('')}</div></section>`
 }
 const sourceIntro=()=>`${ref('D02','同济软件工程方向 2022 年期末截图')}中能辨认出 27 个题号。第 13、14、25 题缺失，部分选项不全。以下是题意摘要和本站解法，配套练习可能改过数据或情境。现有材料不能确认 100237 与该班共用试卷。`;
 const libraryState={chapter:'',term:'',status:'',type:''};
 const pointCount=()=>main.reduce((s,t)=>s+pts(t).length,0);
 const markTotal=()=>main.reduce((s,t)=>s+markedCount(t),0);
 function outline(){
  document.title='本学期考点 · 三小时速成';
  return `<div class="sprint sp-index">${switcher()}${head('三小时速成　/　10 份课件','本学期考点','你已标记掌握 '+markTotal()+' / '+pointCount()+' 项。每个标题都能打开对应解法，练习题号直接进入作答。')}
  <div class="sp-query"><input id="sp-pt-search" type="search" aria-label="搜索考点" placeholder="搜索考点、算法、课件编号或题号"><label class="row"><input type="checkbox" id="sp-pt-todo"> 只看未掌握的考点</label></div>
  <div id="sp-pt-output"></div>
  <div class="sp-border row wrap"><span>参考拓展</span>${link('近邻投票','sprint/8/p6','arrow-up-right','plain')}${link('高斯混合模型','sprint/19/p4','arrow-up-right','plain')}${link('上届降维与特征选择','sprint/24','arrow-up-right','plain')}</div></div>`
 }
 function filterPoints(){
  const str=$('#sp-pt-search').value.trim().toLowerCase(),todo=$('#sp-pt-todo').checked;
  let n=0;
  const groups=main.map(t=>{
   const c=chapter(t.id),questions=bankFor(t.id).filter(inCourse);
   const entries=pts(t).map(p=>{
    const list=questions.filter(q=>pointOf(q)===p.i);
    const tokens=c.terms.filter(x=>x[2]===p.i).map(x=>x[0]);
    if(todo&&known(t,p)||![t.name,c.title,c.pages,p.name,p.body,...tokens,...list.map(q=>q.id+' '+q.topic)].join(' ').toLowerCase().includes(str))return '';
    n++;
    return `<div class="sp-toc-entry"><a href="#sprint/${t.id}/p${p.i}"><small class="${known(t,p)?'accent':'muted'}">${known(t,p)?'✓':pad(t.id)+'.'+(p.i+1)}</small>${esc(p.name)}</a>
     ${list.length?`<div class="row wrap">${list.map(q=>link(q.id,dest(q),'pencil','plain')).join('')}</div>`:''}</div>`
   }).join('');
   return entries?`<section class="sp-toc"><div><h2>${pad(t.id)}　${esc(t.name)}</h2><small>${t.id===19?ref('L8','L8 47–52',47):chapterSource(c)}</small></div><div>${entries}</div></section>`:''
  }).join('');
  $('#sp-pt-output').innerHTML=`<p role="status" class="sp-foot">当前显示 ${n} 项</p>`+groups;icons()
 }
 function noteWideTables(){
  for(const el of $$('.sprint .table-scroll')){
   const wide=el.clientWidth>0&&el.scrollWidth>el.clientWidth+2;
   if(wide&&!el.nextElementSibling?.classList.contains('sp-wide')){
    const tag=document.createElement('small');tag.className='sp-wide';tag.textContent='表格可以左右滑动，右侧还有数据。';el.after(tag);
    el.setAttribute('tabindex','0');el.setAttribute('aria-label','可左右滚动的数据表')
   }else if(!wide&&el.nextElementSibling?.classList.contains('sp-wide')){
    el.nextElementSibling.remove();el.removeAttribute('tabindex');el.removeAttribute('aria-label')
   }
  }
 }
 window.addEventListener('resize',()=>{if(here())noteWideTables()});
 function library(){
  const mode=kindNow();
  const notes={
   slides:'这些练习取材于本学期 10 份课件。每讲的首轮题排在最前面，题目下方注明课件页码和改编方式。',
   past:sourceIntro(),all:'每道练习只计算一次。下方的记录只统计本轮速成，独立模考和提纲自查另列。',
   more:'这部分收录其他课程、作业、笔记、上届课件和补充练习。你可以按薄弱点选题。',
   recall:'这些问题由本站根据同济学生的复习提纲编写。你可以在每讲末尾核对答案，掌握标记与精读课共用。',
   mock:'模拟卷单独计时。交卷后，你可以回到这里逐题重练，成绩仍保留在模考记录中。'
  };
  const locked=mode==='mock'&&!mockOpen(),manualList=mode==='recall'||mode==='past';
  return `<div class="sprint sp-index">${switcher()}${head('三小时速成','全部题目','你可以先完成每讲的课件题，再对照往年截图中的考法。')}
   <nav class="sp-sources" aria-label="按题目来源选择">${kinds.map(([k,v])=>`<a href="#sprint/questions/${k}" ${mode===k?'aria-current="page"':''}>${v}<b>${setSize(k)}</b></a>`).join('')}</nav>
   <p class="sp-note">${notes[mode]}</p>
   ${mode==='mock'?link(state.live?'继续考试':'独立模考 · 90 分钟','exam','timer','primary'):''}
   ${locked?`<p class="sp-foot">这套卷有 16 道客观题和 1 道综合题，满分 100 分。交卷前，选题列表和搜索都不会显示题目内容。</p>`:`<div class="sp-query">
   <input type="search" id="sp-query" aria-label="搜索题目" placeholder="搜索题号、考点或题干">
   <select id="sp-chapter" aria-label="选择讲次"><option value="">全部讲次</option>${all.map(t=>`<option value="${t.id}">${pad(t.id)}　${esc(t.name)}</option>`).join('')}</select>
   ${manualList?'':`<select id="sp-type" aria-label="选择题型"><option value="">全部题型</option>${Object.entries(TYPES).map(([v,label])=>`<option value="${v}">${label}</option>`).join('')}</select>`}
   ${mode==='past'?'':`<select id="sp-filter" aria-label="进度筛选"><option value="">全部状态</option>${(mode==='recall'?['未检查','再看','会了']:['未作答','有草稿','待重练','已答对']).map(v=>`<option>${v}</option>`).join('')}</select>`}
   ${btn('清空','sp:clearfilter','rotate-ccw','plain')}</div><div id="sp-library"></div>`}</div>`
 }
 function fillLibrary(){
  const mode=kindNow(),box=$('#sp-library');if(!box)return;
  const match=(id,text,status,type)=>(!libraryState.chapter||id===+libraryState.chapter)&&(!$('#sp-filter')?.value||status===libraryState.status)&&(!$('#sp-type')?.value||type===libraryState.type)&&text.toLowerCase().includes(libraryState.term.trim().toLowerCase());
  let rows=[];
  if(mode==='past'){
   rows=past.filter(r=>match(r[4],r.join(' ')+byId(r[5]).topic)).map(paper)
  }else if(mode==='recall'){
   for(const x of prompts){
    const flag=['未检查','再看','会了'][state.memory[x.key]||0];
    if(match(x.c,x.key+x.text+x.unit,flag))rows.push(`<a class="sp-listitem" href="#sprint/${x.c}/${x.key}"><small>${x.key} · 第 ${x.c} 讲</small><span>${esc(x.text)}</span><small>${flag}</small></a>`)
   }
  }else{
   for(const t of all)for(const q of setFor(t)){
    if(mode==='mock'?!MOCK.includes(q):MOCK.includes(q)||mode==='slides'&&!inCourse(q)||mode==='more'&&inCourse(q))continue;
    if(!match(t.id,[q.id,q.ask,q.topic,q.source,q.pos,...(q.options||[])].join(' '),flagText(q),q.type))continue;
    rows.push(`<a class="sp-listitem" href="#${dest(q)}"><small>第 ${pad(t.id)} 讲 · ${q.id}</small><span>${esc(q.topic)} ${t.q===q.id&&t.min?'<em>首轮</em>':''}<small>${sourceName(q)}　${esc(q.pos)} · ${TYPES[q.type]} · ${DIFF[q.level]}</small></span><small class="${stateColor(q)}">${flagText(q)}</small></a>`)
   }
  }
  box.innerHTML=`<p class="sp-foot" role="status">${rows.length?'当前显示 '+rows.length+' 项':'没有符合条件的题目。你可以清空筛选条件。'}</p>`+rows.join('');icons()
 }
 function mountLibrary(){
  document.title='全部题目 · 三小时速成';
  if(!$('#sp-library'))return;
  if(libraryState.mode!==kindNow())Object.assign(libraryState,{mode:kindNow(),term:'',chapter:'',status:'',type:''});
  for(const [key,id] of Object.entries({term:'query',chapter:'chapter',status:'filter',type:'type'})){
   const field=$('#sp-'+id);if(!field)continue;
   field.value=libraryState[key];
   field.oninput=()=>{libraryState[key]=field.value;fillLibrary()}
  }
  fillLibrary()
 }
 function pointBody(t,p){
  const q=bankFor(t.id).filter(q=>pointOf(q)===p.i&&inCourse(q));
  const k=ptKey(t,p),mode=known(t,p);
  return `<section class="sp-point" id="sp-p${p.i}">
   <h3><span>${pad(p.i+1)}</span>${esc(p.name)}</h3>
   <div class="prose textsec" data-section="${p.i}">${md(p.body)}</div>
   <div class="sp-near row wrap">${q.map(miniLink).join('')}${link('查看推导',toSection(t.id,p.i),'book-open','plain')}
   <button class="plain sp-mark" data-act="sp:know:${p.i}" aria-pressed="${mode}">${ico(mode?'circle-check':'circle',16)}${mode?'已掌握':'我会了'}</button></div></section>`
 }
 function points(t){
  const rows=t.min?pts(t):fullPts(t);
  return `<section id="sp-points"><div class="row wrap between sp-section-title"><h2>${t.min?'本讲考点与解法':'上届课件选读'}</h2>${t.min?`<span>已掌握 <b id="sp-marked">${markedCount(t)}</b> / ${rows.length}</span>`:''}</div>
  ${rows.map(p=>pointBody(t,p)).join('')}</section>`
 }
 function supplements(t,qs,ready){
  const r=pastFor(t.id),points=t.min?fullPts(t).filter(p=>p.extra):[];
  return `<section class="sp-optionals">
    <div class="caption">推导与参考材料 · 另计用时</div>
    <details class="sp-detail" id="sp-extra"><summary>补充解法与易错条件</summary><div class="prose">${md(t.extra)}</div></details>
    <details class="sp-detail"><summary>全部精读小节 · 第 ${t.id} 章</summary>
    <div class="sp-material">${chapter(t.id).sections.map((s,i)=>link(esc(s.title),toSection(t.id,i),'book-open','plain')).join('')}
     <div class="row wrap">${link('查看公式','formula/'+t.id,'square-function','plain')}${link('核对资料','evidence/'+t.id,'files','plain')}${link('全部题目','sprint/questions/all','pencil','plain')}</div>
    </div></details>
    ${points.map(p=>`<details class="sp-detail" id="sp-ref${p.i}"><summary>参考 · ${esc(p.name)}</summary><div>${pointBody(t,p)}</div></details>`).join('')}
    ${r.length?`<details class="sp-detail" id="sp-past"><summary>同济软件工程方向 · 期末截图 ${r.length} 题</summary><div><p>${sourceIntro()}</p>${r.map(paper).join('')}</div></details>`:''}
    <details class="sp-detail" id="sp-recall"><summary>参考 · 提纲自查　已掌握 <span id="mastered">${ready.length}</span> / ${qs.length}</summary><div></div></details>
    <div class="sp-foot">${link(mockOpen()?'重练模考题':'独立模考 · '+MOCK.length+' 题',mockOpen()?'sprint/questions/mock':'exam','timer','plain')}</div>
   </section>`
 }
 function lesson(t){
  prepare(t);
  const c=chapter(t.id),h=day(t.id),qs=prompts.filter(x=>x.c===t.id),ready=qs.filter(x=>state.memory?.[x.key]===2);
  return `<div class="sprint sp-lesson">
  <div class="sp-toolbar row between">
    ${link('三小时路线','sprint','chevron-left','plain')}
    ${t.min?`<span class="sp-segment">第 ${h} 小时　/　${hhmm(t.from)} – ${hhmm(t.from+t.min)}</span>
    <div class="row sp-clock"><span>本讲 <b id="sprint-time">00:00</b> / ${t.min} 分</span><button id="sprint-pause" data-act="sp:pause" class="square" aria-label="暂停计时"></button></div>`:'<span>上届拓展 · 不计时</span>'}
  </div>
  <div class="sp-reader">
  <article>
   <div class="row wrap sp-label"><span id="sp-lesson-status"></span> <span class="tag">${esc(t.tag)}</span>${flagButton(t)} </div>
   <h1>${esc(t.title)}</h1>
   <div class="sp-source">${t.min?'本学期课件':'上届课件'}　${t.id===19?ref('L8','L8 47–52',47):chapterSource(c)}</div>
   <nav class="row wrap sp-onpage" aria-label="本讲导航">${btn('考点解法 '+(t.min?pts(t):fullPts(t)).length,'sp:points','list','plain')}${btn('本讲练习 '+bankFor(t.id).length,'sp:choose','pencil','plain')}${btn('提纲自查 '+qs.length,'sp:recall','book-open','plain')}${pastFor(t.id).length?btn('其他班期末 '+pastFor(t.id).length,'sp:past','files','plain'):''}</nav>
   <div class="sp-question prose">${md(t.ask)}</div>
   <div class="sp-solution prose textsec" data-section="${c.sections.length}">${md(t.solve)}</div>
   ${visual(t.id)}
   <div class="sp-change"><h2>${ico('repeat-2',18)}题目改变条件后，解法怎样变？</h2><div class="prose">${md(t.change)}</div></div>
   ${points(t)}
   ${lookup(c)}
   <section id="sp-choose">
    <div class="row between wrap sp-section-title"><h2>本讲全部练习</h2>${link('全部题目','sprint/questions/all','library-big','plain')}</div>
    <div id="sp-picker"></div>
   </section>
   <div class="sp-run row between wrap" id="sp-practice"><h2>现在作答</h2><span class="muted" id="sp-working"></span></div>
   <div id="workspaceQ">${practiceBody()}</div>
   <div class="row wrap sp-near sp-practice-nav">${btn('换一道题','sp:choose','list','plain')}${btn('回到考点','sp:points','arrow-up','plain')}${btn('本讲自查','sp:recall','book-open','plain')}</div>
   <div id="sp-controls"></div>
   ${supplements(t,qs,ready)}
  </article>
  <aside class="sp-side">
   <div class="row between"><span>第 ${h} 小时</span><small><span id="sp-done-count"></span> / ${count} 讲完成</small></div>
   <div id="sp-current-progress"></div><div id="sp-rail"></div>
   <div class="sp-railfoot"><small>累计 <b id="sprint-total-time">${elapsed(spent(data()))}</b> / 03:00:00</small>
    ${btn('本讲考点','sp:points','list','plain')}
    ${btn('本讲全部练习','sp:choose','pencil','plain')}
    ${link('全部题目','sprint/questions','library-big','plain')}
    ${link('按题型查解法','sprint/methods','notebook-text','plain')}
    ${link('复盘与推导','sprint/review','list-checks','plain')}</div>
  </aside></div></div>`
 }

 // 学生可以按题干找入口，举例选用课堂同型题，不涉及模拟卷。
 const methods=[
  ['判断与多选','选项声称某个结论在所有情况下都成立','你可以逐项试着找反例。比如，有人断言“只要支持向量机把样本分对，合页损失就一定为零”。如果一个正类样本的分类分数为 0.3，模型确实把它分对了，但合页损失仍有 1−0.3=0.7。这一个样本就足以推翻该结论。',[1,5,11,16]],
  ['训练次数与参数量','题目给出交叉验证折数、每批样本数或网络各层的尺寸','交叉验证阶段的模型训练次数等于候选超参数组合数乘以折数，最终模型的训练要单独计入。若题目问每轮更新几次，程序每处理一批样本就更新一次，你还需要看它是否保留最后一批不足额的样本。若题目问参数量，同一个卷积核在各个位置共享权重和偏置，因此这组参数只算一次。',[2,4,11,13]],
  ['指标与作图','题目给出样本的真实类别、预测分数和分类阈值','你可以先写明哪个类别算正类，再按真实类别和预测类别把样本填入混淆矩阵。画 ROC 曲线时，阈值从最高分上方逐渐降低，得分相同的样本同时被判为正类。横坐标等于误报数除以全部负例数，纵坐标等于命中数除以全部正例数。',[7,17]],
  ['表格计算','题目给出样本表，要求选择决策树的根节点或计算类别的后验概率','决策树按候选属性的取值给样本分组。你需要算出每组的标签熵或基尼不纯度，再按各组人数求加权平均。朴素贝叶斯则按已知类别分组，在每一类中统计各项特征出现的比例。该类的先验概率乘以这些比例，就得到这一类的得分。你再把每类的得分除以所有类别的得分之和，就得到了各类的后验概率。',[9,10,18]],
  ['一轮更新','题目给出初始参数，要求写出一轮训练后的结果','你可以在草稿纸上分两列，左边写旧参数和中间结果，右边写新参数。反向传播沿每条路径把局部导数相乘，再把不同路径传回同一变量的导数相加。批量 K-means 用旧中心分配完所有点，才计算新中心。若题目指定逐个样本更新，程序处理下一条记录时就要用刚更新的参数。',[4,12,19,22]],
  ['综合计算','下一问要使用上一轮训练的结果','你可以先在草稿纸上写明正负类别各用哪个数字表示、模型是否包含偏置、损失函数用总和还是平均值。后续计算尽量沿用未舍入的数值。每轮 AdaBoost 结束时，各样本的训练权重之和应当为 1。梯度提升每增加一棵树，就要用最新的累计预测重新计算下一棵树的训练目标。',[13,20,21]],
  ['模型选择与简答','题目让你推荐方法并说明依据','你可以从样本的分布解释现有方法为什么会失败，再说明新方法利用了什么信息。例如，样本在平面上形成两条彼此环绕的弯月。K-means 把每个点分给最近的中心，两个中心之间的直线分界可能把同一条弯月切成两段。如果每条弯月内部的点足够密集而两条弯月之间的点很少，DBSCAN 就可以沿各自的核心点扩展出两个簇。',[5,8,14,23]],
  ['推导与证明','题目要求证明最优性、计算梯度或写出对偶问题','你可以先写出需要优化的函数、待求的变量和约束，再说明每一步用了什么条件。例如，最小二乘解如果用到了矩阵求逆，就要说明设计矩阵的各列为什么线性无关。核验支持向量机的最优解时，我们要检查原始约束、对偶约束和互补松弛条件。对于交替优化，证明应写清每一步固定哪些变量，以及另一些变量改变后目标值为何不会增加。',[3,12,15,22,24]]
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
  const s=data(),weak=all.filter(review),missing=main.filter(t=>!prior(t)),tries=main.filter(prior);
  const correct=tries.filter(t=>result(t).ok).length;
  const flaggedFirst=[...deep].sort((a,b)=>Number(review(unit(b[0])))-Number(review(unit(a[0]))));
  return `<div class="sprint sp-index">${switcher()}
  ${head('第二轮 · 按需选读','复盘与推导',`你完成了 ${completedCount()} / ${count} 讲，首轮课件题已答 ${tries.length} 道，其中 ${correct} 道最近一次答对。本轮共练习 ${BANK.filter(previous).length} / ${BANK.length} 题。累计用时 ${elapsed(spent(s))}。`,
   next()?link('继续第 '+pad(next().id)+' 讲',lead(next()),'play','primary'):link('限时模考','exam','timer','primary'))}
  <div class="sp-report">
   <section><h2>优先再看 <small>${weak.length} 讲</small></h2>
   ${weak.length?weak.map(t=>`<div class="sp-weak"><div>${link(esc(title(t)),path(t.id),'','plain')}<small>${flagged(t)?'已标再看　':''}${missed(t).length?'本轮错题 '+missed(t).length+' 道':''}</small></div><div class="row wrap">
   ${missed(t).map(q=>btn('重练 '+q.id,'sp:redo:'+q.id,'rotate-ccw','ghost')).join('')||link('回到例题',path(t.id),'arrow-right','ghost')}</div></div>`).join(''):'<p>本轮没有标记或错题。你可以在例题旁点“标为再看”，也可以补做下方的课件题。</p>'}
   <details class="sp-detail" ${missing.length&&missing.length<7?'open':''}><summary>还没作答的首轮课件题 · ${missing.length}</summary><div class="sp-material">${missing.map(t=>link(title(t)+' · '+t.q,path(t.id)+'/try','pencil','plain')).join('')||'23 道首轮课件题都已作答。'}</div></details>
   <div class="row wrap space">${link('题库错题本','wrong','bookmark','plain')}${link('闭卷自查','list','list-checks','plain')}</div></section>
   <section><h2>有时间再补的推导与参考题</h2><p>左侧链接定位到推导开始的小节，右侧题号可以直接练习。系统会把你标记或答错的章节排在前面。</p>
   ${flaggedFirst.map(([id,i,label,q])=>`<div class="sp-weak">${link(esc(label),toSection(id,i),'book-open','plain')}${link(q,path(id)+'/'+q,'pencil','ghost')}</div>`).join('')}
   <div class="row wrap space">${link('完整三天计划','plan','calendar-days','plain')}${link('独立模考 · 90 分钟','exam','timer','plain')}</div>
   </section></div><div class="sp-foot row between wrap">${link('回到三小时路线','sprint','arrow-left','plain')}${btn('重新开始本轮速成','sp:reset','rotate-ccw','plain')}</div></div>`
 }
 function view(){
  if(here())return lesson(here());
  if(arg==='points')return outline();
  if(arg==='questions')return library();
  if(arg==='methods'){document.title='题型解法 · 三小时速成';return byType()}
  if(arg==='review'){document.title='复盘与推导 · 三小时速成';return report()}
  return cover()
 }
 function mount(){
  if(arg==='points'){
   $('#sp-pt-search').oninput=filterPoints;$('#sp-pt-todo').onchange=filterPoints;filterPoints();return
  }
  if(arg==='questions'){mountLibrary();return}
  const t=here();if(!t)return;
  document.title=title(t)+' · 三小时速成';
  glossaryLinks(chapter(t.id));
  bindAnswers(currentQ(),false);status();clockControl();run();
  const step=$('#sp-step');
  if(step)step.oninput=()=>{$('#sp-roc').innerHTML=plotROC(+step.value)};
  $('#sp-recall').ontoggle=e=>{if(e.currentTarget.open)loadRecall(t)};
  icons();
  if(part==='try'||part===currentQ()?.id)jump('practice');
  if(/^p\d+$/.test(part)&&$('#sp-'+part)){
   const block=$('#sp-'+part);if(block.closest('details'))block.closest('details').open=true;
   block.scrollIntoView({block:'start'})
  }
  if(prompts.some(x=>x.c===t.id&&x.key===part)){loadRecall(t);$('#sp-recall').open=true;$('#q'+part).scrollIntoView({block:'start'})}
  if(part==='past')jump('past');
  if(pastFor(t.id).some(r=>r[0]===part)){$('#sp-past').open=true;$('#sp-'+part).scrollIntoView({block:'start'})}
 }
 function loadRecall(t){
  const box=$('#sp-recall').lastElementChild;
  if(box.childElementCount)return;
  box.innerHTML=prompts.filter(x=>x.c===t.id).map(recallEntry).join('');icons()
 }
 function jump(id){
  const el=$('#sp-'+id);if(!el)return;
  if(id==='recall')loadRecall(here());
  if(el.tagName==='DETAILS')el.open=true;
  el.scrollIntoView({block:'start'})
 }
 function action(v,w){
  const s=data(),t=here();
  if(v==='reset'){
   modal(modalHead('开始新一轮速成')+`<p>新一轮会清空速成计时、完成标记、再看标记、考点勾选和本轮练习草稿。题库作答历史、错题、精读进度和笔记都会保留。</p><div class="row wrap">${btn('开始新一轮','sp:clear','rotate-ccw','primary')}${btn('取消','close')}</div>`);return
  }
  if(v==='clear'){halt();delete state.sprint;clean(state);save();go('sprint');return}
  if(v==='clearfilter'){libraryState.mode=null;mountLibrary();return}
  if(v==='redo'){
   const q=unit(w)?byId(unit(w).q):byId(w);
   if(!q||MOCK.includes(q)&&!mockOpen())return;
   const id=q.id;
   mark(s.retries,id,true);mark(s.self,id,false);s.hints[id]=0;delete s.draft[id];save();go(path(q.chapter)+'/'+(unit(w)?'try':id));return
  }
  if(!t)return;
  if(['points','choose','practice','recall','past'].includes(v)){jump(v);return}
  if(v==='know'){
   const p=fullPts(t)[+w];if(!p)return;
   const key=ptKey(t,p);
   if(known(t,p))delete s.marks[key];else s.marks[key]=true;
   const b=$('#sp-p'+p.i+' .sp-mark'),on=known(t,p);
   b.innerHTML=ico(on?'circle-check':'circle',16)+(on?'已掌握':'我会了');b.setAttribute('aria-pressed',String(on));save();
   const meter=$('#sp-marked');if(meter)meter.textContent=markedCount(t);
   icons();return
  }
  if(v==='pause'){s.paused=!s.paused;s.paused?halt():run();clockControl();save();icons();return}
  if(v==='finish'){
   mark(s.done,t.id,true);save();go(t.min?lead(later(t)):'sprint/review');return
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
  push('速成','三小时速成','sprint','180 分钟 · 23 讲与上届拓展');
  for(const t of all)push('速成 '+pad(t.id),t.name+' · '+t.title,path(t.id),[t.tag,t.ask,t.solve,t.change,t.extra,t.q].join(' '));
  push('速成','本学期考点清单','sprint/points','课件考点 速成考点列表');
  push('速成','全部题目','sprint/questions','本学期课件 同济其他班期末 参考练习 提纲自查');
  for(const t of all)for(const p of fullPts(t))push('速成 '+pad(t.id)+(p.extra?' · 参考':''),p.name,path(t.id)+'/p'+p.i,p.body);
  for(const [key,,,stem,id] of past)push('其他班期末',key+' · '+stem,path(id)+'/'+key,stem);
  for(const [title,cue,how] of methods)push('题型',title,'sprint/methods',cue+' '+how)
 }
 return {clean,data,view,returnLink,fromPage,mount,halt,settle,summary,action,syncPractice,search,status,changeQuestion}
})();
