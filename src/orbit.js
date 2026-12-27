'use strict';
// One common goal. Coordinates remain fixed during the active window; a dashed
// forecast is informational only. Mirror the entire schedule per seed.
const Orbit=(()=>{
 const PERIOD=480, WARN=150, R=61, FACE=R+23, ARC=.82;
 const layout=[[332,112],[787,234],[156,378],[768,112],[313,234],[944,378],[550,204]];
 function create(m){
   const mirror=(m.seed&1)===1;
   const path=layout.map(([x,y],i)=>({x:mirror?1100-x:x,y,i,at:i*PERIOD,
     band:y<150?'high':y>330?'low':'mid'}));
   return {path,now:path[0],next:null,last:-1,touched:-1,other:-1,inside:false,
     lastBlock:-500,previous:-1,lastTouch:null,assist:false,
     stats:{goals:[0,0,0,0,0,0,0],blue:[0,0,0,0,0,0,0],high:0,mid:0,low:0,
       contest:0,steal:0,pass:0,bank:0,ice:0,smash:0,power:0,bypass:0,turnover:0,
       guards:0,returns:0,closeHit:0,recent:0,jump:0,blockedTeam:[0,0]}};
 }
 function serve(m){
   const z=m.orbit;
   Object.assign(z,{last:-1,touched:-1,other:-1,previous:-1,inside:dist(m.ball,z.now)<=R,
     lastTouch:null,assist:false,lastBlock:-500,blockedBy:-1,banked:false,icy:false});
 }
 function dist(b,o){return Math.hypot(b.x-o.x,b.y-o.y);}
 function aim(w,b,q){
   const a=Math.atan2(b.y-q.y,b.x-q.x);
   w.ax=Math.cos(a);w.ay=Math.sin(a);w.angle=a;
 }
 function tick(m){
   const z=m.orbit,k=Math.min(6,Math.floor(m.tick/PERIOD));
   z.next=z.path[k+1]?.at<=m.tick+WARN?z.path[k+1]:null;
   if(k===z.now.i)return;
   z.now=z.path[k];
   z.inside=dist(m.ball,z.now)<=R;
   // Moving a target over the ball can never score. The live shield follows
   // the target for its remaining match ticks without granting extra time.
   for(const w of m.shields)if(w)aim(w,m.ball,z.now);
   m.event('shift',z.now,{gate:k});
 }
 function touch(m,p){
   const z=m.orbit,t=p.i%2,last=z.last;
   if(last>=0&&last%2!==t){
     z.other=z.touched;z.stats.turnover++;
   }
   z.assist=last>=0&&p.i!==last&&last%2===t&&m.tick-z.touched<=90;
   z.previous=last;z.last=p.i;z.touched=m.tick;
   z.banked=false;z.icy=false;
   z.lastTouch={x:m.ball.x,y:m.ball.y,air:!p.ground,power:!!p.power,smash:!!m.frost.skill};
 }
 function shield(m){
   const z=m.orbit,b=m.ball;
   if(z.last<0||z.inside)return;
   const team=1-z.last%2,w=m.shields[team];
   if(!w)return;
   const q=z.now,d=dist(b,q);
   if(d>FACE||d<.0001)return;
   const nx=(b.x-q.x)/d,ny=(b.y-q.y)/d,inward=-(nx*b.vx+ny*b.vy);
   if(w.ax*nx+w.ay*ny<Math.cos(ARC)||inward<=0)return;
   // Deflect the opposing colour only. The reflector never takes possession,
   // never adds a charge and cannot act on a stationary or departing ball.
   const speed=Math.min(1030,Math.max(770,Math.hypot(b.vx,b.vy)*1.14+120));
   const tangent=(-ny*b.vx+nx*b.vy)*.46;
   const normal=Math.sqrt(Math.max(1,speed*speed-tangent*tangent));
   b.vx=nx*normal-ny*tangent;b.vy=ny*normal+nx*tangent;
   b.x=q.x+(FACE+.08)*nx;b.y=q.y+(FACE+.08)*ny;
   b.spin=b.vx*.009;b.hot=12;b.streak=0;w.flash=14;
   for(const p of m.players)if(Math.hypot(p.x-b.x,p.y-b.y)<59){p.ignore=true;p.apart=0;}
   m.frost.drill=0;m.frost.through=null;m.flight=null;
   z.stats.guards++;z.stats.blockedTeam[team]++;z.lastBlock=m.tick;z.blockedBy=team;
   m.specialStats.blocks++;m.event('rubber',b,{team,id:w.owner});
 }
 function check(m,x0,y0){
   const z=m.orbit,q=z.now,b=m.ball;
   const d=dist(b,q);
   if(d>R){z.inside=false;return;}
   if(z.inside)return;
   z.inside=true;
   if(z.last<0||z.last!==b.last||m.freeze||m.phase!=='play'||Math.hypot(x0-q.x,y0-q.y)<=R)return;
   m.goal(z.last%2,'orbit');
 }
 function record(m,team){
   const z=m.orbit,q=z.now,s=z.stats,h=z.lastTouch,k=q.i,dt=m.tick-z.touched;
   s.goals[k]++;if(!team)s.blue[k]++;s[q.band]++;
   const contested=z.other>=0&&m.tick-z.other<=120;
   const steal=z.previous>=0&&z.previous%2!==team&&contested&&dt<=60;
   if(contested)s.contest++;
   if(steal)s.steal++;
   if(z.assist)s.pass++;
   if(z.banked)s.bank++;
   if(z.icy)s.ice++;
   if(h.smash)s.smash++;
   if(h.power)s.power++;
   if(h.air)s.jump++;
   if(dt<=60)s.recent++;
   if(dist(h,q)<115)s.closeHit++;
   if(m.shields[1-team])s.bypass++;
   if(z.blockedBy===team&&m.tick-z.lastBlock<=180){s.returns++;m.specialStats.counters++;}
   Object.assign(m.lastGoal,{gate:k,band:q.band,steal,contested,assist:z.assist,
     banked:z.banked,ice:z.icy,wall:!!m.shields[1-team],lastTick:z.touched});
 }
 function thinkWall(m,p){
   const z=m.orbit,b=m.ball,t=p.i%2,q=z.now;
   const d=dist(b,q),inbound=(q.x-b.x)*b.vx+(q.y-b.y)*b.vy;
   if(z.last<0||z.last%2===t||inbound<0||d>395||z.inside){p.alert=0;return false;}
   return ++p.alert>=(p.level==='hard'?5:p.level==='easy'?17:11);
 }
 function move(m,p,skill,predict,clamp){
   const z=m.orbit,b=m.ball,ai=p.brain,mate=m.players[p.i^2];
   const gap=Math.abs(p.x-b.x),lead=clamp(gap/800,.085,.34),a=predict(b,lead);
   const q=z.next&&z.next.at-m.tick<22?z.next:z.now;
   const s=Math.sign(q.x-a.x)||Math.sign(550-a.x)||1;
   const attack=z.last>=0&&z.last%2===p.i%2;
   const ownWay=attack&&b.vx*(q.x-b.x)>0;
   const support=mate&&Math.abs(mate.x-b.x)+(p.i>1?70:-70)<gap;
   let target=a.x-s*(gap<115?14:40);
   if(support&&gap>120)target=clamp(q.x+(a.x-q.x)*.44,139,961);
   if(!attack&&z.last>=0&&gap>164&&Math.abs(q.x-b.x)>165)target=.75*a.x+.25*q.x;
   const j=predict(b,.195),range=Math.abs(j.x-p.x),deck=m.ledge(p);
   let jump=p.ground&&range<122&&j.y<p.y-14&&j.y>p.y-269;
   if(ownWay&&gap>115&&(q.x>b.x)===(p.x>b.x)&&j.y<353)jump=false;
   if(p.ground&&deck&&b.y>p.y+40){
     target=deck.x+(Math.sign(b.x-deck.x)||s)*(deck.w*.5+40);jump=false;
   }else if(p.ground&&range<83&&j.y>367&&q.y<260)jump=true;
   if(p.ground&&!p.power&&gap>160){
     const d=m.drops.find(r=>!r.taken&&r.at-m.tick<=10&&Math.abs(r.x-p.x)<78);
     if(d){target=d.x;jump=q.y<200||Math.abs(q.x-p.x)>460;}
   }
   ai.x=clamp((target-p.x+ai.noise)/38,-1,1)*ai.speed;
   if(jump&&m.rand()<skill.miss)jump=false;
   return {x:ai.x,jump};
 }
 return {PERIOD,WARN,R,FACE,ARC,create,serve,tick,touch,aim,shield,check,record,thinkWall,move};
})();
if(typeof module!=='undefined')module.exports=Orbit;
