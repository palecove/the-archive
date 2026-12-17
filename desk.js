import {personal} from './mode.js'
import {$,$$,esc,pad,icon,brand,dialog,toast} from './ui.js'
import {asset,sync} from './store.js'
import {evidence,tools,setup} from './lab.js'
import {report,preview,ending} from './report.js'
const nav={dashboard:['调查控制台','grid'],cases:['案件数据库','box'],evidence:['证据档案库','folder'],personnel:['人物档案','user'],timeline:['事件时间线','time'],messages:['通信记录','mail'],audio:['音频调查','sound'],decrypt:['解密终端','terminal'],report:['调查报告','file']}
const chapters=['匿名委托','封存档案','异常记录','证词冲突','最终调查']
const chapter=id=>id<2?0:id<4?1:id<9?2:id<13?3:4
const link=(url,label,css='linebtn')=>`<a class="${css}" href="${url}">${label}${icon('arrow')}</a>`
const head=(en,cn)=>`<div class="mono">${en}</div><h2>${cn}</h2>`
const manage=personal?'<button class="linebtn" data-action="export">导出存档</button> <button class="linebtn" data-action="import">导入存档</button>':'<button class="linebtn" data-action="logout">退出登录</button>'
export function desk(page,s){
 const doc=id=>s.docs.find(d=>d.id===id)
 const active=()=>s.quests.filter(q=>!s.done.includes(q.id))
 const go=q=>(q.id===14?'report':'decrypt')+'.html?q='+q.id
 const chip=id=>`<button type="button" class="chip" data-doc="${id}"><b>${id}</b>${doc(id).title}</button>`
 const list=docs=>docs.length?docs.map(d=>`<button class="entry" data-doc="${d.id}">${icon(d.file?.endsWith('wav')?'sound':d.file?'file':'folder')}<b>${d.id}</b><span>${d.title}</span>${s.stars.includes(d.id)?icon('star'):icon('arrow')}</button>`).join(''):'<p class="empty">暂无对应记录</p>'
 const jobs=(all=false)=>(all?s.quests:active()).map(q=>`<a class="entry" href="${go(q)}"><b>P${pad(q.id)}</b><span>${q.title}</span><small>${s.done.includes(q.id)?'已核验':'待查'}</small>${icon('arrow')}</a>`).join('')||link('report.html','查阅已签署报告')
 const aside=()=>`<aside><section><h3>待办调查</h3>${jobs()}</section><section><h3>线索收藏 <small>${s.stars.length}</small></h3>${s.stars.length?list(s.docs.filter(d=>s.stars.includes(d.id))):'<small>打开证物，点击星标即可收藏。</small>'}</section><button class="linebtn" data-do="note">${icon('book')} 调查笔记</button></aside>`
 const split=(content,right=aside())=>`<div class="split"><div>${content}</div>${right}</div>`
 const hintBtn=q=>`<button type="button" class="hint" data-do="hint" data-id="${q.id}">${icon('info')} 提示 ${q.hints.length}/2</button>`
 const locked=t=>`<div class="empty">${icon('lock')}<p>${t}</p>${link('dashboard.html','返回控制台')}</div>`
 function render(){
 const n=active()[0]?.id||14,c=chapter(n),last=s.history[0],archive=page==='archive'
 const label=archive?'旧库索引':nav[page][0]
 const header=`<header class="top">${brand}<div class="row"><button data-do="note" aria-label="笔记">${icon('book')}<span>调查笔记</span></button><button data-do="profile">${icon('user')} ${esc(s.name)}</button></div></header>`
 const rail=`<nav>${Object.entries(nav).map(([k,[title,key]])=>`<a class="${page===k||archive&&k==='cases'?'active':''}" href="${k}.html">${icon(key)}${title}</a>`).join('')}<div class="navfoot"><span class="dot"></span> ${personal?'本机存档':'已连接档案库'}</div></nav>`
 let out=''
 if(page==='dashboard')out=split(`
 <div class="casehero"><div class="mono">CASE-000 / 零号档案</div><h2>${last?'已结案 · '+esc(last.title):'第'+ '一二三四五'[c]+'章　'+chapters[c]}</h2>
 <p>${last?'可复查旧证物或重新签署调查意见。':active()[0].task}</p>${link(last?'report.html':go(active()[0]),last?'查阅报告':'继续调查','primary')}</div>
 <section><h3>调查进度 <small>${s.done.length} / 14</small></h3>
 ${chapters.map((ch,j)=>`<div class="chapter ${j===c?'current':''}"><b>0${j+1}</b><span>${ch}</span>${j<c||last?'已完成':j===c?'调查中':icon('lock')}</div>`).join('')}</section>
 ${s.done.length?`<section><h3>调查记录</h3>${s.done.filter(x=>x!==14).reverse().map(x=>{const q=s.quests.find(t=>t.id===x);return `<details><summary>P${pad(x)}　${q.title}</summary><p>${q.finding}</p></details>`}).join("")}</section>`:""}<section><h3>档案管理</h3>${manage} <button class="linebtn" data-action="help">调查须知</button></section>`)
 if(page==='messages'){
 const ms=s.docs.filter(d=>d.id.startsWith('M')).reverse()
 const m=ms.find(d=>d.id===location.hash.slice(1))||ms[0]
 out=split(`<article class="mail"><div class="mono">${icon('mail')}　${m.id} &nbsp; / &nbsp; ${m.kind}</div><h2>${m.title}</h2><p>${m.text}</p>
 ${m.id==='M01'?`<div class="attach"><button data-doc="I01"><img id="thumb" alt="西库清点照片"><span>西库清点照<small>查看双面 ↗</small></span></button>${chip('U00')}${chip('L01')}</div>`:''}
 ${active().length?link(go(active()[0]),n===1?'检索旧库':'继续调查','primary'):''}</article>`,`<aside><section><h3>收件箱　${ms.length}</h3>${ms.map(d=>`<a class="entry" href="#${d.id}"><b>${d.id}</b><span>${d.title}</span></a>`).join('')}</section>${jobs()}</aside>`)
 }
 if(page==='cases'||archive)out=split(`<section>${head('CASE-000   /   2016.10.17','林知远失踪案')}<p>临江市档案馆 · 寻人调查<br>初查结论　可能因个人原因离开。</p>${s.done.includes(1)?archive?'<p class="terminal">WORKSPACE　CASE_000<br>REGISTRY　NULL<br>纸卷接收号　空白 ▌</p>':link('archive.html','进入旧库索引'):link('decrypt.html?q=1','旧索引待解锁')}${list(s.docs.filter(d=>/^(L01|U00|N01|R01|F01|B01|D17|W01|B02|U01|Z01)$/.test(d.id)))}</section>`)
 if(page==='evidence')out=`<section><div class="row search"><input aria-label="搜索证物" id="search" placeholder="输入编号、标题或关键字"><button class="linebtn" data-do="stars">${icon('star')} 收藏</button></div><div id="rows">${list(s.docs)}</div></section>`
 if(page==='personnel')out=split(`<section><h3>涉案人员</h3>${doc('N01')?s.docs.filter(d=>d.kind==='person').map(d=>`<button data-doc="${d.id}" class="person"><b>${d.id}</b><strong>${d.title}</strong><span>${d.text.split('\n')[0]}</span>${icon('arrow')}</button>`).join(''):locked('解开旧库索引后可查阅人员资料。')}</section>`)
 if(page==='timeline'){
 const events=['16:40 L01','17:30 F02','19:12 W01','19:25 M02','20:40 I02','20:46 B02','20:51 G01','21:00 D17','21:19 T01','10.18/07:40 T03','10.18/08:10 T02','10.20/10:11 I01','10.20/10:12 I03','10.20/10:16 A01','10.20/10:18 X01','10.20/14:32 J01','11.04 R01']
 out=split(`<section><h3>2016 · 原始记录</h3>${events.map(x=>x.split(' ')).filter(([,id])=>doc(id)).map(([t,id])=>`<div class="event"><b>${t.includes('.')?t:'10.17/'+t}</b>${chip(id)}</div>`).join('')}<h3>2026 · 重启调查</h3>${list(s.docs.filter(d=>['M01','M05','U02','U01'].includes(d.id)))}</section>`)
 }
 if(page==='audio')out=split(`<section>${head('AUDIO LAB','西库监听台')}${doc('A01')?list(s.docs.filter(d=>/^A/.test(d.id))):locked('查明监听方向后开放录音。')}</section>`)
 if(page==='decrypt'){
 const q=s.quests.find(q=>q.id===Number(new URLSearchParams(location.search).get('q')))||active()[0]||s.quests.at(-1)
 if(q.id===14){location.replace('report.html');return}
 out=split(`<section class="puzzle">${head('P'+pad(q.id)+'　/　'+chapters[chapter(q.id)],q.title)}<p>${q.task}</p>
 <div class="chips">${q.refs.map(chip).join('')}</div>
 <form id="solve" data-id="${q.id}">${tools(q)}${q.fields.map(([l,opts],i)=>`<label>${l}${opts?`<select name="v" required><option value="">请选择</option>${opts.map(t=>'<option>'+t+'</option>').join('')}</select>`:`<input name="v" required autocomplete="off" maxlength="100" ${i===2&&[9,13].includes(q.id)?'readonly placeholder="按顺序点击事件"':''}>`}</label>`).join('')}
 <div class="row"><button class="primary">${q.id===1?'检索旧库':'提交核验'} ${icon('arrow')}</button>${hintBtn(q)}</div></form><div id="feedback" role="alert"></div></section>`,`<aside><section><h3>调查目录</h3>${jobs(true)}</section></aside>`)
 }
 if(page==='report')out=s.done.includes(13)?report(s,hintBtn):split(locked('完成委托来源调查后，才能签署最终报告。'))
 $('#app').innerHTML=header+`<div class="shell">${rail}<main class="desk"><div class="pagehead"><h1>${label}</h1><small>CASE-000　/　${pad(s.done.length)} OF 14</small></div>${out}</main></div>`
 const selected=$('nav .active');if(selected)$('nav').scrollLeft=selected.offsetLeft-80
 if($('#thumb'))asset('I01.jpg').then(x=>{if($('#thumb'))$('#thumb').src=x})
 if($('#search'))$('#search').oninput=filter
 setup()
 }

 let stars=false
 function filter(){
 const key=$('#search').value.trim().toLowerCase()
 $('#rows').innerHTML=list(s.docs.filter(d=>(!stars||s.stars.includes(d.id))&&(d.id+d.title+d.text).toLowerCase().includes(key)))
 }
 const update=async b=>{s=await sync(b)}
 const answers=()=>$$('#final [name=v]').map(x=>x.value)
 const modal=$('#modal')
 let starred=false
 modal.onclose=()=>{modal.innerHTML='';if(starred&&page!=='decrypt'&&page!=='report'){starred=false;render()}}
 document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-doc],[data-do]')
 if(!el)return
 const {do:a,doc:key,id}=el.dataset
 try{
 if(key)await evidence(doc(key),s.stars.includes(key))
 if(a==='star'){await update({type:'star',id});el.textContent=s.stars.includes(id)?'★ 已收藏':'☆ 收藏';starred=true}
 if(a==='stars'){stars=!stars;el.classList.toggle('chosen',stars);filter()}
 if(a==='note')dialog(head('FIELD NOTES','调查笔记')+'<textarea id="notes" maxlength="4000" rows="9">'+esc(s.notes)+'</textarea><button class="primary" data-do="notes">保存笔记</button>')
 if(a==='notes'){await update({type:'notes',text:$('#notes').value});modal.close();toast('笔记已保存')}
 if(a==='profile')dialog(head('INVESTIGATOR',esc(s.name))+`<p>${personal?'个人版 · 进度仅保存在本浏览器。':'账号版 · 服务端已保存进度。'}</p>`+manage)
 if(a==='hint'){
 await update({type:'hint',id:+id});const q=s.quests.find(q=>q.id===+id)
 $('.hint').innerHTML=icon('info')+' 提示 '+q.hints.length+'/2'
 dialog(head('P'+pad(id)+' / HINT','调查提示')+q.hints.map((h,i)=>'<p>0'+(i+1)+'　'+h+'</p>').join('')+(q.hints.length<2?`<button class="linebtn" data-do="hint" data-id="${id}">查看第二级</button>`:''))
 }
 if(a==='draft'){await update({type:'draft',id:14,values:[...answers(),$('#comment').value]});toast('草稿已保存')}
 if(a==='sign'){
 el.disabled=true
 try{await update({type:'answer',id:14,values:answers(),note:$('#comment').value});render();ending(s.history[0],s.name)}finally{el.disabled=false}
 }
 if(a==='history')ending(s.history[+id],s.name)
 }catch(e){if(modal.open){const p=document.createElement('p');p.textContent=e.message;modal.append(p)}else toast(e.message)}
 })
 document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(e.target.id==='final'){preview(answers(),$('#comment').value,s.name);return}
 if(e.target.id!=='solve')return
 const id=+e.target.dataset.id,old=new Set(s.docs.map(d=>d.id))
 try{
 await update({type:'answer',id,values:new FormData(e.target).getAll('v')})
 const next=active()[0]
 dialog(head('P'+pad(id)+'　/　VERIFIED',id===1?'旧库已接入':'核验通过')+`<p>${s.quests.find(q=>q.id===id).finding}</p><p class="terminal">${id===1?'CASE_000　纸卷接收号　空白\n':''}${s.docs.length>old.size?"已收录 "+(s.docs.length-old.size)+" 件新材料。":"核验结果已归档。"}</p><div class="chips">${s.docs.filter(d=>!old.has(d.id)).map(d=>chip(d.id)).join('')}</div><div class="row">${link(next?go(next):'report.html',next?'继续 · '+next.title:'查看报告','primary')}${link(id===1?'archive.html':'dashboard.html',id===1?'进入旧库':'控制台')}</div>`)
 render()
 }catch(e){$('#feedback').textContent=e.message}
 })
 if(page==='messages')window.addEventListener('hashchange',render)
 render()
}


