'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'), ico=(n,z=18)=>`<i data-lucide="${n}" width="${z}" height="${z}" aria-hidden="true"></i>`;
function icons(){lucide.createIcons({attrs:{'stroke-width':1.75}})}
const btn=(s,act,i='',cls='ghost')=>`<button class="${cls}" data-act="${act}">${i?ico(i,16):''}${s}</button>`;
const link=(s,to,i='',cls='ghost')=>`<a href="#${to}" class="${cls}">${i?ico(i,16):''}${s}</a>`;
const mini=(title,n,act)=>`<button type="button" class="square" title="${title}" aria-label="${title}" data-act="${act}">${ico(n,19)}</button>`;
const tags=arr=>arr.map(x=>`<span class="tag">${esc(x)}</span>`).join('');
const chapter=n=>COURSE.find(c=>c.id===+n), bankFor=n=>BANK.filter(q=>q.chapter===+n), byId=id=>BANK.find(q=>q.id===id)||MOCK.find(q=>q.id===id);
const DAY=['建模与评价','树、网络与间隔','概率与集成'];
const day=n=>Math.ceil(n/8),daily=i=>COURSE.filter(c=>day(c.id)===+i),mins=cs=>cs.reduce((a,c)=>a+c.minutes,0);
const duration=m=>m<60?m+' 分钟':Math.floor(m/60)+' 小时'+(m%60?' '+m%60+' 分':'');
const toSection=(c,j=0)=>'read/'+c+'/'+j;
const refText=k=>REFS[k]?.name||k;
function ref(k,txt='',p=0){
 const s=REFS[k];if(!s)return esc(txt||k);
 const u=s.url;
 return u?`<a class="ref" href="${esc(u)}${p && /\.pdf$/i.test(u) && !u.includes('github.com/')?'#page='+p:''}" target="_blank" rel="noopener">${esc(txt||s.name)} ${ico('arrow-up-right',13)}</a>`:esc(txt||s.name)
}
function math(tex,display=false){
 try{return katex.renderToString(tex.trim(),{throwOnError:true,displayMode:display,trust:false,strict:'ignore',output:'htmlAndMathml'})}
 catch(e){console.warn('KaTeX',tex,e.message);return `<code class="matherr">${esc(tex)}</code>`}
}
function md(text){
 const eqs=[];
 let r=String(text||'').replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g,(_,d,i)=>{eqs.push(math(d||i,d!==undefined));return 'ZXQEQ'+(eqs.length-1)+'QXZ'});
 return marked.parse(r,{gfm:true}).replace(/ZXQEQ(\d+)QXZ/g,(_,i)=>eqs[+i]).replaceAll('<table>','<div class="table-scroll"><table>').replaceAll('</table>','</table></div>')
}
function initData(){return {version:1,last:1,memory:{},place:{},done:[],seen:{},attempts:[],hints:{},draft:{},flags:[],exams:[],live:null,notes:{},size:18,elapsed:0}}
const KEY='tongji-ml-study-1';
function loadData(){try{return Object.assign(initData(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return initData()}}
let state=loadData(),fail=false,route='',arg='',part='',tick=null,noticeTimer,drawers,homeDay=0,lastScroll,sTimer;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));fail=false}catch{if(!fail)notice('浏览器未能持久保存，请到学习数据导出备份。');fail=true}}
function notice(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),3000)}
function modal(content,wide=false){
 const d=$('#pop');d.className=wide?'wide':'';d.innerHTML=content;if(!d.open)d.showModal();icons()
}
const modalHead=s=>`<div class="row between"><h2>${s}</h2>${mini('关闭','x','close')}</div>`;
function go(path){if(location.hash==='#'+path)render();else location.hash=path}
function night(){return document.documentElement.dataset.theme==='dark'}
function cur(){return state.done.includes(state.last)?(COURSE.find(c=>!state.done.includes(c.id))||chapter(state.last)):chapter(state.last)||COURSE[0]}
const chapterNames=()=>COURSE.map(c=>`<option value="${c.id}">${pad(c.id)} · ${esc(c.title)}</option>`).join('');
const navGroups=[
 ['学习',[['home','学习首页','house'],['sprint','三小时速成','timer'],['plan','三天计划','calendar-days'],['course','课程目录','book-open'],['map','知识图谱','workflow'],['labs','交互实验','flask-conical'],['videos','视频讲解','circle-play']]],
 ['练习',[['quiz','在线题库','notebook-pen'],['wrong','错题本','bookmark-check'],['exam','模拟考试','timer']]],
 ['复习',[['formula','公式速查','square-function'],['terms','术语索引','library-big'],['recap','考前回顾','scan-line'],['evidence','考点对照','files']]]];
