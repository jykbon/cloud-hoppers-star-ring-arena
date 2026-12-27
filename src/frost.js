'use strict';
// All times are match ticks. The controller supplies the same step to humans and bots.
const Frost=(()=>{
 const OPEN=600,WARN=90,WAVES=[4,13,22,31,40,49],SEC=60;
 function create(m){
   const bricks=[];
   if(m.opts.map)for(const team of [0,1]){
     const q=m.ledges[team+2];
     bricks.push({team,high:false,x:q.x,y:q.y,w:q.w,h:72,k:q.k,until:0},
       {team,high:true,x:team?933:167,y:43,w:74,h:70,k:-1,until:0});
   }
   return {bricks,drill:0,through:null,serial:0,counts:{broken:0,upper:0,lower:0,falls:0,reform:0,delayed:0,
     pierce:0,thru:0,sky:0,mid:0,loop:0,instant:0,after:0,openSave:0,
     dashHits:0,itemGoals:0,drillGoals:0,dashGoals:0,dives:0,skillPierce:0,skillGoal:0,drillPierce:0,behind:0,steals:0,waves:0,picks:[0,0]}};
 }
 function overlap(q,p,r){
   const dx=Math.max(0,Math.abs(p.x-q.x)-q.w/2),dy=Math.max(0,q.y-p.y,p.y-q.y-q.h);
   return dx*dx+dy*dy<=r*r;
 }
 function reset(m){
   const f=m.frost;
   f.drill=0;f.through=null;f.item=null;f.skill=false;f.serial++;
 }
 function tick(m){
   const f=m.frost,z=f.counts;
   for(const q of f.bricks)if(q.until&&m.tick>=q.until){
     // Never spawn inside the ball. Only the lower block is a foothold.
     if(overlap(q,m.ball,29)||(!q.high&&m.players.some(p=>overlap(q,p,34)))){
       if(!q.deferred)z.delayed++;
       q.deferred=true;continue;
     }
     q.until=0;q.deferred=false;z.reform++;
     if(!q.high)m.ledges[q.k-7].gone=false;
     m.event('reform',q);
   }
   if(f.drill&&f.drill<=m.tick)f.drill=0;
   if(!m.opts.items)return;
   const wave=WAVES.findIndex(s=>s*SEC===m.tick+SEC);
   if(wave>=0){
     const at=m.tick+SEC,dist=[416,394,440,404,429,395][wave];
     m.drops=[];z.waves++;
     for(const team of [0,1])for(const kind of ['shot','wing']){
       m.drops.push({kind,team,at,until:at+210,x:team?1100-dist:dist,y:kind==='shot'?274:425,taken:false});
     }
   }
   if(m.drops.length&&m.tick>=m.drops[0].until)m.drops=[];
 }
 function collect(m){
   // One choice per side per wave. Resolve simultaneous claims by distance,
   // then rotate equal-distance ties without consuming the serve RNG.
   const z=m.frost.counts,n=m.players.length;
   for(const side of [0,1]){
     const claims=[];
     for(const d of m.drops){
       if(d.team!==side||d.taken||m.tick<d.at||m.tick>=d.until)continue;
       for(const p of m.players){
         if(p.power||p.lastWave===d.at)continue;
         const dist=Math.hypot(p.x-d.x,p.y-d.y);
         if(dist<49)claims.push({p,d,dist,rank:(m.seed+m.tick+p.i)%n});
       }
     }
     if(!claims.length)continue;
     claims.sort((a,b)=>a.dist-b.dist||a.rank-b.rank);
     const {p,d}=claims[0];
     for(const other of m.drops)if(other.team===side)other.taken=true;
     p.power=d.kind;p.lastWave=d.at;p.expires=m.tick+(d.kind==='shot'?270:210);
     if(m.score[p.i%2]<m.score[1-p.i%2])z.behind++;
     z.picks[p.i%2]++;if(side!==p.i%2)z.steals++;
     m.stats[d.kind]++;m.event('pickup',p,{kind:d.kind});
   }
 }
 function strike(m,p,nx,ny){
   const f=m.frost;
   // One-handed execution: the jump must still be rising, with a running side hit.
   f.serial++;f.through=null;
   f.skill=p.power!=='shot'&&!p.ground&&p.jump>0&&p.vy< -220&&nx*p.vx>185&&Math.abs(ny)<.79;
   f.drill=p.power==='shot'||f.skill?m.tick+72:0;
   if(f.skill)f.counts.dives++;
   f.item=p.power?{i:p.i,at:m.tick,kind:p.power}:null;
   if(p.power==='wing')f.counts.dashHits++;
 }
 function shatter(m,q){
   const f=m.frost,b=m.ball,z=f.counts;
   if(m.orbit)m.orbit.icy=true;
   q.since=m.tick;q.until=m.tick+OPEN;q.by=b.last;q.deferred=false;
   if(q.k>=7){
     m.ledges[q.k-7].gone=true;m.pads[q.k]=null;
     for(const p of m.players)if(p.deck===q.k){
       if(p.ground){p.ground=false;p.vy=0;z.falls++;}
       p.deck=-1;
     }
   }
   z.broken++;z[q.high?'upper':'lower']++;
   const pierce=f.drill>m.tick;
   if(pierce){
     f.drill=0;z.pierce++;z[f.skill?'skillPierce':'drillPierce']++;q.pierced=true;q.serial=f.serial;b.streak=18;
   }else{
     // The inward face rebounds. An outward clearance shatters the back
     // without rebounding into the same goal or ping-ponging off a live wall.
     const s=q.team?-1:1;
     const u=(b.x-q.x)*s,v=(b.y-q.y)/q.h;
     if(u>=q.w/2&&s*b.vx<0){
       b.vx=s*Math.max(330,Math.abs(b.vx)*.79);
       b.vy=Math.max(-610,Math.min(560,b.vy*.55+385*(v-.58)));
     }else if(v<=0&&b.vy>0)b.vy=-Math.max(320,b.vy*.78);
     else if(v>=1&&b.vy<0)b.vy=Math.max(230,-b.vy*.73);
     q.pierced=false;b.spin=b.vx*.009;m.flight=null;
   }
   m.event('crack',q,{pierce,high:q.high,team:q.team,id:b.last});
 }
 function contact(m,x0,y0){
   const f=m.frost,b=m.ball;
   for(const q of f.bricks){
     if(!q.until&&overlap(q,b,23))shatter(m,q);
     if(!q.until)continue;
     const s=q.team?-1:1;
     if((x0-q.x)*s<=0||(b.x-q.x)*s>0||b.vx*s>=0)continue;
     // A conservative receipt. The star centre must cross the former solid
     // rectangle, not just fly close to the aperture.
     const y=y0+(q.x-x0)*(b.y-y0)/(b.x-x0);
     if(y<q.y||y>q.y+q.h)continue;
     const instant=q.pierced&&q.serial===f.serial&&m.tick-q.since<18&&b.last===q.by;
     f.through={team:q.team,tick:m.tick,high:q.high,instant,age:m.tick-q.since};
     f.counts.thru++;m.event('breach',b,{team:q.team,high:q.high});
   }
 }
 function goal(m,team){
   const f=m.frost,z=f.counts,p=f.through,e=f.item;
   if(p&&p.team!==team&&m.tick-p.tick<=60){
     z.loop++;z[p.high?'sky':'mid']++;z[p.instant?'instant':'after']++;
     if(m.shields[p.team])z.openSave++;
     if(p.instant&&f.skill)z.skillGoal++;
     Object.assign(m.lastGoal,{breach:true,pierced:p.instant});
   }
   if(e&&e.i%2===team&&m.ball.last===e.i&&m.tick-e.at<=90){
     z.itemGoals++;z[e.kind==='shot'?'drillGoals':'dashGoals']++;
     m.lastGoal.item=e.kind;
   }
 }
 return {OPEN,WARN,WAVES,create,reset,tick,collect,strike,contact,goal,overlap};
})();
if(typeof module!=='undefined')module.exports=Frost;

