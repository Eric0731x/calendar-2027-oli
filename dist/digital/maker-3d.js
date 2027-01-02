/* 3D preview for the separate personal digital calendar editor.
 * It never fetches, changes or appends to the official archive.
 * Its only textures are snapshots of the two already-rendered editor canvases.
 */
import {createCalendarModel} from './model.js';

const FRONT='personal-preview:front',BACK='personal-preview:back';
const page=Object.freeze({key:'personal-preview',kind:'day',front:FRONT,back:BACK});
const onlyPersonalPage=Object.freeze([page]);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const isNumber=n=>Number.isFinite(n);
const normalizeFace=f=>f==='back'?'back':'front';
const nearestAngle=(origin,phase)=>phase+Math.round(origin-phase);
const geometry=canvas=>canvas?.getBoundingClientRect?.()||{width:0,height:0};
function isPageCanvas(c){return !!(c&&Number.isFinite(c.width)&&c.width>0&&Number.isFinite(c.height)&&c.height>0&&typeof c.getContext==='function')}

/* Both snapshots use the same 140:210 physical aspect. Editor pages already
 * match it: an unexpected nonmatching canvas is contained, never stretched. */
function snapshotCanvas(src,width){
  if(!isPageCanvas(src))throw Error('预览页尚未渲染');
  const c=document.createElement('canvas'),h=Math.round(width*1.5);
  c.width=width;c.height=h;
  const x=c.getContext('2d',{alpha:false});
  if(!x)throw Error('当前设备无法生成预览');
  x.fillStyle='#fff';x.fillRect(0,0,width,h);
  const k=Math.min(width/src.width,h/src.height),w=src.width*k,v=src.height*k;
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  x.drawImage(src,(width-w)/2,(h-v)/2,w,v);
  return c;
}
async function decodeCanvas(c){
  let url=null;
  try{
    const blob=await new Promise((resolve,reject)=>{
      try{c.toBlob(b=>b?resolve(b):reject(Error('无法编码预览页')),'image/png')}
      catch(err){reject(err)}
    });
    url=URL.createObjectURL(blob);
    const im=new Image();
    im.decoding='async';im.src=url;
    if(im.decode)await im.decode();
    else await new Promise((res,rej)=>{if(im.complete&&im.naturalWidth>0)res();else{im.onload=res;im.onerror=()=>rej(Error('无法载入预览'))}});
    if(!im.naturalWidth)throw Error('预览图片为空');
    return {image:im,url};
  }catch(e){if(url)URL.revokeObjectURL(url);throw e}
  finally{c.width=c.height=1}
}
function releaseTexture(tex){if(tex&&tex.url)URL.revokeObjectURL(tex.url)}
function releasePair(pair){if(pair){releaseTexture(pair.front);releaseTexture(pair.back)}}

/**
 * @param {HTMLCanvasElement} canvas Dedicated display canvas, styled by the maker.
 * @param {object} opts
 * @returns {{update:Function,setFace:Function,setActive:Function,resize:Function,destroy:Function}}
 *
 * onStatus receives {state,message,face}. Parent may omit it.
 * setActive(false) suspends encoding/RAF; the last successful texture is kept.
 * update() stores the two existing canvases; snapshots are taken after ~120ms,
 * and the front/back replace together. The generated 2D editor/export is untouched.
 */