const titles={...Object.fromEntries(navGroups.flatMap(g=>g[1]).map(x=>x.slice(0,2))),data:'学习数据',read:'章节阅读',lab:'交互实验',sources:'题目来源',history:'答题记录',review:'模拟考试复盘',list:'闭卷自查'};
function renderNav(){
 const active=({read:'course',lab:'labs',list:'recap',history:'data',review:'exam'})[route]||route;
 $('#nav').innerHTML=`<a class="brand" href="#home"><img src="mark.svg" alt=""><span>机器学习<small>期末自习室</small></span></a>
 <div class="navinner">${navGroups.map(([h,items])=>`<div class="group"><div class="caption">${h}</div>${items.map(([k,s,i])=>`<a href="#${k}" ${active===k?'aria-current="page"':''}>${ico(i,18)}${s}${k==='wrong'&&wrongIds().length?'<b class="count">'+wrongIds().length+'</b>':''}</a>`).join('')}</div>`).join('')}</div>
 <div class="navfoot"><a href="#data" ${active==='data'?'aria-current="page"':''}>${ico('chart-no-axes-column',18)}学习数据${ico('chevron-right',15)}</a>
 <a href="/">${ico('arrow-left',18)}返回博客</a></div>`;
 $('#top').innerHTML=`<div class="row crumb">${mini('显示或收起导航','panel-left','menu')}<span class="vline"></span>${sprint.returnLink()||(route==='read'?'<a href="#course">课程目录</a><span class="divider">/</span><span class="current-page">'+pad(arg)+' · '+esc(chapter(arg)?.title)+'</span>':titles[route]||titles.home)}</div>
 <div class="row utilities">${state.live&&route!=='exam'?'<a class="examtag" href="#exam">续考</a>':''}<button class="search-button" data-act="search" aria-label="搜索站内内容">${ico('search',16)}<span>搜索课程、公式、题目</span><kbd>Ctrl K</kbd></button>${mini(night()?'浅色模式':'深色模式',night()?'sun':'moon','theme') }${mini('学习偏好与备份','settings-2','settings')}</div>`
}
function heroArt(){
 const h=(x,y)=>Math.exp(-((x-.28)**2/.065+(y-.51)**2/.092))*.95+Math.exp(-((x-.74)**2/.055+(y-.38)**2/.041))*.57+Math.exp(-((x-.70)**2/.026+(y-.9)**2/.03))*.28;
 function point(x,y,z=0){return [(320+(x-y)*304).toFixed(2),(75+125*(x+y)-149*h(x,y)-z).toFixed(2)]}
 let graph='',lines='',dots='';
 for(let j=0;j<=42;j++){
  const v=j/42,curve=(k,d)=>Array.from({length:86},(_,i)=>d?point(k,i/85):point(i/85,k));
  const st=curve(v,0);
  if(j<42)graph+=`<path d="M${st.join('L')}L${curve(v+1/42,0).reverse().join('L')}Z" fill="url(#surface)" fill-opacity=".88"/>`;
  lines+=`<path d="M${st.join('L')}" /><path d="M${curve(v,1).join('L')}" />`
 }
 const trail=Array.from({length:101},(_,i)=>{let t=i/100;return point(.245+.325*t,.52+.22*t-.027*Math.sin(7*t),3)});
 for(let i of [0,22,39,54,69,85,100]){
  const [x,y]=trail[i];dots+=`<circle cx="${x}" cy="${y}" r="${i===100?6:4.1}" fill="#e57939" stroke="#fff7e4" stroke-width="1.7"/>`
 }
 return `<svg viewBox="0 0 645 310" class="heroart" aria-hidden="true" fill="none">
 <defs><linearGradient id="surface" x1="0" x2=".35" y1="0" y2="1"><stop stop-color="#bbddce"/><stop offset="1" stop-color="#6faa99" stop-opacity=".18"/></linearGradient>
 <pattern id="dotgrid" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#41846f" opacity=".25"/></pattern>
 <linearGradient id="landfade"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".20" stop-color="white"/><stop offset=".94" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity=".3"/></linearGradient><mask id="landmask"><rect width="650" height="330" fill="url(#landfade)"/></mask></defs>
 <g mask="url(#landmask)"><rect width="645" height="320" fill="url(#dotgrid)"/>
 <g stroke="#689986" stroke-dasharray="4 5" stroke-width="1" opacity=".72"><path d="M237 29V259L538 126M237 259L68 181M434 85V245"/></g>
 ${graph}<g stroke="#36826e" stroke-width=".85" opacity=".65">${lines}</g><path d="M${trail.join('L')}" stroke="#d4763f" stroke-width="2.5"/>${dots}
 <g fill="#426f60" font-family="Georgia" font-size="17" font-style="italic"><text x="140" y="48">J(θ)</text><text x="518" y="85">θ₁</text><text x="510" y="265">θ₂</text></g></g></svg>`
}
function head(k,title,sub='',tools=''){return `<div class="pagehead"><div><div class="kicker">${k}</div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>${tools}</div>`}
function chapterRow(c,running=false){
 let done=state.done.includes(c.id),on=running&&!done;
 return `<a class="chapterrow ${on?'ongoing':''}" href="#${toSection(c.id,state.place[c.id]||0)}">
 <span class="ord ${done?'checked':''}">${done?ico('check',16):pad(c.id)}</span>
 <div><strong>${esc(c.title)}</strong><small>${esc(c.summary)}</small></div><span class="min">${c.minutes} 分钟</span>${ico(on?'circle-play':'chevron-right',on?20:16)}</a>`
}
function dayTabs(d){return `<div class="segments">${[1,2,3].map(n=>btn('第 '+n+' 天','day:'+n,'',d===n?'active':'')).join('')}</div>`}
function donut(value,label){return `<div class="donut" style="--degree:${value*3.6}deg"><div><b>${value}<small>%</small></b><span>${label}</span></div></div>`}
function home(){
 const c=cur(),num=state.done.length,percent=Math.round(num/COURSE.length*100),d=homeDay||day(c.id),stats=results(),started=Object.keys(state.seen).length>0;
 return `<section class="hero">${heroArt()}<div class="herocopy"><div class="eyebrow"><b></b>同济大学 <em></em> 100237</div>
 <h1>机器学习期末速成</h1>
 <div class="facts"><span>${ico('book-open',16)}${COURSE.length} 章课程</span><i></i><span>${ico('pencil',16)}${BANK.length} 道练习</span><i></i><span>${ico('flask-conical',16)}${labList().length} 个实验</span></div>
 <div class="row">${link('三小时速成'+ico('arrow-right',17),'sprint','','primary')}${link(started?'继续精读':'三天精读',toSection(c.id,state.place[c.id]||0),'book-open','ghost soft')}</div></div></section>
 ${sprint.data().last?sprint.summary():''}
 <div class="homegrid">
 <div class="homechapters"><div class="row between wrap heading"><h2>三天精读</h2><div class="row">${link('三天计划','plan','calendar-days','plain')}${link('全部课程'+ico('arrow-up-right',15),'course','','plain')}</div></div>
 <div class="panel routebox"><div class="routetop">${dayTabs(d)}<span class="muted">${duration(mins(daily(d)))}</span></div>
 <h3>${DAY[d-1]}</h3>${daily(d).map(x=>chapterRow(x,x===c)).join('')}</div></div>
 <div class="rightcol"><div class="row between heading"><h2>学习进度</h2>${link('详情'+ico('chevron-right',14),'data','','plain')}</div>
 <div class="panel progresscard"><div class="row">${donut(percent,'课程进度')}<div class="progtxt"><span>已完成章节</span><b>${num} <small>/ ${COURSE.length} 章</small></b><div class="muted">${Object.keys(state.seen).length?'已学习 '+Object.keys(state.seen).length+' 章':'从第一章开始'}</div></div></div>
 <div class="twostats"><div><span>已练题数</span><b>${stats.tried}<small> / ${BANK.length}</small></b></div><div><span>首次正确率</span><b>${stats.acc}</b></div></div></div>
 <div class="heading row between"><h2>专项训练</h2></div>
 <div class="panel shortlinks">${[['labs','交互实验','18 个算法实验','chart-spline'],['videos','视频讲解','每章两段 · 可按时长筛选','circle-play'],['quiz','混合练习','跨章节随机抽题','shuffle'],['wrong','错题重练',wrongIds().length+' 道待巩固','bookmark'],['exam','限时模考','90 分钟 · 100 分','timer']].map(([r,t,d,i])=>`<a href="#${r==='quiz'?'quiz/mix':r}"><span class="tile">${ico(i,20)}</span><div><strong>${t}</strong><small>${d}</small></div>${ico('chevron-right',16)}</a>`).join('')}</div>
 <div class="homehint">${ico('keyboard',16)}按 Ctrl K 搜索知识点和习题</div></div></div>`
}

