/* Small generative studies. Each runs only while it is on screen. */
{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,PAPER='#f3e6c4',RED='#c4301a',PINE='#0d4540',INK='#1d1a16';
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
/* make(api) returns {reset, step, draw, down?}. api: g, W, H, pt */
function run(id,make){
 const fig=document.querySelector(`[data-g=${id}]`);if(!fig)return;const cv=fig.querySelector('canvas'),a={cv,g:cv.getContext('2d'),W:0,H:0,pt:null};let m=null,on=!still,seen=false,raf=0,t0=0;
 const p=fig.querySelector('.pl'),r=fig.querySelector('.rs');
 const loop=t=>{raf=0;if(!seen||document.hidden||!on)return;if(t-t0>14){t0=t;m.step();m.draw()}raf=requestAnimationFrame(loop)},go=()=>{if(!raf&&m)raf=requestAnimationFrame(loop)};
 const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||w===a.W&&h===a.H)return;const d=Math.min(2,devicePixelRatio||1);a.W=w;a.H=h;cv.width=w*d;cv.height=h*d;a.g.setTransform(d,0,0,d,0,0);if(!m)m=make(a);m.reset();if(still)for(let i=0;i<(m.warm||200);i++)m.step();m.draw();go()};
 const pos=e=>{const b=cv.getBoundingClientRect();a.pt=[e.clientX-b.left,e.clientY-b.top]};
 cv.addEventListener('pointerdown',e=>{pos(e);if(m&&m.down){m.down(a.pt);if(!on){on=true;if(p)p.textContent='暫停'}go()}});cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||a.pt)pos(e)});for(const k of['pointerup','pointerleave','pointercancel'])cv.addEventListener(k,e=>{if(k!=='pointerup'||e.pointerType!=='mouse')a.pt=null;if(m&&m.up)m.up()});
 if(p){p.textContent=on?'暫停':'播放';p.addEventListener('click',()=>{on=!on;p.textContent=on?'暫停':'播放';go()})}
 if(r)r.addEventListener('click',()=>{m.reset(true);m.draw();go()});
 document.addEventListener('visibilitychange',go);
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)fit();go()},{rootMargin:'60px'}).observe(cv);new ResizeObserver(()=>{if(seen)fit()}).observe(cv);
}

