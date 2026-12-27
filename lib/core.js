const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-Math.pow(1-clamp(x),3);
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const rnd=i=>Math.abs(Math.sin(i*127.19+31.7)*45731.27)%1;
const lerp=(a,b,p)=>a+(b-a)*p;
function L(x,y,a,b,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function C(x,y,r,c,s,w=2){g.beginPath();g.arc(x,y,Math.max(.01,r),0,2*P);g.fillStyle=c;g.fill();if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function E(x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,P*2);g.fillStyle=c;g.fill()}
function A(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
function path(d,c,s,w=2){let p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}}
function glow(x,y,r,c){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,"#00000000");g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
function T(s,x,y,z,c=F,align="center",font=serif,weight=700){
 g.save();g.textAlign=align;g.textBaseline="middle";g.font=`${weight} ${z}px ${font}`;g.shadowColor="#0007";g.shadowBlur=7;g.fillStyle=c;g.fillText(s,x,y);g.restore()
}
function rich(parts,x,y,z,max=1460){
 g.save();g.font=`700 ${z}px ${serif}`;g.textBaseline="middle";g.textAlign="left";
 let len=parts.reduce((a,b)=>a+g.measureText(b[0]).width,0),q=Math.min(1,max/Math.max(1,len));
 g.translate(x,y);g.scale(q,q);let k=-len/2;
 for(let [s,c] of parts){g.fillStyle=c||F;g.shadowColor="#0009";g.shadowBlur=9;g.fillText(s,k,0);k+=g.measureText(s).width}
 g.restore()
}
function show(p,fn,dy=28){p=ease(p);if(!p)return;g.save();g.globalAlpha*=p;g.translate(0,(1-p)*dy);fn();g.restore()}
function pos(x,y,s,fn){g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()}
function dust(){
 for(let i=0;i<47;i++){
 let x=rnd(i+32)*1600+Math.sin(t*.8+i)*15,y=900-((rnd(i+44)*900+t*(8+i%13))%900),r=.7+rnd(i)*2;
 C(x,y,r,"#fbd48b70")
 }
}
function edge(label){
 g.strokeStyle="#e1bb723d";g.lineWidth=1.5;g.strokeRect(25,24,1550,852);
 for(let [x,y,a,b] of [[25,24,1,1],[1575,24,-1,1],[25,876,1,-1],[1575,876,-1,-1]]){
 L(x,y,x+55*a,y,"#ddb86f",3);L(x,y,x,y+55*b,"#ddb86f",3);
 L(x+11*a,y+11*b,x+32*a,y+11*b,"#ddb86f80",2);L(x+11*a,y+11*b,x+11*a,y+32*b,"#ddb86f80",2)
 }



}
function divider(){L(800,213,800,693,"#f4d89c42");path("M800 438L811 450L800 462L789 450Z",G)}
function heading(a,b=""){rich([[a,F],[b,G]],800,145,65)}
function tail(parts,p=1){show(p,()=>{
 let q=g.createLinearGradient(140,0,1460,0);q.addColorStop(0,"#06111c00");q.addColorStop(.2,"#06111cdd");q.addColorStop(.8,"#06111cdd");q.addColorStop(1,"#06111c00");
 A(140,731,1320,96,q);rich(parts,800,778,44,1350)
})}
function wipe(u,i){
 if(i===0||u>.62)return;
 let p=smooth(u/.62);
 g.save();g.globalAlpha*=1-p;
 for(let k=0;k<8;k++){
 let x=(k+.5)*200+Math.sin(k*5)*30;
 C(x,430,(1-p)*1030,"#06111f")
 }
 g.restore()
}