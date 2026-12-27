'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),H=require('../src/engine'),O=H.Ring;
const fresh=(options={})=>new H.Game({seed:222,arena:'frost',mode:'duel',goal:'orbit',...options});
function stage(i=0,options={}){
 const g=fresh(options);g.phase='play';g.tick=i*O.PERIOD+7;g.updateField();g.struck=true;
 for(const p of g.players){p.x=530;p.y=432;}
 return g;
}
function tag(g,id){
 const p=g.players[id];O.touch(g,p);g.ball.prev=g.ball.last;g.ball.last=id;
}
function fire(g,id,angle=0,dist=O.R+3,speed=830){
 const {x,y}=g.orbit.now,nx=Math.cos(angle),ny=Math.sin(angle);
 Object.assign(g.ball,{x:x+dist*nx,y:y+dist*ny,vx:-nx*speed,vy:-ny*speed});
 g.orbit.inside=false;
 if(id>=0)tag(g,id);
 g.starStep(1/120);
}
function wall(g,id,angle=0){
 const q=g.orbit.now;g.ball.x=q.x+150*Math.cos(angle);g.ball.y=q.y+150*Math.sin(angle);
 g.players[id].meter=9;assert(g.activate(g.players[id]));
}
test('Opening waits for action, six forecasts last 150 ticks, no idle score or shift while ready',()=>{
 const g=fresh();for(let t=0;t<200;t++)g.step([]);
 assert.equal(g.tick,0);const warnings=new Array(7).fill(0),frames=warnings.slice();
 for(let t=0;t<3300;t++){
   g.step([{x:t===0?-1:0}]);const z=g.orbit;
   if(z.next){warnings[z.next.i]++;assert(z.next.at-g.tick<=150&&z.next.at>g.tick);}
   frames[z.now.i]++;
 }
 assert.deepEqual(warnings,[0,150,150,150,150,150,150]);
 assert.deepEqual(frames,[479,480,480,480,480,480,421]);
 assert.equal(g.stats.hits,0);assert.deepEqual(g.score,[0,0]);assert.equal(g.winner,-1);
 assert.equal(g.phase,'end');
});
test('Path mirrored every other seed, only one live opening and equal time on the two halves',()=>{
 const a=fresh(),b=fresh({seed:223});
 for(let i=0;i<7;i++){
   const p=a.orbit.path[i],q=b.orbit.path[i];
   assert.equal(p.x+q.x,1100);assert.equal(p.y,q.y);assert.equal(p.at,q.at);
   assert(p.x-O.R>57&&p.x+O.R<1043&&p.y-O.R>30&&p.y+O.R<=441);
 }
 assert.equal(a.orbit.path.filter(p=>p.x<550).length,3);
 assert.equal(a.orbit.path.filter(p=>p.x>550).length,3);
 assert.equal(a.orbit.path[6].x,550);
});
for(let k=0;k<7;k++)test('Ring '+(k+1)+' accepts any last player on either team, both horizontal directions',()=>{
 for(const i of [0,1,2,3])for(const a of [0,Math.PI]){
   const g=stage(k,{mode:'pairs'});tag(g,i^1);g.tick++;
   fire(g,i,a);
   assert.equal(g.score[i%2],1);assert.equal(g.players[i].goals,1);assert.equal(g.lastGoal.gate,k);
   assert(g.lastGoal.steal);assert.equal(g.lastGoal.last,i);assert(!g.lastGoal.own);
   const prev=g.score.slice();O.check(g,0,0);assert.deepEqual(g.score,prev);
 }
});
test('A ring moving over a claimed ball cannot score. A full exit and another entry can',()=>{
 const g=stage();g.tick=479;const z=g.orbit,q=z.path[1],b=g.ball;
 Object.assign(b,{x:q.x,y:q.y,vx:0,vy:0});tag(g,0);g.step();
 assert.equal(z.now,q);assert(z.inside);assert.deepEqual(g.score,[0,0]);
 tag(g,1);O.check(g,q.x,q.y);assert.equal(g.score[1],0);
 b.x=q.x+O.R+1;O.check(g,q.x,q.y);assert(!z.inside);
 b.y=q.y;b.x=q.x+O.R;O.check(g,b.x+1,q.y);assert.equal(g.score[1],1);
});
test('Forecast never scores. No unowned goal, even after contact with a side wall',()=>{
 const g=stage();g.tick=410;O.tick(g);const n=g.orbit.next;
 Object.assign(g.ball,{x:n.x,y:n.y});tag(g,1);O.check(g,n.x+80,n.y);
 assert(!g.freeze);g.resetServe();
 fire(g,-1);assert.deepEqual(g.score,[0,0]);
 Object.assign(g.ball,{x:57.2,y:222,vx:-900,vy:0});g.starStep(1/120);
 assert(g.ball.vx>0);assert.equal(g.ball.last,-1);assert.deepEqual(g.score,[0,0]);
});
test('Goal locks once through the 39-tick freeze, clears ownership on serve, keeps balance and ice',()=>{
 const g=stage(0);g.players[1].meter=987;const q=g.frost.bricks[0];q.until=g.tick+333;
 fire(g,1);
 for(let i=0;i<39;i++){g.step();assert.equal(g.score[1],1);}
 assert(!g.freeze);assert.equal(g.ball.last,-1);assert.equal(g.orbit.last,-1);assert.equal(g.players[1].meter,987);assert(q.until>g.tick);
 fire(g,0);assert.deepEqual(g.score,[1,1]);
 const h=fresh();assert.equal(h.players[1].meter,0);assert.equal(h.orbit.now.i,0);assert(h.frost.bricks.every(q=>q.until===0));
});
test('Ball crossing a former side goal rebounds with intact colour, no side point',()=>{
 for(const y of [85,235,364])for(const s of [1,-1]){
   const g=stage();const b=g.ball;Object.assign(b,{x:s===1?1042:58,y,vx:650*s,vy:0});tag(g,0);
   g.starStep(1/120);assert.equal(g.score[0]+g.score[1],0);assert.equal(g.ball.last,0);
   assert(g.ball.vx*s<0);assert(g.orbit.banked);
 }
});
test('An intervening legal team touch takes ownership. A resting overlap during cooldown does not',()=>{
 const g=stage(),b=g.ball,p=g.players[1];tag(g,0);p.x=400;p.y=290;
 Object.assign(b,{x:350,y:290,vx:600,vy:0});p.hold=3;g.collide();
 assert.equal(g.orbit.last,0);assert.equal(b.last,0);assert.equal(p.meter,0);
 p.hold=0;b.x=350;g.collide();assert.equal(g.orbit.last,1);assert.equal(b.last,1);assert.equal(p.meter,1);
});
test('Both colours defend the facing sector, keep last touch, do not earn charge or get stuck',()=>{
 for(const team of [0,1])for(const a of [-Math.PI/2,0,Math.PI/2,Math.PI]){
   const g=stage(6);wall(g,team,a);fire(g,1-team,a,O.FACE+3);
   const q=g.orbit.now,b=g.ball;
   assert.equal(g.specialStats.blocks,1);assert.equal(b.last,1-team);assert.equal(g.orbit.last,b.last);
   assert.equal(g.specialStats.charges,0);assert.equal(g.players[team].meter,6);
   assert(Math.hypot(b.vx,b.vy)<=1030.001);assert(Math.hypot(b.x-q.x,b.y-q.y)>O.FACE);
   g.starStep(1/120);assert.equal(g.specialStats.blocks,1);assert(!g.freeze);
 }
});
test('Own shot goes through, opponent can curve around the unguarded side. No neutral reflection',()=>{
 const a=stage();wall(a,0);fire(a,0);assert.equal(a.score[0],1);
 const b=stage();wall(b,0);fire(b,1,Math.PI);assert.equal(b.score[1],1);assert(b.lastGoal.wall);
 const c=stage();wall(c,0);fire(c,-1);assert(!c.freeze);assert(!c.specialStats.blocks);
});
test('Wall sector just in vs just out, outward motion and overlap',()=>{
 for(const sign of [-1,1]){
   const g=stage();wall(g,0);fire(g,1,sign*(O.ARC-.01),O.FACE+2);assert.equal(g.specialStats.blocks,1);
   const h=stage();wall(h,0);fire(h,1,sign*(O.ARC+.01));assert.equal(h.score[1],1);
 }
 const j=stage();wall(j,0);fire(j,1,0,O.FACE-2,-480);assert(!j.specialStats.blocks);
 const d=stage();wall(d,0);fire(d,1,0,O.R+3,1040);assert.equal(d.specialStats.blocks,1);assert(!d.freeze);
});
test('Active wall follows shift for the residual duration only. Cost 3, active 180, lock 120',()=>{
 const g=stage();g.tick=400;g.players[0].meter=12;const p=g.players[0];
 assert(g.activate(p));const w=g.shields[0],angle=w.angle;
 assert.equal(w.until,580);assert.equal(p.meter,9);
 assert(!g.activate(p));assert.equal(p.meter,9);
 for(let t=401;t<580;t++){g.step();assert.strictEqual(g.shields[0],w);}
 assert.notEqual(w.angle,angle);g.step();assert.equal(g.shields[0],null);
 assert(!g.activate(p));assert.equal(p.meter,9);
 while(g.tick<700)g.step();assert(g.activate(p));assert.equal(p.meter,6);
});
test('Concurrent teams have separate arcs, simultaneous allies spend once, 1,001 charges uncapped',()=>{
 const g=stage(6,{mode:'coop'});for(const p of g.players)p.meter=9;
 g.specials(g.players.map(()=>({special:true})));
 assert.equal(g.players[0].meter+g.players[2].meter,15);
 const h=stage(6);for(const p of h.players)p.meter=9;
 h.specials([{special:true},{special:true}]);assert.equal(h.specialStats.casts,2);fire(h,0,h.shields[1].angle,O.FACE+2);
 assert.equal(h.specialStats.blocks,1);assert(!h.freeze);
 const p=h.players[0];for(let i=0;i<1001;i++){p.apart=6;h.charge(p);h.charge(p);}
 assert.equal(p.meter,1007);
});
test('Every mode, difficulty and item/free-ice mix reaches 55 s and freezes the result',()=>{
 for(const mode of Object.keys(H.modes))for(const level of ['easy','normal','hard'])for(const map of [true,false]){
   const g=fresh({mode,level,map,items:!map});
   for(let i=0;i<3300;i++)g.step(g.players.map(p=>({x:p.x<g.ball.x?1:-1,jump:i%17===0,special:i%36===0})));
   assert.equal(g.phase,'end');assert(!g.shields.some(Boolean));assert.equal(g.seconds,0);
   const final=JSON.stringify(g.orbit);g.step([{x:1}]);assert.equal(final,JSON.stringify(g.orbit));
   if(!map)assert.equal(g.frost.counts.broken,0);if(map)assert.equal(g.stats.wing+g.stats.shot,0);
 }
});
