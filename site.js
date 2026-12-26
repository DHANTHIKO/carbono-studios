'use strict';
const $=id=>document.getElementById(id);
const products=['maximuseq','immersivearmory'].map(id=>catalog.find(p=>p.id===id));
const heroImages=['assets/maximus.png','assets/armory.png'];
let position=0;
function art(){
 const c=$('wave'),ctx=c.getContext('2d'),d=Math.min(2,devicePixelRatio);
 const w=c.clientWidth,h=c.clientHeight;
 c.width=w*d;c.height=h*d;ctx.scale(d*w/1500,d*h/760);
 const gradient=ctx.createLinearGradient(0,0,1500,150);
 const hue=position?'200,165,255':'121,231,222';
 for(const [x,a] of [[0,0],[.26,.13],[.48,.95],[.67,.24],[.88,1],[1,.25]])gradient.addColorStop(x,'rgba('+hue+','+a+')');
 ctx.strokeStyle=gradient;
 for(let j=0;j<180;j++){
   const k=j/180;
   ctx.beginPath();ctx.moveTo(-10,510+k*270);
   ctx.bezierCurveTo(350,830-k*270,630,740+k*145,834,526-k*360);
   ctx.bezierCurveTo(1050,262-k*240,1250,560-k*720,1530,135+k*200);
   ctx.globalAlpha=.18+.6*Math.pow(Math.cos(k*10),8);
   ctx.lineWidth=.5+.75*Math.pow(Math.sin(k*12),6);ctx.stroke();
 }
 for(let j=0;j<90;j++){
   const k=j/90;
   ctx.beginPath();ctx.moveTo(510,730+k*260);
   ctx.bezierCurveTo(890,310-k*240,1340,1130-k*540,1600,360+k*10);
   ctx.globalAlpha=.1+.55*k*k;ctx.lineWidth=.8;ctx.stroke();
 }
}
new ResizeObserver(art).observe($('inicio'));
function showSlide(i){
 position=i;const p=products[i];
 $('hero').src=heroImages[i];$('hero').alt='Interfaz de '+p.name;
 $('badge').textContent='ACTUALIZACIÓN  ·  '+p.version;
 $('title').textContent=p.name;$('title').classList.toggle('long',!!i);
 $('tag').textContent=i?'Lleva tus efectos estéreo a mezclas inmersivas. Controla hasta 128 canales por grupos.':'64 bandas dinámicas, 16 tipos de filtro y una guía visual para ajustar el ancho de cada banda.';
 document.querySelectorAll('[data-slide]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 art();
}
document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>showSlide(Number(b.dataset.slide)));
$('shot').onclick=()=>{$('zoomImage').src=heroImages[position];$('zoom').showModal()};
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',String($('nav').classList.toggle('open')));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')};
function openProduct(p){
 const wrap=$('productBody'),i=products.indexOf(p);wrap.replaceChildren();
 for(const [tag,content] of [['span',p.category.toUpperCase()+'  ·  '+p.version],['h2',p.name],['p',p.description]]){
   const el=document.createElement(tag);el.textContent=content;if(tag==='span')el.className='eyebrow';wrap.append(el);
 }
 if(i>=0){const img=new Image();img.src=heroImages[i];img.alt=p.name;wrap.append(img)}
 $('product').showModal();$('product').scrollTop=0;
}
$('details').onclick=()=>openProduct(products[position]);
$('get').onclick=()=>$('product').close();
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left||e.target===d&&e.clientX>d.getBoundingClientRect().right)d.close()};
});
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function list(){
 const parent=$('grid');parent.replaceChildren();
 const q=norm($('search').value.trim());
 [...products,...catalog.filter(p=>!products.includes(p))].forEach((p,i)=>{
   if(!norm(p.name+' '+p.category).includes(q))return;
   const b=document.createElement('button');b.className='entry';b.onclick=()=>openProduct(p);
   let lines='';
   for(let k=0;k<17;k++){
     const z=2+14*Math.abs(Math.sin(.44*k+i*3.5)*Math.cos(k*.21-i*2.3));
     lines+='<path d="M'+(2+3*k)+' '+(18-z)+'v'+2*z+'"/>';
   }
   b.innerHTML='<svg aria-hidden="true" stroke="hsl('+((160+i*43)%360)+' 70% 72%)" stroke-width="1.6">'+lines+'</svg><b></b><span></span>';
   b.querySelector('b').textContent=p.name;b.querySelector('span').textContent=p.category+' · v'+p.version;parent.append(b);
 });
 if(!parent.children.length)parent.textContent='No encontramos ese plugin. Prueba con otro nombre o categoría.';
}
$('search').oninput=list;list();
const platformIcons=['M16 0q0 5-5 6 0-5 5-6M21 8q-5 4 0 9-3 7-6 5-3-1-5 0Q6 24 3 15 1 6 8 6l4 1q6-3 9 1','M1 4l9-1.4V11H1zm10.5-1.6L23 .7V11H11.5zM1 12.5h9V21l-9-1.5zm10.5 0H23v10.7l-11.5-1.9z'];
['mac','win'].forEach((os,i)=>{
 const info=builds[os],a=document.createElement('a');a.href=info.url;
 a.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+platformIcons[i]+'"/></svg>'+(i?'Windows':'macOS')+'<small>v'+info.version+'</small>';
 a.setAttribute('aria-label','Descargar Carbono Access para '+(i?'Windows':'macOS')+' '+info.version);
 $('downloads').append(a);
});

$('login').onclick=()=>$('account').showModal();
$('accountGet').onclick=()=>$('account').close();
// A Windows build may finish after the macOS release. Retain verified links offline.
async function refreshDownloads(){
 try{
   const repo='DHANTHIKO/carbono-access-updates';
   const r=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{credentials:'omit',signal:AbortSignal.timeout(7000)});
   if(!r.ok)return;
   const data=await r.json();
   for(const a of data.assets){
     const match=/^Carbono-Access-(Setup-)?(\d+\.\d+\.\d+)\.(dmg|exe)$/.exec(a.name);
     if(!match||a.state!=='uploaded'||!a.browser_download_url.startsWith('https://github.com/'+repo+'/releases/download/'))continue;
     const mac=match[3]==='dmg',link=$('downloads').children[mac?0:1];
     link.href=a.browser_download_url;
     link.querySelector('small').textContent='v'+match[2];
     link.setAttribute('aria-label','Descargar Carbono Access para '+(mac?'macOS':'Windows')+' '+match[2]);
   }
 }catch{}
}
refreshDownloads();
