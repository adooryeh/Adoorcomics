/* Catalogue photos printed at screen resolution: finest four-colour halftone, one-ink silkscreen (forest green on kraft) on hover.
   One shared WebGL canvas prints each photo into its own 2D canvas. The <img> stays underneath for clicks, zoom and alt text;
   without WebGL the plain photo shows. Ink colours follow the Paper Shaders test page. */
{
const imgs=[...document.querySelectorAll('#cat .ph img,#cat .gphotos img,#cat .rays img')],gc=document.createElement('canvas');
const gl=imgs.length&&gc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});
if(gl){
const st=document.createElement('style');st.textContent=`.pr-h{position:relative}
#cat .pr-c{position:absolute;pointer-events:none;display:block}#cat .pr-s{opacity:0;transition:opacity .22s}#cat .pr-s.on{opacity:1}
#cat img.pr-i{opacity:0}`;document.head.append(st);
const VS='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}';
const FS=`precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 r;uniform float c,m;
float spot(vec2 q,float a){float s=sin(a),k=cos(a);q=mat2(k,s,-s,k)*q/c*6.2831853;return .5+.25*(cos(q.x)+cos(q.y));}
float ink(float v,float a,vec2 q){float w=.95/c,e=pow(v,.8);return mix(smoothstep(-w,w,e*(1.+1.4*w)-.7*w-1.+spot(q,a)),e,.34);}
void main(){vec4 x=texture2D(t,u);vec3 g=x.a>0.?x.rgb/x.a:vec3(1.);vec2 q=u*r;
if(m<.5){float l=dot(g,vec3(.3,.59,.11));g=clamp(mix(vec3(l),g,1.35),0.,1.);g=pow(g,vec3(.76));
float k=1.-max(g.r,max(g.g,g.b)),K=k*k*(1.6-.6*k);vec3 y=K<.999?clamp((1.-g-K)/(1.-K),0.,1.):vec3(0.);
vec3 o=vec3(1.,.995,.975);
o*=mix(vec3(1.),vec3(0.,.651,.91),ink(y.r,.2618,q));o*=mix(vec3(1.),vec3(.961,.271,.561),ink(y.g,1.309,q));o*=mix(vec3(1.),vec3(1.,.847,0.),ink(y.b,0.,q));o*=mix(vec3(1.),vec3(.137,.122,.125),ink(K,.7854,q));
gl_FragColor=vec4(o*x.a,x.a);}
else{float l=dot(mix(vec3(1.),g,x.a),vec3(.3,.59,.11));float d=clamp((1.-l-.5)*1.35+.5,0.,1.);
gl_FragColor=vec4(mix(vec3(.788,.651,.451),vec3(.071,.247,.192),ink(d,.7854,q)),1.)*(m>1.5?x.a:1.);}}`;
const pg=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(pg,h)}
gl.linkProgram(pg);
if(gl.getProgramParameter(pg,gl.LINK_STATUS)){
gl.useProgram(pg);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pg,0,'p');
const pl=gl.getAttribLocation(pg,'p');gl.enableVertexAttribArray(pl);gl.vertexAttribPointer(pl,2,gl.FLOAT,false,0,0);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
const U=n=>gl.getUniformLocation(pg,n),ur=U('r'),uc=U('c'),um=U('m'),src=document.createElement('canvas'),sx=src.getContext('2d');
/* draw the photo exactly where its CSS puts it: padding, object-fit, object-position, scale */
const lay=(i,o)=>{const s=getComputedStyle(i),n=parseFloat,l=n(s.paddingLeft),t=n(s.paddingTop),w=i.offsetWidth-l-n(s.paddingRight),h=i.offsetHeight-t-n(s.paddingBottom),k=s.objectFit==='cover'?Math.max(w/i.naturalWidth,h/i.naturalHeight):Math.min(w/i.naturalWidth,h/i.naturalHeight),W=i.naturalWidth*k,H=i.naturalHeight*k,[a,b]=s.objectPosition.split(' ').map(v=>n(v)/100),z=s.transform==='none'?1:new DOMMatrix(s.transform).a;
 src.width=o.w;src.height=o.h;sx.setTransform(o.d,0,0,o.d,0,0);if(!/, 0\)|transparent/.test(s.backgroundColor)){sx.fillStyle=s.backgroundColor;sx.fillRect(0,0,i.offsetWidth,i.offsetHeight)}
 const cx=i.offsetWidth/2,cy=i.offsetHeight/2;sx.translate(cx,cy);sx.scale(z,z);sx.translate(-cx,-cy);sx.beginPath();sx.rect(l,t,w,h);sx.clip();sx.imageSmoothingQuality='high';const X=l+(w-W)*a,Y=t+(h-H)*b;if(i.closest('.fit')&&h-H>2){sx.drawImage(i,0,0,i.naturalWidth,3,X,t,W,Y-t+1);sx.drawImage(i,0,i.naturalHeight-3,i.naturalWidth,3,X,Y+H-1,W,t+h-Y-H+1)}sx.drawImage(i,X,Y,W,H)};
