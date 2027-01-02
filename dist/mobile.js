'use strict';
const themeSheet=$('#themeSheet');
function setSkin(skin,save){
 const options=$$('[data-skin]');
 const active=options.find(x=>x.dataset.skin===skin)||$('[data-skin="mist"]');
 document.documentElement.dataset.theme=active.dataset.skin;
 for(const el of options)el.setAttribute('aria-pressed',el===active);
 $('#themes').title='切换主题 · '+active.lastChild.textContent;
 document.querySelector('meta[name="theme-color"]').content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
 if(save)put('theme',active.dataset.skin)
}
setSkin(get('theme'));
$('#themes').onclick=()=>{themeSheet.showModal();themeSheet.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
for(const a of $$('[data-skin]'))a.onclick=()=>{setSkin(a.dataset.skin,true);themeSheet.close()};
$('#fullPainting').onclick=()=>{zoomIn('painting.jpg');$('#zoom img').alt='共绘时光 · 彩绘主视觉'};
$('#zoom').addEventListener('close',()=>$('#zoom img').alt='日历大图');
$('#buy').onclick=()=>$('#shop').showModal();
$('#shop a').onclick=()=>$('#shop').close();
const bar=$('nav');
function alignNav(){
 const active=bar.querySelector('.active');
 bar.style.setProperty('--on',active?1:0);
 if(!active)return;
 bar.style.setProperty('--tx',active.offsetLeft+'px');
 bar.style.setProperty('--size',active.offsetWidth+'px')
}
new ResizeObserver(alignNav).observe(bar);
new MutationObserver(alignNav).observe(bar,{subtree:true,attributes:true,attributeFilter:['aria-current']});
document.fonts.ready.then(alignNav);
const screenHeight=()=>document.documentElement.style.setProperty('--visible',Math.round(visualViewport?.height||innerHeight)+'px');
window.visualViewport?.addEventListener('resize',screenHeight);screenHeight();

const paths={
 pause:'M8 5v14M16 5v14',
 mute:'M11 4 5 9H2v6h3l6 5ZM16 9l6 6m0-6-6 6',
 sound:'M11 4 5 9H2v6h3l6 5ZM15 8q4 4 0 8m3-11q7 7 0 14',
 expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
 shrink:'M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6'
};
function symbol(button,key,label){
 button.innerHTML=paths[key]?'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>':icon(key);
 button.setAttribute('aria-label',label);button.title=label
}
let dispose;
function stopMovie(){dispose?.();dispose=null}
function openMovie(id){
 const artist=id==='artist';
 panelOpen(artist?$('#artistTitle img').alt:['','全年年历','每日一页','共创礼盒','2027 共创日历'][id]);
 panel.className='cinema';
 if(artist){
  panel.classList.add('artist');
  const credit=document.createElement('small');
  credit.textContent=$('#artistCredit').textContent;
  $('#title').append(credit)
 }
 const player=document.createElement('div');
 player.className='player '+(+id>2?'portrait':'landscape');
 player.innerHTML='<video playsinline preload="none" aria-labelledby="title"></video>'+
 '<div class="transport"><button id="play"></button><time>0:00</time><input id="seek" type="range" min="0" step="0.01" value="0" aria-label="播放进度"><button id="mute" aria-describedby="filmNote"></button><button id="full"></button></div>'+
 '<span id="filmNote" role="status"></span>';
 $('#preview').append(player);
 const v=player.querySelector('video'),play=$('#play'),mute=$('#mute'),full=$('#full'),seek=$('#seek'),note=$('#filmNote'),time=player.querySelector('time');
 const elapsed=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 const state=()=>{symbol(play,v.paused?'play':'pause',v.ended?'重新播放':v.paused?'播放':'暂停');symbol(mute,v.muted?'mute':'sound',v.muted?'取消静音':'静音')};
 const sync=()=>{if(isFinite(v.duration)){seek.max=v.duration;seek.value=v.currentTime;time.textContent=elapsed(v.currentTime);seek.setAttribute('aria-valuetext',elapsed(v.currentTime)+' / '+elapsed(v.duration))}};
 const size=()=>{const active=!!document.fullscreenElement||player.classList.contains('expanded');symbol(full,active?'shrink':'expand',active?'退出全屏':'全屏')};
 const info=()=>{note.textContent=artist?'':'原片无声'};
 const loading=()=>{note.textContent='正在加载影片…'};
 const failed=()=>{note.textContent='加载失败，点播放重试';symbol(play,'rotate-ccw','重新加载')};
 const run=()=>{if(v.error)v.load();v.play().catch(e=>{if(e.name==='AbortError')return;state();if(v.error)failed();else note.textContent='点播放继续'})};
 play.onclick=v.onclick=()=>v.paused?run():v.pause();
 mute.onclick=()=>{v.muted=!v.muted;state()};
 seek.oninput=()=>{if(isFinite(v.duration))v.currentTime=+seek.value};
 full.onclick=async()=>{
  if(document.fullscreenElement){await document.exitFullscreen();return}
  if(player.classList.contains('expanded')){player.classList.remove('expanded');size();return}
  try{if(player.requestFullscreen){await player.requestFullscreen();return}
      if(v.webkitEnterFullscreen){v.webkitEnterFullscreen();return}}catch{}
  player.classList.add('expanded');size()
 };
 const escape=e=>{if(player.classList.contains('expanded')){e.preventDefault();player.classList.remove('expanded');size()}};
 const hide=()=>{if(document.hidden)v.pause()};
 document.addEventListener('fullscreenchange',size);
 document.addEventListener('visibilitychange',hide);
 panel.addEventListener('cancel',escape);
 v.onwaiting=loading;v.onerror=failed;v.oncanplay=info;v.onplaying=info;
 v.onloadedmetadata=v.ontimeupdate=sync;v.onvolumechange=v.onplay=v.onpause=v.onended=state;
 dispose=()=>{
  document.removeEventListener('fullscreenchange',size);document.removeEventListener('visibilitychange',hide);panel.removeEventListener('cancel',escape);
  if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{});
  v.pause();v.removeAttribute('src');v.load()
 };
 v.poster=artist?'tomorrow.webp':'gift/film'+id+'.jpg';
 v.muted=!artist;
 state();size();loading();v.src=artist?'tomorrow.mp4':'gift/'+id+'.mp4';
 // Called only from a play button, never by scrolling the reel.
 run()
}

$('#filmCover').onclick=$('#playArtist').onclick=()=>openMovie('artist');
$('#watchArtist').onclick=()=>{
 themeSheet.close();
 openMovie('artist')
};
$('#enterGallery').onclick=()=>{
 $('#artistFilm').hidden=true;
 window.scrollTo({top:0,behavior:'instant'});
 deck.focus({preventScroll:true})
};

const clearQuery=document.createElement('button');
clearQuery.id='clearQuery';clearQuery.innerHTML=icon('x');clearQuery.setAttribute('aria-label','清除输入');
$('#q').after(clearQuery);
clearQuery.onclick=()=>{$('#q').value='';results();$('#q').focus()};
$('#search .close').setAttribute('aria-label','取消搜索');

