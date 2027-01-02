'use strict';
const $=s=>document.querySelector(s)
const app=$('main'),popup=$('dialog')
const key='os-tju-2627-revision-v1'
let data={done:[],saved:[],missed:[],answers:{},notes:{},recent:1,font:0,day:1}
let persistence=true
try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{persistence=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data))}catch{persistence=false}
 $('#diskWarn').hidden=persistence
}
const done=id=>data.done.includes(id)
const fav=id=>data.saved.includes(id)
const nextLesson=()=>done(data.recent)?(lessons.find(x=>x.id>data.recent&&!done(x.id))?.id||lessons.find(x=>!done(x.id))?.id||1):data.recent
const answer=q=>data.answers[q.n]
const isRight=q=>answer(q)===q.right
const isWrong=q=>(answer(q)!==undefined||data.missed.includes(q.n))&&!isRight(q)
const wrong=()=>questions.filter(isWrong)
const pct=()=>Math.round(100*data.done.length/lessons.length)
const go=hash=>{if(location.hash==='#'+hash)render();else location.hash=hash}
let toastid
function say(t){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toastid);toastid=setTimeout(()=>el.hidden=true,2500)}
let route,ident,extra
const menu=[['home','复习计划'],['learn','考点精讲'],['quiz','题库练习'],['exam','往年真题'],['video','配套视频']]
function header(){
 $('#nav').innerHTML=menu.map(([r,t])=>`<a href="#${r==='learn'?'learn/'+data.recent:r}" ${route===r?'aria-current="page"':''}>${t}</a>`).join('')
 $('#favtop').classList.toggle('marked',!!data.saved.length)
}
const btn=(href,label,icon='arrow',cls='primary')=>`<a href="#${href}" class="btn ${cls}">${label} ${svg(icon)}</a>`
const dayLabel=d=>+d===1?'第一天':'第二天'
const title=(h,p,k='')=>`<div class="pagetitle">${k?`<span class="eyebrow">${k}</span>`:''}<h1>${h}</h1><p>${p}</p></div>`
const glyph=(l)=>`<span class="glyph c${(l.id-1)%6}">${svg(l.icon)}</span>`
const bookmarkBtn=id=>`<button aria-label="${fav(id)?'取消收藏':'收藏本课'}" title="${fav(id)?'取消收藏':'收藏本课'}" data-fav="${id}" class="btn quiet ${fav(id)?'marked':''}">${svg('bookmark')}${fav(id)?'已收藏':'收藏'}</button>`
const reviewTime=d=>+d===1?30:60
function courseRow(l){
 return `<a class="lessonrow ${done(l.id)?'done':''}" href="#learn/${l.id}"><span class="indexnum">${done(l.id)?svg('check'):pad(l.id)}</span>${glyph(l)}<div class="rowtext"><strong>${l.title}</strong><span>${l.sub}</span></div><span class="minutes">${svg('clock')}${l.min} 分钟</span>${svg('right')}</a>`
}
function dayList(d){
 const ls=lessons.filter(l=>l.day===d)
 return `<div class="dayhead"><div><span class="eyebrow">DAY 0${d}</span><h3>${d===1?'进程与调度':'进程控制、磁盘与文件'}</h3></div><span class="minutes">${svg('clock')} 5 小时 20 分</span></div><div class="lessons">${ls.map(courseRow).join('')}</div><a class="endday" href="${d===1?'#quiz/review1':'#exam/6'}">${svg('target')}<div><strong>${d===1?'当天回顾 · 18 道自测':'综合练习 · 上届试卷'}</strong><p>${d===1?'你可以重做今天的错题，再对照课件口述第 3 至 5 课的代码。':'你可以依次做第六题、第二题、第五题和第七题，再复盘错题。'}</p></div><span class="minutes">${reviewTime(d)} 分钟</span>${svg('right')}</a>`
}
function progress(){
 return `<section class="box progressbox"><div class="boxtitle"><h3>我的进度</h3><small>${data.done.length===12?'已完成':'本机保存'}</small></div>
 <div class="progressbody"><div class="donut" style="--p:${pct()}%"><b>${pct()}<small>%</small></b></div><div class="numbers"><div>已学课程<strong>${data.done.length}<small> / 12</small></strong></div><div>答对题目<strong>${questions.filter(isRight).length}<small> / ${questions.length}</small></strong></div></div></div>
 <a href="#quiz/wrong" class="wronglink">${svg('pen')}我的错题<span>${wrong().length}</span>${svg('right')}</a></section>`
}
function home(){
 const d=data.day,first=nextLesson(),started=!!data.done.length||Object.keys(data.answers).length||data.recent>1
 const links=[['list','术语速查','dict'],['layers','源码动画与注释','code'],['file','考前速记','review'],['folder','资料索引','sources'],['cpu','交互图解','models'],['search','字段源码','fields']]
 return `<section class="hero"><div class="heroart"><img src="desk.svg?v=82c831452503" alt="" width="510" height="282" fetchpriority="high"></div><div class="herotext"><div class="herokicker"><span class="utilchip">UNIX V6++</span>同济大学 <i></i> 2026 / 2027 学年</div>
 <h1>操作系统<span>期末复习</span></h1>
 <p>你每天学 6 课。每课有 3 道基础题和 5 道选做题。</p>
 <div class="actions">${btn('learn/'+first,started?(data.done.length===12?'回顾第 1 课':'继续第 '+first+' 课'):'开始第 1 课')}<button class="btn outline" data-pop="outline">${svg('list')}查看考纲</button></div></div></section>
 <div class="dashboard"><section class="plan"><div class="planhead"><h2>两日复习计划</h2><div class="days">${[1,2].map(n=>`<button data-day="${n}" aria-pressed="${d===n}">${dayLabel(n)}</button>`).join('')}</div></div><div class="box daybox">${dayList(d)}</div></section>
 <aside class="homeaside">${progress()}<section class="box shortcuts"><h3>复习工具</h3>${links.map(([i,l,act],j)=>`<button data-pop="${act}"><span class="c${j+1}">${svg(i)}</span>${l}${svg('right')}</button>`).join('')}</section><section class="advice">${svg('bulb')}<div><strong>时间怎么安排？</strong><p>每天的主线约需 5 小时 20 分钟。你可以每课先读例题、做 3 道基础题。遇到说不清的步骤，你再用交互图解改一次数据，看看哪一项跟着变。你还需要给加练、视频和休息留出时间。</p></div></section></aside></div>`
}
const nameList=['程序与进程','调度计算','两种模式与中断','进程切换源码','时钟与定时器','中断嵌套','父子进程','盘交换区','磁头寻道','磁盘缓存','文件与索引','打开与读写']
function sidebar(id){
 return `<aside class="side box"><a href="#home" class="sideback">${svg('left')}复习计划</a><div class="sidelist">${lessons.map(l=>`${l.id===1||l.id===7?`<small>${dayLabel(l.day)}</small>`:''}<a class="${id===l.id?'active':''}" href="#learn/${l.id}"><i>${done(l.id)?svg('check'):pad(l.id)}</i>${nameList[l.id-1]}${fav(l.id)?svg('bookmark'):''}</a>`).join('')}</div><button data-pop="dict">${svg('book')}术语速查</button><button data-pop="models">${svg('cpu')}交互图解</button></aside>`
}
function retain(id,opts=''){
 const q=questions[id-1],chosen=answer(q),answered=chosen!==undefined,ok=isRight(q)
 const kind=!q.extra?'基础单选':q.opts?'加练单选':'数字填空'
 const hint=answered||!q.hint?'':`<details class="qhint"><summary>${svg('bulb')}给我一点提示</summary><p>${q.hint}</p></details>`
 let field
 if(q.opts){
  field=`<div class="options">${q.opts.map((o,j)=>`<button data-answer="${q.n}-${j}" ${answered?'disabled':''} class="${!answered?'':j===q.right?'good':chosen===j?'bad':''}"><i>${'ABC'[j]}</i><span>${o}</span>${answered&&j===q.right?svg('check'):answered&&chosen===j?svg('close'):''}</button>`).join('')}</div>`
 }else{
  field=answered?`<p class="entered">你填了 <b>${esc(chosen)}</b> ${q.unit}</p>`:
  `<form class="fill" data-fill="${q.n}"><label><input type="text" name="value" inputmode="decimal" maxlength="22" placeholder="填写数字" aria-label="第 ${q.n} 题答案，${q.unit?'单位是'+q.unit:'只填数字'}" autocomplete="off" required>${q.unit}</label><button class="btn primary" type="submit">核对答案</button><small hidden role="alert">你只需填写一个数字，可以带小数点。单位已经写在输入框旁。</small></form>`
 }
 const correct=q.opts?'ABC'[q.right]:q.right+(q.unit?' '+q.unit:'')
 const path=`#learn/${q.id}/s${q.part??0}`
 const solution=q.steps?`<ol>${q.steps.map(p=>`<li>${p}</li>`).join('')}</ol>`:`<p>${q.explain}</p>`
 const feedback=!answered?'':`<div class="feedback ${ok?'':'bad'}" aria-live="polite"><b>${ok?'你答对了。':'正确答案是 '+correct+'。'}</b>${solution}</div><div class="qbottom"><button data-retry="${q.n}">${svg('reset')}重做本题</button><a href="${path}">回看这一步 ${svg('right')}</a></div>`
 return `<div data-question="${q.n}" class="quizunit"><span class="eyebrow">第 ${pad(q.n)} 题　·　第 ${q.id} 课　·　${kind}</span><h3>${q.prompt}</h3>${hint}${field}${feedback}</div>`
}
function lessonPractice(id){
 const list=questions.filter(q=>q.id===id)
 const items=extra=>list.filter(q=>!!q.extra===extra).map(q=>retain(q.n)).join('')
 return `<p class="muted">你可以先做 3 道基础题。哪一步还不确定，你就点开那道题的提示。下方还有 5 道选做题。</p>${items(false)}<details class="morepractice"><summary>本课加练<span>3 道单选 · 2 道填空</span></summary>${items(true)}</details>`
}
function saveResponse(n,value){
 const q=questions[n-1]
 if(!q||answer(q)!==undefined)return
 data.answers[n]=value
 data.missed=data.missed.filter(x=>x!==n)
 if(!isRight(q))data.missed.push(n)
 save()
 updateQuestion(n)
}
document.addEventListener('submit',e=>{
 const form=e.target.closest('form[data-fill]')
 if(!form)return
 e.preventDefault()
 const input=form.elements.namedItem('value')
 const num=input.value.normalize('NFKC').trim().replace(/^[−–]/,'-')
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(num)||!Number.isFinite(+num)){
  form.querySelector('small').hidden=false
  input.setAttribute('aria-invalid','true')
  input.focus()
  return
 }
 saveResponse(+form.dataset.fill,+num)
})

