(()=>{
"use strict";
const by=id=>document.getElementById(id),room=by("beyond"),scene=by("beyond-scene"),dialog=by("beyond-dialog"),title=by("beyond-title"),content=by("beyond-content");
const el=(t,s,cls)=>{const n=document.createElement(t);if(s!==undefined)n.textContent=s;if(cls)n.className=cls;return n};
const btn=(t,f)=>{let B=el("button",t);B.type="button";B.onclick=f;return B};
const para=(t,parent=content,cls)=>{if(t)parent.append(el("p",t,cls))};
const actions=(...nodes)=>{let x=el("div",undefined,"beyond-actions");x.append(...nodes);content.append(x)};
let data={places:[],objects:{}},failed=false,serial=0;
const loaded=fetch("beyond.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(!d||!Array.isArray(d.places))throw Error();data=d}).catch(()=>{failed=true});
let motion=!(typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const mb=by("beyond-motion"),cl=by("beyond-clues");
function updateMotion(){mb.textContent=motion?"Pause motion":"Resume motion";mb.setAttribute("aria-pressed",String(motion));scene.classList.toggle("motion-paused",!motion)}
mb.onclick=()=>{motion=!motion;updateMotion()};updateMotion();
cl.onclick=()=>{let on=cl.getAttribute("aria-pressed")!=="true";cl.textContent=on?"✧ Hide clues":"✧ Show clues";cl.setAttribute("aria-pressed",String(on));scene.classList.toggle("show-clues",on)};
const m=by("beyond-music"),s=by("beyond-sound"),mv=by("beyond-music-volume"),sv=by("beyond-sound-volume"),mr=mv.querySelector("input"),sr=sv.querySelector("input");
function audio(src,loop=false){if(!src)return null;let a=new Audio(src);a.loop=loop;a.preload="none";return a}
const music=audio(m.dataset.src,true),tick=audio(s.dataset.tick,true),birds=audio(s.dataset.birds,true),creak=audio(s.dataset.creak),cuckoo=audio(s.dataset.cuckoo);
let musicOn=false,soundOn=false,clockActive=false,mToken=0,sToken=0,clockToken=0,creakTimer=0,clockStatus=null,clockButton=null;
function levels(){const mlevel=Number(mr.value)/100,slevel=Number(sr.value)/100;if(music)music.volume=mlevel*(clockActive?.35:1);if(tick)tick.volume=slevel*(clockActive?.12:.6);if(birds)birds.volume=slevel*(clockActive?.12:.5);if(creak)creak.volume=slevel*.6;if(cuckoo)cuckoo.volume=slevel*.9}
function update(){m.disabled=!music;s.disabled=!tick&&!birds&&!creak;m.textContent=m.disabled?"Music: pending":musicOn?"Music: on":"Music: off";s.textContent=s.disabled?"Attic sounds: pending":soundOn?"Attic sounds: on":"Attic sounds: off";m.setAttribute("aria-pressed",String(musicOn));s.setAttribute("aria-pressed",String(soundOn));mv.hidden=!musicOn;sv.hidden=!soundOn}
function halt(a){if(a){a.pause();try{a.currentTime=0}catch{}}}
function play(a){try{return Promise.resolve(a.play()).then(()=>true,()=>false)}catch{return Promise.resolve(false)}}
function stopMusic(){++mToken;musicOn=false;halt(music);update()}
async function startMusic(){if(!music||room.hidden||musicOn)return;let token=++mToken;musicOn=true;levels();update();let ok=await play(music);if(token===mToken&&!ok){stopMusic();m.textContent="Music: retry"}else if(token!==mToken&&!musicOn)halt(music)}
function stopClock(){++clockToken;halt(cuckoo);clockActive=false;levels();if(clockButton)clockButton.textContent="Hear the cuckoo clock"}
function stopSounds(){++sToken;clearTimeout(creakTimer);soundOn=false;[tick,birds,creak].forEach(halt);stopClock();update()}
function scheduleCreak(){clearTimeout(creakTimer);if(!soundOn||!creak||room.hidden)return;const token=sToken;creakTimer=setTimeout(async()=>{if(!soundOn||room.hidden||token!==sToken)return;if(!clockActive){halt(creak);levels();await play(creak)}if(soundOn&&token===sToken)scheduleCreak()},35000+Math.random()*55000)}
async function startSounds(){if(room.hidden||soundOn||(!tick&&!birds&&!creak))return;const token=++sToken;soundOn=true;levels();update();const loops=[tick,birds].filter(Boolean);let results=await Promise.all(loops.map(play));if(token!==sToken){if(!soundOn)loops.forEach(halt);return}if(loops.length&&results.every(x=>!x)&&!creak){stopSounds();s.textContent="Attic sounds: retry";return}scheduleCreak()}
m.onclick=()=>musicOn?stopMusic():startMusic();s.onclick=()=>soundOn?stopSounds():startSounds();mr.oninput=sr.oninput=levels;update();
if(music)music.addEventListener("error",()=>{if(musicOn){stopMusic();m.textContent="Music: retry"}});
if(cuckoo)cuckoo.addEventListener("ended",()=>{stopClock();if(clockStatus)clockStatus.textContent="A little sound of home."});
async function ring(){if(!cuckoo||room.hidden)return;if(clockActive){stopClock();if(clockStatus)clockStatus.textContent="";return}const token=++clockToken;halt(creak);clockActive=true;levels();clockButton.textContent="Stop cuckoo";clockStatus.textContent="The cuckoo clock is chiming…";let ok=await play(cuckoo);if(token===clockToken&&!ok){stopClock();if(clockStatus)clockStatus.textContent="The clock could not play. Try again."}}
function reset(t){stopClock();clockStatus=clockButton=null;title.textContent=t;content.replaceChildren();dialog.scrollTop=0}
const crops={globe:[12,411,261,350],clock:[1293,0,365,498],map:[341,414,475,117],postcards:[414,503,275,151],journal:[687,520,410,209],compass:[1027,621,150,123],flowers:[814,423,198,130],wildlife:[1107,537,180,139],camera:[947,348,192,167],tickets:[1154,657,119,80],envelope:[401,653,182,104],souvenirs:[591,606,151,143],pouch:[1156,443,155,111],trunk:[920,775,145,111],photos:[432,268,568,169]};
function crop(id,alt){const [x,y,w,h]=crops[id],wrap=el("div",undefined,"beyond-crop"),im=el("img");wrap.style.aspectRatio=w+"/"+h;wrap.style.width="min(100%, "+Math.round(w*1.5)+"px)";im.src="beyond-room-v17.png";im.alt=alt+" in the illustrated attic";im.style.width=1672/w*100+"%";im.style.left=-x/w*100+"%";im.style.top=-y/h*100+"%";wrap.append(im);content.append(wrap)}
function safe(src){return typeof src==="string"&&(/^(?:data:image\/(?:jpeg|png|webp|gif);base64,[a-z0-9+/=\s]+)$/i.test(src)||/^beyond-photo-[\w.-]+\.(?:jpe?g|png|webp)$/i.test(src))}
function photos(entry){for(const p of Array.isArray(entry.photos)?entry.photos:[]){if(p&&safe(p.src)){let im=el("img",undefined,"beyond-photo");im.src=p.src;im.alt=p.alt||"Travel photograph";content.append(im)}}}
function entries(key){return (Array.isArray(data[key])?data[key]:[]).filter(x=>x&&typeof x.title==="string")}
function entry(key,i,label,id){const arr=entries(key),e=arr[i];if(!e)return collection(key,label,id);reset(e.title);para([e.category,e.date,e.location].filter(Boolean).join(" · "),content,"beyond-status");para(e.text);photos(e);if(e.route==="#bamberg"){const a=el("a","Visit Bamberg","beyond-link");a.href="#bamberg";a.onclick=()=>dialog.close();actions(a)}const controls=[btn("Back to "+label,()=>collection(key,label,id))];if(i>0)controls.push(btn("Previous",()=>entry(key,i-1,label,id)));if(i<arr.length-1)controls.push(btn("Next",()=>entry(key,i+1,label,id)));actions(...controls)}
function collection(key,label,id,desc){reset(label);if(id)crop(id,label);if(desc)para(desc);const arr=entries(key);if(!arr.length){para("This collection is waiting for new memories.","beyond-status");return}const grid=el("div",undefined,"beyond-grid");arr.forEach((e,i)=>{const b=btn(e.title,()=>entry(key,i,label,id));const sub=[e.category,e.date,e.location].filter(Boolean).join(" · ");if(sub)b.append(el("small",sub));grid.append(b)});content.append(grid)}
function places(){collection("places","Places I have called home","globe","Explore the chapters of a life across different places.")}
function clock(){reset("The cuckoo clock");crop("clock","The cuckoo clock");para(data.clockNote);clockStatus=el("p",cuckoo?"":"The clock sound will be added after a recording is chosen.","beyond-status");clockStatus.setAttribute("role","status");clockButton=btn("Hear the cuckoo clock",ring);clockButton.disabled=!cuckoo;const a=el("a","Visit Bamberg, Germany →","beyond-link");a.href="#bamberg";a.onclick=()=>dialog.close();actions(clockButton,a);content.append(clockStatus)}
function envelope(){reset("A sealed envelope");crop("envelope","A sealed envelope");para("A letter for the generations that come after me.");actions(btn("Open the envelope",()=>{reset(data.letterTitle||"To those who come after me");let sheet=el("article",undefined,"beyond-letter");para(data.letter||"These pages are waiting for words of my own.",sheet);content.append(sheet);actions(btn("Fold the letter away",envelope))}))}
function simple(id,label,desc){reset(label);crop(id,label);para(desc)}
async function open(id){const token=++serial;await loaded;if(token!==serial||room.hidden)return;
 if(id==="globe")places();else if(id==="map")collection("places","Journeys on the map","map",data.objects?.map);else if(id==="clock")clock();else if(id==="envelope")envelope();else if(id==="journal")collection("hikes","The hiking journal","journal","A collection of trails, landscapes, and the little things discovered along the way.");else if(id==="compass")collection("dreams","Paths not yet taken","compass","Places I dream of going, and adventures still waiting.");else if(id==="flowers")collection("flowers","Pressed wildflowers","flowers","A growing botanical collection of little treasures.");else if(id==="wildlife")collection("wildlife","Wildlife and little wonders","wildlife");else if(id==="postcards")collection("postcards","Postcards and memories","postcards",data.objects?.ribbon);else if(id==="camera"||id==="photos")collection("photos","Travel photography",id,data.objects?.camera);else if(id==="tickets")collection("tickets","Ticket stubs and journeys","tickets");else if(id==="pouch"||id==="souvenirs")collection("souvenirs","Little treasures",id,data.objects?.pouch);else simple("trunk","The travel trunk",data.objects?.trunk);
 if(failed)para("The personal collection could not load. Try refreshing.",content,"beyond-status");if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
document.querySelectorAll("[data-beyond]").forEach(b=>b.onclick=()=>{let d=b.closest("details");if(d)d.open=false;open(b.dataset.beyond)});
by("beyond-close").onclick=()=>dialog.close();dialog.addEventListener("close",()=>{++serial;stopClock();content.replaceChildren();clockStatus=clockButton=null});
window.addEventListener("hashchange",()=>{if(room.hidden){++serial;stopMusic();stopSounds();if(dialog.open)dialog.close()}});
window.addEventListener("pagehide",()=>{stopMusic();stopSounds()});
})();
