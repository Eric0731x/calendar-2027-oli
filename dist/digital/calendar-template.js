/* Formal print template, read directly from the Figma production master.
 * File vsde1P7EEoNaHCg9Tkjr56, nodes 191:92 / 191:104. Logical units are
 * 140×210 mm at 72pt/in. The browser preview, exports and 3D share these
 * same canvases; no screenshot is used as the implementation.
 */
export const FRAME={width:396.85040283203125,height:595.2755737304688,artTop:198.42520141601562};
export const TEMPLATE_SOURCE={fileKey:'vsde1P7EEoNaHCg9Tkjr56',front:'191:92',back:'191:104'};
export const INK='#15211d',INTER='"Calendar Inter",Inter,sans-serif',NOTO='"Calendar Noto Sans SC","Noto Sans SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
export const SONG='"HYXuanSong:55S","HYXuanSong 55S","HYXuanSong","汉仪玄宋","Calendar Noto Serif SC","Noto Serif CJK SC","Songti SC",serif';
export const FOOT='"FZLanTingHei-EL-GBK","方正兰亭细黑","Calendar Noto Sans SC","Noto Sans CJK SC",sans-serif';
const pad=n=>String(n).padStart(2,'0'),seg=s=>typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(String(s)),x=>x.segment):Array.from(String(s));
const MONTHS=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const DAYS=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const CN_DAYS=['日','一','二','三','四','五','六'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function templateDateInfo(iso,dayMap){
 if(!/^2027-\d{2}-\d{2}$/.test(String(iso)))return null;
 const [year,month,day]=iso.split('-').map(Number),d=new Date(Date.UTC(year,month-1,day));
 if(d.getUTCFullYear()!==year||d.getUTCMonth()+1!==month||d.getUTCDate()!==day)return null;
 const mm=pad(month),dd=pad(day),key=mm+dd,official=dayMap?.[key],wd=d.getUTCDay();
 const dateParts=official?.date?.split('\n')||[dd,MONTHS[month-1]];
 const weekdays=official?.weekday?.split('\n')||[DAYS[wd]+' / 星期'+CN_DAYS[wd],''];
 return {year,month,day,mm,dd:dateParts[0],abbr:dateParts[1],weekday:DAYS[wd],weekdayLabel:weekdays[0],lunarLabel:weekdays[1],iso};
}
function loadImage(name){return new Promise((resolve,reject)=>{const im=new Image();im.decoding='async';im.onload=()=>resolve(im);im.onerror=()=>reject(Error('模板资源未能加载: '+name));im.src=new URL('template/'+name,import.meta.url).href})}
let resources;
export async function loadTemplateResources(){
 if(resources)return resources;
 const fontLoads=[
  ['200 92px "Calendar Inter"','02JAN'],['800 104px "Calendar Inter"','02JAN'],
  ['400 10px "Calendar Noto Sans SC"','星期六 农历'],['700 28px "Calendar Noto Sans SC"','日历艺术家'],
  ['400 12px "Calendar Noto Serif SC"','未来一年的期待']
 ].map(([font,s])=>document.fonts?.load?.(font,s)||Promise.resolve());
 const dates=fetch(new URL('template/dates-2027-figma.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('日期源未能加载');return r.json()});
 const [frontLogo,hat,topHalo,bottomHalo,mask,icon,logoType,calendarData]=await Promise.all(['calendar-front-logo.png','birthday-hat.png','top-halo.svg','bottom-halo.svg','logo-mask.svg','logo-icon.svg','logo-type.svg'].map(loadImage).concat([dates,...fontLoads]));
 if(Object.keys(calendarData.days).length!==365)throw Error('正式日期源不完整');
 // Exact SVG mask from Figma; the icon group is 39.0713pt, but only the
 // 20.3496pt rounded-square crop is visible, just like its source layer.
 const mark=document.createElement('canvas');mark.width=mark.height=256;
 const m=mark.getContext('2d');m.drawImage(icon,0,0,256*39.0713/20.3496,256*39.0713/20.3496);m.globalCompositeOperation='destination-in';m.drawImage(mask,0,0,256,256);m.globalCompositeOperation='source-over';
 resources={frontLogo,hat,topHalo,bottomHalo,mark,logoType,days:calendarData.days};
 return resources;
}
function begin(canvas){const ctx=canvas.getContext('2d',{alpha:false});ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.scale(canvas.width/FRAME.width,canvas.height/FRAME.height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';return ctx}
function imageFit(ctx,im,x,y,w,h,cover=false){const iw=im?.naturalWidth||im?.width||0,ih=im?.naturalHeight||im?.height||0;if(!iw||!ih)return;const f=(cover?Math.max:Math.min)(w/iw,h/ih),dw=iw*f,dh=ih*f;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore()}
function font(ctx,size,weight,family){ctx.font=weight+' '+size+'px '+family;ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fontKerning='normal'}
function width(ctx,s,tracking=0){return ctx.measureText(s).width+Math.max(0,seg(s).length-1)*tracking}
function drawText(ctx,text,x,y,{size=12,weight=400,family=NOTO,color=INK,lineH=size*1.3,tracking=0,align='left',maxWidth=Infinity}={}){
 text=String(text??'');if(!text)return;
 font(ctx,size,weight,family);const metric=ctx.measureText(text),ascent=metric.fontBoundingBoxAscent??size*.83,descent=metric.fontBoundingBoxDescent??size*.22;
 let total=width(ctx,text,tracking),left=align==='right'?x-total:align==='center'?x-total*.5:x;
 let yy=y+(lineH-ascent-descent)/2+ascent;
 ctx.fillStyle=color;
 if(!tracking){ctx.fillText(text,left,yy,Math.min(maxWidth,total||maxWidth));return}
 // Prefix advances preserve kerning and precise Figma tracking. Canvas uses
 // raw logical units; no scaled font or screenshot-derived bitmap glyphs.
 const parts=seg(text);let prefix='';
 for(let i=0;i<parts.length;i++){const at=ctx.measureText(prefix).width+i*tracking;ctx.fillText(parts[i],left+at,yy);prefix+=parts[i]}
}
function wrap(ctx,txt,w){const lines=[];for(const para of String(txt).replace(/\r/g,'').split('\n')){let line='';for(const g of seg(para)){if(line&&width(ctx,line+g)>w){if(/^[，。！？、；：）】》」』]/.test(g)&&seg(line).length>2){let a=seg(line),prev=a.pop();lines.push(a.join(''));line=prev+g;continue}lines.push(line);line=''}line+=g}lines.push(line)}return lines}
function textBlock(ctx,text,x,y,w,h,{size=12,min=9,weight=400,family=NOTO,lineH=16.8,color=INK}={}){
 const t=String(text??'').trim();if(!t)return 0;let out=null,ratio=lineH/size;
 for(let sz=size;sz>=min;sz-=.5){font(ctx,sz,weight,family);let lines=wrap(ctx,t,w),lh=sz*ratio;if(lines.length*lh<=h+.1){out={sz,lines,lh};break}}
 if(!out){let sz=min; font(ctx,sz,weight,family);let lines=wrap(ctx,t,w);let lh=sz*ratio;if(lines.length*lh>h){sz=Math.max(5,Math.min(sz,h/(lines.length*ratio)));font(ctx,sz,weight,family);lines=wrap(ctx,t,w);lh=Math.min(sz*ratio,h/lines.length)}out={sz,lines,lh}}
 out.lines.forEach((line,i)=>drawText(ctx,line,x,y+i*out.lh,{size:out.sz,weight,family,lineH:out.lh,color,maxWidth:w}));return out.lines.length*out.lh
}
function singleLine(ctx,text,x,y,w,{size=11,min=7,weight=400,family=NOTO,lineH=13,color=INK}={}){
 let sz=size;const t=String(text||'');for(;sz>min;sz-=.5){font(ctx,sz,weight,family);if(width(ctx,t)<=w)break}drawText(ctx,t,x,y,{size:sz,weight,family,lineH,color,maxWidth:w});
}
function drawPlaceholder(ctx){const y=FRAME.artTop,w=FRAME.width;ctx.fillStyle='#f5f6f6';ctx.fillRect(0,y,w,w);ctx.strokeStyle='#c0c9cc';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(w*.45,y+w*.47);ctx.lineTo(w*.55,y+w*.47);ctx.moveTo(w*.5,y+w*.42);ctx.lineTo(w*.5,y+w*.52);ctx.stroke();drawText(ctx,'上传你的完整作品',w*.5,y+w*.55,{size:10.5,color:'#7a8a90',align:'center',lineH:13})}
function soft(col,amount){return col.map(v=>Math.round(clamp(v*(1-amount)+255*amount,0,255)))}
function halo(ctx,x,y,r,col){ctx.save();const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgb('+col.join(',')+')');g.addColorStop(1,'#fff');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore()}
function wayIcon(ctx,res){ctx.drawImage(res.mark,10.1496582,9,20.349617,20.349617);ctx.drawImage(res.logoType,37.3079,13.749,74.8423,14.5541)}
function drawAvatar(ctx,s,res){
 const x=10.1496582,y=112,r=27;ctx.save();ctx.beginPath();ctx.arc(x+r,y+r,r,0,Math.PI*2);ctx.clip();
 if(s.avatar)imageFit(ctx,s.avatar,x,y,54,54,true);else{ctx.fillStyle=s.palette?'rgb('+soft(s.palette.a,.52).join(',')+')':'#e8e9e7';ctx.fillRect(x,y,54,54);drawText(ctx,seg(s.name||'未')[0],x+r,y+10,{size:22,weight:700,family:NOTO,lineH:34,align:'center'})}
 ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=.7;ctx.beginPath();ctx.arc(x+r,y+r,r-.35,0,Math.PI*2);ctx.stroke();
 if(s.birthday){ // Original separately layered Figma hat (191:133).
  ctx.save();ctx.translate(10.1496582+52.4817006/2,68+61.9136609/2);ctx.rotate(-16.55*Math.PI/180);imageFit(ctx,res.hat,-19.5,-26.5,39,53,true);ctx.restore()
 }
}
export function renderTemplateFront(canvas,s,res,preview=false){
 const c=begin(canvas),d=s.date,W=FRAME.width;
 // 191:98. Exactly the 92pt Extra Light date, -0.7 tracking, 0.8 line height.
 drawText(c,d.dd,6,5,{family:INTER,weight:200,size:92,lineH:73.6,tracking:-.7});
 drawText(c,d.abbr,6,78.6,{family:INTER,weight:200,size:92,lineH:73.6,tracking:-.7});
 imageFit(c,res.frontLogo,265,7,58,19,true);
 // Retain personal attribution in the original reserved number slot rather
 // than introducing a new badge, margin, rule or art overlay.
 drawText(c,'数字日历 · 个人创作',268,48,{size:7.4,lineH:10,color:'#6b7873',family:NOTO});
 drawText(c,d.weekdayLabel,268,62,{size:10,lineH:13,family:NOTO});
 drawText(c,d.lunarLabel,268,75,{size:10,lineH:13,family:NOTO});
 const q=s.quote||(preview?'留给这一天的一句话':'');
 let qh=textBlock(c,q,268,104,112,65,{size:12,min:9,weight:400,family:SONG,lineH:14});
 singleLine(c,'——'+(s.name||'未署名'),268,104+qh+(qh?8:0),112,{size:11,min:7,family:SONG,lineH:13});
 if(s.art)imageFit(c,s.art,0,FRAME.artTop,W,W,false);else if(preview)drawPlaceholder(c);
}
export function renderTemplateBack(canvas,s,res,preview=false){
 const c=begin(canvas),d=s.date;
 // Two editable Figma ellipses: exactly the original centers and radii,
 // with new artwork sampled for color. Neutral preview draws original SVGs.
 if(s.art&&s.palette){halo(c,198.1496582,612,203,soft(s.palette.b,.37));halo(c,352.1496582,52,125,soft(s.palette.a,.58))}
 else{c.drawImage(res.bottomHalo,-4.8503418,409,406,406);c.drawImage(res.topHalo,227.1496582,-73,250,250)}
 wayIcon(c,res);drawAvatar(c,s,res);
 const name=s.name||'未署名';let y=112;
 // Preserve the source 28pt hierarchy for ordinary names. Reduce just enough
 // for compact mixed Latin/CJK names rather than leaving a final orphaned letter.
 let fitName=28;for(;fitName>22;fitName-=.5){font(c,fitName,700,NOTO);if(width(c,name)<=184)break}
 let nameH=textBlock(c,name,190,y,184,72,{size:fitName,min:16,weight:700,family:NOTO,lineH:fitName*36/28});y+=nameH+14;
 let intro=s.intro||(preview?'写一点关于你自己':'');
 let social=s.social||(preview?'你的社交媒体账号（可选）':'');
 let introH=textBlock(c,intro,190,y,184,Math.min(30,Math.max(15,248-y-(social?27:0))),{size:10,min:8,family:NOTO,lineH:15});
 if(introH)y+=introH+14;
 if(social)textBlock(c,social,190,y,184,Math.max(13,Math.min(26,250-y)),{size:10,min:7,family:NOTO,lineH:13});
 drawText(c,'未来一年的期待',190.1496582,262,{size:10,lineH:12,family:NOTO});
 textBlock(c,s.wish||(preview?'把你的期待留给2027年的自己。':''),190,278,184,121,{size:12,min:9,family:SONG,lineH:16.8});
 drawText(c,d.dd,392.1496582,407,{family:INTER,weight:800,size:104,lineH:93.6,tracking:-3,align:'right'});
 drawText(c,d.abbr,392.1496582,500.6,{family:INTER,weight:800,size:104,lineH:93.6,tracking:-3,align:'right'});
 drawText(c,'2027 / 共创日历 · 数字日历（个人）',10.1496582,576,{family:FOOT,weight:400,size:7,lineH:10});
}
