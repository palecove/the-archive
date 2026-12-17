import {esc,dialog,saveFile,$} from './ui.js'
export function report(s,hintBtn){
 const q=s.quests.find(x=>x.id===14)
 const pick=i=>{
 const [label,opts]=q.fields[i]
 if(i%3===0 && i<15){
  return '<div class="choice"><h3>'+label+'</h3>'+opts.map(x=>'<label><input type="radio" required name="r'+i+'" value="'+esc(x)+'" '+(s.draft[i]===x?'checked':'')+'><span>'+esc(x)+'</span></label>').join('')+'<input type="hidden" name="v" value="'+esc(s.draft[i])+'"></div>'
 }
 return '<label>'+label+'<select required name="v"><option value="">请选择</option>'+opts.map(x=>'<option value="'+esc(x)+'" '+(s.draft[i]===x?'selected':'')+'>'+esc(x)+(x.length===3?' · '+s.docs.find(d=>d.id===x)?.title:'')+'</option>').join('')+'</select></label>'
 }
 return `<section><div class="mono">C71　/　独立调查签署本</div><h2>签收人</h2><p>${q.task} 可保存草稿后返回证据库复核。</p>${hintBtn(q)}
 ${s.history.map((h,i)=>`<button class="entry" data-do="history" data-id="${i}">签署版 ${s.history.length-i}　${esc(h.title)}　${esc(h.date.slice(0,10))}</button>`).join('')}
 <form id="final">${[0,3,6,9,12].map(i=>`<fieldset>${pick(i)}<div class="refs">${pick(i+1)}${pick(i+2)}</div></fieldset>`).join('')}
 <label>调查附言<textarea id="comment" maxlength="600">${esc(s.draft[16])}</textarea></label>${pick(15)}
 <div class="row"><button type="button" class="linebtn" data-do="draft">保存草稿</button><button class="primary">签署预览</button></div></form></section>`
}
document.addEventListener('change',event=>{
 const r=event.target
 if(r.matches('.choice input[type=radio]'))r.closest('.choice').querySelector('[name=v]').value=r.value
})
const text=(a,n,name)=>'CASE-000　/　'+name+'\n\n'+[0,3,6,9,12].map((i,k)=>'ABCDE'[k]+'　'+a[i]+'\n引证　'+a[i+1]+'、'+a[i+2]).join('\n\n')+'\n\n'+n+'\n'+a[15]
export function preview(a,n,name){
 dialog('<h2>保全室收到的全文</h2><p>'+esc(text(a,n,name))+'</p><h3>委托方可取得的摘引</h3><p class="terminal">'+esc(a[15]==='允许委托人摘引'?a[3]:'未授权摘引')+'</p><button class="primary" data-do="sign">签署并提交</button>')
}
export function ending(h,name){
 const t=text(h.answers,h.note,name)
 dialog('<div class="mono">CASE-000　/　签署完成</div><h2>'+esc(h.title)+'</h2><p>'+esc(h.body)+'</p><details><summary>查看报告与复核反馈</summary><p>'+esc(t)+'</p>需要补证或复查的项目　'+(h.valid.map((x,i)=>x?'':'ABCDE'[i]).join(' ') .trim()||'无')+'</details><button class="linebtn" id="print">下载签署本</button>')
 $('#print').onclick=()=>saveFile('CASE-000.txt',new Blob([t+'\n'+h.date+'\n'+h.title+'\n'+h.body],{type:'text/plain'}))
}
