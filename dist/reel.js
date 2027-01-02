'use strict';
// An orthographic helix. The front carries the original square prints, the top
// face is the running surface. Units along the coil are calendar frames.
const {openReel,closeReel}=(()=>{
 const root=$('#opening'),canvas=$('#reel'),ctx=canvas.getContext('2d'),caption=$('#reelArt'),tools=$('.tools');
 const TAU=Math.PI*2, per=12, angle=TAU/per, radius=236, pitch=214, wall=132, ledge=52;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const artCache=new Map(),flock=[],visible=[];
 const queue=[];let fillQueue=()=>{};
 let hero,keys=[],W,H,scale,progress=0,frame=0,previous=0,origin=0,tilt=0,high=0,face=0,selected,down,
     clock=0,bob=0,ending=false,epoch=0,loadId=0,active=false;
 function size(){
  W=canvas.clientWidth;H=canvas.clientHeight;
  const d=Math.min(2.4,devicePixelRatio||1);
  canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
  ctx.setTransform(d,0,0,d,0,0);
  ctx.imageSmoothingQuality='high'
 }
 function drop(d){
  // Paper winds back flush with the roll below the two exposed turns.
  const u=clamp((d-12)/9);
  return (Math.min(d,12)+9*(u-u*u/2))*pitch/per*(.715+.285*ease(progress/.19))
 }
 function point(n,r=radius,y=0){
  const a=face+(n-high)*angle;
  return [Math.sin(a)*r,origin+drop(high-n)+Math.cos(a)*tilt*r+y]
 }
 function surface(start,end,r,h,r2,h2,paint){
  const count=Math.ceil(Math.abs(end-start)*10);
  if(!count)return;
  ctx.beginPath();
  for(let i=0;i<=count;i++)ctx.lineTo(...point(start+(end-start)*i/count,r,h));
  for(let i=count;i>=0;i--)ctx.lineTo(...point(start+(end-start)*i/count,r2,h2));
  ctx.closePath();ctx.fillStyle=paint;ctx.fill()
 }
 function gradient(stops){
  const g=ctx.createLinearGradient(-radius,0,radius,0);
  for(const [at,c] of stops)g.addColorStop(at,c);return g
 }
 function footprint(x,y,width,alpha){
  ctx.save();ctx.translate(x,y);ctx.scale(width,width*.18);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(40,37,33,'+alpha+')');g.addColorStop(1,'rgba(40,37,33,0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function stand(im,n,r,width,lift,lean,direction=1,gait=0){
  if(!im||width<1)return;
  const [x,y]=point(n,r),height=width*im.naturalHeight/im.naturalWidth;
  footprint(x,y,width*.51,.32-lift*.006);
  ctx.save();ctx.translate(x,y-lift);ctx.scale(direction,1);ctx.rotate(lean);
  ctx.translate(-width*.5,-height*.95);ctx.scale(width/im.naturalWidth,height/im.naturalHeight);
  if(im===hero&&gait){
   // Hinge only the two feet under the wool, like a paper puppet.
   for(const [x0,pivot,turn] of [[0,121,-1],[271,360,1]]){
    ctx.save();ctx.translate(pivot,345);ctx.rotate(turn*gait);ctx.translate(-pivot,-345);
    ctx.drawImage(im,x0,344,271,98,x0,344,271,98);ctx.restore()
   }
   ctx.drawImage(im,0,0,542,353,0,0,542,353)
  }else ctx.drawImage(im,0,0);
  ctx.restore()
 }
 function square(n,wallShade){
  const key=keys[n-1],tile=artCache.get(key),a=n-.94,b=n-.06;
  if(!key||a>=high)return;
  const end=Math.min(b,high),stepCount=18;
  ctx.save();
  ctx.globalAlpha=1-ease((high-n-15)/3.6);
  // Round the four corners in paper coordinates before projecting the artwork.
  ctx.beginPath();
  for(const bottom of [false,true]){
   for(let j=0;j<=28;j++){
    const t=a+(b-a)*(bottom?28-j:j)/28;
    const edge=Math.max(0,9-Math.min(t-a,b-t)*108/(b-a));
    const inset=9-Math.sqrt(81-edge*edge);
    ctx.lineTo(...point(Math.min(t,end),radius,bottom?120-inset:12+inset))
   }
  }
  ctx.closePath();ctx.clip();
  ctx.fillStyle='#eeeae6';ctx.fill();
  if(tile){
   // Thin affine strips follow the curved paper without cropping the print.
   ctx.save();
   for(let i=0;i<stepCount;i++){
    const t=a+(b-a)*i/stepCount;
    if(t>=end)break;
    const next=Math.min(t+(b-a)/stepCount,end),p=point(t,radius,12),q=point(next,radius,12);
    const dx=q[0]-p[0],dy=q[1]-p[1];
    if(dx<.02)continue;
    const sw=(next-t)/(b-a)*tile.width;
    ctx.save();ctx.transform(dx/sw,dy/sw,0,108/tile.height,p[0],p[1]);
    ctx.drawImage(tile,i*tile.width/stepCount,0,sw,tile.height,0,0,sw+.72*sw/dx/scale,tile.height);
    ctx.restore()
   }
   ctx.restore()
  }
  surface(a,end,radius,12,radius,120,wallShade);
  const [x,y]=point(n-.5,radius,66),wide=Math.abs(point(a)[0]-point(b)[0])*scale;
  ctx.restore();
  if(wide>16&&end===b&&high-n<17)visible.push({x:W/2+x*scale,y:y*scale,w:wide,h:108*scale,key})
 }
 function draw(time){
  frame=0;
  if(!active||!W)return;
  const damp=reduced.matches,dt=Math.min(55,time-clock);clock=time;
  const dist=progress-previous;
  previous=progress;
  bob=damp?0:Math.max(Math.abs(dist)*370,Math.max(0,bob-dt/260));
  const t=progress;
  high=20+45*clamp(t/.963);fillQueue();
  const show=ease(t/.23);
  const mobile=W<700,short=H<510;
  scale=Math.min(W/(mobile?552:590),H/(short?720:1000))*(1.085-.085*show);
  const usable=H/scale;
  tilt=.295+.025*show;
  face=1.37+.16*Math.sin((high-20)*.51);
  origin=usable*(short?.287:mobile?.312:.337)-16;
  ctx.clearRect(0,0,W,H);visible.length=0;
  ctx.save();ctx.translate(W*.5,0);ctx.scale(scale,scale);
  const base=high-34;
  const endY=origin+drop(34)+wall;
  footprint(0,endY+20,radius*1.45,.23);
  footprint(0,endY+48,radius*1.13,.22);
  const shell=gradient([[0,'#c9c9c8'],[.045,'#ececeb'],[.19,'#f9f9f9'],[.56,'#fff'],[.82,'#f6f6f5'],[1,'#cdcece']]);
  const inner=gradient([[0,'#bcbebf'],[.18,'#d4d4d3'],[.52,'#f7f7f6'],[.86,'#d3d3d2'],[1,'#a7aaac']]);
  const paper=gradient([[0,'#efefef'],[.44,'#fff'],[.82,'#fdfdfc'],[1,'#e6e6e7']]);
  const shade=gradient([[0,'#1b212657'],[.17,'#30303308'],[.44,'#ffffff00'],[.74,'#ffffff03'],[1,'#2323274d']]);
  const pivot=high-face/angle;
  // Paint the entire rear half first so it cannot cover an earlier front turn.
  for(let j=-3;j<=0;j++){
   const mid=pivot+j*per;
   const from=Math.max(base,mid-9),to=Math.min(high,mid-3);
   if(to>from){
    // The rear wall faces into the roll. Its outer edge belongs to the next turn.
    surface(from,to,radius-ledge,0,radius-ledge,wall,inner);
    surface(from,to,radius,0,radius-ledge,0,paper);
    surface(from,to,radius,0,radius,.9,'#dadbdc');
    for(let k=0;k<12;k++){
     const n=high-5.75-k*2.45;
     if(n>from&&n<to&&high-n<9.85)stand(flock[k%4],n,radius-24,(54+k%3*6)*ease((n-from)*2)*ease((to-n)*2),0,0,k%2?-1:1)
    }
   }
  }
  for(let j=-3;j<=0;j++){
   const mid=pivot+j*per;
   const a=Math.max(base,mid-3),b=Math.min(high,mid+3);
   if(b<=a)continue;
   surface(a,b,radius,wall,radius,wall+2,'#c3c5c6');
   surface(a,b,radius,0,radius,wall,shell);
   surface(a,b,radius,0,radius-ledge,0,paper);
   surface(a,b,radius-ledge,0,radius-ledge+1,0,'#dadbda');
   for(let n=Math.max(1,Math.ceil(a));n<=Math.min(keys.length,Math.ceil(b));n++){
    if(n-.5>a&&n-.5<=b&&high-n<18.6)square(n,shade)
   }
   if(j===-1&&t>.05){
    const pop=ease((t-.05)/.14);
    stand(flock[3],mid+1.12,radius-26,54*pop,0,-.03,-1);
    stand(flock[0],mid-1.74,radius-21,45*pop,0,.02)
   }
  }
  const stride=(high-20)*Math.PI*1.35;
  const jump=Math.min(1,bob)*Math.abs(Math.sin(stride));
  stand(hero,high-.94,radius-20,128,jump*13,-.045+jump*.09,1,Math.min(bob,1)*(.27+.32*Math.cos(stride)));
  ctx.restore();
  const index=Math.min(keys.length-1,Math.floor(high)-1);
  if(selected!==keys[index]){
   selected=keys[index];caption.querySelector('img').src=art(selected);
   caption.querySelector('strong').textContent=stamp(selected)+' · '+names[selected];
   caption.setAttribute('aria-label',stamp(selected)+' '+names[selected]+'，查看个人海报')
  }
  const guide=$('#advance span');
  const text=t<.035?'向下滚动，展开这一年':t>.91?'继续往下，看艺术家共创短片':'点一幅画，认识画它的人';
  if(guide.textContent!==text)guide.textContent=text;
  if(bob>.01)schedule()
 }
 function schedule(){if(!frame&&active)frame=requestAnimationFrame(draw)}
 function sync(){
  if(!active)return;
  progress=clamp(root.scrollTop/Math.max(1,root.scrollHeight-root.clientHeight));
  schedule();
  if(progress>=.9998&&!panel.open&&!ending){
   ending=true;
   epoch=setTimeout(()=>{
    ending=false;
    if(progress>=.9998&&!$('dialog[open]'))close(true,null,true)
   },reduced.matches?0:320)
  }
 }
 function preview(k){if(k&&active&&!panel.open)showExport(k,'tape','poster')}
 function open(){
  if(active)return;
  $('#artistFilm').hidden=true;
  active=true;ending=false;
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  const id=++loadId;
  root.hidden=false;root.classList.remove('fade');
  $('#reelTools').append($('#themes'),$('#find'));
  $('header').inert=true;$('main').inert=true;
  root.scrollTop=0;progress=previous=0;high=20;bob=0;selected=null;
  root.focus({preventScroll:true});
  size();
  keys=Array.from({length:65},(_,index)=>{
   const i=index-5;
   if(i<0)return '12'+pad(32+i);
   if(i<12)return "01"+pad(i+1);
   const m=1+((i-12)>>2),days=new Date(2027,m,0).getDate()-(m===1?12:0);
   const start=Math.floor(i%4*days/4),finish=Math.floor((i%4+1)*days/4);
   return pad(m)+pad((m===1?12:0)+start+1+Math.floor(Math.random()*(finish-start)))
  });
  async function fetchPrint(n){
   for(;n<keys.length&&id===loadId;n+=5){
    // Queue more prints as the visitor unwraps the year.
    if(n>Math.max(22,high+14)){queue[n%5]=n;return}
    const k=keys[n];
    try{
     const im=await loadImage(art(k));if(id!==loadId)return;
     const tile=document.createElement('canvas');tile.width=tile.height=240;
     tile.getContext('2d').drawImage(im,0,0,240,240);artCache.set(k,tile);schedule()
    }catch{}
   }
  }
  queue.length=0;
  fillQueue=()=>queue.forEach((n,j)=>{if(n&&n<=high+14){queue[j]=0;fetchPrint(n)}});
  if(!hero)loadImage('leader.png').then(im=>{hero=im;schedule()});
  for(let i=0;i<4;i++)if(!flock[i])loadImage('lamb-'+i+'.svg').then(im=>{flock[i]=im;schedule()});
  for(let i=0;i<5;i++)fetchPrint(i);
  schedule()
 }
 function close(enter,key,showFilm=false){
  if(!active)return;active=false;loadId++;clearTimeout(epoch);
  if(frame)cancelAnimationFrame(frame);frame=0;
  tools.prepend($('#themes'),$('#find'));$('header').inert=false;$('main').inert=false;
  if(enter){
   history.replaceState(null,'','#roam/'+(key||nowKey()));routeSite();
   if(showFilm)$('#artistFilm').hidden=false;
   else if(!reduced.matches)$('#roam').animate([{transform:'translateY(45px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:420,easing:'ease-out'})
  }
  function finish(){
   if(active)return;
   root.hidden=true;artCache.clear();canvas.width=canvas.height=1;
   if(enter&&!$('dialog[open]'))($('#artistFilm').hidden?deck:$('#artistFilm')).focus({preventScroll:true})
  }
  if(!enter||reduced.matches)finish();else{root.classList.add('fade');setTimeout(finish,245)}
 }
 root.addEventListener('scroll',sync,{passive:true});
 document.addEventListener('close',()=>{if(active&&progress>=.9998)sync()},true);
 window.addEventListener('resize',()=>{if(active){size();sync()}});
 caption.onclick=()=>preview(selected);
 $('#advance').onclick=()=>{
  if(progress>.91)root.scrollTo({top:root.scrollHeight,behavior:reduced.matches?'instant':'smooth'});
  else if(progress>=.035)preview(selected);
  else root.scrollBy({top:Math.max(420,H*.94),behavior:reduced.matches?'instant':'smooth'})
 };
 function pick(e){
  let chosen,dist=Infinity;
  for(const a of visible){
   let x=e.clientX-a.x,y=e.clientY-a.y;
   // Include the white gutter around each rounded print. In overlaps use
   // the closest center so a narrow gap never swallows a tap.
   const halfW=Math.max(22,a.w*.58+2),halfH=Math.max(22,a.h*.61);
   if(Math.abs(x)<=halfW&&Math.abs(y)<=halfH&&x*x+y*y<dist){dist=x*x+y*y;chosen=a.key}
  }
  return chosen
 }
 canvas.onpointerdown=e=>{down=[e.clientX,e.clientY,root.scrollTop]};
 canvas.onpointercancel=()=>{down=null};
 canvas.onpointermove=e=>{if(e.pointerType==='mouse')canvas.style.cursor=pick(e)?'pointer':''};
 canvas.onclick=e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1],root.scrollTop-down[2])<10)preview(pick(e));down=null};
 $('#watchTrail').onclick=()=>{if(active)$('#themeSheet').close();else open()};
 $('#tip').onclick=open;
 return {openReel:open,closeReel:close}
})();
