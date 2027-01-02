/* Ring-bound desk calendar. World dimensions: 140 x 210 mm leaves (2 x 3 units).
   No dependencies, external models, video or canvas screenshots. */
const TAU=2*Math.PI,PI=Math.PI;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), mix=(a,b,t)=>a+(b-a)*t;
const S=Math.sin,C=Math.cos;
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{let d=Math.hypot(...a)||1;return a.map(x=>x/d)};
const vertex=(p,n,uv)=>[...p,...n,...uv];
function rect(m,a,b,c,d,uv=[[0,0],[1,0],[1,1],[0,1]],nn=null){
 const n=nn||norm(cross(sub(b,a),sub(d,a)));
 for(const i of [0,1,3,1,2,3])m.push(...vertex([a,b,c,d][i],n,uv[i]));
}
function mk(type,o={}){return {type,verts:[],...o}}
const HY=1.57,RZ=.54,RY=.48,SLOT=.076,LENGTH=3,W=1,FRONT_TILT=.24,REAR_TILT=-.035,STACK=.444,INNER=.046;
function pointOnRing(phi){return [0,HY-RY*C(phi),RZ*S(phi)]}
function slotphi(z,sgn){let v=Math.asin(clamp(z/RZ,0,.984));return sgn>0?v:TAU-v}
function pageSpine(phi,theta,bend,twist,N){
 const root=pointOnRing(phi), vs=[0,SLOT];for(let i=1;i<N;i++){let a=i/N;if(Math.abs(a-SLOT)>.016)vs.push(a)}vs.push(1);vs.sort((a,b)=>a-b);
 const tangent=u=>theta+bend*S(u*PI*.94);
 // Integrate arclength from the actual punched slot: the leaf cannot slide off the ring.
 let y=root[1],z=root[2],rows=[];
 let s0=SLOT*.5;
 y+=LENGTH*SLOT*C(tangent(s0));z-=LENGTH*SLOT*S(tangent(s0));
 for(let j=0;j<vs.length;j++){
  const v=vs[j];if(j){let h=LENGTH*(v-vs[j-1]),tt=tangent((v+vs[j-1])*.5);y-=h*C(tt);z+=h*S(tt)}
  const a=tangent(v), amount=twist*Math.pow(v,1.7);
  rows.push({v,cy:y,cz:z,a,tw:amount});
 }return rows;
}
function sheet(m,rows){
 const cols=4;for(let k=1;k<rows.length;k++)for(let j=0;j<cols;j++){
  let verts=[];for(let [i,row] of [[j,rows[k-1]],[j,rows[k]],[j+1,rows[k-1]],[j+1,rows[k]]]){
   let u=i/cols,x=(u*2-1)*W;let n=norm([-.33*row.tw,S(row.a),C(row.a)]);
   verts.push(vertex([x,row.cy+x*row.tw*S(row.a),row.cz+x*row.tw*C(row.a)],n,[u,row.v]));
  }for(const h of [0,1,2,2,1,3])m.verts.push(...verts[h]);
 }
}
function surfaces(sgn,depth,entry,reverse,empty=false,inside=null){
 if(empty)return [];let first=INNER,last=INNER+depth,mats=[],edge=mk(1),outer,lean=sgn>0?FRONT_TILT:REAR_TILT;
 const p=(x,u,f)=>{
  const phi=slotphi(first+(last-first)*f,sgn),a=pointOnRing(phi),r=lean;
  return [x*W,a[1]-(u-SLOT)*LENGTH*C(r),a[2]+(u-SLOT)*LENGTH*S(r)];
 };
 // The irregular near-cream lines are individual signatures on *edges*, not stripes painted on art.
 for(let k=0;k<18;k++){
  const a=k/18,b=(k+1)/18;
  for(let x of [-1,1])rect(edge.verts,p(x,0,a),p(x,1,a),p(x,1,b),p(x,0,b),[[0,a],[1,a],[1,b],[0,b]]);
  for(let u of [0,1])rect(edge.verts,p(-1,u,a),p(1,u,a),p(1,u,b),p(-1,u,b),[[0,a],[1,a],[1,b],[0,b]]);
 }
 edge.layerCount=Math.max(1,Math.round(depth/.00105));mats.push(edge);
 const a=pointOnRing(slotphi(last,sgn));
 if(sgn>0){
  outer=mk(0,{front:reverse?entry?.back:entry?.front,back:reverse?entry?.front:entry?.back,blank:empty});
  sheet(outer,pageSpine(slotphi(last,1),FRONT_TILT,0,0,6));
 }else{
  outer=mk(0,{front:entry?.front,back:entry?.back,blank:empty});
  // Already-turned paper hangs almost vertically, not along a second angled acrylic wall.
  let rows=pageSpine(slotphi(last,-1),REAR_TILT,0,0,6);
  sheet(outer,rows); // Same stock/shading as the moving leaf when it lands.
 }
 // Close the internal sheet block as well, so rotating does not make the stack hollow.
 let inner=mk(0,{front:sgn<0?inside?.front:null,back:sgn>0?inside?.back:null});
 sheet(inner,pageSpine(slotphi(first,sgn),lean,0,0,6));mats.push(inner,outer);
 return mats;
}
function glass(){
 // One sheet of polished 4.4 mm acrylic. The short bend at ground continues
 // BACKWARDS into a broad, flat rounded base. There is deliberately no V,
 // second sloping leg, triangular wedge, crossbar, or separate front shelf.
 const path=[],R=.115,H=1.07;
 const width=s=>s>=R?H:H-R+Math.sqrt(Math.max(0,R*R-Math.pow(R-s,2)));
 const by=(q)=>[1.35-q,-.044+.221*q,width(q)];
 for(let q of [0,.008,.018,.034,.052,.075,.10,.115,.27,.70,1.17,1.68,2.20,2.68,2.885])path.push(by(q));
 const end=path[path.length-1],finish=[-1.694,.493,H],beg=[end[0],end[1]],ctrl=[-1.694,.672];
 for(let i=1;i<=11;i++){let t=i/11,z=1-t;path.push([z*z*beg[0]+2*z*t*ctrl[0]+t*t*finish[0],z*z*beg[1]+2*z*t*ctrl[1]+t*t*finish[1],H])}
 for(let z of [.35,.10,-.22,-.54,-.80,-.995,-1.01,-1.035,-1.06,-1.083,-1.100,-1.109,-1.11])path.push([-1.694,z,width(z+1.11)]);
 let surf=mk(3),edge=mk(4),p=(i,x,s)=>{
  const [y,z,h]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)],dy=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dy,dz)||1;
  return [h*x,y+s*dz/d*.0315,z-s*dy/d*.0315];
 };
 for(let i=0;i<path.length-1;i++){
  for(let s of [-1,1])rect(surf.verts,p(i,-1,s),p(i,1,s),p(i+1,1,s),p(i+1,-1,s));
  for(let x of [-1,1])rect(edge.verts,p(i,x,-1),p(i,x,1),p(i+1,x,1),p(i+1,x,-1));
 }
 for(let i of [0,path.length-1])rect(edge.verts,p(i,-1,-1),p(i,-1,1),p(i,1,1),p(i,1,-1));
 return [surf,edge];
}
function ring(){
 const m=mk(2),N=92;
 // A real flat steel band: broad axial face, flat sides and a narrow rolled bevel.
 const section=[[-.028,-.010,-.72,-.70],[-.023,-.013,0,-1],[.023,-.013,0,-1],[.028,-.010,.72,-.70],[.031,-.006,1,0],[.031,.006,1,0],[.028,.010,.72,.70],[.023,.013,0,1],[-.023,.013,0,1],[-.028,.010,-.72,.70],[-.031,.006,-1,0],[-.031,-.006,-1,0]];
 const at=(i,k)=>{let phi=TAU*i/N,[x,r,nx,nr]=section[k%section.length],yy=-C(phi),zz=S(phi);
 return vertex([x,HY+(RY+r)*yy,(RZ+r)*zz],norm([nx,nr*yy,nr*zz]),[i/N,k/section.length])};
 for(let i=0;i<N;i++)for(let k=0;k<section.length;k++){let v=[at(i,k),at(i+1,k),at(i+1,k+1),at(i,k+1)];for(let id of [0,1,3,1,2,3])m.verts.push(...v[id])}
 return m;
}
const ringMesh=ring(),glassMeshes=glass();
function shadows(){
 const m=mk(5);rect(m.verts,[-2.18,-1.732,2.05],[2.18,-1.732,2.05],[2.18,-1.732,-2.05],[-2.18,-1.732,-2.05]);return m;
}
const floor=shadows();
function geometry(progress,entries,reverse){
 const nn=entries.length, t=clamp(progress,0,nn-1), idx=Math.floor(t), r=t-idx;
 // Every exact integer is unconditionally a settled stack. Do not switch to
 // the next leaf early merely because a continuous turn is nearly complete.
 let turning=r>1e-7&&idx<nn-1, e=turning?r*r*(3-2*r):0;
 const nfront=(nn-idx-(turning?1:0))/nn,nback=idx/nn,depthf=nfront*STACK,depthb=nback*STACK;
 const front=surfaces(1,depthf,entries[turning?idx+1:idx],reverse,false,entries[nn-1]),back=surfaces(-1,depthb,entries[idx-1],false,idx===0,entries[0]);
 let moving=null,rows=null;
 if(turning){
  let phi=mix(slotphi(INNER+depthf+STACK/nn,1),slotphi(INNER+depthb+STACK/nn,-1),e);
  let theta=mix(FRONT_TILT,TAU+REAR_TILT,e);
  let lift=S(PI*e);
  // Tip precedes the fold through the apex and then settles softly. No scaling the artwork.
  rows=pageSpine(phi,theta,Math.min(1.76*lift+.10*S(TAU*e),Math.max(0,TAU-theta-.02)),.045*lift,32);
  moving=mk(0,{front:reverse?entries[idx].back:entries[idx].front,back:reverse?entries[idx].front:entries[idx].back,turning:true});sheet(moving,rows);
 }
 return {solid:[...back,...front,ringMesh,...(moving?[moving]:[])],rows};
}
// Include the actual paper silhouette at every pile thickness in the fixed camera
// bounds. The first/last frames of a turn then use the exact resting fit; a moving
// leaf never changes zoom by appearing/disappearing at an integer boundary.
const restingPaperBounds=[];
for(const sign of [-1,1]){
 const lean=sign>0?FRONT_TILT:REAR_TILT;
 for(let i=0;i<=20;i++){
  const rows=pageSpine(slotphi(INNER+STACK*i/20,sign),lean,0,0,2);
  for(const row of [rows[0],rows[rows.length-1]])for(const x of [-W,W])restingPaperBounds.push([x,row.cy,row.cz]);
 }
}
function camera(w,h,angle,rows,tilt=.15,composition={}){
 // angle is an unwrapped count of revolutions, not a capped two-point toggle.
 const yaw=.34+TAU*(Number(angle)||0),pitch=clamp(Number.isFinite(tilt)?tilt:.15,.045,.54),target=[0,.08,0],radius=11.5;
 const back=[S(yaw)*C(pitch),S(pitch),C(yaw)*C(pitch)],eye=target.map((v,i)=>v+back[i]*radius);
 const right=[C(yaw),0,-S(yaw)],up=cross(back,right);
 const p=a=>{const v=sub(a,eye),d=-dot(v,back);return [dot(v,right)/d,dot(v,up)/d,d]};
 let set=[];for(let x of [-1.09,1.09])for(let z of [-1.12,1.15])set.push([x,-1.735,z]);
 for(let x of [-1,1])for(let z of [-.54,.54])set.push([x,1.64,z]);
 set.push([0,HY+RY+.04,0],...restingPaperBounds);if(rows)for(let k of rows)for(let x of [-W,W])set.push([x,k.cy+x*k.tw*S(k.a),k.cz+x*k.tw*C(k.a)]);
 let a=set.map(p),l=Math.min(...a.map(v=>v[0])),r=Math.max(...a.map(v=>v[0])),b=Math.min(...a.map(v=>v[1])),t=Math.max(...a.map(v=>v[1]));
 // Fixed physical silhouette + continuously varying rolling leaf bounds. No discrete view jumps.
 // Live stage can reclaim its former 44px instruction row without zooming the object.
 // Composition parameters are fixed in CSS pixels, independent of date or metadata height.
 const fitH=h-clamp(Number(composition.fitInset)||0,0,h*.28),anchor=clamp(Number(composition.offsetY)||0,-h*.035,h*.035);
 let u=Math.min(w*.90/(r-l),fitH*.88/(t-b)),cx=w/2-(r+l)*u/2,cy=h*.495+anchor+(t+b)*u/2;
 return {eye,right,up,back,u,cx,cy,P:a=>{let q=p(a);return [cx+q[0]*u,cy-q[1]*u,q[2]]}};
}
const vert=`attribute vec3 pos,normal; attribute vec2 uv;uniform vec3 eye,right,up,back; uniform vec4 fit;varying vec3 P,N; varying vec2 UV;
void main(){P=pos;N=normal;UV=uv;vec3 q=pos-eye;float d=-dot(q,back);gl_Position=vec4(dot(q,right)*fit.x+fit.z*d,dot(q,up)*fit.y+fit.w*d,1.008*d-.61,d);}`;
const frag=`precision highp float;
varying vec3 P,N;varying vec2 UV;uniform vec3 eye;uniform sampler2D faceF,faceB;uniform float material,layerCount,shade,backInTurn;uniform vec2 imgs;
float band(float x,float c,float w){return exp(-pow((x-c)/w,2.));}
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);float nd=max(.0,dot(n,v));
 if(material<.5){
   vec2 pp=(UV-vec2(.5,.076))*vec2(2.,3.);float dh=length(vec2(max(abs(pp.x)-.056,0.),pp.y))-.021;
   if(dh<0.)discard;
   bool front=gl_FrontFacing;vec2 uv=front?UV:vec2(1.-UV.x,UV.y);
   vec3 base=front?(imgs.x>.5?texture2D(faceF,uv).rgb:vec3(1.)):(imgs.y>.5?texture2D(faceB,uv).rgb:vec3(1.));
   vec3 paintedN=front?n:-n;float light=clamp(.901+.053*dot(paintedN,normalize(vec3(-.24,.57,.82)))+.023*abs(paintedN.z),.845,.977);
   float edge=mix(.80,1.,smoothstep(0.,.006,dh));
   gl_FragColor=vec4(base*light*edge*shade,1.);
 }else if(material<1.5){
   // Printed paper edges resolve as soft layered signatures, without a moire pattern.
   // Fade high spatial frequencies when the physical thickness occupies only a few pixels.
   #ifdef HAS_EDGE_AA
   float L=min(98.,max(2.,layerCount));
   float du=fwidth(UV.y);
   float aa=1.-smoothstep(.27,.75,L*du);
   float bb=1.-smoothstep(.23,.80,L*.18*du);
   #else
   float L=min(16.,max(2.,layerCount)),aa=.58,bb=1.;
   #endif
   float k=UV.y*L*6.28318;
   float grain=.65+.18*aa*cos(k+.30*sin(k*.177))+.12*bb*cos(k*.18+UV.x*.13)+.035*cos(k*.071);
   float light=.93+.08*abs(n.y)-.035*abs(n.x);
   gl_FragColor=vec4((mix(vec3(.79,.776,.727),vec3(.996,.991,.953),clamp(grain*.83+.12,0.,1.)))*light,1.);
 }else if(material<2.5){
   vec3 r=reflect(-v,n);
   float g=.72+.20*r.y-.49*band(r.x+.30*r.z,-.22,.205)-.36*band(r.y-r.z*.14,-.24,.135)+.37*band(r.x+r.z*.36,.38,.18)+.18*band(r.y,.82,.22);
   g=clamp(g,.22,1.03);float clasp=band(UV.x,.38,.0011);vec3 col=vec3(g*.985,g,g*1.015)+vec3(.018)-vec3(.10*clasp);
   gl_FragColor=vec4(clamp(col,0.,1.),1.);
 }else if(material<4.5){
   // Matching top slot punched into the acrylic, at the ring crossing.
   if(material<3.5&&P.y>1.03&&P.y<1.15&&length(vec2(max(abs(P.x)-.057,0.),P.y-1.094))<.023)discard;
   float e=pow(1.-abs(dot(n,v)),2.7);vec3 r=reflect(-v,n);
   float hi=band(r.x+.35*r.y,.18,.18)+.34*band(r.z,.1,.34);
   bool edge=material>3.5;
   vec3 col=mix(vec3(.53,.60,.63),vec3(.98,.99,1.),clamp(hi*.83+e*.31,0.,1.));
   gl_FragColor=vec4(col,edge?.40+.31*e+.14*hi:.038+.12*e+.032*hi);
 }else{
   vec2 s=(UV-.5)*2.;float broad=exp(-(s.x*s.x*3.8+s.y*s.y*3.2));
   float tight=exp(-(s.x*s.x*7.0+s.y*s.y*6.5));
   float border=(1.-smoothstep(.80,1.,abs(s.x)))*(1.-smoothstep(.80,1.,abs(s.y)));
   gl_FragColor=vec4(.20,.24,.27,border*(.21*tight+.13*broad));
 }
}`;
function webgl(canvas){
 const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:"low-power"});if(!gl)return null;
 function shader(t,s){let sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));const edgeAA=gl.getExtension("OES_standard_derivatives");gl.attachShader(program,shader(gl.FRAGMENT_SHADER,edgeAA?"#extension GL_OES_standard_derivatives : enable\n#define HAS_EDGE_AA 1\n"+frag:frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const un={};for(let s of ["eye","right","up","back","fit","material","layerCount","shade","imgs","faceF","faceB","backInTurn"])un[s]=gl.getUniformLocation(program,s);
 const attr=["pos","normal","uv"].map(a=>gl.getAttribLocation(program,a));
 const af=gl.getExtension('EXT_texture_filter_anisotropic');
 let buf=gl.createBuffer(), blank=gl.createTexture(),sources=new Map(),staticbuf=new Map();
 gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 function tex(img){
  if(!img||!img.naturalWidth)return blank;
  if(sources.has(img)){let t=sources.get(img); sources.delete(img);sources.set(img,t);return t}
  let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  try{
   // Mip filtering matters here: the printed microtype must not sparkle in motion.
   const compact=canvas.getBoundingClientRect().width<=520;
   const pow=n=>2**Math.min(compact?9:10,Math.ceil(Math.log2(n)));
   const backing=document.createElement('canvas'); backing.width=pow(img.naturalWidth);backing.height=pow(img.naturalHeight);
   const cc=backing.getContext('2d',{alpha:false});cc.imageSmoothingQuality='high';cc.drawImage(img,0,0,backing.width,backing.height);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,backing);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
   backing.width=backing.height=1;
  }catch{gl.deleteTexture(t);return blank}
  sources.set(img,t);if(sources.size>(canvas.getBoundingClientRect().width<=520?8:16)){let [o,g]=sources.entries().next().value;gl.deleteTexture(g);sources.delete(o)}return t;
 }
 function bindmesh(m){let persistent=m===floor||m===ringMesh||glassMeshes.includes(m),b;if(persistent){b=staticbuf.get(m);if(!b){b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.verts),gl.STATIC_DRAW);staticbuf.set(m,b)}else gl.bindBuffer(gl.ARRAY_BUFFER,b)}else{gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.verts),gl.DYNAMIC_DRAW)}
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(attr[i]);gl.vertexAttribPointer(attr[i],i===2?2:3,gl.FLOAT,false,32,[0,12,24][i])}
 }
 return (geo,cam,w,h,readImage)=>{
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3fv(un.eye,cam.eye);gl.uniform3fv(un.right,cam.right);gl.uniform3fv(un.up,cam.up);gl.uniform3fv(un.back,cam.back);gl.uniform4f(un.fit,2*cam.u/w,2*cam.u/h,(2*cam.cx/w)-1,1-2*cam.cy/h);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  gl.uniform1i(un.faceF,0);gl.uniform1i(un.faceB,1);
  function render(m){
   let tF=blank,tB=blank;
   if(m.type===0){
    if(m.front){gl.activeTexture(gl.TEXTURE0);tF=tex(readImage(m.front))}
    if(m.back){gl.activeTexture(gl.TEXTURE1);tB=tex(readImage(m.back))}
   }
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tF);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tB);
   gl.uniform2f(un.imgs,tF!==blank?1:0,tB!==blank?1:0);gl.uniform1f(un.material,m.type);gl.uniform1f(un.layerCount,m.layerCount||1);gl.uniform1f(un.shade,m.paperShade||1);gl.uniform1f(un.backInTurn,m.turning?1:0);
   bindmesh(m);gl.drawArrays(gl.TRIANGLES,0,m.verts.length/8);
  }
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);render(floor);
  gl.disable(gl.BLEND);gl.depthMask(true);geo.solid.forEach(render);
  gl.enable(gl.BLEND);gl.depthMask(false);glassMeshes.forEach(render);gl.depthMask(true);
 };
}

