/** A small, deterministic exposure rule shared by live clear glass and the PNG.
 * No white tint is added to the substrate. Use a near-transparent surface and
 * choose ink from the actual blurred artwork behind the copy. */
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const linear=c=>(c=c/255)<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
export function luminance(rgb,scale=1){return .2126*linear(clamp(rgb[0]*scale,0,255))+.7152*linear(clamp(rgb[1]*scale,0,255))+.0722*linear(clamp(rgb[2]*scale,0,255))}
const quantile=(v,p)=>v[Math.min(v.length-1,Math.max(0,Math.floor((v.length-1)*p)))]||0;
export function chooseGlass(samples){
 const src=(samples||[]).filter(x=>x?.length>=3&&x.slice(0,3).every(Number.isFinite));
 if(!src.length)return {lightInk:true,brightness:.95,veil:.06};
 const l=src.map(x=>luminance(x)).sort((a,b)=>a-b),lo=quantile(l,.05);
 // Bright, uniform art: dark, restrained ink, no frosting to force black.
 if(lo>=.25)return {lightInk:false,brightness:1,veil:.015};
 // The only fill is a *black*, low-alpha contrast veil. The blur/brightness
 // retains the underlying hue and provides an optical density, rather than
 // swapping it for a gray/white plate. Aim for 4.5:1 on small near-white text.
 let hi=quantile(l,.96),factor=1;
 if(hi>.135){let a=.42,b=1;for(let n=0;n<20;n++){let m=(a+b)*.5,vals=src.map(x=>luminance(x,m)).sort((x,y)=>x-y);if(quantile(vals,.96)>.135)b=m;else a=m}factor=a}
 const brightness=clamp(Math.sqrt(factor),.68,1),veil=clamp(1-factor/brightness+.015,.025,.29);
 return {lightInk:true,brightness:+brightness.toFixed(3),veil:+veil.toFixed(3)}
}
