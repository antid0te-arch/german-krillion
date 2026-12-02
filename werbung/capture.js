// Nimmt Spielszenen Bild für Bild auf (30 fps, 1080x1920), Zeit wird vollständig kontrolliert.
const {chromium}=require("playwright");const fs=require("fs");
const ROOT=__dirname+"/clips/";
const URL="file://"+require("path").resolve(__dirname,"../index.html")+"?hq";
const FPS=30, DT=1000/FPS;
const only=process.argv[2];
const TIER={rare:[2,8],vrare:[.5,2],epic:[.15,.5],legend:[0,.15]};

async function setup(b, ls){
  const c=await b.newContext({viewport:{width:432,height:768},deviceScaleFactor:2.5,hasTouch:true,isMobile:true});
  const p=await c.newPage();
  p.on("pageerror",e=>console.log("JS",e.message));
  await p.clock.install({time:new Date("2026-12-01T13:20:00+01:00")});
  if(ls) await p.addInitScript(v=>{try{for(const k in v)localStorage.setItem(k,v[k])}catch(e){}},ls);
  await p.goto(URL);await p.waitForTimeout(1500);
  await p.clock.pauseAt(new Date("2026-12-01T13:20:05+01:00"));
  return {c,p};
}
async function step(p,ms){
  await p.clock.runFor(ms);
  await p.evaluate(dt=>{for(const a of document.getAnimations()){if(a.__v===undefined){a.pause();a.__v=Number(a.currentTime)||0;}a.__v+=dt;try{a.currentTime=a.__v}catch(e){}}},ms);
}
function rec(name){const dir=ROOT+name+"/";fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});let n=0;
  return async(p,frames,each)=>{for(let i=0;i<frames;i++){if(each)await each(i);await step(p,DT);await p.screenshot({path:dir+String(n++).padStart(4,"0")+".jpg",type:"jpeg",quality:90});}};}
async function startDe(p){await p.click("#pickDe");await step(p,600);await (await p.$$("#startRow button"))[0].click();await step(p,1200);}
async function warm(p,ms){for(let t=0;t<ms;t+=100)await step(p,100);}

(async()=>{const b=await chromium.launch();
 // 1) Reine Fahrt, Oberfläche ausgeblendet, Vollgas
 if(!only||only==="drive"){const {c,p}=await setup(b);await startDe(p);
  await p.evaluate(()=>{document.querySelector(".ui").style.visibility="hidden";window.__vollgas.Scene.boost(300)});await warm(p,2500);
  const r=rec("drive");await r(p,150);await c.close();}
 // 2) Frage + Tippen
 if(!only||only==="type"){const {c,p}=await setup(b);await startDe(p);
  const a=await p.evaluate(()=>{const V=window.__vollgas,q=V.QBYID[V.S.qids[V.S.idx]];return q.answers.find(x=>x.p<.15).name});
  const r=rec("type");await r(p,20);
  for(const ch of a){await p.keyboard.type(ch);await r(p,3);}await r(p,20);await c.close();}
 // 3) Stufen-Zwischensequenzen
 for(const [k,[lo,hi]] of Object.entries(TIER)){if(only&&only!==k)continue;
  const {c,p}=await setup(b);await startDe(p);
  const a=await p.evaluate(([lo,hi])=>{const V=window.__vollgas,q=V.QBYID[V.S.qids[V.S.idx]];const x=q.answers.filter(x=>x.p>=lo&&x.p<hi).sort((a,b)=>b.name.length-a.name.length);return x.length?x[Math.min(x.length-1,1)].name:null},[lo,hi]);
  console.log(k,a);if(!a){await c.close();continue;}
  await p.fill("#answerInput",a);await step(p,100);
  const r=rec("cut-"+k);await r(p,4);await p.press("#answerInput","Enter");await r(p,k==="legend"?130:95);
  await c.close();}
 // 4) Ergebnis mit hochzählenden km
 if(!only||only==="result"){const {c,p}=await setup(b);await startDe(p);
  for(let i=0;i<7;i++){const a=await p.evaluate(i=>{const V=window.__vollgas,q=V.QBYID[V.S.qids[V.S.idx]];const s=q.answers.slice().sort((a,b)=>a.p-b.p);return s[Math.min(s.length-1,[0,3,1,6,2,0,4][i])].name},i);
   await p.fill("#answerInput",a);await p.press("#answerInput","Enter");await warm(p,500);if(await p.isVisible("#cut"))await p.click("#cut");await warm(p,1500);
   if(i<6){await p.click("#nextBtn");await warm(p,1200);if(await p.isVisible("#cut")){await p.click("#cut");await warm(p,800);}}}
  const r=rec("result");await r(p,3);await p.click("#nextBtn");await r(p,110);await c.close();}
 // 5) Garage mit freigeschalteten Autos
 if(!only||only==="garage"){const hist={"2026-11-20":{punkte:9000,km:9900,antworten:[],results:[]}};
  const {c,p}=await setup(b,{"vollgas-v2":JSON.stringify({history:hist})});
  const key=await p.evaluate(()=>Object.keys(localStorage));console.log("ls keys",key);
  await p.click("#garageBtn2");const r=rec("garage");await r(p,10);
  const cards=await p.$$(".carcard");for(let i=0;i<cards.length;i++){await p.evaluate(i=>{const el=document.querySelectorAll(".carcard")[i];el.scrollIntoView({block:"center"})},i);await r(p,9);}
  await c.close();}
 await b.close();})();
