(()=>{
const canvas=document.getElementById('art'),ctx=canvas.getContext('2d');
const intro=document.getElementById('intro'),name=document.getElementById('name'),letter=document.getElementById('letter'),hint=document.getElementById('hint');
let W=0,H=0,D=1,progress=0,stars=[],dots=[],pointer={x:0,y:0},raf;
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);
 canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0);
 const cx=W/2,cy=H*.405,s=Math.min(W/390,H/760,1.1);dots=[];
 stars=Array.from({length:Math.floor(W*H/7500)},()=>({x:rand(0,W),y:rand(0,H),r:rand(.4,1.1),p:rand(0,7)}));
 function add(x,y,c,kind='rose'){dots.push({x,y,c,kind,r:rand(.55,1.25),p:rand(0,7)});}
 // Seven distinct layered flowers with filled spiral centers.
 const flowers=[[-.23,-.055],[-.08,-.15],[.13,-.14],[.27,-.045],[-.25,.11],[-.04,.08],[.19,.10]];
 flowers.forEach(([ox,oy],idx)=>{
  const x=cx+ox*W*.7,y=cy+oy*H*.62,rx=34*s,ry=31*s;
  for(let layer=0;layer<4;layer++){
   const petals=6,sc=1-layer*.19;
   for(let k=0;k<petals;k++)for(let j=0;j<54;j++){
    const t=j/53*Math.PI*2,a=k*Math.PI*2/petals+layer*.35;
    const r=(.52+.48*Math.cos(t))*sc;
    add(x+Math.cos(a+t)*rx*r,y+Math.sin(a+t)*ry*r*.82,(layer%2?'pink':'ivory'));
   }
  }
  for(let q=0;q<34;q++){let a=q/34*Math.PI*2;add(x+Math.cos(a)*4*s,y+Math.sin(a)*4*s,'gold')}
 });
 // Stems converge into the ribbon.
 for(let i=0;i<115;i++){let t=i/114;add(cx+rand(-34,34)*s,cy+rand(25,130)*s,'green','stem')}
 // Dotted wrapping paper cone.
 for(let row=0;row<65;row++)for(let j=0;j<29;j++){
  let t=row/64,u=j/28;add(cx+(u-.5)*(25+95*t)*s,cy+125*t*s,'gold','wrap');
 }
 // Bow loops and hanging ribbon.
 for(let side of [-1,1]){
  for(let t=0;t<Math.PI*2;t+=.04)add(cx+side*(15+36*Math.sin(t))*s,cy+130*s+Math.cos(t)*15*s,'gold','bow');
  for(let t=0;t<=1;t+=.012)add(cx+side*(8+34*t+10*Math.sin(t*4))*s,cy+(143+62*t)*s,'gold','bow');
 }
 dots.forEach(p=>{let dx=p.x-cx,dy=p.y-cy;p.fx=cx+dx*.2;p.fy=cy+dy*.66;p.tx=p.x;p.ty=p.y});
}
function draw(){
 ctx.clearRect(0,0,W,H);let now=performance.now()*.001,cx=W/2;
 stars.forEach(p=>{ctx.globalAlpha=.25+.5*(.5+.5*Math.sin(now+p.p));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()});
 dots.forEach(p=>{
  let e=1-Math.pow(1-progress,3),delay=p.kind==='rose'?.12:p.kind==='bow'?.4:0,k=clamp((e-delay)/(1-delay),0,1);
  let x=p.fx+(p.tx-p.fx)*k+Math.sin(now*1.3+p.p)*.8+(pointer.x-W/2)*.004;
  let y=p.fy+(p.ty-p.fy)*k+Math.cos(now*1.2+p.p)*.7+(pointer.y-H/2)*.004;
  let c=p.c==='pink'?'#f3a0c2':p.c==='ivory'?'#fff0e5':p.c==='green'?'#b1b99a':'#f2d99c';
  ctx.globalAlpha=.6+.4*Math.sin(now*2+p.p);ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=3;
  ctx.beginPath();ctx.arc(x,y,p.r,0,7);ctx.fill();
 });
 ctx.shadowBlur=0;ctx.globalAlpha=1;
 if(progress>.3)for(let i=0;i<9;i++){let a=now*.38+i*Math.PI*2/9,x=cx+Math.cos(a)*Math.min(W*.34,135),y=H*.4+Math.sin(a)*Math.min(H*.15,110);ctx.fillStyle='#ffe7c9';ctx.globalAlpha=.8;ctx.fillRect(x-2,y,4,1);ctx.fillRect(x,y-2,1,4)}
 ctx.globalAlpha=1;raf=requestAnimationFrame(draw);
}
function openGift(){
 intro.classList.add('hide');hint.style.opacity=0;progress=0;let start=performance.now();
 function bloom(t){progress=clamp((t-start)/2800,0,1);if(progress<1)requestAnimationFrame(bloom)}
 requestAnimationFrame(bloom);
 setTimeout(()=>name.classList.add('show'),1900);
 setTimeout(()=>letter.classList.add('show'),4300);
}
document.getElementById('openGift').addEventListener('click',openGift);
document.getElementById('again').addEventListener('click',()=>{
 letter.classList.remove('show');name.classList.remove('show');
 setTimeout(()=>{intro.classList.remove('hide');hint.style.opacity=1;progress=0},500);
});
addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY});
addEventListener('resize',resize);resize();requestAnimationFrame(draw);
})();
