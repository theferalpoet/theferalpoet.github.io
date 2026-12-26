(()=>{
"use strict";
const by=id=>document.getElementById(id),room=by("music"),scene=by("listening-scene"),art=by("listening-art"),dialog=by("listening-dialog"),title=by("listening-title"),body=by("listening-content");
const make=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const button=(txt,fn)=>{const b=make("button",txt);b.type="button";b.onclick=fn;return b};
const para=(txt,root=body)=>{if(txt)root.append(make("p",txt))};
const list=v=>Array.isArray(v)?v:[];
const defaults={featured:{},records:[],artists:[],playlists:[],memories:[],soundtrack:[],elvis:"A tribute to Elvis.",jazz:"A little corner for jazz.",piano:"A little image inspired by music.",bracelet:"A tiny keepsake.",pause:"Take a seat and listen."};
let data=defaults,unavailable=false;
const loaded=fetch("listening.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{data={...defaults,...d}}).catch(()=>{unavailable=true});
function crop(x,y,w,h){const wrap=make("div",undefined,"listening-crop"),img=make("img");wrap.style.aspectRatio=w+"/"+h;wrap.style.width="min(100%, "+Math.round(w*1.25)+"px)";img.src="listening-room-v11.jpg";img.alt="";img.style.width=(1672/w*100)+"%";img.style.left=(-x/w*100)+"%";img.style.top=(-y/h*100)+"%";wrap.append(img);return wrap}
function safeUrl(raw,host){try{const url=new URL(raw);return url.protocol==="https:"&&url.hostname===host?url.href:""}catch{return ""}}
function makeLink(text,url){const a=make("a",text,"music-link");a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a}
function links(row,{search=true}={}){
 const wrap=make("div",undefined,"music-links"),term=[row.artist,row.title].filter(Boolean).join(" ").trim();
 const s=safeUrl(row.spotify,"open.spotify.com"),a=safeUrl(row.apple,"music.apple.com");
 if(s)wrap.append(makeLink("Listen on Spotify",s));
 else if(search&&term)wrap.append(makeLink("Find on Spotify","https://open.spotify.com/search/"+encodeURIComponent(term)));
 if(a)wrap.append(makeLink("Listen on Apple Music",a));
 else if(search&&term)wrap.append(makeLink("Find on Apple Music","https://music.apple.com/us/search?term="+encodeURIComponent(term)));
 return wrap
}
function card(row,search=true){
 const el=make("article",undefined,"music-card");
 if(row.title)el.append(make("h3",row.title));if(row.artist||row.date)el.append(make("p",[row.artist,row.date].filter(Boolean).join(" · "),"music-caption"));
 if(typeof row.image==="string"&&(/^data:image\/(png|jpeg|webp|gif);base64,/i.test(row.image)||/^music-[\w.-]+\.(jpg|jpeg|png|webp|gif)$/i.test(row.image))){const img=make("img");img.src=row.image;img.alt=row.alt||row.title||"Music keepsake";img.loading="lazy";el.append(img)}
 para(row.text,el);const buttons=links(row,{search});if(buttons.children.length)el.append(buttons);return el
}
function collection(key,label,rect,empty,search=true){
 title.textContent=label;if(rect)body.append(crop(...rect));const rows=list(data[key]);if(!rows.length){para(empty);return}
 const grid=make("div",undefined,"music-grid");rows.forEach(row=>grid.append(card(row,search)));body.append(grid)
}
function featured(){
 title.textContent="Now on the turntable";body.append(crop(1235,393,421,184));const row=data.featured;
 if(row?.title)body.append(card(row));else para("A favorite song will find its place here.");
 para("The record spins quietly; the links open the songs on your chosen streaming service.");
}
function simple(label,rect,text){title.textContent=label;body.append(crop(...rect));para(text)}
function fireside(isChair){
 title.textContent=isChair?"A listening pause":"By the fireplace";
 body.append(isChair?crop(75,263,690,490):crop(604,373,380,366));
 para(data.pause);const actions=make("div",undefined,"music-actions"),b=button(soundOn()?"Turn fireplace sound off":"Listen to the fireplace",async()=>{await toggleSound();b.textContent=soundOn()?"Turn fireplace sound off":"Listen to the fireplace"});actions.append(b);body.append(actions);
}
async function open(id){await loaded;if(room.hidden)return;body.replaceChildren();
 switch(id){
 case "record":case "wallrecord":featured();break;
 case "collection":collection("records","The record collection",[1004,567,393,374],"The first records will be placed here.");break;
 case "guitar":collection("artists","Favorite artists",[1405,44,187,170],"A collection of favorite artists.");break;
 case "radio":collection("playlists","Playlists for every mood",[1125,357,210,126],"Personal playlists will find their home here.",false);break;
 case "elvis":simple("A little Elvis",[724,57,160,204],data.elvis);body.append(links({title:"Elvis Presley"}));break;
 case "tickets":case "walltickets":collection("memories","Concert memories",[197,599,189,162],"Old ticket stubs, photographs and concert memories will be added here.",false);break;
 case "notebook":collection("soundtrack","The soundtrack of my life",[208,729,327,107],"A place for the songs that have carried me through different seasons of my life.");break;
 case "sax":simple("Jazz corner",[987,365,122,373],data.jazz);break;
 case "piano":simple("Piano memories",[49,591,139,135],data.piano);break;
 case "bracelet":simple("A little friendship bracelet",[218,677,101,84],data.bracelet);body.append(links({title:"Taylor Swift"}));break;
 case "fire":fireside(false);break;
 case "chair":fireside(true);break;
 }
 if(unavailable)para("The Listening Room collection could not be loaded. Please refresh after the site has deployed.");
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
document.querySelectorAll("[data-listening]").forEach(b=>b.onclick=()=>{const d=b.closest("details");if(d)d.open=false;open(b.dataset.listening)});
by("listening-close").onclick=()=>dialog.close();
const clues=by("listening-clues");clues.onclick=()=>{const on=clues.getAttribute("aria-pressed")!=="true";clues.setAttribute("aria-pressed",String(on));clues.textContent=on?"✧  Hide clues":"✧  Show clues";scene.classList.toggle("show-clues",on)};

// Localized motion: only the flame pixels and record label move, never the photograph.
const canvas=by("listening-animation"),ctx=canvas.getContext("2d");
const flame=document.createElement("canvas");flame.width=204;flame.height=178;const fc=flame.getContext("2d");
const label=document.createElement("canvas");label.width=256;label.height=256;const lc=label.getContext("2d");
const reduced=matchMedia("(prefers-reduced-motion: reduce)");let playing=!reduced.matches,frame=0,last=0,elapsed=0,ready=false;
function initTexture(){
 if(!art.complete||!art.naturalWidth||!lc||!fc)return;
 // Correct the perspective of the record label before rotation, then convert back to an ellipse.
 lc.drawImage(art,1386,420,98,29,0,0,256,256);
 // Copy nearby label color/texture over the spindle in the texture. The actual stationary spindle
 // is restored from the original photograph after the rotating label is drawn.
 lc.drawImage(art,1437,423,6,13,118,26,19,115);
 ready=true;
}
function fire(t){
 const x=684,y=434,w=204,h=178;fc.clearRect(0,0,w,h);
 for(let row=0;row<h;row+=2){
  const strength=Math.sin(Math.PI*row/h)*Math.max(0,1-row/h);
  const dx=strength*(Math.sin(t*6.1+row*.087)*7+Math.sin(t*3.7-row*.052)*4);
  const dy=strength*Math.sin(t*5.2+row*.043)*2.5;
  fc.drawImage(art,x-8,y+row+dy,w+16,2,x*0+dx-8,row,w+16,2.2);
 }
 // Feather into the untouched original pixels so the firebox edges, log pile and surrounding
 // furniture remain absolutely still.
 fc.globalCompositeOperation="destination-in";
 fc.save();fc.translate(102,85);fc.scale(1,.89);
 const mask=fc.createRadialGradient(0,0,44,0,0,101);mask.addColorStop(0,"rgba(0,0,0,1)");mask.addColorStop(.62,"rgba(0,0,0,.94)");mask.addColorStop(1,"rgba(0,0,0,0)");
 fc.fillStyle=mask;fc.fillRect(-113,-101,226,202);fc.restore();fc.globalCompositeOperation="source-over";
 ctx.drawImage(flame,x,y);
 // A small localized firelight pulse, confined to the burning logs and brick interior.
 const glow=ctx.createRadialGradient(780,555,8,780,555,126);
 const alpha=.055+.035*Math.sin(t*4.7)+.018*Math.sin(t*8.2+.3);
 glow.addColorStop(0,"rgba(255,176,72,"+Math.max(0,alpha)+")");glow.addColorStop(1,"rgba(255,145,36,0)");
 ctx.save();ctx.beginPath();ctx.rect(650,425,276,240);ctx.clip();ctx.fillStyle=glow;ctx.fillRect(650,425,276,240);ctx.restore();
}
function record(t){
 const cx=1435,cy=435,rx=48,ry=13.6;ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);
 ctx.beginPath();ctx.arc(0,0,1,0,2*Math.PI);ctx.clip();ctx.rotate(t*2*Math.PI/1.8);
 ctx.drawImage(label,-1,-1,2,2);ctx.restore();
 // The spindle belongs to the player, not the moving vinyl. Keep it fixed.
 ctx.save();ctx.beginPath();ctx.rect(1431,421,9,18);ctx.clip();ctx.drawImage(art,1431,421,9,18,1431,421,9,18);ctx.restore();
}
function tick(t){frame=0;if(!playing||room.hidden||document.hidden||!ctx||!ready)return;const delta=Math.min(.06,(t-last)/1000||0);last=t;elapsed+=delta;ctx.clearRect(0,0,1672,941);fire(elapsed);record(elapsed);frame=requestAnimationFrame(tick)}
function motion(){
 const b=by("listening-motion");b.setAttribute("aria-pressed",String(playing));b.textContent=playing?"Pause motion":"Play motion";
 if(frame){cancelAnimationFrame(frame);frame=0}if(!ctx)return;
 if(!playing||room.hidden||document.hidden){ctx.clearRect(0,0,1672,941);return}
 if(!ready)initTexture();if(ready){last=performance.now();frame=requestAnimationFrame(tick)}
}
by("listening-motion").onclick=()=>{playing=!playing;motion()};art.addEventListener("load",()=>{initTexture();motion()});reduced.addEventListener?.("change",e=>{playing=!e.matches;motion()});

// Actual fireplace recording: "Lit Fireplace" by lurpsis, CC0 on Freesound.
// https://freesound.org/people/lurpsis/sounds/444127/
// Downloaded via https://pixabay.com/sound-effects/household-lit-fireplace-6307/
const sound=by("listening-fire-sound"),volume=by("listening-volume"),range=volume.querySelector("input");
let audio=null,noise=null,gain=null,cached=null,soundToken=0;
function soundOn(){return !!noise}
function state(on){sound.setAttribute("aria-pressed",String(on));sound.textContent=on?"Fire sound: on":"Fire sound: off";volume.hidden=!on;sound.removeAttribute("aria-label")}
function stopSound(){soundToken++;const c=audio;try{noise?.stop()}catch{}audio=null;noise=null;gain=null;state(false);if(c)c.close().catch(()=>{})}
function smoothLoop(c,buffer){
 const fade=Math.min(Math.floor(buffer.sampleRate*1.4),Math.floor(buffer.length/4)),length=buffer.length-fade,out=c.createBuffer(buffer.numberOfChannels,length,buffer.sampleRate);
 for(let ch=0;ch<buffer.numberOfChannels;ch++){const src=buffer.getChannelData(ch),dst=out.getChannelData(ch);dst.set(src.subarray(0,length));for(let i=0;i<fade;i++){const w=i/Math.max(1,fade-1);dst[i]=src[length+i]*(1-w)+src[i]*w}}
 return out;
}
async function toggleSound(){
 if(audio){stopSound();return}
 const k=++soundToken;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error();const c=new Audio();audio=c;sound.textContent="Loading fire…";sound.setAttribute("aria-label","Cancel loading fireplace sound");await c.resume();
 if(!cached){const r=await fetch("listening-fireplace.mp3",{cache:"force-cache"});if(!r.ok)throw Error();cached=smoothLoop(c,await c.decodeAudioData(await r.arrayBuffer()))}
 if(k!==soundToken||audio!==c||room.hidden||document.hidden){if(audio===c)stopSound();return}
 noise=c.createBufferSource();noise.buffer=cached;noise.loop=true;gain=c.createGain();gain.gain.value=0;noise.connect(gain).connect(c.destination);noise.start();gain.gain.setTargetAtTime(Number(range.value)/100,c.currentTime,.1);state(true);
 }catch(e){if(k===soundToken){stopSound();sound.textContent="Fire sound unavailable. Try again."}}
}
sound.onclick=toggleSound;range.oninput=()=>{if(gain&&audio)gain.gain.setTargetAtTime(Number(range.value)/100,audio.currentTime,.05)};
window.addEventListener("hashchange",()=>{motion();if(room.hidden){stopSound();if(dialog.open)dialog.close()}});
document.addEventListener("visibilitychange",()=>{motion();if(document.hidden)stopSound()});
initTexture();motion();
})();