/* 1. tree rings */
run('ring',a=>{const N=240;let R,rings,knots,w,ph,hold,cx,cy,max,q,cur;
 const wob=(i,y)=>{const t=i/N*6.2832;return 1+.3*Math.sin(t+ph[0])+.16*Math.sin(2*t+ph[1]+y*.05)+.07*Math.sin(5*t+ph[2]+y*.11)+.04*Math.sin(9*t+ph[3]-y*.07)};
 const year=()=>{w=(q()<.12?.35:.7+q()*1.1)*max/62;cur=0;if(q()<.035)knots.push([q()*N,.35+q()*.4,0])};
 return{warm:900,reset(){q=rng(Math.random()*1e9|0);ph=[q()*6,q()*6,q()*6,q()*6];max=Math.min(a.W,a.H)*.45;cx=a.W/2;cy=a.H/2;R=new Float32Array(N).fill(1.5);rings=[];knots=[];hold=0;year()},
 down(p){const t=(Math.atan2(p[1]-cy,p[0]-cx)/6.2832*N+N)%N;this.k=[t,.9,1];knots.push(this.k)},up(){if(this.k)this.k[2]=0;this.k=null},
 step(){if(hold){if(++hold>260)this.reset();return}cur+=.14;const y=rings.length;let big=0;
  for(let i=0;i<N;i++){let g=wob(i,y);for(const k of knots){let d=Math.abs(i-k[0]);d=Math.min(d,N-d);g+=k[1]*Math.exp(-d*d/90)}R[i]+=w*.14*g;big=Math.max(big,R[i])}
  for(const k of knots)if(!k[2])k[1]*=.97;
  if(cur>=1){rings.push([R.slice(),w]);year()}if(big>=max*1.06)hold=1},
 draw(){const g=a.g,path=r=>{g.beginPath();for(let i=0;i<=N;i++){const t=i%N/N*6.2832,x=cx+Math.cos(t)*r[i%N],y=cy+Math.sin(t)*r[i%N];i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
  g.fillStyle=PAPER;g.fillRect(0,0,a.W,a.H);path(R);g.fillStyle='#e0b074';g.fill();g.lineWidth=hold?max*.045:3;g.strokeStyle='#4a2410';g.lineJoin='round';g.stroke();
  for(const[r,k]of rings){path(r);g.lineWidth=Math.max(.7,Math.min(2.2,k*.35));g.strokeStyle='#8a4415';g.globalAlpha=.85;g.stroke()}g.globalAlpha=1;
  if(hold){g.strokeStyle='#4a2410';g.lineWidth=1.2;g.beginPath();for(let i=0;i<9;i++){const t=ph[1]+i*.71,k=Math.floor((t%6.2832)/6.2832*N),l=R[k]*(.3+.5*((i*37%10)/10));g.moveTo(cx+Math.cos(t)*R[k]*.06,cy+Math.sin(t)*R[k]*.06);g.lineTo(cx+Math.cos(t+.02)*l,cy+Math.sin(t+.02)*l)}g.stroke()}
  g.fillStyle=INK;g.font='700 15px "Work Sans","Noto Sans TC",sans-serif';g.fillText(`樹齡 ${rings.length} 年`,16,28)}}});

/* 2. forest: fell the conifers, broadleaf second growth comes back. Six drawing styles */
/* four-colour screen: redraws a canvas as rotated cyan, magenta, yellow and black dots */
const screen4=()=>{const c=document.createElement('canvas'),x=c.getContext('webgl',{preserveDrawingBuffer:true});if(!x)return null;
 const P=x.createProgram();for(const[k,v]of[[x.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[x.FRAGMENT_SHADER,`precision highp float;uniform sampler2D s;uniform vec2 r;uniform float c;
 float ink(int n,vec3 q){float k=1.-max(q.r,max(q.g,q.b));float u=k*.55;if(n==3)return smoothstep(.35,1.,k);vec3 w=clamp((1.-q-u)/(1.-u),0.,1.);return n==0?w.r:n==1?w.g:w.b;}
 float dots(int n,float a){mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 f=gl_FragCoord.xy,g=m*f/c,o=floor(g);float v=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 e=o+vec2(i,j)+.5,w=(e*c)*m;float t=ink(n,texture2D(s,clamp(w/r,0.,1.)).rgb);if(t>.012)v=max(v,(sqrt(t)*.66-distance(g,e))*c+.5);}return clamp(v,0.,1.);}
 void main(){vec3 o=vec3(1.);o*=mix(vec3(1.),vec3(1.,.87,.05),dots(2,0.));o*=mix(vec3(1.),vec3(.95,.25,.55),dots(1,1.309));o*=mix(vec3(1.),vec3(.0,.64,.9),dots(0,.2618));o*=mix(vec3(1.),vec3(.14,.12,.13),dots(3,.7854));gl_FragColor=vec4(o,1.);}`]]){const h=x.createShader(k);x.shaderSource(h,v);x.compileShader(h);if(!x.getShaderParameter(h,x.COMPILE_STATUS)){console.warn(x.getShaderInfoLog(h));return null}x.attachShader(P,h)}
 x.linkProgram(P);x.useProgram(P);x.bindBuffer(x.ARRAY_BUFFER,x.createBuffer());x.bufferData(x.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),x.STATIC_DRAW);x.enableVertexAttribArray(0);x.bindAttribLocation(P,0,'p');x.linkProgram(P);x.useProgram(P);x.vertexAttribPointer(0,2,x.FLOAT,false,0,0);
 x.bindTexture(x.TEXTURE_2D,x.createTexture());for(const[k,v]of[[x.TEXTURE_MIN_FILTER,x.LINEAR],[x.TEXTURE_MAG_FILTER,x.LINEAR],[x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE],[x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE]])x.texParameteri(x.TEXTURE_2D,k,v);x.pixelStorei(x.UNPACK_FLIP_Y_WEBGL,true);
 const R=x.getUniformLocation(P,'r'),C=x.getUniformLocation(P,'c');
 return(src,w,h,cell)=>{if(x.isContextLost())return null;if(c.width!==w||c.height!==h){c.width=w;c.height=h}x.viewport(0,0,w,h);x.texImage2D(x.TEXTURE_2D,0,x.RGB,x.RGB,x.UNSIGNED_BYTE,src);x.uniform2f(R,w,h);x.uniform1f(C,cell);x.drawArrays(x.TRIANGLES,0,3);return c}};
run('tree',a=>{let T,S,q,gy,n,st='dot',scr,buf,bg,bgk;const fig=a.cv.closest('[data-g]'),row='row'in fig.dataset,size=fig.querySelector('input')||{value:.15,addEventListener(){}},lab=size.closest?size.closest('label'):{},WHITE='#fffdf4',TEAL='#5fa8a0';
 const add=(x,kind,d)=>T.push({x,kind,s:q()*1e9|0,age:-d,size:(kind?.36+q()*.2:.72+q()*.2),fall:0,va:0,dir:0,depth:q()});
 /* p: t trunk, a and b bough colours, o outline, v carved line */
 const conifer=(g,t,h,G,p)=>{const r=rng(t.s),H=h*G,w=h*.02*(.4+.6*G);if(p.t){g.fillStyle=p.t;g.beginPath();g.moveTo(-w,0);g.lineTo(0,-H);g.lineTo(w,0);if(p.o){g.strokeStyle=p.o;g.lineWidth=4;g.stroke()}g.fill()}const m=19;for(let i=0;i<m;i++){const u=.2+.79*i/m,gr=Math.min(1,Math.max(0,(G-u*.93)*9));for(const s of[-1,1]){const l=h*.17*Math.pow(1.03-u,.8)*(.6+r()*.65)*gr,y=-h*(u+(r()-.5)*.02),dr=.3+r()*.35,n=6,j=[r(),r(),r(),r(),r(),r()],c=(i+(s>0))%3?p.a:p.b;if(l<=0||!c)continue;g.fillStyle=c;g.beginPath();g.moveTo(0,y-h*.02*gr);g.quadraticCurveTo(s*l*.5,y,s*l,y+l*dr);for(let k=n-1;k>=0;k--){const f=k/n,b=y+l*dr*f*f;g.lineTo(s*l*(f+.06),b+h*(.016+.022*j[k])*gr);g.lineTo(s*l*f,b+h*.008*gr)}if(p.o){g.strokeStyle=p.o;g.lineWidth=2.4;g.stroke()}g.fill();
   if(p.v){g.strokeStyle=p.v;g.lineWidth=1.3;g.beginPath();for(let k=1;k<6;k++){const f=k/6.5,b=y+l*dr*f*f;g.moveTo(s*l*f,b);g.lineTo(s*l*(f+.07),b+h*.013*gr)}g.stroke()}}}};
 /* pen and ink: every bough is a branch line with hanging needle strokes */
 const pen=(g,t,h,G)=>{const r=rng(t.s),w=h*.013*(.4+.6*G),m=24;g.fillStyle=WHITE;g.beginPath();g.moveTo(-h*.1,-h*.2*G);g.lineTo(0,-h*G);g.lineTo(h*.1,-h*.2*G);g.lineTo(w,0);g.lineTo(-w,0);g.fill();g.strokeStyle=INK;g.lineCap='round';g.lineWidth=Math.max(.8,h*.0021);g.beginPath();for(const s of[-1,-.2,.35,.6,.8,1]){g.moveTo(s*w,0);g.lineTo(s*w*.15,-h*G*(s<-.5||s>.9?1:.86))}for(let k=0;k<9;k++){const y=-h*.2*G*r();g.moveTo(w*.1,y);g.lineTo(w,y-2)}
  for(let i=0;i<m;i++){const u=.19+.8*i/m,gr=Math.min(1,Math.max(0,(G-u*.93)*9));for(const s of[-1,1]){const l=h*.175*Math.pow(1.03-u,.8)*(.55+r()*.7)*gr,y=-h*(u+(r()-.5)*.03),dr=.25+r()*.4,j=r();if(l<=0)continue;g.moveTo(0,y);g.quadraticCurveTo(s*l*.5,y,s*l,y+l*dr);const n=Math.max(4,l/(h*.0085)|0);for(let k=0;k<n;k++){const f=(k+.4)/n,b=y+l*dr*f*f,z=h*(.014+.02*((k*7+i*3+j*9)%5)/5)*gr;g.moveTo(s*l*f,b);g.lineTo(s*(l*f+z*.35),b+z);if(s>0&&f<.75){g.moveTo(s*l*f+1.5,b+z*.3);g.lineTo(s*(l*f-z*.25),b+z*1.15)}}}}g.stroke()};
 const broad=(g,t,h,G,p)=>{const r=rng(t.s),L=[],seg=(x,y,an,l,d,bt)=>{const f=Math.min(1,Math.max(0,(G-bt)*5)),r1=r(),r2=r(),r3=r();if(f>0){const X=x+Math.sin(an)*l*f,Y=y-Math.cos(an)*l*f;if(p.t){g.strokeStyle=p.t;g.lineWidth=Math.max(.8,h*.004*d*d*.5);g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}if(d<3)L.push([X,Y,Math.max(1.4,h*.022*f*(.7+r2*.6)*(p.k||1)),r1]);if(d>0&&f>=1){seg(X,Y,an-.25-r1*.4,l*(.7+r2*.14),d-1,bt+.13);seg(X,Y,an+.25+r3*.4,l*(.7+r1*.14),d-1,bt+.13)}}};seg(0,0,(r()-.5)*.12,h*.27,6,0);
  for(const[X,Y,R,c]of L){const f=c<.16?p.b:p.a;if(f){g.fillStyle=f;g.beginPath();g.arc(X,Y,R,0,7);if(p.o){g.strokeStyle=p.o;g.lineWidth=2;g.stroke()}g.fill()}if(p.v){g.strokeStyle=p.v;g.lineWidth=p.w||1;g.beginPath();g.arc(X,Y,R*(p.r||.5),c*9+.4,c*9+3.6);g.stroke()}}};
 /* the trees from her own logo */
 const logo=new Image;if(!row)logo.src='logo.png';let mark=null,edge=null;const icon=(g,t,h,G)=>{if(!mark){if(!logo.naturalWidth)return;const tint=c=>{const k=document.createElement('canvas');k.width=1100;k.height=824;const x=k.getContext('2d');x.drawImage(logo,0,0);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,1100,824);return k};mark=tint(WHITE);edge=tint(TEAL)}const b=t.kind?[320,296,188,274]:[99,233,137,337],H=h*G*(t.kind?.95:.85),w=H*b[2]/b[3];for(let i=0;i<8;i++)g.drawImage(edge,...b,-w/2+Math.cos(i*.785)*2.6,-H+Math.sin(i*.785)*2.6,w,H);g.drawImage(mark,...b,-w/2,-H,w,H)};
 const flat=(a1,b1)=>[(g,t,h,G)=>conifer(g,t,h,G,a1),(g,t,h,G)=>broad(g,t,h,G,b1)];
 const lines=(g,c,f)=>{g.strokeStyle=c;g.lineCap='round';f(rng(7))};
 const X={
  row:{c:flat({t:'#3a2418',a:'#1d8562',b:'#4fae7c'},{t:'#3a2418',a:'#6db33f',b:'#e8402a',k:1.3}),s:['#a85a24','#f3c27a','#3a2418'],bg(g){g.fillStyle='#fff';g.fillRect(0,0,a.W,a.H);g.fillStyle='#f2cf86';g.fillRect(0,gy-a.H*.015,a.W,a.H)}},
  dot:{c:flat({t:'#3a2418',a:'#1d8562',b:'#4fae7c'},{t:'#3a2418',a:'#6db33f',b:'#e8402a'}),s:['#a85a24','#f3c27a','#3a2418'],bg(g){const f=g.createLinearGradient(0,0,0,gy);f.addColorStop(0,'#9fdcf2');f.addColorStop(1,'#fdf1c4');g.fillStyle=f;g.fillRect(0,0,a.W,a.H);g.fillStyle='#b9d88a';g.beginPath();g.moveTo(0,gy);for(let i=0;i<=40;i++)g.lineTo(a.W*i/40,gy-a.H*(.17+.07*Math.sin(i*.23+1)+.03*Math.sin(i*.61)));g.lineTo(a.W,gy);g.fill();g.fillStyle='#f2cf86';g.fillRect(0,gy-a.H*.02,a.W,a.H)}},
  ink:{c:[pen,(g,t,h,G)=>broad(g,t,h,G,{t:INK,a:WHITE,b:WHITE,v:INK,r:.95,w:1.1,k:1.25})],s:[WHITE,WHITE,INK],bg(g){g.fillStyle=WHITE;g.fillRect(0,0,a.W,a.H);lines(g,INK,r=>{g.lineWidth=.8;g.globalAlpha=.55;g.beginPath();const m=a.W/3.2;for(let i=0;i<m;i++){const x=a.W*i/m,y=gy-a.H*(.1+.045*Math.sin(i*.05)+.02*Math.sin(i*.19)),z=a.H*(.02+.05*r());g.moveTo(x,y-z*.5);g.lineTo(x+1.5-3*r(),y+z)}g.stroke();g.globalAlpha=1;g.beginPath();for(let i=0;i<a.W/4;i++){const x=a.W*r(),y=gy-a.H*.01+(a.H-gy)*r(),z=8+26*r();g.moveTo(x,y);g.lineTo(x+z,y+1-2*r())}g.stroke()})}},
  wood:{c:flat({t:INK,a:INK,b:INK,o:PAPER,v:PAPER},{t:INK,a:INK,b:RED,o:PAPER,v:PAPER,r:.45,k:1.3}),s:[INK,PAPER,INK],bg(g){g.fillStyle=INK;g.fillRect(0,0,a.W,a.H);lines(g,PAPER,r=>{for(let y=a.H*.03;y<gy;){const u=y/gy;g.lineWidth=.8+u*u*7;let x=-20*r();g.beginPath();while(x<a.W){const l=a.W*(.05+.22*r());g.moveTo(x,y+r()*1.6);g.quadraticCurveTo(x+l/2,y-2+4*r(),x+l,y+r()*1.6);x+=l+5+(1-u)*34*r()}g.stroke();y+=8+r()*2}g.lineWidth=2;g.beginPath();for(let i=0;i<a.W/7;i++){const x=a.W*r(),y=gy+4+(a.H-gy)*r(),z=10+34*r();g.moveTo(x,y);g.lineTo(x+z,y-2+4*r())}g.stroke()})}},
  duo:{two:1,c:flat({a:PINE,b:PINE},{t:PINE,a:'#2f7d6d',b:null}),d:flat({t:RED,a:null,b:RED},{t:null,a:null,b:RED,k:1.6}),s:[RED,PAPER,PINE],bg(g){g.fillStyle=PAPER;g.fillRect(0,0,a.W,a.H);g.fillStyle='#efc3a0';g.beginPath();g.moveTo(0,gy);for(let i=0;i<=40;i++)g.lineTo(a.W*i/40,gy-a.H*(.3+.1*Math.sin(i*.2+4)+.035*Math.sin(i*.57)));g.lineTo(a.W,gy);g.fill();g.fillStyle='#e9a58a';g.fillRect(0,gy-a.H*.02,a.W,a.H)}},
  logo:{c:[icon,icon],s:[WHITE,TEAL,WHITE],bg(g){g.fillStyle=TEAL;g.fillRect(0,0,a.W,a.H);g.fillStyle=WHITE;g.beginPath();g.moveTo(0,a.H);for(let i=0;i<=90;i++)g.lineTo(a.W*i/90,gy+a.H*.085+Math.sin(i/90*a.W/46)*a.H*.009);g.lineTo(a.W,a.H);g.fill()}},
  cut:{c:flat({t:INK,a:PINE,b:'#1c5c50'},{t:INK,a:'#4f8a3c',b:RED}),s:['#8a4415','#e0b074',INK],bg(g){g.fillStyle=PAPER;g.fillRect(0,0,a.W,a.H);g.fillStyle='#dfcf9f';g.fillRect(0,gy-a.H*.02,a.W,a.H)}}};
 const scene=(g,d)=>{const x=X[row?'row':st],key=st+a.W+'x'+a.H;if(bgk!==key){bgk=key;bg=document.createElement('canvas');bg.width=a.W*d;bg.height=a.H*d;const c=bg.getContext('2d');c.scale(d,d);x.bg(c)}g.globalAlpha=1;g.drawImage(bg,0,0,a.W,a.H);
  const[c1,c2,c3]=x.s;for(const s of S){g.fillStyle=c1;g.fillRect(s.x-s.w/2,gy-s.w*.9,s.w,s.w*1.1);if(st==='ink'||st==='wood'){g.strokeStyle=st==='ink'?INK:PAPER;g.lineWidth=1;g.strokeRect(s.x-s.w/2,gy-s.w*.9,s.w,s.w*1.1);g.beginPath();for(let k=1;k<5;k++){g.moveTo(s.x-s.w/2+s.w*k/5,gy-s.w*.6);g.lineTo(s.x-s.w/2+s.w*k/5,gy+s.w*.1)}g.stroke()}g.fillStyle=c2;g.beginPath();g.ellipse(s.x,gy-s.w*.9,s.w/2,s.w*.2,0,0,7);g.fill();g.strokeStyle=c3;g.lineWidth=1;g.stroke()}
  if(x.two)g.globalCompositeOperation='multiply';
  for(const t of[...T].sort((m,n)=>m.depth-n.depth)){if(t.age<=0)continue;const G=1-Math.pow(1-Math.min(1,t.age/(t.kind?260:200)),2);for(const[k,c]of(x.two?[x.d,x.c]:[x.c]).entries()){g.save();g.translate(t.x+(x.two&&!k?5:0),gy+t.depth*a.H*.05+(x.two&&!k?3:0));g.rotate(t.dir*t.fall+(t.dir?0:Math.sin(t.age*.02+t.x)*.008));g.globalAlpha=t.rest?Math.min(1,Math.max(0,1-(t.rest-60)/70)):1;c[t.kind](g,t,a.H*.8*t.size,G);g.restore()}}
  g.globalCompositeOperation='source-over';g.globalAlpha=1};
 const me={warm:500,reset(){q=rng(Math.random()*1e9|0);T=[];S=[];gy=a.H*(row?.93:.86);n=row?Math.max(7,Math.round(a.W/a.H/.25)):a.W<500?7:11;for(let i=0;i<n;i++)add(a.W*(i+.5+(q()-.5)*.5)/n,0,q()*90)},
 down(p){let b=null,bd=Math.min(a.W*.12,a.H*.4);for(const t of T){const d=Math.abs(t.x-p[0]);if(!t.dir&&t.age>60&&d<bd){bd=d;b=t}}if(b){b.dir=p[0]>b.x?-1:1;b.va=.003}},
 step(){for(const t of T){t.age++;if(t.dir){t.va+=.0011*Math.sin(t.fall+.12);t.fall+=t.va;if(t.fall>1.53){t.fall=1.53;t.va=t.va>.02?-t.va*.16:0;t.rest=(t.rest||0)+1}}}
  const gone=T.filter(t=>t.rest>=130);T=T.filter(t=>!(t.rest>=130));for(const t of gone){S.push({x:t.x,w:Math.max(row?6:9,a.H*.8*t.size*(t.kind?.03:.06)),old:!t.kind});if(S.length>n*2.4)S.shift();const k=T.length<n*2.3?2:1;for(let i=0;i<k;i++)add(Math.min(a.W-14,Math.max(14,t.x+(q()-.5)*Math.min(a.W*.11,a.H*.5))),1,20+q()*70)}},
 draw(){const d=a.cv.width/a.W;if(st==='dot'){if(scr===undefined)scr=screen4();if(scr){if(!buf)buf=document.createElement('canvas');if(buf.width!==Math.round(a.W)||buf.height!==Math.round(a.H)){buf.width=Math.round(a.W);buf.height=Math.round(a.H)}scene(buf.getContext('2d'),1);const o=scr(buf,a.cv.width,a.cv.height,row?3*d:(2+size.value*22)*d);if(o){a.g.drawImage(o,0,0,a.W,a.H);return}}}scene(a.g,d)}};
 const bs=fig.querySelectorAll('[data-st]');for(const b of bs)b.addEventListener('click',()=>{st=b.dataset.st;for(const o of bs)o.setAttribute('aria-pressed',o===b);lab.hidden=st!=='dot';me.draw()});size.addEventListener('input',()=>me.draw());logo.addEventListener('load',()=>{if(st==='logo')me.draw()});
 return me});

/* 3. slime mould (physarum) */
run('slime',a=>{let w,h,A,B,x,y,d,n,im,k,kg;const c0=hex(PAPER),c1=hex(PINE);
 return{warm:400,reset(){const s=a.W<500?1.2:1.5;w=a.W/s|0;h=a.H/s|0;A=new Float32Array(w*h);B=new Float32Array(w*h);n=Math.round(w*h*.065);x=new Float32Array(n);y=new Float32Array(n);d=new Float32Array(n);for(let i=0;i<n;i++){const t=Math.random()*6.2832,r=Math.sqrt(Math.random())*Math.min(w,h)*.42;x[i]=w/2+Math.cos(t)*r;y[i]=h/2+Math.sin(t)*r;d[i]=Math.random()*6.2832}k=document.createElement('canvas');k.width=w;k.height=h;kg=k.getContext('2d');im=kg.createImageData(w,h)},
 step(){const D=6,an=.45,tu=.5,at=(X,Y)=>{const v=A[((X%w+w)%w|0)+w*((Y%h+h)%h|0)];return v>2.6?5.2-v:v};
  if(a.pt){const X=a.pt[0]/a.W*w,Y=a.pt[1]/a.H*h;for(let j=-5;j<6;j++)for(let i=-5;i<6;i++)if(i*i+j*j<26)A[((X+i+w)%w|0)+w*((Y+j+h)%h|0)]+=3}
  for(let i=0;i<n;i++){if(Math.random()<.0025){x[i]=Math.random()*w;y[i]=Math.random()*h}const q=d[i],f=at(x[i]+Math.cos(q)*D,y[i]+Math.sin(q)*D),l=at(x[i]+Math.cos(q-an)*D,y[i]+Math.sin(q-an)*D),r=at(x[i]+Math.cos(q+an)*D,y[i]+Math.sin(q+an)*D);if(f<l&&f<r)d[i]+=Math.random()<.5?tu:-tu;else if(l>r&&l>f)d[i]-=tu;else if(r>f)d[i]+=tu;x[i]=(x[i]+Math.cos(d[i])+w)%w;y[i]=(y[i]+Math.sin(d[i])+h)%h;const p=Math.min(w-1,x[i]|0)+w*Math.min(h-1,y[i]|0);A[p]=Math.min(8,A[p]+.8)}
  for(let j=0;j<h;j++){const u=(j?j-1:h-1)*w,c=j*w,o=(j<h-1?j+1:0)*w;for(let i=0;i<w;i++){const l=i?i-1:w-1,r=i<w-1?i+1:0;B[c+i]=(A[u+l]+A[u+i]+A[u+r]+A[c+l]+A[c+i]+A[c+r]+A[o+l]+A[o+i]+A[o+r])*.1022}}[A,B]=[B,A]},
 draw(){const o=im.data;for(let i=0;i<w*h;i++){let v=A[i]*.6-.3;v=v<0?0:v>1?1:v;for(let c=0;c<3;c++)o[i*4+c]=c0[c]+(c1[c]-c0[c])*v;o[i*4+3]=255}kg.putImageData(im,0,0);a.g.imageSmoothingEnabled=true;a.g.drawImage(k,0,0,a.W,a.H)}}});

/* 4. reaction–diffusion (Gray–Scott) */
run('react',a=>{let w,h,U,V,U2,V2,k,kg,im;const c0=hex(PAPER),c1=hex('#4a2410');
 const drop=(X,Y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r){const p=((X+i+w)%w|0)+w*((Y+j+h)%h|0);V[p]=.6;U[p]=.35}};
 return{warm:500,reset(){const s=a.W<500?2:2.8;w=a.W/s|0;h=a.H/s|0;U=new Float32Array(w*h).fill(1);V=new Float32Array(w*h);U2=U.slice();V2=V.slice();for(let i=0;i<14;i++)drop(Math.random()*w,Math.random()*h,3);k=document.createElement('canvas');k.width=w*2;k.height=h*2;kg=k.getContext('2d');im=kg.createImageData(w*2,h*2)},
 step(){if(a.pt)drop(a.pt[0]/a.W*w,a.pt[1]/a.H*h,3);for(let z=0;z<9;z++){for(let j=0;j<h;j++){const u=(j?j-1:h-1)*w,c=j*w,o=(j<h-1?j+1:0)*w;for(let i=0;i<w;i++){const l=i?i-1:w-1,r=i<w-1?i+1:0,p=c+i,x=U[p],y=V[p],L=(U[c+l]+U[c+r]+U[u+i]+U[o+i])*.2+(U[u+l]+U[u+r]+U[o+l]+U[o+r])*.05-x,M=(V[c+l]+V[c+r]+V[u+i]+V[o+i])*.2+(V[u+l]+V[u+r]+V[o+l]+V[o+r])*.05-y,e=x*y*y;U2[p]=x+L-e+.037*(1-x);V2[p]=y+M*.5+e-.097*y}}[U,U2]=[U2,U];[V,V2]=[V2,V]}},
 draw(){const o=im.data,W2=w*2;for(let j=0;j<h*2;j++){const b=j>>1,f=(j&1)*.5,b2=b<h-1?b+1:0;for(let i=0;i<W2;i++){const l=i>>1,s=(i&1)*.5,r=l<w-1?l+1:0,v0=V[b*w+l]*(1-s)+V[b*w+r]*s,v1=V[b2*w+l]*(1-s)+V[b2*w+r]*s;let v=((v0*(1-f)+v1*f)-.16)*11;v=v<0?0:v>1?1:v;const q=(j*W2+i)*4;for(let c=0;c<3;c++)o[q+c]=c0[c]+(c1[c]-c0[c])*v;o[q+3]=255}}kg.putImageData(im,0,0);a.g.imageSmoothingEnabled=true;a.g.drawImage(k,0,0,a.W,a.H)}}});

