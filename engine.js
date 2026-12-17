export const fresh=name=>({name,done:[],stars:[],hints:{},notes:'',history:[],draft:[]})
export const open=(req,done)=>req.every(n=>done.includes(n))
export const digest=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),x=>x.toString(16).padStart(2,'0')).join('')
export function view(s,cat){
 const avail=cat.filter(c=>open(c.req,s.done))
 return {...s,docs:avail.flatMap(c=>c.docs).filter(d=>!d.unlock||s.done.includes(d.unlock)),quests:avail.flatMap(c=>c.q?[{...c.q,finding:s.done.includes(c.q.id)?c.q.finding:undefined,keys:undefined,hints:c.q.hints.slice(0,s.hints[c.q.id]||0)}]:[])}
}
const fail=m=>{throw Error(m)}
export function normalize(x,id,i){
 let v=x.normalize('NFKC').trim().toUpperCase()
 if(id===1)v=v.replace(/^CASE-/,'CASE_')
 if(id===6)v=i?v.replace(/^0+(?=\d)/,''):v.replace(/^R?0*(\d+)$/,'R$1')
 if(id===5 && /^\d+$/.test(v))v=Math.abs(+v-900)<=50?'L':Math.abs(+v-1500)<=50?'H':v
 return v
}
export async function code(id,i,v){return digest('archive-'+id+'-'+i+'-'+normalize(v,id,i))}
export async function act(s,b,cat){
 const {type,id,values:a}=b, v=view(s,cat)
 if(type==='notes'){if(typeof b.text!=='string'||b.text.length>4000)fail('笔记最多 4000 字');s.notes=b.text;return}
 if(type==='star'){if(!v.docs.some(d=>d.id===id))fail('未开放');s.stars=s.stars.includes(id)?s.stars.filter(x=>x!==id):[...s.stars,id];return}
 const q=cat.find(c=>c.q?.id===id&&open(c.req,s.done))?.q
 if(!q)fail('前置调查未完成')
 if(type==='hint'){s.hints[id]=Math.min(2,(s.hints[id]||0)+1);return}
 if(type==='draft'&&id===14&&Array.isArray(a)&&a.length<=17&&a.every(x=>typeof x==='string'&&x.length<=600)){s.draft=a;return}
 if(type!=='answer'||!Array.isArray(a)||a.length!==q.fields.length||a.some(x=>typeof x!=='string'||!x.trim()||x.length>120))fail('请完整填写调查结果')
 if(id===14&&a.some((x,i)=>!q.fields[i][1].includes(x)))fail('报告选项无效')
 const ok=await Promise.all(a.map(async(x,i)=>q.keys[i].includes(await code(id,i,x))))
 if(id!==14&&!ok.every(Boolean))fail(id===1&&a[0].includes('1017')?'检索的是拍摄日。':'核对未通过，请复查证物和顺序。')
 if(id===14){
  let valid=[]
  for(let n=0;n<15;n+=3){
   if(a[n+1]===a[n+2])fail('每项需引用两件不同证物')
   const match=ok[n+1]&&ok[n+2]||q.keys[n+1].includes(await code(id,n+1,a[n+2]))&&q.keys[n+2].includes(await code(id,n+2,a[n+1]))
   valid.push(ok[n]&&match)
  }
  const end=valid.every(Boolean)?0:valid[0]||valid[1]?1:2
  const quote=a[15]===q.fields[15][1][1]
  const used=quote&&a[3]===q.fields[3][1][0]
  const {title,body,extra}=cat.find(c=>c.endings).endings[end]
  s.history.unshift({date:new Date().toISOString(),answers:a,note:String(b.note||'').slice(0,600),title,body:body+'\n'+extra[used?2:quote?1:0],valid})
  s.draft=[...a,String(b.note||'').slice(0,600)]
 }
 if(!s.done.includes(id))s.done.push(id)
}


