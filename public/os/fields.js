'use strict';
// Only static lecture text gets inline controls. Annotations, user drafts, and
// the clickable diagrams have their own keyboard and pointer interactions.
const v6Keys=Object.keys(sourceFields)
const v6Token=new RegExp('\\b(?:'+v6Keys.join('|')+')\\b','g')
const v6Has=key=>Object.prototype.hasOwnProperty.call(sourceFields,key)
const v6Block=(name,line=0,summary='')=>{
 const block=`<div data-v6-block="${name}" data-v6-focus="${line}"></div>`
 return summary?`<details class="v6-fold"><summary>${summary}</summary>${block}</details>`:block
}
function v6Code(path,lines,active=0,key=''){
 let last=0
 const html=lines.map(([no,code])=>{
  const skip=last&&no-last>1?'<span class="v6-gap" aria-label="中间的行已省略">⋯</span>':''
  last=no
  const marked=key?esc(code).replace(new RegExp('\\b'+key+'\\b','g'),`<mark>${esc(key)}</mark>`):esc(code)
  return skip+`<span class="v6-row${no===active?' v6-chosen':''}"><span class="v6-no" aria-hidden="true">${no}</span><code>${marked}</code></span>`
 }).join('')
 return `<div class="v6-code"><div class="v6-path"><span>${esc(path)}</span><small>${lines.length===1?'第 '+lines[0][0]+' 行':'V1 节选'}</small></div><div class="v6-lines">${html}</div></div>`
}
function v6Excerpt(name,no){
 const [file,lines]=sourceBlocks[name]
 return v6Code(file,lines,no)
}
function mountV6Fields(){
 for(const node of app.querySelectorAll('[data-v6-block]')){
  node.innerHTML=v6Excerpt(node.dataset.v6Block,Number(node.dataset.v6Focus))
 }
 const available=new Set()
 for(const root of app.querySelectorAll('.chapter')){
  const texts=[]
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  let node
  while((node=walk.nextNode())){
   if(!node.parentElement.closest('.lab, .quizunit, .linegroup, #worksheet, .sources, .video, .v6-no, .v6-path, h2, h3, button, a, summary, input, textarea, select, svg'))texts.push(node)
  }
  for(const t of texts){
   const words=t.nodeValue,parts=document.createDocumentFragment()
   let i=0
   for(const m of words.matchAll(v6Token)){
    const key=m[0]
    const [title,,file,line]=sourceFields[key]
    const btn=document.createElement('button')
    btn.type='button'
    btn.textContent=key
    btn.className='v6-term'
    btn.dataset.v6=key
    btn.title=`${title} · ${file} 第 ${line} 行`
    btn.setAttribute('aria-label',`查看 ${key} 的源码，${title}`)
    btn.setAttribute('aria-haspopup','dialog')
    parts.append(words.slice(i,m.index),btn)
    available.add(key)
    i=m.index+key.length
   }
   if(i){parts.append(words.slice(i));t.replaceWith(parts)}
  }
 }
 if(available.size){
  app.querySelector('.miniindex').insertAdjacentHTML('afterend',`<div class="v6-hint"><button type="button" data-pop="fields" aria-haspopup="dialog">${svg('file')}字段源码 ${svg('right')}</button><span>你可以点正文里带虚线的名字，查看它的声明和用法。</span></div>`)
 }
}
function v6Matches(query,limit=Infinity){
 const q=normalized(query)
 const matches=[]
 for(const k of v6Keys){
  const [title,owner,file,no]=sourceFields[k]
  const name=normalized(k)
  const priority=!q||name===q?0:name.startsWith(q)?1:name.includes(q)?2:normalized(title+owner+file.split('/').pop()).includes(q)?3:-1
  if(priority>=0)matches.push({k,title,owner,file,no,priority})
 }
 return matches.sort((a,b)=>a.priority-b.priority).slice(0,limit).map(({k,title,owner,file,no})=>
  `<button type="button" class="v6-result" data-v6="${k}"><span><b>${esc(k)}</b><span>${esc(title)}</span><small>${esc(owner)} · ${esc(file.split('/').pop())} 第 ${no} 行</small></span>${svg('right')}</button>`
 ).join('')
}
function v6Directory(query=''){
 openDialog('字段源码',`<div class="searchline">${svg('search')}<input id="v6-lookup" aria-label="查找字段、常量或文件" value="${esc(query)}" placeholder="字段名、中文含义或文件名" autocomplete="off"></div><p>这些声明和代码节选来自 Unix V6++ V1。你可以用文件名和左侧行号在源码里找到它们。网页调整了空格并省略了注释，省略号表示中间还有其他行。</p><div id="v6-hits">${v6Matches(query)}</div>`)
 $('#v6-lookup').focus()
}
function v6Detail(key){
 if(!v6Has(key))return
 const [title,owner,path,line,code,meaning,examples]=sourceFields[key]
 const previous=popup.querySelector('#v6-lookup, #query')
 const back=previous&&[previous.id,previous.value,popup.querySelector('.popbody').scrollTop]
 const intro=`<div class="v6-tools"><button type="button" data-v6-back>${svg('left')}${back?'返回查找结果':'全部字段'}</button><span>Unix V6++ V1</span></div>`
 const enumBlock=key==='p_stat'||key==='ProcessState'?'states':key==='p_flag'||key==='ProcessFlag'?'flags':''
 const detail=`<div class="v6-detail">${intro}<h3>${esc(key)} <span>· ${esc(title)}</span></h3><p class="v6-owner">${esc(owner)} 中的声明</p>`+
  v6Code(path,[[line,code]],0,key)+`<p>${esc(meaning)}</p>`+
  (enumBlock?`<details class="v6-fold"><summary>${enumBlock==='states'?'ProcessState 定义了哪些状态？':'哪些标志能组合在一起？'}</summary>${v6Excerpt(enumBlock,enumBlock==='states'?21:29)}</details>`:'')+
  (examples.length?`<h4>内核在哪里用到它？</h4>`+examples.map(([file,no,statement,reason])=>v6Code(file,[[no,statement]],0,key)+`<p>${esc(reason)}</p>`).join(''):'')+
  `<small>文件路径从 V1 的 oos 目录算起。行号沿用原文件，网页只调整了空格并省略了注释。</small></div>`
 openDialog('字段源码',detail)
 const b=popup.querySelector('[data-v6-back]')
 b.onclick=()=>{
  if(!back)return v6Directory()
  if(back[0]==='query'){
   showPop('search')
   $('#query').value=back[1]
   $('#hits').innerHTML=searchList(back[1])
  }else v6Directory(back[1])
  popup.querySelector('.popbody').scrollTop=back[2]
 }
 popup.querySelector('[data-exit]').focus({preventScroll:true})
}
