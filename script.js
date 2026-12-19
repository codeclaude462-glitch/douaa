(()=>{
const canvas=document.getElementById('art'),ctx=canvas.getContext('2d');
const intro=document.getElementById('intro'),message=document.getElementById('message'),hint=document.getElementById('hint'),name=document.getElementById('bouquetName');
let W,H,D=1,progress=0,particles=[],stars=[],pointer={x:0,y:0};
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rose(cx,cy,rx,ry,phase){
 let a=[];
 for(let l=0;l<5;l++){let sc=1-l*.14,n=5+l%2;for(let k=0;k<n;k++)for(let j=0;j<32;j++){
  let t=j/31*Math.PI*2,ang=k*Math.PI*2/n+phase+l*.3,r=(.56+.44*Math.cos(t))*sc;
  a.push({x:cx+Math.cos(ang+t)*rx*r,y:cy+Math.sin(ang+t)*ry*r*.82,c:l%2?'pink':'white',s:rand(.55,1.15),kind:'rose'});
 }}return a;
}
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0);
 stars=Array.from({length:Math.floor(W*H/7000)},()=>({x:rand(0,W),y:rand(0,H),r:rand(.4,1.2),p:rand(0,7)}));
 let cx=W/2,by=H*.47,s=Math.min(W/390,H/760,1.12);particles=[];
 // Converging dotted funnel/wrapper
 for(let r=0;r<60;r++)for(let j=0;j<26;j++){let t=r/59,u=j/25,x=cx+(u-.5)*(28+100*t)*s,y=by+42*s+t*112*s;particles.push({x,y,c:'gold',kind:'wrap',s:rand(.5,1),p:rand(0,7)});}
 // Seven layered dotted roses
 [[-.23,-.09],[-.04,-.18],[.17,-.11],[-.29,.08],[-.08,.05],[.18,.09],[.31,0]].forEach((v,i)=>{
  rose(cx+v[0]*W*.78,by+v[1]*H*.45,45*s,40*s,i*.42).forEach(p=>{p.p=rand(0,7);particles.push(p)});
 });
 // stems and bow
 for(let i=0;i<80;i++)particles.push({x:cx+rand(-38,38)*s,y:by+rand(5,90)*s,c:'green',kind:'stem',s:.7,p:rand(0,7)});
 for(let side of [-1,1])for(let t=0;t<Math.PI*2;t+=.045)particles.push({x:cx+side*(18+38*Math.sin(t))*s,y:by+65*s+Math.cos(t)*17*s,c:'gold',kind:'bow',s:.8,p:rand(0,7)});
 for(let side of [-1,1])for(let t=0;t<=1;t+=.012)particles.push({x:cx+side*(9+35*t+12*Math.sin(t*4))*s,y:by+(75+70*t)*s,c:'gold',kind:'bow',s:.8,p:rand(0,7)});
 particles.forEach(p=>{let dy=p.y-by,dx=p.x-cx;p.fx=cx+dx*.24;p.fy=by+dy*.72;p.tx=p.x;p.ty=p.y});
}
function draw(){
 ctx.clearRect(0,0,W,H);let now=performance.now()*.001,cx=W/2;
 stars.forEach(q=>{ctx.globalAlpha=.35+.45*Math.sin(now+q.p);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,7);ctx.fill()});
 particles.forEach(p=>{
  let e=1-Math.pow(1-progress,3),delay=p.kind==='rose'?.16:p.kind==='bow'?.42:0,k=clamp((e-delay)/(1-delay),0,1);
  let x=p.fx+(p.tx-p.fx)*k+Math.sin(now*1.5+p.p)*1.2+(pointer.x-W/2)*.006;
  let y=p.fy+(p.ty-p.fy)*k+Math.cos(now*1.3+p.p)+(pointer.y-H/2)*.006;
  let col=p.c==='pink'?'#f4a2c4':p.c==='white'?'#fff0df':p.c==='green'?'#a9b99a':'#f4dda0';
  ctx.globalAlpha=.6+.4*Math.sin(now*2+p.p);ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=4;
  ctx.beginPath();ctx.arc(x,y,p.s,0,7);ctx.fill();
 });
 ctx.shadowBlur=0;ctx.globalAlpha=1;
 if(progress>.35)for(let i=0;i<8;i++){let a=now*.4+i*Math.PI/4,x=cx+Math.cos(a)*Math.min(W*.32,130),y=H*.47+Math.sin(a)*Math.min(H*.17,120);ctx.fillStyle='#ffe7c9';ctx.globalAlpha=.8;ctx.fillRect(x-2,y,4,1);ctx.fillRect(x,y-2,1,4)}
 ctx.globalAlpha=1;requestAnimationFrame(draw);
}
function open(){progress=0;intro.classList.add('hide');hint.style.opacity=0;let start=performance.now();function bloom(t){progress=clamp((t-start)/2600,0,1);if(progress<1)requestAnimationFrame(bloom)}requestAnimationFrame(bloom);setTimeout(()=>name.classList.add('show'),1300);setTimeout(()=>message.classList.add('show'),2700)}
document.getElementById('openGift').addEventListener('click',open);
document.getElementById('replay').addEventListener('click',()=>{message.classList.remove('show');name.classList.remove('show');setTimeout(()=>{intro.classList.remove('hide');hint.style.opacity=1;progress=0},500)});
addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY});addEventListener('resize',resize);resize();requestAnimationFrame(draw);
})();
