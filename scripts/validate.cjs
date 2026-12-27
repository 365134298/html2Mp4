const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const cfg=JSON.parse(fs.readFileSync(path.join(root,'config.json'),'utf8').replace(/^\uFEFF/,''));
const file=process.argv[2];
if(!file||path.basename(file)!==file||!file.endsWith('.html'))throw Error('请指定 animations 中的 HTML 文件名');
const executablePath=[cfg.browserPath,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe',path.join(process.env.LOCALAPPDATA||'','Google/Chrome/Application/chrome.exe')].find(p=>p&&fs.existsSync(p));
(async()=>{
 const browser=await chromium.launch({executablePath});
 try{
 const page=await browser.newPage({offline:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(root,'animations',file)).href);
 await page.evaluate(()=>document.fonts.ready);
 await page.click('#sound');await page.click('#play');await page.waitForTimeout(400);
 assert(await page.evaluate(()=>run&&t>0&&ac?.state==='running'));
 await page.click('#play');await page.click('#sound');
 assert(await page.evaluate(()=>!run));
 const result=await page.evaluate(async()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const duration=window.videoDuration;
 const starts=window.shotStarts||Array.from({length:Math.ceil(duration/5)},(_,k)=>k*5);
 check(canvas.width===1920&&canvas.height===1080&&duration>0,'画幅或时长异常');
 for(const [i,b] of Array.from($('chapters').children).entries()){
  b.click();check(Math.abs(t-chapters[i][0])<1,'跳章失败')
 }
 $('seek').value=duration/2;$('seek').dispatchEvent(new Event('input'));
 check(Math.abs(t-duration/2)<.02,'拖动失败');
 renderFrame(duration);$('play').click();check(run&&t<.1,'重播失败');$('play').click();
 const issues=new Set(),original=g.fillText;
 g.fillText=function(text,x,y,...rest){
  if(/情[景境]推演|仅供参考|示例数据|金额单位|旨在说明|每枚代表|装备投入另计|本片仅|本视频仅/.test(text))issues.add('检查说明性文字 '+text);
  const w=g.measureText(text).width;
  const left=x-(g.textAlign==='center'?w/2:g.textAlign==='right'?w:0);
  for(const px of [left,left+w]){
   const p=g.getTransform().transformPoint({x:px,y});
   if(p.x<0||p.x>canvas.width||p.y<0||p.y>canvas.height)issues.add('文字越界 '+text)
  }
  return original.call(this,text,x,y,...rest)
 };
 const pages=[];
 for(let base=0;base<starts.length;base+=24){
  const out=document.createElement('canvas'),n=Math.min(24,starts.length-base),cols=Math.min(3,n);
  out.width=cols*400;out.height=Math.ceil(n/cols)*225;
  const ctx=out.getContext('2d');
  for(let j=0;j<n;j++){
   const k=base+j,start=starts[k],len=(starts[k+1]??duration)-start;
   for(const f of [0,.45,.84])await window.renderFrame(start+len*f);
   ctx.drawImage(canvas,j%cols*400,Math.floor(j/cols)*225,400,225);
  }
  pages.push(out.toDataURL('image/jpeg',.94).split(',')[1]);
 }
 for(const time of [0,duration/2,duration]){
  await window.renderFrame(time);const ref=canvas.toDataURL();
  await window.renderFrame(duration*.31);await window.renderFrame(time);
  check(ref===canvas.toDataURL(),'同一时间画面不一致 '+time)
 }
 return {pages,issues:[...issues],duration,count:starts.length}
 });
 result.pages.forEach((jpg,i)=>fs.writeFileSync(path.join(root,'output',path.parse(file).name+'-分镜-'+(i+1)+'.jpg'),Buffer.from(jpg,'base64')));
 console.log(result.duration+'秒，'+result.count+'个镜头');
 assert.deepEqual(errors,[]);assert.deepEqual(result.issues,[]);
 } finally{await browser.close()}
})();
