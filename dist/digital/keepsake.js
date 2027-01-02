import {createCalendarModel} from "./model.js";
import {chooseGlass} from "./glass-material.js";
const W=1920,H=1080;
const CJK='-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans CJK SC","Microsoft Yahei",sans-serif';
const SONG='"Noto Serif CJK SC","Songti SC","STSong",serif';
const MONTH=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
const pad=n=>String(n).padStart(2,'0');
function tint(v,fallback='#ffffff'){return /^#[0-9a-f]{6}$/i.test(v||'')?v:fallback}
function color(hex,alpha){let m=hex.slice(1).match(/../g).map(x=>parseInt(x,16));return 'rgba('+m.join(',')+','+alpha+')'}
function ellipseGlow(ctx,hex,x,y,rx,ry,strength=1){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);let g=ctx.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color(hex,strength));g.addColorStop(.42,color(hex,strength*.78));g.addColorStop(.76,color(hex,strength*.33));g.addColorStop(1,color(hex,0));ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
// Convert valid CSS HSL/RGB tokens to a color usable by opacity-controlled
// Canvas gradients. Let the browser perform CSS color parsing, not a guess.
function cssHex(value,fallback){
 const sample=document.createElement('canvas');sample.width=sample.height=1;
 const c=sample.getContext('2d',{willReadFrequently:true});
 c.fillStyle=fallback;
 if(typeof value==='string')c.fillStyle=value;
 c.fillRect(0,0,1,1);
 let data=c.getImageData(0,0,1,1).data;
 return '#'+Array.from(data.slice(0,3),n=>n.toString(16).padStart(2,'0')).join('');
}
function drawAmbient(ctx,mode,colors,im){
 const a=cssHex(colors?.[0],'#536669'),b=cssHex(colors?.[1],'#8ba0a8');
 // Same two large fields as the live viewport. Base is fully colored,
 // not mixed over white, so no washed-out white remains in Color mode.
 const base=ctx.createLinearGradient(0,0,W,H);base.addColorStop(0,b);base.addColorStop(1,a);
 ctx.fillStyle=base;ctx.fillRect(0,0,W,H);
 ellipseGlow(ctx,b,W*.12,H*.90,W*.85,H*.90,1);
 ellipseGlow(ctx,a,W*.80,H*.06,W*1.08,H*1.10,1);
 if(mode==='art'){
  if(!im)throw Error('原作背景无法载入');
  let src=im;
  // Browser canvases supporting filter use the same 48px-style image blur.
  // For older iOS canvases, a low-resolution resample yields a smooth,
  // authentic image-based atmosphere rather than substituting another image.
  const haveFilter=('filter' in ctx);
  if(!haveFilter){
   const small=document.createElement('canvas');
   small.width=small.height=18;
   const cc=small.getContext('2d');cc.imageSmoothingQuality='high';cc.drawImage(im,0,0,18,18);src=small;
  }
  const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height,scale=Math.max(W/sw,H/sh)*1.22,ww=sw*scale,hh=sh*scale;
  ctx.save();
  if(haveFilter)ctx.filter='blur(60px) saturate(96%)';
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(src,(W-ww)/2,(H-hh)/2,ww,hh);
  ctx.restore();
 }
 // Match the viewport's subtle dark scrim. Art receives the full strength;
 // the generated color-field mode receives 22% of that scrim.
 const amount=mode==='art'?1:.22;
 const scrim=ctx.createLinearGradient(0,H*.13,W,H*.87);
 scrim.addColorStop(0,'rgba(13,24,27,'+(.42*amount)+')');
 scrim.addColorStop(1,'rgba(16,27,31,'+(.26*amount)+')');
 ctx.fillStyle=scrim;ctx.fillRect(0,0,W,H);
}
function pathRound(ctx,x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else{ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r)}ctx.closePath()}
// Actual underlying frame is the glass medium. Its hue and composition remain
// visible: no white bulk wash, synthetic frosted fill, or pale color blobs.
function clearLiquidGlass(ctx,x,y,w,h,r){
 const copy=document.createElement('canvas'),margin=26;
 const sx=Math.max(0,Math.floor(x-margin)),sy=Math.max(0,Math.floor(y-margin));
 copy.width=Math.min(W-sx,Math.ceil(x+w+margin)-sx);
 copy.height=Math.min(H-sy,Math.ceil(y+h+margin)-sy);
 const bc=copy.getContext('2d',{willReadFrequently:true});
 bc.drawImage(ctx.canvas,sx,sy,copy.width,copy.height,0,0,copy.width,copy.height);
 // Read actual composited pixels, excluding the surrounding shadow/rim and
 // any original output below the glass. All samples are genuine RGB.
 const patch=document.createElement('canvas');patch.width=7;patch.height=9;
 const pc=patch.getContext('2d',{willReadFrequently:true});
 pc.imageSmoothingEnabled=true;pc.imageSmoothingQuality='high';
 pc.drawImage(copy,x-sx+12,y-sy+12,w-24,h-24,0,0,7,9);
 let bits=pc.getImageData(0,0,7,9).data,samples=[];
 for(let i=0;i<bits.length;i+=4)samples.push(Array.from(bits.slice(i,i+3)));
 let material=chooseGlass(samples),brightness=Number.isFinite(material?.brightness)?Math.max(.45,Math.min(1.10,material.brightness)):1;
 let veil=Number.isFinite(material?.veil)?Math.max(0,Math.min(.65,material.veil)):0;
 const lightInk=!!material?.lightInk;
 const rimSample=(u,v)=>{
  let at=(Math.round(v*8)*7+Math.round(u*6))*4;
  return '#'+Array.from(bits.slice(at,at+3),n=>n.toString(16).padStart(2,'0')).join('');
 };
 // Shadow is a thin outline only. The interior does not receive opaque fill.
 ctx.save();ctx.shadowColor='rgba(9,20,27,.29)';ctx.shadowBlur=28;ctx.shadowOffsetY=9;
 ctx.strokeStyle='rgba(13,25,31,.19)';ctx.lineWidth=2;pathRound(ctx,x,y,w,h,r);ctx.stroke();ctx.restore();
 ctx.save();pathRound(ctx,x,y,w,h,r);ctx.clip();
 let zoom=1.024,cx=x+w/2,cy=y+h/2;
 const filter=('filter' in ctx);
 if(filter)ctx.filter='blur(3.5px) saturate(1.04) brightness('+brightness+')';
 ctx.drawImage(copy,cx+(sx-cx)*zoom,cy+(sy-cy)*zoom,copy.width*zoom,copy.height*zoom);
 if(filter)ctx.filter='none';
 // Older canvases lack filter. Their fallback still preserves the artwork
 // and handles required darkening with a single transparent black veil.
 if(!filter&&brightness<1)veil=1-(1-veil)*brightness;
 if(veil>0){ctx.fillStyle='rgba(0,0,0,'+veil+')';ctx.fillRect(x,y,w,h)}
 ctx.restore();
 // Thin, angle-dependent specular edge, sampled from the visible background.
 // Only the contour reflects white light, never the material's interior.
 const edge=ctx.createLinearGradient(x,y,x+w,y+h);
 edge.addColorStop(0,'rgba(255,255,255,.87)');
 edge.addColorStop(.16,color(rimSample(.2,.12),.76));
 edge.addColorStop(.24,'rgba(255,255,255,.62)');
 edge.addColorStop(.48,'rgba(255,255,255,.09)');
 edge.addColorStop(.65,color(rimSample(.7,.72),.48));
 edge.addColorStop(.80,'rgba(255,255,255,.16)');
 edge.addColorStop(.94,'rgba(255,255,255,.72)');
 edge.addColorStop(1,'rgba(255,255,255,.48)');
 ctx.save();ctx.strokeStyle=edge;ctx.lineWidth=1.65;pathRound(ctx,x+.8,y+.8,w-1.6,h-1.6,r-.8);ctx.stroke();
 const inset=ctx.createLinearGradient(x+w,y,x,y+h);inset.addColorStop(0,'rgba(255,255,255,.12)');inset.addColorStop(.40,'rgba(12,22,29,.15)');inset.addColorStop(.9,'rgba(255,255,255,.25)');inset.addColorStop(1,'rgba(255,255,255,.46)');
 ctx.strokeStyle=inset;ctx.lineWidth=.65;pathRound(ctx,x+2.7,y+2.7,w-5.4,h-5.4,r-2.7);ctx.stroke();ctx.restore();
 return lightInk;
}
function imageFit(ctx,im,x,y,w,h,align='center'){
 let iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,s=Math.min(w/iw,h/ih),rw=s*iw,rh=s*ih;
 ctx.drawImage(im,align==='left'?x:align==='right'?x+w-rw:x+(w-rw)/2,y+(h-rh)/2,rw,rh);return {width:rw,height:rh}
}
async function load(path){let i=new Image();i.decoding='async';i.src=path;await i.decode();if(!i.naturalWidth)throw Error('图片未能载入：'+path);return i}
function graphemes(s){
 if(typeof Intl.Segmenter==='function')return Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(s),z=>z.segment);
 return Array.from(s)
}
function trackedLabel(ctx,text,x,y,ink){
 ctx.save();ctx.font='400 20px '+CJK;ctx.fillStyle=ink;ctx.textAlign='left';ctx.textBaseline='top';
 // Slight tracking clarifies these as quiet metadata rather than headlines.
 for(const g of graphemes(text)){ctx.fillText(g,x,y);x+=ctx.measureText(g).width+1.25}
 ctx.restore();
}
function lineBreaks(ctx,text,max){
 let result=[];
 for(let paragraph of String(text).split('\n')){
  let units=graphemes(paragraph),line='';
  for(let u of units){
   if(line&&ctx.measureText(line+u).width>max){
    // Move the prior glyph with its closing punctuation, so punctuation does not
    // start a new line. Do not rewrite, omit or normalize the artist’s original.
    if(/^[，。！？、：；）》】」』〕]/.test(u)){
     let g=graphemes(line),last=g.pop();
     if(g.length){result.push(g.join(''));line=last+u;continue}
    }
    result.push(line);line=''
   }
   line+=u
  }
  result.push(line)
 }
 return result
}
function fittedText(ctx,text,desired,max,min,font,maxLines){
 let size=desired,lines=[];
 do{ctx.font=(font===SONG?'500 ':'650 ')+size+'px '+font;lines=lineBreaks(ctx,text,max);if(lines.length<=maxLines||size<=min)break;size-=1}while(true);
 return {size,lines,lineH:Math.round(size*1.61)}
}
export async function saveKeepsake({entry,angle=0,pitch=.15,progress=0,entries,readImage,sceneCanvas,ambient}){
 if(!entry||!Array.isArray(entries)||!entries.length)throw Error('暂无可留影的日历作品');
 const p=Number.isFinite(progress)?Math.max(0,Math.min(entries.length-1,progress)):Math.max(0,entries.findIndex(e=>e.key===entry.key));
 const mode=(ambient?.mode==='art'||ambient?.mode==='color')?ambient.mode:'white',immersive=mode!=='white';
 const brandWay='data/waytoagi'+(immersive?'-white':'')+'.png',brandCalendar='data/calendar'+(immersive?'-white':'')+'.png';
 let set=new Set([brandWay,brandCalendar,entry.avatar].filter(Boolean));
 if(mode==='art'){if(!entry.ambientArt)throw Error('本页没有原作背景');set.add(entry.ambientArt)}
 for(let i=Math.max(0,Math.floor(p)-2);i<=Math.min(entries.length-1,Math.ceil(p)+2);i++){
  let e=entries[i];if(e.front)set.add(e.front);if(e.back)set.add(e.back)
 }
 if(entry.wishImage&&!entry.wish)set.add(entry.wishImage);
 const cache=new Map();await Promise.all([...set].map(async f=>{
  let a=readImage?.(f);if(a&&(a.naturalWidth||a.width)&&(!('complete' in a)||a.complete))cache.set(f,a);else cache.set(f,await load(f))
 }));
 try{await document.fonts.ready;await document.fonts.load('140px BarlowC')}catch(_){}
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('无法创建图片画布');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
 const top=tint(entry.backTints?.[0]||entry.backTintTop),bottom=tint(entry.backTints?.[1]||entry.backTintBottom);
 // Colors are the actual two blurred color regions extracted from the current
 // back page. Monthly pages have white backs and therefore no invented tone.
 if(immersive)drawAmbient(ctx,mode,ambient?.colors,cache.get(entry.ambientArt));
 else{
  ellipseGlow(ctx,top,W*.70,H*.14,W*.46,H*.55,.59);
  ellipseGlow(ctx,bottom,W*.11,H*.85,W*.48,H*.55,.64);
 }
 // Re-use the calendar model, including the actual page orientation, thickness,
 // camera pitch and partial-turn progress. Copy its rendered buffer immediately.
 let scene=document.createElement('canvas');
 scene.style.cssText='position:fixed;left:-4500px;top:0;width:1064px;height:840px;display:block;pointer-events:none;z-index:-10000';
 scene.setAttribute('aria-hidden','true');document.body.append(scene);
 let rendered=false;
 try{
  const model=createCalendarModel(scene);model.resize();
  model.draw({progress:p,entries,readImage:path=>cache.get(path)||readImage?.(path)||null,angle,pitch});
  const proof=document.createElement('canvas');proof.width=50;proof.height=40;
  let pp=proof.getContext('2d');pp.drawImage(scene,0,0,50,40);
  const bits=pp.getImageData(0,0,50,40).data;let opaque=0;for(let i=3;i<bits.length;i+=4)if(bits[i]>80)opaque++;
  if(opaque>20){ctx.drawImage(scene,62,151,1064,840);rendered=true}
  // The snapshot owns only this separate WebGL context. Do not touch the live renderer.
  const gl=scene.getContext('webgl');gl?.getExtension('WEBGL_lose_context')?.loseContext();
 }finally{scene.remove()}
 // A fallback to the real live canvas is safe only if an actual drawn page exists.
 if(!rendered&&sceneCanvas){
  const tiny=document.createElement('canvas');tiny.width=tiny.height=30;const c=tiny.getContext('2d');c.drawImage(sceneCanvas,0,0,30,30);
  const b=c.getImageData(0,0,30,30).data;let n=0;for(let i=3;i<b.length;i+=4)if(b[i]>80)n++;
  if(n>20){imageFit(ctx,sceneCanvas,62,151,1064,840);rendered=true}
 }
 if(!rendered)throw Error('无法截取当前日历图像，请稍后再试');
 const way=cache.get(brandWay),logo=cache.get(brandCalendar);
 imageFit(ctx,way,84,52,240,45,'left');imageFit(ctx,logo,W-255,47,170,54,'right');
 // Editorial date and authentic artist expectation. The glass follows the
 // existing live page hierarchy but contains no interactive button or controls.
 const X=1191,M=645,padX=36,inner=M-padX*2,month=entry.kind==='month',num=pad(entry.month),day=pad(entry.day);
 const avatar=cache.get(entry.avatar),hat=!!entry.avatarHasFullHat,avWidth=avatar?(hat?108:102):0,avHeight=avatar?(hat?174:102):0;
 const nameText=entry.author||'未署名',wishText=String(entry.wish||'');
 let name=fittedText(ctx,nameText,38,inner-avWidth-(avatar?24:0),24,CJK,2);
 let wish=wishText?fittedText(ctx,wishText,34,inner,22,SONG,6):{size:28,lines:['本页未附寄语。'],lineH:46};
 const wishesPic=cache.get(entry.wishImage),pictureHeight=(!wishText&&wishesPic)?Math.min(250,inner*(wishesPic.naturalHeight/wishesPic.naturalWidth)):0;
 let artistH=Math.max(avHeight,name.lines.length*name.lineH+31,78),contentH=artistH+31+38+Math.max(pictureHeight,wish.lines.length*wish.lineH)+52,glassH=contentH+42;
 // Height follows the full text, never truncating an artist's wish.
 if(glassH>660&&wish.size>22&&wishText){wish=fittedText(ctx,wishText,27,inner,20,SONG,6);contentH=artistH+31+38+wish.lines.length*wish.lineH+52;glassH=contentH+42}
 let whole=195+glassH,Y=Math.max(136,Math.round((H-whole)*.5)),gY=Y+195;
 ctx.save();if(immersive){ctx.shadowColor='#18232b55';ctx.shadowBlur=10;ctx.shadowOffsetY=1}ctx.fillStyle=immersive?'#fff':'#526057';ctx.font='400 23px '+CJK;ctx.textBaseline='top';ctx.textAlign='left';ctx.fillText(month?'月历作品':'日历作品',X,Y+1);
 const week=month?'':'  /  '+new Intl.DateTimeFormat('en-GB',{weekday:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2027,entry.month-1,entry.day))).toUpperCase();
 ctx.fillStyle=immersive?'#fff':'#707b74';ctx.font='400 27px BarlowC,"Arial Narrow",sans-serif';ctx.textAlign='right';ctx.fillText(MONTH[entry.month-1]+week,X+M,Y);
 ctx.textAlign='left';ctx.fillStyle=immersive?'#fff':'#1b211d';ctx.font='400 154px BarlowC,"Arial Narrow",sans-serif';const date=month?num:num+'.'+day;ctx.fillText(date,X,Y+39);
 if(month){const dw=ctx.measureText(date).width;ctx.font='400 34px '+CJK;ctx.fillText('月',X+dw+14,Y+143)}
 ctx.restore();
 let lightInk=false;
 if(immersive)lightInk=clearLiquidGlass(ctx,X,gY,M,glassH,34);
 else{
  ctx.save();ctx.shadowColor='rgba(50,68,59,.13)';ctx.shadowBlur=39;ctx.shadowOffsetY=10;ctx.fillStyle='rgba(245,247,246,.86)';pathRound(ctx,X,gY,M,glassH,34);ctx.fill();ctx.restore();
  ctx.save();pathRound(ctx,X,gY,M,glassH,34);ctx.clip();ctx.fillStyle='rgba(255,255,255,.83)';ctx.fillRect(X,gY,M,glassH);
  ellipseGlow(ctx,top,X+M*.88,gY-10,M*.85,glassH*.80,.66);
  ellipseGlow(ctx,bottom,X+55,gY+glassH,M*.85,glassH*.75,.60);
  const g=ctx.createLinearGradient(X,gY,X+M,gY+glassH);g.addColorStop(0,'rgba(255,255,255,.65)');g.addColorStop(.45,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,.02)');ctx.fillStyle=g;ctx.fillRect(X,gY,M,glassH);
  ctx.restore();ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=2.2;pathRound(ctx,X+1,gY+1,M-2,glassH-2,33);ctx.stroke();
 }
 const ink=immersive?(lightInk?'#f9fcff':'#101b20'):'#1d261f';
 const mutedInk=immersive?(lightInk?'#eef5f8':'#162129'):'#617068';
 const quoteInk=immersive?ink:'#26342b';
 const sectionInk=immersive?mutedInk:'#55655b';
 let headY=gY+padX;
 if(avatar){
  if(!hat){ctx.save();ctx.beginPath();ctx.arc(X+padX+avWidth/2,headY+artistH/2,avWidth/2,0,Math.PI*2);ctx.clip()}
  imageFit(ctx,avatar,X+padX,headY+artistH-avHeight,avWidth,avHeight);
  if(!hat)ctx.restore();
  const r=hat?49:50,AX=X+padX+avWidth/2,AY=headY+artistH-r;const ring=ctx.createLinearGradient(AX-r,AY+r,AX+r,AY-r);ring.addColorStop(0,bottom);ring.addColorStop(.30,'#ffffff');ring.addColorStop(.64,top);ring.addColorStop(.9,'#ffffff');ctx.beginPath();ctx.arc(AX,AY,r,0,Math.PI*2);ctx.strokeStyle=ring;ctx.lineWidth=3;ctx.stroke();
  if(hat){ // redraw the authentic crown atop the glass perimeter
   const ay=headY+artistH-avHeight;ctx.save();ctx.beginPath();ctx.rect(X+padX,ay,avWidth,avHeight*.49);ctx.clip();imageFit(ctx,avatar,X+padX,ay,avWidth,avHeight);ctx.restore();
  }
 }
 let nX=X+padX+avWidth+(avatar?24:0),nY=headY+Math.max(0,artistH-(name.lines.length*name.lineH+40));
 ctx.textBaseline='top';trackedLabel(ctx,'日历艺术家',nX,nY,mutedInk);
 ctx.font='650 '+name.size+'px '+CJK;ctx.fillStyle=ink;for(let i=0;i<name.lines.length;i++)ctx.fillText(name.lines[i],nX,nY+33+i*name.lineH);
 const ruleY=headY+artistH+23;ctx.strokeStyle=immersive?(lightInk?'rgba(255,255,255,.30)':'rgba(13,28,38,.26)'):'rgba(90,118,103,.21)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X+padX,ruleY);ctx.lineTo(X+M-padX,ruleY);ctx.stroke();
 trackedLabel(ctx,'未来一年的期待',X+padX,ruleY+22,sectionInk);
 let textY=ruleY+61;
 if(pictureHeight){imageFit(ctx,wishesPic,X+padX,textY,inner,pictureHeight,'left')}
 else{
  ctx.font='500 '+wish.size+'px '+SONG;ctx.fillStyle=quoteInk;
  for(let i=0;i<wish.lines.length;i++)ctx.fillText(wish.lines[i],X+padX,textY+i*wish.lineH)
 }
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('未能生成 PNG 图片');
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;
 let author=nameText.replace(/[\\/:*?"<>|\r\n]/g,'-').slice(0,50);
 a.download='2027共创日历-'+(month?num+'月':num+'.'+day)+'-'+author+'-留影.png';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 return {ok:true,width:W,height:H}
}