function plan(){
 return head('学习路线','三天学习计划',`三天预计共需 ${duration(mins(COURSE)+150)}。各章的计划用时包含主线练习，视频、补充推导和休息时间另计。`,link('查看依赖','map','workflow'))+
 `<div class="stack">${DAY.map((n,i)=>{
 const d=i+1,cs=daily(d),r=cs.filter(c=>state.done.includes(c.id)).length;
 return `<section class="panel daypanel"><div class="row between wrap"><div><div class="kicker">DAY 0${d} · ${duration(mins(cs)+[15,15,120][i])}</div><h2>${n}</h2></div>
 ${link(r===cs.length?'回顾当天':'进入学习',toSection((cs.find(c=>!state.done.includes(c.id))||cs[0]).id),'arrow-right','primary')}</div>
 <p>${['先把损失写成参数的函数，再决定怎样优化。最后用验证集和分类指标检查模型。','抓住三个问题。树按什么准则分支，梯度怎样穿过网络，分类间隔为什么能写成一个约束问题。','把概率、树与聚类放到同一套计算习惯中。先写清分母、权重和距离，再代入数据。'][i]}</p>
 <div class="bar"><b style="width:${100*r/cs.length}%"></b></div>
 <div class="studyblocks">${[0,1,2].map((_,j)=>{let sub=cs.slice([0,3,6][j],[3,6,8][j]);return `<div><div class="kicker">${['上午','下午','晚上'][j]} · ${duration(mins(sub))}</div>
 ${sub.map(c=>`<a href="#read/${c.id}"><span>${pad(c.id)}</span>${esc(c.title)}${state.done.includes(c.id)?ico('check',15):''}</a>`).join('')}</div>`}).join('')}</div>
 ${goalPlan(d)}<div class="row between wrap inset"><div>${['最后 15 分钟，你可以合上教材，写出一个分类模型的预测公式、训练目标、验证方法和评估指标。','最后 15 分钟，你可以用餐厅的样本表选出第一条分支，再用链式法则算一次权重梯度。','模拟考试限时 90 分钟。考试结束后，你还有 30 分钟核对错题并补写解法。'][i]}</div>${link(i===2?'进入模拟':'回顾要点',i===2?'exam':'recap/'+d,'chevron-right','plain')}</div></section>`}).join('')}</div>`
}
function course(){
 return head('课程目录','全部课程','你可以按章节顺序学习，也可以从一道具体问题开始。',link('知识图谱','map','workflow'))+
 `<div class="stack">${DAY.map((t,i)=>`<section class="panel"><div class="kicker">DAY 0${i+1} · ${duration(mins(daily(i+1)))}</div><h2>${t}</h2>${daily(i+1).map(c=>chapterRow(c,c===cur())).join('')}</section>`).join('')}</div>`
}
function dependencyGraph(){
 let selected=chapter(arg)||cur(),need=new Set();
 function walk(id){if(!need.has(id)){need.add(id);chapter(id)?.requires.forEach(walk)}}
 walk(selected.id);
 let sub=COURSE.filter(c=>c.requires.includes(selected.id)),node=(c)=>`<a class="gnode ${need.has(c.id)?'needed':''} ${c===selected?'chosen':''}" href="#map/${c.id}"><span>${pad(c.id)}</span>${esc(c.title)}${state.done.includes(c.id)?ico('check',15):''}</a>`;
 const req=selected.requires.map(chapter).filter(Boolean);
 return head('先修关系','知识图谱','中间一栏显示你选中的章节。它的左侧是直接先修章节，右侧是会用到本章知识的章节。下方着色的节点包含全部先修章节。')+`<div class="panel graph">
 <div><h3>直接先修</h3>${req.map(node).join('')||'<p>从这里开始，无需机器学习基础。</p>'}</div>${ico('arrow-right',21)}
 <div><h3>当前章节</h3>${node(selected)}<p>${esc(selected.summary)}</p>${link('进入正文','read/'+selected.id,'book-open','plain')}</div>${ico('arrow-right',21)}
 <div><h3>直接应用</h3>${sub.map(node).join('')||'<p>适合综合复习与练习。</p>'}</div></div>
 <div class="grid3 space">${DAY.map((t,i)=>`<section class="panel"><div class="kicker">DAY 0${i+1}</div><h3>${t}</h3>${daily(i+1).map(node).join('')}</section>`).join('')}</div>`
}
function chapterSource(c){
 return c.pages.split(/(?=L\d+\s)/).map(p=>{const m=p.match(/L(\d+)\s*(\d+)/);return m?ref('L'+m[1],p.replace('·','').trim(),m[2]):esc(p)}).join(' ')
}
function glossaryLinks(c){
 const known=COURSE.filter(x=>x.id<=c.id).flatMap(x=>x.terms.map(([t,,j],n)=>[t.split(/[（(，、]/)[0].trim(),x.id,n,j])).filter(a=>a[0].length>=2).sort((a,b)=>b[0].length-a[0].length);
 for(const block of $$('.textsec')){
  let terms=known.filter(t=>t[1]<c.id||t[3]<=+block.dataset.section),seen=new Set();
  const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);let nd,nodes=[];
  while(nd=walker.nextNode())if(!nd.parentElement.closest('.katex,.lab,button,a,pre,code,h2,summary,table'))nodes.push(nd);
  for(let t of nodes){
   if(seen.size>=6)break;
   const x=t.textContent, term=terms.find(a=>!seen.has(a[0])&&x.includes(a[0]));if(!term)continue;
   let at=x.indexOf(term[0]),b=document.createElement('button');b.className='term-link';b.textContent=term[0];b.dataset.act='term:'+term[1]+':'+term[2];seen.add(term[0]);t.replaceWith(x.slice(0,at),b,x.slice(at+term[0].length))
  }
 }
}
// 第 2 章的行内试算保留每位队员的误差，计算用十分之一题作单位。
function attachMeanExample(c){
 const j=c.sections.findIndex(s=>s.extra?.demo==='mean');
 if(j<0)return;
 const detail=$('#sec'+j+' details.expand'),body=detail.querySelector('.prose');
 const example=document.createElement('figure');
 example.className='mean-example';
 example.innerHTML=`<figcaption>三名学生在程序设计模拟赛中分别通过了 2、2、8 题。如果教练把三人的预测成绩都从 2 题改为 3 题，绝对误差之和与平方误差之和各会怎样变化？</figcaption>
 <div class="mean-controls">
 <label for="guess">预测 <output id="estimate" for="guess"></output> 题</label>
 <div>${[2,3,4,5].map(a=>`<button type="button" data-guess="${a}">${a} 题</button>`).join('')}</div></div>
 <input type="range" id="guess" min="0" max="10" step="0.1" value="2" aria-describedby="mean-guide">
 <div id="mean-guide"><span>0</span><span><i></i>实际题数　<b></b>预测题数</span><span>10</span></div>
 <div class="mean-rows" role="table" aria-label="三名参赛学生的模拟赛成绩预测误差">
 <div role="row"><span role="columnheader">参赛者</span><span role="columnheader">通过题数</span><span role="columnheader">绝对误差</span><span role="columnheader">误差平方</span></div>
 ${[2,2,8].map((y,i)=>`<div role="row" data-actual="${y}"><span role="rowheader">${'甲乙丙'[i]} · ${y} 题</span><span role="cell" class="dist" style="--actual:${y*10}%"><i></i></span><span role="cell"></span><span role="cell"></span></div>`).join('')}
 <div role="row" class="mean-total"><span role="rowheader">合计</span><span role="cell"></span><span id="abs-cost" role="cell"></span><span id="sq-cost" role="cell"></span></div></div>
 <div id="mean-result" aria-live="polite" aria-atomic="true"></div>`;
 const after=body.querySelector('.table-scroll')?.nextElementSibling;
 if(after)after.after(example);else body.append(example);
 const slider=$('#guess'),rows=Array.from(example.querySelectorAll('[data-actual]'));
 function update(){
  const a=Math.round(+slider.value*10),n=a/10;
  $('#estimate').textContent=n;slider.setAttribute('aria-valuetext',n+' 题');
  example.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.guess===n));
  let abs=0,sq=0;
  for(const row of rows){
   const y=+row.dataset.actual,d=Math.abs(a-y*10);
   row.style.setProperty('--guess',a+'%');
   row.children[1].setAttribute('aria-label',`实际 ${y} 题，预测 ${n} 题`);
   row.children[2].textContent=d/10;row.children[3].textContent=d*d/100;
   abs+=d;sq+=d*d;
  }
  $('#abs-cost').textContent=abs/10;$('#sq-cost').textContent=sq/100;
  const diff=(v,u)=>v===0?'不变':(v>0?'增加 ':'减少 ')+Math.abs(v)/u;
  $('#mean-result').textContent=a===20?'教练预测每人通过 2 题时，甲和乙的预测完全正确。丙实际通过了 8 题，教练少估了 6 题。':
    `与预测 2 题时相比，绝对误差之和${diff(abs-60,10)}，平方误差之和${diff(sq-3600,100)}。`;
 }
 slider.oninput=update;
 example.querySelectorAll('button').forEach(b=>b.onclick=()=>{slider.value=b.dataset.guess;update()});
 update();
 if(part==='mean')detail.open=true;
}
function attachBudgetExample(c){
 const j=c.sections.findIndex(s=>s.extra?.demo==='budget');
 if(j<0)return;
 const panel=$('#sec'+j+' details.expand'),body=panel.querySelector('.prose');
 const box=document.createElement('figure');
 box.className='budget-example';
 const fields=[
  ['days','赛前统计天数有几种选择',1,10,10,'种'],
  ['caps','每日计时上限有几种选择',1,10,10,'种'],
  ['folds','每组设置做几折验证',2,12,3,'折'],
  ['cost','模型每次训练耗时',1,10,2,'分钟']
 ];
 box.innerHTML=`<figcaption>模型根据赛前练习时长预测学生的比赛成绩。教练要同时选择统计最近几天、每天最多计入几小时。若他改用五折交叉验证，一小时还够比较 10 种组合吗？</figcaption>
 <div class="budget-settings">${fields.map(([id,label,low,high,val])=>`<label><span>${label}<output id="out-${id}" for="tr-${id}"></output></span><input type="range" id="tr-${id}" min="${low}" max="${high}" step="1" value="${val}"></label>`).join('')}</div>
 <div class="row between wrap"><label class="refit"><input type="checkbox" id="tr-refit">教练还要在一小时内训练最终模型</label>
 <button type="button" id="tr-reset">恢复例题设置</button></div>
 <div id="budget-result" aria-live="polite" aria-atomic="true"></div>`;
 const pivot=Array.from(body.children).find(p=>p.textContent.includes('58 分钟'));
 if(pivot)pivot.after(box);else body.append(box);
 function update(){
  const [a,b,k,t]=fields.map(([id,,,,,unit])=>{
   const el=$('#tr-'+id),value=el.value+' '+unit;
   $('#out-'+id).textContent=value;el.setAttribute('aria-valuetext',value);return +el.value
  });
  const extra=+$('#tr-refit').checked,m=a*b,full=m*k+extra,limit=60-t*extra;
  const n=Math.min(m,Math.floor(limit/(k*t))),time=n*k*t+t*extra;
  const reserve=extra?`最终训练需要 ${t} 分钟，所以教练还有 ${limit} 分钟比较方案。`:'教练可以把 60 分钟全部用于比较。';
  const finish=n>0?`电脑实际需要训练 ${n} × ${k}${extra?' + 1':''} = ${n*k+extra} 次，共用 ${time} 分钟。`:
   '时间连一组完整的交叉验证都不够，教练无法按这套计划选出最终模型。';
  $('#budget-result').innerHTML=`<div>统计天数和每天的计时上限共有 ${a} × ${b} = <b id="tr-pairs">${m}</b> 种组合。每种组合需要训练模型 ${k} 次，耗时 ${k*t} 分钟。</div>
  <div>如果教练要比较全部组合${extra?'并训练最终模型':''}，电脑就要训练 ${m} × ${k}${extra?' + 1':''} = <b id="tr-full">${full}</b> 次，共需 <b id="tr-total">${full*t}</b> 分钟。</div>
  <div>${reserve}他最多能完成 <b id="tr-limit">${n}</b> 组验证。${finish}</div>`;
 }
 box.addEventListener('input',update);
 $('#tr-reset').onclick=()=>{for(const [id] of fields){const slider=$('#tr-'+id);slider.value=slider.defaultValue}$('#tr-refit').checked=false;update()};
 update();
 if(part==='budget')panel.open=true;
}
function videoRow(v,showLesson=false){
 const partNo=new URL(v.url).searchParams.get('p');
 const tags=[videoSite(v),v.author,partNo?'第 '+partNo+' 集':'',v.lang,v.duration.includes('–')?'选段 '+v.duration:v.duration].filter(Boolean);
 return `<div class="video-row"><a class="watch" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" title="${esc(v.original)}">
 ${ico('circle-play',21)}<span>${esc(v.title)} ${ico('arrow-up-right',15)}</span></a>
 <div class="watch-meta">${tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>
 <p>${esc(v.why)}</p>
 ${showLesson?link('回到 '+pad(v.c)+'.'+(v.s+1)+'　'+esc(chapter(v.c).sections[v.s].title),toSection(v.c,v.s),'book-open','plain watch-back'):''}</div>`
}
function sectionVideo(i,j){
 const videos=VIDEOS.filter(v=>v.c===i&&v.s===j);
 if(!videos.length)return '';
 return `<aside class="video-inline" aria-label="本节视频讲解"><div class="video-kicker">选看视频 · 需联网</div>${videos.map(v=>videoRow(v)).join('')}</aside>`
}
const videoSite=v=>new URL(v.url).hostname.endsWith('bilibili.com')?'B 站':'YouTube';
function videosPage(){
 return head('学习资料','视频讲解','每段视频都对应一节课文。你可以先读视频下方的问题，再到原站观看。视频需要联网，三天计划的用时不包含选看视频。',link('课程目录','course','book-open','ghost'))+
 `<div class="watch-filters"><select id="watchChapter" aria-label="视频所属章节"><option value="">全部章节</option>${chapterNames()}</select>
 <select id="watchTime" aria-label="视频长度"><option value="">全部时长</option><option value="600">10 分钟以内</option><option value="900">15 分钟以内</option></select>
 <select id="watchPlatform" aria-label="视频平台"><option value="">全部平台</option><option>B 站</option><option>YouTube</option></select>
 <input type="search" id="watchQuery" placeholder="搜索讲者、算法或考点" aria-label="搜索视频">
 <button class="ghost" data-act="clearVideos">清除筛选</button></div><div id="videoResults"></div>`
}
function showVideos(){
 const chapterNo=+$('#watchChapter').value,limit=+$('#watchTime').value,query=$('#watchQuery').value.trim().toLowerCase();
 const host=$('#watchPlatform').value;
 const results=VIDEOS.filter(v=>(!host||videoSite(v)===host)&&(!chapterNo||chapterNo===v.c)&&(!limit||v.seconds<=limit)&&[v.title,v.author,v.original,videoSite(v),v.lang,v.why,chapter(v.c).title,chapter(v.c).sections[v.s].title].join(' ').toLowerCase().includes(query));
 const rows=COURSE.map(c=>[c,results.filter(v=>v.c===c.id)]).filter(([,a])=>a.length);
 const durationText=results.length?' · 共约 '+duration(Math.ceil(results.reduce((n,v)=>n+v.seconds,0)/60)):'';
 $('#videoResults').innerHTML=`<p class="muted" role="status">${rows.length} 章 · ${results.length} 段视频${durationText}</p>`+
 (results.length?rows.map(([c,a])=>`<section class="watch-group"><h2><a href="#read/${c.id}"><span>${pad(c.id)}</span>${esc(c.title)}</a></h2>${a.map(v=>videoRow(v,true)).join('')}</section>`).join(''):'<p>没有视频同时符合这些条件。你可以放宽时长限制，或换一个关键词。</p>');
 icons()
}
function readPage(){
 const c=chapter(arg);if(!c)return course();
 state.last=c.id;state.seen[c.id]=true;save();
 let i=c.id,done=state.done.includes(i),marked=state.flags.includes(i),next=chapter(i+1),prev=chapter(i-1);
 return `<div class="reading"><article id="article">
 ${state.practice?.list?.[state.practice.index]&&byId(state.practice.list[state.practice.index])?.chapter===i?`<div class="returnquiz">${resumeLink()}</div>`:''}<div class="readhead"><div class="row wrap"><span class="kicker">DAY 0${day(i)}　 /　 第 ${pad(i)} 章</span><span class="tag">${c.level}</span><small>${ico('clock-3',14)} ${c.minutes} 分钟 · ${bankFor(i).length} 道练习</small>
 <div class="row readtools">${mini(marked?'移除收藏':'收藏章节',marked?'bookmark-check':'bookmark','flag:'+i)}${mini('字体与备份','type','settings')}</div></div>
 <h1>${esc(c.title)}</h1><p>${esc(c.summary)}</p>
 ${c.requires.length?`<div class="row wrap prereq"><span>先修</span>${c.requires.map(j=>link(pad(j)+' '+esc(chapter(j)?.title),'read/'+j,'','plain')).join('')}</div>`:''}</div>
 <div class="read-video">${link('本章视频 · '+VIDEOS.filter(v=>v.c===i).length+' 段','videos/'+i,'circle-play','plain')}<small>选看，需联网</small></div>
 ${lessonGoal(c)}<details class="mobiletoc"><summary>本章目录</summary>${c.sections.map((s,j)=>link((j+1)+'. '+esc(s.title),toSection(i,j),'','block')).join('')}</details>
 ${c.sections.map((s,j)=>`<section class="textsec" id="sec${j}" data-section="${j}"><h2><span>${pad(j+1)}</span>${esc(s.title)}</h2>
 <div class="prose">${md(s.body)}</div>
 ${s.extra?`<details class="expand"><summary>${ico('book-open-text',17)}${esc(s.extra.title)}${ico('chevron-down',15)}</summary><div class="prose">${md(s.extra.body)}</div></details>`:''}
 ${s.lab?labBox(s.lab):''}${sectionVideo(i,j)}</section>`).join('')}
 ${chapterChecks(i)}
 <section class="inset reviewpoints"><h3>本章要点与易错条件</h3>${c.recall.map(x=>md(x)).join('')}</section>
 <div class="space row wrap"><span class="muted">课件页序</span>${chapterSource(c)}</div>
 <details class="expand"><summary>${ico('pen-line',17)}个人笔记${ico('chevron-down',15)}</summary><textarea id="note" rows="5" placeholder="写下推导时卡住的地方，输入会自动保存。">${esc(state.notes[i])}</textarea></details>
 <div class="row wrap space">${link('本章主线题','quiz/key/'+i,'target','primary')}${link('考点对照','evidence/'+i,'files','plain')}</div><div class="row between wrap chapterend">${btn(done?'已完成 · 撤销标记':'标记本章完成','done:'+i,done?'check-check':'circle-check','ghost') }${link('本章全部练习 · '+bankFor(i).length+' 题','quiz/chapter/'+i,'notebook-pen','ghost')}</div>
 <div class="row between wrap nextline">${prev?link('上一章 · '+esc(prev.title),'read/'+prev.id,'arrow-left','plain'):'<span></span>'}${next?link('下一章 · '+esc(next.title)+ico('arrow-right',16),'read/'+next.id,'','plain'):link('限时模拟','exam','timer','primary')}</div>
 </article><div class="reader-side"><div class="caption">本章目录</div><div class="roster">${c.sections.map((s,j)=>`<a href="#${toSection(i,j)}" data-sec="${j}">${esc(s.title)}</a>`).join('')}</div>
 <div class="row wrap">${link('闭卷自查','read/'+i+'/selftest','list-checks','plain')}${link('章节练习','quiz/chapter/'+i,'pen-line','plain') }${link('公式','formula/'+i,'square-function','plain')}</div>
 <details class="chapterjump"><summary>切换章节</summary>${COURSE.map(a=>`<a href="#read/${a.id}">${pad(a.id)} ${esc(a.title)}</a>`).join('')}</details></div></div>`
}
function whereReading(){
 if(route!=='read'||!chapter(arg))return;
 let n=0;for(const s of $$('.textsec'))if(s.getBoundingClientRect().top<150)n=Number(s.dataset.section);
 if(state.place[arg]!==n){state.place[arg]=n;clearTimeout(sTimer);sTimer=setTimeout(save,250)}
 $$('.roster a').forEach(a=>a.classList.toggle('here',+a.dataset.sec===n))
}
function termCard(c,k){
 const t=c.terms[k];
 modal(modalHead(esc(t[0]))+`<div class="prose termdesc">${md(t[1])}</div>${link(pad(c.id)+' · '+esc(c.title),toSection(c.id,t[2]),'arrow-up-right','plain')}`)
}
function references(kind){
 let isTerm=kind==='terms',title=isTerm?'术语索引':'公式与定理速查';
 return head('参考手册',title,isTerm?'每条术语都附有定义和相应的课文链接。':'每条公式下方都列出了适用条件或符号约定。')+
 `<div class="row filters wrap"><input id="refQuery" type="search" aria-label="筛选条目" placeholder="输入关键词筛选"><select id="refSelect" aria-label="按章节筛选"><option value="">全部章节</option>${chapterNames()}</select></div><div class="stack" id="refList"></div>`
}
function fillRefs(){
 const t=route==='terms',v=$('#refQuery').value.toLowerCase(),f=$('#refSelect').value;
 $('#refList').innerHTML=COURSE.filter(c=>!f||c.id===+f).map(c=>{
 let matches=(t?c.terms:c.formulas).filter(x=>(c.title+x.join(' ')).toLowerCase().includes(v));
 if(!matches.length)return '';
 return `<section class="panel ref-group"><h3>${pad(c.id)}　${esc(c.title)}</h3>${matches.map(ar=>`<div class="ref-row"><div class="row between"><b>${esc(ar[0])}</b>${link('正文',toSection(c.id,ar.at(-1)),'arrow-up-right','plain')}</div>${t?'':math(ar[1],true)}${md(ar.at(-2))}</div>`).join('')}</section>`
 }).join('')||blank('没有匹配的条目','换一个词或切换章节。');icons()
}
function recap(){
 const n=+arg||1;
 return head('冲刺复习','考前回顾','你可以先回答每章的问题，再展开要点和公式核对自己的推理。',link('错题重练','wrong','bookmark'))+
 `<div class="row wrap between">${dayTabs(n)}${link('闭卷自查 · '+prompts.filter(x=>state.memory?.[x.key]===2).length+' / 122','list/'+n,'list-checks','primary')}</div><div class="stack space">${daily(n).map(c=>`<section class="panel"><div class="row between"><h3>${pad(c.id)} · ${esc(c.title)}</h3>${link('做题','quiz/chapter/'+c.id,'pen','plain')}</div>
 <div class="recalltask">${goals[c.id][1]}</div><details class="expand"><summary>核对要点与公式${ico('chevron-down',16)}</summary><div class="prose compact">${c.recall.map(md).join('')}</div>${c.formulas.map(([t,f,s,j])=>`<div class="ref-row">${link(esc(t),toSection(c.id,j),'book-open','plain')}${math(f,true)}${md(s)}</div>`).join('')}</details></section>`).join('')}</div>`
}
function blank(t,s='',cta=''){return `<div class="blank">${ico('book-check',30)}<h3>${t}</h3><div class="muted">${s}</div>${cta}</div>`}

