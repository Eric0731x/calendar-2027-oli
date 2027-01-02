'use strict';
(()=>{
 const rail=document.createElement('div'), film=$('#artistFilm'),root=$('#opening');
 rail.id='chapters';rail.setAttribute('role','navigation');rail.setAttribute('aria-label','首页章节');
 const chapters=['小羊长卷','共创短片','作品画廊','数字日历'];
 rail.innerHTML=chapters.map((name,i)=>
  '<button type="button" aria-label="'+(i+1)+' / '+chapters.length+' '+name+'"><span>'+name+'</span></button>').join('');
 document.body.append(rail);
 const dots=Array.from(rail.children);
 const controls=document.createElement('button');
 controls.id='focusMode';
 controls.className='glass circle';
 $('#find').after(controls);
 $('.tools a').setAttribute('aria-label','制作我的日历');
 function setFocus(on){
  document.body.classList.toggle('viewing',on);
  controls.title=on?'显示工具栏':'沉浸看画';
  controls.setAttribute('aria-label',controls.title);
  controls.setAttribute('aria-pressed',String(on));
  symbol(controls,on?'shrink':'expand',controls.title);
  if(route==='roam'){measure();layout()}
 }
 setFocus(false);
 controls.onclick=()=>setFocus(!document.body.classList.contains('viewing'));
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('dialog[open]')&&document.body.classList.contains('viewing'))setFocus(false)
 });
 const lines=[
  '早安，今天是谁画的？','翻开今天，看看谁先醒了。',
  '翻到今天，遇见画它的人。','原来，这一天是你画的。',
  '把今天，翻给你看。','翻到背面，有人留了话。',
  '睡前，再看一眼今天。','明天，已经有人画好了。'
 ];
 const today=new Date(),hour=today.getHours();
 let line=(hour<5||hour>=21?6:hour<11?0:hour<17?2:4)+today.getDate()%2;
 const slogan=$('#slogan');
 function showLine(){
  slogan.querySelector('span').textContent=lines[line];
  slogan.setAttribute('aria-label',lines[line]+' 换一句');
 }
 showLine();
 slogan.onclick=()=>{line=(line+1)%lines.length;showLine()};
 let hideTimer;
 function hint(){
  rail.style.setProperty('--intro-bottom',(slogan.getBoundingClientRect().bottom+24)+'px');
  rail.classList.add('expanded');clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>rail.classList.remove('expanded'),1800)
 }
 function update(){
  const inReel=!root.hidden&&!root.classList.contains('fade');
  const digital=!$('#digital').hidden;
  rail.hidden=!inReel&&$('#roam').hidden&&!digital;
  controls.hidden=digital||inReel||rail.hidden||(!film.hidden&&film.getBoundingClientRect().bottom>innerHeight*.55);
  if(controls.hidden&&document.body.classList.contains('viewing'))setFocus(false);
  if(rail.hidden)return;
  const atFilm=!film.hidden&&film.getBoundingClientRect().bottom>innerHeight*.55;
  const current=inReel?0:digital?3:atFilm?1:2;
  if(current===1){
   const intro=$('.film-intro').getBoundingClientRect();
   rail.style.setProperty('--intro-y',Math.max(188,intro.top+intro.height/2)+'px')
  }
  if(rail.dataset.chapter===String(current))return;
  rail.classList.remove('expanded');
  rail.dataset.chapter=current;
  dots.forEach((dot,i)=>{if(i===current)dot.setAttribute('aria-current','step');else dot.removeAttribute('aria-current')});
 }
 dots.forEach((dot,i)=>dot.onclick=()=>{
  if(String(i)===rail.dataset.chapter){if(rail.classList.contains('expanded'))rail.classList.remove('expanded');else hint();return}
  rail.classList.remove('expanded');
  if(i===3){enterDigital();return}
  if(route==='digital'){leaveDigital(i);update();return}
  if(i===0)openReel();
  else if(!root.hidden&&!root.classList.contains('fade'))closeReel(true,null,i===1);
  else if(i===1){
   film.hidden=false;window.scrollTo({top:0,behavior:'instant'});film.focus({preventScroll:true})
  }else $('#enterGallery').click();
  update()
 });
 rail.onkeydown=e=>{
  if(e.key==='Escape'){rail.classList.remove('expanded');return}
  if(['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();e.stopPropagation();
   dots[(dots.indexOf(e.target)+(e.key==='ArrowUp'?dots.length-1:1))%dots.length].focus()
  }
 };
 const observer=new MutationObserver(update);
 document.addEventListener('pointerdown',e=>{if(!rail.contains(e.target))rail.classList.remove('expanded')});
 for(const el of [root,film,$('#roam'),$('#digital')])observer.observe(el,{attributes:true,attributeFilter:['hidden','class']});
 const gallery=$('#roam');
 const atEnd=()=>rail.dataset.chapter==='2'&&!$('dialog[open]')&&gallery.getBoundingClientRect().bottom<=innerHeight+2;
 let swipe,stillSince=0;
 gallery.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1&&atEnd()?e.touches[0]:null
 },{passive:true});
 gallery.addEventListener('touchcancel',()=>swipe=null);
 gallery.addEventListener('touchend',e=>{
  if(!swipe)return;
  const end=e.changedTouches[0],dy=swipe.clientY-end.clientY,dx=Math.abs(end.clientX-swipe.clientX);
  swipe=null;
  if(!e.touches.length&&dy>76&&dy>dx*2&&atEnd())enterDigital()
 },{passive:true});
 // Leave the wheel over a print to the day carousel. Ignore scroll momentum from the film.
 window.addEventListener('scroll',()=>stillSince=performance.now(),{passive:true});
 gallery.addEventListener('wheel',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.target.closest('#deck')||!atEnd())return;
  if(e.deltaY>24&&e.deltaY>Math.abs(e.deltaX)*2&&performance.now()-stillSince>450)enterDigital()
 },{passive:true});
 window.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',update);
 window.addEventListener('DOMContentLoaded',update);
 update()
})();
