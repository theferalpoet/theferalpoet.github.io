(()=>{
"use strict";
const by=id=>document.getElementById(id), room=by("writing"),scene=by("writing-scene"),dialog=by("writing-dialog"),title=by("writing-title"),body=by("writing-content");
const make=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const button=(txt,fn,cls)=>{let b=make("button",txt,cls);b.type="button";b.addEventListener("click",fn);return b};
const paragraph=(txt,root=body)=>root.append(make("p",txt));
const list=v=>Array.isArray(v)?v:[];
let data={typewriter:[],poetry:[],manuscripts:[],notebooks:[],letters:[],quotes:[],prompts:["Write about a small moment that changed everything."],playlists:{},drawerStories:{},drawerReward:"Thank you for exploring every little treasure."},dataUnavailable=false;
const loaded=fetch("writing.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{data={...data,...d}}).catch(()=>{dataUnavailable=true});
const crop=(x,y,w,h)=>{const wrap=make("div",undefined,"writing-crop"),image=make("img");wrap.style.aspectRatio=w+"/"+h;wrap.style.width="min(100%, "+Math.round(w*1.25)+"px)";image.src="writing-room-v10.jpg";image.alt="";image.style.width=(1672/w*100)+"%";image.style.left=(-x/w*100)+"%";image.style.top=(-y/h*100)+"%";wrap.append(image);return wrap};
const sections={
typewriter:["Short stories & prose",[720,285,550,340],"The first story is waiting for its page."],
poetry:["The poetry journal",[266,543,411,205],"The first poem has yet to be placed inside."],
manuscripts:["Manuscripts in progress",[470,420,273,129],"The next manuscript is waiting to be written."],
notebooks:["The notebook shelf",[670,0,980,300],"A collection of ideas, characters, worlds and fragments, still taking shape."],
letters:["Letters never sent",[918,675,310,125],"No letters have been left here yet."],
quotes:["Literary favorites",[0,538,185,111],"A collection of favorite passages, quotations and words to return to."]
};
function collection(key){
const [label,rect,empty]=sections[key];title.textContent=label;body.append(crop(...rect));const rows=list(data[key]);let i=0;const paper=make("article",undefined,"writing-page"),nav=make("div",undefined,"writing-pager"),counter=make("span"),prev=button("← Previous",()=>{i--;draw(true)}),next=button("Next →",()=>{i++;draw(true)});counter.setAttribute("aria-live","polite");nav.append(prev,counter,next);body.append(paper,nav);
function draw(animate=false){paper.replaceChildren();const row=rows[i];if(row){if(row.title)paper.append(make("h3",row.title));if(row.subtitle)paper.append(make("small",row.subtitle,"tiny"));if(row.text)paragraph(row.text,paper)}else paragraph(empty,paper);counter.textContent=rows.length?"Page "+(i+1)+" of "+rows.length:"Awaiting the first entry";prev.disabled=i<=0;next.disabled=i>=rows.length-1;if(animate){paper.classList.remove("turned");void paper.offsetWidth;paper.classList.add("turned")}}
draw();
}
function promptPanel(root=body){const prompts=list(data.prompts).filter(p=>typeof p==="string"&&p.trim());let i=Math.floor(Math.random()*Math.max(prompts.length,1));const p=make("div",prompts[i]||"Write whatever is on your mind.","writing-prompt");p.setAttribute("aria-live","polite");root.append(p,button("Another prompt",()=>{i=(i+1)%Math.max(prompts.length,1);p.textContent=prompts[i]||"Write whatever is on your mind."}));}
function ink(){title.textContent="A little inspiration";body.append(crop(955,547,320,144));promptPanel();}
let timer=null,ends=0,draft="";
function clearTimer(){if(timer!==null){clearInterval(timer);timer=null}}
function coffee(){title.textContent="A writing pause";body.append(crop(185,383,222,230));paragraph("A quiet moment to put a few words on paper. Your writing stays in this browser unless you download it.");const row=make("div",undefined,"writing-actions"),label=make("span","Choose a writing interval"),status=make("p","No timer running.");status.setAttribute("role","timer");status.setAttribute("aria-live","off");const draftArea=make("textarea",undefined,"writing-draft");draftArea.placeholder="Begin anywhere…";draftArea.setAttribute("aria-label","Your private writing");draftArea.value=draft;draftArea.oninput=()=>{draft=draftArea.value};const stop=button("Stop",()=>{clearTimer();status.textContent="Timer stopped."});for(const mins of [5,10,20,22])row.append(button(mins+" min",()=>{clearTimer();ends=Date.now()+mins*60000;function tick(){const seconds=Math.max(0,Math.ceil((ends-Date.now())/1000));status.textContent=Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")+" remaining";if(!seconds){clearTimer();status.textContent="Time is up. Take a breath, and keep writing if you like."}}tick();timer=setInterval(tick,250)}));row.append(stop);body.append(label,row,status,draftArea);const actions=make("div",undefined,"writing-actions");actions.append(button("Download my writing",()=>{const url=URL.createObjectURL(new Blob([draftArea.value],{type:"text/plain;charset=utf-8"}));const a=make("a");a.href=url;a.download="my-writing.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}),button("Clear writing",()=>{if(confirm("Clear this private draft?")){draftArea.value="";draft=""}}));body.append(actions);}
function playlist(){title.textContent="The writing soundtrack";body.append(crop(1280,300,390,327));paragraph("A little music for the words that are still becoming.");const links=make("div",undefined,"writing-actions");for(const [id,label,host] of [["spotify","Spotify","open.spotify.com"],["apple","Apple Music","music.apple.com"]]){let url;try{url=new URL(data.playlists?.[id]);if(url.protocol!=="https:"||url.hostname!==host)url=null}catch{}if(url){const a=make("a",label,"writing-link");a.href=url.href;a.target="_blank";a.rel="noopener noreferrer";links.append(a)}else{const disabled=button(label+" · coming soon",()=>{});disabled.disabled=true;links.append(disabled)}}body.append(links);}
const objects=[
 ["turtle","Bronze turtle",200,212,206,140],
 ["key","Skeleton key",500,236,361,176],
 ["garnet","Garnet pendant",840,270,122,168],
 ["rose","Pressed rose",1078,219,245,239],
 ["hourglass","Hourglass",1326,206,145,267],
 ["cat","Cat figurine",340,425,139,211],
 ["moon","Moon & dangling star",833,464,163,180],
 ["note","Folded school note",1250,438,324,205],
 ["a","Letter A",270,685,179,183],
 ["miami","Scarlet M",650,692,112,105],
 ["ftcc","Black & gold teaching charm",1042,682,155,116],
 ["stamp","Postage stamp",1423,715,183,166]
];
let found=new Set();
function drawer(){title.textContent="The secret drawer";paragraph("A little history of me, hidden among the things I keep. Find all twelve treasures to uncover a message. No timer, just curiosity.");const count=make("p");count.setAttribute("aria-live","polite");const hint=make("p","Swipe the drawer sideways to see the full picture.","drawer-mobile-hint"),scroll=make("div",undefined,"writing-drawer-scroll"),board=make("div",undefined,"writing-drawer"),image=make("img");image.src="writing-drawer-v10.jpg";image.alt="An open velvet-lined drawer filled with keepsakes, ribbon, scraps, and twelve hidden treasures.";board.append(image);scroll.append(board);const checklist=make("ul",undefined,"drawer-list"),story=make("div",undefined,"drawer-story"),reward=make("div",undefined,"drawer-reward"),actions=make("div",undefined,"writing-actions");story.setAttribute("aria-live","polite");reward.hidden=true;const targets=new Map(),items=new Map();
function update(){count.textContent=found.size+" of "+objects.length+" treasures found";for(const [id,label] of objects){const done=found.has(id);const t=targets.get(id),li=items.get(id);t.classList.toggle("found",done);t.setAttribute("aria-label",label+(done?" (found)":""));t.setAttribute("aria-pressed",String(done));li.classList.toggle("found",done);li.textContent=(done?"✓ ":"○ ")+label}reward.hidden=found.size!==objects.length;hintBtn.disabled=found.size===objects.length;if(!reward.hidden){reward.replaceChildren(make("h3","A little note for you"),make("p",data.drawerReward||"Thank you for exploring."))}}
function reveal(id,label){found.add(id);targets.forEach(t=>t.classList.remove("hinted"));story.replaceChildren(make("h3",label),make("p",data.drawerStories?.[id]||"A little keepsake with a story of its own."));update()}
for(const [id,label,x,y,w,h] of objects){const t=button("",()=>reveal(id,label),"drawer-target");t.style.setProperty("--x",x/1672*100+"%");t.style.setProperty("--y",y/941*100+"%");t.style.setProperty("--w",w/1672*100+"%");t.style.setProperty("--h",h/941*100+"%");board.append(t);targets.set(id,t);const li=make("li",label);items.set(id,li);checklist.append(li)}
const hintBtn=button("A little hint",()=>{const missing=objects.find(o=>!found.has(o[0]));if(!missing)return;targets.forEach(t=>t.classList.remove("hinted"));const t=targets.get(missing[0]);t.classList.add("hinted");t.scrollIntoView({block:"nearest",inline:"center",behavior:"auto"});story.replaceChildren(make("p","Look for the highlighted "+missing[1].toLowerCase()+"."))});actions.append(hintBtn,button("Start again",()=>{found.clear();targets.forEach(t=>t.classList.remove("hinted"));story.replaceChildren(make("p","The treasures are waiting to be discovered."));update()}));story.append(make("p","Click a treasure to learn its story. You can revisit treasures you've found."));body.append(count,hint,scroll,checklist,story,actions,reward);update()}
let openToken=0;
async function open(id){const token=++openToken;await loaded;if(token!==openToken||room.hidden)return;clearTimer();body.replaceChildren();if(sections[id])collection(id);else if(id==="ink")ink();else if(id==="coffee")coffee();else if(id==="playlist")playlist();else if(id==="drawer")drawer();if(dataUnavailable)paragraph("The room's collection could not be loaded. Refresh after the site has deployed.");if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
document.querySelectorAll("[data-writing]").forEach(b=>b.onclick=()=>{const d=b.closest("details");if(d)d.open=false;open(b.dataset.writing)});
by("writing-close").onclick=()=>dialog.close();dialog.addEventListener("close",clearTimer);
const clues=by("writing-clues");clues.onclick=()=>{const on=clues.getAttribute("aria-pressed")!=="true";clues.setAttribute("aria-pressed",String(on));clues.textContent=on?"✧  Hide clues":"✧  Show clues";scene.classList.toggle("show-clues",on)};
const reduced=matchMedia("(prefers-reduced-motion: reduce)");let playing=!reduced.matches;
function motion(){const b=by("writing-motion");b.setAttribute("aria-pressed",String(playing));b.textContent=playing?"Pause motion":"Play motion";scene.classList.toggle("ambient-paused",!playing||room.hidden||document.hidden)}
by("writing-motion").onclick=()=>{playing=!playing;motion()};reduced.addEventListener?.("change",e=>{playing=!e.matches;motion()});

// Original procedural mechanical sound: very short filtered, damped percussive impulses.
// No continuous noise, no music; occasional groups of soft keys, opt-in only.
const sound=by("writing-sound"),volume=by("writing-volume"),range=volume.querySelector("input");let audio=null,gain=null,timeout=null,token=0;
function click(time,accent=false){if(!audio||!gain)return;const context=audio,amp=context.createGain(),filter=context.createBiquadFilter();filter.type="lowpass";filter.frequency.value=accent?1800:1450+Math.random()*650;filter.Q.value=.45;const length=Math.floor(context.sampleRate*.045),buffer=context.createBuffer(1,length,context.sampleRate),out=buffer.getChannelData(0);for(let i=0;i<length;i++){let t=i/context.sampleRate;out[i]=(Math.random()*2-1)*Math.exp(-t*140)*.35+Math.sin(2*Math.PI*(accent?230:320)*t)*Math.exp(-t*115)*.23}const source=context.createBufferSource();source.buffer=buffer;amp.gain.value=(accent?.19:.12+Math.random()*.05);source.connect(filter).connect(amp).connect(gain);source.start(time);source.onended=()=>{source.disconnect();filter.disconnect();amp.disconnect()}}
function burst(){if(!audio||room.hidden||document.hidden)return;let t=audio.currentTime+.02,n=3+Math.floor(Math.random()*6);for(let i=0;i<n;i++){click(t,i===n-1&&Math.random()<.35);t+=.11+Math.random()*.25}timeout=setTimeout(burst,11000+Math.random()*14000)}
function stopSound(){token++;clearTimeout(timeout);timeout=null;const old=audio;audio=null;gain=null;sound.textContent="Typing sound: off";sound.setAttribute("aria-pressed","false");volume.hidden=true;if(old)old.close().catch(()=>{})}
async function startSound(){if(audio){stopSound();return}const k=++token;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error();const c=new Audio();audio=c;await c.resume();if(k!==token||audio!==c||room.hidden||document.hidden){if(audio===c)stopSound();return}gain=c.createGain();gain.gain.value=Number(range.value)/100;gain.connect(c.destination);sound.textContent="Typing sound: on";sound.setAttribute("aria-pressed","true");volume.hidden=false;burst()}catch{if(k===token){stopSound();sound.textContent="Typing sound unavailable. Try again."}}}
sound.onclick=startSound;range.oninput=()=>{if(gain&&audio)gain.gain.setTargetAtTime(Number(range.value)/100,audio.currentTime,.05)};
window.addEventListener("hashchange",()=>{motion();if(room.hidden){++openToken;stopSound();clearTimer();if(dialog.open)dialog.close()}});document.addEventListener("visibilitychange",()=>{motion();if(document.hidden)stopSound()});motion();
})();
