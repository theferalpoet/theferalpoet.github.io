(()=>{
"use strict";
const by=id=>document.getElementById(id),room=by("cats"),scene=by("cats-scene"),dialog=by("cats-dialog"),title=by("cats-title"),content=by("cats-content");
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n},button=(t,fn)=>{const b=el("button",t);b.type="button";b.onclick=fn;return b},para=(t,cls)=>{const n=el("p",t,cls);content.append(n);return n};
let data={cats:[],objects:{}},failed=false,serial=0;
const hotspots=[...document.querySelectorAll("[data-cats]")];
const loaded=fetch("cats.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{
 if(!Array.isArray(d.cats))throw Error();
 data=d;for(const b of hotspots){const c=data.cats.find(c=>c.id===b.dataset.cats);if(!c?.name)continue;b.setAttribute("aria-label",c.name);const label=b.querySelector(".hotspot-label");if(label)label.textContent=c.name;else b.textContent=c.name}
}).catch(()=>{failed=true});
let motion=!(typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const motionButton=by("cats-motion"),clues=by("cats-clues");
function updateMotion(){motionButton.setAttribute("aria-pressed",String(motion));motionButton.textContent=motion?"Pause motion":"Resume motion";scene.classList.toggle("motion-paused",!motion);dialog.classList.toggle("motion-paused",!motion)}
motionButton.onclick=()=>{motion=!motion;updateMotion()};updateMotion();
clues.onclick=()=>{const on=clues.getAttribute("aria-pressed")!=="true";clues.setAttribute("aria-pressed",String(on));clues.textContent=on?"✧ Hide clues":"✧ Show clues";scene.classList.toggle("show-clues",on)};
const sound=by("cats-sound"),volumeLabel=by("cats-volume"),range=volumeLabel.querySelector("input");
function audio(src,loop=false){if(!src)return null;const a=new Audio(src);a.preload="none";a.loop=loop;return a}
const garden=audio(sound.dataset.garden,true),meows=(sound.dataset.meow||"").split(",").map(s=>audio(s.trim())).filter(Boolean),purr=audio(sound.dataset.purr);
let lastMeow=-1;
let birdFailed=false,soundOn=false,generation=0,timer=0,purrActive=false,purrButton=null,purrStatus=null;
const level=()=>Number(range.value)/100;
function levels(){if(garden)garden.volume=level()*(purrActive?.45:1);meows.forEach(a=>a.volume=level()*.85);if(purr)purr.volume=level()*.85}
function updateSound(){sound.disabled=!garden&&!meows.length;sound.textContent=sound.disabled?"Garden sound: pending":soundOn?(birdFailed?"Garden sound: meows only":"Garden sound: on"):"Garden sound: off";sound.setAttribute("aria-pressed",String(soundOn));volumeLabel.hidden=!soundOn;sound.title=birdFailed?"Birdsong could not load. Toggle sound off and back on to retry.":""}
function play(a){try{return Promise.resolve(a.play()).then(()=>true,()=>false)}catch{return Promise.resolve(false)}}
function halt(a){if(a){a.pause();try{a.currentTime=0}catch{}}}
function stopMeows(){meows.forEach(halt)}
function selectMeow(){const choices=meows.map((a,i)=>i).filter(i=>meows.length===1||i!==lastMeow);if(!choices.length)return null;lastMeow=choices[Math.floor(Math.random()*choices.length)];return meows[lastMeow]}
function scheduleMeow(delay){clearTimeout(timer);if(!soundOn||!meows.length||room.hidden)return;const token=generation;timer=setTimeout(async()=>{
 if(!soundOn||room.hidden||token!==generation)return;
 if(!purrActive){stopMeows();levels();const next=selectMeow();if(next)await play(next)}
 if(soundOn&&!room.hidden&&token===generation)scheduleMeow();
 },delay??(24000+Math.random()*40000))}
function stopSound(){generation++;soundOn=false;clearTimeout(timer);halt(garden);stopMeows();stopPurr();updateSound()}
async function startSound(){if(soundOn||room.hidden||(!garden&&!meows.length))return;const token=++generation;birdFailed=false;soundOn=true;levels();updateSound();scheduleMeow(9000+Math.random()*14000);if(garden){if(garden.error)garden.load();if(!await play(garden)&&token===generation){birdFailed=true;updateSound()}}if(token!==generation){if(!soundOn)halt(garden);return}}
sound.onclick=()=>soundOn?stopSound():startSound();range.oninput=levels;
if(garden)garden.addEventListener("error",()=>{if(soundOn){birdFailed=true;updateSound();if(!meows.length){stopSound();sound.textContent="Garden sound: retry"}}});
updateSound();
function stopPurr(){purrActive=false;halt(purr);levels();if(purrButton)purrButton.textContent="Pet the cat";if(purrStatus)purrStatus.textContent=""}
if(purr){purr.addEventListener("ended",()=>{stopPurr();if(purrStatus)purrStatus.textContent="A little purr, just for you."});purr.addEventListener("error",()=>{stopPurr();if(purrStatus)purrStatus.textContent="The purr could not play. Try again."})}
async function pet(){if(!purr||room.hidden)return;if(purrActive){stopPurr();return}stopMeows();purrActive=true;levels();purrButton.textContent="Stop purring";purrStatus.textContent="Purring softly…";const ok=await play(purr);if(!ok&&purrActive){stopPurr();if(purrStatus)purrStatus.textContent="The purr could not play. Try again."}}
function reset(t){stopPurr();purrButton=purrStatus=null;title.textContent=t;content.replaceChildren();dialog.scrollTop=0}
function crop(rect,name){const [x,y,w,h]=rect;const wrap=el("div",undefined,"cats-crop"),im=el("img");wrap.style.aspectRatio=w+"/"+h;wrap.style.width="min(100%, "+Math.round(w*1.5)+"px)";im.src="cats-room-v16.png";im.alt=name+" in the illustrated conservatory";im.style.width=1672/w*100+"%";im.style.left=-x/w*100+"%";im.style.top=-y/h*100+"%";wrap.append(im);return wrap}
function safePhoto(src){return typeof src==="string"&&(/^(?:data:image\/(?:jpeg|png|webp|gif);base64,[a-z0-9+/=\s]+)$/i.test(src)||/^cats-photo-[\w.-]+\.(?:jpe?g|png|webp)$/i.test(src))}
function section(heading,t){if(t){content.append(el("h3",heading));para(t)}}
function profile(c){
 reset(c.name);if(Array.isArray(c.crop)&&c.crop.length===4)content.append(crop(c.crop,c.name));para(c.description||"");
 section("How we met",c.arrival);section("Little memories",c.memories);section("Their story",c.journey);
 const photos=(Array.isArray(c.photos)?c.photos:[]).filter(p=>p&&safePhoto(p.src));
 if(photos.length){content.append(el("h3","Photographs"));for(const p of photos){const im=el("img",undefined,"cats-photo");im.src=p.src;im.alt=p.alt||"Photograph of "+c.name;content.append(im)}}
 const a=el("div",undefined,"cats-actions");purrButton=button("Pet the cat",pet);purrButton.disabled=!purr;purrStatus=el("p",purr?"":"A real purring recording will be added soon.","cats-status");purrStatus.setAttribute("role","status");a.append(purrButton);content.append(a,purrStatus);
}
function object(id){let key=id==="toys"?"Toy basket":id==="figurine"?"Little orange cat":"Butterfly outside";reset(key);const r={toys:[1253,536,188,160],figurine:[209,96,79,65],butterfly:[1534,97,75,60]}[id];content.append(crop(r,key));para(data.objects?.[id]||"");
 if(id==="butterfly"){const stage=el("div",undefined,"cats-butterfly-stage");const fly=el("span","🦋","cats-butterfly");stage.setAttribute("aria-hidden","true");stage.append(fly);content.append(stage);para("A little butterfly dances in the afternoon light.","cats-status")}
}
async function open(id){const token=++serial;await loaded;if(token!==serial||room.hidden)return;const c=data.cats.find(c=>c.id===id);if(c)profile(c);else if(["toys","figurine","butterfly"].includes(id))object(id);else{reset("The conservatory");para("This little story is waiting to be added.")}if(failed)para("The collection could not load. Try refreshing.","cats-status");if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
for(const b of hotspots)b.onclick=()=>{const d=b.closest("details");if(d)d.open=false;open(b.dataset.cats)};
by("cats-close").onclick=()=>dialog.close();
dialog.addEventListener("close",()=>{serial++;stopPurr();content.replaceChildren();purrButton=purrStatus=null});
window.addEventListener("hashchange",()=>{if(room.hidden){serial++;stopSound();stopPurr();if(dialog.open)dialog.close()}});
window.addEventListener("pagehide",()=>{stopSound();stopPurr()});
})();
