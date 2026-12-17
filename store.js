import {personal} from './mode.js'
import {fresh,view,act,open} from './engine.js'
const prefix='archive000:'+new URL('.',location.href).pathname
let s,groups=[],manifest,media=new Map()
async function unpack(path,key){
 const raw=await fetch(path)
 if(!raw.ok)throw Error('档案读取失败')
 const buffer=await raw.arrayBuffer()
 const k=await crypto.subtle.importKey('raw',Uint8Array.from(atob(key),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt'])
 return crypto.subtle.decrypt({name:'AES-GCM',iv:buffer.slice(0,12)},k,buffer.slice(12))
}
async function load(){
 manifest??=await fetch('vault/index.json').then(r=>r.json())
 for(const [i,m] of manifest.entries()){
  if(!groups[i]&&open(m.req,s.done))groups[i]=JSON.parse(new TextDecoder().decode(await unpack('vault/'+i+'.bin',m.key)))
 }
 return groups.filter(Boolean)
}
export async function asset(name){
 if(!personal)return 'media/'+name
 if(!media.has(name)){
  const d=groups.filter(Boolean).flatMap(c=>c.docs).find(x=>x.file===name)
  if(!d)throw Error('未开放')
  const bytes=await unpack('vault/'+d.id+'.bin',d.mediaKey)
  media.set(name,URL.createObjectURL(new Blob([bytes],{type:d.mime})))
 }
 return media.get(name)
}
export function backup(){return JSON.stringify({version:1,state:s})}
export async function sync(b){
 if(!personal){
  const r=await fetch(b?'api/action':'api/state',b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{})
  const x=await r.json();if(!r.ok){if(r.status===401)location.href='login.html';throw Error(x.error)}return x
 }
 if(!crypto.subtle)throw Error('请通过 localhost 或 HTTPS 进入调查系统')
 const current=localStorage.getItem(prefix)
 s=current?JSON.parse(current):null
 if(b?.type==='import'){
  const {version,state}=JSON.parse(b.raw)
  if(version!==1||typeof state.name!=='string'||!Array.isArray(state.done)||!Array.isArray(state.history)||!Array.isArray(state.draft)||!Array.isArray(state.stars)||!state.hints||typeof state.notes!=='string')throw Error('存档格式无效')
  manifest??=await fetch('vault/index.json').then(r=>r.json())
  const seq=[]
  for(const id of state.done){if(!Number.isInteger(id)||!manifest[id-1]||seq.includes(id)||!open(manifest[id-1].req,seq))throw Error('存档进度无效');seq.push(id)}
  if(state.history.some(h=>!Array.isArray(h.answers)||h.answers.length!==16||!Array.isArray(h.valid)))throw Error('报告损坏')
  s=state;groups=[]
 }else if(b?.type==='register'){
  if(s)throw Error('本机已有档案')
  if(!/^[\p{L}\d_-]{2,18}$/u.test(b.name.trim()))throw Error('代号需 2 至 18 位汉字、字母、数字或 _ -')
  s=fresh(b.name.trim())
 }else if(b)await act(s,b,await load())
 if(!s)return null
 const v=view(s,await load())
 if(b){if(current!==localStorage.getItem(prefix))throw Error('另一个页面已更新档案，请刷新');localStorage.setItem(prefix,JSON.stringify(s))}
 return v
}
