import {personal} from './mode.js'
import {$,$$,esc,pad,icon,brand,dialog,toast,saveFile,sound} from './ui.js'
import {sync,backup} from './store.js'
const page=location.pathname.split('/').pop().split('.')[0]||'index'
const app=$('#app')
let state
const help=()=>dialog(`<div class="mono">CASE-000 / FIELD GUIDE</div><h2>调查须知</h2><p>2016 年 10 月 17 日，临江市档案馆管理员林知远失踪。十年后，一封匿名邮件和一张旧照片到了你手里。</p><p>你是一名独立调查员。打开委托邮件，翻看照片，在旧索引里组合第一条线索。每次核验后，控制台都会列出下一项调查。</p><p>共五章、十四项调查。每题有两级提示，声音证据附有文字观察模式。最终结论需要证物支持，可多次签署。</p><p>${personal?'个人版进度自动保存在本浏览器。换设备前请从控制台导出存档。':'登录后进度会随调查员身份保存在本机服务端。'}</p><small>所有人物、机构与案件均属虚构。无需联系现实中的任何人。</small>`)
function landing(){
 app.innerHTML=`<div class="splash"><header>${brand}<div class="tools"><button data-action="sound">${icon('sound')} 环境音 <i>关</i></button><button data-action="help">${icon('info')} 调查须知</button></div></header>
 <main class="hero"><div class="eyebrow"><b>CASE-000</b><span></span>零号档案</div>
 <h1><img src="title.webp" alt="THE ARCHIVE"></h1>
 <div class="letterline">${icon('mail')} 匿名来信 <em>/</em> 2026.12.12</div>
 <p class="quote">“你们当年调查的那份档案，<br>从来没有存在过。”</p>
 <div class="row call"><a class="primary" href="${state?'dashboard':'login'}.html">${state?'继续调查':'开始调查'} ${icon('arrow')}</a>
 ${personal?`<button data-action="import">${icon('folder')} 导入存档</button>`:state?`<button data-action="logout">${icon('user')} 切换身份</button>`:`<a href="login.html#login">${icon('user')} 调查员登录</a>`}</div>
 </main><footer><span><i class="dot"></i> 系统在线 <em>/</em> <span>SYS. ONLINE</span></span><span class="term">LJ-ARCHIVE &nbsp; // &nbsp; v1.0.0</span></footer></div>`
}
function login(){
 const sign=!personal&&location.hash==='#login'
 app.innerHTML=`<div class="splash"><header>${brand}<a href="index.html">${icon('back')} 系统入口</a></header>
 <main class="auth"><div class="mono">CASE-000 &nbsp;/&nbsp; ${personal?'LOCAL PROFILE':sign?'SIGN IN':'ENROLLMENT'}</div>
 <h1>${sign?'调查员登录':'登记调查员身份'}</h1>
 <p>${personal?'代号将用于签署报告。进度自动保存在这台设备的浏览器中。':'使用独立代号和专用口令，随时返回这份调查档案。'}</p>
 <form id="auth"><label>调查员代号<input name="name" autocomplete="username" required minlength="2" maxlength="18" placeholder="输入 2 至 18 位代号"></label>
 ${personal?'':`<label>访问口令<input type="password" name="password" required minlength="8" maxlength="100" autocomplete="${sign?'current':'new'}-password" placeholder="至少 8 位"></label>`}
 <button class="primary">${sign?'登录系统':'接收委托'} ${icon('arrow')}</button></form>
 ${personal?'<button data-action="import">导入已有存档</button>':`<a href="login.html${sign?'':'#login'}">${sign?'登记新身份':'已有身份？登录系统'}</a>`}</main></div>`
 $('#auth').onsubmit=async e=>{
 e.preventDefault()
 try{await sync({type:sign?'login':'register',...Object.fromEntries(new FormData(e.target))});location.href=sign?'dashboard.html':'messages.html'}catch(e){toast(e.message)}
 }
}
window.addEventListener('hashchange',()=>{if(page==='login')login()})
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-action]'),a=btn?.dataset.action
 try{
 if(a==='close'||e.target===$('#modal')&&e.clientX<$('#modal').getBoundingClientRect().left)$('#modal').close()
 if(a==='help')help()
 if(a==='sound')btn.querySelector('i').textContent=await sound()?'开':'关'
 if(a==='logout'){await sync({type:'logout'});location.href='index.html'}
 if(a==='export')saveFile('CASE-000-'+Date.now()+'.json',new Blob([backup()],{type:'application/json'}))
 if(a==='import'){
  const input=document.createElement('input');input.type='file';input.accept='.json'
  input.onchange=async()=>{try{
   const f=input.files[0];if(!f)return
   if(f.size>4e6)throw Error('文件过大')
   if(state&&!confirm('这将替换当前进度。请先确认已导出原有存档。'))return
   await sync({type:'import',raw:await f.text()});location.href='dashboard.html'
  }catch{toast('未能导入，请使用本游戏导出的 JSON 存档')}};input.click()
 }
 }catch(err){toast(err.message)}
})
async function start(){
 state=await sync()
 if(page==='index')landing()
 else if(page==='login'){if(state)location.replace('dashboard.html');else login()}
 else if(!state)location.replace('login.html')
 else (await import('./desk.js')).desk(page,state)
}
start().catch(e=>{app.innerHTML='<main class="boot">接入失败 · '+esc(e.message)+' <a href="index.html">返回入口</a></main>'})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
