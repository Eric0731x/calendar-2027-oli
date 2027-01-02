// Native-style mobile sheet. Keeps the actual artist data and button nodes,
// preserving desktop placement and avoiding duplicate action IDs.
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0');
export function installMobileSheet({onChange=()=>{}}={}){
 const media=matchMedia('(max-width:600px)'),body=document.body,sheet=$('artistSheet'),toggle=$('sheetToggle'),content=$('sheetContent'),nav=$('sheetNav'),actions=document.querySelector('.end-actions'),desktopHome=actions.parentElement;
 const grab=sheet.querySelector('.mobile-sheet-grab'),summary=sheet.querySelector('.sheet-summary'),themeMenu=$('ambientMenu'),themeToggle=$('ambientToggle');
 let open=false,start=null,suppressUntil=0,refreshTimer=0;
 const underneath=[$('wishBox'),sheet.querySelector('.glass-actions'),summary,$('makeCalendar'),$('browse')];
 function syncMenu(){const active=media.matches&&open&&!themeMenu.hidden;for(const el of underneath)el.inert=active;body.classList.toggle('sheet-theme-picker',active)}
 new MutationObserver(syncMenu).observe(themeMenu,{attributes:true,attributeFilter:['hidden']});
 function notify(){onChange();clearTimeout(refreshTimer);refreshTimer=setTimeout(onChange,360)}
 function setOpen(next,{focus=false}={}){
  next=Boolean(next)&&media.matches;open=next;body.dataset.mobileSheet=next?'open':'closed';toggle.setAttribute('aria-expanded',String(next));
  toggle.setAttribute('aria-label',next?'收起日历寄语和工具':'展开日历寄语和工具');
  // Hidden content isn't keyboard-focusable while sheet is collapsed.
  content.inert=media.matches&&!next;
  if(!next&&media.matches){themeMenu.hidden=true;themeToggle.setAttribute('aria-expanded','false');content.scrollTop=0;if(focus||content.contains(document.activeElement))toggle.focus({preventScroll:true})}
  syncMenu();notify();
 }
 function place(){if(media.matches){if(actions.parentElement!==nav)nav.append(actions);setOpen(false)}else{if(actions.parentElement!==desktopHome)desktopHome.append(actions);content.inert=false;body.removeAttribute('data-mobile-sheet');open=false;syncMenu();notify()}}
 function tap(e){if(!media.matches||performance.now()<suppressUntil&&e.detail>0)return;setOpen(!open)}
 toggle.addEventListener('click',tap);summary.addEventListener('click',tap);
 function down(e){if(!media.matches||!e.isPrimary||e.button!==0)return;start={id:e.pointerId,x:e.clientX,y:e.clientY};try{(e.target.closest("button")||e.currentTarget).setPointerCapture(e.pointerId)}catch{}}
 function finish(e){if(!start||start.id!==e.pointerId)return;let dy=e.clientY-start.y,dx=e.clientX-start.x;start=null;if(e.type==='pointercancel')return;if(Math.abs(dy)>=28&&Math.abs(dy)>Math.abs(dx)*1.15){suppressUntil=performance.now()+480;setOpen(dy<0)}}
 for(const el of [grab,summary]){el.addEventListener('pointerdown',down);el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish)}
 // Grip is a button, but the surrounding header drag does not steal native
 // scrolling from the expanded wish/controls region.
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&media.matches&&!document.querySelector('dialog[open]'))setOpen(false,{focus:true})});
 if(media.addEventListener)media.addEventListener('change',place);else media.addListener(place);
 place();
 return {update(e){if(e){$('mobileDate').textContent=e.kind==='month'?pad(e.month)+' 月':pad(e.month)+'.'+pad(e.day);$('mobileKind').textContent=e.kind==='month'?'月历作品':'日历作品'}},setOpen};
}
