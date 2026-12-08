/* The two exhibition posters, barely alive: five birds cross the sky, the sawmill chimney smokes over the title.
   Units are poster pixels (1132 wide, 1080 wide). Runs only while on screen. */
{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function run(cv,U,make){const g=cv.getContext('2d');let W=0,Q=0,m=make(),seen=false,raf=0,t0=0;
 const draw=()=>{const k=cv.width/U;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,0,0);m.draw(g,cv.height/k)};
 const loop=t=>{raf=0;if(!seen||document.hidden||still)return;if(t-t0>14){t0=t;m.step();draw()}raf=requestAnimationFrame(loop)},go=()=>{if(!raf&&W)raf=requestAnimationFrame(loop)};
 const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||w===W&&h===Q)return;W=w;Q=h;const d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;draw();go()};
 new ResizeObserver(fit).observe(cv);new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;go()}).observe(cv);const wake=()=>{cancelAnimationFrame(raf);raf=0;fit();const b=cv.getBoundingClientRect();seen=b.width>0&&b.bottom>0&&b.top<innerHeight;go()};
 document.addEventListener('visibilitychange',wake);addEventListener('pageshow',wake);addEventListener('load',wake);/* start again if the browser dropped the animation */setInterval(()=>{if(!still&&!document.hidden&&performance.now()-t0>900)wake()},1000)}

const birds=document.querySelector('.birds'),smoke=document.querySelector('.smoke');
if(birds)run(birds,1132,()=>{let t,dir=-1,x,y,v,B,rest;
 const set=()=>{dir=-dir;t=0;rest=100+Math.random()*140;v=2+Math.random()*.5;y=205+Math.random()*70;x=dir>0?-60:1192;B=[0,1,2,3,4].map(i=>({dx:-i*(50+Math.random()*26),dy:(i%2?-1:1)*i*13+(Math.random()-.5)*26,p:Math.random()*6,q:Math.random()*6,z:.85+Math.random()*.4}))};
 const out=()=>dir>0?x-340>1192:x+340<-60;set();for(let i=0;i<(still?330:150);i++){t++;x+=dir*v}
 return{step(){if(out()){if(--rest<0)set();return}t++;x+=dir*v;for(const b of B){b.p+=.17+.03*b.z;b.dx+=Math.sin(t*.011+b.q)*.14}},
 draw(g){g.fillStyle='#1d1a16';for(const b of B){const X=x+dir*b.dx,Y=y+b.dy+Math.sin(t*.013+b.q)*13+Math.sin(t*.008)*16;if(X<-60||X>1192)continue;
   /* flap for a while, then glide */
   const gl=Math.min(1,Math.max(0,Math.sin(t*.018+b.q)*3-1.4)),f=Math.sin(b.p)*(1-gl)+.22*gl,l=25*b.z;
   g.save();g.translate(X,Y-f*3);g.scale(dir,1);g.rotate(Math.cos(t*.013+b.q)*.1-.04);
   for(const s of[-1,1]){const a=s*l,e=-l*(.12+f*.75);g.beginPath();g.moveTo(s*1.5,-2);g.quadraticCurveTo(a*.42,e*.75-l*.22,a,e);g.quadraticCurveTo(a*.5,e*.55-l*.02,s*-1,4);g.fill()}
   g.beginPath();g.ellipse(1,1,l*.26,l*.1,.1,0,7);g.fill();g.beginPath();g.moveTo(-l*.15,0);g.lineTo(-l*.5,-l*.05);g.lineTo(-l*.46,l*.13);g.fill();g.restore()}}}});

/* this canvas is larger than the poster (216 each side, 100 above), so the smoke can leave it */
if(smoke)run(smoke,1512,()=>{let P=[],t=0,K=[];
 /* soft ragged puffs in nine tones, iron grey to near white */
 for(let i=0;i<9;i++){const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d'),v=[186,238,212,246,200,226,84,108,140][i];for(let j=0;j<22;j++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*44,r=14+Math.random()*22,x=80+Math.cos(a)*d,y=80+Math.sin(a)*d,n=Math.round(v-d*Math.sin(a)*.35),s=g.createRadialGradient(x,y,0,x,y,r),q=o=>v<150?`rgba(${n-5},${n+1},${n+7},${o})`:`rgba(${n},${n},${n-1},${o})`;s.addColorStop(0,q(.5));s.addColorStop(.5,q(.3));s.addColorStop(1,q(0));g.fillStyle=s;g.fillRect(x-r,y-r,r*2,r*2)}K.push(c)}
 const L=440,step=()=>{t++;if(t%3===0)P.unshift({s:Math.sin(t*.0026+.5)+(Math.random()-.5)*.16>0?1:-1,x:540,y:119,r:6,l:0,k:K[Math.sin(t*.045)+Math.random()*.8>.65?6+Math.random()*3|0:Math.random()*6|0],m:44+Math.random()*56,q:Math.random()*6.28,h:16+Math.random()*64,w:.55+Math.random()*.8,a:Math.random()*6.28});
  /* the wind slowly changes sides; smoke already out keeps its own way, so none drifts back over the mouth */
  /* gusts: from almost still to a hard blow */
  const gust=.5+.5*Math.sin(t*.013+1.7*Math.sin(t*.0047)),wind=.95+2.3*gust*gust*gust;for(const o of P){o.l++;const u=o.l/L;o.x+=wind*o.s*o.w*Math.min(1,o.l/45)+Math.sin(o.q+o.l*.02)*.12*Math.min(1,o.l/60);o.y+=(o.h-Math.abs(o.x-540)*.09-o.y)*.018+Math.sin(o.q*2+o.l*.017)*.12;/* a thin thread at the mouth, opening out with distance */
   const e=Math.min(1,Math.hypot(o.x-540,(o.y-119)*.6)/200);o.r=Math.max(o.r,6+(o.m-6)*e*e*(3-2*e));o.a+=.004*Math.sin(o.q)}
  P=P.filter(o=>o.l<L)};
 for(let i=0;i<900;i++)step();
 return{step,draw(g,H){g.translate(216,100);for(const o of P){const u=o.l/L;g.globalAlpha=Math.min(1,o.l/10)*Math.min(1,(1-u)*1.2);g.save();g.translate(o.x,o.y);g.rotate(o.a);g.drawImage(o.k,-o.r*1.3,-o.r*1.3,o.r*2.6,o.r*2.6);g.restore()}
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';for(const e of[[0,-84,0,-8],[-216,0,-60,0],[1296,0,1140,0]]){const f=g.createLinearGradient(...e);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,'#000');g.fillStyle=f;g.fillRect(-216,-100,1512,H)}g.globalCompositeOperation='source-over'}}});
}
