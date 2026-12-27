'use strict';
function makeArt(canvas,read,name,tr){
 const H=Hops,{W,F,R,center,tile}=H;
 const ctx=canvas.getContext('2d',{alpha:false}),ink='#1b315b',snow='#fffef8',gold='#ffe24b';
 const col=['#1d9bff','#ff5475','#32d5de','#ff9142'],dark=['#145fc8','#c62454','#087694','#d75344'];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let scale=1,bg,g=ctx,puffs=[],flags=[],trail=[],age=0;
 function box(x,y,w,h,r,c,s=null,l=2){
   g.beginPath();g.roundRect(x,y,w,h,r);
   if(c){g.fillStyle=c;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke();}
 }
 function ellipse(x,y,a,b,c,s=null,l=2){
   g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);
   if(c){g.fillStyle=c;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke();}
 }
 function dot(x,y,r,c,s=null,l=2){ellipse(x,y,r,r,c,s,l);}
 function path(points,c,s=null,l=2,close=true){
   g.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i)g.lineTo(x,y);else g.moveTo(x,y);}
   if(close)g.closePath();if(c){g.fillStyle=c;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke();}
 }
 function line(pts,s,w){path(pts,null,s,w,false);}
 function arc(x,y,r,a,b,s,w){g.beginPath();g.arc(x,y,r,a,b);g.lineWidth=w;g.strokeStyle=s;g.stroke();}
 /** @param {string|null} [s] Text outline. */
 function label(t,x,y,size,c,s=ink,w=4){
   g.font='1000 '+size+'px "Arial Black","Malgun Gothic",Arial,sans-serif';g.textBaseline='middle';g.textAlign='center';
   if(s){g.lineWidth=w;g.strokeStyle=s;g.strokeText(t,x,y);}
   g.fillStyle=c;g.fillText(t,x,y);
 }
 function gem(x,y,r,c,n=4,s=null,l=2,ratio=.42){
   const pts=[];for(let i=0;i<n*2;i++){
     const a=i*Math.PI/n-Math.PI/2,h=r*(i%2?ratio:1);
     pts.push([x+Math.cos(a)*h,y+Math.sin(a)*h]);
   }path(pts,c,s,l);
 }
 function grad(y,b,a,c){let z=g.createLinearGradient(0,y,0,b);z.addColorStop(0,a);z.addColorStop(1,c);return z;}
 function cloud(x,y,k,hue){
   g.save();g.translate(x,y);g.scale(k,k);
   box(-60,-17,124,32,16,hue);dot(-28,-13,21,hue);dot(3,-24,32,hue);dot(33,-11,19,hue);g.restore();
 }
 function balloon(x,y,k,c){
   g.save();g.translate(x,y);g.scale(k,k);
   line([[-14,25],[-8,52],[8,52],[14,25]],'#ad95aa',2);box(-10,46,20,13,4,'#c68663');box(-11,45,22,4,1,'#ffd39c');
   path([[-29,13],[29,13],[10,39],[-10,39]],c);ellipse(0,-3,34,35,c);
   for(const z of [-1,1]){
     g.beginPath();g.moveTo(0,-38);g.bezierCurveTo(28*z,-32,26*z,10,4*z,37);
     g.bezierCurveTo(10*z,2,13*z,-24,0,-38);g.fillStyle='#fffce4';g.fill();
   }
   ellipse(-18,-24,6,4,'#ffffffaa');box(-10,36,20,5,2,'#c88167');
   g.restore();
 }
 function scenery(place){
   for(const flip of [0,1]){
     g.save();if(flip){g.translate(W,0);g.scale(-1,1);}
     if(place==='canyon'){
       for(const [x,y,w] of [[-12,129,130],[379,202,78],[157,233,115],[307,304,82],[451,340,90]]){
         box(x,y,w,377,24,'#80bcbb');
         box(x+8,y+9,w*.48,275,17,'#9edac9');
         for(let j=0;j<3;j++)box(x+w*.62+9*j,y+32+j*11,5,48+j*25,3,'#6eb0ac');
         if(w>90)box(x+24,y+4,23,250,8,'#cdf7ff');
         box(x-7,y-3,w+14,15,8,'#4eaaa2');
         box(x-7,y-10,w+14,16,8,'#ceefa4');
         for(const i of [10,29,48]){
           box(x+i,y-22,5,13,1,'#b08370');ellipse(x+i+2,y-28,10,15,i===29?'#55b6a1':'#7dd5ad');
         }
       }
       cloud(165,318,1.65,'#eefffad9');cloud(435,357,1.9,'#ebfffaab');
     }else if(place==='wind'){
       for(const [x,y,z] of [[145,171,1],[465,285,.56],[245,332,.43]]){
         g.save();g.translate(x,y);g.scale(z,z);
         path([[-18,205],[-8,2],[8,2],[18,205]],'#fff3ce','#e9b681',3);
         for(let i=0;i<4;i++){
           g.rotate(Math.PI/2);path([[0,0],[8,-76],[28,-72],[9,-19]],i%2?'#ffe498':'#ffae82','#fffae6',3);
         }
         dot(0,0,13,'#f09467',snow,5);g.restore();
       }
       for(const [x,y,z] of [[64,335,175],[343,386,155]])ellipse(x,y+81,z,112,'#aedaba');
       cloud(176,294,.95,'#fffff3');
     }else if(place==='tower'){
       for(const [x,y,w] of [[5,134,86],[128,199,82],[234,288,67],[413,220,69],[476,302,62]]){
         box(x,y,w,321,10,'#9f9add');box(x+5,y+3,w*.35,300,4,'#bcbaf0');
         for(let a=1;a<=3;a++)for(let b=1;b<=4;b++)box(x+a*w/4-5,y+10+b*25,9,15,5,'#ffeab4');
         path([[x-8,y],[x+w/2,y-w*.94],[x+w+8,y]],'#625eb6','#d7cffa',3);
         dot(x+w/2,y-w*.94,5,'#ffe88c');
         box(x-5,y,w+10,10,5,'#ffdeb0');
       }
       cloud(210,338,1.9,'#efebffbc');cloud(483,385,1.6,'#f2e9ffca');
       for(let i=0;i<28;i++)gem(10+i*20,87+Math.sin(i*2)*61,3+i%4,snow);
     }
     g.restore();
   }
 }
 // Each route has a distinct skyline. The scenery is cached independently of play.
 function seascape(moon){
   if(moon){
     for(let i=0;i<86;i++){
       const x=60+(i*241)%985,y=(i*193)%232;
       if(i%7)dot(x,y,1+(i%3)*.53,'#fff8dbaa');
       else gem(x,y,5+i%5,'#fffbe6');
     }
     for(const [x,y,r] of [[319,113,49],[851,130,29]]){
       dot(x,y,r*1.42,'#ffd5f522');dot(x,y,r*1.18,'#fff6cc25');
       g.save();g.translate(x,y);g.rotate(-.39);
       g.beginPath();g.arc(0,0,r,0,Math.PI*1.5);g.bezierCurveTo(-r*.66,-r*.1,r*.07,r*.6,r,0);
       g.fillStyle='#fff3c6';g.fill();
       gem(r*.37,-r*.35,r*.2,'#fff3c6');
       g.restore();
     }
     for(const x of [60,164,403,649,809,978]){
       const y=170+Math.sin(x*5)*24;
       line([[x,y],[x+45,y-35],[x+79,y+4],[x+113,y-10]],'#ffddfa5c',1.6);
       for(const [dx,dy] of [[0,0],[45,-35],[79,4],[113,-10]])dot(x+dx,y+dy,3,'#fff8cbbb');
     }
     for(let x=0;x<W;x+=49){
       const h=76+Math.sin(x*4.7)*41;
       box(x,417-h,47,140,8,'#8c87d4');
       for(let j=0;j<3;j++)box(x+9+j*10,425-h,5,17,3,'#edc5f5');
     }
     for(const [x,y,k] of [[180,307,.75],[400,250,.97],[710,301,.79],[918,229,.77]]){
       g.save();g.translate(x,y);g.scale(k,k);
       box(-55,7,110,170,8,'#696abd');
       box(-50,17,100,160,5,'#8785ce');
       for(const i of [-1,0,1])box(i*27-7,29,14,39,7,'#ffdfa5');
       dot(0,7,56,'#716cc3');
       arc(0,7,46,3.74,4.64,'#b0a0ed',9);
       g.save();g.rotate(x>550?.51:-.51);
       box(-9,-76,18,53,6,'#7268b9');box(-15,-78,30,13,6,'#bca8f7');g.restore();
       box(-65,3,130,11,5,'#ffe1ac');g.restore();
     }
     for(let x=0;x<W+90;x+=111)cloud(x,386+Math.sin(x*8)*18,1.42,'#ced4ff');
   }else{
     dot(761,103,79,'#fff8ca59');dot(761,103,60,'#fff6bc');
     for(const [x,y,k] of [[182,82,1.22],[326,132,.67],[646,84,.4],[921,123,1.07]])cloud(x,y,k,'#fffaf2db');
     for(let i=0;i<4;i++){
       const x=369+33*i,y=83+12*Math.cos(i*4);
       line([[x-9,y-4],[x,y],[x+9,y-5]],'#407bb4ac',3);
     }
     box(0,308,W,150,0,grad(308,446,'#46bcce','#4993ca'));
     for(let i=0;i<58;i++)box((41+i*243)%1100,311+(i*73)%112,15+i%35,3,2,'#c2fefa99');
     for(const flip of [0,1]){
       g.save();if(flip){g.translate(W,0);g.scale(-1,1);}
       ellipse(110,316,220,55,'#83d0b4');ellipse(64,325,173,59,'#53b9aa');
       path([[133,287],[144,181],[180,181],[191,287]],'#fff5d5');
       for(let j=0;j<3;j++)box(142-3*j,194+33*j,40+6*j,15,1,'#f8957b');
       box(145,149,34,32,5,'#ffe09d','#508cb6',4);box(132,176,60,10,4,'#508cb6');
       path([[132,149],[162,123],[192,149]],'#f77f73');dot(162,123,6,'#ffdd79');
       for(const [x,y,k] of [[337,306,.63],[463,314,.43]]){
         g.save();g.translate(x,y);g.scale(k,k);
         path([[-62,-15],[59,-15],[37,4],[-39,4]],'#5789c7');
         line([[0,-20],[0,-105]],'#5789c7',5);
         path([[-7,-105],[-7,-25],[-60,-25]],snow);
         path([[6,-82],[6,-25],[46,-25]],'#ffaf90');
         g.restore();
       }
       g.restore();
     }
     for(let i=0;i<14;i++){
       const x=11+85*i,y=397+Math.sin(i)*14;
       dot(x,y,52,'#cefffa');dot(x+8,y+6,47,'#76dedb');
     }
   }
 }
 function routeNets(m,t){
   const n=m.net,up=n.kind==='loft',late=m.tick>=2700;
   const h=n.openLow-n.openTop,mid=n.openTop+h/2;
   for(const j of [0,1]){
     g.save();if(j){g.translate(W,0);g.scale(-1,1);}
     const c=col[j],d=dark[j],light=j?'#ffc1ce':'#b4e9ff',active=m.shields[j];
     const drawNet=(a,b,accent,base,mesh)=>{
       box(-10,a,66,b-a,5,base,ink,3);
       g.save();box(-2,a+3,53,b-a-6,2,mesh);g.clip();
       for(let k=a-70;k<b+70;k+=22){
         line([[0,k],[59,k+59]],'#ffffff97',3);line([[0,k],[59,k-59]],'#ffffff97',3);
       }
       g.restore();
       for(const y of [a,b]){
         box(-16,y-8,83,16,7,base,ink,3);box(-16,y-7,82,8,4,accent);
         for(const x of [13,38,57])dot(x,y,3,snow);
       }
       g.setLineDash([5,7]);line([[57,a+10],[57,b-10]],accent,4);g.setLineDash([]);
     };
     drawNet(n.top,n.low,c,d,light);
     for(const y of [n.top+68,n.top+126,n.top+184])line([[37,y-12],[23,y],[37,y+12]],d,8);
     drawNet(n.openTop,n.openLow,gold,'#a54b17',late?'#ffbc39':'#ffdd74');
     box(1,mid-20,52,40,11,'#803313',gold,3);
     for(const dx of [0,14])line([[23+dx,mid-10],[14+dx,mid],[23+dx,mid+10]],gold,6);
     if(late||active){
       for(const dy of [-1,1])gem(73,mid+dy*(h/2-6),9+2*Math.sin(t*.009),gold,4,ink,2);
     }
     // A dashed hint at kickoff and while defended. It is a path cue, never auto-aim.
     if(m.phase==='ready'||(active&&!m.freeze)){
       g.save();g.globalAlpha=m.phase==='ready'?.94:.61;
       g.beginPath();
       if(up){g.moveTo(330,319);g.quadraticCurveTo(211,mid-35,92,mid);}
       else{g.moveTo(263,358);g.quadraticCurveTo(180,462,92,mid);}
       g.setLineDash([9,12]);g.lineDashOffset=-t*.027;g.lineWidth=8;g.strokeStyle='#62296b';g.stroke();
       g.lineWidth=4;g.strokeStyle='#fff574';g.stroke();
       g.restore();
       path([[76,mid],[99,mid-12],[99,mid+12]],gold,ink,2.7);
     }
     // Team marker stays visible even with both rubber walls up.
     const tagY=up?Math.min(451,n.low+29):n.top-31;
     box(-9,tagY-16,66,32,10,d,ink,3);
     if(j)dot(26,tagY,9,snow);else gem(26,tagY,12,snow,4,null,1,.78);
     g.restore();
   }
 }
 function routeShelf(q,m){
   const {x,y,w}=q,lo=x-w/2,hi=x+w/2,active=q.k<9,pad=m.pads[q.k];
   const up=m.net.kind==='loft',c=up?'#6542a9':'#007999',light=up?'#d2b8ff':'#9cf6f7';
   if(!active){
     box(lo+9,y+13,w-18,15,7,c,ink,2.5);
     for(const dx of [-.32,0,.32])box(x+dx*w-11,y+18,22,14,6,light,ink,2);
   }
   if(up&&active){
     const depth=q.glow>8?5:0;
     for(const dx of [-58,58])for(let i=0;i<3;i++){
       box(x+dx-14,y+14+i*7,28,9,4,'#d9dcfc',ink,2.5);
     }
     box(lo+18,y+33-depth,w-36,12,6,c,ink,3);
   }
   box(lo,y,w,21,10,c,ink,4);
   box(lo+2,y+2,w-4,8,4,light);
   for(const dx of [lo+12,hi-12])dot(dx,y+11,4,snow,ink,1.6);
   if(active){
     const face=up?y:y+20;
     box(lo,face-6,w,12,6,q.glow?snow:gold,'#6c320d',3);
     for(const side of [-1,1]){
       const xx=x+side*(pad?53:34);
       for(const a of [-12,9]){
         const yy=face+(up?-1:1)*(14+(q.glow&&!reduce.matches?q.glow*.86:0));
         const pts=[[xx+a-7,yy],[xx+a,yy+(up?-7:7)],[xx+a+7,yy]];
         line(pts,ink,9);line(pts,gold,4);
       }
     }
     if(q.glow&&!reduce.matches){
       const f=(14-q.glow)/14;
       for(let i=0;i<5;i++)gem(x+(i-2)*27,face+(up?-1:1)*(28+f*(27+i%2*24)),11*(1-f),snow,4,'#ffbc46',2);
     }
   }else{
     for(const dx of [-14,0,14])gem(x+dx,y+12,5,snow);
   }
   if(pad){
     const remaining=H.clamp((pad.until-m.tick)/H.LIFE,0,1);
     box(lo,y-6,w*remaining,6,3,gold,ink,1.5);
     box(x-36,y+1,72,24,9,dark[pad.owner],snow,2);label(name(pad.owner)+' ⇈',x,y+14,16,snow,null);
   }
 }
 // Frost Fort uses low-contrast painted scenery. Only outlined tiles affect play.
 function snowVillage(){
   const far='#b4c6f3';
   dot(764,119,93,'#ffeff639');dot(764,119,72,'#ffe08d');dot(764,119,63,'#fff1c8');
   for(const [x,y,z] of [[74,91,1],[492,76,.6],[670,134,.55],[854,86,.8],[295,152,.51]])cloud(x,y,z,'#fff8f19c');
   for(const [x,y,r] of [[43,139,210],[317,96,221],[622,166,190],[922,145,236],[1099,126,136]]){
     path([[x-r,343],[x-16,y],[x+14,y+2],[x+r,344]],far);
     path([[x,342],[x,y],[x+15,y+2],[x+r,343]],'#92a1de');
     path([[x-r*.36,y+(343-y)*.34],[x-17,y],[x+13,y+1],[x+r*.37,y+(343-y)*.34],
      [x+32,y+48],[x+8,y+72],[x-15,y+49],[x-37,y+60]],'#f8faff');
   }
   for(let i=0;i<34;i++){
     const x=i*34,y=268+33*Math.cos(i*.69);
     path([[x-30,358],[x,y],[x+33,357]],'#879ed2');
   }
   ellipse(270,382,418,88,'#d8ebfb');ellipse(835,430,507,130,'#d9ebfa');
   for(const [x,y,z,hue] of [[155,332,.65,'#ab80b8'],[352,302,.86,'#d88691'],[456,366,.87,'#ad86bd'],[584,308,1.04,'#c0718c'],[692,336,.75,'#917ac1'],[869,330,.79,'#e89491'],[962,286,.96,'#a17aae']]){
     g.save();g.translate(x,y);g.scale(z,z);
     box(-54,-27,108,96,6,'#f9dbc0');
     box(20,-76,17,51,4,'#b67988');box(16,-79,25,9,4,snow);
     for(let k=0;k<3;k++)dot(27+k*5,-91-k*12,5+k*3,'#ffffff99');
     path([[-71,-19],[0,-98],[69,-19]],hue);
     line([[-68,-30],[0,-98],[64,-29]],snow,13);
     for(const j of [-36,-6,24]){
       box(j,-6,16,24,7,'#ffefa0',hue,3);
       line([[j,-1],[j+16,-1]],hue,2);
     }
     dot(0,-49,11,'#ffe8a1',snow,4);box(-60,26,120,6,3,snow);g.restore();
   }
   for(const [x,y,z] of [[271,333,1.2],[110,314,1.48],[325,348,.9],[503,370,.67],[737,335,.88],[811,287,1.26],[1056,366,1.23]]){
     g.save();g.translate(x,y);g.scale(z,z);
     box(-6,-7,12,65,5,'#8d718e');
     for(let i=0;i<3;i++){
       const w=39-6*i,v=16-28*i;
       path([[-w,v],[0,v-64],[w,v]],i===1?'#308da4':'#4ea4b9');
       line([[-w*.76,v-14],[0,v-57],[w*.76,v-14]],'#f7faff',9);
       for(const a of [-1,1])dot(a*13,v-13,3,i%2?'#ffbe91':'#ffdd8d');
     }
     g.restore();
   }
   for(let i=0;i<15;i++)ellipse(i*81,397+Math.sin(i)*14,88,44,'#e7f7ff');
   for(let j=0;j<2;j++){
     g.save();if(j){g.translate(W,0);g.scale(-1,1);}
     const pts=[];
     for(let i=0;i<=24;i++)pts.push([227+i*17,9+38*Math.sin(i*.14)]);
     line(pts,'#545182',3.5);
     for(let i=1;i<=20;i+=2){
       const [x,y]=pts[i];line([[x,y],[x,y+8]],'#555389',3);
       dot(x,y+12,14,'#ffffd033');dot(x,y+12,7,['#ff8093','#ffe594','#60f4de'][i%3],'#fffaeb',1.8);
     }
     g.restore();
   }
   box(0,0,W,394,0,grad(0,394,'#ffffff04','#edf4ff3c'));
 }
 function ice(m,t){
   const f=m.frost;
   if(!reduce.matches){
     for(let i=0;i<61;i++){
       const x=(i*617+12*Math.sin(i+t*.001)+W)%W,y=((i*91+t*(.019+.008*(i%3)))%390);
       dot(x,y,1.4+i%3*.65,'#ffffffb8');
     }
   }
   for(const q of f.bricks){
     const {x,y,w,h}=q,left=x-w/2,c=x,cy=y+h*.5,rem=q.until-m.tick;
     if(q.until){
       const warning=rem<=H.Ice.WARN;
       const color=warning?'#ff7155':'#70f9fe';
       g.save();
       g.setLineDash(warning?[7,6]:[4,9]);
       box(left,y,w,h,10,null,warning?'#82315d':'#2659938a',warning?4:2);
       box(left+1,y+1,w-2,h-2,10,null,color,2);
       g.restore();
       const right=q.team?1:-1;
       for(const dx of [-7,7]){
         const arr=[[c+dx-5*right,cy-9],[c+dx+5*right,cy],[c+dx-5*right,cy+9]];
         line(arr,'#2e548b96',8);line(arr,'#ecfffa',4);
       }
       const u=x-right*(w/2-3),v=y-2;
       dot(u,v,13,ink,snow,2);arc(u,v,11,-Math.PI/2,-Math.PI/2+Math.max(.01,rem/H.Ice.OPEN)*Math.PI*2,color,4);
       label(warning?'!':Math.ceil(rem/60),u,v+1,15,warning?'#ff9861':snow,null);
       if(warning){
         const wave=reduce.matches?0:Math.cos(t*.018)*3;
         for(const s of [-1,1])gem(x+s*(w/2+wave),cy,9,'#ff8038',4,ink,2);
       }
       continue;
     }
     // A dark outline, faceted face and white crack distinguish solid ice from an opening.
     box(left,y,w,h,12,'#4059b2',ink,4);
     box(left+2,y+1,w-4,h-10,10,grad(y,y+h,'#bcfffe','#20d9ff'),'#6152ac',2.5);
     path([[left+5,y+16],[x-7,y+5],[left+6,y+h-13]],'#ffffffc7');
     path([[x-24,y+h-13],[x+13,y+6],[x+28,y+6],[x-4,y+h-13]],'#ebffffa3');
     path([[x+8,y+h-12],[x+w/2-6,y+24],[x+w/2-6,y+h-13]],'#6caeff');
     const crack=[[x-12,y+5],[x+4,cy-9],[x-7,cy+3],[x+10,cy+7],[x-1,y+h-6]];
     for(const [col,width] of [['#185594',6],[snow,2.5]]){
       line(crack,col,width);line([[x-6,cy+3],[x-20,cy],[x-30,cy+5]],col,width);
       line([[x+10,cy+7],[x+18,cy-3],[x+28,cy-6]],col,width);
     }
     box(left+2,y-2,w-4,10,5,snow,ink,2);box(left+10,y+3,12,9,5,snow);
     if(q.high)for(const i of [-21,19])path([[x+i-5,y+h],[x+i+5,y+h],[x+i,y+h+10]],'#9dfcff',ink,1.5);
     if(!q.high&&m.pads[q.k]){
       const pad=m.pads[q.k];
       box(left,y-5,w*(pad.until-m.tick)/H.LIFE,6,3,gold,ink,1.5);
       box(x-34,y+4,68,23,9,dark[pad.owner],snow,2);label(name(pad.owner)+' ⇈',x,y+15,16,snow,null);
     }
   }
 }
 function frostPrompt(m){
   if(m.phase!=='play'||m.freeze||m.tick>=2580&&m.tick<2840)return;
   const tick=m.tick;
   let tip=tick<164?'skillHint':null;
   if(m.drops.some(q=>!q.taken&&tick<q.at+57))tip='pickHint';
   else if(m.frost.bricks.some(q=>q.until&&q.until-tick>28&&q.until-tick<=90))tip='backHint';
   if(!tip||flags.some(p=>Math.abs(p.x-550)<275))return;
   const w=tip==='backHint'?265:510;
   box(550-w/2,509,w,37,17,ink,snow,2);
   label(tr(tip),550,528,21,tip==='backHint'?'#ffbd70':snow,null);
 }
 function background(){
   const place=read().opts.arena;
   const colors={frost:['#307dc9','#ffe9c3'],moon:['#302c79','#dbb9fc'],tide:['#40bed5','#fff6c7'],park:['#689df7','#ffedcd'],canyon:['#1cb4c3','#e3fbde'],wind:['#ff9676','#fff4c8'],tower:['#6258bb','#ffc9e1']}[place];
   box(0,0,W,550,0,grad(0,430,...colors));
   g.save();g.globalAlpha=.13;
   for(let i=-8;i<=8;i++)path([[550,416],[550+i*150,-20],[615+i*150,-20]],snow);
   g.restore();
   if(read().frost)snowVillage();
   else if(read().net)seascape(place==='moon');
   else for(let j=0;j<2;j++){
     g.save();if(j){g.translate(W,0);g.scale(-1,1);}
     if(place==='park'){
     cloud(60,119,1.45,'#c2f3ff');cloud(92,123,1.25,'#f5ffff');
     cloud(349,145,.7,'#ffffff96');cloud(451,95,.3,'#ffffff94');
     cloud(176,236,.8,'#edfaff');cloud(318,311,1.32,'#dcfaff');
     for(let i=0;i<6;i++){
       const x=45+100*i,y=331+Math.sin(i*4)*29;
       ellipse(x,425,120,420-y+36,'#b5e5f6');cloud(x,y,.88,'#d2f7ff');
     }
     for(let i=0;i<7;i++){
       const x=32+i*89,y=365+Math.sin(i*7.8)*12;
       box(x-42,y-10,83,98,29,'#9cd5f2');cloud(x,y,.75,'#dcfbff');
     }
     for(let i=0;i<6;i++){
       const x=96+i*75,y=59+Math.sin(i*5)*20;
       gem(x,y,4+i%3,'#f7feff');
     }
     balloon(116,j?158:151,j?.57:.61,j?'#ffb65d':'#f68990');
     balloon(181,248,.32,'#b1a7e8');
     }else cloud(256,117,.61,'#fffffe78');
     // Festival bunting.
     const curve=x=>20+x*.34-x*x*.00155;
     g.beginPath();for(let x=0;x<=305;x+=2)g.lineTo(x,curve(x));g.strokeStyle='#5b9bb9';g.lineWidth=2;g.stroke();
     for(let x=8,i=0;x<290;x+=34,i++){
       const c=['#fff6dc','#ff978b','#ffdf5c','#66aafa'][i%4];
       path([[x,curve(x)],[x+25,curve(x+25)],[x+11,curve(x)+22]],c,'#ffffff8f',1.3);
     }
     g.restore();
   }
   if(place!=='park'&&!read().frost)scenery(place);
   // The crowd is drawn once into a cached layer.
   const rnd=i=>(Math.sin(i*54.734)*3452%1+1)%1;
   for(let r=0;r<2;r++){
     for(let i=0;i<=51;i++){
       const x=i*22+(r?9:0),y=394+34*r+27*Math.cos((x-550)*Math.PI/1000)+rnd(i)*8;
       const c=['#b9e7ff','#ffc8bf','#f9e3ac','#e1daf7','#c9efec','#fdfaff'][Math.floor(rnd(i+230*r)*6)];
       box(x-12,y-11,25,39,12,c,'#92cbe6',1.4);
       if(i%3===0){dot(x-7,y-9,5,c);dot(x+8,y-9,5,c);}
       for(const s of [-1,1])dot(x+s*4,y+2,1.6,'#6a91ae');
     }
   }
   for(const x of [95,261,826,966]){
     const y=407-Math.sin(x)*10;line([[x,y+8],[x-5,y-27]],'#8ab6d1',3);
     path([[x-5,y-27],[x+20,y-23],[x-3,y-12]],x<500?'#78b2ef':'#ff97ad');
   }
   box(0,447,W,30,6,'#83c8e8');box(0,448,W,6,0,'#c7f0fa');
   if(!read().net)for(let j=0;j<2;j++){
     g.save();if(j){g.translate(W,0);g.scale(-1,1);}
     const c=col[j],d=dark[j],p=j?'#ffd1da':'#c3edff';
     box(-12,157,69,250,7,d);box(0,165,52,229,2,p);
     g.save();g.clip();
     for(let k=80;k<510;k+=22){
       line([[0,k],[68,k+68]],'#ffffffcd',3);line([[0,k],[68,k-68]],'#ffffffcd',3);
     }
     g.restore();
     box(-10,143,78,22,10,d,ink,3);box(-10,143,78,12,6,c);
     box(-10,400,78,70,10,d,ink,3);box(-10,399,78,16,8,c);
     for(let i=0;i<5;i++)box(4+13*i,145,6,14,2,snow);
     box(0,414,58,45,5,c);if(j)dot(29,437,10,snow);else gem(29,437,14,snow,4,null,1,.69);
     g.setLineDash([5,8]);line([[57,172],[57,393]],d,3);g.setLineDash([]);
     for(let y=232;y<=324;y+=46)path([[39,y-13],[24,y],[39,y+13],[30,y+13],[15,y],[30,y-13]],d);
     g.restore();
   }
   box(0,F,W,86,0,grad(464,550,'#9bcfe6','#58a5e2'));
   for(let x=0;x<1200;x+=51)dot(x,532+Math.sin(x)*8,35,'#c7effb');
   for(let x=0;x<1200;x+=67)dot(x,556+Math.sin(x)*8,38,'#e6faff');
 }
 function floor(m,t){
   for(let k=-1;k<=7;k++){
     const x=center(k),q=m.pads[k],dy=q?5:0,y=F+dy;
     const d=q?dark[q.owner]:'#79b9db',c=q?'#fff2a9':'#f9feff';
     box(x-68,y+2,136,45,19,'#87c9e9',d,2);
     box(x-68,y,136,37,16,c,d,2.3);
     ellipse(x-38,y+24,22,17,c);ellipse(x+28,y+23,26,16,c);
     box(x-55,y+3,110,4,2,q?gold:'#dcf9ff');
     if(q){
       const remain=H.clamp((q.until-m.tick)/H.LIFE,0,1);
       box(x-60,y-6,120,8,4,ink);box(x-59,y-5,118*remain,6,3,gold);
       box(x-55,y+7,43,23,8,d);
       label(name(q.owner),x-33,y+19,14,snow,null);
       for(const dx of [0,24,48]){
         const Y=y+21+Math.sin(t*.017)*3;
         line([[x+dx-8,Y+3],[x+dx,Y-5],[x+dx+8,Y+3]],ink,5);
       }
       for(const dx of [-51,53])gem(x+dx,y-19+Math.cos(t*.01)*5,7,gold,4,ink,1);
     }else if(k>=0&&k<7){
       for(let j=-1;j<2;j++)dot(x+11*j,y+21,j?2.3:3.3,'#b8dff1');
     }
   }
 }
 function token(kind,x,y,s){
   g.save();g.translate(x,y);g.scale(s,s);
   const wing=kind==='wing',edge=wing?'#03765c':'#be392a';
   box(-22,-20,44,44,13,edge,ink,3);
   box(-22,-23,44,41,13,wing?'#15cd8c':'#ff8535',ink,2.5);
   box(-18,-19,36,33,10,null,'#ffffff88',2);
   if(wing){
     for(const a of [-11,0])path([[a-3,-13],[a+6,-13],[a+15,-2],[a+6,9],[a-3,9],[a+6,-2]],snow,edge,1.8);
   }else path([[-3,-17],[12,-17],[3,-5],[13,-5],[-7,14],[-3,1],[-13,1]],'#fff1a2',edge,2);
   g.restore();
 }
 function terrain(m){
   const tower=m.opts.arena==='tower';
   for(const q of m.ledges){
     if(m.frost&&q.k>=9)continue;
     if(m.net){routeShelf(q,m);continue;}
     const {x,y,w}=q,left=x-w/2,pad=m.pads[q.k],edge=tower?'#4e387e':'#14586b';
     if(tower){
       for(const s of [-1,1]){
         const a=x+s*64;
         line([[a,288],[a,446]],'#5a479d66',8);
         line([[a,288],[a,446]],'#ffeecaab',3);
         dot(a,288,6,snow,edge,2);
       }
       box(x-53,y+14,106,12,6,'#7762b8',edge,2);
     }else{
       path([[left+12,y+11],[left+35,y+29],[x+23,y+33],[x+59,y+12]],'#5699a3',edge,2);
       for(const a of [-41,31])line([[x+a,y+17],[x+a,y+31]],'#3c916b',5);
     }
     box(left,y,w,20,10,tower?'#9662cd':'#37b592',edge,3);
     box(left,y,w,11,6,pad?gold:tower?'#ffcd75':'#bdffb1',edge,2);
     for(const a of [-1,1])dot(x+a*(w/2-12),y+10,4.5,snow,edge,1.6);
     if(pad){
       const remaining=H.clamp((pad.until-m.tick)/H.LIFE,0,1);
       box(left,y-5,w*remaining,6,3,gold,ink,1.5);
       box(x-38,y+4,76,24,9,dark[pad.owner],snow,2);label(name(pad.owner)+' ⇈',x,y+17,16,snow,null);
     }else if(tower){
       const dx=x<550?-61:61;
       g.save();g.translate(dx,0);
       dot(x,y+12,16,edge,snow,2);
       const sign=q.dy>0?1:-1;
       for(const a of [-5,4])line([[x-8,y+12+a-3*sign],[x,y+12+a+3*sign],[x+8,y+12+a-3*sign]],gold,4);
       g.restore();
     }else{
       for(const a of [-12,0,12])dot(x+a,y+14,3,edge);
     }
   }
   const f=m.flow;
   if(!f)return;
   for(const x of [355,745]){
     const c=f.sign<0?'#02699b':'#ae3653';
     const preview=f.warning||m.phase==='ready';
     const live=f.active;
     g.save();
     g.globalAlpha=live?.88:preview?.48:.26;
     box(x-116,80,232,332,60,grad(80,412,c+'33',c+'08'));
     for(const dx of [-101,101]){
       g.setLineDash([6,11]);line([[x+dx,140],[x+dx,375]],c,3);g.setLineDash([]);
     }
     if(live||preview){
       for(let i=0;i<3;i++){
         const off=live&&!reduce.matches?f.sign*(m.tick*2.4%76):0;
         const y=150+((i*76+off+228)%228);
         for(const j of [-52,52]){
           const pts=[[x+j-17,y-6*f.sign],[x+j,y+7*f.sign],[x+j+17,y-6*f.sign]];
           line(pts,snow,12);line(pts,c,7);
         }
       }
     }
     g.restore();
     box(x-45,92,90,36,18,snow,c,3);
     if(live||preview){
       for(const dx of [-15,0,15])line([[x+dx-6,110-4*f.sign],[x+dx,110+4*f.sign],[x+dx+6,110-4*f.sign]],c,5);
     if(f.warning){box(x-41,129,82,7,3,snow);box(x-41,129,82*(m.tick%420-120)/90,7,3,c);}
     if(live)for(const dx of [-30,30])dot(x+dx,110,3,c);
     }else for(const dx of [-13,0,13])dot(x+dx,110,4,c);
   }
 }
 // The shared gold opening and its forecast intentionally have different fills,
 // outlines, labels and motion. Side rails are continuous, without team goals.
 function rink(){
   for(const s of [-1,1]){
     g.save();g.translate(s>0?W:0,0);g.scale(-s,1);
     box(-18,0,54,468,13,'#314e96',ink,4);
     box(19,1,15,464,7,'#7ae2fc',ink,3);
     for(let j=0;j<6;j++){
       const y=10+j*76;
       box(-16,y,35,67,9,grad(y,y+67,'#fafaff','#97ace5'),ink,3);
       line([[3,y+22],[11,y+33],[3,y+44]],'#4460a4',5);
       dot(26,y+33,3,snow);
     }
     g.restore();
   }
 }
 function ring(m,t){
   const z=m.orbit,q=z.now,{R,WARN}=H.Ring,{x,y}=q,pi=Math.PI;
   const shift=H.clamp(1-(m.tick-q.at)/25,0,1);
   if(z.next){
     const n=z.next,d=n.at-m.tick;
     g.save();g.translate(n.x,n.y);
     dot(0,0,R,'#55368255',snow,6);
     g.setLineDash([11,10]);g.lineDashOffset=-t*.012;
     dot(0,0,R,null,'#6839bf',8);
     g.setLineDash([]);
     arc(0,0,R-10,-pi/2,-pi/2+pi*2*d/WARN,'#ffeaff',5);
     box(-49,-30,98,60,19,'#47268e',snow,3);
     label(tr('forecast'),0,-13,17,'#e3d5ff',null);
     label((Math.ceil(d/6)/10).toFixed(1)+'s',0,12,25,snow,null);
     g.restore();
   }
   g.save();g.translate(x,y);
   if(shift&&m.tick&&!reduce.matches)dot(0,0,R+35-27*shift,null,'#ffffbc99',5);
   dot(0,4,R+8,'#643848',ink,5);
   dot(0,0,R+4,grad(-R,R,'#fff79b','#ee7908'),ink,4);
   dot(0,0,R-6,grad(-R,R,'#271c62','#7c43b2'),'#ffe348',6);
   dot(0,0,R-9,null,'#8a391a',3);
   arc(0,0,R-1,pi*1.07,pi*1.85,'#fffef1',4);
   g.save();g.rotate(t*.0011);g.setLineDash([10,13]);
   dot(0,0,R-17,null,'#bda2ff99',2.6);g.restore();
   for(let i=0;i<4;i++){
     const a=i*pi*.5;
     gem((R+2)*Math.cos(a),(R+2)*Math.sin(a),i===3?13:9,snow,4,'#aa541f',2,.52);
   }
   gem(0,-21,14,gold,5,snow,2,.59);
   label(tr('ring'),0,11,tr('ring')==='골'?31:22,snow,'#392475',5);
   for(let i of [-1,1]){
     g.save();g.scale(i,1);
     const px=R+23+Math.sin(t*.006)*3;
     line([[px+8,-9],[px,0],[px+8,9]],ink,10);
     line([[px+8,-9],[px,0],[px+8,9]],gold,5);
     g.restore();
   }
   g.restore();
 }
 function guards(m){
   const q=m.orbit.now,{ARC,R}=H.Ring;
   for(const w of m.shields){
     if(!w)continue;
     // Offset the two luminous traces by a few pixels so coincident guards
     // remain visible. Their physical contact radius is identical on both teams.
     const i=w.team,a=w.angle,r=R+4+(m.shields[1-i]?(i?7:-5):0);
     const from=a-ARC,to=a+ARC,flash=w.flash>0;
     const c=flash?snow:i?'#ff335d':'#18aeff';
     g.save();g.translate(q.x,q.y);
     arc(0,0,r,from,to,ink,16);arc(0,0,r,from,to,c,11);
     arc(0,0,r-2,from,to,i?'#ffd3db':'#d0fbff',3);
     for(const angle of [from,to])dot(Math.cos(angle)*r,Math.sin(angle)*r,7,c,ink,3);
     if(flash)arc(0,0,r+17-w.flash*.7,from,to,'#fff8bd',4);
     // The two team signs are the same shapes used in the HUD and on the ball.
     const a2=a+(m.shields[1-i]?(i?.36:-.36):0);
     const x=Math.cos(a2)*(r+15),y=Math.sin(a2)*(r+15);
     dot(x,y,16,dark[i],snow,2.5);
     label(Math.ceil((w.until-m.tick)/60),x,y+1,19,snow,null);
     g.restore();
   }
 }
 function ringStrip(m){
   if(m.phase!=='play'||m.freeze)return;
   const z=m.orbit,q=z.now;
   let labelText='',color=snow,bg=ink;
   if(z.next){
     const n=z.next;
     labelText=tr('forecast')+'  '+(n.x===550?tr('gateNow'):tr(n.x<550?'west':'east')+' '+tr(n.band))+'  '+(Math.ceil((n.at-m.tick)/6)/10).toFixed(1)+'s';
     bg='#4f2586';
   }else if(m.tick-q.at<47&&q.i>0){labelText=tr('shift')+'!';color=gold;}
   else if(m.tick<182)labelText=tr('ringHint');
   else if(m.drops.some(q=>!q.taken&&m.tick<q.at+50))labelText=tr('pickHint');
   else if(m.shields.some(w=>w?.flash)){labelText=tr('ringSave');color=gold;}
   else if(m.opts.special&&m.tick%480<235)labelText=tr('arcHint');
   if(!labelText)return;
   g.save();g.font='1000 21px "Arial Black","Malgun Gothic",Arial,sans-serif';
   const width=Math.min(630,g.measureText(labelText).width+43);
   box(550-width/2,507,width,38,17,bg,snow,2);
   label(labelText,550,527,21,color,null);g.restore();
 }
 function owner(m){
   const b=m.ball;
   if(b.last<0)return;
   const team=b.last%2,x=b.x,y=b.y,c=team?'#f4315a':'#008afa';
   dot(x,y,34,null,ink,10);dot(x,y,34,null,c,6);
   const ny=y<63?y+37:y-37;
   if(team)dot(x,ny,9,snow,dark[team],4);
   else path([[x,ny-11],[x+11,ny],[x,ny+11],[x-11,ny]],snow,dark[team],4);
 }
 function sky(m,t){
   if(m.orbit)rink();else if(m.net)routeNets(m,t);
   terrain(m);
   if(m.frost)ice(m,t);
   if(m.orbit)ring(m,t);
   if(m.opts.arena==='park'&&m.opts.map&&m.tick>2040){
     const f=H.clamp((m.tick-2040)/240,0,1);g.save();g.globalAlpha=f;
     box(0,0,W,F,0,grad(0,400,'#f98ac178','#ffd87126'));
     for(let i=0;i<11;i++)gem(70+i*94,85+Math.sin(i*11)*29,6+Math.sin(t*.003+i)*2,snow);
     g.restore();
   }
   for(const q of m.banks){
     const late=m.tick>=2160,side=q.x<550?300:800;
     const c=late?'#ab4788':'#5546b3',rim=late?'#ff92bf':'#ac8dfa';
     g.save();g.setLineDash([3,9]);line([[side-88,q.y],[side+88,q.y]],'#493b8d6b',4);g.setLineDash([]);
     for(const s of [-1,1])dot(side+s*88,q.y,4,snow,c,1.6);
     if(!q.active)g.globalAlpha=.38;
     g.translate(q.x,q.y);
     if(q.flash)dot(0,0,42+(9-q.flash)*1.3,null,snow,3);
     dot(0,3,38,c,ink,3);dot(0,-1,37,q.flash?snow:rim,ink,2);
     dot(0,-2,29,c,snow,2.5);
     g.save();g.rotate(t*.0008);g.setLineDash([7,11]);
     dot(0,0,33,null,snow,3);g.restore();
     cloud(0,6,.36,'#bcdaff');cloud(0,3,.36,snow);
     line([[-12,14],[0,20],[12,14]],gold,3);
     line([[-12,-13],[0,-19],[12,-13]],gold,3);
     if(!q.active){
       g.globalAlpha=1;arc(0,0,43,-Math.PI/2,-Math.PI/2+Math.PI*2*H.clamp((m.tick-600)/120,0,1),c,5);
     }
     if(m.tick>=2050&&m.tick<2270)for(const k of [48,58])line([[-11,k],[0,k+7],[11,k]],c,4);
     g.restore();
   }
   for(const q of m.drops)if(!q.taken){
     const pending=m.tick<q.at;
     g.save();g.translate(q.x,q.y);if(pending)g.globalAlpha=.38;
     if(m.opts.arena==='tower')dot(0,0,28,'#ffffffbb',snow,2);
     token(q.kind,0,0,1);
     g.globalAlpha=1;
     if(pending)arc(0,0,30,-Math.PI/2,-Math.PI/2+Math.PI*2*(60-q.at+m.tick)/60,ink,3);
     else{
       box(-21,29,42,6,3,ink);box(-20,30,40*(q.until-m.tick)/210,4,2,gold);
       gem(25,-20,7+Math.sin(t*.01)*2,snow);
     }
     g.restore();
   }
 }
 function rubberWalls(m){
   if(!m.opts.special)return;
   for(const q of m.shields){
     if(!q)continue;
     g.save();if(q.team){g.translate(W,0);g.scale(-1,1);}
     const {RUBBER}=H,edge=RUBBER.face,TOP=m.net?.top??H.TOP,LOW=m.net?.low??H.LOW;
     const hue=q.team?'#ff6198':'#39dcff',deep=q.team?'#ab2469':'#2844b6';
     const remain=Math.max(0,q.until-m.tick),f=q.flash/15;
     // Bow toward the net on impact, then spring forward. The outer posts
     // stay fixed at the ends of the actual collision segment.
     const curve=[];
     for(let y=TOP;y<=LOW+4;y+=4){
       const yy=Math.min(LOW,y);
       const amp=reduce.matches?0:Math.sin((1-f)*Math.PI*2.45)*f*32;
       const off=amp*Math.exp(-Math.pow((yy-q.at)/41,2))*Math.min(1,(yy-TOP)/15,(LOW-yy)/15);
       curve.push([edge-off,yy]);
     }
     box(3,TOP+7,edge-4,LOW-TOP-14,5,deep+'c9');
     for(let k=0;k<6;k++){
       const y=TOP+31+37*k;
       line([[18,y-9],[32,y],[18,y+9]],hue,6);
     }
     line(curve,ink,23);line(curve,deep,17);line(curve,f>.63?snow:hue,12);line(curve,snow,4);
     for(const y of [TOP,LOW]){dot(edge,y,15,deep,ink,3);dot(edge,y,10,hue,snow,3);}
     if(f&&!reduce.matches){
       for(const d of [-1,0,1])line([[edge+14,q.at+d*14],[edge+15+(1-f)*47,q.at+d*36]],snow,4*f);
     }
     if(m.net){
       // Keep the readout inside the defended mouth, clear of the gold route.
       box(-4,TOP+20,67,47,11,ink,snow,2);
       box(3,TOP+56,54*remain/RUBBER.duration,5,2,hue);
       if(q.team){g.translate(60,0);g.scale(-1,1);}
       label((Math.ceil(remain/6)/10).toFixed(1),30,TOP+39,24,snow,null);
       g.restore();continue;
     }
     box(7,TOP-60,96,39,16,ink,snow,2);
     box(10,TOP-18,90,8,4,ink);box(11,TOP-17,88*remain/RUBBER.duration,6,3,hue);
     if(q.team){g.translate(110,0);g.scale(-1,1);}
     label((Math.ceil(remain/6)/10).toFixed(1)+'s',55,TOP-39,25,snow,null);
     g.restore();
   }
 }
 function person(p,t,m){
   const i=p.i,c=col[i],d=dark[i],sg=p.face,run=Math.min(1,Math.abs(p.vx)/250);
   const bob=p.ground?Math.sin(t*.006+i)*1.6:0;
   const y=p.y+bob;
   if(p.power==='wing'&&!reduce.matches&&Math.abs(p.vx)>75){
     for(let j=0;j<3;j++)line([[p.x-22*sg,y-11+j*9],[p.x-sg*(56+j*9),y-11+j*9]],'#0dc587ac',5);
   }
   if(p.boost&&!reduce.matches){
     for(let j=1;j<5;j++){
       const dy=j*14,dx=Math.cos(t*.009+j)*17;
       gem(p.x+dx-p.vx*j*.02,y+23+dy,8-j,gold,4,'#c37922',1);
     }
   }
   if(p.boost)for(let j=1;j<=4;j++){
     const r=j*9;ellipse(p.x-p.vx*j*.014,y+r,28-4*j,12,col[i]+'55');
   }
   g.save();g.translate(p.x,y);g.scale(sg,1);
   if(p.land){g.translate(0,4);g.scale(1.1,.86);}else if(p.tap)g.scale(.92,1.08);
   g.rotate(p.ground?run*.09:Math.sin(p.vy*.002)*.16);
   const leg=p.ground?Math.sin(t/52)*run:1;
   for(const a of [-1,1]){
     ellipse(a*14,24+leg*a*4,12,8,d,ink,3);
     ellipse(a*15,22+leg*a*4,8,4,c);
   }
   path([[-20,3],[-44-run*8,4+leg*6],[-38,13],[-43,20],[-22,15]],gold,ink,3);
   if(i===0){
     for(const a of [-1,1]){
       g.save();g.translate(a*13,-24);g.rotate(a*.35-run*.21);
       box(-8,-26,16,33,8,c,ink,3);box(-4,-21,8,19,4,'#ffb9cc');g.restore();
     }
   }else if(i===1){
     for(const a of [-1,1]){
       path([[a*6,-23],[a*23,-40],[a*28,-11]],c,ink,3.5);
       path([[a*13,-24],[a*22,-32],[a*23,-18]],'#ffd7c8');
     }
   }else if(i===2){
     for(const a of [-1,1]){dot(a*20,-23,12,c,ink,3);dot(a*20,-23,7,'#9dfff0');}
   }else{
     for(const a of [-1,1]){
       ellipse(a*25,-10,11,21,d,ink,3);
       path([[a*14,-24],[a*12,-36],[a*3,-30]],gold,ink,2.4);
     }
   }
   ellipse(0,0,32,30,d,ink,3.6);ellipse(0,-3,30,26,c);
   ellipse(5,2,24,20,snow,ink,2.4);
   ellipse(-13,-19,5,2.6,'#ffffffaf');
   for(const a of [-1,1]){
     const x=7+a*10;
     if(p.hit)line([[x-3,-6],[x+2,-2],[x-3,1]],ink,3);
     else{ellipse(x,-2,3.8,6,ink);dot(x+1,-4,1.3,snow);}
     ellipse(6+a*16,6,4.7,2.7,'#ff9a97');
   }
   if(p.jump)ellipse(8,8,3,4,ink);else arc(8,5,4,.05,Math.PI-.05,ink,2.1);
   box(-18,18,37,8,4,gold,ink,2);gem(3,22,7,gold,5,ink,1.3);
   for(const a of [-1,1])ellipse(a*26,13-(p.jump?11:leg*a*4),7,9,c,ink,2.5);
   if(m.frost){
     // Winter scarves and ear warmers, different silhouettes for both teams.
     const accent=['#ff626a','#1db7ab','#ac74f2','#fa8065'][i];
     box(-24,16,48,11,5,accent,ink,2);
     for(const a of [-11,6])box(a,17,5,8,1,snow);
     dot(-27,-4,10,accent,ink,2.4);dot(-27,-4,5,snow);
     if(i%2){
       box(-21,-34,40,12,6,accent,ink,2);dot(-4,-36,7,snow,ink,2);
     }else{
       path([[-10,-27],[4,-42],[18,-28]],accent,ink,2);
       dot(4,-42,6,snow,ink,1.5);box(-11,-30,32,7,3,snow,ink,1.8);
     }
   }
   g.restore();
   const Y=Math.max(20,y-(i===0?67:57)),n=name(i),human=m.humans.includes(i);
   let X=p.x;
   // Move badges onto the outer side of a low ledge while running underneath.
   if(m.net&&p.ground&&p.deck<7){
     const q=m.ledges.find(q=>Math.abs(p.x-q.x)<q.w/2+5&&Math.abs(q.y-Y)<25);
     if(q&&m.phase==='ready')X+=p.x<W/2?-57:57;
   }
   for(const a of m.players)if(i!==a.i&&Math.abs(a.x-p.x)<66&&Math.abs(a.y-p.y)<39)X+=(a.x===p.x?i<a.i:a.x>p.x)?-27:27;
   if(p.power){
     const cx=X+(X>W-155?-47:47);
     token(p.power,cx,Y,.56);
     arc(cx,Y,17,-Math.PI/2,-Math.PI/2+Math.PI*2*(p.expires-m.tick)/H.DURATION[p.power],ink,3.5);
   }
   if(Math.abs(Y-133)<36&&m.phase==='ready')return;
   box(X-31,Y-13,62,26,11,human?ink:d,snow,2);
   if(i%2)dot(X-19,Y,5,human?c:snow);else path([[X-19,Y-6],[X-13,Y],[X-19,Y+6],[X-25,Y]],human?c:snow);
   label(n,X+6,Y+1,15,snow,null);
   if(m.opts.special&&p.meter){
     const uses=Math.floor(p.meter/H.RUBBER.cost);
     if(uses){
       const w=uses<10?38:uses<100?46:54;
       box(X-w/2,Y-29,w,18,8,gold,ink,1.6);
       label('×'+uses,X,Y-19,15,ink,null);
     }else for(let k=0;k<3;k++)dot(X-13+13*k,Y-14,5,k<p.meter?gold:ink,ink,1.6);
   }
   path([[X-5,Y+12],[X+5,Y+12],[X,Y+18]],ink);
 }
 function ball(b,t,ready){
   const y=b.y+(ready?Math.sin(t*.005)*4:0);
   g.save();g.translate(b.x,y);g.rotate(Math.sin(t*.006)*.08+H.clamp(b.vx*.00035,-.29,.29));
   gem(0,0,32,snow,5,snow,5,.63);gem(0,0,31,'#ffab21',5,'#522e39',3.2,.59);
   gem(0,-3,27,'#ffe947',5,null,1,.57);
   for(const a of [-1,1]){ellipse(a*7,-2,2.65,4.5,ink);ellipse(a*11,4,3.5,2,'#ff9869');}
   arc(0,2,3,.1,Math.PI-.1,ink,2);dot(-3,-16,2.8,snow);
   g.restore();
 }
 function effects(e){
   if(e.type==='rubber'||e.type==='redirect'||e.type==='crack'&&!e.pierce)trail=[];
   if(e.type==='crack'||e.type==='smash'){
     if(e.type==='crack'){
       const k=e.x<550?0:6;
       flags=flags.filter(f=>f.k!==k);
       flags.push({k,x:center(k),age:0,text:tr(e.pierce?'shatter':'open')});
     }
     if(!reduce.matches)for(let i=0;i<(e.type==='crack'?20:9);i++){
       const a=i*2.4,s=105+i%5*38;
       puffs.push({x:e.x,y:e.y+(e.type==='crack'?32:0),dx:s*Math.cos(a),dy:s*Math.sin(a)-100,age:0,life:.42,
         shape:2,c:e.pierce?i%2?'#ff752b':gold:['#83faff',snow,'#688afc'][i%3]});
     }
     return;
   }
   if(e.type==='serve'||e.type==='end'){trail=[];flags=[];puffs=[];return;}
   const isGoal=e.type==='goal',isHit=e.type==='hit';
   if(e.type==='pickup'){
     const k=tile(e.x);flags=flags.filter(p=>p.k!==k);
     flags.push({...e,x:center(k),k,text:name(e.id)+' '+tr(read().frost&&e.kind==='shot'?'shotIce':e.kind)+'!',age:0});
   }
   if(['assist','steal','starPad'].includes(e.type)){
     flags=flags.filter(p=>p.k!==e.k);flags.push({...e,text:tr(e.type),age:0});
   }
   if(reduce.matches||!['assist','steal','starPad','goal','hit','land','redirect','bank','pickup','burst'].includes(e.type))return;
   const n=isGoal?52:isHit?9:6;
   for(let i=0;i<n;i++){
     const a=i*2.399+.4,r=(i*37%100)+84;
     const x=isGoal&&!read().orbit?(e.team?45:W-45):e.x;
     puffs.push({x,y:e.type==='land'?e.y+R:e.y,dx:isGoal?(read().orbit?Math.cos(a):e.team?1:-1)*(r*3):Math.cos(a)*r,
       dy:isGoal?Math.sin(a)*330-145:Math.sin(a)*r-80,age:0,life:isGoal?.64:.33,
       shape:isGoal?2:e.type==='land'?0:1,c:isGoal?[gold,snow,col[e.team],col[e.team+2]][i%4]:i%2?snow:gold});
   }
 }
 function clear(){trail=[];flags=[];puffs=[];age=0;}
 function paint(time,dt){
   if(!bg)return;
   const m=read(),b=m.ball,t=reduce.matches?0:time;
   age+=dt;g=ctx;g.resetTransform();g.drawImage(bg,0,0);g.setTransform(scale,0,0,scale,0,0);g.lineCap=g.lineJoin='round';
   sky(m,t);floor(m,t);if(!m.orbit)rubberWalls(m);
   for(const p of m.players)ellipse(p.x,m.ledge(p)?.y??F,29-(F-p.y)*.05,5,'#40589150');
   ellipse(b.x,F-1,14,3.5,'#7155685c');
   if(m.phase==='play'&&dt&&!m.freeze&&!reduce.matches){
     trail.push({x:b.x,y:b.y});if(trail.length>10)trail.shift();
   }
   for(let i=0;i<trail.length;i++){
     const a=trail[i];dot(a.x,a.y,3+i*1.65,m.orbit&&b.last>=0?col[b.last%2]:b.streak?'#ff7d41c9':i%2?'#fffff585':'#ffdc5c85');
   }
   for(const p of [...m.players].sort((a,b)=>Number(m.humans.includes(a.i))-Number(m.humans.includes(b.i))))person(p,t,m);
   if(m.orbit)guards(m);
   for(const p of puffs){
     p.age+=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=400*dt;
     g.globalAlpha=H.clamp(1-p.age/p.life,0,1);
     if(p.shape===2){g.save();g.translate(p.x,p.y);g.rotate(p.age*6);box(-4,-9,8,18,2,p.c);g.restore();}
     else if(p.shape)gem(p.x,p.y,8,p.c);else dot(p.x,p.y,7,snow);
   }
   puffs=puffs.filter(p=>p.age<p.life);g.globalAlpha=1;
   for(const p of flags){
     p.age+=dt;g.globalAlpha=H.clamp((.7-p.age)*4,0,1);
     const y=F+61+(reduce.matches?0:3*Math.cos(p.age*9));
     if((m.orbit||m.net&&m.tick>=2580&&m.tick<2840)&&Math.abs(p.x-550)<272)continue;
     box(p.x-62,y-16,124,31,14,ink,snow,2);
     label(p.text,p.x,y+1,17,gold,null);
   }
   flags=flags.filter(p=>p.age<.7);g.globalAlpha=1;
   if(!m.orbit&&m.net&&m.tick>=2580&&m.tick<2840&&!m.freeze){
     box(365,510,370,36,15,ink,gold,2);
     label(tr(m.tick<2700?'soon':'wide'),550,529,21,gold,null);
   }
   if(m.frost){
     if(m.orbit)ringStrip(m);else frostPrompt(m);
     if(!m.freeze&&m.frost.drill>m.tick){
       const a=Math.atan2(b.vy,b.vx);
       for(const d of [-.36,.36]){
         const tip=[b.x-80*Math.cos(a+d*.3),b.y-80*Math.sin(a+d*.3)];
         line([[b.x-32*Math.cos(a+d),b.y-32*Math.sin(a+d)],tip],'#ff6526',8);
         line([[b.x-32*Math.cos(a+d),b.y-32*Math.sin(a+d)],tip],'#fff8a4',3);
       }
       dot(b.x,b.y,34,null,'#c44219',6);dot(b.x,b.y,34,null,gold,3);
     }
   }
   if(m.orbit&&!m.freeze)owner(m);
   if(!m.freeze)ball(b,t,m.phase==='ready');
   if(m.freeze&&m.phase!=='end'){
     const i=m.lastGoal.team;
     g.save();g.translate(550,242);g.rotate(-.07);
     label(tr(i?'redGoal':'blueGoal'),0,4,66,snow,dark[i],14);
     if(m.orbit){
       const l=m.lastGoal;
       const tag=l.steal?'counterHint':l.assist?'passHint':l.wall?'bypass':l.ice?'iceGoal':l.banked?'bankGoal':null;
       box(-142,53,284,44,21,ink,gold,3);
       label(name(l.last)+'  +1'+(tag?'   '+tr(tag):''),0,76,23,gold,null);
     }else if(m.net&&(m.lastGoal.breach||m.lastGoal.route!=='main')){
       box(-124,53,248,44,21,ink,gold,3);
       label(tr(m.lastGoal.pierced?'blastGoal':m.lastGoal.breach?'laneGoal':m.lastGoal.bypass?'bypass':m.lastGoal.route),0,76,25,gold,null);
     }
     g.restore();
   }
 }
 function resize(){
   const b=canvas.getBoundingClientRect();
   scale=Math.min(2,Math.max(.75,devicePixelRatio*b.width/W));
   canvas.width=Math.round(W*scale);canvas.height=Math.round(550*scale);
   bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;
   g=bg.getContext('2d');g.scale(scale,scale);g.lineJoin=g.lineCap='round';background();
   paint(performance.now(),0);
 }
 return {resize,paint,effects,clear};
}
