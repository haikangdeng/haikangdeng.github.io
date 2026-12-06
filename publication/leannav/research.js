"use strict";
(() => {
 const $=s=>document.querySelector(s);
 const mobile=matchMedia("(max-width:700px)"),credits=$(".credits");if(credits){credits.open=!mobile.matches;mobile.addEventListener("change",()=>{credits.open=!mobile.matches})}
 const initial=$(".caseFrame").cloneNode(true),tablist=$(".caseTabs"),tabs=[...tablist.querySelectorAll("button")];
 const keys=["calculus","algebra"];
 let mounted,cleanup;
 function select(key,updateUrl=false){
   if(!keys.includes(key))key="calculus";
   if(mounted===key)return;
   if(cleanup){cleanup();$(".caseFrame").replaceWith(initial.cloneNode(true))}
   mounted=key;
   tabs.forEach((t,i)=>{const current=keys[i]===key;t.tabIndex=current?0:-1;t.setAttribute("aria-selected",String(current))});
   $("#proof-example").setAttribute("aria-labelledby","tab-"+key);
   cleanup=mount(key==="algebra");
   if(updateUrl&&/^https?:$/.test(location.protocol)){const u=new URL(location.href);if(key==="calculus")u.searchParams.delete("example");else u.searchParams.set("example",key);history.replaceState(history.state,"",u)}
 }
 tabs.forEach((t,i)=>{t.onclick=()=>select(keys[i],true);t.onkeydown=e=>{const j={ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1}[e.key];if(j===undefined)return;e.preventDefault();select(keys[j],true);tabs[j].focus()}});
 tablist.hidden=false;select(new URLSearchParams(location.search).get("example"));window.addEventListener("popstate",()=>select(new URLSearchParams(location.search).get("example")));
 function mount(algebra){
 const atlas=$("#fullAtlas"),pair=$("#plotPair"),lib=$("#libpane"),info=$("#selectionInfo");
 const controller=new AbortController(),options={signal:controller.signal},sizers=[];
 const cohost=/^https?:$/.test(location.protocol)&&/\/research\/(?:index\.html)?$/.test(location.pathname);
 const data=JSON.parse($(algebra?"#algebraData":"#caseData").content.textContent),unit=new Map(data.units.map(u=>[u.id,u]));
 $("#caseCredit").textContent=algebra?"FATE-H 48 · Kimi":"MathlibMPR 014 · Gemini";
 $(".queryBand strong").textContent='"'+data.query+'"';
 $(".replay li:nth-child(2)").textContent=algebra?"Used by":"Shared dependency";
 if(cohost){const href=new URL("../",location.href);["map","via","end"].forEach((p,i)=>href.searchParams.set(p,data.library[i]));href.searchParams.set("walk","");href.searchParams.set("at","2");atlas.href=href;atlas.hidden=false}
 const say=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e};
 const svg=(tag,attrs,t)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(t)e.textContent=t;return e};
 const target=data.usedBy;
 const titles=algebra?{0:"Infinitely many symmetries",1:"Count the rationals",2:"Uncountably many complex numbers",3:"Size of the basis",4:"Extend a permutation",5:"Build an automorphism",6:"Evaluate on the basis",7:"Embed a basis element",8:"Distinguish symmetries",9:"Agreement on the basis",10:"Compare their values"}:
 {0:"Bound the change in f",1:"Project to the reals",2:"Continuity",3:"Differentiate",4:"Identify the derivative",5:"Derivative on the interval",6:"Ignore endpoints",7:"Bound the derivative",8:"Interior point",9:"Integrable bound",10:"Measurability",11:"Restrict the bound",12:"Integrable derivative",13:"Interval integrability",14:"Rewrite the difference",15:"Bound the integral",16:"Recover the norm",17:"Project the difference"};
 const notes={14:"The fundamental theorem of calculus turns an endpoint difference into an integral.",15:"Integrating the derivative bound gives an upper bound on the integral.",0:"The proof chooses a real-valued function F whose endpoint difference equals the size of the change in f."};
 const math={14:"F(b) − F(a) = ∫ₐᵇ F′",15:"|∫ₐᵇ F′| ≤ ∫ₐᵇ B",0:"‖f(b) − f(a)‖ ≤ ∫ₐᵇ B"};
 const labels=["One-sided derivative","Interval integrability","Ordinary derivative","Integral bound","Segment bound"], roles=["Dense match","Shared requirement","Theorem found","Dense match","Dense match"];
 const explain=["This version of the fundamental theorem of calculus assumes a right derivative.","Both theorems require the derivative to be integrable over the interval. The prover looked up other theorems with this requirement.","The proof already has an ordinary derivative on (a, b). This version of the fundamental theorem of calculus takes that hypothesis directly."];
 if(algebra){
   Object.assign(titles,{6:"Evaluate on the basis",10:"Compare their values",8:"Distinguish symmetries"});
   Object.assign(notes,{6:"The evaluation rule shows that the extended symmetry sends each basis element exactly where the permutation sends it.",10:"If the symmetries agree, so do their values at every basis element.",8:"Reading their values on the basis recovers the permutation. Different permutations therefore give different symmetries."});
   Object.assign(math,{6:"σₑ(i) = e(i)",10:"σ₁(i) = σ₂(i)",8:"σ₁ = σ₂ ⇒ e₁ = e₂"});
   labels.splice(0,5,"Basis equivalence","Extend equivalence","Evaluation rule","Algebraic closure","Galois restriction");
   roles.splice(0,3,"Another user","Inspected construction","Theorem found");
   explain.splice(0,3,"Another declaration using the same construction builds an equivalence from transcendence bases.","Kimi inspected this construction, then asked which declarations use it.","This rule tells Kimi how the extended equivalence acts on embedded elements. The proof applies it to calculate the image of a basis element.");
 }
 const buttons={proof:new Map(),library:new Map()};let frame=null, raf=0, activeNative=null,watch=null;
 function detail(side,id,name,signature,reveal=true){
   const proof=side==="proof",u=unit.get(id),known=Number.isInteger(id)&&id>=0;
   const title=proof?titles[id]:(known?labels[id]:name);
   const formal=proof?u.name:(known?data.library[id]:name),body=proof?notes[id]:(known?explain[id]:null);
   info.dataset.side=side;info.replaceChildren(say("small",proof?"Verified proof step":known?roles[id]:"Mathlib declaration"),say("h3",title));
   if(proof&&Object.hasOwn(algebra?{6:1,8:1,10:1}:{14:1,15:1,0:1},id)){info.append(say("div",math[id]));info.lastChild.className="caseMath"}
   if(body&&(!proof||!algebra||[6,8,10].includes(id)))info.append(say("p",body));
   if(proof&&u.deps.length){const related=say("p","Uses: "+u.deps.map(d=>titles[d]).join(" · "));related.className="proofPremises";info.append(related)}
   const type=proof?u.type:(data.signatures[formal]||signature),d=document.createElement("details");d.open=reveal;d.append(say("summary","Lean details"),say("code",formal));
   if(type&&!type.includes("Loading"))d.append(say("pre",type));info.append(d);
 }
 function mark(side,id){buttons[side].forEach((g,k)=>g.setAttribute("aria-pressed",String(k===id)));if(side==="proof")for(const p of $("#proofpane").querySelectorAll("[data-from]"))p.classList.toggle("near",+p.dataset.from===id||+p.dataset.to===id)}
 function pick(side,id){mark(side,id);detail(side,id)}
 let fullProof=false,proofObserver=null;
 function drawProof(){
  // Positions and display names are editorial; the links come only from the indexed proof.
  const rows=fullProof?(algebra?[[1,4,7],[2,5,6],[3,9],[10],[8],[0]]:[[6,3,1],[8,4,2],[7,10,5],[11,9,17],[12,15,16],[13],[14],[0]]):
                       (algebra?[[4,7],[10,6],[8],[0]]:[[5,13],[15,14],[0]]);
  const cols=fullProof?(algebra?[[0,1,2],[0,1,2],[0,1],[1],[2],[1]]:[[0,1,2],[0,1,2],[0,1,2],[0,1,2],[0,1,2],[0],[2],[1]]):
                       (algebra?[[1,2],[0,2],[1],[1]]:[[1,2],[.1,1.7],[.97]]);
  const shown=new Set(rows.flat()),units=[...shown].map(i=>unit.get(i));
  const previous=[...buttons.proof].find(([,g])=>g.getAttribute("aria-pressed")==="true")?.[0]??target;
  proofObserver?.disconnect();buttons.proof.clear();
  const short=algebra?["Infinite symmetries","Count rationals","Uncountable ℂ","Basis size","Extend permutation","Automorphism","Evaluate on basis","Embed basis","Injectivity","Basis agreement","Compare values"]:
  ["Bound change in f","Real projection","Continuity","Differentiate","Derivative rule","Interior derivative","Endpoints","Derivative bound","Interior point","Integrable bound","Measurability","Restrict bound","Integrability","Interval integral","Rewrite difference","Bound integral","Recover norm","Project difference"];
  const pane=$("#proofpane"),s=svg("svg",{role:"group","aria-labelledby":"proofScope"});pane.replaceChildren();pane.classList.toggle("excerpt",!fullProof);
  const ds=svg("defs",{});for(const [id,color] of [["base","#92aa9d"],["near","#487863"]]){const m=svg("marker",{id:"p-"+id,viewBox:"0 0 9 9",refX:8,refY:4.5,markerWidth:5,markerHeight:5,orient:"auto"});m.append(svg("path",{d:"M0 0L9 4.5L0 9Z",fill:color}));ds.append(m)}s.append(ds);pane.append(s);
  const edges=units.flatMap(u=>u.deps.filter(d=>shown.has(d)).map(d=>{const p=svg("path",{class:"proofEdge","data-from":d,"data-to":u.id});p.append(svg("title",{},titles[d]+" → "+titles[u.id]));s.append(p);return [d,u.id,p]}));
  const boundary=algebra?10:15,omitted=unit.get(boundary).deps.filter(i=>!shown.has(i));let stub;
  if(!fullProof&&omitted.length){stub=svg("g",{class:"omittedSteps",role:"button",tabindex:"0","aria-label":"Show omitted steps leading to "+titles[boundary]});
   stub.append(svg("title",{},"Omitted prerequisites: "+omitted.map(i=>titles[i]).join(" · ")),svg("path",{}),svg("rect",{x:-23,y:-10,width:46,height:20,rx:8}),svg("text",{"text-anchor":"middle",y:4},"···"));s.append(stub);
   const reveal=()=>{fullProof=true;drawProof();pick("proof",boundary);buttons.proof.get(boundary).focus({preventScroll:true})};
   stub.onclick=reveal;stub.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();reveal()}}
  }
  $("#proofScope").textContent=fullProof?"Full proof · "+unit.size+" steps":"Proof excerpt · "+shown.size+" of "+unit.size+" steps";
  const toggle=$("#proofToggle");toggle.setAttribute("aria-expanded",String(fullProof));toggle.querySelector("span").textContent=fullProof?"Back to excerpt":"Show full proof";toggle.querySelector("i").textContent=fullProof?"−":"···";
  for(const u of units){const i=u.id,g=svg("g",{role:"button",tabindex:"0","aria-label":titles[i],"data-case-node":i,class:i===target?"anchored":i===0?"conclusion":""});
   g.append(svg("title",{},titles[i]+" · "+u.name),svg("rect",{class:"proofPill",rx:8,height:24,y:-12}),svg("circle",{r:3.5}),svg("text",{"text-anchor":"middle",y:4},short[i]));
   g.onclick=()=>pick("proof",i);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick("proof",i)}};buttons.proof.set(i,g);s.append(g)}
  function layout(){const w=Math.max(250,pane.clientWidth),step=fullProof?(w<440?39:40):47,h=(rows.length-1)*step+48,xy=new Map();s.setAttribute("viewBox","0 0 "+w+" "+h);s.style.height=h+"px";
   rows.forEach((row,r)=>row.forEach((i,c)=>{const x=w*(.17+.325*cols[r][c]),y=22+r*step,g=buttons.proof.get(i),text=g.querySelector("text");text.removeAttribute("textLength");const ww=Math.min(w*(fullProof ? .31 : .33),Math.ceil(text.getComputedTextLength())+22);
    xy.set(i,[x,y,ww]);g.setAttribute("transform","translate("+x+","+y+")");const rect=g.querySelector("rect");rect.setAttribute("x",-ww/2);rect.setAttribute("width",ww);g.querySelector("circle").setAttribute("cx",ww/2-1);
    text.removeAttribute("textLength");if(text.getComputedTextLength()>ww-12){text.setAttribute("textLength",ww-12);text.setAttribute("lengthAdjust","spacingAndGlyphs")}
   }));
   if(stub){const [x,y]=xy.get(boundary);stub.setAttribute("transform",`translate(${x},${y-step})`);stub.querySelector("path").setAttribute("d",`M0 12 V${step-14}`)}
   for(const [a,b,p] of edges){const [x,y]=xy.get(a),[v,z]=xy.get(b),gap=z-y,sy=y+12,ey=z-14;
    if(gap>step*1.5&&Math.abs(x-v)<1){const side=x<w/2?-1:1,lane=x+side*(Math.min(w*.155,86)+3);p.setAttribute("d",`M${x} ${sy} C${x} ${sy+13},${lane} ${sy+6},${lane} ${sy+21} L${lane} ${ey-18} Q${lane} ${ey-8},${v} ${ey}`)}
    else p.setAttribute("d",`M${x} ${sy} C${x} ${sy+(ey-sy)*.45},${v} ${ey-(ey-sy)*.45},${v} ${ey}`)
   }schedule()}
  layout();proofObserver=new ResizeObserver(layout);proofObserver.observe(pane);mark("proof",shown.has(previous)?previous:target);
  if(!shown.has(previous)&&info.dataset.side==="proof")detail("proof",target)
 }
 function drawLibrary(){
  const side="library",ids=data.library.map((_,i)=>i),end=2,edges=data.walkEdges;
  const desc=algebra?"Two inspected declarations lead to their users":"From one-sided derivative through interval integrability to ordinary derivative";
  const s=svg("svg",{role:"group","aria-label":desc}),defs=svg("defs",{}),m=svg("marker",{id:"arrow-"+side,viewBox:"0 0 9 9",refX:8,refY:4.5,markerWidth:6,markerHeight:6,orient:"auto"}),ink="#a0bbad";m.append(svg("path",{d:"M0 0L9 4.5L0 9Z",fill:ink}));defs.append(m);s.append(defs);
  const paths=edges.map(()=>{const el=svg("path",{stroke:ink,"stroke-width":1.6,fill:"none","marker-end":"url(#arrow-"+side+")"});s.append(el);return el});
  const verbs=edges.map((_,i)=>{const t=svg("text",{class:"walkVerb","text-anchor":"middle"},algebra?"used by":["requires","needed by"][i]);s.append(t);return t});
  ids.forEach((id,i)=>{const name=labels[id],g=svg("g",{role:"button",tabindex:"0","aria-label":name,"data-case-node":id});g.classList.toggle("anchored",id===end);
   g.append(svg("rect",{x:-63,y:-38,width:126,height:72,fill:"transparent"}),svg("circle",{r:7}));
   if(id<3){g.append(svg("text",{class:"role",y:-31,"text-anchor":"middle"},roles[i].toUpperCase()),svg("text",{y:-14,"text-anchor":"middle"},name))}
   else {g.append(svg("text",{y:-17,"text-anchor":"middle"},name))}
   g.onclick=()=>pick(side,id);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(side,id)}};buttons[side].set(id,g);s.append(g)});
  $("#recordedLib").append(s);mark(side,end);
  function layout(){const w=Math.max(260,s.clientWidth||320),h=236,pad=Math.min(110,w*.23);
   const xy=algebra?[[w*.25,196],[w*.73,67],[w*.73,196],[w*.25,67]]:[[pad,150],[w*.51,198],[w-pad,150],[w*.26,51],[w*.68,51]];
   s.setAttribute("viewBox","0 0 "+w+" "+h);
   ids.forEach((id,i)=>buttons[side].get(id).setAttribute("transform","translate("+xy[i]+")"));
   edges.forEach(([a,b],i)=>{const [x,y]=xy[ids.indexOf(a)],[v,z]=xy[ids.indexOf(b)],dx=v-x,dy=z-y,L=Math.hypot(dx,dy);if(verbs[i]){verbs[i].setAttribute("x",(v+x)/2+(algebra&&x===v?24:0));verbs[i].setAttribute("y",(z+y)/2+(algebra?-2:28))}paths[i].setAttribute("d","M"+(x+dx/L*10)+" "+(y+dy/L*10)+" L"+(v-dx/L*11)+" "+(z-dy/L*11))});schedule()
  }layout();const obs=new ResizeObserver(layout);obs.observe(s);sizers.push(obs)
 }
 drawProof();drawLibrary();detail("library",2,undefined,undefined,false);
 $("#proofToggle").onclick=()=>{fullProof=!fullProof;drawProof()};
 function center(e,off={left:0,top:0}){const b=e.getBoundingClientRect(),p=pair.getBoundingClientRect();return{x:off.left+b.left+b.width/2-p.left,y:off.top+b.top+b.height/2-p.top}}
 const lanes=[...data.denseIds.map(()=>"dense"),...data.walkEdges.map(()=>"walk"),"return"];
 const beamPaths=lanes.slice(0,-1).map(kind=>{const path=svg("path",{class:kind+"Beam"});$("#rayLayer").append(path);return path});
 const trails=lanes.map(kind=>{const p=svg("path",{class:"traceTrail "+kind,pathLength:1,"stroke-dasharray":"1 1",visibility:"hidden"});$("#motionLayer").append(p);return p});
 const particles=lanes.map(kind=>{const dot=svg("circle",{class:kind+"Dot",r:kind==="dense"?3:4,visibility:"hidden"});$("#motionLayer").append(dot);return dot});
 function libraryPoint(id){
  if(frame&&lib.classList.contains("liveReady")){
   const doc=frame.contentDocument,node=doc?.querySelector('#mapnodes g[aria-label="'+CSS.escape(data.library[id])+'"] circle[fill]'),v=doc?.querySelector("#mapcanvas")?.getBoundingClientRect();
   if(node&&v){const r=node.getBoundingClientRect();if(r.top>=v.top&&r.bottom<=v.bottom&&r.left>=v.left&&r.right<=v.right)return center(node,frame.getBoundingClientRect())}return null;
  }return center(buttons.library.get(id).querySelector("circle"));
 }
 function attachArrow(){
  raf=0;if(!pair.isConnected)return;const b=pair.getBoundingClientRect(),dest=center(buttons.proof.get(target).querySelector("circle")),q=center($("#queryPort")),ns=data.library.map((_,i)=>libraryPoint(i)),from=ns[2];
  const overlay=$("#useOverlay");overlay.setAttribute("viewBox","0 0 "+b.width+" "+b.height);
  data.denseIds.forEach((n,i)=>{const v=ns[n],bend=i===2?Math.max(13,Math.min(q.x,v?.x??q.x)-40):q.x;beamPaths[i].setAttribute("d",v?`M${q.x} ${q.y} C${bend} ${q.y+30},${i===2?bend:v.x} ${v.y-28},${v.x} ${v.y-4}`:"")});
  data.walkEdges.forEach(([src,dst],i)=>{const a=ns[src],v=ns[dst];beamPaths[i+data.denseIds.length].setAttribute("d",a&&v?`M${a.x} ${a.y} L${v.x} ${v.y}`:"")});
  const x=from?.x+9,y=from?.y,tx=dest.x+11,ty=dest.y,rail=b.width-6,r=14;
  const path=from?`M${x} ${y} H${rail-r} Q${rail} ${y} ${rail} ${y-r} V${ty+r} Q${rail} ${ty} ${rail-r} ${ty} H${tx}`:"";$("#usePath").setAttribute("d",path);$("#useUnder").setAttribute("d",path)
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(attachArrow)}
 const resize=new ResizeObserver(schedule);resize.observe(pair);resize.observe($(".queryBand"));window.addEventListener("resize",schedule,options);schedule();
 function nativeSelection(){const d=frame.contentDocument, name=d.querySelector("#inspector h2")?.textContent;if(!name)return;
   if(name!==activeNative){activeNative=name;detail("library",data.library.indexOf(name),name,d.querySelector("#nodesig pre")?.textContent)}
   else if(info.dataset.side==="library"&&!info.querySelector("pre")){const type=d.querySelector("#nodesig pre")?.textContent;if(type&&!type.includes("Loading"))detail("library",data.library.indexOf(name),name,type)}
 }
 if(cohost){
  frame=document.createElement("iframe");frame.id="atlasFrame";frame.title=algebra?"Mathlib graph search for an equivalence evaluation rule":"Mathlib graph search for the fundamental theorem of calculus";frame.tabIndex=-1;
  const u=new URL(atlas.href);u.searchParams.set("embed","paper");u.searchParams.set("layout","linked");data.library.slice(3).forEach(name=>u.searchParams.append("hit",name));
  window.addEventListener("message",ev=>{if(ev.origin!==location.origin||ev.source!==frame.contentWindow||ev.data!=="leannav:atlas:ready")return;
    lib.classList.add("liveReady");$("#branchTools").hidden=false;$("#recordedLib").hidden=true;frame.removeAttribute("tabindex");const doc=frame.contentDocument;
    activeNative=doc.querySelector("#inspector h2")?.textContent;
    const canvas=doc.querySelector("#mapcanvas"),engage=e=>{if(e.target.closest?.("[data-n]")&&(e.type!=="keydown"||["Enter"," "].includes(e.key)))activeNative=null};
    canvas.addEventListener("pointerdown",engage,true);canvas.addEventListener("keydown",engage,true);
    watch?.disconnect();watch=new MutationObserver(()=>{schedule();nativeSelection()});watch.observe(doc.querySelector("#mapcanvas"),{attributes:true,childList:true,subtree:true});watch.observe(doc.querySelector("#inspector"),{childList:true,subtree:true});resize.observe(frame);doc.addEventListener("scroll",schedule,true);schedule()
  },options);frame.src=u;lib.append(frame)
 }
 document.querySelectorAll("[data-more]").forEach(btn=>btn.onclick=()=>{const doc=frame?.contentDocument,exp=doc?.querySelector('[data-expand="'+btn.dataset.more+'"]');if(exp&&!exp.disabled)exp.click()});
 const legend=[...document.querySelectorAll(".replay li")], reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const tracks=[...beamPaths,$("#usePath")],timing=[...data.denseIds.map((_,i)=>[260+i*65,1000+i*100]),...data.walkEdges.map((_,i)=>algebra?[1550,2750]:i?[2450,3200]:[1550,2300]),[3450,4700]];
 const period=6400;let run=0,startTime=0,elapsedAtStop=0,inView=false;
 function phase(n){
  if(pair.dataset.phase===String(n))return;
  pair.dataset.phase=String(n);legend.forEach((el,i)=>el.classList.toggle("current",i===n));
 }
 function tick(now){
  const elapsed=(now-startTime)%period;
  phase(elapsed<1450?0:elapsed<3350?1:elapsed<5200?2:-1);
  timing.forEach(([s,e],i)=>{const dot=particles[i],p=tracks[i],v=(elapsed-s)/(e-s),trail=trails[i];
   const d=p.getAttribute("d");if(d&&v>=0&&elapsed<e+500){trail.setAttribute("d",d);trail.setAttribute("visibility","visible");trail.setAttribute("stroke-dashoffset",1-Math.min(1,v));trail.style.opacity=Math.min(1,(e+500-elapsed)/500)}else trail.setAttribute("visibility","hidden");
   if(v<0||v>1||!d){dot.setAttribute("visibility","hidden");return}
   const point=p.getPointAtLength(p.getTotalLength()*v);dot.setAttribute("cx",point.x);dot.setAttribute("cy",point.y);dot.setAttribute("visibility","visible")
  });run=requestAnimationFrame(tick)
 }
 function syncPlayback(){
  const enabled=inView&&!document.hidden&&!reduced.matches;
  if(enabled&&!run){startTime=performance.now()-elapsedAtStop;run=requestAnimationFrame(tick)}
  if(!enabled&&run){elapsedAtStop=(performance.now()-startTime)%period;cancelAnimationFrame(run);run=0}
 }
 function motionPreference(){syncPlayback();if(reduced.matches){elapsedAtStop=0;phase(-1);[...particles,...trails].forEach(e=>e.setAttribute("visibility","hidden"))}}
 motionPreference();reduced.addEventListener("change",motionPreference,options);
 const visible=new IntersectionObserver(entries=>{inView=entries[entries.length-1].isIntersecting;syncPlayback()});visible.observe(pair);
 document.addEventListener("visibilitychange",syncPlayback,options);
 $("#traceUse").onclick=()=>{if(frame&&lib.classList.contains("liveReady")){const d=frame.contentDocument,n=d.querySelector("#mapnodepick"),target=[...n.options].find(o=>o.textContent===data.library[2]);if(target){n.value=target.value;n.dispatchEvent(new frame.contentWindow.Event("change"));d.querySelector("[data-fit]")?.click();activeNative=data.library[2]}}
   mark("library",2);pick("proof",target);buttons.proof.get(target).focus({preventScroll:true});schedule()};
 return ()=>{controller.abort();visible.disconnect();resize.disconnect();proofObserver?.disconnect();sizers.forEach(o=>o.disconnect());watch?.disconnect();cancelAnimationFrame(run);cancelAnimationFrame(raf)};
 }
})();
