/* Catalogue page-turn effects, built on view transitions. The falling tree (fell) is the live effect; ?fx shows the bar for comparing the others. */
{
const u=new URLSearchParams(location.search),cat=document.querySelector('#cat'),vp=cat&&cat.querySelector('ui-carousel-viewport');
if(cat){
const FX=[['slide','原本滑動'],['pull','抽公文'],['flip','翻頁'],['fell','倒木'],['dot','網點'],['print','套色']],N=cat.querySelectorAll('.sheet').length,root=document.documentElement;
let fx=FX.some(f=>f[0]===u.get('fx'))?u.get('fx'):'fell',busy=false;
const st=document.createElement('style');st.textContent=`
@property --dot{syntax:'<length>';inherits:false;initial-value:0px}
.vt #cat>ui-carousel-viewport{view-transition-name:sheet;max-height:var(--vt);transition:none!important;scroll-behavior:auto!important;overflow:hidden!important}
.vt::view-transition-old(root),.vt::view-transition-new(root){animation:none}.vt::view-transition-old(root){opacity:0}
.vt::view-transition-group(sheet){animation-duration:.01s;overflow:visible}
.vt::view-transition-image-pair(sheet){isolation:auto}
.vt::view-transition-old(sheet),.vt::view-transition-new(sheet){animation:none;mix-blend-mode:normal;height:auto;width:100%}
.vt::view-transition-new(sheet){z-index:1}.vt::view-transition-old(sheet){z-index:2}
.vt-pull::view-transition-group(sheet){overflow:clip}
.vt-pull::view-transition-old(sheet){animation:vtDown .34s cubic-bezier(.6,0,.9,.4) both}.vt-pull::view-transition-new(sheet){animation:vtUp .5s .26s cubic-bezier(.15,.9,.3,1.04) both}
@keyframes vtDown{to{transform:translateY(102%)}}@keyframes vtUp{from{transform:translateY(102%)}}
.vt-flip::view-transition-old(sheet){transform-origin:0 50%;animation:vtFlip .75s cubic-bezier(.45,.05,.55,.95) both;backface-visibility:hidden}
@keyframes vtFlip{from{transform:perspective(1800px) rotateY(0)}60%{filter:brightness(.72)}to{transform:perspective(1800px) rotateY(-96deg);filter:brightness(.5)}}
.vt-flip.vt-back::view-transition-old(sheet){z-index:1;animation:none}.vt-flip.vt-back::view-transition-new(sheet){z-index:2;transform-origin:0 50%;animation:vtFlip .75s cubic-bezier(.45,.05,.55,.95) reverse both}
.vt-fell::view-transition-old(sheet){transform-origin:100% min(100%,92vh);animation:vtFell 1.05s both}
@keyframes vtFell{0%{transform:rotate(0);animation-timing-function:ease-in-out}14%{transform:rotate(-1.2deg);animation-timing-function:ease-in-out}26%{transform:rotate(1.5deg);animation-timing-function:cubic-bezier(.7,0,.95,.5)}82%{transform:rotate(88deg);opacity:1;animation-timing-function:ease-out}90%{transform:rotate(85deg);opacity:1}100%{transform:rotate(88deg);opacity:0}}
.vt-dot::view-transition-new(sheet){z-index:3;-webkit-mask:radial-gradient(circle,#000 var(--dot),transparent calc(var(--dot) + .8px)) 0 0/18px 18px,radial-gradient(circle,#000 var(--dot),transparent calc(var(--dot) + .8px)) 9px 9px/18px 18px;mask:radial-gradient(circle,#000 var(--dot),transparent calc(var(--dot) + .8px)) 0 0/18px 18px,radial-gradient(circle,#000 var(--dot),transparent calc(var(--dot) + .8px)) 9px 9px/18px 18px;animation:vtDot .75s linear both}
@keyframes vtDot{from{--dot:0px}to{--dot:13px}}
.vt-print::view-transition-new(sheet){z-index:3;animation:vtRoll .5s cubic-bezier(.4,0,.5,1) both,vtInk 1.1s both}
@keyframes vtRoll{from{clip-path:inset(0 -20px 100% -20px)}to{clip-path:inset(0 -20px 0 -20px)}}
@keyframes vtInk{0%,42%{filter:grayscale(1) contrast(1.5) brightness(1.1);transform:translate(5px,3px)}43%,60%{filter:sepia(1) saturate(4) hue-rotate(130deg);transform:translate(-5px,2px)}61%,78%{filter:sepia(1) saturate(5) hue-rotate(290deg);transform:translate(4px,-3px)}79%,90%{filter:saturate(1.8);transform:translate(-2px,1px)}91%,100%{filter:none;transform:none}}
.vt .fxbar{view-transition-name:fxbar}.vt::view-transition-group(fxbar){z-index:9}.fxbar{position:fixed;z-index:9;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(6,1fr);gap:2px;padding:2px;background:#1d1a16}.fxbar button{min-height:50px;padding:0 2px;border:0;border-radius:0;background:#f3e6c4;color:#1d1a16;font:900 15px/1.2 "Noto Sans TC",sans-serif;cursor:pointer}.fxbar button[aria-pressed=true]{background:#c4301a;color:#fff}`+(u.has('fx')?'body{padding-bottom:60px}@media(max-width:500px){.fxbar{grid-template-columns:repeat(3,1fr)}.fxbar button{min-height:44px}.cart{bottom:112px!important}body{padding-bottom:100px}}':'').replace('body','.cart{bottom:72px!important}body');
document.head.append(st);
const at=()=>Math.round(vp.scrollLeft/vp.clientWidth),sheets=[...cat.querySelectorAll('.sheet')];
const can=()=>document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
async function turn(k){
 const from=at();if(busy||k===from||k<0||k>=N)return;busy=true;
 root.style.setProperty('--vt',Math.max(320,innerHeight-vp.getBoundingClientRect().top+40)+'px');
 const cls=['vt','vt-'+fx,...(k<from?['vt-back']:[])];root.classList.add(...cls);
 try{const t=document.startViewTransition(()=>{vp.style.height=sheets[k].offsetHeight+'px';vp.scrollTo({left:sheets[k].offsetLeft-sheets[0].offsetLeft,behavior:'instant'})});await t.finished}catch(e){}
 root.classList.remove(...cls);busy=false;
}
/* tabs and the previous / next buttons */
cat.addEventListener('click',e=>{if(fx==='slide'||!can())return;const b=e.target.closest('button');if(!b)return;let k=-1;const t=b.closest('.idx>*');
 if(t)k=[...t.parentNode.children].indexOf(t);else if(b.closest('ui-carousel-previous'))k=at()-1;else if(b.closest('ui-carousel-next'))k=at()+1;else return;
 e.preventDefault();e.stopImmediatePropagation();turn(k)},true);
if(u.has('fx')){const bar=document.createElement('div');bar.className='fxbar';bar.setAttribute('role','group');bar.setAttribute('aria-label','換頁效果');
bar.innerHTML=FX.map(([k,n])=>`<button type="button" data-x="${k}" aria-pressed="${k===fx}">${n}</button>`).join('');document.body.append(bar);
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;fx=b.dataset.x;bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));cat.querySelectorAll('.idx button')[(at()+1)%N].click()});
}}}
