/* =====================================================================
   The AI orb: a particle sphere that shows how the assistant "feels".
   Usage:  <canvas class="k-orb" data-orb data-mood="idle"></canvas>
           <script src="/kit/orb.js"></script>
   Moods:  idle, listening, thinking, responding, happy, curious, concerned, excited
   Change: orbMood('#id','thinking')  or  orbMood(el,'happy',1600,'idle')
   Colour: set --orb-rgb in tokens.css; call orbBrand() after changing it at runtime.
   Tap the orb for a ripple. From the shared style guide.
   ===================================================================== */
(()=>{
const css=getComputedStyle(document.documentElement),rgb=v=>{const p=css.getPropertyValue(v).trim().split(/[ ,]+/).map(Number);return p.length===3&&p.every(n=>!isNaN(n))?p:null};
const B=rgb('--orb-rgb')||[66,133,244],B2=B.map(c=>Math.round(c+(255-c)*.15));
const M={idle:{r:.78,sp:.14,gr:0,br:.015,hz:.8,c:B},listening:{r:.85,sp:.09,gr:.05,br:.02,hz:.6,c:B},
thinking:{r:.6,sp:.6,gr:.16,br:.05,hz:2.4,c:B2},responding:{r:.8,sp:.2,gr:.42,br:.022,hz:1.3,c:B},
happy:{r:.8,sp:.22,gr:.04,br:.03,hz:1.6,c:B,hop:.09,hopHz:2.2},curious:{r:.78,sp:.05,gr:.06,br:.02,hz:.9,c:B2,tilt:.55},
concerned:{r:.66,sp:.06,gr:.02,br:.012,hz:.5,c:[215,31,38],droop:.14},excited:{r:.86,sp:.9,gr:.12,br:.04,hz:3,c:B,hop:.04,hopHz:3.2,pulse:1}};
const K=['r','sp','gr','br','hz','hop','hopHz','tilt','droop','pulse'];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,dpr=Math.min(2,devicePixelRatio||1),G=Math.PI*(3-Math.sqrt(5));
const all=new Set(),vis=new Set();let running=false;
/* Only orbs on screen animate; the loop stops when none are visible (saves CPU and battery). */
const io='IntersectionObserver' in window?new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));kick()},{rootMargin:'120px'}):null;
function kick(){if(!running&&(io?vis.size:all.size)){running=true;last=0;requestAnimationFrame(frame)}}
function mount(cv){if(cv._orb)return;const n=+cv.dataset.n||Math.round(Math.min(900,Math.max(240,(cv.clientWidth||30)*9)));const pts=[];
 for(let i=0;i<n;i++){const y=1-i/(n-1)*2,r=Math.sqrt(Math.max(0,1-y*y)),t=G*i,k=.93+((i*2654435761>>>0)%1000)/1000*.12;pts.push([Math.cos(t)*r*k,y*k,Math.sin(t)*r*k,.6+((i*40503>>>0)%997)/997*2.3])}
 const st={c:B.slice(),rot:0,rip:[],lp:0};K.forEach(k=>st[k]=(M.idle[k]||0));cv._orb={pts,st};all.add(cv);io?io.observe(cv):kick();
 cv.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect();st.rip.push({x:(e.clientX-b.left)*dpr,y:(e.clientY-b.top)*dpr,t:performance.now()})})}
let last=0;
function frame(now){const t=now/1000,dt=last?Math.min(.1,t-last):.016;last=t;
 for(const cv of all){if(!cv.isConnected){all.delete(cv);vis.delete(cv);io&&io.unobserve(cv);continue}if(io&&!vis.has(cv))continue;const w=cv.clientWidth;if(!w)continue;if(cv.width!==w*dpr){cv.width=w*dpr;cv.height=w*dpr}
  const {pts,st}=cv._orb,m=M[cv.dataset.mood]||M.idle,L=reduce?1:.055;K.forEach(k=>st[k]+=((m[k]||0)-st[k])*L);for(let c=0;c<3;c++)st.c[c]+=(m.c[c]-st.c[c])*L;
  st.rot+=st.sp*dt;const W=cv.width,H=cv.height,cx=W/2,hopY=reduce?0:Math.abs(Math.sin(t*Math.PI*st.hopHz/2))*st.hop*H,cy=H/2+st.droop*H*.18-hopY;
  if(!reduce&&st.pulse>.5&&now-st.lp>1100){st.rip.push({x:cx,y:cy,t:now});st.lp=now}
  const R=W/2*st.r*(1+Math.sin(t*st.hz)*st.br),ctx=cv.getContext('2d'),col=`rgb(${st.c.map(Math.round)})`;ctx.clearRect(0,0,W,H);
  const look=reduce?0:Math.sin(t*.9)*st.tilt,yaw=st.rot+look,pitch=-.22+st.tilt*.35*Math.sin(t*.6)-st.droop*1.4,sy=Math.sin(yaw),cyw=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),dot=Math.max(W/760,.2);
  ctx.fillStyle=col;
  for(let i=0;i<pts.length;i++){const p=pts[i],x1=p[0]*cyw+p[2]*sy;let z1=-p[0]*sy+p[2]*cyw;const y1=p[1]*cp-z1*sp;z1=p[1]*sp+z1*cp;
   const ps=1.6/(1.6+z1*.9);let px=cx+x1*R*ps,py=cy+y1*R*ps*(1-st.droop*.35*(y1<0?1:0)),glow=0;
   if(st.gr>.01){px+=Math.sin(t*17+i*13.7)*st.gr*R*.045;py+=Math.cos(t*15+i*9.3)*st.gr*R*.045}
   for(const rp of st.rip){const age=(now-rp.t)/900;if(age>=1)continue;const ring=age*R*1.7,dd=Math.hypot(px-rp.x,py-rp.y),wv=1-Math.min(1,Math.abs(dd-ring)/(R*.16));if(wv>0){const a=wv*(1-age)*R*.11;px+=(px-rp.x)/(dd||1)*a;py+=(py-rp.y)/(dd||1)*a;glow=Math.max(glow,wv*(1-age)*.8)}}
   ctx.globalAlpha=Math.max(.04,Math.min(1,(.16+(1-z1)/2*.74+glow*.45)*(W<200?1.1:.85)));ctx.beginPath();ctx.arc(px,py,p[3]*ps*dot*(1+glow*.6),0,6.2832);ctx.fill()}
  ctx.globalAlpha=1;st.rip=st.rip.filter(r=>now-r.t<950)}
 if(io?vis.size:all.size)requestAnimationFrame(frame);else running=false}
const scan=()=>document.querySelectorAll('canvas[data-orb]').forEach(mount);
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('DOMContentLoaded',scan);scan();
window.orbBrand=()=>{const css=getComputedStyle(document.documentElement),p=css.getPropertyValue('--orb-rgb').trim().split(/[ ,]+/).map(Number);if(p.length!==3||p.some(isNaN))return;B.splice(0,3,...p);B2.splice(0,3,...p.map(c=>Math.round(c+(255-c)*.15)))};
window.orbMood=(el,mood,ms,after)=>{el=typeof el==='string'?document.querySelector(el):el;if(!el)return;el.dataset.mood=mood;if(ms)setTimeout(()=>el.dataset.mood=after||'idle',ms)};
})();