const print=(i,silk)=>{const o=i.pr;if(!i.naturalWidth||!i.offsetWidth)return false;
 o.d=Math.min(devicePixelRatio||1,3);o.w=Math.round(i.offsetWidth*o.d);o.h=Math.round(i.offsetHeight*o.d);lay(i,o);
 gc.width=o.w;gc.height=o.h;gl.viewport(0,0,o.w,o.h);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 gl.uniform2f(ur,o.w,o.h);gl.uniform1f(uc,silk?Math.max(3.4,2.2*o.d):Math.max(3,1.5*o.d));gl.uniform1f(um,silk?(i.closest('.rays')?2:1):0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(gl.isContextLost())return false;
 const e=silk?o.s:o.c;e.width=o.w;e.height=o.h;Object.assign(e.style,{left:i.offsetLeft+'px',top:i.offsetTop+'px',width:i.offsetWidth+'px',height:i.offsetHeight+'px'});e.getContext('2d').drawImage(gc,0,0);return true};
const todo=new Set();let run=0;
const tick=()=>{const i=todo.values().next().value;if(!i||gl.isContextLost()){run=0;return}todo.delete(i);if(i.complete&&print(i,false)){i.classList.add('pr-i');i.pr.at=i.offsetWidth+'x'+i.offsetHeight;i.pr.ok=0;if(i.pr.s.classList.contains('on'))i.pr.ok=print(i,true)}requestAnimationFrame(tick)};
const ask=i=>{todo.add(i);if(!run){run=1;requestAnimationFrame(tick)}};
const size=new ResizeObserver(x=>x.forEach(({target:i})=>{if(i.offsetWidth&&i.pr.at!==i.offsetWidth+'x'+i.offsetHeight)ask(i)}));
const near=new IntersectionObserver(x=>x.forEach(e=>{if(e.isIntersecting){const i=e.target;near.unobserve(i);i.loading='eager';size.observe(i);if(i.complete)ask(i);i.addEventListener('load',()=>ask(i))}}),{rootMargin:'1200px'});
imgs.forEach(i=>{const h=i.parentElement,c=document.createElement('canvas'),s=document.createElement('canvas');h.classList.add('pr-h');c.className='pr-c';s.className='pr-c pr-s';c.setAttribute('aria-hidden','true');s.setAttribute('aria-hidden','true');c.style.mixBlendMode=getComputedStyle(i).mixBlendMode;
 i.pr={c,s};h.append(c,s);
 const on=()=>{if(!i.pr.at)return;if(!i.pr.ok)i.pr.ok=print(i,true);if(i.pr.ok)s.classList.add('on')},off=()=>s.classList.remove('on'),b=h.closest('button');
 i.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')on()});i.addEventListener('pointerleave',off);
 if(b){b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))on()});b.addEventListener('blur',off)}
 near.observe(i)});
gc.addEventListener('webglcontextlost',e=>e.preventDefault());
}}}