// Canvas fallback uses the same 3D meshes and projection. Offline/software browsers
// still see the silver ring and real reverse-side artwork, not a poster or movie.
function software(canvas){
 const cx=canvas.getContext("2d",{alpha:true});if(!cx)return null;
 function rgb(v){return "rgb("+v.map(i=>Math.round(clamp(i,0,255))).join(",")+")"}
 const material=(m,p,n,uv,cam)=>{
  if(m.type===3||m.type===4){let v=norm(sub(cam.eye,p)),f=Math.pow(1-Math.abs(dot(n,v)),2.3);
   return m.type===4?"rgba(150,177,184,"+(.39+.28*f)+")":"rgba(175,196,201,"+(.045+.09*f)+")"}
  if(m.type===2){let v=norm(sub(cam.eye,p)),k=dot(v,n),r=v.map((x,j)=>2*k*n[j]-x),band=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2)),g=clamp(.74+.2*r[1]-.52*band(r[0]+.3*r[2],-.22,.205)-.30*band(r[1],-.24,.15)+.28*band(r[0]+r[2]*.3,.38,.18),.19,1);
   return rgb([249*g,252*g,255*g])}
  if(m.type===1){let k=(Math.sin(uv[1]*Math.min(110,m.layerCount||1)*4.75)*.5+.5);
   return rgb([225+17*k,221+19*k,207+24*k])}
  return "#fff";
 };
 function path(ls){cx.beginPath();ls.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));cx.closePath()}
 function affine(S,P){
  const [a,b,c]=S,[p,q,r]=P,dt=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(dt)<1e-7)return null;
  let xx=((q[0]-p[0])*(c[1]-a[1])-(r[0]-p[0])*(b[1]-a[1]))/dt, xy=((q[1]-p[1])*(c[1]-a[1])-(r[1]-p[1])*(b[1]-a[1]))/dt;
  let yx=((r[0]-p[0])*(b[0]-a[0])-(q[0]-p[0])*(c[0]-a[0]))/dt, yy=((r[1]-p[1])*(b[0]-a[0])-(q[1]-p[1])*(c[0]-a[0]))/dt;
  return [xx,xy,yx,yy,p[0]-a[0]*xx-a[1]*yx,p[1]-a[0]*xy-a[1]*yy];
 }
 return (geo,cam,w,h,readImage)=>{
  const scale=canvas.width/w;cx.setTransform(scale,0,0,scale,0,0);cx.clearRect(0,0,w,h);
  let f=cam.P([0,-1.732,0]),xs=cam.u/11.2;
  cx.save();cx.translate(f[0],f[1]);cx.scale(xs,xs*.27);let shadow=cx.createRadialGradient(0,0,0,0,0,1.72);
  shadow.addColorStop(0,"rgba(47,58,64,.29)");shadow.addColorStop(.55,"rgba(50,61,70,.12)");shadow.addColorStop(1,"rgba(50,61,70,0)");
  cx.fillStyle=shadow;cx.fillRect(-1.72,-1.72,3.44,3.44);cx.restore();
  let tris=[];
  for(let m of [...geo.solid,...glassMeshes]){
   for(let i=0;i<m.verts.length;i+=24){
    let v=[0,8,16].map(s=>m.verts.slice(i+s,i+s+8)),p=v.map(x=>cam.P(x)),avg=(j)=>(v[0][j]+v[1][j]+v[2][j])/3;
    let xyz=[avg(0),avg(1),avg(2)],n=norm([avg(3),avg(4),avg(5)]),F=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0])<0;
    let d=(p[0][2]+p[1][2]+p[2][2])/3;
    // The ring runs through the slot; upper arcs remain above the stack.
    if(m.type===2&&xyz[1]>1.55)d-=.7;
    tris.push({m,p,uv:v.map(z=>z.slice(6,8)),d,F,fill:material(m,xyz,n,[avg(6),avg(7)],cam),n});
   }
  }
  tris.sort((a,b)=>b.d-a.d);
  for(let t of tris){const {m,p,F,fill}=t;if(m.type!==0){path(p);cx.fillStyle=fill;cx.fill();if(m.type===2||m.type===1){cx.strokeStyle=fill;cx.lineWidth=.34;cx.stroke()}continue}
   let src=F?m.front:m.back,img=src?readImage(src):null,uv=t.uv, uvscreen=affine(uv,p);if(!uvscreen)continue;
   const x0=(p[0][0]+p[1][0]+p[2][0])/3,y0=(p[0][1]+p[1][1]+p[2][1])/3;
   let expanded=p.map(q=>{let l=Math.hypot(q[0]-x0,q[1]-y0)||1;return [q[0]+.70*(q[0]-x0)/l,q[1]+.70*(q[1]-y0)/l]});
   cx.save();path(expanded);cx.clip();
   cx.beginPath();cx.rect(0,0,w,h);
   let oval=[];for(let j=0;j<=26;j++){let a=TAU*j/26,ux=.5+Math.sign(C(a))*.028+C(a)*.011,vy=SLOT+.007*S(a);oval.push([ux*uvscreen[0]+vy*uvscreen[2]+uvscreen[4],ux*uvscreen[1]+vy*uvscreen[3]+uvscreen[5]])}
   oval.forEach(([x,y],j)=>j?cx.lineTo(x,y):cx.moveTo(x,y));cx.closePath();cx.clip("evenodd");
   if(img&&img.naturalWidth){let a=affine(uv.map(z=>[(F?z[0]:1-z[0])*img.naturalWidth,z[1]*img.naturalHeight]),p);if(a){cx.save();cx.transform(...a);cx.drawImage(img,0,0);cx.restore()}}
   else{cx.fillStyle="#fff";cx.fillRect(0,0,w,h)}
   let sh=m.turning?.027+.07*(1-Math.abs(t.n[2])):.032;cx.fillStyle="rgba(29,24,22,"+sh+")";cx.fillRect(0,0,w,h);cx.restore();
  }
 }
}
export function createCalendarModel(canvas,{fitInset=0,offsetY=0}={}){
 let render,w=0,h=0,dpr=0,lastKey="",g=null;
 // A lost or blocked GL context must not prevent the index, scroll, or controls from working.
 try{render=webgl(canvas)}catch(e){console.warn("Calendar graphics:",e.message)}
 if(!render){render=software(canvas)}
 canvas.dataset.renderer=render?(canvas.getContext("webgl")?"webgl":"canvas"):"unavailable";
 function resize(){let r=canvas.getBoundingClientRect();let d=Math.min(r.width<=520?1.8:2.3,globalThis.devicePixelRatio||1);
  if(r.width<=0||r.height<=0)return;
  if(r.width!==w||r.height!==h||dpr!==d){w=r.width;h=r.height;dpr=d;canvas.width=Math.max(2,Math.round(w*d));canvas.height=Math.max(2,Math.round(h*d))}
 }
 return {resize,draw({progress,entries,readImage,reverseView=false,angle=0,pitch=.15}){
  resize();if(!w||!h||!entries||!entries.length||!render)return;
  let p=clamp(Number(progress)||0,0,entries.length-1),key=[p,reverseView,entries.length].join(":");
  if(key!==lastKey){g=geometry(p,entries,reverseView);lastKey=key}
  render(g,camera(w,h,angle,g.rows,pitch,{fitInset:typeof fitInset==="function"?fitInset():fitInset,offsetY:typeof offsetY==="function"?offsetY():offsetY}),w,h,readImage);
 }};
}