const lessonNav=(id,t='课程目录')=>`<button class="btn quiet mobileonly" data-pop="toc">${svg('list')}${t}</button>`
const markButton=id=>`<button class="btn ${done(id)?'outline':'primary'}" data-done="${id}">${svg('check')}${done(id)?'已学完 · 撤销':'标记本课完成'}</button>`
function lessonView(l){
 let id=l.id
 data.recent=id;data.day=l.day;save()
 const sectionNames=l.content.map(v=>v[0]).concat(['随堂自测','配套视频与出处'])
 return `<div class="reading">${sidebar(id)}<article class="article"><div class="articlebar">${lessonNav(id)}<a class="crumb" href="#home">${dayLabel(l.day)} ${svg('right')} 第 ${pad(id)} 课</a><div class="flexend"><button type="button" class="btn quiet" data-font aria-label="切换字号">Aa</button>${bookmarkBtn(id)}</div></div>
 <h1>${l.title}</h1><div class="lead">${l.sub} <i></i> ${svg('clock')} ${l.min} 分钟</div><nav class="miniindex">${sectionNames.map((t,n)=>`<a href="#learn/${id}/s${n}">${t}</a>`).join('')}</nav>
 ${traceIntro(id)}
 ${l.content.map(([h,b],n)=>`<section id="s${n}" class="chapter"><h2><i>${pad(n+1)}</i>${h}</h2>${b.split('¶').map(s=>s.trim()?s.startsWith('<')?s:`<p>${s}</p>`:'').join('')}</section>`).join('')}
 <section id="s${l.content.length}" class="chapter"><h2>随堂自测</h2>${lessonPractice(id)}</section>
 <section class="chapter" id="s${l.content.length+1}"><h2>配套视频与出处</h2><p class="muted">视频讲通用原理。本课的数字、代码和特殊规则以老师的课件为准。</p>${l.vids.map(videoCard).join('')}<div class="sources">${l.links.map(v=>fileLink(v)).join('')}</div></section>
 <footer class="finish">${id>1?btn('learn/'+(id-1),'上一课','left','quiet'):''}${markButton(id)}${id<12?btn('learn/'+(id+1),'下一课','right','soft'):btn('exam/6','综合练习','right','soft')}</footer></article>
 <aside class="rail"><div><h4>本课目录</h4>${sectionNames.map((t,n)=>`<a href="#learn/${id}/s${n}">${t}</a>`).join('')}</div><div><h4>课件与习题</h4>${l.links.map(v=>fileLink(v)).join('')}</div></aside></div>`
}
let retrySet=[]
function quizView(){
 let type=(location.hash.split('/')[1]||'all')
 if(type!=='wrong')retrySet=[]
 if(type==='wrong'&&!retrySet.length)retrySet=wrong().map(q=>q.n)
 let list=questions.filter(q=>type==='all'||type==='wrong'&&retrySet.includes(q.n)||type==='day1'&&q.id<=6||type==='day2'&&q.id>6||type==='review1'&&q.id<=6&&!q.extra||type==='basic'&&!q.extra||type==='extra'&&q.extra||type==='fill'&&!q.opts||String(q.id)===type)
 const answered=list.filter(x=>answer(x)!==undefined)
 const missing=list.find(x=>answer(x)===undefined)
 return `${title('题库练习','你可以先做每课的 3 道基础题，再用加练题检查薄弱环节。每题都有提示和解析。网页会把答错的题记进错题本。',questions.length+' 道练习　·　'+questions.filter(q=>q.opts).length+' 道单选　·　'+questions.filter(q=>!q.opts).length+' 道填空')}<div class="quizlayout"><aside class="box quizside">
 <h3>练习范围</h3><div class="filter">${[['all','全部题目'],['day1','第一天'],['day2','第二天'],['wrong','我的错题'],['basic','基础题'],['extra','全部加练'],['fill','数字填空'],['review1','首日回顾']].map(([v,t])=>`<a href="#quiz/${v}" class="${type===v?'active':''}">${t}</a>`).join('')}</div><select id="quizFilter" aria-label="选择某一课"><option value="all">按课程筛选</option>${lessons.map(l=>`<option value="${l.id}" ${+type===l.id?'selected':''}>${pad(l.id)} ${nameList[l.id-1]}</option>`).join('')}</select>
 <div id="quizStats">已答 ${answered.length} / ${list.length}　·　答对 ${answered.filter(isRight).length} 题</div><div class="qnav">${list.map(q=>`<button data-jump="${q.n}" class="${isRight(q)?'good':isWrong(q)?'bad':''}">${q.n}</button>`).join('')}</div>
 ${missing?`<button class="btn soft" data-jump="${missing.n}">下一道未答题 ${svg('arrow')}</button>`:''}${list.length?`<button class="btn quiet" data-redo="${list.map(q=>q.n).join(',')}">${svg('reset')}重练本组</button>`:''}</aside><div class="questionlist">${list.map(q=>retain(q.n,'page')).join('')||`<div class="empty box">${svg('check')}<h3>目前没有错题</h3><p>你可以先做一组随堂练习。</p>${btn('quiz/all','开始练习')}</div>`}</div></div>`
}
function videosView(){
 const seen=new Set()
 return `${title('配套视频','你遇到陌生概念时，可以点开对应分集。视频讲通用原理，课程里的代码题和情景题以本校课件为准。','哔哩哔哩 · 21 个分集')}<div class="videogrid">${lessons.map(l=>{
 let part=l.vids.filter(v=>!seen.has(v));part.forEach(v=>seen.add(v))
 return part.length?`<section class="box videogroup"><a class="tlink" href="#learn/${l.id}">${pad(l.id)}　${nameList[l.id-1]} ${svg('right')}</a>${part.map(videoCard).join('')}</section>`:''
 }).join('')}</div><p class="muted">第 5 课的轮转视频在第 2 课下方。第 6 课与第 3、4 课共用中断和调度视频。外部视频需要网络，平台可能要求登录。</p>`
}
function examView(){
 let n=Math.min(8,Math.max(1,ident||1)),p=paper[n-1]
 return `${title('上届试卷逐题练习','网页把原卷的相关小问合在一起，方便你先做题，再逐问核对。第一题的地址映射表在今年考纲中没有单独列出。','同济大学 · 2025 / 2026 学年 A 卷')}
 <div class="practicepath"><strong>第二天 · 60 分钟选练</strong><span><a href="#exam/6">六 · 文件 25 分钟</a> → <a href="#exam/2">二 · 中断 15 分钟</a> → <a href="#exam/5">五 · 缓存 10 分钟</a> → <a href="#exam/7">七 · 定时器 10 分钟</a></span></div>
 <div class="examgrid"><aside class="box exnav">${paper.map(([h,w],j)=>`<a class="${j+1===n?'active':''}" href="#exam/${j+1}"><i>${'一二三四五六七八'[j]}</i><span>${h}</span><small>${w} 分</small></a>`).join('')}<div class="timerbox"><b id="timer">60:00</b><button data-timer="toggle">开始计时</button><button data-timer="reset" aria-label="重置计时">${svg('reset')}</button></div></aside>
 <article class="box examarticle"><span class="eyebrow">第${'一二三四五六七八'[n-1]}题　·　${p[1]} 分</span><h2>${p[0]}</h2><p class="muted">${n===8?'原卷要求你任选一问。':'你可以在下方记下思路，然后展开解析，逐步核对。'}</p>${p[4].map(([h,facts,...arg],k)=>`<div class="longq"><h3>${k+1}. ${h}</h3>${facts}<textarea aria-label="第${n}题第${k+1}问笔记" data-note="${n}-${k}" placeholder="你可以在这里写下思路，网页会在本机保存。">${esc(data.notes[n+'-'+k]||'')}</textarea>${task('','查看解题过程',...arg)}</div>`).join('')}
 <div class="sources">${p[2].map(pg=>`<span class="source">${svg('file')}原卷第 ${pg} 页</span>`).join('')}<a href="#learn/${p[3]}" class="source">回看第 ${p[3]} 课 ${svg('right')}</a></div><footer class="finish">${n>1?btn('exam/'+(n-1),'上一题','left','outline'):''}${n===8?btn('quiz/wrong','复盘错题'):btn('exam/'+(n+1),'下一题')}</footer></article></div>`
}
