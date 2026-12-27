'use strict';
const TYPES={single:'单选',multi:'多选',judge:'判断',blank:'填空',numeric:'数值',steps:'分步计算',proof:'证明',short:'简答'};
const DIFF=['','基础','标准','挑战'];
let session=null,resetSession=()=>{session=null}, filters={chapter:'',topic:'',level:'',type:''};
function attemptsMap(){
 let m=new Map;for(let a of state.attempts){if(!m.has(a.id))m.set(a.id,[]);m.get(a.id).push(a)}
 return m
}
// 仅记录题号与交互进度。题面从题库读取，导入文件不能注入内容。
function saveQuiz(){
 if(route==='sprint'){sprint.syncPractice();return}
 if(route!=='quiz'||!session?.list.length)return;
 const {list,index,revealed,result,self}=session;
 state.practice={list:list.map(x=>x.id),index,revealed,result:result?state.attempts.indexOf(result):-1,self,hash:location.hash,filters:{...filters}};
 save()
}
function savedQuiz(v=state.practice,s=state){
 if(!v||!Array.isArray(v.list)||!v.list.length||!Number.isInteger(v.index)||!v.list[v.index]||!v.list.every(id=>BANK.some(q=>q.id===id)||s.exams.length>0&&MOCK.some(q=>q.id===id)))return null;
 const list=v.list.map(byId),q=list[v.index],a=s.attempts[v.result];
 return {list,index:v.index,revealed:Math.max(0,Math.min(Number(v.revealed)||0,q.hints.length)),result:a?.id===q.id?a:null,self:!!(v.self&&manual(q)&&s.draft[q.id])}
}
function resumeLink(){
 const v=savedQuiz();if(!v)return '';
 return link('继续练习 · '+(v.index+1)+' / '+v.list.length,'quiz/resume','play','plain')
}
function allQuestionLinks(){
 return `<div class="row wrap exercisebar">${link('主线题 · '+goalsFor(0).length,'quiz/core','target','plain')}${link('错题本','wrong','bookmark','plain')}${link('训练记录','history','history','plain')}${resumeLink()}</div>`
}
function results(qs=BANK){
 const ids=new Set(qs.map(q=>q.id)),g=[...attemptsMap()].filter(([id])=>ids.has(id)).map(([id,a])=>a[0]);
 return {tried:g.length,acc:g.length?Math.round(g.filter(a=>a.ok).length/g.length*100)+'%':'—'}
}
function wrongIds(){return [...attemptsMap()].filter(([id,arr])=>!arr.at(-1).ok&&byId(id)).map(x=>x[0]).reverse()}
function numberValue(raw){
 if(typeof raw!=='string'&&typeof raw!=='number')return NaN;
 let t=String(raw).normalize('NFKC').replace(/[−–]/g,'-').replace(/⁄/g,'/').trim().replace(/\s*\/\s*/g,'/').replace(/\s+%$/,'%');
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:\/[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)?%?$/i.test(t))return NaN;
 const [n,d=1]=t.replace('%','').split('/').map(Number);
 return !d||!Number.isFinite(n)||!Number.isFinite(d)?NaN:n/d/(t.endsWith('%')?100:1)
}
const norm=x=>String(x).normalize('NFKC').toLowerCase().replace(/\s+/g,'');
function correctPart(p,v){
 if(v==null||String(v).trim()==='')return false;
 if(Array.isArray(p.answer))return p.answer.some(s=>norm(s)===norm(v));
 if(typeof p.answer==='string')return norm(v)===norm(p.answer);
 const n=numberValue(v);
 return Number.isFinite(n)&&Math.abs(n-p.answer)<=(p.tol??.001)+1e-12
}
const manual=q=>['short','proof'].includes(q.type);
function grade(q,answer={},rub=[]){
 let rate,checks=[];
 if(q.options){
 const a=new Set(answer.choices||[]);
 checks=q.options.map((v,i)=>q.answer.includes(i)===a.has(i));rate=+(checks.every(Boolean)&&q.answer.length===a.size)
 }else if(q.parts){
 checks=q.parts.map((p,j)=>correctPart(p,answer.vals?.[j]));
 rate=checks.filter(Boolean).length/checks.length
 }else{
 const total=q.rubric.reduce((a,r)=>a+r[1],0);
 checks=q.rubric.map((r,j)=>Math.min(r[1],Math.max(0,Number(rub[j])||0)));
 rate=checks.reduce((a,x)=>a+x,0)/total
 }
 return {rate,checks,ok:rate>=1-1e-9}
}
function answered(q,a){
 if(q.options)return !!a?.choices?.length;
 if(q.parts)return q.parts.every((p,i)=>String(a?.vals?.[i]??'').trim()!=='');
 return !!(a?.essay?.trim()||a?.paper)
}
function shuffled(a){let b=[...a];for(let j=b.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const qmeta=q=>tags([TYPES[q.type],DIFF[q.level],q.topic]);
const when=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function qsource(q){
 const s=REFS[q.source],pg=q.pos?.match(/(?:PDF\s*(?:第\s*)?|p\.\s*)(\d+)/i)?.[1]||(/^L\d+/.test(q.source)?q.pos?.match(/第\s*(\d+)/)?.[1]:0)||0;
 return `<div class="source-note">${ico('book-marked',15)}<span>${ref(q.source,s?.name||q.source,pg)} · ${esc(q.pos)} · ${esc(q.origin||'改编')}</span></div>`
}
function answerUI(q,a={},isTest=false,locked=false){
 const disable=locked?'disabled':'';
 const prompt=`<div class="prose question">${md(q.ask)}</div>`;
 if(q.options)return prompt+`<div class="answers">${q.options.map((o,i)=>`<label class="option"><input type="${q.type==='multi'?'checkbox':'radio'}" name="choice" value="${i}" ${a.choices?.includes(i)?'checked':''} ${disable}><b>${letters[i]}</b><div>${md(o)}</div></label>`).join('')}</div>`;
 if(q.parts)return prompt+`<div class="answers values">${q.type!=='blank'?'<small>可填小数、分数或百分数。请按题面指定的单位作答。</small>':''}
 ${q.parts.map((p,i)=>`<div class="valrow"><label for="p${i}">${md(p.label||'作答')}</label><div class="row wrap"><input class="numeric" autocomplete="off" data-p="${i}" id="p${i}" placeholder="${Array.isArray(p.answer)?'填写答案':'输入数值'}" value="${esc(a.vals?.[i])}" ${disable}>${!locked&&!isTest&&q.parts.length>1?btn('核对本步','part:'+i,'','plain'):''}<small class="partmsg" id="msg${i}"></small></div></div>`).join('')}</div>`;
 return prompt+`<textarea rows="7" id="essay" placeholder="写下推理过程，或在纸上独立完成后勾选下方选项。" ${disable}>${esc(a.essay)}</textarea><label class="row"><input id="paper" type="checkbox" ${a.paper?'checked':''} ${disable}>我已在纸上作答</label>`
}
function explanation(q,a={},rub=[],showGrade=true){
 const g=grade(q,a,rub);
 const answerTitle=q.options?'参考选项 '+q.answer.map(i=>letters[i]).join('、'):manual(q)?'参考解答':'逐步核对';
 return `<div class="feedback space">
 ${showGrade?`<div class="banner ${g.ok?'positive':'negative'}">${ico(g.ok?'check-circle-2':'circle-alert')}${g.ok?'回答正确':g.rate>0?'部分正确 · '+Math.round(g.rate*100)+'%':'本次未答对'}</div>`:''}
 <h3>${answerTitle}</h3>
 ${q.options?q.why.map((why,i)=>`<div class="optionwhy ${g.checks[i]?'':'mistake'}"><b>${letters[i]} · ${q.answer.includes(i)?'正确':'错误'}${a.choices?.includes(i)?'　已选':''}</b><div>${md(why)}</div></div>`).join(''):''}
 ${q.parts?q.parts.map((p,i)=>`<div class="partwhy"><b class="${g.checks[i]?'accent':'warning'}">${g.checks[i]?'✓':'×'} 第 ${i+1} 步</b>　参考值 ${esc(Array.isArray(p.answer)?p.answer[0]:+Number(p.answer).toPrecision(8))}${!g.checks[i]?md(p.feedback||'核对代入顺序与单位。'):''}</div>`).join(''):''}
 <div class="prose compact">${md(q.solution)}</div>${q.brief?`<div class="inset"><h3>考场写法</h3><div class="prose compact">${md(q.brief)}</div></div>`:''}
 ${link('回到第 '+q.chapter+' 章 · '+esc(chapter(q.chapter)?.sections[q.section]?.title||q.topic),toSection(q.chapter,q.section||0),'book-open','plain')}
 </div>`
}
function currentQ(){return session?.list[session.index]}
function filterSelect(key,title,items){
 return `<select data-filter="${key}" aria-label="${title}"><option value="">${title}</option>${items.map(([k,n])=>`<option value="${esc(k)}" ${String(k)===String(filters[key])?'selected':''}>${esc(n)}</option>`).join('')}</select>`
}
function chooseQs(){
 let f=filters;return BANK.filter(q=>Object.entries(f).every(([k,v])=>!v||String(q[k])===String(v)))
}
function queryBar(){
 let topics=[...new Set(BANK.filter(q=>!filters.chapter||q.chapter===+filters.chapter).map(q=>q.topic))];
 return `<div class="filters row wrap">${filterSelect('chapter','全部章节',COURSE.map(c=>[c.id,pad(c.id)+' '+c.title]))}
 ${filterSelect('topic','全部知识点',topics.map(t=>[t,t]))}${filterSelect('type','全部题型',Object.entries(TYPES))}${filterSelect('level','全部难度',DIFF.slice(1).map((t,i)=>[i+1,t]))}
 ${btn('清空','unfilter','rotate-ccw','plain')}</div>`
}
function quizPage(){
 let list,action=arg||'',title='在线题库';
 if(action==='chapter'&&chapter(part))filters={chapter:String(+part),type:'',level:'',topic:''};
 else if(action!=='filter')filters={chapter:'',type:'',level:'',topic:''};
 if(action==='mix'){list=shuffled(BANK).slice(0,12);title='混合练习'}
 else if(action==='core'){list=goalsFor([1,2,3].includes(+part)?+part:0);title=part?'第 '+Number(part)+' 天 · 主线练习':'主线练习'}
 else if(action==='key'&&chapter(part)){list=goals[+part][2].split(' ').map(byId);title='第 '+Number(part)+' 章 · 主线练习'}
 else if(action==='wrong'){list=wrongIds().map(byId);title='错题重练'}
 else if(action==='hints'){list=Object.keys(state.hints).filter(byId).map(byId);title='提示题重练'}
 else if(action==='q'&&byId(part)&&(!MOCK.includes(byId(part))||state.exams.length)){list=[byId(part)];title='单题练习'}
 else list=chooseQs();
 if(action==='wrong'&&!list.length)return wrongPage();
 session={list,index:0,revealed:0,result:null,self:false};
 const old=savedQuiz();
 if(action==='resume'&&old){session=old;list=old.list;title='继续练习'}
 if(action&&action!=='resume'&&old&&state.practice.hash===location.hash&&action!=='wrong'&&action!=='mix'&&action!=='filter'&&action!=='hints'&&!old.result&&old.list.map(q=>q.id).join()===list.map(q=>q.id).join())session=old;
 return head('专项训练',title,`题库共 ${BANK.length} 道练习，模考题单独保留。`,`<div class="row">${link('题源','sources','book-marked','ghost')}${route==='quiz'&&action?link('全部题目','quiz','list','ghost'):link('混合练习','quiz/mix','shuffle','primary')}</div>`)+
 (['','chapter','filter'].includes(action)?queryBar():'')+(!action?allQuestionLinks():'')+`<div id="workspaceQ">${list.length?practiceBody():blank('当前条件下没有题目','请改选章节、题型或难度。',btn('查看全部','unfilter','list'))}</div>`
}
const practiceDraft=()=>route==='sprint'?sprint.data().draft:state.draft;
function practiceBody(){
 const {index,list,result,revealed,self}=session,q=currentQ(),a=result?.raw||practiceDraft()[q.id]||{},history=state.attempts.filter(x=>x.id===q.id);
 return `<div class="qgrid"><div class="panel qmain">
 <div class="row between wrap"><div class="row wrap">${qmeta(q)}</div>${route==='sprint'?'':`<small>${q.id} · ${index+1} / ${list.length}</small>`}</div>
 <div id="ansbox">${answerUI(q,a,false,!!result||self)}</div>
 ${qsource(q)}
 ${revealed?`<div class="hints">${q.hints.slice(0,revealed).map((h,i)=>'<b>提示 '+(i+1)+'</b>'+md(h)).join('')}</div>`:''}
 ${result||self?explanation(q,a,result?.rub,!!result):''}
 ${self?`<div class="rubric"><h3>对照答案自评</h3>${q.rubric.map(([t,n],j)=>`<label class="row between"><span>${md(t)}</span><select data-rub="${j}" aria-label="得分点 ${j+1}">${Array.from({length:n+1},(_,i)=>`<option value="${i}">${i} / ${n} 分</option>`).join('')}</select></label>`).join('')}${btn('保存自评','score','check','primary')}</div>`:''}
 <div class="row between wrap qactions">${result?btn('重新作答','retry','rotate-ccw'):self?btn('返回作答','retry','arrow-left'):revealed<q.hints.length?btn('提示 '+(revealed+1)+' / '+q.hints.length,'hint','lightbulb'):'<small>已展开全部提示</small>'}
 <div class="row wrap">${index>0&&!self?btn('上一题','switch:'+(index-1)):''}
 ${!result&&!self?btn(manual(q)?'查看答案并自评':'提交答案','submit','check','primary'):''}
 ${!self&&index+1<list.length?btn('下一题','switch:'+(index+1),'arrow-right',result?'primary':'ghost'):result&&route!=='sprint'?link('练习记录','history','history','primary'):''}</div></div>
 ${route!=='sprint'&&!result&&!self?link('回顾知识点',toSection(q.chapter,q.section||0),'book-open','plain'):''}
 </div>
 <aside class="qside"><div class="panel"><h3>选题</h3><p class="muted">绿色为已掌握，橙色为待重练。</p>${numberGrid(list,index)}</div><div class="panel"><h3>本题记录</h3><p>已作答 ${history.length} 次${state.hints[q.id]?' · 用过提示':''}</p>${history.slice(-4).reverse().map(t=>`<small class="block">${when(t.time)}　${t.ok?'答对':'待巩固'}</small>`).join('')}${history.length?link('查看记录','history/'+q.id,'history','plain'):''}</div></aside></div>`
}
function numberGrid(list,i,exam=false){
 const m=attemptsMap(),l=state.live;
 return `<div class="qnums">${list.map((q,j)=>{
 let a=m.get(q.id)?.at(-1),style=exam?(l.flags.includes(q.id)?'miss':answered(q,l.answers[q.id])?'pass':''):(a?a.ok?'pass':'miss':'');
 return `<button class="${style} ${i===j?'pick':''}" data-act="${exam?'examgo':'switch'}:${j}" aria-label="第 ${j+1} 题">${j+1}</button>`
 }).join('')}</div>`
}
function readAnswer(q){
 if(q.options)return {choices:$$('#ansbox input:checked').map(el=>+el.value)};
 if(q.parts)return {vals:$$('#ansbox [data-p]').map(el=>el.value)};
 return {essay:$('#essay').value,paper:$('#paper').checked}
}
function bindAnswers(q,isTest){
 const box=$('#ansbox');if(!box)return;
 box.oninput=()=>{const a=readAnswer(q);if(isTest){
 if(!state.live)return;if(Date.now()>=state.live.end){endExam(true);go('review/'+(state.exams.length-1));return}state.live.answers[q.id]=a;$('#gridLive').innerHTML=numberGrid(MOCK,state.live.pos,true)
 }else{practiceDraft()[q.id]=a;saveQuiz();$$('.partmsg').forEach(el=>el.textContent='')}
 save()}
}
function redrawQ(up=false){
 saveQuiz();$('#workspaceQ').innerHTML=practiceBody();bindAnswers(currentQ(),false);if(route==='sprint')sprint.status();icons();if(up)$('#workspaceQ').scrollIntoView({block:'start'})
}
function record(q,raw,rub=[]){
 const g=grade(q,raw,rub);let result={...g,time:Date.now(),id:q.id,raw,rub,hint:session.revealed>0};session.result=result;session.self=false;
 state.attempts.push(result);delete practiceDraft()[q.id];save();renderNav();redrawQ();$('.feedback').scrollIntoView({block:'nearest'})
}
function historyPage(){
 const hist=state.attempts.filter(x=>!arg||arg===x.id).reverse();
 return head('学习数据','答题记录','展开任一次记录可核对当时的作答与解析。',link('返回练习','quiz','arrow-left'))+
 (hist.length?`<div class="stack">${hist.map((a,i)=>{let q=byId(a.id);return `<details class="panel hist" data-history="${state.attempts.indexOf(a)}"><summary><b class="${a.ok?'accent':'warning'}">${a.ok?'正确':'待巩固'}</b>　${a.id}　${esc(q.topic)} <small>${when(a.time)}${a.hint?' · 已提示':''}</small></summary><div class="history-detail"></div></details>`}).join('')}</div>`:blank('暂无作答记录','在练习中提交答案后，记录将出现在这里。'))
}
function wrongPage(){
 let wrong=wrongIds(),hint=Object.keys(state.hints);
 return head('专项训练','错题本','重练答对后自动移出待巩固列表。所有首次作答和提示记录都会保留。',link('全部记录','history','history'))+
 `<div class="row wrap filters">${wrong.length?link('重练错题 · '+wrong.length,'quiz/wrong','rotate-ccw','primary'):''}${hint.length?link('重练用过提示的题 · '+hint.length,'quiz/hints','lightbulb'):''}</div>`+
 (wrong.length?`<div class="panel">${wrong.map(id=>{let q=byId(id);return `<a class="chapterrow" href="#quiz/q/${id}"><span class="tag">${id}</span><div><strong>${esc(q.topic)}</strong><small>${TYPES[q.type]} · 第 ${q.chapter} 章 · 累计错误 ${state.attempts.filter(t=>t.id===id&&!t.ok).length} 次</small></div>${ico('arrow-right')}</a>`}).join('')}</div>`:blank('没有待重练的题','提交后答错的题和自评未满分的题会自动加入这里。',link('去做题','quiz','notebook-pen','primary')))
}
const examMinutes=90;
function examPage(){
 if(state.live){
  const l=state.live,i=l.pos,q=MOCK[i];
  return `<div class="examtop row between"><strong>期末模拟 · 第 ${i+1} / ${MOCK.length} 题</strong><div class="row clock">${ico('timer')}<b id="remain"></b></div>${btn('交卷','finish','send','primary')}</div>
  <div class="qgrid space"><div class="panel qmain">
  <div class="row between">${tags([TYPES[q.type],q.points+' 分'])}${btn(l.flags.includes(q.id)?'取消标记':'标记待查','examflag','flag','plain')}</div>
  <div id="ansbox">${answerUI(q,l.answers[q.id],true)}</div>
  <div class="row between wrap qactions">${i>0?btn('上一题','examgo:'+(i-1),'arrow-left'):'<span></span>'}${i<MOCK.length-1?btn('下一题','examgo:'+(i+1),'arrow-right','primary'):btn('核对进度并交卷','finish','send','primary')}</div></div>
  <aside class="qside"><div class="panel"><h3>答题卡</h3><p class="muted">绿色为已填答，橙色为待查。计时期间可切换题目。</p><div id="gridLive">${numberGrid(MOCK,i,true)}</div></div><div class="panel"><h3>作答须知</h3><p>多选题须全部选对。计算题按各步独立计分，允许使用草稿纸。</p><small>答案实时保存在本机，离开页面后继续计时。</small></div></aside></div>`
 }
 return head('考前自测','限时模拟考试','独立组卷 · 公开课程考题的中文改编。')+`<div class="panel examcover"><div class="kicker">本科机器学习　/　综合模拟卷 A</div><h2>用 90 分钟，检验三天的学习成果</h2>
 <div class="row wrap">${tags(['满分 100 分','16 道客观题','1 道综合计算题'])}</div>
 <p>准备好纸笔和计算器。先用 50 分钟完成客观题，给综合题留 30 分钟，最后 10 分钟检查易错条件。客观题每题 5 分，多选须完全选对，综合题共 20 分，按步骤给分。</p>
 <p>题型安排参考同济学生对选择题和大题的回忆，分值、时长由本站设定。开考后不提供提示，关闭页面仍继续计时，到时按已保存的答案交卷。复盘时可逐题核对出处与解法。</p>
 ${btn(state.exams.length?'再次作答同一套卷':'开始考试','begin','play','primary')}</div>
 ${state.exams.length?'<h2 class="space">历次模拟</h2><div class="panel">'+state.exams.map((e,j)=>`<a class="chapterrow" href="#review/${j}"><strong>${e.score} 分</strong><div>第 ${j+1} 次<small>${when(e.submitted)}</small></div>${ico('arrow-right')}</a>`).reverse().join('')+'</div>':''}`
}
function endExam(auto=false){
 let e=state.live;if(!e)return;
 e.score=0;e.submitted=Math.min(Date.now(),e.end);e.auto=auto;
 for(const q of MOCK){
 const raw=e.answers[q.id]||{},g=grade(q,raw);e.score+=q.points*g.rate;
 state.attempts.push({...g,raw,id:q.id,time:e.submitted,exam:state.exams.length,hint:false})
 }
 e.score=+e.score.toFixed(2);state.live=null;state.exams.push(e);save();clearInterval(tick)
}
function startTimer(){
 const update=()=>{
 const t=Math.ceil((state.live.end-Date.now())/1000);
 if(t<=0){endExam(true);go('review/'+(state.exams.length-1));return}
 $('#remain').textContent=pad(Math.floor(t/60))+':'+pad(t%60);
 $('#remain').classList.toggle('warning',t<600)
 };
 tick=setInterval(update,500);update()
}
function detailsHTML(q,raw,rub){
 let ans=q.options?raw?.choices?.map(i=>letters[i]).join('、'):q.parts?raw?.vals?.map((v,i)=>(i+1)+'. '+(v||'未答')).join('　'):raw?.essay||'纸笔作答';
 return `<div class="prose compact">${md(q.ask)}${q.options?q.options.map((t,i)=>'<div class="row"><b>'+letters[i]+'</b>'+md(t)+'</div>').join(''):q.parts?.map((p,i)=>md((i+1)+'）'+p.label)).join('')||''}</div><div class="youranswer">你的答案　${esc(ans||'未作答')}</div>
 ${manual(q)?q.rubric.map(([t,n],j)=>'<div>'+md(t)+'　'+Number(rub?.[j]||0)+' / '+n+' 分</div>').join(''):''}
 ${explanation(q,raw,rub)}${qsource(q)}${link('重练本题','quiz/q/'+q.id,'rotate-ccw','ghost')}`
}
function examReview(){
 const e=state.exams[+arg];if(!e)return examPage();
 return head('考后复盘','模拟卷 A · '+e.score+' 分',(e.auto?'到时交卷':'主动交卷')+'　'+when(e.submitted)+'　用时 '+Math.ceil((e.submitted-e.start)/60000)+' 分钟',link('复习错题','wrong','list-checks','primary'))+`<div class="stack">${MOCK.map((q,i)=>{
 const g=grade(q,e.answers[q.id]),m=Math.round(g.rate*q.points*100)/100;
 return `<details class="hist panel" data-exam="${i}"><summary><b class="${g.ok?'accent':'warning'}">${m} / ${q.points} 分</b>　${i+1}. ${esc(q.topic)}　<small>${TYPES[q.type]}${e.flags.includes(q.id)?' · 标记待查':''}</small></summary><div class="history-detail"></div></details>`
 }).join('')}</div>`
}
function practiceAction(act,v,w,b){
 const q=currentQ(),e=state.live;
 if(e&&e.end<=Date.now()){endExam(true);go('review/'+(state.exams.length-1));return}
 switch(act){
 case 'unfilter':go('quiz');break;
 case 'switch':if(route==='sprint'){sprint.changeQuestion(+v);break}Object.assign(session,{index:+v,result:null,revealed:0,self:false});redrawQ(true);break;
 case 'hint':session.revealed++;state.hints[q.id]=true;save();redrawQ();$('.hints').scrollIntoView({block:'nearest'});break;
 case 'submit':{
 let a=readAnswer(q);if(!answered(q,a)){notice('还有未完成的作答。');break}
 if(manual(q)){practiceDraft()[q.id]=a;session.self=true;save();redrawQ();$('.feedback').scrollIntoView({block:'start'})}
 else record(q,a);break}
 case 'score':record(q,practiceDraft()[q.id],$$('[data-rub]').map(el=>+el.value));break;
 case 'retry':if(!session.self){delete practiceDraft()[q.id];save()}Object.assign(session,{result:null,revealed:0,self:false});redrawQ(true);break;
 case 'part':{saveQuiz();
 const x=$('#p'+v).value,p=q.parts[+v],m=$('#msg'+v);
 if(!x.trim()){notice('请先填写这一步的结果。');break}
 const ok=correctPart(p,x);m.className='partmsg '+(ok?'accent':'warning');m.innerHTML=ok?'本步正确':md(p.feedback||'请检查代入的值。');break}
 case 'begin':if(!e&&MOCK.length){const now=Date.now();state.live={start:now,end:now+60000*examMinutes,flags:[],answers:{},pos:0};save();go('exam')}break;
 case 'examgo':if(e){e.pos=+v;save();render()}break;
 case 'examflag':if(e){
 const id=MOCK[e.pos].id;
 if(e.flags.includes(id))e.flags=e.flags.filter(x=>x!==id);else e.flags.push(id);save();render()
 }break;
 case 'finish':if(e){
 let nums=MOCK.map((m,j)=>answered(m,e.answers[m.id])?0:j+1).filter(Boolean);
 modal(modalHead('确认交卷')+`<p>${nums.length?'尚未填完第 '+nums.join('、')+' 题。':'所有题目均已填写。'}共有 ${e.flags.length} 题标为待查。交卷后将生成成绩及逐题解析。</p><div class="row space">${btn('继续检查','close') }${btn('确认交卷','end','check','primary')}</div>`)
 }break;
 case 'end':if(e){endExam();go('review/'+(state.exams.length-1))}break;
 }
}
function setupPractice(){
 if(state.live&&Date.now()>=state.live.end){endExam(true);if(route==='exam'){go('review/'+(state.exams.length-1));return}notice('模考已到时交卷，请到模拟考试查看结果。')}
 if(route==='quiz'){
 $$('[data-filter]').forEach(el=>el.onchange=()=>{filters[el.dataset.filter]=el.value;if(el.dataset.filter==='chapter')filters.topic='';go('quiz/filter')});
 if(currentQ()){bindAnswers(currentQ(),false);if(arg&&arg!=='filter'&&arg!=='resume')saveQuiz()}
 }
 if(state.live&&$('#remain')){bindAnswers(MOCK[state.live.pos],true);startTimer()}
 else if(state.live){tick=setInterval(()=>{if(state.live&&Date.now()>=state.live.end){endExam(true);renderNav();icons();notice('模拟考试已自动交卷，可到模拟考试查看成绩。')}},1000)}
 $$('.hist').forEach(el=>el.ontoggle=()=>{
 const d=el.querySelector('.history-detail');if(!el.open||d.innerHTML)return;
 const a=state.attempts[el.dataset.history],q=a?byId(a.id):MOCK[el.dataset.exam];
 d.innerHTML=detailsHTML(q,a?a.raw:state.exams[+arg].answers[q.id],a?.rub);icons()
 })
}
function sourcesPage(){
 const qs=state.exams.length?[...BANK,...MOCK]:BANK;
 return head('证据与出处','题目来源','同济课程资料、平行课程、外校公开习题与原创题分别标注。点击编号可进入题目，模考来源在交卷后展示。',link('返回题库','quiz','arrow-left'))+`<div class="stack">${[...new Set(qs.map(x=>x.source))].map(k=>{
 let s=REFS[k]||{},list=qs.filter(q=>q.source===k);
 return `<div class="panel srcrow"><h3>${ref(k)}　<small>${list.length} 题</small></h3><p class="muted">${esc(s.note||'')}</p>
 ${list.map(q=>`<a class="srcentry" href="#quiz/q/${q.id}"><b>${q.id}</b><span>${esc(q.topic)} · ${esc(q.pos)}</span><small>${esc(q.origin)}</small></a>`).join('')}</div>`
 }).join('')}</div>`
}
