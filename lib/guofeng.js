function pagoda(x,y,s){
 pos(x,y,s,()=>{
 L(0,-290,0,-172,"#101d29",6);
 C(0,-290,5,G);
 for(let i=0;i<5;i++){
 let a=-i*47-32,w=102-i*13;
 A(-w*.42,a-33,w*.84,48,"#0d1b2a");
 for(let j=-1;j<=1;j++)A(j*16-3,a-22,6,13,"#e3a75277");
 path(`M${-w} ${a-20} Q${-w*.52} ${a-15} 0 ${a-56} Q${w*.5} ${a-15} ${w} ${a-20} Q${w*.6} ${a+1} 0 ${a-7} Q${-w*.6} ${a+1} ${-w} ${a-20}Z`,"#0b1725","#bf985067",2)
 }
 })
}
function background(warm){
 let sky=g.createLinearGradient(0,0,0,900);
 sky.addColorStop(0,warm?"#151326":"#040e20");sky.addColorStop(.54,warm?"#7b4834":"#20465a");sky.addColorStop(1,"#07101d");
 A(0,0,W,H,sky);
 let sx=815+Math.sin(t*.035)*95;
 glow(sx,416,650,warm?"#ffb6617d":"#68b8d655");
 C(sx,420,149,warm?"#f7bd7190":"#b5d4db43");
 for(let i=0;i<90;i++)C(rnd(i)*1600,rnd(i+72)*450,.6+rnd(i+2)*1.8,`rgba(250,218,155,${.2+.4*(1+Math.sin(t+i))*.5})`);
 for(let j=0;j<4;j++){
 g.beginPath();g.moveTo(-10,900);
 for(let x=-10;x<=1630;x+=8){
 let a=x+t*(j+1)*.7;
 let y=420+j*73+Math.sin(a*.006+j*1.8)*62+Math.sin(a*.014+j*2)*26+Math.cos(a*.032+j)*8+Math.sin(a*.0019)*60;
 g.lineTo(x,y)
 }
 g.lineTo(1630,900);g.closePath();g.fillStyle=["#294052","#20384b","#132b3d","#0c2031"][j];g.fill();
 }
 for(let i=0;i<7;i++){
 let x=(rnd(43+i)*1900+t*6)%2200-300;
 E(x,403+i*36,240+rnd(i)*270,15+i*5,"#a0bccc0c")
 }
 pagoda(145,672,1.04);pagoda(1440,651,.85);
 for(let i=0;i<32;i++){
 let x=rnd(i+500)*1600,y=638+rnd(i+200)*40,w=35+rnd(i+100)*62;
 A(x-w/2,y,w,55,"#091b29");
 path(`M${x-w*.7} ${y} Q${x-w*.3} ${y} ${x} ${y-27} Q${x+w*.3} ${y} ${x+w*.7} ${y}Z`,"#0a1724","#a589493b");
 for(let j=-1;j<=1;j++)A(x+j*11-2,y+8,5,10,"#e2ab5980")
 }
 let water=g.createLinearGradient(0,675,0,900);water.addColorStop(0,"#112d40");water.addColorStop(1,"#06111f");A(0,680,1600,220,water);
 for(let i=0;i<100;i++){
 let x=(rnd(i+34)*1800+t*(3+i%4))%1800-120,y=686+rnd(i+49)*220;
 L(x,y,x+15+rnd(i+90)*100,y,"#a2d8e21c",1.5)
 }
 for(let i=0;i<35;i++){
 let y=688+i*6,x=sx+Math.sin(t+i*7)*65;
 L(x-i*2,y,x+i*2+27,y,warm?"#f6b96d32":"#bce6e52b",2)
 }
 for(let i=0;i<5;i++){
 let x=(t*22+i*53+89)%1900-130,y=220+i*13+Math.sin(t*.7+i)*17;
 let a=Math.sin(t*5+i)*7;
 path(`M${x-15} ${y-a} Q${x-4} ${y-4} ${x} ${y+3} Q${x+6} ${y-5} ${x+16} ${y-a}`,null,"#172531",3)
 }
 let v=g.createRadialGradient(800,420,200,800,420,1000);v.addColorStop(0,"#020a1308");v.addColorStop(1,"#020811df");A(0,0,1600,900,v)
}
const colors={凌:"#8ed5f4",武:"#ef9976",女:"#ef9ebc",地:"#b5a1e4",化:"#e8c37d",龙:"#79d5ca"};
const names={凌:"凌波",武:"物理",女:"女儿",地:"地府",化:"化生",龙:"龙宫"};
function hero(x,y,s,r,flip=1,light=false){
 const c=colors[r],ink="#091321";
 g.save();g.translate(x,y);g.scale(s*flip,s);
 const wave=Math.sin(t*3+x)*6;
 E(0,0,62,10,"#020b1588");
 if(light)glow(0,-84,155,c+"55");
 path(`M-11 -130 Q-57 -139 -83 ${-115+wave} Q-117 ${-93-wave} -135 ${-123+wave} Q-104 ${-74+wave} -70 -98 Q-31 -118 -5 -111Z`,c+"bc");
 if(r==="凌"){
 L(-51,-2,65,-187,"#c5a16a",5);
 path("M48 -158 L56 -192 L81 -217 L77 -185 L91 -182 L65 -163 L70 -184Z","#c4dce8",c,2)
 }else if(r==="武"){
 path("M-62 -21 L46 -155 L76 -178 Q77 -145 59 -124 L-48 -12Z","#a3b4c5",G,3);
 L(27,-145,65,-115,G,7)
 }else if(r==="化"){
 L(53,-7,53,-166,"#daa75c",5);C(53,-175,15,"#0d1d2d",G,3);
 for(let i=-1;i<2;i++)C(53+i*11,-158,5,G)
 }else if(r==="女"){
 path("M35 -70 Q16 -119 62 -145 Q94 -116 79 -81Z","#af586d",c,2);
 for(let i=0;i<5;i++)L(37,-69,36+i*11,-127+Math.abs(2-i)*7,c,1.4)
 }else if(r==="龙"){
 L(50,-5,50,-166,"#aaad83",5);
 C(50,-168,14,"#559eaf",c,3);glow(50,-168,43,c+"77");
 path("M38 -155 Q11 -190 49 -202 Q33 -178 55 -170 Q81 -183 67 -201 Q94 -178 62 -151",null,c,3)
 }else{
 path("M50 -7 L50 -171 Q113 -172 94 -116 Q84 -146 53 -142",null,c,5)
 }
 path("M-25 -53 L-35 -4 L-12 -3 L0 -45 L14 -3 L37 -3 L24 -55Z",ink,c,1.5);
 path(`M-23 -121 Q-36 -104 -45 -66 L-62 ${-19+wave} Q-28 -36 -9 -21 L10 -40 Q25 -14 56 -21 Q34 -74 26 -120Z`,ink,c,2.2);
 path("M-18 -117 L4 -75 L23 -119 L8 -115 L-2 -96Z",c);
 path("M-39 -83 L-22 -94 L-33 -44 L-50 -53Z",c+"45");
 L(-28,-65,29,-65,c,6);C(0,-65,5,G);
 path("M-26 -111 Q-55 -103 -48 -74 L-28 -69 L-14 -98Z",ink,c,2);
 path("M24 -111 Q52 -106 49 -82 L37 -69 L12 -94Z",ink,c,2);
 C(0,-148,33,ink,c,2);
 if(r==="化"){
 C(0,-151,29,"#3a3933",G,2);
 for(let j=-1;j<=1;j++)C(j*9,-163,2,G);
 for(let i=0;i<7;i++)C(-22+i*7,-115+Math.sin(i*P/6)*12,4,G)
 }else if(r==="女"){
 C(-28,-172,15,ink,c);C(24,-172,14,ink,c);C(-31,-168,7,c);
 path("M-21 -160 Q-45 -154 -52 -122 L-58 -98 Q-29 -120 -16 -136Z",ink,c,2)
 }else if(r==="龙"){
 path("M-18 -175 L-30 -204 L-12 -192 L-6 -179 M12 -177 L29 -206 L25 -180",null,G,5)
 }else{
 C(-7,-182,13,ink,c);
 path("M-35 -146 Q-41 -175 -12 -184 L2 -193 L30 -172 L36 -145 L9 -160 L-7 -148 L-11 -160Z",ink,c,2)
 }
 L(-30,-151,32,-151,c,4);C(14,-140,2.6,"#fff4ce");
 g.restore()
}
const mine=["凌","武","女","化","龙"],host=["凌","女","地","化","龙"];
function team(x,y,roles,p=1,scale=1,selected=-1){
 roles.forEach((r,i)=>show((p*5-i)*1.5,()=>{
 let xx=x+(i-2)*117*scale;
 hero(xx,y+Math.sin(t*2+i)*2,.77*scale,r,1,selected===i);
 T(names[r],xx,y+35*scale,26*scale,selected===i?G:F)
 }))
}
function monster(x,y,s){
 pos(x,y,s,()=>{
 glow(0,-80,170,"#e7654b35");
 path("M-46 -123Q-87 -141 -109 -176Q-106 -103 -58 -83L58 -83Q106 -103 109 -176Q87 -141 46 -123Z","#b98c53",G,3);
 path("M0 -165L-55 -141L-89 -93L-70 -34L-35 -12L0 7L35 -12L70 -34L89 -93L55 -141Z","#392636","#e79b6e",3);
 path("M-65 -102L-9 -77L-43 -73Z M65 -102L9 -77L43 -73Z",R);
 path("M-42 -51L-20 -16L-15 -53Z M42 -51L20 -16L15 -53Z",F);
 path("M0 -149L-9 -117L0 -105L9 -117Z",G)
 })
}
function scroll(x,y,w,h,p=1){
 g.save();g.translate(x,y);g.scale(1,Math.max(.001,ease(p)));
 let q=g.createLinearGradient(-w/2,0,w/2,0);
 q.addColorStop(0,"#a9743c");q.addColorStop(.08,"#e5bd83");q.addColorStop(.5,"#f4dfb4");q.addColorStop(.92,"#e7c28c");q.addColorStop(1,"#af7b42");
 A(-w/2,-h/2,w,h,q);g.strokeStyle="#8e4a3260";g.lineWidth=3;g.strokeRect(-w/2+19,-h/2+19,w-38,h-38);
 for(let i=0;i<120;i++)E((rnd(i)-.5)*w,(rnd(i+123)-.5)*h,2+rnd(i+456)*13,1,"#7f53200a");
 for(let a of [-1,1]){
 A(-w/2-23,a*h/2-15,w+46,30,"#63361f",9);
 A(-w/2-23,a*h/2-12,w+46,8,"#bd8c4f",5);
 for(let b of [-1,1])A(b*w/2-5,a*h/2-16,10,32,"#d7a760",3)
 }
 g.restore()
}
function book(x,y,s){
 pos(x,y,s,()=>{
 glow(0,-35,440,"#ffb94e74");
 for(let j=0;j<23;j++){
 let a=-P*.85+j*.102,r=220+rnd(j)*200;
 L(0,15,Math.cos(a)*r,Math.sin(a)*r,"#fcd18029",1+rnd(j)*3)
 }
 for(let a of [-1,1]){
 g.save();g.scale(a,1);
 for(let k=6;k>=0;k--){
 let d=k*5;
 path(`M0 ${14+d}Q96 ${-107+d} 265 ${-104+d}L265 ${28+d}Q94 ${12+d} 0 ${91+d}Z`,k===6?"#a43c2e":k?"#ba8c50":"#f2d494","#fce6b4",1)
 }
 for(let k=0;k<5;k++)path(`M32 ${2+k*12}Q135 ${-64+k*12} 236 ${-66+k*12}`,null,"#88643770",2);
 g.restore()
 }
 L(0,15,0,92,"#965a2a",3)
 })
}
function slash(x,y,p,c){
 if(p<0||p>1)return;
 g.save();g.translate(x,y);g.rotate(-.65);g.globalAlpha*=Math.sin(p*P);
 glow(0,0,135,c+"70");
 path("M-230 25Q0 -58 230 -13Q0 -18 -230 25Z",c);
 path("M-180 15Q0 -41 195 -11",null,F,4);
 g.restore()
}