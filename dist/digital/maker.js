import {loadTemplateResources,templateDateInfo,renderTemplateFront,renderTemplateBack} from "./calendar-template.js";
import {createMakerPreview} from "./maker-3d.js";
/* Personal calendar creator. All uploaded bytes stay inside the page; no API,
   analytics, submission, storage or mutation of the 377-record archive. */
const W=1200,H=1800,SW=1800,SH=2400;
const SANS='-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const SERIF='"Noto Serif CJK SC","Songti SC","STSong",serif';
const COND='BarlowC,"Arial Narrow",sans-serif';
const MONTHS=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const DOW=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const pad=n=>String(n).padStart(2,'0'), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const segments=s=>typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(s),x=>x.segment):Array.from(s);
function dateInfo(str,resources){return templateDateInfo(str,resources?.days)}
function fitImage(ctx,im,x,y,w,h,cover=false){
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
 if(!iw||!ih)return;
 const f=(cover?Math.max:Math.min)(w/iw,h/ih),dw=iw*f,dh=ih*f;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore();
}
function line(ctx,x1,y1,x2,y2,col='#e4e7e8',width=2){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.restore()}
function type(ctx,txt,x,y,size,weight='400',font=SANS,color='#1c1d20',align='left'){
 ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='top';ctx.fillText(String(txt),x,y);
}
function oneLine(ctx,txt,x,y,maxW,max=45,min=23,font=SANS,weight='600',color='#1c1d20',align='left'){
 let n=max;ctx.font=weight+' '+n+'px '+font;
 while(n>Math.min(14,min)&&ctx.measureText(txt).width>maxW){n--;ctx.font=weight+' '+n+'px '+font}
 // A 24-character CJK or emoji nickname can exceed the original minimum.
 // Size it proportionally; the final bounds guard also covers fallback fonts.
 ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='top';ctx.fillText(String(txt),x,y,maxW);
}
function wrap(ctx,text,width){
 const out=[];
 for(const p of String(text).replace(/\r/g,'').split('\n')){
  let s='';
  for(const ch of segments(p)){
   if(s&&ctx.measureText(s+ch).width>width){
    // Keep closing punctuation with a preceding character.
    if(/^[，。！？、；：）】》」』]/.test(ch)&&segments(s).length>2){let a=segments(s),last=a.pop();out.push(a.join(''));s=last+ch;continue}
    out.push(s);s='';
   }
   s+=ch;
  }
  out.push(s);
 }
 return out;
}
function paragraph(ctx,txt,x,y,w,h,{max=48,min=23,weight='400',font=SANS,color='#283033',leading=1.46,placeholder=''}={}){
 const original=String(txt||placeholder).trim();if(!original)return 0;
 // Preserve the user's paragraphs wherever they fit. For unusually many
 // hard breaks, compact layout whitespace rather than silently discard glyphs.
 const compact=original.replace(/\s+/g,' ').trim(),variants=[original,...(compact!==original?[compact]:[])];
 let fit=null;
 for(const [upper,lower] of [[max,min],[min-1,10]]){
  for(const t of variants){
   for(let size=upper;size>=lower;size--){
    ctx.font=weight+' '+size+'px '+font;const lines=wrap(ctx,t,w);
    if(lines.length*size*leading<=h){
     fit={size,lines};break;
    }
   }
   if(fit)break;
  }
  if(fit)break;
 }
 // With the on-screen 60 / 280 code-unit limits this branch is only
 // defensive for a future caller. Never paint past the available region.
 if(!fit){ctx.font=weight+' 10px '+font;let lines=wrap(ctx,compact,w);fit={size:Math.min(10,h/(lines.length*leading)),lines}}
 const {size,lines}=fit;ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+font;
 lines.forEach((l,i)=>ctx.fillText(l,x,y+i*size*leading,w));return lines.length*size*leading;
}
function round(ctx,x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else {ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r)}ctx.closePath()}
const neutral={dark:'#31506a',a:[162,191,207],b:[207,219,232]};
function paletteFrom(im){
 if(!im)return neutral;
 const s=document.createElement('canvas');s.width=s.height=24;const c=s.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,24,24);fitImage(c,im,0,0,24,24);
 let data;try{data=c.getImageData(0,0,24,24).data}catch{return neutral}
 const sample=(from,to)=>{let t=[0,0,0],n=0;for(let i=from*24;i<to*24;i++){
  const a=[data[i*4],data[i*4+1],data[i*4+2]],l=a[0]*.2126+a[1]*.7152+a[2]*.0722,chrom=Math.max(...a)-Math.min(...a);
  if(l>248||l<18)continue;const k=.28+chrom/90;t=t.map((x,j)=>x+a[j]*k);n+=k;
 }return n?t.map(x=>Math.round(x/n)):null}
 let a=sample(0,12)||sample(0,24)||neutral.a,b=sample(12,24)||a;
 let rgb=a.map(x=>Math.round(clamp(x*.48+12,18,118)));
 return {dark:'rgb('+rgb.join(',')+')',a:a.map(x=>Math.round(x*.68+255*.32)),b:b.map(x=>Math.round(x*.64+255*.36))};
}
function glow(ctx,col,x,y,r,strength=.30){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col.join(',')+','+strength+')');g.addColorStop(.52,'rgba('+col.join(',')+','+strength*.62+')');g.addColorStop(1,'rgba('+col.join(',')+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
function base(ctx,w=W,h=H){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)}
function badge(ctx,x,y,align='left'){
 const width=168,left=align==='right'?x-width:x;
 ctx.strokeStyle='#b2b8bb';ctx.lineWidth=2;round(ctx,left,y,width,54,27);ctx.stroke();
 ctx.fillStyle='#252c30';ctx.beginPath();ctx.arc(left+24,y+27,4.8,0,Math.PI*2);ctx.fill();
 type(ctx,'数字日历',left+45,y+12,29,'600',SANS,'#252c30');
}
function pageFooter(ctx,p){
 line(ctx,64,1694,1136,1694,'#d8dcdf',2);
 type(ctx,'个人创作 · 非官方共创档案',64,1730,23,'400',SANS,'#717a80');
 type(ctx,p.date.iso,1136,1726,29,'500',COND,'#717a80','right');
}
function placeholder(ctx,x,y,w,h){
 ctx.fillStyle='#f5f6f6';ctx.fillRect(x,y,w,h);
 line(ctx,x+w*.43,y+h*.48,x+w*.57,y+h*.48,'#c4cbcf',2);
 line(ctx,x+w*.50,y+h*.43,x+w*.50,y+h*.53,'#c4cbcf',2);
 type(ctx,'上传你的作品',x+w/2,y+h*.58,31,'500',SANS,'#8b9396','center');
}
function renderShare(canvas,front,back,state){
 canvas.width=SW;canvas.height=SH;const c=canvas.getContext('2d',{alpha:false}),d=state.date,p=state.palette;base(c,SW,SH);
 glow(c,p.a,1720,10,1250,.20);glow(c,p.b,40,2320,1200,.15);
 badge(c,96,86);type(c,'2027  /  PERSONAL EDITION',1700,96,37,'500',COND,'#687177','right');
 type(c,d.mm+'.'+d.dd,87,198,284,'400',COND,'#172127');
 type(c,d.abbr+'  /  '+d.weekday,106,461,47,'500',COND,'#687177');
 type(c,'日历创作者',1115,288,34,'400',SANS,'#687177');
 oneLine(c,state.name||'未署名',1115,355,582,58,27,SANS,'600','#172127');
 const x=88,y=620,w=802,h=1203;
 for(const [i,im] of [front,back].entries()){
  const gx=x+i*(w+20);c.save();c.shadowColor='rgba(20,31,44,.17)';c.shadowBlur=34;c.shadowOffsetY=19;c.fillStyle='#fff';c.fillRect(gx,y,w,h);c.restore();c.drawImage(im,gx,y,w,h);c.strokeStyle='rgba(80,96,110,.12)';c.lineWidth=1;c.strokeRect(gx,y,w,h);
 }
 type(c,'正面',x,y+h+30,23,'400',SANS,'#687177');
 type(c,'背面',x+w+20,y+h+30,23,'400',SANS,'#687177');
 if(state.quote)paragraph(c,state.quote,96,1975,1605,200,{max:57,min:27,leading:1.35,font:SERIF,weight:'500',color:p.dark});
 line(c,96,2228,1703,2228,'#d4dcdf',2);
 type(c,'个人数字日历 · 自主创作 · 非官方共创档案',96,2272,27,'400',SANS,'#657177');
 type(c,d.iso,1703,2268,40,'500',COND,'#657177','right');
}
function dateFromEntry(e){return '2027-'+pad(clamp(Number(e?.month)||1,1,12))+'-'+pad(clamp(Number(e?.day)||1,1,31))}
const icon={
 upload:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="6" width="16" height="14" rx="2" stroke="currentColor" stroke-width="1.45"/><path d="M12 3v9m-3-6 3-3 3 3M7 16l4-4 3 3 2-2 2 2" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 save:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 16v3a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function markup(){return `
<div class="cdm-head"><div><span class="cdm-kicker"><i></i> 数字日历 · PERSONAL EDITION</span><h2 id="cdmTitle">做一页属于你的2027</h2><p>沿用共创日历正式印刷正反面模板，写下只属于你的这一天。</p></div><div class="cdm-head-actions"><button type="button" class="cdm-mobile-jump" id="cdmJump" aria-label="跳转到实时预览">预览</button><button type="button" class="dismiss cdm-dismiss" aria-label="关闭个人数字日历编辑器">关闭</button></div></div>
<div class="cdm-body">
 <form class="cdm-form" novalidate>
  <div class="cdm-field"><div class="cdm-labelline"><label for="cdmDate">日期 <span>*</span></label><button type="button" class="cdm-inline" id="cdmCurrent">用当前日期</button></div><input type="date" id="cdmDate" min="2027-01-01" max="2027-12-31" required></div>
  <div class="cdm-field"><label for="cdmName">创作者昵称（可选）</label><input type="text" id="cdmName" maxlength="24" placeholder="你希望怎样署名？" autocomplete="nickname"></div>
  <div class="cdm-field"><label for="cdmIntro">自我介绍（可选）</label><input type="text" id="cdmIntro" maxlength="42" placeholder="让大家认识一下你"></div><div class="cdm-field"><label for="cdmSocial">自媒体账号（可选）</label><input type="text" id="cdmSocial" maxlength="42" placeholder="如：小红书 / 微信公众号"></div><div class="cdm-file-row">
   <div class="cdm-uploadfield"><label for="cdmArt" class="cdm-upload" id="cdmArtLabel">${icon.upload}<strong>上传作品 <span>*</span></strong><small id="cdmArtName">保留完整原图</small><input type="file" id="cdmArt" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" aria-describedby="cdmPrivacy"></label><button type="button" class="cdm-inline cdm-remove" id="cdmArtRemove" hidden>移除作品</button></div>
   <div class="cdm-uploadfield"><label for="cdmAvatar" class="cdm-upload" id="cdmAvatarLabel">${icon.upload}<strong>上传头像</strong><small id="cdmAvatarName">可选 · 无图用昵称</small><input type="file" id="cdmAvatar" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" aria-describedby="cdmPrivacy"></label><button type="button" class="cdm-inline cdm-remove" id="cdmAvatarRemove" hidden>移除头像</button></div>
  </div>
  <div class="cdm-field"><div class="cdm-labelline"><label for="cdmQuote">给这一天的一句话</label><output id="cdmQuoteCount" for="cdmQuote"></output></div><textarea id="cdmQuote" rows="2" maxlength="60" placeholder="作品的短句，也可以留白。"></textarea></div>
  <div class="cdm-field"><div class="cdm-labelline"><label for="cdmWish">未来一年的期待</label><output id="cdmWishCount" for="cdmWish"></output></div><textarea id="cdmWish" rows="4" maxlength="108" placeholder="写给未来一年的自己（建议100字以内）"></textarea></div>
  <label class="cdm-check" for="cdmBirthday"><input type="checkbox" id="cdmBirthday"><span>这一天是我的生日</span><small>在头像上添一顶生日帽</small></label>
  <p class="cdm-private" id="cdmPrivacy">作品和头像仅在本机浏览器中处理，不会上传、不会提交，也不会更改已收录的 377 页正式共创日历。</p><p class="cdm-template-note">源自 <a href="https://www.figma.com/design/vsde1P7EEoNaHCg9Tkjr56/?node-id=191-84" target="_blank" rel="noopener">2027共创日历 Figma 正式模板</a>；版式、日期与原版品牌资产保持一致。汉仪玄宋、方正兰亭细黑无授权网页字库时，使用开源思源宋体／黑体替代，字形可能因设备而异。</p>
 </form>
 <div class="cdm-preview">
  <div class="cdm-previewhead"><div><h3>实时预览</h3><small>Figma 正式模板 · 140 × 210 mm</small></div><div role="group" class="cdm-tabs" aria-label="预览页面"><button type="button" data-view="both" aria-pressed="true">双页</button><button type="button" data-view="front" aria-pressed="false">正面</button><button type="button" data-view="back" aria-pressed="false">背面</button><button type="button" data-view="3d" aria-pressed="false">实物</button></div></div>
  <div class="cdm-pages" data-view="both"><figure class="cdm-front"><canvas id="cdmFront" width="1200" height="1800" role="img" aria-label="个人数字日历正面预览"></canvas><figcaption>正面 · 作品</figcaption></figure><figure class="cdm-back"><canvas id="cdmBack" width="1200" height="1800" role="img" aria-label="个人数字日历背面预览"></canvas><figcaption>背面 · 创作者与寄语</figcaption></figure><figure class="cdm-model"><canvas id="cdmModel" role="img" aria-label="数字日历银环实物模型预览"></canvas><div class="cdm-model-controls"><button type="button" data-model-face="front" aria-pressed="true">看正面</button><button type="button" data-model-face="back" aria-pressed="false">看背面</button></div><figcaption>实物模型示意 · 仅当前个人数字日历页 · 左右拖动旋转</figcaption><small id="cdmModelStatus" role="status"></small></figure></div>
  <div class="cdm-export">
    <button type="button" class="glass-button cdm-export-btn" data-export="front">${icon.save} 保存正面</button>
    <button type="button" class="glass-button cdm-export-btn" data-export="back">${icon.save} 保存背面</button>
    <button type="button" class="glass-button cdm-share cdm-export-btn" data-export="share">${icon.save} 保存双页海报 <span>3:4</span></button>
  </div>
  <div class="cdm-status" role="status" aria-live="polite"></div>
 </div>
</div>`}
export function installCalendarMaker({entries=[],getEntry,onToast}={}){
 let dialog=document.getElementById('calendarMaker');
 if(dialog&&dialog.__maker)return dialog.__maker;
 dialog=document.createElement('dialog');dialog.id='calendarMaker';dialog.setAttribute('aria-labelledby','cdmTitle');dialog.innerHTML=markup();document.body.append(dialog);
 const $=(s)=>dialog.querySelector(s), id=s=>$('#'+s);
 const d=id('cdmDate'),n=id('cdmName'),intro=id('cdmIntro'),social=id('cdmSocial'),q=id('cdmQuote'),w=id('cdmWish'),b=id('cdmBirthday'),front=id('cdmFront'),back=id('cdmBack'),status=$('.cdm-status'),pages=$('.cdm-pages'),buttons=[...dialog.querySelectorAll('[data-export]')];
 let art=null,avatar=null,palette=neutral,resources=null,resourceJob=null,modelPreview=null,raf=0,seen=false,exporting=false,artSequence=0,avatarSequence=0,loadingArt=false,loadingAvatar=false,artFilename='',avatarFilename='';
 const current=()=>{let a=typeof getEntry==='function'?getEntry():null;return Number.isInteger(a)?entries[a]:a};
 const inputState=()=>({date:dateInfo(d.value,resources)||dateInfo(dateFromEntry(current()),resources)||dateInfo('2027-01-01',resources),validDate:!!dateInfo(d.value,resources),name:n.value.trim(),intro:intro.value.trim(),social:social.value.trim(),quote:q.value.trim(),wish:w.value.trim(),birthday:b.checked,art,avatar,palette});
 const canExport=s=>!!resources&&s.validDate&&!!s.art&&!exporting&&!loadingArt&&!loadingAvatar;
 function msg(str,err=false){if(status.textContent!==str)status.textContent=str;status.classList.toggle('error',!!err)}
 function redraw(){
  raf=0;const s=inputState();
  id('cdmQuoteCount').textContent=q.value.length+'/60';id('cdmWishCount').textContent=w.value.length+'/108';
  if(!resources){buttons.forEach(x=>x.disabled=true);if(!status.classList.contains('error'))msg('正在加载正式 Figma 模板与字体…');return}
  renderTemplateFront(front,s,resources,!s.art);renderTemplateBack(back,s,resources,!s.art);if(pages.dataset.view==='3d'&&dialog.open)modelPreview?.update(front,back);
  front.setAttribute('aria-label','个人数字日历正面，'+s.date.iso+'，'+(s.name||'未署名')+'，'+(s.art?'已上传作品':'请上传作品'));
  back.setAttribute('aria-label','个人数字日历背面，'+(s.birthday?'生日帽，':'')+(s.wish||'尚未输入寄语'));
  buttons.forEach(x=>x.disabled=!canExport(s));if(!status.classList.contains('error')&&!exporting)msg(loadingArt||loadingAvatar?'正在读取图片，完成后即可保存。':!s.validDate?'请选择 2027 年内的有效日期。':canExport(s)?'可直接保存 PNG · 作品维持原图比例':'选择日期并上传作品后即可保存。');
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(redraw)}
 function resetCurrent(){d.value=dateFromEntry(current());if(!dateInfo(d.value))d.value='2027-01-01';schedule()}
 function validFile(f){return f&&f.size>0&&f.size<=25*1024*1024&&(/^(image\/(png|jpeg|webp|gif|avif))$/.test(f.type)||(!f.type&&/\.(png|jpe?g|webp|gif|avif)$/i.test(f.name)))}
 function imageLabel(first){
  const label=id(first?'cdmArtName':'cdmAvatarName'),filename=first?artFilename:avatarFilename;
  label.textContent=filename||(first?'保留完整原图':'可选 · 无图用昵称');
  if(filename)label.title=filename;else label.removeAttribute('title');
  id(first?'cdmArtRemove':'cdmAvatarRemove').hidden=!(first?art:avatar);
 }
 function imageLoading(first,value){if(first)loadingArt=value;else loadingAvatar=value;const locked=inputState();buttons.forEach(x=>x.disabled=!canExport(locked))}
 async function setImage(kind,file){
  const first=kind==='art',seq=first?++artSequence:++avatarSequence,label=id(first?'cdmArtName':'cdmAvatarName');
  const latest=()=>seq===(first?artSequence:avatarSequence);
  if(!validFile(file)){
   imageLoading(first,false);imageLabel(first);
   msg('请选择 PNG、JPG、WebP、GIF 或 AVIF 图片，单张不超过 25 MB。',true);schedule();return;
  }
  imageLoading(first,true);label.textContent='读取中…';msg('正在读取图片，完成后即可保存。');
  const url=URL.createObjectURL(file),im=new Image();im.decoding='async';im.src=url;
  try{
   await im.decode();
   if(!latest())return;
   if(!(im.naturalWidth>0&&im.naturalHeight>0))throw Error('empty');
   if(im.naturalWidth*im.naturalHeight>60e6)throw Error('size');
   // Snapshot one decoded frame into local memory: animated images must not
   // export a different frame, and large phone photos should not stay decoded
   // at 60 MP. Preserve artwork aspect ratio using a uniform scale only.
   const longEdge=first?2400:1024,scale=Math.min(1,longEdge/Math.max(im.naturalWidth,im.naturalHeight));
   const snap=document.createElement('canvas');
   snap.width=Math.max(1,Math.round(im.naturalWidth*scale));snap.height=Math.max(1,Math.round(im.naturalHeight*scale));
   const c=snap.getContext('2d');if(!c)throw Error('canvas');
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,0,0,snap.width,snap.height);
   if(first){art=snap;artFilename=file.name;palette=paletteFrom(art)}
   else{avatar=snap;avatarFilename=file.name}
   msg('图片已载入。');
  }catch(err){
   if(latest())msg(err.message==='size'?'图片尺寸过大，请先将图片缩小后重试。':'无法打开这张图片，请换一张 PNG 或 JPG 图片。',true);
  }finally{
   URL.revokeObjectURL(url);
   if(latest()){imageLoading(first,false);imageLabel(first);schedule()}
  }
 }
 function remove(kind){
  const first=kind==='art';
  if(first){artSequence++;art=null;artFilename='';palette=neutral}else{avatarSequence++;avatar=null;avatarFilename=''}
  imageLoading(first,false);imageLabel(first);msg('图片已移除。');schedule();
 }
 for(const [kind,key] of [['art','cdmArt'],['avatar','cdmAvatar']]){
  const inp=id(key),label=id(key+'Label');inp.addEventListener('change',()=>{const f=inp.files?.[0];inp.value='';if(f)setImage(kind,f)});
  label.addEventListener('dragover',e=>{e.preventDefault();label.classList.add('drop')});label.addEventListener('dragleave',()=>label.classList.remove('drop'));
  label.addEventListener('drop',e=>{e.preventDefault();label.classList.remove('drop');const f=e.dataTransfer?.files?.[0];if(f)setImage(kind,f)});
  id(key+'Remove').addEventListener('click',()=>remove(kind))
 }
 for(const el of [d,n,intro,social,q,w,b]){
  const changed=()=>{if(status.classList.contains('error'))msg('');schedule()};
  el.addEventListener('input',changed);if(el===d||el===b)el.addEventListener('change',changed);
 }
 $('.cdm-form').addEventListener('submit',e=>e.preventDefault());id('cdmCurrent').onclick=resetCurrent;
 $('.cdm-dismiss').onclick=()=>dialog.close();
 // The mobile header stays visible. A single reversible jump makes editing
 // long fields and checking the full-size preview practical with one hand.
 const jump=id('cdmJump'),preview=$('.cdm-preview'),head=$('.cdm-head');
 function showingPreview(){const pane=dialog.getBoundingClientRect(),start=preview.getBoundingClientRect().top;return start<=head.getBoundingClientRect().bottom+Math.max(24,pane.height*.16)||(dialog.scrollHeight-dialog.scrollTop-dialog.clientHeight<=28&&start<pane.bottom-pane.height*.30)}
 function syncJump(){const back=showingPreview();jump.textContent=back?'填写':'预览';jump.setAttribute('aria-label',back?'返回填写个人日历':'跳转到实时预览')}
 jump.onclick=()=>{
  const back=showingPreview(),dest=back?0:Math.max(0,dialog.scrollTop+preview.getBoundingClientRect().top-head.getBoundingClientRect().bottom-10);
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')&&typeof document.activeElement.blur==='function')document.activeElement.blur();
  dialog.scrollTo({top:dest,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 };
 dialog.addEventListener('scroll',syncJump,{passive:true});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 function view(which){pages.dataset.view=which;dialog.querySelectorAll('[data-view]').forEach(t=>{if(t.tagName==='BUTTON')t.setAttribute('aria-pressed',String(t.dataset.view===which))});
  if(which==='3d'){
   if(!modelPreview){modelPreview=createMakerPreview(id('cdmModel'),{onStatus:s=>{id('cdmModelStatus').textContent=s.message||'';dialog.querySelectorAll('[data-model-face]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.modelFace===s.face)))}});dialog.querySelectorAll('[data-model-face]').forEach(t=>t.onclick=()=>modelPreview.setFace(t.dataset.modelFace))}
   modelPreview.setActive(dialog.open);if(resources)modelPreview.update(front,back)
  }else modelPreview?.setActive(false)
 }
 dialog.querySelectorAll('.cdm-tabs button').forEach(x=>x.onclick=()=>view(x.dataset.view));
 async function download(mode){
  const s=inputState();if(!canExport(s))return;exporting=true;buttons.forEach(x=>x.disabled=true);msg('正在生成 PNG…');
  try{
   if(document.fonts?.ready)await document.fonts.ready;
   // Draw non-placeholder artwork into independent full-resolution canvases.
   const f=document.createElement('canvas'),r=document.createElement('canvas');f.width=r.width=W;f.height=r.height=H;
   renderTemplateFront(f,s,resources,false);renderTemplateBack(r,s,resources,false);
   let canvas=mode==='front'?f:r;
   if(mode==='share'){canvas=document.createElement('canvas');renderShare(canvas,f,r,s)}
   const file=await new Promise((resolve,reject)=>canvas.toBlob(z=>z?resolve(z):reject(Error('blob')),'image/png'));const url=URL.createObjectURL(file),a=document.createElement('a');
   const safe=(s.name||'未署名').replace(/[\/\\:*?"<>|\x00-\x1f]/g,'_').slice(0,24);
   a.download='数字日历_'+s.date.iso+'_'+safe+'_'+(mode==='share'?'双页海报':mode==='front'?'正面':'背面')+'.png';a.href=url;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   msg('已生成 PNG。请查看浏览器的下载记录。');onToast?.('个人数字日历 PNG 已生成');
  }catch(err){msg('未能生成 PNG，请尝试缩小图片后重试。',true)}
  finally{exporting=false;const now=inputState();buttons.forEach(x=>x.disabled=!canExport(now))}
 }
 buttons.forEach(x=>x.onclick=()=>download(x.dataset.export));
 function open(){
  if(dialog.open)return;
  if(!seen){seen=true;resetCurrent();view(matchMedia('(max-width:720px)').matches?'front':'both')}
  dialog.showModal();dialog.scrollTop=0;if(!resources){
   msg('正在加载正式 Figma 模板与字体…');
   if(!resourceJob)resourceJob=loadTemplateResources().then(r=>{resources=r;msg('');schedule()}).catch(e=>{console.error(e);resourceJob=null;msg('正式模板未能加载，请关闭后重试。',true)})
  }
  redraw();syncJump();if(pages.dataset.view==='3d'){modelPreview?.setActive(true);if(resources)modelPreview?.update(front,back)}
  document.fonts?.load?.('500 100px BarlowC').then(schedule).catch(()=>{});
 }
 dialog.addEventListener('close',()=>modelPreview?.setActive(false));open.open=open;open.dialog=dialog;dialog.__maker=open;return open;
}

