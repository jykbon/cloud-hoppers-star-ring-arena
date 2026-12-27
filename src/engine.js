'use strict';
const Hops=(()=>{
 const Ring=typeof module!=='undefined'?require('./orbit'):Orbit;
 const Ice=typeof module!=='undefined'?require('./frost'):Frost;
 const W=1100,H=550,F=464,G=57,TOP=155,LOW=406,BR=23,R=32,GRAV=2020,BG=1190;
 const SEC=60,END=55*SEC,LIFE=84,DX=136,START=74;
 const RUBBER={cost:3,duration:3*SEC,rest:2*SEC,face:G+11,gap:10,away:6};
 const modes={solo:[0],duel:[0,1],coop:[0,2],team:[0],pairs:[0,1]};
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const tile=x=>clamp(Math.floor((x-START)/DX),0,6);
 const center=k=>START+DX*(k+.5);
 const side=i=>i%2,dir=i=>side(i)?-1:1;
 const startX=i=>side(i)?W-(i<2?318:172):(i<2?318:172);
 // First 12s are open play. Both banks are symmetric and star-only.
 const DROP=[6,16,26,36,46].map((s,i)=>({at:s*SEC,kind:i%2||i===4?'shot':'wing',x:[369,302,395,344,270][i]}));
 const DURATION={wing:210,shot:270};
 const DIFFICULTY={
   easy:{lag:10,range:7,delay:7,pace:.88,noise:1.6,miss:.21},
   normal:{lag:5,range:5,delay:0,pace:1,noise:1,miss:.11},
   hard:{lag:4,range:4,delay:-3,pace:1.07,noise:.55,miss:.07}
 };
 // One-way footholds. Only striped gold faces interact with the star.
 const routes={
   moon:{top:TOP,low:LOW,openTop:19,openLow:139,kind:'loft'},
   tide:{top:128,low:379,openTop:395,openLow:F,kind:'skip'}
 };
 const arenas=['park','canyon','wind','tower',...Object.keys(routes)];
 // During the last ten seconds the gold mouth widens symmetrically.
 // The rubber segment remains 251 units long and keeps its timers.
 function netAt(arena,tick){
   const n=routes[arena==='frost'?'moon':arena];
   if(!n||tick<2700)return n;
   const t=clamp((tick-2700)/60,0,1),z=t*t*(3-2*t);
   const d=n.kind==='loft'?40*z:-23*z;
   return {...n,top:n.top+d,low:n.low+d,openTop:n.openTop+Math.min(0,d),openLow:n.openLow+Math.max(0,d)};
 }
 function mouth(net,y){
   if(y>=(net?.top??TOP)+BR&&y<=(net?.low??LOW)-BR)return 'main';
   if(net&&y>=net.openTop+BR&&y<=net.openLow-BR)return net.kind;
   return '';
 }
 function shelves(arena,tick){
   let a=[];
   if(arena==='frost')a=[[358,355,182],[742,355,182],[192,246,88],[908,246,88]];
   if(arena==='moon')a=[[359,355,182],[741,355,182],[165,252,140],[935,252,140]];
   if(arena==='tide')a=[[219,310,150],[881,310,150],[550,363,320]];
   if(arena==='canyon')a=[[298,365,156],[802,365,156],[550,277,188]];
   if(arena==='tower'){
     const y=350+62*Math.cos(tick*Math.PI/162);
     a=[[343,y,186],[757,y,186]];
   }
   return a.map(([x,y,w],i)=>({k:7+i,x,y,w,dy:0}));
 }
 function breeze(tick){
   const step=Math.floor(tick/420),t=tick%420;
   const sign=step%2?1:-1;
   return {sign,warning:t>=120&&t<210,active:t>=210,
     force:sign*925*clamp(Math.min(t-210,420-t)/24,0,1)};
 }
 function windAt(flow,x,y){
   return flow.force*clamp((123-Math.abs(Math.abs(x-550)-195))/35,0,1)*clamp((412-y)/76,0,1);
 }
 function banks(tick){
   if(tick<10*SEC)return [];
   const t=tick/SEC,late=clamp((t-36)/2,0,1);
   const y=148+late*late*(3-2*late)*70;
   const theta=(t-12)*.92+Math.max(t-37,0)*.37;
   const x=300+88*Math.sin(theta);
   return [x,W-x].map(x=>({x,y,r:38}));
 }
 function agent(i){
   return {i,x:startX(i),y:F-R,vx:0,vy:0,buffer:0,face:dir(i),ground:true,
     deck:-1,power:null,expires:0,jump:0,land:0,tap:0,hold:0,hit:0,boost:0,brain:{x:0},jumps:0,hits:0,goals:0};
 }
 function star(){return {x:W/2,y:134,vx:0,vy:0,spin:0,last:-1,prev:-1,hot:0,age:0};}
 function stats(){
   return {jumps:0,boosts:0,steals:0,assists:0,starBounces:0,hits:0,highHits:0,
     firstHit:0,firstGoal:0,longestDry:0,dry:0,blocks:0,wing:0,shot:0,fired:0,banks:0,lowBanks:0,comebacks:0};
 }
 function random(seed){let x=seed>>>0;return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
 function predict(b,dt){
   let x=b.x+b.vx*dt,y=b.y+b.vy*dt+BG*dt*dt*.5;
   if(x<G)x=2*G-x;if(x>W-G)x=2*(W-G)-x;
   if(y>F-BR)y=F-BR-(y-F+BR)*.65;
   return {x,y};
 }
 function bot(m,p){
   const skill=DIFFICULTY[p.level];
   const b=m.ball,ai=p.brain,s=dir(p.i),home=s>0?0:W;
   if(m.live<ai.delay)return {};
   if(m.live!==ai.delay&&m.live<ai.next)return {x:ai.x};
   ai.next=m.live+skill.lag+Math.floor(m.rand()*skill.range);
   if(m.orbit)return Ring.move(m,p,skill,predict,clamp);
   const rel=(b.x-home)*s,v=b.vx*s;
   const mate=m.players[p.i^2];
   const reach=Math.abs(p.x-b.x),look=clamp(reach/620,.08,.42);
   const aim=predict(b,look);
   if(m.flow)aim.y+=windAt(m.flow,b.x,b.y)*look*look*.5;
   const support=mate&&(Math.abs(mate.x-b.x)+((p.i>=2)?55:-55)<reach);
   let target=aim.x-s*(v< -150?35:47);
   if(support&&rel>258){
     target=home+s*clamp(rel*.59,172,590);
     if(v>80&&rel<550&&p.i<2)target=b.x+s*189;
   }
   const behind=(p.x-b.x)*s>0;
   // Defend from the goal side. If beaten, jump over the moving star instead of
   // chasing it into the player's own goal.
   const beaten=behind&&v< -55&&rel<530;
   if(beaten&&reach>80)target=p.x;
   if(Math.abs(b.vx)<96&&b.y>275)target=b.x-s*19;
   const cur=m.pads[m.slot(p)];
   const can=cur&&cur.owner!==p.i;
   const high=predict(b,.32);
   if(!can&&p.ground&&high.y<235){
     const pad=m.pads.find(q=>q&&q.k<7&&q.owner!==p.i&&Math.abs(q.x-p.x)<145&&Math.abs(high.x-q.x)<202);
     if(pad)target=pad.x;
   }
   target=clamp(target+ai.noise,132,W-132);
   const dx=target-p.x;
   ai.x=clamp(dx/42,-1,1)*ai.speed;
   const a=predict(b,can?.32:.22);
   const gap=a.y-(can?134:237);
   const diff=(a.x-p.x)*s;
   const inRange=diff> -55&&diff<(can?159:116);
   let jump=p.ground&&inRange&&gap>=-37&&a.y<375;
   if(p.ground&&can&&Math.abs(diff)<93&&a.y<322)jump=true;
   if(p.ground&&reach<94&&b.y>340&&b.vy>=0&&m.rand()<.57)jump=true;
   if(beaten)jump=p.ground&&reach<132&&b.y>304;
   if(jump&&m.rand()<skill.miss)jump=false;
   if(jump&&a.x*s<p.x*s+5)ai.x=-s*.52;
   if(beaten)ai.x=reach>72?0:s*.6;
   if(!beaten&&p.ground&&Math.abs(p.x-home)<228&&v< -80&&reach<154&&b.y<359)jump=true;
   if(!m.frost&&m.opts.items&&!p.power&&p.ground&&!beaten&&reach>142&&v>-250){
     const q=m.drops.find(q=>!q.taken&&m.tick>=q.at-10&&Math.abs(q.x-p.x)<85);
     if(q){ai.x=clamp((q.x-p.x)/105,-1,1)*ai.speed;jump=true;}
   }
   if(m.flow&&p.ground&&inRange&&m.flow.active&&m.flow.sign<0&&b.y<335&&reach<110)jump=true;
   if(m.ledges.length&&p.ground){
     const ledge=m.ledge(p);
     if(ledge){
       if(b.y>ledge.y+12){
         // Leave through the nearer useful edge to recover a low ball.
         ai.x=(Math.abs(b.x-p.x)<20?-s:Math.sign(b.x-p.x))*ai.speed;
         jump=false;
       }else if(reach<123&&a.y<p.y-42&&a.y>p.y-240&&diff>-42)jump=true;
       else if(a.y>p.y-42)jump=false;
     }else if(!beaten&&b.y<276&&reach>108){
       const stand=m.ledges.find(q=>q.y>344&&Math.abs(q.x-p.x)<116&&
         ((support&&Math.abs(q.x-home)<420)||Math.abs(q.x-aim.x)<172));
       if(stand){
         ai.x=clamp((stand.x-p.x)/78,-1,1)*ai.speed;
         jump=true;
       }
     }
   }
   // Second player stays available for the outlet instead of nudging a retreating star home.
   if(m.ledges.length&&mate&&rel<490&&behind&&v<140&&reach<195){ai.x=s*.35;jump=false;}
   if(m.net){
     const low=m.net.kind==='skip',cover=m.shields[side(p.i)]&&rel<505;
     // Stay below a return instead of leaping into an outward-moving save.
     if(cover&&v< -100&&b.y>m.net.top&&b.y<m.net.low&&p.ground&&p.deck<7){
       jump=false;
       ai.x=clamp((home+s*171-p.x)/48,-1,1)*ai.speed;
     }
     if(behind&&v>100&&reach<249&&rel<580){
       ai.x=s*ai.speed;
       jump=p.ground&&b.y>352&&reach>72;
     }
     // A low ball is defended on foot. Start climbing a step when a loft is forming.
     if(!behind&&rel<404&&v< -75&&p.ground){
       if(low&&b.y>355&&p.deck<7)jump=false;
       if(!low&&b.y<212&&b.vy<60&&reach<199&&p.deck>=7)jump=true;
     }
   }
   if(m.frost&&m.opts.items&&!p.power&&p.ground&&reach>135&&!beaten&&v> -210){
     const d=m.drops.find(q=>!q.taken&&m.tick>=q.at-9&&Math.abs(q.x-p.x)<98);
     if(d){
       const gate=m.frost.bricks.some(q=>q.team!==side(p.i)&&!q.until);
       ai.x=clamp((d.x-p.x)/62,-1,1)*ai.speed;
       if(gate&&m.tick>=d.at-9)jump=true;
       else if(!gate&&p.y>370)jump=false;
     }
   }
   return {x:ai.x,jump};
 }
 class Game{
   constructor(options={}){
     this.opts={special:true,mode:'solo',arena:'park',level:'normal',map:true,items:true,shared:true,starPad:false,auto:false,...options};
     const mode=this.opts.mode;
     this.net=netAt(this.opts.arena,0);this.four=!['solo','duel'].includes(mode);
     this.humans=this.opts.auto?[]:modes[mode];
     this.seed=options.seed??Math.floor(Math.random()*4294967296);
     this.rand=random(this.seed);
     this.players=Array.from({length:this.four?4:2},(_,i)=>agent(i));
     this.ball=star();this.phase='ready';this.tick=0;this.live=0;this.freeze=0;
     this.score=[0,0];this.events=[];this.ledges=shelves(this.opts.arena,0);
     this.flow=this.opts.arena==='wind'?breeze(0):null;
     this.pads=Array(7+this.ledges.length).fill(null);this.stats={...stats(),rests:0,topJumps:0,loftHits:0,rides:0,windTicks:0,up:0,down:0,upperBoosts:0};
     this.banks=[];this.drops=[];this.deficit=[0,0];
     this.routeStats={main:0,loft:0,skip:0,redirects:0,linked:0,bypass:0};
     this.shields=[null,null];this.nextWall=[0,0];this.returning=null;
     this.specialStats={charges:0,casts:0,blocks:0,returns:0,counters:0,byTeam:[0,0]};
     for(const p of this.players)Object.assign(p,{meter:0,apart:RUBBER.away,pulse:false,ignore:false,alert:0});
     this.frost=this.opts.arena==='frost'?Ice.create(this):null;
     if(this.frost&&!this.opts.map)for(const q of this.ledges.slice(2))q.gone=true;
     this.orbit=this.frost&&this.opts.goal==='orbit'?Ring.create(this):null;
     this.lastGoal=null;this.resetServe();
   }
   resetServe(){
     if(this.frost)Ice.reset(this);
     this.pads.fill(null);this.ball=star();this.flight=null;this.struck=false;
     if(this.orbit)Ring.serve(this);
     for(const q of this.ledges)q.glow=0;this.returning=null;
     for(const p of this.players){p.ignore=false;p.apart=RUBBER.away;p.alert=0;}
     this.live=0;this.lastGoal=null;
     this.ball.vx=(this.rand()-.5)*116;
     for(const p of this.players){
       const level=this.opts.levels?.[side(p.i)]??this.opts.level;
       const cfg=DIFFICULTY[level];
       const old={level,power:p.power,expires:p.expires,jumps:p.jumps,hits:p.hits,goals:p.goals};
       Object.assign(p,agent(p.i),old);
       p.brain.delay=9+cfg.delay+Math.floor(this.rand()*9);
       p.brain.noise=(this.rand()-.5)*48*cfg.noise;
       p.brain.speed=Math.min(1,(.78+this.rand()*.15)*cfg.pace);
       // Faster kickoff decisions on the two open-route arenas. Same movement cap,
       // acceleration, collision radius and charge economy as a human.
       if(this.net&&level!=='easy'){
         p.brain.speed=Math.min(1,p.brain.speed+(level==='hard'?.12:.08));
         p.brain.delay=Math.max(1,p.brain.delay-(level==='hard'?10:8));
       }
     }
   }
   get seconds(){return Math.ceil((END-this.tick)/SEC);}
   get winner(){return this.score[0]===this.score[1]?-1:Number(this.score[0]<this.score[1]);}
   event(type,p,extra={}){this.events.push({type,x:p.x,y:p.y,id:p.i,...extra});}
   // Power and field changes use the match clock even during a goal.
   ledge(p){return this.ledges[p.deck-7];}
   slot(p){return p.deck>=7?p.deck:tile(p.x);}
   updateField(){
     if(this.net){
       this.net=netAt(this.opts.arena,this.tick);
       for(const q of this.ledges)if(q.glow)q.glow--;
     }
     if(this.flow)this.flow=breeze(this.tick);
     if(this.opts.arena==='tower'){
       const next=shelves('tower',this.tick);
       for(const q of next){
         q.dy=q.y-this.ledges[q.k-7].y;
         if(this.pads[q.k])this.pads[q.k].y=q.y;
       }
       this.ledges=next;
       for(const p of this.players)if(p.ground&&p.deck>=7)p.y=this.ledge(p).y-R;
     }
     if(this.opts.arena==='park'&&this.opts.map){
       const next=banks(this.tick);
       for(let i=0;i<next.length;i++){
         const q=next[i],prev=this.banks[i]||q;
         q.vx=(q.x-prev.x)*SEC;q.vy=(q.y-prev.y)*SEC;
         q.flash=Math.max(0,(prev.flash||0)-1);
         q.active=this.tick>=12*SEC&&(prev.active||Math.hypot(q.x-this.ball.x,q.y-this.ball.y)>q.r+BR+3);
       }
       this.banks=next;
     }
     if(this.orbit)Ring.tick(this);
     if(this.frost)Ice.tick(this);
     if(!this.opts.items)return;
     for(const p of this.players)if(p.power&&this.tick>=p.expires){
       this.event('lost',p,{kind:p.power});p.power=null;p.expires=0;
     }
     if(this.frost)return;
     const drop=DROP.find(d=>d.at===this.tick+SEC);
     if(drop)this.drops=[drop.x,W-drop.x].map(x=>({...drop,x,y:this.net?277:this.ledges.length?298:326,until:drop.at+210,taken:false}));
     if(this.drops.length&&this.tick>=this.drops[0].until)this.drops=[];
   }
   pickups(){
     if(this.frost)return Ice.collect(this);
     for(const q of this.drops){
       if(q.taken||this.tick<q.at||this.tick>=q.until)continue;
       let nearest=49,owners=[];
       for(const p of this.players){
         if(p.power)continue;
         const d=Math.hypot(p.x-q.x,p.y-q.y);
         if(d<nearest-.00001){nearest=d;owners=[p];}
         else if(Math.abs(d-nearest)<.00001)owners.push(p);
       }
       for(const p of owners){
         p.power=q.kind;p.expires=this.tick+DURATION[q.kind];
         this.stats[q.kind]++;q.taken=true;this.event('pickup',p,{kind:q.kind});
       }
     }
   }
   bankBounce(){
     const b=this.ball;
     for(const q of this.banks){
       if(!q.active)continue;
       const dx=b.x-q.x,dy=b.y-q.y,r=q.r+BR,d=Math.hypot(dx,dy);
       if(d>=r)continue;
       const nx=d>1e-6?dx/d:0,ny=d>1e-6?dy/d:1;
       b.x=q.x+nx*(r+.01);b.y=q.y+ny*(r+.01);
       const inward=(b.vx-q.vx)*nx+(b.vy-q.vy)*ny;
       if(inward>=0)continue;
       const impulse=Math.max(255,-inward*.93)-inward;
       b.vx=clamp(b.vx+nx*impulse,-970,970);
       b.vy=clamp(b.vy+ny*impulse,-880,830);
       if(!q.flash){
         q.flash=9;this.stats.banks++;if(this.tick>=38*SEC)this.stats.lowBanks++;
         this.event('bank',b);
       }
     }
   }
   leave(p){
     const k=this.slot(p),deck=this.ledge(p);
     for(let j=0;j<this.pads.length;j++)if(this.pads[j]?.owner===p.i)this.pads[j]=null;
     const q={k,x:deck?.x??center(k),y:deck?.y??F,owner:p.i,until:this.tick+LIFE};
     this.pads[k]=q;this.event('mark',p,{x:q.x,y:q.y,k});
   }
   claim(q,p){
     if(!q||this.pads[q.k]!==q||q.until<=this.tick||q.owner===p?.i)return false;
     this.pads[q.k]=null;
     const type=!p?'starPad':side(q.owner)===side(p.i)?'assist':'steal';
     if(p){
       this.stats.boosts++;this.stats[type==='assist'?'assists':'steals']++;
     }else this.stats.starBounces++;
     this.event(type,q,{owner:q.owner,id:p?.i,k:q.k});return true;
   }
   takeoffs(inputs){
     // Snapshot before jumps: a simultaneous takeoff cannot consume a just-created mark.
     const pending=[],used=new Set();
     for(const p of this.players){
       const a=inputs[p.i]||{};
       if(a.jump)p.buffer=8;else if(p.buffer)p.buffer--;
       if(p.ground&&p.buffer)pending.push(p);
     }
     // Closest to the cell center wins simultaneous claims. Rotate exact ties.
     const n=this.players.length;
     pending.sort((a,b)=>Math.abs(a.x-(this.ledge(a)?.x??center(tile(a.x))))-Math.abs(b.x-(this.ledge(b)?.x??center(tile(b.x))))||
       ((a.i+this.tick+this.seed)%n)-((b.i+this.tick+this.seed)%n));
     const plain=[];
     for(const p of pending){
       const k=this.slot(p),q=this.pads[k];
       const boost=this.opts.shared&&this.claim(q,p);
       p.ground=false;p.buffer=0;p.jump=boost?2:1;p.vy=boost?-993:-694;
       if(k>=7){
         this.stats.topJumps++;if(boost)this.stats.upperBoosts++;
         if(this.ledge(p).dy<0)p.vy+=this.ledge(p).dy*42;
       }
       p.jumps++;p.tap=8;p.boost=boost?54:0;this.stats.jumps++;
       if(boost)used.add(k);else plain.push(p);
       this.event('jump',p,{boost});
     }
     if(this.opts.shared)for(const p of plain){
       const k=this.slot(p);if(!used.has(k)){this.leave(p);used.add(k);}
     }
   }
   runPlayer(p,a,dt,sub=1){
     const axis=clamp(a?.x||0,-1,1);
     if(axis)p.face=Math.sign(axis);
     const f=p.ground?(axis?.24:.31):.12;
     p.vx+=(axis*(p.power==='wing'?507:403)-p.vx)*f;p.x+=p.vx*dt;
     const edge=G+BR+R+7;
     if(p.x<edge||p.x>W-edge){p.x=clamp(p.x,edge,W-edge);p.vx=0;}
     const deck=this.ledge(p);
     if(p.ground&&deck){
       if(Math.abs(p.x-deck.x)>deck.w/2){p.ground=false;p.vy=0;}
       else if(deck.dy&&sub)this.stats.rides++;
     }
     if(!p.ground){
       p.deck=-1;
       const feet=p.y+R;
       p.y+=p.vy*dt+GRAV*dt*dt*.5;p.vy+=GRAV*dt;
       if(p.y<94){p.y=94;p.vy=Math.max(0,p.vy);}
       let surface=F;
       for(const q of this.ledges){
         if(q.gone)continue;
         const was=q.y-q.dy*(1-sub*.5),now=was+q.dy*.5;
         if(p.vy>=0&&feet<=was+.001&&p.y+R>=now&&Math.abs(p.x-q.x)<=q.w/2&&now<surface){
           p.deck=q.k;surface=now;
         }
       }
       if(p.y>=surface-R){
         if(p.deck>=7){surface=this.ledge(p).y;this.stats.rests++;}
         p.y=surface-R;p.vy=0;p.ground=true;p.jump=0;p.land=8;p.boost=0;
         this.event('land',p);
       }
     }
   }
   // Charge only on a resolved, incoming hit. Re-arm after 6 separate 120 Hz
   // samples with 10 world units of clear air between star and character.
   charge(p){
     const fresh=p.apart>=RUBBER.away;
     p.apart=0;
     if(this.returning&&side(p.i)!==this.returning.team)this.returning=null;
     // Independent player hits accrue even while the team's wall is live.
     if(!fresh)return;
     p.meter++;this.specialStats.charges++;
     this.event('charge',p,{amount:p.meter});
   }
   unavailable(p){
     if(!this.opts.special)return 'off';
     if(this.phase==='end')return 'over';
     if(this.freeze)return 'serve';
     const team=side(p.i);
     if(this.shields[team])return 'active';
     if(p.meter<RUBBER.cost)return 'empty';
     if(this.tick<this.nextWall[team])return 'rest';
     return '';
   }
   activate(p){
     const reason=this.unavailable(p);
     if(reason){this.event('denied',p,{reason});return false;}
     const team=side(p.i),until=this.tick+RUBBER.duration;
     p.meter-=RUBBER.cost;
     this.shields[team]={team,owner:p.i,until,flash:0,at:280};
     if(this.orbit)Ring.aim(this.shields[team],this.ball,this.orbit.now);
     this.nextWall[team]=until+RUBBER.rest;
     this.specialStats.casts++;this.specialStats.byTeam[team]++;
     this.event('cast',p,{team});
     return true;
   }
   thinkWall(p){
     if(this.unavailable(p)){p.alert=0;return false;}
     if(this.orbit)return Ring.thinkWall(this,p);
     const near=side(p.i)?W-this.ball.x:this.ball.x;
     const speed=-this.ball.vx*dir(p.i);
     const [delay,range]=p.level==='hard'?[6,380]:p.level==='easy'?[18,310]:[12,365];
     if(speed<95||near>range){p.alert=0;return false;}
     return ++p.alert>=delay;
   }
   specials(keys){
     if(!this.opts.special)return;
     // Simultaneous human requests take precedence over a bot on their team.
     // Rotate the same-priority tie without consuming the movement RNG.
     const requests=[];
     for(const p of this.players){
       const human=this.humans.includes(p.i),down=human?!!keys[p.i]?.special:this.thinkWall(p);
       if(down&&!p.pulse)requests.push(p);
       p.pulse=down;
     }
     const n=this.players.length;
     const priority=p=>(this.humans.includes(p.i)?0:n)+((p.i+this.tick+this.seed)>>>0)%n;
     requests.sort((a,b)=>priority(a)-priority(b));
     for(const p of requests)this.activate(p);
   }
   // Resolve only an actual crossing of the marked face. Lateral entry and
   // motion from the back pass through. Velocity parallel to the face survives.
   routeBounce(x0,y0){
     const b=this.ball,up=this.net.kind==='loft',dy=b.y-y0;
     if(up?dy<=0:dy>=0)return;
     const surf=this.ledges[0].y+(up?-BR:20+BR);
     if(up?y0>surf||b.y<surf:y0<surf||b.y>surf)return;
     const hitX=x0+(b.x-x0)*(surf-y0)/dy;
     for(const q of this.ledges.slice(0,2)){
       if(Math.abs(hitX-q.x)>q.w*.5)continue;
       b.y=surf+(up?-.01:.01);
       b.vy=up?-792:clamp(-b.vy*.58,140,440);
       q.glow=14;this.routeStats.redirects++;
       this.flight={tick:this.tick,k:q.k};
       this.event('redirect',b,{kind:this.net.kind,k:q.k});
       break;
     }
   }
   rubber(){
     if(this.orbit)return Ring.shield(this);
     const b=this.ball,team=Number(b.x>W/2),q=this.shields[team];
     if(!q)return;
     const s=dir(team),dist=team?W-b.x:b.x;
     // Vertical face and round end caps. Both the back pocket and the face
     // resolve toward the pitch even when the wall is raised over the ball.
     const top=this.net?.top??TOP,low=this.net?.low??LOW;
     const dy=b.y-clamp(b.y,top,low);
     if(Math.abs(dy)>BR)return;
     const edge=RUBBER.face+Math.sqrt(Math.max(0,BR*BR-dy*dy));
     if(dist>edge)return;
     b.x=team?W-edge-.05:edge+.05;
     // Only bypass bodies already wedged against the face. Normal collisions
     // resume for each body as soon as the star separates.
     for(const p of this.players){
       if(Math.hypot(p.x-b.x,p.y-b.y)<R+BR+4){p.ignore=true;p.apart=0;}
     }
     if(s*b.vx>0){b.vx=s*Math.max(230,s*b.vx);return;}
     b.vx=s*clamp(Math.abs(b.vx)*1.23+185,775,1030);
     if(this.frost)Ice.reset(this);
     this.flight=null;
     b.vy=clamp(b.vy*.29-310-(b.y-(top+125))*.77,-477,-85);
     b.spin=b.vx*.009;b.hot=15;b.streak=0;b.prev=b.last;b.last=-1;
     q.flash=15;q.at=clamp(b.y,top+12,low-12);
     this.specialStats.blocks++;
     this.returning={team,tick:this.tick,crossed:false};
     this.event('rubber',b,{team,id:q.owner});
   }
   collide(){
     // Resolve one deepest contact per substep, separating even during hit cooldown.
     const b=this.ball;
     let selected,d=1e6;
     for(const p of this.players){
       let r=Math.hypot(b.x-p.x,b.y-p.y);
       if(this.opts.special){
         if(r>=R+BR+RUBBER.gap)p.apart=Math.min(RUBBER.away,p.apart+1);
         else if(p.apart<RUBBER.away)p.apart=0;
         // Allow clearance only in the narrow throat directly after a rebound.
         const back=this.returning;
         if(back&&this.tick-back.tick<6&&(back.team?W-b.x:b.x)<174&&r<R+BR){
           p.ignore=true;p.apart=0;
         }
         if(p.ignore){
           if(r<R+BR+1)continue;
           p.ignore=false;
         }
       }
       if(r<R+BR&&(r<d||(r===d&&(this.tick+this.seed)%this.players.length===p.i))){d=r;selected=p;}
     }
     const p=selected;if(!p)return;
     const nx=d>.001?(b.x-p.x)/d:0,ny=d>.001?(b.y-p.y)/d:-1;
     b.x=p.x+nx*(R+BR+.05);b.y=p.y+ny*(R+BR+.05);
     const into=(p.vx-b.vx)*nx+(p.vy-b.vy)*ny;
     if(into<0||p.hold)return;
     if(this.frost)Ice.strike(this,p,nx,ny);
     if(this.orbit)Ring.touch(this,p);
     this.flight=null;this.struck=true;
     if(this.opts.special)this.charge(p);
     const old=b.vx,force=clamp(into*.92+165,260,850);
     let vx=b.vx*.32+nx*force+p.vx*.68;
     let vy=b.vy*.23+ny*force+p.vy*.39;
     if(ny>-.43&&p.ground)vy=Math.min(vy,-308-Math.abs(p.vx)*.38);
     if(Math.abs(nx)>.64&&vx*nx<125)vx=nx*211;
     if(ny<-.45&&Math.abs(vx)<55)vx+=p.face*68;
     if(!p.ground&&p.vy>60&&ny>.15)vy=Math.max(vy,270);
     b.vx=clamp(vx,-852,852);b.vy=clamp(vy,-842,755);
     if(this.frost?.skill){
       b.vx=clamp(b.vx*1.26,-1040,1040);b.streak=22;
       this.event('smash',b,{id:p.i});
     }
     if(p.power==='shot'&&(this.frost||this.opts.groundShot||!p.ground)){
       // No targeting: a bad angle can also send a faster ball the wrong way.
       b.vx=clamp(b.vx*1.36,-1040,1040);b.vy=clamp(b.vy*1.09,-895,840);
       p.power=null;p.expires=0;b.streak=22;this.stats.fired++;this.event('burst',b,{id:p.i});
     }
     b.spin=b.vx*.009;p.hold=7;p.hit=10;
     if(old*dir(p.i)<-130&&Math.abs(p.x-(p.i%2?W:0))<238)this.stats.blocks++;
     b.prev=b.last;b.last=p.i;b.hot=18;p.hits++;this.stats.hits++;if(p.y<300)this.stats.loftHits++;
     if(p.boost)this.stats.highHits++;
     if(!this.stats.firstHit)this.stats.firstHit=this.tick;
     this.event('hit',b,{id:p.i,boost:p.boost>0,...(this.orbit?{air:!p.ground,power:this.orbit.lastTouch.power,drill:this.orbit.lastTouch.smash}:{})});
   }
   goal(team,route='main'){
     if(this.freeze)return;
     if(this.returning?.team===team&&this.tick-this.returning.tick<=180)this.specialStats.counters++;
     this.returning=null;
     this.score[team]++;
     const diff=this.score[team]-this.score[1-team];
     if(diff>0&&this.deficit[team]){this.stats.comebacks++;this.deficit[team]=0;}
     if(diff>0)this.deficit[1-team]=1;
     const b=this.ball,p=this.players[b.last],own=p&&side(p.i)!==team;
     if(p&&!own)p.goals++;
     this.lastGoal={team,last:b.last,own:!!own};
     if(this.orbit){
       this.lastGoal.route='orbit';Ring.record(this,team);
     }else if(this.net){
       const bypass=route!=='main'&&!!this.shields[1-team];
       const linked=route!=='main'&&!!this.flight&&this.tick-this.flight.tick<=90;
       this.routeStats[route]++;
       if(bypass)this.routeStats.bypass++;
       if(linked)this.routeStats.linked++;
       Object.assign(this.lastGoal,{route,linked,bypass});
     }
     if(this.frost&&!this.orbit)Ice.goal(this,team);
     this.freeze=39;
     this.event('goal',b,this.lastGoal);this.stats.dry=0;
     if(!this.stats.firstGoal)this.stats.firstGoal=this.tick;
   }
   starStep(dt){
     const b=this.ball;
     const gust=this.flow?windAt(this.flow,b.x,b.y):0;
     if(gust){this.stats.windTicks+=.5;this.stats[gust<0?'up':'down']+=.5;}
     const gravity=BG+gust,x0=b.x,y0=b.y;
     b.x+=b.vx*dt;b.y+=b.vy*dt+gravity*dt*dt*.5;b.vy+=gravity*dt;
     if(this.frost)Ice.contact(this,x0,y0);
     if(this.net)this.routeBounce(x0,y0);
     if(this.opts.special)this.rubber();
     if(this.orbit){Ring.check(this,x0,y0);if(this.freeze)return;}
     const xc=b.x,yc=b.y;
     this.collide();this.bankBounce();
     if(this.frost&&(b.x!==xc||b.y!==yc))Ice.contact(this,xc,yc);
     if(this.opts.special){
       this.rubber();
       const c=this.returning;
       if(c&&!c.crossed&&this.tick-c.tick<=120&&(b.x-W/2)*dir(c.team)>=0){
         c.crossed=true;this.specialStats.returns++;
       }
     }
     if(this.orbit){Ring.check(this,xc,yc);if(this.freeze)return;}
     if(b.y<BR+7){b.y=BR+7;b.vy=Math.abs(b.vy)*.77;this.event('wall',b);}
     if(b.y>=F-BR){
       b.y=F-BR;
       if(b.vy>0){
         const q=this.pads[tile(b.x)];
         const strong=this.opts.shared&&this.opts.starPad&&this.claim(q,null);
         b.vy=strong?-895:-Math.max(369,b.vy*.79);b.vx*=.957;
         // Until kickoff, settle the seeded toss on the central tile. No idle goals.
         if(this.net&&!this.struck)b.vx=0;
         this.event('bounce',b,{strong});
       }
     }
     if(b.x<=G||b.x>=W-G){
       const left=b.x<=G;
       if(this.orbit)this.orbit.banked=true;
       const route=!this.orbit&&mouth(this.net,b.y);
       if(route){this.goal(left?1:0,route);return;}
       if(this.frost)Ice.reset(this);
       this.flight=null;
       b.x=left?G:W-G;b.vx=(left?1:-1)*Math.max(125,Math.abs(b.vx)*.84);
       if(b.y>LOW-BR)b.vy=-497;
       this.event('wall',b);
     }
   }
   step(input=[]){
     this.events=[];
     if(this.phase==='end')return;
     if(this.phase==='ready'){
       if(!this.opts.auto&&!this.humans.some(i=>input[i]?.jump||input[i]?.x))return;
       this.phase='play';
     }
     this.tick++;this.updateField();
     for(const wall of this.shields)if(wall){
       if(this.tick>=wall.until)this.shields[wall.team]=null;
       else if(wall.flash)wall.flash--;
     }
     if(this.freeze){
       if(!--this.freeze){this.resetServe();this.event('serve',this.ball);}
     }else{
       this.live++;
       this.stats.longestDry=Math.max(this.stats.longestDry,++this.stats.dry);
       for(let k=0;k<this.pads.length;k++)if(this.pads[k]&&this.pads[k].until<=this.tick)this.pads[k]=null;
       for(const p of this.players)for(const key of ['hold','land','tap','hit','boost'])if(p[key])p[key]--;
       if(this.ball.hot)this.ball.hot--;if(this.ball.streak)this.ball.streak--;
       const keys=this.players.map(p=>this.humans.includes(p.i)?input[p.i]:bot(this,p));
       this.specials(keys);
       this.takeoffs(keys);
       for(let j=0;j<2&&!this.freeze;j++){
         for(const p of this.players)this.runPlayer(p,keys[p.i],1/120,j);
         this.pickups();this.starStep(1/120);
       }
     }
     if(this.tick===END){this.shields.fill(null);this.phase='end';this.event('end',this.ball);}
   }
 }
 return {Ring,Ice,selectable:['frost','moon','tide'],RUBBER,routes,netAt,mouth,arenas,shelves,breeze,windAt,DROP,DURATION,DIFFICULTY,banks,Game,W,H,F,G,TOP,LOW,BR,R,GRAV,BG,SEC,END,LIFE,DX,START,modes,clamp,tile,center,dir,side,bot,star,agent};
})();
if(typeof module!=='undefined')module.exports=Hops;
