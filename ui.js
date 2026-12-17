export const $=s=>document.querySelector(s)
export const $$=s=>[...document.querySelectorAll(s)]
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const pad=n=>String(n).padStart(2,'0')
export const icons={
 arrow:'M3 12h17m-6-6 6 6-6 6',sound:'M2 10v4m4-8v12M10 3v18m4-14v10m4-13v16m4-11v6',
 book:'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14',
 mail:'M2 5h20v14H2zM2 6l10 7 10-7',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
 folder:'M2 5h8l2 3h10v12H2zM2 11h20',grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6m-6 4h4',time:'M12 3a9 9 0 1 0 .01 0M12 7v6l4 2',
 terminal:'m4 6 6 6-6 6m9 0h7',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 star:'M12 2l3 7 7 .5-5.5 5 2 7L12 18l-6.5 3.5 2-7L2 9.5 9 9z',x:'M5 5l14 14M5 19 19 5',
 box:'M3 4h18v5H3zM5 9v12h14V9M10 13h4',plus:'M5 12h14M12 5v14',back:'M21 12H3m6-6-6 6 6 6',
 info:'M12 2a10 10 0 1 0 .01 0M12 11v6m0-10v.5',export:'M4 16v5h16v-5m-8 0V3m-5 8 5 5 5-5'
}
export const icon=(key)=>`<svg aria-hidden="true" class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[key]}"/></svg>`
export const brand='<a class="brand" href="index.html"><img width="36" height="36" src="seal.svg" alt="">绝密档案系统</a>'
export function dialog(content){
 const m=$('#modal')
 m.innerHTML='<button class="close" aria-label="关闭" data-action="close">'+icon('x')+'</button>'+content
 if(!m.open)m.showModal()
 m.scrollTop=0
}
let timer
export function toast(msg){
 const el=$('#toast')
 el.textContent=msg;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),3200)
}
export function saveFile(name,blob){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
let ctx
export async function sound(){
 if(ctx){await ctx.close();ctx=null;return false}
 ctx=new AudioContext()
 const g=ctx.createGain();g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(.027,ctx.currentTime+1.4);g.connect(ctx.destination)
 for(const hz of [55,82.35,110.3,164.63,220.1]){
  const o=ctx.createOscillator();o.frequency.value=hz;o.connect(g);o.start()
 }
 const buf=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),x=buf.getChannelData(0)
 let y=0;for(let i=0;i<x.length;i++){y=.965*y+.09*(Math.random()-.5);x[i]=y*3}
 const n=ctx.createBufferSource();n.buffer=buf;n.loop=true;n.connect(g);n.start()
 return true
}
