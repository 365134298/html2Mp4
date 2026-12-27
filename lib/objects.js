function coin(x,y,s=1){
 pos(x,y,s,()=>{
 C(0,0,26,"#9c601e","#f7ce7a",3);C(0,0,20,"#e6a841","#ba7729",2);
 A(-7,-7,14,14,"#72431b");L(-13,-13,6,-17,"#ffe4a5",2)
 })
}
function stack(x,y,n,p){
 for(let i=0;i<n;i++){
 let q=ease(p*n-i);
 if(!q)continue;
 let col=i%5,row=Math.floor(i/5),yy=y-row*40;
 g.save();g.globalAlpha*=q;
 coin(x+(col-2)*58,yy-(1-q)*240+Math.sin(q*P*3)*(1-q)*18,1);
 g.restore()
 }
}
function burst(x,y,p,c){
 if(p<0||p>1)return;
 g.save();g.globalAlpha*=1-p;
 for(let i=0;i<28;i++){
 let a=i*P/14,r=(60+rnd(i)*150)*ease(p);
 L(x+Math.cos(a)*r*.42,y+Math.sin(a)*r*.42,x+Math.cos(a)*r,y+Math.sin(a)*r,c,1+rnd(i)*5)
 }
 glow(x,y,200,c+"88");g.restore()
}
function clock(x,y,p,c){
 C(x,y,142,"#081824e8",c,3);C(x,y,125,"#10283a","#d9b66a55",2);
 for(let i=0;i<60;i++){
 let a=i*P/30,r=i%5?114:101;
 L(x+Math.sin(a)*r,y-Math.cos(a)*r,x+Math.sin(a)*120,y-Math.cos(a)*120,i%5?"#a9c4c57a":G,i%5?1:4)
 }
 for(let [a,r,w] of [[p*P*2,94,5],[p*P/6,63,9]])L(x,y,x+Math.sin(a)*r,y-Math.cos(a)*r,c,w);
 C(x,y,9,G)
}
function gem(x,y,s=1,light=false){
 pos(x,y,s,()=>{
 glow(0,0,140,light?"#ffae3755":"#55bcff55");
 path("M-72 -18L-40 -58H40L72 -18L0 70Z",light?"#b65319":"#080b20",G,3);
 path("M-72 -18L-40 -58H40L72 -18Z",light?"#ffdc77":"#435777");
 path("M-32 -18L0 -58L32 -18L0 70Z",light?"#fd8f36":"#161f3c",light?F:B,2);
 L(-72,-18,72,-18,F,2);L(-40,-58,-72,-18,F,4);
 })
}