/* 5. birds over the original drawing: they keep to the sky */
run('bird',a=>{let b,s;return{warm:60,reset(){s=a.W/820;b=Array.from({length:a.W<500?46:80},()=>({x:Math.random()*a.W*.5,y:a.H*(.06+Math.random()*.16),u:1+Math.random(),v:Math.random()-.5,p:Math.random()*6,z:.7+Math.random()*.6}))},
 step(){const top=a.H*.11,bot=a.H*.22,R=62*s+14;for(const i of b){let cx=0,cy=0,vx=0,vy=0,n=0,sx=0,sy=0;for(const j of b){if(i===j)continue;const dx=j.x-i.x,dy=j.y-i.y,d=dx*dx+dy*dy;if(d<R*R){cx+=dx;cy+=dy;vx+=j.u;vy+=j.v;n++;if(d<R*R*.09){sx-=dx;sy-=dy}}}
   if(n){i.u+=cx/n*.0011+(vx/n-i.u)*.06+sx*.012;i.v+=cy/n*.0011+(vy/n-i.v)*.06+sy*.012}
   if(a.pt){const dx=i.x-a.pt[0],dy=i.y-a.pt[1],d=Math.hypot(dx,dy);if(d<110){i.u+=dx/d*.5;i.v+=dy/d*.5}}
   if(i.y<top)i.v+=(top-i.y)/a.H*8;if(i.y>bot)i.v-=(i.y-bot)/a.H*8;if(i.x<a.W*.17)i.u+=.1+(.17-i.x/a.W)*5;if(i.x>a.W*.83)i.u-=.1+(i.x/a.W-.83)*5;i.v+=(Math.random()-.5)*.05;
   const q=Math.hypot(i.u,i.v)||1,m=Math.max(1.1,Math.min(2.5,q))*(.6+s*.5)/q*q;const f=Math.max(1,Math.min(2.4,q))/q;i.u*=f;i.v*=f;i.x+=i.u*(.55+s*.6);i.y+=i.v*(.45+s*.4);i.p+=.2+.1*i.z}},
 draw(){const g=a.g;g.clearRect(0,0,a.W,a.H);g.strokeStyle=INK;g.lineCap='round';for(const i of b){const l=(5+6*s)*i.z,f=Math.sin(i.p)*.75,t=Math.atan2(i.v,Math.abs(i.u))*Math.sign(i.u)*.5;g.save();g.translate(i.x,i.y);g.rotate(t);g.lineWidth=(1.1+.9*s)*i.z;g.beginPath();g.moveTo(-l,-l*f*.8);g.quadraticCurveTo(-l*.45,-l*.35-l*f*.3,0,0);g.quadraticCurveTo(l*.45,-l*.35-l*f*.3,l,-l*f*.8);g.stroke();g.restore()}}}});

