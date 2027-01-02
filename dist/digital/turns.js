/** A serialized physical-leaf state machine. No turn is started until the
 * previous one reaches a real integer resting state, has been drawn, then
 * has been given an idle frame. Input is queued intent, never raw geometry. */
export class TurnQueue{
 constructor(start,max){this.max=max;this.settled=Math.max(0,Math.min(start,max));this.desired=this.settled;this.progress=this.settled;this.active=null;this.jumpTo=null;this.pause=false;this.intent=0;this.seq=0;this.history=[];}
 clamp(v){return Math.max(0,Math.min(this.max,Math.round(v)))}
 event(type,extra={}){let o={n:++this.seq,type,settled:this.settled,p:+this.progress.toFixed(4),...extra};this.history.push(o);if(this.history.length>48)this.history.shift();}
 // A change of direction cancels unstarted leaves. One reverse step brings
 // the current sheet back to its starting stack; an additional step goes
 // farther. Pending intent remains bounded to 10 pages.
 input(delta){let dir=Math.sign(delta),n=Math.max(0,Math.min(4,Math.round(Math.abs(delta))));if(!n||!dir)return;this.jumpTo=null;if(this.intent&&dir!==this.intent){if(this.active){this.desired=this.active.from;this.active.goal=0;this.event('reverse',{from:this.active.from,to:this.active.to});n--;}else this.desired=this.settled;}this.intent=dir;if(n>0)this.desired=this.clamp(this.desired+dir*n);this.desired=this.clamp(Math.max(this.settled-10,Math.min(this.settled+10,this.desired)));if(this.active){let dir=this.active.to-this.active.from;this.active.goal=(this.desired-this.active.from)*dir>0?1:0;}}
 jump(n){this.jumpTo=this.clamp(n);this.desired=this.jumpTo;if(this.active)this.active.goal=this.active.phase>.38?1:0;this.event('jump-request',{target:this.jumpTo})}
 candidates(){let a=this.active;if(a)return [a.from,a.to];if(this.jumpTo!==null)return [this.settled,this.jumpTo];return this.desired!==this.settled?[this.settled,this.settled+Math.sign(this.desired-this.settled)]:[this.settled]}
 advance(ms,ready,reduced=false){
  if(this.pause){this.pause=false;return {changed:false,held:false,again:this.needsFrame}}
  if(this.active){let a=this.active;let speed=Math.abs(this.desired-a.from)>2?245:455;
   // Cap the timestep: no long browser frame is allowed to skip the leaf.
   let t=reduced?a.goal:a.phase+Math.sign(a.goal-a.phase)*Math.min(Math.abs(a.goal-a.phase),Math.min(ms,34)/speed);
   let p=a.from+(a.to-a.from)*t;
   if(!ready([a.from,a.to],p))return {changed:false,held:true,again:true};
   let before=this.progress;this.progress=p;a.phase=t;
   if(Math.abs(t-a.goal)<1e-7){this.settled=t===1?a.to:a.from;this.progress=this.settled;this.event(t===1?'settle':'return',{from:a.from,to:a.to});this.active=null;this.pause=true}
   return {changed:before!==this.progress,held:false,again:this.needsFrame}
  }
  if(this.jumpTo!==null){let n=this.jumpTo;if(!ready([n],n))return {changed:false,held:true,again:true};this.jumpTo=null;this.settled=this.progress=this.desired=n;this.pause=true;this.event('jump',{to:n});return {changed:true,held:false,again:this.needsFrame}}
  if(this.desired!==this.settled){let to=this.settled+Math.sign(this.desired-this.settled);if(!ready([this.settled,to],this.progress))return {changed:false,held:true,again:true};this.active={from:this.settled,to,phase:0,goal:1};this.event('start',{from:this.settled,to});return {changed:false,held:false,again:true}}
  return {changed:false,held:false,again:false};
 }
 get needsFrame(){return Boolean(this.pause||this.active||this.jumpTo!==null||this.settled!==this.desired)}
}
