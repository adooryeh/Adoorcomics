/* Particle Life: six species printed in two inks, one 6×6 table of who is drawn to whom. No creature is drawn; they emerge. */
{
const fig=document.querySelector('.life'),cv=fig.querySelector('canvas'),g=cv.getContext('2d'),q=s=>fig.querySelector(s);
const INK=['#c4301a','#0d4540','#c4301a','#0d4540','#c4301a','#0d4540'],K=INK.length,B=.3,DT=.016,DAMP=Math.pow(.5,DT/.04);
let W=0,H=0,R=44,n=0,x,y,vx,vy,c,A,run=!matchMedia('(prefers-reduced-motion:reduce)').matches,seen=false,raf=0,hold=0,pt=null,logo=null;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* each ink likes itself, chases one or two others and flees the rest */
const rules=s=>{const r=rng(s);A=new Float32Array(K*K);for(let i=0;i<K;i++)for(let j=0;j<K;j++)A[i*K+j]=i===j?.25+r()*.65:r()*1.7-.85};
const count=()=>Math.round(Math.min(W<500?1800:3000,W*H/(W<500?1:1.7)/(190-130*+q('input').value)));
function seed(fromLogo){
 n=count();x=new Float32Array(n);y=new Float32Array(n);vx=new Float32Array(n);vy=new Float32Array(n);c=new Uint8Array(n);let pts=null;
 if(fromLogo&&logo){const k=document.createElement('canvas'),w=k.width=Math.round(W*.86),h=k.height=Math.round(w*logo.naturalHeight/logo.naturalWidth),z=k.getContext('2d');z.drawImage(logo,0,0,w,h);
  try{const d=z.getImageData(0,0,w,h).data;pts=[];for(let i=0;i<w*h;i++)if(d[i*4+3]>128)pts.push(i);pts=pts.length?pts.map(i=>[(W-w)/2+i%w,(H-h)/2+(i/w|0)]):null}catch(e){pts=null}}
 for(let i=0;i<n;i++){c[i]=i%K;if(pts){const p=pts[Math.random()*pts.length|0];x[i]=p[0];y[i]=p[1]}else{x[i]=Math.random()*W;y[i]=Math.random()*H}}
 hold=pts?55:0;draw();
}
function step(){
 const cw=Math.max(3,W/R|0),ch=Math.max(3,H/R|0),sx=cw/W,sy=ch/H,head=new Int32Array(cw*ch).fill(-1),next=new Int32Array(n);
 for(let i=0;i<n;i++){const k=Math.min(cw-1,x[i]*sx|0)+cw*Math.min(ch-1,y[i]*sy|0);next[i]=head[k];head[k]=i}
 for(let i=0;i<n;i++){let fx=0,fy=0;const xi=x[i],yi=y[i],row=c[i]*K,a=Math.min(cw-1,xi*sx|0),b=Math.min(ch-1,yi*sy|0);
  for(let m=-1;m<2;m++)for(let l=-1;l<2;l++)for(let j=head[(a+l+cw)%cw+cw*((b+m+ch)%ch)];j>=0;j=next[j]){if(j===i)continue;
   let dx=x[j]-xi,dy=y[j]-yi;if(dx>W/2)dx-=W;else if(dx<-W/2)dx+=W;if(dy>H/2)dy-=H;else if(dy<-H/2)dy+=H;
   const d2=dx*dx+dy*dy;if(d2>=R*R||d2<1e-6)continue;const d=Math.sqrt(d2),r=d/R,f=r<B?3.2*(r/B-1):A[row+c[j]]*(1-Math.abs(2*r-1-B)/(1-B));fx+=dx/d*f;fy+=dy/d*f}
  if(pt){const dx=xi-pt[0],dy=yi-pt[1],d=Math.hypot(dx,dy);if(d<80&&d>.1){const f=14*(1-d/80);fx+=dx/d*f;fy+=dy/d*f}}
  vx[i]=vx[i]*DAMP+fx*R*9*DT;vy[i]=vy[i]*DAMP+fy*R*9*DT}
 for(let i=0;i<n;i++){x[i]=((x[i]+vx[i]*DT)%W+W)%W;y[i]=((y[i]+vy[i]*DT)%H+H)%H}
}
function draw(){
 g.globalCompositeOperation='source-over';g.fillStyle='#f3e6c4';g.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';
 const r=W<500?2.3:3.1;for(let k=0;k<K;k++){g.fillStyle=INK[k];g.beginPath();for(let i=k;i<n;i+=K){g.moveTo(x[i]+r,y[i]);g.arc(x[i],y[i],r,0,7)}g.fill()}
}
const loop=()=>{raf=0;if(!run||!seen||document.hidden)return;if(hold>0)hold--;else step();draw();raf=requestAnimationFrame(loop)};
const go=()=>{if(!raf)raf=requestAnimationFrame(loop)};
const play=v=>{run=v;q('.pl').textContent=v?'暫停':'播放';go()};
function fit(){const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w||w===W&&h===H)return;const ow=W,oh=H;W=w;H=h;R=w<500?38:52;cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);
 if(!ow)seed(true);else{for(let i=0;i<n;i++){x[i]=Math.min(W-.01,x[i]*W/ow);y[i]=Math.min(H-.01,y[i]*H/oh)}draw()}}
rules(+fig.dataset.seed);
q('.nw').addEventListener('click',()=>{rules(Math.random()*1e9|0);play(true)});
q('.lg').addEventListener('click',()=>{seed(true);go()});
q('.pl').addEventListener('click',()=>play(!run));
q('input').addEventListener('change',()=>{seed(false);go()});
const mv=e=>{const b=cv.getBoundingClientRect();pt=[e.clientX-b.left,e.clientY-b.top]};
cv.addEventListener('pointerdown',mv);cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||pt)mv(e)});for(const k of['pointerup','pointerleave','pointercancel'])cv.addEventListener(k,()=>pt=null);
document.addEventListener('visibilitychange',go);
const start=()=>{new ResizeObserver(fit).observe(cv);fit();play(run);new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;go()}).observe(cv)};
const im=new Image;im.onload=()=>{logo=im;start()};im.onerror=start;im.src='logo.png';
}