function progressPage(){
 const rs=results();
 return head('个人记录','学习数据','当前浏览器会在本站保存你的学习进度和作答记录。如果你之前使用离线版或其他设备，可以先在那里导出备份，再在这里导入。',btn('导出备份','export','download','primary')+btn('导入','import','upload'))+
 `<div class="grid3 metrics">${[['已完成章节',state.done.length+' / '+COURSE.length],['已练题目',rs.tried+' / '+BANK.length],['首次正确率',rs.acc],['待重练',wrongIds().length+' 题'],['用过提示',Object.keys(state.hints).length+' 题'],['已交模考',state.exams.length+' 次']].map(([t,s])=>`<div class="panel"><small>${t}</small><h2>${s}</h2></div>`).join('')}</div>
 ${sprint.summary()}
 <div class="row between wrap space">${link('闭卷自查 · '+prompts.filter(x=>state.memory?.[x.key]===2).length+' / 122','list','list-checks','plain')}${resumeLink()}</div><div class="row between wrap heading"><h2>按章节统计</h2>${link('查看全部答题记录','history','history')}</div><div class="panel table-scroll"><table class="records"><thead><tr><th>章节</th><th>状态</th><th>已练</th><th>首次正确率</th><th>错题</th></tr></thead><tbody>
 ${COURSE.map(c=>{const b=bankFor(c.id),s=results(b);return `<tr><td>${link(pad(c.id)+' · '+esc(c.title),'read/'+c.id,'','plain')}</td><td>${state.done.includes(c.id)?'已完成':state.seen[c.id]?'学习中':'未开始'}</td><td>${s.tried} / ${b.length}</td><td>${s.acc}</td><td>${b.filter(q=>wrongIds().includes(q.id)).length}</td></tr>`}).join('')}</tbody></table></div>
 <h2 class="heading">收藏与笔记</h2><div class="stack">${COURSE.filter(c=>state.flags.includes(c.id)||state.notes[c.id]).map(c=>`<div class="panel">${link(c.title,'read/'+c.id,'bookmark','plain')}<p class="preserve">${esc(state.notes[c.id])}</p></div>`).join('')||blank('还没有收藏或笔记','阅读时在章首收藏，在章末写笔记。')}</div>`
}
function settings(){
 modal(modalHead('阅读与数据')+`<div class="row between setrow">正文字号<div class="segments">${[16,18,20,22].map(n=>btn(n,'size:'+n,'',state.size===n?'active':'')).join('')}</div></div>
 <div class="row between setrow">外观${btn(night()?'切换到浅色':'切换到深色','theme',night()?'sun':'moon')}</div>
 <div class="setrow"><h3>学习备份</h3><p class="muted">保存完成状态、作答历史、笔记和模考记录。更换设备或浏览器前请导出。</p><div class="row wrap space">${btn('导出备份','export','download','primary')}${btn('从文件导入','import','upload')}</div></div><div class="row between setrow">${link('学习数据','data','chart-column','plain') }${link('题目来源','sources','book-marked','plain')}</div>`)
}
function backup(){
 sprint.settle();
 const u=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='机器学习进度-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
let pending;
$('#restore').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 try{
 const t=JSON.parse(await f.text());
 if(t.version!==1||f.size>30000000||!validBackup(t))throw Error();
 sprint.clean(t);
 if(!savedQuiz(t.practice,t))delete t.practice;
 t.memory=Object.fromEntries(prompts.map(x=>[x.key,[1,2].includes(t.memory?.[x.key])?t.memory[x.key]:0]));
 pending=t;
 modal(modalHead('导入学习数据')+`<p>该备份有 ${t.done.length} 个已完成章节和 ${t.attempts.length} 条答题记录。导入将替换当前浏览器中的学习数据。</p><div class="row space">${btn('确认替换','confirmImport','check','primary')}${btn('取消','close')}</div>`)
 }catch{notice('未能读取备份。请选择本站导出的完整 JSON 文件。')}
};
function validBackup(s){
 const dict=o=>o&&typeof o==='object'&&!Array.isArray(o);
 const num=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
 const ch=n=>Number.isInteger(n)&&!!chapter(n);
 const ids=new Set([...BANK,...MOCK].map(q=>q.id));
 const answer=a=>dict(a)&&(!('choices' in a)||Array.isArray(a.choices)&&a.choices.every(Number.isInteger))&&(!('vals' in a)||Array.isArray(a.vals)&&a.vals.every(v=>typeof v==='string'))&&(!('essay' in a)||typeof a.essay==='string');
 const answers=a=>dict(a)&&Object.entries(a).every(([k,x])=>ids.has(k)&&answer(x));
 const att=a=>a&&ids.has(a.id)&&answer(a.raw)&&(!a.rub||Array.isArray(a.rub)&&a.rub.every(num))&&num(a.time)&&typeof a.ok==='boolean'&&num(a.rate)&&a.rate<=1;
 const exam=e=>dict(e)&&num(e.start)&&num(e.end)&&e.end>=e.start&&answers(e.answers)&&Array.isArray(e.flags)&&e.flags.every(id=>ids.has(id))&&num(e.pos)&&Number.isInteger(e.pos)&&e.pos<MOCK.length;
 return ch(s.last)&&[16,18,20,22].includes(s.size)&&[s.done,s.flags].every(a=>Array.isArray(a)&&a.every(ch)&&new Set(a).size===a.length)&&['notes','place','seen','draft','hints'].every(k=>dict(s[k]))&&answers(s.draft)&&Object.keys(s.hints).every(k=>ids.has(k))&&Object.values(s.notes).every(v=>typeof v==='string')&&Object.values(s.place).every(v=>num(v)&&Number.isInteger(v))&&Array.isArray(s.attempts)&&s.attempts.every(att)&&Array.isArray(s.exams)&&s.exams.every(e=>exam(e)&&num(e.score)&&num(e.submitted))&&(!s.live||exam(s.live))
}
let searchData;
function getSearch(){
 if(searchData)return searchData;
 searchData=[];
 function push(id,title,dest,txt){searchData.push({id,title,dest,txt:String(txt).replace(/<[^>]*>|[*$#|]/g,' ').replace(/\s+/g,' ')})}
 sprint.search(push);
 COURSE.forEach(c=>{
 c.sections.forEach((s,j)=>push(pad(c.id)+' 正文',c.title+' · '+s.title,toSection(c.id,j),[s.body,s.extra?.title,s.extra?.body,j?'':c.recall.join(' ')].join(' ')));
 c.terms.forEach(([t,x,j])=>push('术语',t,toSection(c.id,j),x));
 c.formulas.forEach(([t,f,x,j])=>push('公式',t,toSection(c.id,j),f+' '+x))
 });
 BANK.forEach(q=>push('练习 '+q.id,q.topic,'quiz/q/'+q.id,[q.ask,...(q.options||[]),...(q.parts||[]).map(p=>p.label)].join(' ')));
 prompts.forEach(t=>push('自查',t.unit+' · '+t.text,'read/'+t.c+'/'+t.key,t.text));
 VIDEOS.forEach(v=>push('讲解视频',v.title+' · '+v.author,'videos/'+v.c,[v.original,v.why,v.author,videoSite(v)].join(' ')));
 labList().forEach(l=>push('实验',l.title,'lab/'+l.id,l.ask));return searchData
}
function searchBox(){
 modal(`<div class="row searchline">${ico('search',21)}<input type="search" id="searchInput" placeholder="搜索课程、概念、公式与练习…" autocomplete="off" aria-label="全文搜索">${mini('关闭','x','close')}</div><div id="searchRes"></div>`,true);
 let q=$('#searchInput');q.focus();q.oninput=()=>{
 const v=q.value.trim().toLowerCase(),d=$('#searchRes');
 if(!v){d.innerHTML='<div class="setrow"><small>常用关键词</small><div class="row space wrap">'+['交叉验证','梯度下降','信息增益','SVM','朴素贝叶斯','PCA'].map(t=>btn(t,'find:'+t)).join('')+'</div></div>';return}
 const extra=Object.entries(state.notes).filter(([n,t])=>chapter(n)&&t).map(([n,t])=>({id:'个人笔记',title:chapter(n).title,dest:'read/'+n+'/note',txt:String(t)}));
 const found=[...getSearch(),...extra].filter(e=>(e.title+' '+e.txt).toLowerCase().includes(v)).sort((a,b)=>+b.title.toLowerCase().includes(v)-+a.title.toLowerCase().includes(v));
 d.innerHTML=`<p class="muted">${found.length} 项结果</p>`+found.map(e=>{let j=e.txt.toLowerCase().indexOf(v);return `<a class="searchitem" href="#${e.dest}"><small>${esc(e.id)}</small><b>${esc(e.title)}</b><div>${esc(e.txt.slice(Math.max(0,j-20),Math.max(j,0)+70))}</div></a>`}).join('')
 };q.oninput();q.onkeydown=e=>{if(e.key==='Enter')$('.searchitem')?.click()}
}
function render(){
 sprint.fromPage(location.hash.slice(1).split('/')[0]);
 clearInterval(tick);stopLabs();$('#pop').close();document.body.classList.remove('navshow');
 [route,arg,part]=(location.hash.slice(1)||'home').split('/');
 document.documentElement.style.setProperty('--read',state.size+'px');
 const views={home,sprint:sprint.view,plan,course,map:dependencyGraph,read:readPage,videos:videosPage,terms:()=>references('terms'),formula:()=>references('formula'),recap,data:progressPage,history:historyPage,quiz:quizPage,wrong:wrongPage,exam:examPage,review:examReview,labs:labsPage,lab:labPage,sources:sourcesPage,evidence:evidencePage,list:checklistPage};
 if(!Object.hasOwn(views,route))route='home';
 document.title=(route==='read'&&chapter(arg)?chapter(arg).title:titles[route])+' · 机器学习期末自习室';
 renderNav();$('#main').innerHTML=views[route]();icons();
 window.scrollTo(0,0);
 if(route==='terms'||route==='formula'){
  if(chapter(arg))$('#refSelect').value=arg;
  $('#refQuery').oninput=fillRefs;$('#refSelect').onchange=fillRefs;fillRefs()
 }
 if(route==='read'&&chapter(arg)){
  glossaryLinks(chapter(arg));attachMeanExample(chapter(arg));attachBudgetExample(chapter(arg));$('#note').oninput=e=>{state.notes[arg]=e.target.value;save()};
 }
 mountLabs();setupPractice();bindList();
 if(route==='sprint')sprint.mount();
 if(route==='videos'){
  $('#watchChapter').value=String(chapter(arg)?.id||'');
  for(const el of $$('#watchTime,#watchPlatform,#watchQuery'))el.oninput=showVideos;
  $('#watchChapter').onchange=()=>{history.replaceState(null,'','#videos'+($('#watchChapter').value?'/'+$('#watchChapter').value:''));arg=$('#watchChapter').value;showVideos()};
  showVideos()
 }
 if(route==='evidence'){if(chapter(arg))$('#evUnit').value=arg;for(const el of $$('#evUnit,#evGroup,#evWord'))el.oninput=updateEvidence;updateEvidence()}
 if(route==='read'){
  const question=/^B\d+-\d+$/.test(part)?$('#q'+part):null;
  const test=part==='selftest'||question?$('#selftest'):null;
  if(test)test.open=true;
  const target=question||test||(['mean','budget'].includes(part)?$('.'+part+'-example')?.closest('details'):!Number(part)?null:$('#sec'+Number(part)));
  if(target)target.scrollIntoView();if(part==='note'&&$('#note')){$('#note').parentElement.open=true;$('#note').scrollIntoView()}whereReading()
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){$('#pop').close();if(a.hash===location.hash&&a.hash!=='#main'){e.preventDefault();render()}return}
 const b=e.target.closest('[data-act]');if(!b)return;
 const [act,v,w]=b.dataset.act.split(':');
 switch(act){
 case 'sp':sprint.action(v,w);break;
 case 'menu':document.body.classList.toggle(matchMedia('(max-width: 960px)').matches?'navshow':'collapsed');break;
 case 'theme':{const dark=night();document.documentElement.dataset.theme=dark?'light':'dark';try{localStorage.setItem('ml-theme',dark?'light':'dark')}catch{}renderNav();icons();if($('#pop').open)settings();break}
 case 'day':if(route==='recap')go('recap/'+v);else{homeDay=+v;const y=scrollY;render();scrollTo(0,y)}break;
 case 'memory':{
 state.memory??={};state.memory[v]=state.memory[v]===+w?0:+w;save();refreshMemory(v);break}
 case 'term':termCard(chapter(v),+w);break;
 case 'search':searchBox();break;
 case 'clearVideos':go('videos');break;
 case 'settings':settings();break;
 case 'size':state.size=+v;save();document.documentElement.style.setProperty('--read',v+'px');settings();break;
 case 'export':backup();break;
 case 'import':$('#restore').click();break;
 case 'confirmImport':if(pending){sprint.halt();state=pending;pending=null;save();resetSession();go('data');notice('已恢复学习进度')}break;
 case 'close':$('#pop').close();break;
 case 'find':$('#searchInput').value=v;$('#searchInput').oninput();break;
 case 'done':case 'flag':{
 const arr=act==='done'?state.done:state.flags,on=!arr.includes(+v);if(on)arr.push(+v);else arr.splice(arr.indexOf(+v),1);save();
 if(act==='flag'){b.innerHTML=ico(on?'bookmark-check':'bookmark');b.title=on?'移除收藏':'收藏章节';b.setAttribute('aria-label',b.title);notice(on?'已收藏章节':'已移除收藏')}
 else{b.innerHTML=ico(on?'check-check':'circle-check',16)+(on?'已完成 · 撤销标记':'标记本章完成');notice(on?'本章已完成':'已取消完成标记')}icons();break}
 default:practiceAction(act,v,w,b)
 }
});
$('#shade').onclick=()=>document.body.classList.remove('navshow');
$('#pop').onclick=e=>{if(e.target===$('#pop')&&(e.offsetX<0||e.offsetY<0||e.offsetX>e.target.clientWidth||e.offsetY>e.target.clientHeight))e.target.close()};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchBox()}if(e.key==='Escape')document.body.classList.remove('navshow')});
window.addEventListener('hashchange',render);window.addEventListener('scroll',whereReading,{passive:true});window.addEventListener('pagehide',save);
COURSE.sort((a,b)=>a.id-b.id);BANK.sort((a,b)=>a.chapter-b.chapter);sprint.clean(state);render();