export function createMakerPreview(canvas,{onStatus}={}){
  if(!canvas||canvas.tagName!=='CANVAS')throw new TypeError('3D 预览需要独立 Canvas');
  let active=true,dead=false,refs=null,pair=null,revision=0,committed=-1,running=false,timer=0,raf=0,lastFrame=0;
  let model=null,face='front',angle=0,targetAngle=0,pitch=.15,targetPitch=.15,drag=null,lastState='',lastMessage='';
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
  const old={cursor:canvas.style.cursor,touchAction:canvas.style.touchAction,tab:canvas.getAttribute('tabindex'),role:canvas.getAttribute('role'),aria:canvas.getAttribute('aria-label')};
  canvas.style.cursor='grab';canvas.style.touchAction='none';canvas.tabIndex=0;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','个人数字日历实物预览；拖动可从任意角度查看，方向键旋转，Home 看正面，End 看背面。');
  function status(state,message,force=false){
    if(dead)return;
    canvas.dataset.previewState=state;
    canvas.dataset.previewFace=face;
    if(force||state!==lastState||message!==lastMessage){lastState=state;lastMessage=message;try{onStatus?.({state,message,face})}catch{}}
  }
  const visible=()=>{let b=geometry(canvas);return !dead&&active&&canvas.isConnected!==false&&b.width>2&&b.height>2};
  function ensureModel(){
    if(!model){model=createCalendarModel(canvas);if(canvas.dataset.renderer==='unavailable')throw Error('当前设备不支持3D预览')}
    return model;
  }
  function scheduleSnapshot(delay=125){
    if(dead||!active||!refs||committed===revision||running)return;
    clearTimeout(timer);
    timer=setTimeout(flush,delay);
  }
  async function flush(){
    timer=0;
    if(dead||!active||!refs||committed===revision||running||!visible())return;
    const tag=revision,source=refs,bounds=geometry(canvas),width=bounds.width<=510?720:1024;
    running=true;
    if(!pair)status('loading','正在准备实物预览…');
    try{
      // Copy both pixel buffers synchronously before asynchronous PNG encoding,
      // so a partially typed edit cannot mix different front/back revisions.
      const f=snapshotCanvas(source.front,width),b=snapshotCanvas(source.back,width);
      const results=await Promise.allSettled([decodeCanvas(f),decodeCanvas(b)]);
      if(results[0].status!=='fulfilled'||results[1].status!=='fulfilled'){
        for(const r of results)if(r.status==='fulfilled')releaseTexture(r.value);
        throw Error('无法读取当前日历页');
      }
      const next={front:results[0].value,back:results[1].value};
      if(dead||!active||tag!==revision){releasePair(next);return}
      const previous=pair;pair=next;committed=tag;releasePair(previous);
      status('ready','拖动日历，自由切换视角。');
      requestDraw();
    }catch(err){
      if(!dead&&active&&tag===revision)status('error',err?.message==='预览页尚未渲染'?'请先完成日历页预览。':'暂时无法渲染 3D，可继续使用平面预览和 PNG 下载。');
    }finally{running=false;if(!dead&&active&&tag!==revision)scheduleSnapshot(60)}
  }
  function requestDraw(){
    if(!dead&&active&&pair&&!raf&&visible())raf=requestAnimationFrame(draw);
  }
  function draw(ts){
    raf=0;if(dead||!active||!pair||!visible()){lastFrame=0;return}
    const dt=lastFrame?Math.min(50,ts-lastFrame):16;lastFrame=ts;
    const a=reduced||drag?1:1-Math.exp(-dt/68);
    angle+=(targetAngle-angle)*a;pitch+=(targetPitch-pitch)*a;
    if(Math.abs(angle-targetAngle)<.00045)angle=targetAngle;
    if(Math.abs(pitch-targetPitch)<.0005)pitch=targetPitch;
    try{
      ensureModel().draw({progress:0,entries:onlyPersonalPage,readImage:key=>key===FRONT?pair.front.image:key===BACK?pair.back.image:null,reverseView:false,angle,pitch});
      canvas.dataset.orbit=angle.toFixed(4);
      // Indicate which side is actually facing the user; this does not alter
      // which image is mapped to the front or rear texture.
      canvas.dataset.previewFace=Math.cos(.34+angle*2*Math.PI)>=0?'front':'back';
    }catch(err){status('error','此设备暂时无法绘制 3D。平面预览和下载仍可使用。');lastFrame=0;return}
    if(Math.abs(angle-targetAngle)>.00001||Math.abs(pitch-targetPitch)>.00001)requestDraw();else lastFrame=0;
  }
  function update(frontCanvas,backCanvas){
    if(dead)return;
    if(!isPageCanvas(frontCanvas)||!isPageCanvas(backCanvas)){if(active)status('idle','完成正反面后即可看实物预览。');return}
    refs={front:frontCanvas,back:backCanvas};revision++;clearTimeout(timer);
    if(active)scheduleSnapshot();
  }
  function setFace(f){
    if(dead)return;
    face=normalizeFace(f);targetAngle=nearestAngle(angle,face==='back'?.5:0);targetPitch=.15;
    if(reduced){angle=targetAngle;pitch=targetPitch}
    if(pair){status('ready',face==='back'?'正在查看真实背面，可继续拖动。':'正在查看真实正面，可继续拖动。',true);requestDraw()}
    else scheduleSnapshot(30);
  }
  function setActive(on){
    if(dead)return;active=!!on;
    if(active){if(pair)requestDraw();scheduleSnapshot(30)}
    else{clearTimeout(timer);timer=0;cancelAnimationFrame(raf);raf=0;lastFrame=0;status('idle','')}
  }
  function resize(){
    if(dead||!active)return;
    if(pair)requestDraw();if(committed!==revision)scheduleSnapshot(70);
  }
  function begin(e){
    if(dead||!active||!pair||!e.isPrimary||e.button!==0)return;
    drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,angle:angle,pitch:pitch};targetAngle=angle;targetPitch=pitch;
    try{canvas.setPointerCapture(e.pointerId)}catch{}
    canvas.style.cursor='grabbing';e.preventDefault();
  }
  function move(e){
    if(!drag||e.pointerId!==drag.pointer||!active)return;
    const w=Math.max(240,geometry(canvas).width*.83);
    targetAngle=drag.angle+(e.clientX-drag.x)/w;
    targetPitch=clamp(drag.pitch+(e.clientY-drag.y)/540,.055,.50);
    requestDraw();e.preventDefault();
  }
  function end(e){
    if(!drag||e.pointerId!==drag.pointer)return;
    if(e.type!=='lostpointercapture')try{canvas.releasePointerCapture(e.pointerId)}catch{}
    drag=null;canvas.style.cursor='grab';requestDraw();
  }
  function key(e){
    if(!active||!pair)return;
    let handled=true;
    switch(e.key){
      case 'ArrowLeft':targetAngle-=.085;break;
      case 'ArrowRight':targetAngle+=.085;break;
      case 'ArrowUp':targetPitch=clamp(targetPitch-.055,.055,.50);break;
      case 'ArrowDown':targetPitch=clamp(targetPitch+.055,.055,.50);break;
      case 'Home':setFace('front');break;
      case 'End':setFace('back');break;
      default:handled=false;
    }
    if(handled){e.preventDefault();e.stopPropagation();requestDraw()}
  }
  const listeners=[['pointerdown',begin],['pointermove',move],['pointerup',end],['pointercancel',end],['lostpointercapture',end],['keydown',key]];
  for(const [event,fn] of listeners)canvas.addEventListener(event,fn);
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(canvas);
  function destroy(){
    if(dead)return;dead=true;active=false;clearTimeout(timer);cancelAnimationFrame(raf);observer?.disconnect();
    for(const [event,fn] of listeners)canvas.removeEventListener(event,fn);
    if(drag)try{canvas.releasePointerCapture(drag.pointer)}catch{}
    drag=null;releasePair(pair);pair=null;refs=null;
    // This controller owns only its dedicated display canvas; the main
    // calendar and the maker's source canvases/context are never touched.
    try{model?.dispose?.()}catch{}model=null;
    canvas.width=canvas.height=1;canvas.style.cursor=old.cursor;canvas.style.touchAction=old.touchAction;
    for(const [a,v] of [['tabindex',old.tab],['role',old.role],['aria-label',old.aria]])v===null?canvas.removeAttribute(a):canvas.setAttribute(a,v);
    delete canvas.dataset.previewState;delete canvas.dataset.previewFace;delete canvas.dataset.orbit;
  }
  return {update,setFace,setActive,resize,destroy};
}

