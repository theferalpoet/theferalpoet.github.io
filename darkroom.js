(()=>{
"use strict";
const by=id=>document.getElementById(id),room=by("photography"),scene=by("darkroom-scene"),dialog=by("darkroom-dialog"),title=by("darkroom-title"),body=by("darkroom-content");
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const btn=(label,fn)=>{const n=el("button",label);n.type="button";n.onclick=fn;return n};
const para=(text,parent=body,cls)=>{if(text)parent.append(el("p",text,cls))};
const controls=(...nodes)=>{const p=el("div",undefined,"darkroom-actions");p.append(...nodes);return p};
const defaults={era:"Light, shadow and the art of seeing",intro:"",photographs:[],hanging:[],developing:"",rose:"",keepsake:"",enlarger:""};
let data=defaults,failed=false,session=0,cleanup=()=>{};
const loaded=fetch("darkroom.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Could not load photographs");return r.json()}).then(d=>{data={...defaults,...d}}).catch(()=>{failed=true});
const demos=[
 {id:"demo-rose",title:"The rose",category:"Botanical",rect:[468,140,113,134],alt:"A rose with drops of dew",demo:true},
 {id:"demo-arch",title:"The archway",category:"Architecture",rect:[602,146,105,144],alt:"An old stone arch and a shadowy path",demo:true},
 {id:"demo-portrait",title:"A quiet portrait",category:"Portraits",rect:[729,155,100,144],alt:"A woman in a dark gown seen from behind",demo:true},
 {id:"demo-lace",title:"The detail in the lace",category:"Details",rect:[847,154,102,143],alt:"An elegant hand and embroidered lace sleeve",demo:true}
];
function validImage(v){return typeof v==="string"&&(/^data:image\/(jpeg|png|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(v)||/^photo-[\w.-]+\.(jpg|jpeg|png|webp|gif)$/i.test(v))}
function personal(){return Array.isArray(data.photographs)?data.photographs.filter(p=>p&&validImage(p.image)):[]}
function photos(){const p=personal();return p.length?p:demos}
function lookup(id){return photos().find(p=>p.id===id)}
function crop(x,y,w,h,alt=""){const wrap=el("div",undefined,"darkroom-crop"),im=el("img");wrap.style.aspectRatio=w+"/"+h;wrap.style.width="min(100%, "+Math.round(w*2.35)+"px)";im.src="darkroom-room-v12.jpg";im.alt=alt;im.style.width=1672/w*100+"%";im.style.left=-x/w*100+"%";im.style.top=-y/h*100+"%";wrap.append(im);return wrap}
function image(p){if(p.demo)return crop(...p.rect,p.alt);const i=el("img",undefined,"darkroom-photo");i.src=p.image;i.alt=p.alt||p.title||"Photograph";return i}
function print(p,caption=true){const frame=el("div",undefined,"darkroom-print");frame.append(image(p));if(caption)para(p.title+(p.demo?" · Illustrative study":""),frame,"darkroom-caption");return frame}
function details(p){para([p.date,p.category,p.medium].filter(Boolean).join(" · "),body,"darkroom-caption");para(p.story);if(p.demo)para("An illustrative photograph from the room artwork, not part of Addrienne's personal portfolio.",body,"darkroom-caption")}
function thumbnail(p,onClick){const b=btn(p.title||"View photograph",onClick);b.className="darkroom-thumb";b.prepend(image(p));return b}
function reset(){cleanup();cleanup=()=>{};body.replaceChildren()}
function showPhoto(p,back){reset();title.textContent=p.title||"Photograph";body.append(print(p));details(p);body.append(controls(btn("Back to collection",back)))}
function gallery(){
 reset();title.textContent="Through my lens";para(data.era,body,"darkroom-caption");para(data.intro);
 const list=photos(), categories=[...new Set(list.map(p=>p.category).filter(Boolean))];
 if(!personal().length)para("These illustrative studies let you explore the portfolio before the original photographs arrive.");
 const filter=el("select"),label=el("label","Explore by subject ");label.append(filter);const all=el("option","All photographs");all.value="";filter.append(all);categories.forEach(c=>{const o=el("option",c);o.value=c;filter.append(o)});
 const grid=el("div",undefined,"darkroom-grid");body.append(label,grid);
 function draw(){grid.replaceChildren();list.filter(p=>!filter.value||p.category===filter.value).forEach(p=>grid.append(thumbnail(p,()=>showPhoto(p,gallery))))}filter.onchange=draw;draw()
}
function developing(){
 title.textContent="Develop a photograph";para("Place a print in the virtual developing tray and watch the image emerge.");
 let pool=photos(),i=Math.max(0,pool.findIndex(p=>p.id===data.developing));
 const tray=el("div",undefined,"darkroom-tray"),liquid=el("div",undefined,"darkroom-liquid"),paper=el("div",undefined,"darkroom-paper");tray.append(liquid);liquid.append(paper);body.append(tray);
 const status=el("p","","darkroom-caption");status.setAttribute("role","status");
 let pending=0;
 const reveal=btn("Develop the print",()=>{if(reveal.textContent==="Reset print"){draw();return}clearTimeout(pending);paper.classList.add("revealed");reveal.disabled=true;next.disabled=true;status.textContent="The image is appearing in the tray…";pending=setTimeout(()=>{status.textContent=pool[i].title+(pool[i].demo?" · Illustrative study":"");next.disabled=false;reveal.textContent="Reset print";reveal.disabled=false;},motion?4900:40);});
 const next=btn("Choose another print",()=>{i=(i+1)%pool.length;draw()});
 function draw(){clearTimeout(pending);paper.classList.remove("revealed");paper.replaceChildren(print(pool[i],false));status.textContent="A fresh sheet of photographic paper.";reveal.textContent="Develop the print";reveal.disabled=false;next.disabled=false;paper.firstChild.style.transition=motion?"":"none"}
 body.append(controls(reveal,next),status);draw();cleanup=()=>clearTimeout(pending);
}
function negative(){
 title.textContent="From negative to positive";para("Look at a negative on the light table, then reveal the photograph.");
 let i=0,positive=false,pool=photos();
 const wrap=el("div",undefined,"darkroom-negative"),status=el("p","","darkroom-caption");status.setAttribute("role","status");
 const toggle=btn("Reveal positive",()=>{positive=!positive;draw()}),next=btn("Next negative",()=>{i=(i+1)%pool.length;positive=false;draw()});
 function draw(){wrap.classList.toggle("positive",positive);wrap.replaceChildren(print(pool[i],false));toggle.textContent=positive?"View negative":"Reveal positive";toggle.setAttribute("aria-pressed",String(positive));status.textContent=(positive?"Positive":"Negative")+" · "+pool[i].title+(pool[i].demo?" · Illustrative study":"")}
 body.append(wrap,controls(toggle,next),status);draw()
}
function contact(){
 title.textContent="The contact sheets";para("Select a frame to examine it as a full print.");
 const grid=el("div",undefined,"darkroom-grid");photos().forEach(p=>grid.append(thumbnail(p,()=>showPhoto(p,()=>{reset();contact()}))));body.append(grid);
}
function sequence(album){
 title.textContent=album?"The photograph albums":"The slide projector";para(album?"Turn the pages of the photographic collection.":"Advance the slides by hand, or sit back and watch.");
 const pool=photos(),wrap=el("div",undefined,album?"darkroom-book":"darkroom-screen"),caption=el("p","","darkroom-caption");caption.setAttribute("aria-live","polite");caption.setAttribute("aria-atomic","true");
 let i=0,interval=0;const prev=btn(album?"Previous page":"Previous slide",()=>{i=(i+pool.length-1)%pool.length;draw()}),next=btn(album?"Turn the page":"Next slide",()=>{i=(i+1)%pool.length;draw()});
 const play=btn("Play slideshow",()=>{if(interval)stop();else{interval=setInterval(()=>{i=(i+1)%pool.length;draw()},5500);play.textContent="Pause slideshow";play.setAttribute("aria-pressed","true")}});
 function stop(){clearInterval(interval);interval=0;play.textContent="Play slideshow";play.setAttribute("aria-pressed","false")}
 function draw(){wrap.replaceChildren(print(pool[i]));caption.textContent=(album?"Page ":"Slide ")+(i+1)+" of "+pool.length+(pool[i].story?" · "+pool[i].story:"")}
 const action=controls(prev,next);if(!album)action.append(play);if(pool.length===1){prev.disabled=true;next.disabled=true;play.disabled=true}
 body.append(wrap,action,caption);draw();cleanup=stop
}
function magnify(){
 title.textContent="Look closer";para("Use the loupe to enlarge a photograph and examine its details.");
 const pool=photos(),wrap=el("div",undefined,"darkroom-magnifier"),select=el("select"),label=el("label","Select a photograph "),zoom=el("input"),zoomLabel=el("label"," Magnification ");
 pool.forEach((p,i)=>{const o=el("option",p.title);o.value=i;select.append(o)});select.value="0";label.append(select);zoom.type="range";zoom.min="1";zoom.max="3";zoom.step=".1";zoom.value="1";zoom.setAttribute("aria-label","Magnification");zoomLabel.append(zoom);
 function draw(){wrap.replaceChildren(print(pool[Number(select.value)],false));wrap.firstChild.style.transform="scale("+zoom.value+")";wrap.firstChild.style.transformOrigin="50% 50%"}select.onchange=()=>{zoom.value=1;draw()};zoom.oninput=draw;body.append(controls(label,zoomLabel),wrap);draw()
}
function timer(){
 title.textContent="The darkroom timer";para("A small pause to look at the light. Start a thirty-second focus timer.");
 const display=el("div","0:30","darkroom-time"),status=el("p","","darkroom-caption");status.setAttribute("role","status");let tick=0;
 const start=btn("Start timer",()=>{clearInterval(tick);const until=Date.now()+30000;start.disabled=true;status.textContent="A moment to slow down.";tick=setInterval(()=>{const n=Math.max(0,Math.ceil((until-Date.now())/1000));display.textContent="0:"+String(n).padStart(2,"0");if(n===0){clearInterval(tick);start.disabled=false;status.textContent="Time to return to the light."}},200)});
 const resetTimer=btn("Reset",()=>{clearInterval(tick);display.textContent="0:30";status.textContent="";start.disabled=false});
 body.append(display,controls(start,resetTimer),status);cleanup=()=>clearInterval(tick)
}
function simple(label,rect,text){title.textContent=label;body.append(crop(...rect));if(text){const n=el("div",undefined,"darkroom-note");para(text,n);body.append(n)}}
async function open(id){const token=++session;await loaded;if(token!==session||room.hidden)return;reset();
 switch(id){
 case "camera":gallery();break;
 case "develop":developing();break;
 case "negatives":negative();break;
 case "film":contact();break;
 case "albums":sequence(true);break;
 case "projector":sequence(false);break;
 case "loupe":magnify();break;
 case "timer":timer();break;
 case "enlarger":simple("Under the enlarger",[116,0,356,548],data.enlarger);break;
 case "rose":simple("A little secret",[1305,263,183,225],data.rose);break;
 case "keepsake":simple("A portrait in a frame",[1408,301,134,162],data.keepsake||"A little space for a favorite portrait and its story.");break;
 default:if(/^print[0-3]$/.test(id)){const i=Number(id.slice(-1)),p=lookup(data.hanging?.[i])||demos[i];title.textContent=p.title;body.append(print(p));details(p)}
 }
 if(failed)para("The photograph collection could not be loaded. Refresh to try again.",body,"darkroom-caption");
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
document.querySelectorAll("[data-darkroom]").forEach(b=>b.onclick=()=>{const d=b.closest("details");if(d)d.open=false;open(b.dataset.darkroom)});
by("darkroom-close").onclick=()=>dialog.close();
dialog.addEventListener("close",()=>{session++;reset()});
const clues=by("darkroom-clues");clues.onclick=()=>{const on=clues.getAttribute("aria-pressed")!=="true";clues.setAttribute("aria-pressed",String(on));clues.textContent=on?"✧  Hide clues":"✧  Show clues";scene.classList.toggle("show-clues",on)};
const motionButton=by("darkroom-motion");let motion=!matchMedia("(prefers-reduced-motion: reduce)").matches;
function motionUpdate(){motionButton.setAttribute("aria-pressed",String(motion));motionButton.textContent=motion?"Pause motion":"Resume motion";scene.classList.toggle("motion-paused",!motion)}
motionButton.onclick=()=>{motion=!motion;motionUpdate()};motionUpdate();
// Audio controls are installed only for files actually included in this release.
const tracks=[];
function addTrack(label,filename,initial){const audio=new Audio(filename);audio.loop=true;audio.preload="none";audio.volume=initial/100;let on=false,pending=false;
 const wrap=by("darkroom-audio-controls"),button=btn(label+": off",async()=>{if(pending)return;if(on){stop();return}pending=true;try{await audio.play();if(room.hidden){stop();return}on=true;button.textContent=label+": on";button.setAttribute("aria-pressed","true");vol.hidden=false}catch{button.textContent=label+" unavailable";button.setAttribute("aria-pressed","false")}finally{pending=false}});
 button.className="scene-clues";button.setAttribute("aria-pressed","false");const vol=el("label",label+" volume ","darkroom-volume"),range=el("input");range.type="range";range.min=0;range.max=100;range.value=initial;range.setAttribute("aria-label",label+" volume");range.oninput=()=>audio.volume=Number(range.value)/100;vol.append(range);vol.hidden=true;
 function stop(){audio.pause();on=false;button.textContent=label+": off";button.setAttribute("aria-pressed","false");vol.hidden=true}
 wrap.append(button,vol);tracks.push(stop)
}
// DARKROOM_AUDIO_TRACKS
function leave(){if(room.hidden){session++;if(dialog.open)dialog.close();tracks.forEach(stop=>stop())}}
window.addEventListener("hashchange",leave);window.addEventListener("pagehide",()=>{tracks.forEach(stop=>stop());cleanup()});
})();
