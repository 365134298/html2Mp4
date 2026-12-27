if(!shots.length)throw Error('没有镜头');
let cursor=0;
const starts=shots.map(s=>{
 if(!(Number.isFinite(s.seconds)&&s.seconds>0&&typeof s.paint==='function'))throw Error('请检查镜头时长和绘制函数');
 const start=cursor;cursor+=s.seconds;return start;
});
const duration=cursor;
window.shotStarts=starts;
const chapters=shots.flatMap((s,i)=>s.chapter||!i?[[starts[i],s.chapter||'开场']]:[]);
$('seek').max=duration;
function fmt(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0')}
for(const [at,name] of chapters){
 const el=document.createElement('button');el.textContent=name;
 el.onclick=()=>jump(at);$('chapters').appendChild(el);
}
function draw(){
 const i=starts.findLastIndex(v=>v<=t),shot=shots[i],u=t-starts[i];
 g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 g.clearRect(0,0,W,H);g.save();
 shot.paint(u,clamp(u/shot.seconds),i);
 g.restore();
 if(shot.transition==='ink')wipe(u,i);
 $('seek').value=t;$('clock').textContent=fmt(t)+' / '+fmt(duration);
 Array.from($('chapters').children).forEach((b,j)=>b.classList.toggle('active',t>=chapters[j][0]&&t<(chapters[j+1]?.[0]??Infinity)));
}
