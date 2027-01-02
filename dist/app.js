'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const icon=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">'+ICONS[k]+'</svg>';
$$('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=x=>String(x).padStart(2,'0'), wrap=n=>(n%365+365)%365;
const daylist=PRINTS.slice(0,365).map(p=>p[0]), names=Object.fromEntries(PRINTS);
const art=(key,s='')=>'art/'+key+s+'.webp';
const date=k=>new Date(2027,+k.slice(0,2)-1,+k.slice(-2),12);
const stamp=k=>+k.slice(0,2)+'月'+(+k.slice(2)?+k.slice(2)+'日':'封面');
const weekday=k=>'星期'+'日一二三四五六'[date(k).getDay()];
const nowKey=()=>daylist[wrap(target)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const get=k=>{try{return localStorage.getItem('w27:'+k)}catch{}};
const put=(k,s)=>{try{localStorage.setItem('w27:'+k,s)}catch{}};
let target=Math.floor(Math.random()*365),pos=target,vel=0,raf=0,lastTime=0,drag=null;
let route='',month=+nowKey().slice(0,2),back=false,seed='',step=0,toastId,clock;
const deck=$('#deck'),panel=$('#panel'),search=$('#search'),zoom=$('#zoom');
function toast(t){clearTimeout(toastId);$('#status').textContent=t;$('#status').className='show';toastId=setTimeout(()=>$('#status').className='',2200)}
function remember(k){let v=recents().filter(x=>x!==k);put('history',[k,...v].slice(0,7).join(','))}
function recents(){return (get('history')||'').split(',').filter(k=>Object.hasOwn(names,k))}
function doneTip(){$('#tip').classList.add('gone');put('tut','1')}
function start(){
 if(get('tut'))doneTip();
 if(!location.hash)openReel(true)
}
function label(){
 const k=nowKey();$('#author').textContent=names[k];$('#dateLine').textContent='2027 年 '+stamp(k)+'  ·  '+weekday(k);
 $('#light').style.setProperty('--tint',DETAILS[k][3]);
 $('#light').style.setProperty('--reverse','url("'+art(k,'b')+'")');
 $('#turn span').textContent=back?'正面':'翻面';
 document.title=names[k]+' · '+stamp(k)+' | 2027 共创日历';
}
const cards=new Map();
function makeLeaf(n){
 let k=daylist[wrap(n)],a=document.createElement('div');
 a.className='leaf';a.dataset.at=n;a.setAttribute('role','button');
 const contact=DETAILS[k][1];
 a.innerHTML='<div class="sheet"><div class="face"><img fetchpriority="'+(n===target?'high':'low')+'" alt="" draggable="false" src="'+art(k,'f')+'"></div><div class="face reverse"><img alt="" draggable="false">'+(contact?'<button class="hit" title="复制 '+esc(contact)+'" aria-label="复制 '+esc(contact)+'" tabindex="-1"></button>':'')+'</div></div>';
 deck.append(a);cards.set(n,a);return a;
}
let cw=0,space=0;
function measure(){
 cw=parseFloat(getComputedStyle(deck).getPropertyValue('--unused'))||deck.querySelector('.leaf')?.offsetWidth||document.querySelector('.field').offsetHeight/1.5;
 space=Math.max(14,Math.min(innerWidth*.022,42));if(innerWidth<721)space=Math.max(18,innerWidth*.064);else space=Math.max(50,innerWidth*.055);step=cw*.935+space;
}
function layout(){
 let c=Math.round(pos),limit=Math.min(8,Math.ceil(innerWidth/step/2)+1);
 for(let [n,a] of cards)if(Math.abs(c-n)>limit){a.remove();cards.delete(n)}
 for(let n=c-limit;n<=c+limit;n++){
  const a=cards.get(n)||makeLeaf(n),d=n-pos,h=Math.abs(d),t=Math.min(h,1),u=Math.min(1,Math.max(h-1,0));
  const scale=1-.18*t-.09*u;
  const x=Math.sign(d)*(step*t+(.825*cw+space)*u+(.78*cw+space)*Math.max(0,h-2));
  a.style.transform='translate(-50%,-50%) translate3d('+x+'px,0,0) scale('+scale+')';
  a.style.opacity=1;
  const focus=n===target,key=daylist[wrap(n)];
  a.classList.toggle('main',focus);a.classList.toggle('turned',focus&&back);
  if(focus||Math.abs(d)<.7){
    const img=a.querySelector('.reverse img');if(!img.getAttribute('src'))img.src=art(key,'b')
  }
  a.tabIndex=focus?0:-1;a.setAttribute('aria-label',stamp(key)+' '+names[key]+(focus?(back?'，查看正面':'，翻看背面'):'，切换至这一天'));
  const hit=a.querySelector('.hit');if(hit)hit.tabIndex=focus&&back?0:-1;
 }
}
function frame(time){
 raf=0;let dt=Math.min(.04,Math.max(.001,(time-lastTime)/1000));lastTime=time;
 while(dt>0){let t=Math.min(dt,.006);vel+=((target-pos)*340-32*vel)*t;pos+=vel*t;dt-=t}
 if((Math.abs(target-pos)<.0006&&Math.abs(vel)<.012)||reduced.matches){pos=target;vel=0}
 else raf=requestAnimationFrame(frame);
 layout()
}
function move(n,speed,instant=false){
 if(!Number.isFinite(n))return;
 if(n!==target)back=false;target=n;
 if(speed!==undefined)vel=speed;
 if(Math.abs(target-pos)>4||instant||reduced.matches){pos=target;vel=0}
 if(route==='roam'){history.replaceState(null,'','#roam/'+nowKey());label();clearTimeout(clock);clock=setTimeout(()=>remember(nowKey()),1250)}
 if(!raf){lastTime=performance.now();raf=requestAnimationFrame(frame)}
 if(pos===target)layout()
}
function gotoKey(k){remember(k);if(!+k.slice(2))return showExport(k,'view','front');
 $('#artistFilm').hidden=true;
 const i=daylist.indexOf(k);back=false;
 if(route!=='roam'){if(location.hash==='#roam/'+k)routeSite();else location.hash='roam/'+k}
 else move(target+wrap(i-wrap(target)+182)-182,0)
}
function flip(){back=!back;doneTip();label();layout();remember(nowKey())}
deck.addEventListener('pointerdown',e=>{
 if(e.button||drag||!e.isPrimary)return;
 cancelAnimationFrame(raf);raf=0;deck.setPointerCapture(e.pointerId);
 drag={contact:!!e.target.closest('.hit'),id:e.pointerId,x:e.clientX,y:e.clientY,at:pos,n:e.target.closest('.leaf')?.dataset.at,history:[[performance.now(),e.clientX]]};
});
deck.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy)))return;
 drag.moved=true;deck.classList.add('drag');let t=performance.now();drag.history.push([t,e.clientX]);
 drag.history=drag.history.filter(a=>t-a[0]<100);
 pos=drag.at-dx/step;layout();
});
function release(e){
 if(drag?.id!==e.pointerId)return;
 const g=drag;drag=null;deck.classList.remove('drag');
 if(e.type==='pointercancel'||e.type==='lostpointercapture')return move(Math.round(pos),0);
 if(!g.moved&&Math.abs(e.clientY-g.y)>9)return move(target,0);
 if(g.moved){
  const [t,x]=g.history[0],speed=(x-e.clientX)*1000/step/Math.max(12,performance.now()-t);
  let n=Math.round(pos+Math.max(-1.5,Math.min(1.5,speed*.145)));
  if(n===target&&Math.abs(pos-target)>.22)n=target+Math.sign(pos-target);
  if(e.pointerType==='touch'){
   const delta=pos-g.at;
   n=Math.round(g.at)+(Math.abs(delta)>.17||Math.abs(speed)>.55?Math.sign(delta||speed):0);
  }
  doneTip();move(n,Math.max(-5,Math.min(5,speed)))
 }else if(g.contact){
   if(back&&+g.n===target)copyText(DETAILS[nowKey()][1],true);
   move(target,0)
 }else if(g.n!=null&&+g.n===target){flip();move(target)}
 else move(g.n==null?target:+g.n,0)
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(type,release);
let wheelAt=-1000,pageScrollAt=-1000;
window.addEventListener('scroll',()=>{
 if(!$('#artistFilm').hidden)pageScrollAt=performance.now()
},{passive:true});
deck.addEventListener('wheel',e=>{
 if(e.ctrlKey||drag)return;
 // While arriving from the film, let vertical scrolling finish moving the page.
 const film=$('#artistFilm');
 if(!film.hidden&&Math.abs(e.deltaY)>=Math.abs(e.deltaX)){
  const now=performance.now();
  // Keep the inertial tail of the same gesture from turning the first page.
  if(film.getBoundingClientRect().bottom>.5||now-pageScrollAt<220){
   pageScrollAt=now;
   return
  }
 }
 const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
 if(Math.abs(delta)<4)return;e.preventDefault();
 if(performance.now()-wheelAt>310){wheelAt=performance.now();move(target+Math.sign(delta));doneTip()}
},{passive:false});
deck.onclick=e=>{if(e.detail===0&&e.target.closest('.hit'))copyText(DETAILS[nowKey()][1],true)};
$('#prev').onclick=()=>move(target-1);$('#next').onclick=()=>move(target+1);$('#turn').onclick=flip;
$('#when').onclick=()=>{location.hash='month/'+nowKey().slice(0,2)};
window.addEventListener('resize',()=>{if(route==='roam'){measure();layout()}});
function drawMonth(){
 const m=pad(month),mo=m+'00',keys=daylist.filter(k=>k.startsWith(m));
 const days=keys.map((k,i)=>'<button class="day '+(k===nowKey()?'now':'')+'" '+(i?'':'style="grid-column:'+(date(k).getDay()+1)+'"')+' data-key="'+k+'" title="'+esc(names[k])+'" aria-label="'+esc(stamp(k)+' '+names[k])+'"><img src="'+art(k)+'" alt=""><span>'+(i+1)+'</span></button>').join('');
 $('#month').innerHTML='<div class="mtop"><div class="monthnav"><button class="circle glass" aria-label="上个月" data-m="'+(month===1?12:month-1)+'">'+icon('chevron-left')+'</button><strong>2027 年 '+month+' 月</strong><button class="circle glass" aria-label="下个月" data-m="'+(month%12+1)+'">'+icon('chevron-right')+'</button></div><div class="filters">'+Array.from({length:12},(_,j)=>'<button data-m="'+(j+1)+'" class="'+(j+1===month?'on':'')+'">'+(j+1)+'月</button>').join('')+'</div></div><div class="cal"><button class="monthcover" data-key="'+mo+'"><img src="'+art(mo,'f')+'" alt="'+month+'月封面"><span>月历封面 · '+esc(names[mo])+'</span></button><div class="days">'+[...'日一二三四五六'].map(v=>'<b>'+v+'</b>').join('')+days+'</div></div>';
}
$('#month').onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.m){month=+b.dataset.m;history.replaceState(null,'','#month/'+pad(month));drawMonth()}else if(b.dataset.key)gotoKey(b.dataset.key)};
function enterDigital(){
 location.hash='digital/'+nowKey()+(back?'/back':'')
}
function leaveDigital(chapter=2){
 const [,code,view]=location.hash.split('/');
 history.replaceState(null,'','#roam/'+(daylist.includes(code)?code:nowKey())+(view==='back'?'/back':''));
 routeSite();
 if(chapter===0)openReel();
 else if(chapter===1){
  $('#artistFilm').hidden=false;
  $('#artistFilm').focus({preventScroll:true})
 }else $('#openDigital').focus({preventScroll:true})
}
window.addEventListener('message',e=>{
 const frame=$('#digital iframe');
 if(!frame||e.source!==frame.contentWindow)return;
 if(e.origin!==location.origin&&!(location.protocol==='file:'&&e.origin==='null'))return;
 if(e.data?.type==='calendar:return')leaveDigital();
 if(e.data?.type==='calendar:modal')$('#chapters').toggleAttribute('data-busy',!!e.data.busy)
});
$('#openDigital').onclick=enterDigital;
function routeSite(){
 const [name,code,view]=location.hash.slice(1).split('/');
 if(route==='digital'){
  $('#digital').replaceChildren();
  $('#chapters').removeAttribute('data-busy');
  if(name==='trail'){leaveDigital(0);return}
 }
 if(name==='trail'||(!name&&!$('#opening').hidden)){openReel(false);return}
 if(!$('#opening').hidden&&name)closeReel(false);
 route=['inside','birthday','letter'].includes(name)?'gift':['month','make','gift','digital'].includes(name)?name:'roam';
 for(let s of $$('main>section'))s.hidden=s.id!==route;
 for(let a of $$('nav a,.tools a')){const current=a.getAttribute('href')==='#'+route;a.classList.toggle('active',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 document.body.classList.toggle('home',route==='roam');
 for(const d of $$('dialog[open]'))d.close();
 if(route==='roam'){
  if(daylist.includes(code)){target=daylist.indexOf(code);back=false}
  measure();move(target,0,true);
  if(code?.endsWith('00')&&names[code])showExport(code,'view',view==='poster'?'poster':'front');
  else if(daylist.includes(code)&&view==='back')flip();
  else if(daylist.includes(code)&&view==='poster')showExport(code,'view','poster')
 }else{
  document.title=({gift:'共创礼盒',month:'月历',make:'制作我的日历',digital:'数字日历'})[route]+' · 2027 共创日历';
  if(route==='digital'){
   $('#artistFilm').hidden=true;
   const frame=document.createElement('iframe');
   frame.title='数字日历 · 上下翻页，左右旋转';
   frame.src='digital/index.html?page='+(daylist.includes(code)?code:nowKey());
   $('#digital').append(frame);
   frame.focus({preventScroll:true})
  }
  if(route==='month'){month=+code>=1&&+code<=12?+code:+nowKey().slice(0,2);drawMonth()}
  if(route==='make'){drawMine();ensureAssets().then(drawMine).catch(()=>toast('模板加载不完整，请刷新页面'))}
 }
 if(name==='letter'){reader.showModal();reader.scrollTop=0}
 else if(name==='inside'||name==='birthday') requestAnimationFrame(()=>document.getElementById(name).scrollIntoView({behavior:'instant'}));
 else scrollTo({top:0,behavior:'instant'})
}
let listed=[],cursor=0;
function results(){
 const value=$('#q').value.normalize('NFKC').trim().toLowerCase().replace(/\s/g,'');
 let term=value.replace(/^2027[年/.\-]?/,'').replace(/日$/,'');
 const parts=term.match(/^(\d{1,2})[.\-月/](\d{1,2})?$/);
 let pattern=parts?pad(+parts[1])+(parts[2]?pad(+parts[2]):''):term.match(/^\d{3,4}$/)?term.padStart(4,'0'):term.match(/^\d\d?$/)?pad(+term):'';
 const recent=recents();
 listed=value?PRINTS.filter(([k,n])=>n.toLowerCase().normalize('NFKC').replace(/\s/g,'').includes(value)||pattern&&k.startsWith(pattern)).map(v=>v[0]):recent.length?recent:[nowKey(),'0101','0426','0900'].filter((v,i,a)=>a.indexOf(v)===i);
 cursor=0;
 $('#hits').innerHTML='<p>'+(value?(listed.length?'找到 '+listed.length+' 张日历':'没有找到，试试署名或日期（如 0604）'):recent.length?'最近查看':'试试这些日期')+'</p>'+listed.map((k,i)=>'<button class="result '+(i?'':'sel')+'" data-key="'+k+'"><img loading="lazy" alt="" src="'+art(k)+'"><span>'+esc(names[k])+'</span><small>'+stamp(k)+'</small></button>').join('');
 $('#hits').scrollTop=0
}
$('#find').onclick=()=>{$('#q').value='';results();search.showModal();$('#q').focus()};
$('#q').oninput=results;
$('#hits').onclick=e=>{const b=e.target.closest('[data-key]');if(b){search.close();if(!$('#opening').hidden)closeReel(false);gotoKey(b.dataset.key)}};
$('#q').onkeydown=e=>{
 if(e.isComposing||!listed.length)return;
 if(e.key==='Enter'){e.preventDefault();e.stopPropagation();search.close();if(!$('#opening').hidden)closeReel(false);gotoKey(listed[cursor]);return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return;
 e.preventDefault();cursor=(cursor+(e.key==='ArrowDown'?1:-1)+listed.length)%listed.length;
 $$('.result').forEach((v,i)=>v.classList.toggle('sel',cursor===i));$('.result.sel').scrollIntoView({block:'nearest'})
};
document.addEventListener('keydown',e=>{
 if(!$('#opening').hidden)return;
 if($('dialog[open]')||e.target.closest('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='/'){e.preventDefault();$('#find').click();return}
 if(route==='roam'){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(target+(e.key==='ArrowRight'?1:-1))}
  if((e.key==='Enter'||e.key===' ')&&e.target.closest('#deck')&&!e.target.closest('button')){e.preventDefault();flip()}
 }
});

function copyText(text,account=false){
 const done=()=>{if(panel.open)$('#panel .msg').textContent='已复制';else toast(account?'已复制 '+text:'已复制链接')};
 const manual=()=>{let input=document.createElement('textarea');input.value=text;(panel.open?panel:document.body).append(input);input.select();let ok=false;try{ok=document.execCommand('copy')}catch{}input.remove();if(ok)done();else prompt('请复制以下内容',text)};
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(done).catch(manual);else manual()
}
function loadImage(path){
 return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=path})
}
function zoomIn(src){$('#zoom img').className='';$('#zoom img').src=src;zoom.showModal();zoom.scrollTop=0}
$('#zoom img').onclick=e=>e.target.classList.toggle('huge');
$$('dialog').forEach(el=>{el.querySelector('.close').onclick=()=>el.close();el.addEventListener('click',e=>{if(e.target!==el)return;const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)el.close()})});
panel.addEventListener('close',()=>{if(panel.open)return;stopMovie();version++;$('#preview').innerHTML='';$('#options').innerHTML='';panel.className=''});
function panelOpen(title){
 stopMovie();panel.className='';
 $('#title').textContent=title;
 for(let q of ['#segs','#preview','#options','#panel .msg'])$(q).innerHTML='';
 if(!panel.open)panel.showModal()
}
function fit(g,txt,limit,x,y,lh,rows){
 let line='',lines=[];
 for(let c of Array.from(txt)){if(c==='\n'||g.measureText(line+c).width>limit){lines.push(line);line=c==='\n'?'':c}else line+=c}
 lines.push(line);if(lines.length>rows)lines[rows-1]=lines[rows-1].slice(0,-1)+'…';
 lines.slice(0,rows).forEach((a,i)=>g.fillText(a,x,y+lh*i,limit));return y+lh*Math.min(lines.length,rows)
}
const makeCanvas=(width=1200,height=1800)=>{let el=document.createElement('canvas');el.width=width;el.height=height;return el};
const blobOf=canvas=>new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
const toURL=blob=>URL.createObjectURL(blob);
function sendDownload(blob,name){
 const local=typeof blob==='string',url=local?blob:toURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();if(!local)setTimeout(()=>URL.revokeObjectURL(url),45000);
}
let version=0,objectURL;
async function showExport(key,mode,part='front'){
 const mine=key==='mine',monthOnly=!mine&&key.endsWith('00'),num=++version;
 const k=mine?myDate():key;
 const caption=mine?'我的数字日历':stamp(key)+' · '+names[key];
 panelOpen(caption);panel.classList.add('export');
 const choices=mode==='tape'?{poster:'个人海报',front:'日历正面',back:'作者介绍'}:monthOnly?{front:'月历',poster:'个人海报'}:mine?{front:'正面',back:'背面'}:{front:'正面',back:'背面',poster:'个人海报'};
 Object.entries(choices).forEach(([id,label])=>{let b=document.createElement('button');b.textContent=label;b.classList.toggle('chosen',id===part);b.setAttribute('aria-pressed',id===part);b.onclick=()=>showExport(key,mode,id);$('#segs').append(b)});
 const poster=part==='poster';
 try{
  let blob,localPath;
  if(poster){
   // Preserve the artist's JPEG bytes through preview, sharing and download.
   const src=window.ARTIST_POSTERS[k];
   if(!src)throw new Error('Missing poster '+k);
   if(location.protocol==='file:')localPath=src;
   else{
    const res=await fetch(src);
    if(!res.ok)throw new Error('Poster HTTP '+res.status);
    blob=await res.blob();
   }
  }else{
   const c=makeCanvas(),g=c.getContext('2d');
   if(mine){await ensureAssets();paint(c,part==='back')}
   else{
    const im=await loadImage(art(k,part==='front'?'f':'b'));
    c.width=im.naturalWidth;c.height=im.naturalHeight;g.drawImage(im,0,0)
   }
   blob=await blobOf(c)
  }
  if(!panel.open||version!==num)return;
  const src=localPath||toURL(blob);
  let picture;
  try{picture=await loadImage(src)}
  catch(err){if(!localPath)URL.revokeObjectURL(src);throw err}
  if(!panel.open||version!==num){if(!localPath)URL.revokeObjectURL(src);return}
  if(objectURL&&!zoom.open)URL.revokeObjectURL(objectURL);
  objectURL=localPath?null:src;
  picture.alt=caption+choices[part];picture.onclick=()=>zoomIn(picture.src);$('#preview').append(picture);
  const filename='2027-'+caption.replace(/[\\/:?*"<>|]/g,'')+'-'+choices[part]+(poster?'.jpg':'.png');
  let note=$('#panel .msg');
  function action(label,ico,cb,primary=false){let b=document.createElement('button');b.className='pill '+(primary?'black':'glass');b.innerHTML=icon(ico)+label;b.onclick=cb;$('#options').append(b)}
  const download=()=>{sendDownload(blob||localPath,filename);note.textContent='已发起下载。手机上也可以长按上方图片保存。'};
  const file=blob&&new File([blob],filename,{type:poster?'image/jpeg':'image/png'}), canSend=!!file&&!!navigator.canShare?.({files:[file]});
  const shareFile=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')download()}};
  if(mode!=='tape')action(mode==='share'&&canSend?'分享图片':'保存图片',mode==='share'&&canSend?'share':'download',mode==='share'&&canSend?shareFile:download,true);
  if(mode==='share'&&canSend)action('保存图片','download',download);
  if(mode!=='share'&&mode!=='tape'&&canSend)action('分享图片','share',shareFile);
  if(mode==='tape'){
   action('看这一天的日历','calendar-days',()=>{panel.close();closeReel(true,key)},true);
   note.textContent='轻点图片放大，关闭后继续往下看。';
   return
  }
  if(!mine&&location.protocol.startsWith('http'))action('复制链接','link',()=>copyText(location.href.split('#')[0]+'#roam/'+k+'/'+part));
  if(!mine&&part==='back'&&DETAILS[k][1])action('复制作者账号','copy',()=>copyText(DETAILS[k][1]));
  note.textContent=mode==='share'&&!canSend?'当前浏览器可保存图片后分享。':'长按图片保存，轻点查看大图。'
 }catch(e){if(!panel.open||version!==num)return;$('#panel .msg').textContent='图片读取失败，请重新选择。';console.error(e)}
}
$('#poster').onclick=()=>showExport(nowKey(),'view','poster');
$('#save').onclick=()=>showExport(nowKey(),'save',back?'back':'front');
$('#share').onclick=()=>showExport(nowKey(),'share',back?'back':'front');
$('#large').onclick=()=>zoomIn(art(nowKey(),back?'b':'f'));
const reader=$('#letterReader');
let birthdayIndex=0;
function pickBirthday(){
 const k=birthdayKeys[birthdayIndex],name=names[k];
 const photos=$$('#bCard img');
 photos.forEach((pic,i)=>{pic.src=art(k,i?'b':'f');pic.alt=stamp(k)+' · '+name+(i?'，背面':'，正面')});
 $('.birth-meta').innerHTML='<a href="#roam/'+k+'">'+stamp(k)+' · '+esc(name)+'</a>';
 $('#bPoster').onclick=()=>showExport(k,'view','poster');
}
function turnBirthday(force){
 const turned=$('#bCard').classList.toggle('turned',force??!$('#bCard').classList.contains('turned'));
 $('#bFlip span').textContent=turned?'翻回正面':'翻到背面';
 $('#bCard').setAttribute('aria-pressed',String(turned))
}
pickBirthday();
$('#bFlip').onclick=$('#bCard').onclick=()=>turnBirthday();
$('#bNext').onclick=()=>{
 birthdayIndex=(birthdayIndex+1)%birthdayKeys.length;
 pickBirthday();
 if(!reduced.matches)$('#bCard').animate([{opacity:.3,translate:'14px'},{opacity:1,translate:'0px'}],{duration:280,easing:'ease-out'})
};
reader.addEventListener('close',()=>{if(location.hash==='#letter')history.replaceState(null,'','#gift')});
reader.addEventListener('click',e=>{const b=e.target.closest('[data-original]');if(b)zoomIn(b.dataset.original==='1'?'gift/letter.png':'gift/letter0.webp')});

const products=[
 [10,'天地盖礼盒','沿着彩虹，打开礼盒','盒盖上的小羊挤在一起。沿着接缝看，一圈彩虹刚好围住盒身。','<button data-video="3" class="pill glass">观看短片</button>'],
 [13,'日历本体','一天一幅作品','翻开红色首页，每个月从一张月历开始。日页正面是作品，背面是创作者写给新一年的话。','<button class="pill black" data-video="2">翻阅日历</button><a href="#month" class="pill glass">看月历</a><a href="#birthday" class="pill glass">生日彩蛋</a>'],
 [12,'透明亚克力支架','把今天立在桌上','两侧的倒 V 形支撑和底部横杆，托住今天的日历。',''],
 [14,'独立 A3 年历','摊开一整年','把它贴在墙上，圈出家人的生日，也圈出下次见面的日子。','<button class="pill black" data-video="1">观看展开短片</button><button class="pill glass" data-pic="year">看年历</button>'],
 [15,'限定冰箱贴','小羊住进厨房','用它压住一张便签，给明早第一个打开冰箱的人留句话。',''],
 [16,'寄语信','写给打开礼盒的你','“我们来自不同的地方，有着不同的人生轨迹，却因为对未来共同的期待，将各自的一天，留在了同一本日历里。”','<a class="pill black" href="#letter">阅读寄语信</a>']
];
$('#inside').innerHTML='<h2>一套礼盒，六个组件</h2><img class="gift-spread" loading="lazy" width="1400" height="934" style="height:auto" src="gift/9.jpg" alt="共创日历礼盒全览">'+products.map(([id,name,headline,copy,actions])=>'<article class="story"><button class="tile" data-pic="'+id+'"><img loading="lazy" src="gift/'+id+'.jpg" alt="'+name+'"></button><div><small>'+name+'</small><h2>'+headline+'</h2><p>'+copy+'</p><div class="row">'+actions+'</div></div></article>').join('');
$('#gift').onclick=e=>{
 const el=e.target.closest('button');if(!el)return;const {video,pic}=el.dataset;
 if(video){openMovie(video);return}

 if(pic)zoomIn('gift/'+pic+(/^\d+$/.test(pic)?'.jpg':'.webp'))
};

const artboard=$('#flipMine canvas'), editor=$('#editor');
const assets={}, mocks=['img140140Mm.png','img11.png','imgGroup.svg','imgGroup1.svg','imgVector.svg','imgImage2.png','imgEllipse1.svg','imgEllipse2.svg'];
let flipped=false,custom=null,portrait=null,stampSheet=null;
const myDate=()=>{const k=$('#date').value.slice(5).replace('-','');return DETAILS[k]?k:'0901'};
function fillImage(ctx,im,x,y,w,h,fill=false){
 if(!im)return;
 const r=(fill?Math.max:Math.min)(w/im.width,h/im.height);
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.drawImage(im,x+(w-im.width*r)/2,y+(h-im.height*r)/2,im.width*r,im.height*r);ctx.restore()
}
function paint(canvas,reverse){
 const k=myDate(),user=$('#name').value.trim()||'你的署名',d=date(k);
 const m='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[d.getMonth()];
 let g=canvas.getContext('2d');g.setTransform(1200/396.85,0,0,1800/595.275,0,0);g.fillStyle='white';g.fillRect(0,0,397,596);g.fillStyle='#15211d';g.textAlign='left';
 if(!reverse){
  if(stampSheet?.key===k){
    const img=stampSheet.img,r=img.width/396.85;g.drawImage(img,0,0,251*r,175*r,0,0,251,175)
  }else{g.font='200 92px system-ui';g.fillText(k.slice(2),6,75);g.fillText(m,6,149,246)}
  const logo=assets['imgImage2.png'];if(logo)fillImage(g,logo,264,6,58,19,true);
  g.font='bold 6.6px sans-serif';g.fillText('数字日历',329,15);g.font='5.6px Arial';g.fillText('DIGITAL EDITION',329,22);
  g.font='10px sans-serif';g.fillText('SUN MON TUE WED THU FRI SAT'.split(' ')[d.getDay()]+' / '+weekday(k),268,72);
  g.fillText('农历 '+DETAILS[k][2],268,85,121);g.font='12px "Noto Serif SC",serif';
  let y=fit(g,$('#quote').value.trim()||'好好吃饭 好好生活 好好睡觉',112,268,114,14,5);
  g.font='11px "Noto Serif SC",serif';g.fillText('——'+user,268,Math.min(190,y+8),120);
  fillImage(g,custom||assets['img140140Mm.png'],0,198.425,396.85,396.85);
 }else{
  if(assets['imgEllipse1.svg'])g.drawImage(assets['imgEllipse1.svg'],-5,409,406,406);
  if(assets['imgEllipse2.svg'])g.drawImage(assets['imgEllipse2.svg'],227,-73,250,250);
  let c=g.createRadialGradient(98,590,5,98,590,190);c.addColorStop(0,$('#tint').value);c.addColorStop(1,'#ffffff00');g.fillStyle=c;g.fillRect(0,400,396.85,196);
  if(assets['imgGroup1.svg']){
   const piece=makeCanvas(160,160),p=piece.getContext('2d');
   p.drawImage(assets['imgGroup1.svg'],0,0,307,307);p.globalCompositeOperation='destination-in';p.drawImage(assets['imgGroup.svg'],0,0,160,160);g.drawImage(piece,10.15,9,20.35,20.35);
   g.drawImage(assets['imgVector.svg'],37.3,13.75,74.8,14.58)
  }
  g.save();g.beginPath();g.arc(37,139,26.6,0,2*Math.PI);g.clip();fillImage(g,portrait||custom||assets['img11.png'],10.15,112,53.7,54,true);g.lineWidth=.7;g.strokeStyle='#15211d';g.stroke();g.restore();
  g.fillStyle='#15211d';g.font='bold 28px sans-serif';g.fillText(user,190,141,186);g.font='10px sans-serif';
  fit(g,$('#bio').value.trim(),184,190,174,14,5);g.fillText('未来一年的期待',190,272);
  g.font='12px "Noto Serif SC",serif';fit(g,$('#wish').value.trim()||$('#quote').value.trim()||'好好吃饭 好好生活 好好睡觉',184,190,291,16.8,6);
  g.font='900 104px Arial';g.textAlign='right';g.fillText(k.slice(2),392,492);g.fillText(m,392,586,254);g.textAlign='left';g.font='7px sans-serif';g.fillText('2027 / 数字日历  DIGITAL EDITION',10,584)
 }
}
function drawMine(){
 const k=myDate();paint(artboard,flipped);
 $('#toggleMine span').textContent=flipped?'预览正面':'预览背面';
 if(k!==stampSheet?.key)loadImage(art(k,'f')).then(img=>{if(myDate()===k){stampSheet={key:k,img};paint(artboard,flipped)}})
}
function flipEditor(){flipped=!flipped;drawMine();if(!reduced.matches)artboard.animate([{transform:'rotateY(82deg)'},{transform:'rotateY(0deg)'}],{duration:310,easing:'ease-out'})}
$('#flipMine').onclick=$('#toggleMine').onclick=flipEditor;
editor.oninput=e=>{if(e.target.type==='file')return;flipped=!!e.target.closest('details');drawMine()};
$('#more').ontoggle=()=>{flipped=$('#more').open;drawMine()};
$('#date').value='2027-09-01';
for(const id of ['upload','avatar']){
 $('#'+id).onchange=async e=>{
  let file=e.target.files?.[0];if(!file)return;
  const u=toURL(file);try{
   let img=await loadImage(u);flipped=id==='avatar';
   if(flipped)portrait=img;else custom=img;
   e.target.parentElement.querySelector('span').textContent=flipped?'更换头像':'更换作品图片';
   drawMine()
  }catch{toast('无法打开图片，请换用 JPG 或 PNG 文件。')}finally{URL.revokeObjectURL(u)}
 }
}
editor.onsubmit=e=>{e.preventDefault();showExport('mine','save',flipped?'back':'front')};
let mockPromise;
function ensureAssets(){return mockPromise??=Promise.all(mocks.map(async f=>assets[f]=await loadImage(f))).catch(e=>{mockPromise=null;throw e})}
window.addEventListener('DOMContentLoaded',()=>{start();window.addEventListener('hashchange',routeSite);routeSite()});
