(()=>{
"use strict";
const by=id=>document.getElementById(id);
const room=by("entrance"),home=by("home"),page=by("entrance-page"),scene=by("entrance-scene"),art=by("entrance-art");
const knocker=by("entrance-knocker"),knockButton=by("entrance-knock-button"),enterButton=by("entrance-enter"),status=by("entrance-status"),entranceSound=by("entrance-sound"),manorSound=by("manor-sound"),homeMusic=by("home-music"),homeVolume=by("home-music-volume"),homeRange=homeVolume.querySelector("input");
const makeAudio=(src,loop=false)=>{const a=new Audio(src);a.preload="none";a.loop=loop;return a};
const ambient=makeAudio("entrance-ambience.mp3",true),pageFlip=makeAudio("entrance-page.mp3"),knocking=makeAudio("entrance-knock.mp3"),door=makeAudio("entrance-door.mp3"),music=makeAudio("home-music-box.mp3",true);
const KEY="rosewood-manor-sound-v1",secretMusic=by("secret-music");
let preference=false;try{preference=sessionStorage.getItem(KEY)==="on"}catch{}
let phase="page",transition=0,fadeTimer=0,musicOn=false,musicToken=0,activeView=null;
const overrides=new Map();
const reduced=()=>typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function cancelTransition(){if(transition){clearTimeout(transition);transition=0}}
function stop(a,reset=false){a.pause();if(reset)try{a.currentTime=0}catch{}}
function play(a,volume,restart=false){a.volume=volume;if(restart)try{a.currentTime=0}catch{}try{return Promise.resolve(a.play()).then(()=>true).catch(()=>false)}catch{return Promise.resolve(false)}}
function stopEntrance(){[ambient,pageFlip,knocking,door].forEach(a=>stop(a,true))}
function state(){entranceSound.textContent=preference?"Sound: on":"Sound: off";entranceSound.setAttribute("aria-pressed",String(preference));manorSound.textContent=preference?"Manor sound: on":"Manor sound: off";manorSound.setAttribute("aria-pressed",String(preference))}
function setPreference(on,clear=true){preference=!!on;if(clear)overrides.clear();try{sessionStorage.setItem(KEY,preference?"on":"off")}catch{}state()}
function musicState(){homeMusic.textContent=musicOn?"Music box: on":"Music box: off";homeMusic.setAttribute("aria-pressed",String(musicOn));homeVolume.hidden=!musicOn;if(secretMusic){secretMusic.textContent=homeMusic.textContent;secretMusic.setAttribute("aria-pressed",String(musicOn))}}
function stopMusic(){++musicToken;clearInterval(fadeTimer);fadeTimer=0;stop(music,true);musicOn=false;musicState()}
function startMusic(fade=false){
 if(musicOn)return;
 const token=++musicToken;musicOn=true;musicState();
 play(music,fade ? .001 : Number(homeRange.value)/100,true).then(ok=>{
  if(token!==musicToken){if(!musicOn)stop(music);return}
  if(!ok){stopMusic();homeMusic.textContent="Music box: try playing";return}
  if(fade){let start=Date.now();clearInterval(fadeTimer);fadeTimer=setInterval(()=>{if(!musicOn||token!==musicToken){clearInterval(fadeTimer);return}const f=Math.min(1,(Date.now()-start)/1400);music.volume=Math.max(.001,(Number(homeRange.value)/100)*f);if(f===1){clearInterval(fadeTimer);fadeTimer=0}},45)}
 });
}
homeRange.oninput=()=>{if(musicOn&&!fadeTimer)music.volume=Number(homeRange.value)/100};
homeMusic.onclick=()=>{overrides.set("home-music",!musicOn);if(musicOn)stopMusic();else startMusic()};
if(secretMusic)secretMusic.onclick=()=>homeMusic.click();
manorSound.onclick=()=>{setPreference(!preference);if(preference)startMusic();else stopMusic()};
function startAmbient(){if(preference&&!room.hidden)play(ambient,.3).then(ok=>{if(!preference||room.hidden||phase==="opening")stop(ambient);else if(!ok)status.textContent="Sound unavailable. You can still enter the manor."})}
function resetPage(){
 cancelTransition();stopEntrance();phase="page";scene.hidden=true;scene.classList.remove("opening");page.hidden=false;page.classList.remove("turning");
 knocker.disabled=false;knockButton.disabled=false;knockButton.hidden=false;enterButton.hidden=true;enterButton.disabled=false;status.textContent="Knock gently. You are welcome here.";state();
}
function begin(on){
 if(room.hidden||phase!=="page")return;setPreference(on);phase="turning";scene.hidden=false;knocker.disabled=true;knockButton.disabled=true;
 if(on){startAmbient();play(pageFlip,.64,true)}
 const finish=()=>{if(room.hidden||phase!=="turning")return;page.hidden=true;page.classList.remove("turning");phase="door";knocker.disabled=false;knockButton.disabled=false;knockButton.focus({preventScroll:true})};
 if(reduced())finish();else{page.classList.add("turning");transition=setTimeout(finish,1120)}
}
function knock(){
 if(room.hidden||phase!=="door")return;phase="knocking";knockButton.hidden=true;knocker.disabled=true;
 status.textContent="Someone is coming…";if(preference)play(knocking,.64,true);
 const reply=()=>{if(room.hidden||phase!=="knocking")return;phase="knocked";status.textContent="Oh, hello there. So glad you found your way.";enterButton.hidden=false;enterButton.focus({preventScroll:true})};
 transition=setTimeout(reply,preference?1500:450);
}
function enter(){
 if(room.hidden||phase!=="knocked")return;phase="opening";enterButton.disabled=true;
 stop(ambient);stop(knocking);stop(pageFlip);if(preference){play(door,.56,true);startMusic(true)}
 const season=by("season-window");if(season?.src&&!season.hidden)scene.style.setProperty("--entrance-interior",'url("'+season.src+'")');else scene.style.removeProperty("--entrance-interior");
 // The home music starts on this real user gesture, at a low level, and fades in.
 const finish=()=>{if(room.hidden||phase!=="opening")return;location.hash="home"};
 if(reduced())finish();else{scene.classList.add("opening");transition=setTimeout(finish,2350)}
}
by("entrance-with-sound").onclick=()=>begin(true);
by("entrance-without-sound").onclick=()=>begin(false);
by("entrance-back").onclick=()=>{resetPage();by("entrance-with-sound").focus({preventScroll:true})};
by("entrance-skip").addEventListener("click",()=>{setPreference(false);stopMusic();stopEntrance()});
entranceSound.onclick=()=>{setPreference(!preference);if(preference)startAmbient();else stopEntrance()};
knocker.onclick=knock;knockButton.onclick=knock;enterButton.onclick=enter;

// Existing room's own controls remain the source of truth. Opting in at the
// entrance requests their playback on arrival. A manually changed setting is
// remembered for this visit, and browsers may still require a local gesture.
const soundControls={
 gallery:["atelier-sound"],writing:["writing-sound"],music:["listening-fire-sound","listening-jazz-sound"],
 photography:["darkroom-effects-auto","darkroom-music-auto"],design:["design-music-auto"],sacred:["sacred-music"],cats:["cats-sound"],beyond:["beyond-music","beyond-sound"],guestbook:["guest-music","guest-effects"],garden:["garden-music","garden-sound"],kitchen:["kitchen-radio-power","kitchen-sounds"],ellie:["haven-sound","haven-music"],workshop:["workshop-sound","workshop-music"]
};
const dark=by("darkroom-audio-controls")?.querySelectorAll("button")||[];
if(dark[0])dark[0].id="darkroom-effects-auto";if(dark[1])dark[1].id="darkroom-music-auto";
const design=by("design-audio-controls")?.querySelector("button");if(design)design.id="design-music-auto";
for(const ids of Object.values(soundControls))for(const id of ids){const b=by(id);if(b)b.addEventListener("click",e=>{if(e.isTrusted)overrides.set(id,b.getAttribute("aria-pressed")!=="true")},true)}
function autoRoom(id){
 for(const control of soundControls[id]||[]){const b=by(control);if(!b)continue;const wanted=overrides.has(control)?overrides.get(control):preference;if(wanted&&b.getAttribute("aria-pressed")!=="true")b.click()}
}
function onRoute(){
 const id=(!room.hidden?"entrance":(!home.hidden?"home":location.hash.slice(1)));
 if(id===activeView)return;
 const previous=activeView;activeView=id;
 if(id==="entrance"){stopMusic();resetPage();return}
 cancelTransition();stopEntrance();
 if(id==="home"||id==="secret"){if((overrides.has("home-music")?overrides.get("home-music"):preference)&&!musicOn)startMusic();return}
 stopMusic();autoRoom(id);
}
window.addEventListener("hashchange",onRoute);
window.addEventListener("pagehide",()=>{cancelTransition();stopEntrance();stopMusic()});
state();musicState();onRoute();
})();
