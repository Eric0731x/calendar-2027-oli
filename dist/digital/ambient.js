import {chooseGlass} from "./glass-material.js";
const $=id=>document.getElementById(id);
const modes={white:'白底',art:'原作雾化',color:'双色光场'};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Keep the hue of each actual printed halo. Deepen the source luminance for full
// display illumination; gray/white sources stay neutral instead of inventing a hue.
export function deepen(hex,l){
 let [r,g,b]=(hex?.match(/#[0-9a-f]{6}$/i)?hex:'#ffffff').slice(1).match(/../g).map(x=>parseInt(x,16)/255),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,L=(hi+lo)/2;
 let sat=d<.0001?0:d/(1-Math.abs(2*L-1)),h=0;if(d>0){if(hi===r)h=((g-b)/d+6)%6;else if(hi===g)h=(b-r)/d+2;else h=(r-g)/d+4}h*=60;
 sat=d<.001?0:clamp(sat*1.6,.08,.68);
 return 'hsl('+Math.round(h)+' '+Math.round(sat*100)+'% '+Math.round(l*100)+'%)'
}
export function createAmbientController({getEntry}){
 let mode='white',generation=0,active=0,shown='',activeImage=null,resizeTimer=0,cache=new Map(),menu=$('ambientMenu'),toggle=$('ambientToggle'),layers=[$('ambientArt0'),$('ambientArt1')];
 const warm=p=>{if(!p)return Promise.resolve(null);if(cache.has(p))return cache.get(p);let pr=(async()=>{try{let img=new Image();img.decoding='async';img.src=p;await img.decode();return img}catch{return null}})();cache.set(p,pr);while(cache.size>14)cache.delete(cache.keys().next().value);return pr};
 function setMenu(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
 function setColors(e){const t=e?.backTints||['#ffffff','#ffffff'];let a=deepen(t[0],.35),b=deepen(t[1],.57);document.body.style.setProperty('--ambient-a',a);document.body.style.setProperty('--ambient-b',b);return [a,b]}
 function measureGlass(image, colors){if(mode==='white')return;const vw=Math.max(1,innerWidth),vh=Math.max(1,innerHeight),w=Math.max(36,Math.round(84*vw/Math.max(vw,vh))),h=Math.max(36,Math.round(84*vh/Math.max(vw,vh))),c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return;
  let [a,b]=colors,base=ctx.createLinearGradient(0,0,w,h);base.addColorStop(0,b);base.addColorStop(1,a);ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
  function field(col,x,y,rx,ry){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()}
  field(b,w*.12,h*.9,w*.85,h*.9);field(a,w*.80,h*.06,w*1.08,h*1.10);
  if(mode==='art'&&image?.naturalWidth){let f=Math.max(w/image.naturalWidth,h/image.naturalHeight)*1.18,iw=image.naturalWidth*f,ih=image.naturalHeight*f;ctx.save();ctx.filter='blur('+Math.max(.8,48*w/vw).toFixed(2)+'px) saturate(96%)';ctx.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih);ctx.restore()}
  let amt=mode==='art'?1:.22,scrim=ctx.createLinearGradient(0,h*.12,w,h*.88);scrim.addColorStop(0,'rgba(13,24,27,'+(.42*amt)+')');scrim.addColorStop(1,'rgba(16,27,31,'+(.26*amt)+')');ctx.fillStyle=scrim;ctx.fillRect(0,0,w,h);
  let px=ctx.getImageData(0,0,w,h).data;
  function sample(el){let r=el?.getBoundingClientRect();if(!r)return [[40,57,68]];let samples=[];for(let y=0;y<8;y++)for(let x=0;x<9;x++){let u=clamp((r.left+r.width*(.09+x*.82/8))/vw,0,.999),v=clamp((r.top+r.height*(.09+y*.82/7))/vh,0,.999),j=(Math.floor(v*h)*w+Math.floor(u*w))*4;samples.push([px[j],px[j+1],px[j+2]])}return samples}
  let card=chooseGlass(sample(document.querySelector('.glass'))),controls=chooseGlass(sample(document.querySelector('.end-actions')));let body=document.body;
  body.dataset.glassInk=card.lightInk?'light':'dark';body.dataset.controlInk=controls.lightInk?'light':'dark';
  for(let [prefix,t] of [['card',card],['control',controls]]){body.style.setProperty('--clear-'+prefix+'-brightness',t.brightness);body.style.setProperty('--clear-'+prefix+'-veil',t.veil)}
 }
 function reevaluate(){clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(mode!=='white')measureGlass(activeImage,setColors(getEntry()))},120)}
 addEventListener('resize',reevaluate,{passive:true});addEventListener('scroll',reevaluate,{passive:true});
 async function update(e,near=[]){if(!e)return;let colors=setColors(e);if(mode==='color'){measureGlass(null,colors);return}if(mode==='art'){let p=e.ambientArt,token=++generation;for(let q of near)warm(q.ambientArt);if(!p||p===shown){if(activeImage)measureGlass(activeImage,colors);return}let im=await warm(p);if(!im||token!==generation||mode!=='art')return;let next=1-active,l=layers[next];l.style.backgroundImage='url("'+p+'")';l.classList.add('on');layers[active].classList.remove('on');active=next;shown=p;activeImage=im;measureGlass(im,colors);document.body.dataset.ambientArt=e.key}}
 function setMode(m){if(!modes[m])return;mode=m;document.body.dataset.ambient=m;toggle.setAttribute('aria-label','随画而动：'+modes[m]);for(let b of menu.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mode===m));setMenu(false);if(m==='art'){measureGlass(null,setColors(getEntry()));if(shown!==getEntry()?.ambientArt){shown='';layers.forEach(l=>l.classList.remove('on'))}update(getEntry())}else{generation++;if(m==='color')measureGlass(null,setColors(getEntry()))}document.querySelector('meta[name=theme-color]').content=m==='white'?'#ffffff':'#26333a'}
 toggle.onclick=()=>setMenu(menu.hidden);menu.querySelectorAll('button').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('.ambient-control'))setMenu(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)setMenu(false)});setMode('white');
 return {update,setMode,refresh:reevaluate,snapshot:()=>({mode,colors:setColors(getEntry())})}
}
