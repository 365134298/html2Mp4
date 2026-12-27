function skyline(){
 const sky=g.createLinearGradient(0,0,0,H);
 sky.addColorStop(0,'#09162a');sky.addColorStop(.7,'#315875');sky.addColorStop(1,'#eba078');A(0,0,W,H,sky);
 glow(1210,336,245,'#ffd69161');C(1210,336,87,'#f4d4a2');
 for(let i=0;i<21;i++){
  let h=170+260*rnd(i),x=85*i-56;
  A(x,800-h,85,h,i%2?'#142a42':'#112238');
  for(let k=0;k<h/28-1;k++)for(let j=0;j<3;j++)A(x+11+22*j,818-h+27*k,11,10,rnd(90*i+3*k+j)>.68?'#f3c986':'#26415b');
 }
 A(0,724,W,176,'#081222');
 for(const x of [119,1010,1505])A(x,0,17,724,'#0d192b');
}
function deskWorker(x,y,s){
 pos(x,y,s,()=>{
 E(0,12,180,18,'#03091288');
 A(-152,-242,135,238,'#152338',32);
 A(-120,-206,114,202,'#354f68',35);
 const tilt=3*Math.sin(t*2);
 C(-46,-268+tilt,47,'#efb886');
 path('M-94 -248Q-117 -339 -46 -326L12 -308Q20 -280 -42 -286L-66 -242Z','#142034');
 C(-17,-270+tilt,4,K);
 path('M-112 -28L-108 -180Q-98 -250 -43 -227Q-17 -220 6 -50Z','#247e91');
 L(-65,-180,-20,-100,B,25);L(-20,-100,82,-114+tilt,'#eca579',17);
 path('M36 -92L69 -190H197L171 -92Z','#94b8ca','#d4e2da',4);C(117,-140,10,F);
 A(-38,-91,279,18,'#9c6344');A(196,-77,19,90,'#4b3131')
 })
}
function intervalBar(x,y,w,h,f,color){
 A(x,y,w,h,'#0a1424',8);if(f>0)A(x,y,w*clamp(f),h,color,8)
}
