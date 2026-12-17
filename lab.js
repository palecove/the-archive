import {$,$$,esc,dialog,icon} from './ui.js'
import {asset} from './store.js'
const map='<div class="map"><span>北厅 NORTH</span><span>西库 WEST</span><span>东库 EAST</span><span>南廊 SOUTH</span></div>'
const table='A .- / B -... / C -.-. / D -.. / E . / F ..-. / G --. / H .... / I .. / J .--- / K -.- / L .-.. / M -- / N -. / O --- / P .--. / Q --.- / R .-. / S ... / T - / U ..- / V ...- / W .-- / X -..- / Y -.-- / Z --.. / 0 ----- / 1 .---- / 2 ..--- / 3 ...-- / 4 ....- / 5 ..... / 6 -.... / 7 --... / 8 ---.. / 9 ----.'
export async function evidence(d,star){
 const url=d.file?await asset(d.file):''
 const sound=d.file?.endsWith('wav'),pdf=d.file?.endsWith('pdf')
 const alt={I01:'快门边注　2016.10.20　10:11。空箱 BX-04。',I02:'书脊 HY-47，纸封 H619，左高右低双孔和斜断纤维。',I03:'倒序柜号 21C，倒序封号 916H。翻正后左高右低双孔，斜断纤维。'}
 dialog(`<div class="mono">${d.id}　/　CASE-000</div><h2>${d.title}</h2>
 ${d.id.startsWith('M')?'<small>'+d.kind+'</small>':''}
 ${d.id==='F01'?map:''}
 ${url&&!sound&&!pdf?`<div class="viewer"><img id="photo" src="${url}" alt="${d.title}"></div><div class="row"><button class="linebtn" id="zoom">放大 / 还原</button>${d.id==='I01'||d.id==='I03'?'<button class="linebtn" id="flip">'+(d.id==='I01'?'翻看背面':'水平翻转')+'</button>':''}</div>`:''}
 <p>${esc(d.text)}</p>
 ${alt[d.id]?'<details><summary>文字观察</summary>'+alt[d.id]+'</details>':''}
 ${d.id==='R02'?'<details><summary>附件元数据</summary><p class="terminal">'+d.kind+'</p></details>':''}
 ${sound?'<audio controls src="'+url+'"></audio><canvas width="800" height="260"></canvas><details><summary>文字观察与读数</summary><p class="readings"></p></details>':''}
 <div class="row"><button class="linebtn" data-do="star" data-id="${d.id}">${star?'★ 已收藏':'☆ 收藏'}</button>${url?`<a class="linebtn" download="${d.file}" href="${url}">${icon('export')}下载${pdf?' PDF':'原件'}</a>`:''}</div>`)
 if($('#zoom'))$('#zoom').onclick=()=>$('#photo')?.classList.toggle('large')
 if($('#flip'))$('#flip').onclick=()=>{
 if(d.id==='I03')$('#photo').classList.toggle('flip')
 else{
 const back=$('#photo').hidden
 $('#photo').hidden=!back
 if(back)$('#reverse').remove()
 else $('.viewer').insertAdjacentHTML('beforeend','<div id="reverse"><b>CASE_000</b></div>')
 $('#flip').textContent=back?'翻看背面':'返回正面'
 }
 }
 if(sound)await plot(url,d.id)
}
async function plot(url,id){
 const c=$('canvas'),t=$('.readings'),ctx=c.getContext('2d')
 const pcm=new Int16Array(await (await fetch(url)).arrayBuffer(),44)
 const duration=pcm.length/16000
 ctx.fillStyle='#09110e';ctx.fillRect(0,0,800,260)
 ctx.font='18px monospace';ctx.fillStyle='#a3cbb4'
 for(let i=0;i<duration;i++)ctx.fillText(i+'s',60+720*i/duration,250)
 if(id==='A01'){
 let prev=false,start=0,pulses=[]
 for(let i=0;i<pcm.length;i+=160){
 let peak=0;for(let j=i;j<i+160;j++)peak=Math.max(peak,Math.abs(pcm[j]||0))
 const on=peak>5000
 if(on)ctx.fillRect(60+i/pcm.length*720,125-peak/260,2,peak/130)
 if(on&&!prev)start=i
 if(!on&&prev)pulses.push((start/16000).toFixed(2)+' 秒　持续 '+Math.round((i-start)/16)+' ms')
 prev=on
 }
 t.textContent='第一声为提示铃。其后 120 ms 为点，360 ms 为划。\n'+pulses.join('\n')
 }else{
 const values=[],n=320
 const trig=Array.from({length:41},(_,k)=>Array.from({length:n},(_,j)=>[Math.sin(2*Math.PI*k*j/n),Math.cos(2*Math.PI*k*j/n)]))
 for(let i=0;i+n<=pcm.length;i+=n){
 let peak=0,bin=0
 for(let k=1;k<=40;k++){
 let x=0,y=0
 for(let j=0;j<n;j++){x+=pcm[i+j]*trig[k][j][0];y+=pcm[i+j]*trig[k][j][1]}
 const mag=Math.hypot(x,y)/n
 if(mag>peak){peak=mag;bin=k}
 ctx.fillStyle='rgba(159,246,193,'+Math.min(1,mag/4500)+')';ctx.fillRect(60+i/pcm.length*720,222-k*5,3,5)
 }
 if(peak>3500&&values.at(-1)?.bin!==bin)values.push({bin,time:i/16000})
 }
 ctx.fillStyle='#c2d6cc'
 for(let f=0;f<=2000;f+=500){ctx.fillText(f,4,228-f/10);ctx.fillStyle='#90ac982e';ctx.fillRect(60,224-f/10,720,1);ctx.fillStyle='#c2d6cc'}
 t.textContent=values.map(p=>p.time.toFixed(2)+' 秒　峰值 '+p.bin*50+' Hz').join('\n')
 }
}
export function tools(q){
 if(q.id===3)return '<div class="terminal">凯撒轮盘　ZHVW<input type="range" min="-13" max="13" value="0" id="wheel" aria-label="凯撒位移"><output>0　ZHVW</output></div>'+map
 if(q.id===4)return '<details><summary>摩斯码对照表</summary><div class="morse">'+table.split(' / ').map(k=>'<b>'+k+'</b>').join('')+'</div></details>'
 if(q.id===6)return '<div class="terminal">Base64<input id="base" placeholder="输入载荷" aria-label="载荷"><button type="button" class="linebtn" id="decode">解码</button>　<output></output></div>'
 if([9,13].includes(q.id))return '<div class="chips">'+(q.id===9?['离馆','入柜','领卷','对时']:['来信','结算','草稿','开柜']).map(t=>'<button type="button" class="chip order">'+t+'</button>').join('')+'<button class="chip" id="reset" type="button">重排</button></div>'
 if(q.id===11)return '<div class="overlay"><img alt="出库单" id="sheet"><img alt="样张" id="other"></div><label>签名叠合 · 滑动比较<input id="mix" type="range" value="0"></label>'
 return ''
}
export async function setup(){
 const vs=$$('#solve [name=v]')
 if($('#wheel'))$('#wheel').oninput=e=>{
 const v=Number(e.target.value),r=[...'ZHVW'].map(c=>String.fromCharCode((c.charCodeAt(0)-65+v+26)%26+65)).join('')
 $('output').textContent=v+'　'+r;vs[0].value=r
 }
 if($('#decode'))$('#decode').onclick=()=>{try{$('output').textContent=atob($('#base').value)}catch{$('output').textContent='无法解码'}}
 for(const b of $$('.order'))b.onclick=()=>{b.disabled=true;vs[2].value+=(vs[2].value?'→':'')+b.textContent}
 if($('#reset'))$('#reset').onclick=()=>{vs[2].value='';$$('.order').forEach(b=>b.disabled=false)}
 if($('#mix')){
 $('#sheet').src=await asset('D17.png');$('#other').src=await asset('S14.png')
 $('#mix').oninput=e=>$('#other').style.opacity=e.target.value/100
 }
}