/* 6. smoke from the sawmill chimney, multiplied into the watercolour */
run('smoke',a=>{let p,t,k;const puff=()=>{k=document.createElement('canvas');k.width=k.height=96;const g=k.getContext('2d'),r=g.createRadialGradient(48,48,4,48,48,48);r.addColorStop(0,'rgba(84,82,88,.5)');r.addColorStop(.55,'rgba(96,94,100,.32)');r.addColorStop(.8,'rgba(110,108,114,.14)');r.addColorStop(1,'rgba(100,100,100,0)');g.fillStyle=r;g.fillRect(0,0,96,96)};
 return{warm:500,reset(){p=[];t=0;puff();for(let i=0;i<420;i++)this.step()},
 step(){t++;const s=a.W/1080;if(t%5===0)p.push({x:540*s,y:120*s,r:8*s,l:0,q:Math.random()*6,k:.7+Math.random()*.6});for(const o of p){o.l++;const u=o.l/430,w=.5+.5*Math.sin(t*.004);o.x+=s*(.25+Math.min(1,o.l/60)*(1.05+.35*w)+Math.sin(o.q+o.l*.03)*.22);o.y+=s*(-.5*Math.exp(-o.l/22)+Math.sin(o.q*2+o.l*.021)*.16+.07);o.r+=s*(.17+.09*o.k);o.u=u}p=p.filter(o=>o.u<1)},
 draw(){const g=a.g;g.clearRect(0,0,a.W,a.H);for(const o of p){g.globalAlpha=Math.min(1,o.l/14)*Math.pow(1-o.u,1.3)*.75;g.drawImage(k,o.x-o.r,o.y-o.r,o.r*2,o.r*2)}g.globalAlpha=1;const s=a.W/1080;g.globalCompositeOperation='destination-in';for(const A of[[0,56*s,0,112*s],[1046*s,0,900*s,0]]){const f=g.createLinearGradient(...A);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,'#000');g.fillStyle=f;g.fillRect(0,0,a.W,a.H)}g.globalCompositeOperation='source-over'}}});
}
