(()=>{
"use strict";
const by=id=>document.getElementById(id),room=by("ellie"),scene=by("haven-scene"),dialog=by("haven-dialog"),title=by("haven-title"),content=by("haven-content");
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
const button=(t,fn)=>{const b=el("button",t);b.type="button";b.onclick=fn;return b};
const para=(t,cls)=>{const n=el("p",t,cls);content.append(n);return n};
const status=t=>{const p=para(t,"haven-status");p.setAttribute("role","status");return p};
const assets={};let data={dogs:[],objects:{},audio:{}},failed=false,serial=0,fetchTimer=0,videoPlaying=false,soundOn=false,musicOn=false,ambientTimer=0,epoch=0,activeEffect=null,effectTimer=0;
const sound=by("haven-sound"),music=by("haven-music"),volume=by("haven-volume"),musicVolume=by("haven-music-volume"),range=volume.querySelector("input"),musicRange=musicVolume.querySelector("input");
const safeSound=s=>typeof s==="string"&&/^(?:haven-[\w.-]+|cats-garden|entrance-page)\.(?:mp3|wav|m4a|ogg)$/i.test(s);
const safePhoto=s=>typeof s==="string"&&(/^(?:data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=\s]+)$/i.test(s)||/^haven-photo-[\w.-]+\.(?:jpe?g|png|webp)$/i.test(s));
const safeVideo=s=>typeof s==="string"&&/^haven-video-[\w.-]+\.(?:mp4|webm)$/i.test(s);
const safeCaptions=s=>typeof s==="string"&&/^haven-video-[\w.-]+\.vtt$/i.test(s);
function audio(src,loop=false){if(!safeSound(src))return null;const a=new Audio(src);a.preload="none";a.loop=loop;return a}
const halt=a=>{if(a){a.pause();try{a.currentTime=0}catch{}}};
async function play(a){if(!a)return false;try{await a.play();return true}catch{return false}}
const gains={birds:.8,heidi:.78,ellie:.72,reggie:.72,"reggie-pant":.75,squeak:.75,tags:.72,fetch:.8,treat:.7,page:.8};
function levels(){for(const [k,a] of Object.entries(assets)){if(a)a.volume=(k==="music"?Number(musicRange.value):Number(range.value))/100*(videoPlaying?0:(gains[k]??1))}}
function state(){sound.disabled=!assets.birds&&!Object.keys(assets).some(k=>k!=="music"&&assets[k]);sound.textContent=sound.disabled?"Haven sound: pending":soundOn?"Haven sound: on":"Haven sound: off";sound.setAttribute("aria-pressed",String(soundOn));volume.hidden=!soundOn;music.disabled=!assets.music;music.textContent=music.disabled?"Music: pending":musicOn?"Music: on":"Music: off";music.setAttribute("aria-pressed",String(musicOn));musicVolume.hidden=!musicOn}
function stopEffect(){clearTimeout(effectTimer);halt(activeEffect);activeEffect=null}
const effectLimits={"reggie-pant":5200,tags:3500,treat:4800};
async function effect(key){const a=assets[key];if(!a||!soundOn||room.hidden||videoPlaying)return false;stopEffect();activeEffect=a;levels();const ok=await play(a);if(activeEffect!==a){if(activeEffect!==a)halt(a);return false}if(!ok){activeEffect=null;return false}if(effectLimits[key])effectTimer=setTimeout(()=>{if(activeEffect===a)stopEffect()},effectLimits[key]);return true}
function schedule(){clearTimeout(ambientTimer);if(!soundOn||room.hidden)return;const choices=["heidi","reggie-pant","reggie"].filter(k=>assets[k]);if(!choices.length)return;const token=epoch;ambientTimer=setTimeout(()=>{if(token!==epoch||room.hidden||!soundOn)return;if(!dialog.open&&!activeEffect&&!videoPlaying)effect(choices[Math.floor(Math.random()*choices.length)]);schedule()},28000+Math.random()*42000)}
function stopSound(){epoch++;soundOn=false;clearTimeout(ambientTimer);halt(assets.birds);stopEffect();state()}
async function startSound(){if(soundOn||room.hidden||sound.disabled)return;soundOn=true;const token=++epoch;levels();state();if(assets.birds&&!await play(assets.birds)&&token===epoch){stopSound();sound.textContent="Haven sound: retry";return}if(token!==epoch){if(!soundOn)halt(assets.birds);return}schedule()}
function stopMusic(){musicOn=false;halt(assets.music);state()}
async function startMusic(){if(musicOn||room.hidden||!assets.music)return;musicOn=true;levels();state();if(!await play(assets.music)&&musicOn){stopMusic();music.textContent="Music: retry"}else if(room.hidden||!musicOn)halt(assets.music)}
range.oninput=musicRange.oninput=levels;
const loaded=fetch("haven.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{
 if(!Array.isArray(d.dogs))throw Error();data=d;
 for(const [k,s] of Object.entries(d.audio||{})){const a=audio(s,k==="birds"||k==="music");if(a){assets[k]=a;a.addEventListener("ended",()=>{if(activeEffect===a){clearTimeout(effectTimer);activeEffect=null}});a.addEventListener("error",()=>{if(activeEffect===a){clearTimeout(effectTimer);activeEffect=null};if(k==="birds"&&soundOn)stopSound();if(k==="music"&&musicOn)stopMusic()})}}
 levels();state();
}).catch(()=>{failed=true;state()});
sound.onclick=async()=>{await loaded;soundOn?stopSound():startSound()};music.onclick=async()=>{await loaded;musicOn?stopMusic():startMusic()};
let motion=!matchMedia("(prefers-reduced-motion: reduce)").matches;
function updateMotion(){by("haven-motion").textContent=motion?"Pause motion":"Resume motion";by("haven-motion").setAttribute("aria-pressed",String(motion));scene.classList.toggle("motion-paused",!motion);dialog.classList.toggle("motion-paused",!motion)}
by("haven-motion").onclick=()=>{motion=!motion;updateMotion()};updateMotion();
by("haven-clues").onclick=()=>{const on=by("haven-clues").getAttribute("aria-pressed")!=="true";by("haven-clues").setAttribute("aria-pressed",String(on));by("haven-clues").textContent=on?"✧ Hide clues":"✧ Show clues";scene.classList.toggle("show-clues",on)};
function reset(t){clearTimeout(fetchTimer);stopEffect();for(const v of content.querySelectorAll("video"))v.pause();videoPlaying=false;levels();title.textContent=t;content.replaceChildren();dialog.scrollTop=0}
function crop(r,name){const [x,y,w,h]=r,wrap=el("div",undefined,"haven-crop"),im=el("img");wrap.style.aspectRatio=w+"/"+h;wrap.style.width="min(100%, "+Math.round(w*1.45)+"px)";im.src="haven-room-v21.png";im.alt=name+" in the illustrated haven";im.style.width=1672/w*100+"%";im.style.left=-x/w*100+"%";im.style.top=-y/h*100+"%";wrap.append(im);return wrap}
function section(h,t){if(t){content.append(el("h3",h));para(t)}}
function gallery(d){const list=(d.photos||[]).filter(p=>p&&safePhoto(p.src));if(!list.length)return;const grid=el("div",undefined,"haven-photo-grid");for(const p of list){const f=el("figure"),im=el("img");im.src=p.src;im.alt=p.alt||"Photograph of "+d.name;im.loading="lazy";f.append(im,el("figcaption",p.caption||im.alt));grid.append(f)}content.append(grid)}
function videos(d){const list=(d.videos||[]).filter(v=>v&&safeVideo(v.src));if(!list.length)return;content.append(el("h3","Little moments in motion"));for(const v of list){const p=el("div"),player=el("video",undefined,"haven-video");player.src=v.src;player.controls=true;player.preload="none";player.playsInline=true;player.setAttribute("aria-label",v.title||"Video of "+d.name);if(safeCaptions(v.captions)){const t=el("track");t.kind="captions";t.srclang="en";t.label="English";t.src=v.captions;player.append(t)}p.append(el("h3",v.title||"A little memory"),player);if(v.description)p.append(el("p",v.description));if(v.transcript){const dt=el("details");dt.append(el("summary","Video transcript"),el("p",v.transcript));p.append(dt)}player.onplay=()=>{for(const other of content.querySelectorAll("video"))if(other!==player)other.pause();videoPlaying=true;stopEffect();levels()};const resume=()=>{videoPlaying=[...content.querySelectorAll("video")].some(a=>!a.paused&&!a.ended);levels()};player.onpause=player.onended=resume;player.onerror=()=>p.append(el("p","This video is currently unavailable.","haven-status"));content.append(p)}}
const reactions={heidi:"Heidi settles into the moment, content to be loved.",ellie:"A little greeting howl, just for you.",reggie:"Reggie is delighted to make another friend!"};
function profile(d){reset(d.name);if(d.crop)content.append(crop(d.crop,d.name));para(d.description);const a=el("div",undefined,"haven-actions"),s=el("p","","haven-status");s.setAttribute("role","status");a.append(button("Pet "+d.name,()=>{effect(d.id==="reggie"&&assets["reggie-pant"]?(Math.random()<.65?"reggie-pant":"reggie"):d.id);s.textContent=reactions[d.id]||"A little moment of love."}));if(d.id==="reggie")a.append(button("Play fetch",()=>open("fetch")));if(d.id==="ellie")a.append(button("Read the rescue story",()=>open("news")));content.append(a,s);section("How we met",d.arrival);section("Little memories",d.memories);section("Their story",d.journey);if(d.photos?.length){content.append(el("h3","Photographs"));gallery(d)}videos(d)}
function fetchGame(){reset("A game of fetch");content.append(crop([1138,535,500,338],"Reggie"));para("Reggie is always ready for just one more throw.");const stage=el("div",undefined,"haven-fetch-stage"),ball=el("div",undefined,"haven-ball");stage.setAttribute("aria-hidden","true");stage.append(ball);content.append(stage);let count=0;const s=el("p","Ready when you are!","haven-status");s.setAttribute("role","status");const throwButton=button("Throw the ball",()=>{throwButton.disabled=true;ball.classList.remove("flying");void ball.offsetWidth;ball.classList.add("flying");effect("fetch");s.textContent="There he goes!";fetchTimer=setTimeout(()=>{ball.classList.remove("flying");count++;s.textContent="Reggie brought it back! Fetches: "+count+". Again?";throwButton.disabled=false;effect("reggie")},2750)});const a=el("div",undefined,"haven-actions");a.append(throwButton,button("Squeak his toy",()=>{effect("squeak");s.textContent="Reggie is ready to play!"}));content.append(a,s)}
function objects(id){
 if(id==="fetch"){fetchGame();return}
 if(id==="album"){reset("The family photo album");effect("page");for(const d of data.dogs){content.append(el("h3",d.name));gallery(d);content.append(button("Read "+d.name+"’s story",()=>open(d.id)))}return}
 if(id==="news"){reset("Ellie’s rescue story");content.append(crop([735,386,110,66],"The newspaper clipping"));para("When Ellie went missing after a visit to the groomer in 2018, Theo helped find her. She had been injured, but she was finally home with her family. Her rescue made the local news.");const a=el("a","Read the original 2018 news article","haven-link");a.href="https://abc7ny.com/post/10-year-old-dog-lost-by-groomer-found-injured-in-ditch/4853716/";a.target="_blank";a.rel="noopener noreferrer";content.append(a);return}
 if(id==="tags"){reset("Collars and leashes");content.append(crop([785,19,190,245],"Collars and leashes"));para(data.objects.tags||"");const s=status("");content.append(button("Jingle the tags",()=>{effect("tags");s.textContent="Time for a little adventure."}));return}
 if(id==="toys"){reset("Reggie’s toy basket");content.append(crop([1400,470,270,263],"Reggie’s toys"));para(data.objects.toys||"");const s=status("");content.append(button("Squeak the bunny",()=>{effect("squeak");s.textContent="Reggie is all ears!"}),button("Play fetch",()=>open("fetch")));return}
 if(id==="treat"){reset("A little treat");content.append(crop([784,640,249,95],"The dog bowls"));para("Choose someone to spoil with a little make-believe treat.");const a=el("div",undefined,"haven-actions"),s=el("p","","haven-status");s.setAttribute("role","status");for(const d of data.dogs)a.append(button("Treat "+d.name,()=>{effect("treat");s.textContent=d.name+" enjoyed a little treat."}));content.append(a,s);return}
 if(id==="keepsakes"){reset("Little keepsakes");content.append(crop([550,354,115,64],"The paw dish and floral jar"));para(data.objects.keepsakes||"");return}
 reset("The Gentle Haven");para("A little story waiting to be told.")
}
async function open(id){const token=++serial;await loaded;if(token!==serial||room.hidden)return;const d=data.dogs.find(x=>x.id===id);if(d)profile(d);else objects(id);if(failed)status("The collection could not load. Try refreshing.");if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
for(const b of document.querySelectorAll("[data-haven]"))b.onclick=()=>{const d=b.closest("details");if(d)d.open=false;open(b.dataset.haven)};
by("haven-close").onclick=()=>dialog.close();
dialog.addEventListener("close",()=>{serial++;reset("")});
window.addEventListener("hashchange",()=>{if(room.hidden){serial++;stopSound();stopMusic();clearTimeout(fetchTimer);if(dialog.open)dialog.close();else reset("")}});
window.addEventListener("pagehide",()=>{stopSound();stopMusic();clearTimeout(fetchTimer);for(const v of content.querySelectorAll("video"))v.pause()});
})();
