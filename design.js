(()=>{
"use strict";
const by=id=>document.getElementById(id),room=by("design"),desktop=by("design-desktop"),surface=by("design-surface"),icons=by("design-icons"),windows=by("design-windows"),tasks=by("design-tasks"),launch=by("design-launch-menu"),launcher=by("design-launcher"),announce=by("design-announcement");
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const button=(label,fn,cls)=>{const b=el("button",label,cls);b.type="button";b.onclick=fn;return b};
const para=(parent,text,cls)=>{if(text)parent.append(el("p",text,cls))};
const apps=[
 {id:"manorproject",name:"Rosewood Manor",glyph:"R",style:"app rose"},
 {id:"digital",name:"Digital Art",glyph:"✿",style:"folder rose",description:"Illustrations, digital paintings and visual experiments."},
 {id:"graphic",name:"Graphic Design",glyph:"A",style:"folder",description:"Branding, typography, editorial design and other graphic work."},
 {id:"photoshop",name:"Photo Editing",glyph:"◐",style:"folder violet",description:"Image manipulation, compositing and before-and-after studies."},
 {id:"learning",name:"Learning Design",glyph:"L",style:"folder olive",description:"Learning experiences, instructional design and educational projects."},
 {id:"interactive",name:"Interactive Projects",glyph:"✦",style:"folder rose",description:"Interactive worlds, experiences and playful experiments."},
 {id:"progress",name:"Works in Progress",glyph:"…",style:"folder",description:"Sketches, beginnings, unfinished ideas and future projects."},
 {id:"reel",name:"Studio Reel",glyph:"▷",style:"app violet"},
 {id:"notes",name:"Sticky Notes",glyph:"≋",style:"note"},
 {id:"wallpaper",name:"Wallpapers",glyph:"❋",style:"app olive"},
 {id:"trash",name:"Trash",glyph:"×",style:"trash"},
 {id:"secret",name:"Secret Folder",glyph:"☾",style:"folder violet"}
];
const presets=[
 {id:"rosewood",title:"Rosewood botanicals",image:"design-wallpaper-rosewood.jpg",alt:"Rich burgundy and blush roses on an antique dark canvas"},
 {id:"atelier",title:"Rain in the atelier",image:"atelier-room-v9.jpg",alt:"A flower-filled artist studio and rain-streaked window"},
 {id:"moonlight",title:"The listening room",image:"listening-room-v11.jpg",alt:"A moonlit room with a leather chair, record player and fireplace"},
 {id:"velvet",title:"Red velvet",image:"darkroom-room-v12.jpg",alt:"Crimson photographic darkroom"},
 {id:"winter",title:"Winter at the manor",image:"reading-room-winter-v6.jpg",alt:"A candlelit manor room and snow outside gothic windows"},
 {id:"spring",title:"Spring at the manor",image:"reading-room-spring-v6.jpg",alt:"The manor in spring"}
];
const defaults={projects:[],wallpapers:[],notes:[{text:"Make something beautiful today.",color:"rose"},{text:"A little moonbeam keeps a secret.",color:"cream"}],secretTitle:"A little moonbeam",secretText:"Curiosity is a little form of magic.",trash:[]};
let data=defaults,loaded=false,failed=false,secret=false,wallpaperId="rosewood",customWall=null,customUrl="",positions={},notes=[],notesEdited=false,stack=10,active=null;
let workspaceOffered=false;
const instances=new Map(),iconsById=new Map(),appBy=id=>apps.find(a=>a.id===id);
const KEY="rosewood-design-desktop-v1";
function readLocal(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch{return {}}}
const saved=readLocal();
if(saved.positions&&typeof saved.positions==="object")positions=saved.positions;
if(typeof saved.wallpaper==="string")wallpaperId=saved.wallpaper;
if(Array.isArray(saved.notes)){notesEdited=true;notes=saved.notes.filter(n=>n&&typeof n.text==="string").slice(0,12).map(n=>({text:n.text.slice(0,500),color:["rose","cream","olive"].includes(n.color)?n.color:"rose"}))}
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify({positions,wallpaper:wallpaperId==="custom"?"rosewood":wallpaperId,...(notesEdited?{notes}:{})}))}catch{}}
const imageAllowed=v=>typeof v==="string"&&(/^data:image\/(jpeg|png|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(v)||/^(?:design-[\w.-]+|reading-room-[\w.-]+|atelier-room-v9|listening-room-v11|darkroom-room-v12|writing-room-v10|reflections-room-v8|library-room-v7)\.(?:jpg|jpeg|png|webp|gif)$/i.test(v));
function modelWallpapers(){return [...presets,...(Array.isArray(data.wallpapers)?data.wallpapers.filter(w=>w&&imageAllowed(w.image)&&typeof w.id==="string"):[]),...(customWall?[customWall]:[])]}
function applyWallpaper(id){const w=modelWallpapers().find(w=>w.id===id)||presets[0];wallpaperId=w.id;desktop.style.setProperty("--desktop-bg",'url("'+w.image+'")');saveLocal();return w}
function resetNotes(){notes=(Array.isArray(data.notes)?data.notes:defaults.notes).filter(n=>n&&typeof n.text==="string").slice(0,12).map(n=>({text:n.text.slice(0,500),color:["rose","cream","olive"].includes(n.color)?n.color:"rose"}));notesEdited=false;saveLocal();renderSticky()}
function renderSticky(){const preview=by("design-sticky-preview");preview.replaceChildren();notes.slice(0,2).forEach((n,i)=>{const b=button(n.text||"Blank note",()=>openApp("notes"),"design-sticky "+n.color);b.setAttribute("aria-label","Open sticky note "+(i+1)+": "+n.text.slice(0,80));preview.append(b)})}
function image(src,alt,cls){const i=el("img",undefined,cls);i.src=src;i.alt=alt||"";i.loading="lazy";return i}
function glyph(app){const n=el("span",app.glyph,"design-glyph "+app.style);n.setAttribute("aria-hidden","true");return n}
function visibleApps(){return apps.filter(a=>a.id!=="secret"||secret)}
function layoutIcons(force=false){
 if(room.hidden)return;const W=surface.clientWidth,H=surface.clientHeight;if(!W||!H)return;
 const mobile=W<=700,iw=mobile?83:104,ih=mobile?84:91,stepY=mobile?88:(H<440?76:99),stepX=mobile?87:110,
 rows=Math.max(1,Math.min(5,Math.floor((H-18)/stepY)));
 visibleApps().forEach((app,index)=>{const n=iconsById.get(app.id);if(!n)return;const p=force?null:positions[app.id],x=Number.isFinite(p?.x)?p.x*W:12+Math.floor(index/rows)*stepX,y=Number.isFinite(p?.y)?p.y*H:17+(index%rows)*stepY;n.style.left=Math.max(0,Math.min(W-iw,x))+"px";n.style.top=Math.max(0,Math.min(H-ih,y))+"px"})
}
function dragIcon(n,app){
 let drag=null,suppress=false;n.addEventListener("pointerdown",e=>{if(e.button!==0||e.pointerType==="touch"||surface.clientWidth<=700)return;drag={x:e.clientX,y:e.clientY,left:n.offsetLeft,top:n.offsetTop,id:e.pointerId,moved:false};n.setPointerCapture(e.pointerId)});
 n.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>7)drag.moved=true;if(!drag.moved)return;n.classList.add("is-dragging");n.style.left=Math.max(0,Math.min(surface.clientWidth-n.offsetWidth,drag.left+dx))+"px";n.style.top=Math.max(0,Math.min(surface.clientHeight-n.offsetHeight,drag.top+dy))+"px"});
 function end(e){if(!drag||e.pointerId!==drag.id)return;if(drag.moved){positions[app.id]={x:n.offsetLeft/surface.clientWidth,y:n.offsetTop/surface.clientHeight};saveLocal();suppress=true;setTimeout(()=>suppress=false,120)}drag=null;n.classList.remove("is-dragging")}
 n.addEventListener("pointerup",end);n.addEventListener("pointercancel",end);
 n.onclick=e=>{if(suppress&&e.detail!==0)return;openApp(app.id)}
}
function rebuildIcons(){icons.replaceChildren();iconsById.clear();launch.replaceChildren();visibleApps().forEach(app=>{const n=button("",()=>{},"design-icon");n.append(glyph(app),el("span",app.name,"design-icon-label"));n.setAttribute("aria-label","Open "+app.name);n.dataset.app=app.id;icons.append(n);iconsById.set(app.id,n);dragIcon(n,app);launch.append(button(app.name,()=>{toggleLauncher(false);openApp(app.id)}))});launch.append(button("Reset layout",()=>{toggleLauncher(false);by("design-reset-layout").click()}));layoutIcons()}
function toggleLauncher(on){launch.hidden=!on;launcher.setAttribute("aria-expanded",String(on))}
launcher.onclick=()=>toggleLauncher(launch.hidden);
desktop.addEventListener("pointerdown",e=>{if(!launch.hidden&&!launch.contains(e.target)&&!launcher.contains(e.target))toggleLauncher(false)});
desktop.addEventListener("keydown",e=>{if(e.key==="Escape"&&!launch.hidden){toggleLauncher(false);launcher.focus()}});
function activate(id,focus=false){const item=instances.get(id);if(!item)return;item.node.hidden=false;item.minimized=false;active=id;item.node.style.zIndex=String(++stack);for(const [k,v] of instances)v.node.classList.toggle("active",k===id);renderTasks();if(focus)item.node.focus({preventScroll:true})}
function minimize(id){const itm=instances.get(id);if(!itm)return;itm.cleanup?.();itm.minimized=true;itm.node.hidden=true;if(active===id){active=null;topWindow()}renderTasks();tasks.querySelector('[data-task="'+id+'"]')?.focus()}
function closeWindow(id){const itm=instances.get(id);if(!itm)return;itm.cleanup?.();itm.node.remove();instances.delete(id);if(active===id){active=null;topWindow()}renderTasks();iconsById.get(id)?.focus({preventScroll:true})}
function topWindow(){const list=[...instances.entries()].filter(([,r])=>!r.minimized).sort((a,b)=>Number(b[1].node.style.zIndex)-Number(a[1].node.style.zIndex));if(list.length)activate(list[0][0])}
function renderTasks(){tasks.replaceChildren();for(const [id,w] of instances){const b=button(appBy(id).name,()=>{if(active===id&&!w.minimized)minimize(id);else activate(id,true)},w.minimized?"minimized":"");b.dataset.task=id;b.setAttribute("aria-pressed",String(active===id&&!w.minimized));b.setAttribute("aria-label",(w.minimized?"Restore ":"Switch to ")+appBy(id).name);tasks.append(b)}}
function positionWindow(w,index=0){const W=surface.clientWidth,H=surface.clientHeight,width=Math.min(670,W-16),height=Math.min(536,H-14);w.style.width=Math.max(260,width)+"px";w.style.height=Math.max(220,height)+"px";w.style.left=Math.max(0,Math.min(W-width,Math.round(W*.24)+index*19))+"px";w.style.top=Math.max(0,Math.min(H-height,28+index*19))+"px"}
function maximize(item){const w=item.node,on=!w.classList.contains("maximized");w.classList.toggle("maximized",on);item.max.setAttribute("aria-label",on?"Restore window size":"Maximize window");item.max.textContent=on?"❐":"□"}
function moveWindow(item,bar){let drag=null;bar.addEventListener("pointerdown",e=>{if(e.button!==0||e.target.closest("button")||item.node.classList.contains("maximized")||surface.clientWidth<=700)return;const w=item.node;drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:w.offsetLeft,top:w.offsetTop};bar.setPointerCapture(e.pointerId);activate(item.id)});bar.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;const w=item.node;w.style.left=Math.max(0,Math.min(surface.clientWidth-w.offsetWidth,drag.left+e.clientX-drag.x))+"px";w.style.top=Math.max(0,Math.min(surface.clientHeight-w.offsetHeight,drag.top+e.clientY-drag.y))+"px"});bar.addEventListener("pointerup",()=>drag=null);bar.addEventListener("pointercancel",()=>drag=null)}
function openApp(id,focus=true){
 const app=appBy(id);if(!app||room.hidden||id==="secret"&&!secret)return;
 if(instances.has(id)){activate(id,focus);return}
 const node=el("section",undefined,"design-window"),bar=el("header",undefined,"design-titlebar"),h=el("h2",app.name),ctls=el("div",undefined,"design-window-controls"),body=el("div",undefined,"design-window-body");
 node.tabIndex=-1;node.setAttribute("role","region");node.setAttribute("aria-label",app.name+" window");
 const min=button("−",()=>minimize(id)),max=button("□",()=>maximize(item)),close=button("×",()=>closeWindow(id));min.setAttribute("aria-label","Minimize "+app.name);max.setAttribute("aria-label","Maximize window");close.setAttribute("aria-label","Close "+app.name);
 const item={id,node,body,max,minimized:false};ctls.append(min,max,close);bar.append(h,ctls);node.append(bar,body);windows.append(node);instances.set(id,item);positionWindow(node,Math.min(instances.size-1,4));if(id==="manorproject"){body.classList.add("design-workspace-body");if(surface.clientWidth>1000){node.style.width=Math.min(790,surface.clientWidth-250)+"px";node.style.left=Math.min(Math.round(surface.clientWidth*.235),surface.clientWidth-Math.min(790,surface.clientWidth-250))+"px"}node.style.height=Math.min(590,surface.clientHeight-14)+"px"}node.addEventListener("pointerdown",()=>activate(id));moveWindow(item,bar);renderApp(item);activate(id,focus)
}
function safeLink(url){if(typeof url!=="string")return "";if(/^#[a-z]+(?:-[a-z]+)*$/.test(url)&&document.getElementById(url.slice(1)))return url;try{const u=new URL(url);return u.protocol==="https:"?u.href:""}catch{return ""}}
function actionRow(parent,...nodes){const row=el("div",undefined,"design-actions");row.append(...nodes);parent.append(row);return row}
function link(parent,url,label){const safe=safeLink(url);if(!safe)return;const a=el("a",label||"View project","design-action");a.href=safe;if(!safe.startsWith("#")){a.target="_blank";a.rel="noopener noreferrer"}parent.append(a)}
function card(p,fn){const b=button("",fn,"design-card");if(imageAllowed(p.image))b.append(image(p.image,p.alt||p.title));else b.append(el("div","✧","design-card-mark"));b.append(el("strong",p.title||"Untitled project"));if(p.subtitle)b.append(el("small",p.subtitle));return b}
function allProjects(){return Array.isArray(data.projects)?data.projects.filter(p=>p&&typeof p.title==="string"):[]}
function comparison(parent,before,after,altBefore,altAfter,demo=false){
 const wrap=el("div",undefined,"design-comparison"),a=image(before,altBefore,"before"),b=el("div",undefined,"compare-after"),divider=el("div",undefined,"divider");b.append(image(after,altAfter));if(demo)a.style.filter="grayscale(1)";wrap.append(a,b,divider);parent.append(wrap);
 const row=el("label",demo?"Monochrome ":"Before ","design-compare-control"),slider=el("input");slider.type="range";slider.min="0";slider.max="100";slider.value="50";slider.setAttribute("aria-label","Reveal more of the edited image");row.append(slider,el("span",demo?"Color":"After"));slider.oninput=()=>{b.style.clipPath="inset(0 0 0 "+slider.value+"%)";divider.style.left=slider.value+"%"};parent.append(row)
}
function projectDetail(item,p){const body=item.body;body.replaceChildren();actionRow(body,button("← Back to folder",()=>renderPortfolio(item)));body.append(el("h2",p.title));para(body,p.subtitle,"design-muted");if(imageAllowed(p.before)&&imageAllowed(p.after))comparison(body,p.before,p.after,p.beforeAlt||"Before editing",p.afterAlt||"After editing");else if(imageAllowed(p.image))body.append(image(p.image,p.alt||p.title,"design-feature-image"));para(body,p.description);if(p.link)link(body,p.link,p.linkLabel);body.scrollTop=0}
function renderPortfolio(item){
 const body=item.body,app=appBy(item.id);body.replaceChildren();body.append(el("h2",app.name));para(body,app.description,"design-muted");const list=allProjects().filter(p=>p.category===item.id);
 if(list.length){const grid=el("div",undefined,"design-content-grid");list.forEach(p=>grid.append(card(p,()=>projectDetail(item,p))));body.append(grid)}
 else para(body,"This folder is ready for future projects.");
 if(item.id==="photoshop"){body.append(el("h3","Try a color study"));para(body,"A demonstration using the new Rosewood wallpaper. Slide to compare monochrome and color; this is an example interaction, not a claim about a personal Photoshop project.","design-muted");comparison(body,presets[0].image,presets[0].image,"Monochrome botanical wallpaper","Color botanical wallpaper",true)}
}
function renderNotes(item){
 const body=item.body;body.replaceChildren();body.append(el("h2","Sticky notes"));para(body,"These edits stay in this browser. Nothing is sent to Addrienne or published.","design-muted");
 notes.forEach((note,index)=>{const wrap=el("div",undefined,"design-note-row"),area=el("textarea"),select=el("select");area.value=note.text;area.maxLength=500;area.setAttribute("aria-label","Edit sticky note "+(index+1));area.oninput=()=>{note.text=area.value;notesEdited=true;saveLocal();renderSticky()};["rose","cream","olive"].forEach(c=>{const o=el("option",c[0].toUpperCase()+c.slice(1));o.value=c;select.append(o)});select.value=note.color;select.setAttribute("aria-label","Note "+(index+1)+" color");select.onchange=()=>{note.color=select.value;notesEdited=true;saveLocal();renderSticky()};wrap.append(area);actionRow(wrap,select,button("Remove note",()=>{notes.splice(index,1);notesEdited=true;saveLocal();renderSticky();renderNotes(item)}));body.append(wrap)});
 const add=button("＋ Add note",()=>{notes.push({text:"",color:"rose"});notesEdited=true;saveLocal();renderSticky();renderNotes(item);body.querySelectorAll("textarea")[notes.length-1]?.focus()});add.disabled=notes.length>=12;actionRow(body,add,button("Restore original notes",()=>{resetNotes();renderNotes(item)}))
}
function renderWallpapers(item){
 const body=item.body;body.replaceChildren();body.append(el("h2","Wallpaper collection"));para(body,"Choose a background for your own visit.","design-muted");const grid=el("div",undefined,"design-content-grid");
 modelWallpapers().forEach(w=>{const b=button("",()=>{applyWallpaper(w.id);announce.textContent=w.title+" applied.";renderWallpapers(item)},"design-card");b.append(image(w.image,w.alt||w.title),el("strong",w.title));b.setAttribute("aria-pressed",String(w.id===wallpaperId));if(w.id===wallpaperId)b.append(el("small","Currently applied"));grid.append(b)});body.append(grid);
 const label=el("label","Try an image from your own device (session only)","design-file-picker"),input=el("input");input.type="file";input.accept="image/jpeg,image/png,image/webp";input.onchange=()=>{const file=input.files[0];if(!file)return;if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>12*1024*1024){announce.textContent="Choose a JPG, PNG or WebP below 12 MB.";return}if(customUrl)URL.revokeObjectURL(customUrl);customUrl=URL.createObjectURL(file);customWall={id:"custom",title:"My local wallpaper",image:customUrl,alt:"Your selected local wallpaper"};applyWallpaper("custom");renderWallpapers(item)};label.append(input);body.append(label);actionRow(body,button("Restore Rosewood wallpaper",()=>{applyWallpaper("rosewood");renderWallpapers(item)}))
}
function renderTrash(item){const body=item.body;body.replaceChildren();body.append(el("h2","The creative cutting room"));para(body,"Not every idea makes the final cut. Sometimes the rejected concepts tell the best stories.","design-muted");const entries=Array.isArray(data.trash)?data.trash:[];if(!entries.length)para(body,"No discarded projects have been added yet.");else for(const p of entries){const e=el("article",undefined,"design-note-row");e.append(el("h3",p.title||"An abandoned idea"));if(imageAllowed(p.image))e.append(image(p.image,p.alt||p.title,"design-feature-image"));para(e,p.description);body.append(e)}}
const studies=[
 {name:"The Darkroom",before:"design-process-darkroom.jpg",after:"darkroom-room-v12.jpg",note:"The red safelight was the starting point. Romantic wallpaper, velvet and richer textures brought an intimate, seductive atmosphere to the room.",route:"#photography"},
 {name:"The Atelier",before:"design-process-atelier.jpg",after:"atelier-room-v9.jpg",note:"A flower garden, rainy window and a glass palette inspired by a cherished graduation gift make this a personal creative retreat.",route:"#gallery"},
 {name:"The Listening Room",before:"design-process-listening.jpg",after:"listening-room-v11.jpg",note:"The warm leather chair and fireplace stayed. A moonlit garden, vintage music keepsakes, a saxophone and a piano photograph made the room more personal.",route:"#music"}
];
const palette=[["Oxblood","#65353D"],["Dusty rose","#B77C80"],["Antique brass","#C7A16B"],["Sage","#707560"],["Parchment","#F4EAD9"],["Midnight","#241C19"]];
const reducedMotion=()=>typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function renderWorkspace(item){
 const body=item.body;item.cleanup?.();body.replaceChildren();body.classList.add("design-workspace-body");
 const brand=el("div",undefined,"design-workspace-heading");brand.append(el("div","Rosewood Manor","design-workspace-name"),el("span","Living design project","design-workspace-status"));body.append(brand);
 const layout=el("div",undefined,"design-workspace-layout"),side=el("aside",undefined,"design-workspace-sidebar"),canvas=el("section",undefined,"design-workspace-canvas");
 side.append(el("h3","Room studies"));const tabs=el("div",undefined,"design-study-tabs");side.append(tabs);side.append(el("h3","Color palette"));const colors=el("div",undefined,"design-swatches");
 for(const [name,hex] of palette){const sw=el("div",undefined,"design-swatch");const chip=el("span");chip.style.backgroundColor=hex;chip.setAttribute("aria-hidden","true");sw.append(chip,el("span",name),el("small",hex));colors.append(sw)}side.append(colors);
 side.append(el("h3","Type study"),el("p","Aa · Rosewood","design-type-sample"),el("small","Georgia / romantic serif","design-muted"));
 layout.append(side,canvas);body.append(layout);
 const select=(i)=>{item.study=i;const study=studies[i];canvas.replaceChildren();for(let j=0;j<tabs.children.length;j++)tabs.children[j].setAttribute("aria-pressed",String(i===j));
 const title=el("h3",study.name);canvas.append(title);
 const views=el("div",undefined,"design-study-views");for(const [label,src] of [["Early concept",study.before],["Approved artwork",study.after]]){const fig=el("figure");fig.append(image(src,study.name+" — "+label),el("figcaption",label));views.append(fig)}canvas.append(views);para(canvas,study.note,"design-process-note");const actions=actionRow(canvas,button("Open studio reel",()=>openApp("reel")));if(document.getElementById(study.route.slice(1)))link(actions,study.route,"Visit room");
 const note=el("div",undefined,"design-studio-memo"),prompt=button("Unfold a studio reminder",()=>{let timer;const msg="A work of art is allowed to keep becoming.";prompt.disabled=true;const output=el("p","","design-memo-text");output.setAttribute("aria-label",msg);note.append(output);let n=0;const stop=()=>{if(timer!==undefined){clearInterval(timer);timer=undefined}output.textContent=msg};item.cleanup=stop;if(reducedMotion()){stop();return}timer=setInterval(()=>{output.textContent=msg.slice(0,++n);if(n>=msg.length)stop()},45)});note.append(prompt);canvas.append(note)
 };
 studies.forEach((study,i)=>{const tab=button(study.name,()=>{item.cleanup?.();item.cleanup=null;select(i)},"design-study-tab");tabs.append(tab)});item.cleanup=null;select(item.study??0);
}
const reelFrames=[["The Manor","reading-room-winter-v6.jpg"],["The Inner Sanctum","reflections-room-v8.jpg"],["The Atelier","atelier-room-v9.jpg"],["The Writing Room","writing-room-v10.jpg"],["The Listening Room","listening-room-v11.jpg"],["The Darkroom","darkroom-room-v12.jpg"]];
function renderReel(item){
 const body=item.body;item.cleanup?.();body.replaceChildren();body.append(el("h2","A moment at Rosewood"));para(body,"A quiet, silent slideshow of the manor's rooms.","design-muted");const frame=el("figure",undefined,"design-reel-frame"),picture=image(reelFrames[0][1],reelFrames[0][0]),caption=el("figcaption",reelFrames[0][0]);frame.append(picture,caption);body.append(frame);
 let i=item.frame??0,timer;function show(next){i=(next+reelFrames.length)%reelFrames.length;item.frame=i;picture.src=reelFrames[i][1];picture.alt=reelFrames[i][0];caption.textContent=reelFrames[i][0]+" · "+(i+1)+" / "+reelFrames.length}
 const play=button("Play slideshow",()=>{if(timer!==undefined){stop();return}play.textContent="Pause slideshow";play.setAttribute("aria-pressed","true");timer=setInterval(()=>show(i+1),6500)});
 function stop(){if(timer!==undefined){clearInterval(timer);timer=undefined}play.textContent="Play slideshow";play.setAttribute("aria-pressed","false")}
 item.cleanup=stop;play.setAttribute("aria-pressed","false");actionRow(body,button("← Previous",()=>show(i-1)),play,button("Next →",()=>show(i+1)));show(i)
}
function renderApp(item){if(item.id==="manorproject")renderWorkspace(item);else if(item.id==="reel")renderReel(item);else if(item.id==="notes")renderNotes(item);else if(item.id==="wallpaper")renderWallpapers(item);else if(item.id==="trash")renderTrash(item);else if(item.id==="secret"){item.body.replaceChildren();item.body.append(el("h2",data.secretTitle||"A little moonbeam"));para(item.body,data.secretText)}else renderPortfolio(item);if(!loaded)para(item.body,"Loading the studio collection…","design-muted");else if(failed)para(item.body,"Could not load the personal collection. Refresh to try again.","design-muted")}
by("design-wallpaper-shortcut").onclick=()=>openApp("wallpaper");
by("design-moon").onclick=()=>{if(!secret){secret=true;rebuildIcons();announce.textContent="A secret folder appeared."}openApp("secret")};
by("design-show-desktop").onclick=()=>{for(const r of instances.values()){r.cleanup?.();r.minimized=true;r.node.hidden=true}active=null;renderTasks();announce.textContent="All windows minimized."};
by("design-reset-layout").onclick=()=>{positions={};saveLocal();layoutIcons(true);let i=0;for(const item of instances.values()){item.node.classList.remove("maximized");item.max.textContent="□";item.max.setAttribute("aria-label","Maximize window");positionWindow(item.node,i++)}announce.textContent="Desktop layout restored."};
function tickClock(){if(room.hidden)return;const d=new Date(),clock=by("design-clock");clock.dateTime=d.toISOString();clock.textContent=new Intl.DateTimeFormat(undefined,{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(d)}
function fit(){if(room.hidden)return;layoutIcons();for(const item of instances.values()){const w=item.node;if(!w.hidden&&!w.classList.contains("maximized")&&surface.clientWidth>700){w.style.left=Math.max(0,Math.min(w.offsetLeft,surface.clientWidth-w.offsetWidth))+"px";w.style.top=Math.max(0,Math.min(w.offsetTop,surface.clientHeight-w.offsetHeight))+"px"}}tickClock()}
function enter(){if(room.hidden){stopMusic();toggleLauncher(false);for(const r of instances.values())r.cleanup?.();return}requestAnimationFrame(()=>{fit();if(!workspaceOffered){workspaceOffered=true;if(surface.clientWidth>=920&&surface.clientHeight>=435)openApp("manorproject",false)}})}
// User-selected soundtrack, independent of the desktop and the silent reel.
const music=new Audio("design-music.mp3");music.preload="none";music.loop=true;
const musicWrap=by("design-audio-controls"),musicButton=button("Music: off",()=>musicEnabled?stopMusic():startMusic());
musicButton.title="Rose by SoulProdMusic";musicButton.setAttribute("aria-pressed","false");
const musicVolume=el("label","Volume","design-music-volume"),musicRange=el("input");
musicRange.type="range";musicRange.min=0;musicRange.max=100;musicRange.value=28;musicRange.setAttribute("aria-label","Design Studio music volume");musicVolume.append(musicRange);musicVolume.hidden=true;
let musicEnabled=false,musicToken=0;
function updateMusic(){musicButton.textContent=musicEnabled?"Music: on":"Music: off";musicButton.setAttribute("aria-pressed",String(musicEnabled));musicVolume.hidden=!musicEnabled}
function stopMusic(){musicToken++;musicEnabled=false;music.pause();updateMusic()}
async function startMusic(){
 if(room.hidden)return;const token=++musicToken;musicEnabled=true;music.volume=Number(musicRange.value)/100;updateMusic();musicButton.textContent="Loading music…";
 try{await music.play();if(token!==musicToken||!musicEnabled||room.hidden){if(!musicEnabled||room.hidden)music.pause();return}updateMusic()}
 catch{if(token!==musicToken)return;stopMusic();musicButton.textContent="Music unavailable. Try again."}
}
musicRange.oninput=()=>{music.volume=Number(musicRange.value)/100};
music.addEventListener("error",()=>{if(musicEnabled){stopMusic();musicButton.textContent="Music unavailable. Try again."}});
musicWrap.append(musicButton,musicVolume);
window.addEventListener("pagehide",stopMusic);
window.addEventListener("resize",fit);window.addEventListener("hashchange",enter);setInterval(tickClock,30000);
rebuildIcons();if(!notesEdited)resetNotes();else renderSticky();applyWallpaper(wallpaperId);enter();
fetch("design.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{data={...defaults,...d};loaded=true;if(!notesEdited)resetNotes();applyWallpaper(saved.wallpaper&&wallpaperId==="rosewood"?saved.wallpaper:wallpaperId);for(const item of instances.values())renderApp(item)}).catch(()=>{loaded=true;failed=true;for(const item of instances.values())renderApp(item)});
})();
