(()=>{"use strict";
const by=id=>document.getElementById(id),dialog=by("reflection-dialog"),body=by("reflection-content"),title=by("reflection-title");
const topicNames={"identity":"Identity & Becoming","mortality":"Mortality & Time","motherhood":"Motherhood","solitude":"Solitude & Belonging","consciousness":"Consciousness & Existence","creativity":"Creativity & Humanity","love":"Love & Beauty","growth":"Growth & Resilience"};
let data={gallery:Object.entries(topicNames).map(([id,title])=>({id,title,entries:[]})),journal:[],notes:["","",""],photos:[{title:"Childhood"},{title:"My girls"},{title:"Family"}],dates:[{month:1,day:8,title:"My birthday"}]};
const validPhoto=s=>typeof s==="string"&&(/^(data:image\/(?:jpeg|png|webp|gif);base64,|memory-[\w.-]+\.(?:jpg|jpeg|png|webp)$)/i.test(s));
function applyPhotos(){data.photos?.forEach((p,i)=>{const img=by("reflection-photo"+(i+1));if(!img)return;const label=img.previousElementSibling;label.textContent=p.title||"A memory";if(validPhoto(p.src)){img.src=p.src;img.hidden=false}else{img.removeAttribute("src");img.hidden=true}})}
const loaded=fetch("reflections.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{data={...data,...d};applyPhotos()}).catch(()=>{});
const make=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const para=(txt)=>body.append(make("p",txt));
const empty=()=>para("This reflection is waiting to be written.");
function entries(rows){if(!Array.isArray(rows)||!rows.length){empty();return}for(const row of rows){const item=make("article",undefined,"reflection-entry");if(row.title)item.append(make("h3",row.title));if(row.date)item.append(make("time",row.date));item.append(make("p",row.text||""));body.append(item)}}
function showCalendar(){
 title.textContent="Calendar of remembrance";
 const now=new Date();let month=now.getMonth(),year=now.getFullYear();
 const nav=make("div",undefined,"reflection-calendar-nav"),prev=make("button","←"),next=make("button","→"),label=make("strong"),grid=make("div",undefined,"reflection-calendar-grid"),detail=make("div",undefined,"reflection-calendar-detail");
 prev.setAttribute("aria-label","Previous month");next.setAttribute("aria-label","Next month");nav.append(prev,label,next);body.append(nav,grid,detail);
 function render(){grid.replaceChildren();detail.replaceChildren();label.textContent=new Date(year,month,1).toLocaleDateString("en-US",{month:"long",year:"numeric"});
 ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].forEach(d=>grid.append(make("span",d)));
 for(let i=0;i<new Date(year,month,1).getDay();i++)grid.append(make("span",""));
 for(let day=1;day<=new Date(year,month+1,0).getDate();day++){
 const found=(data.dates||[]).filter(d=>Number(d.month)===month+1&&Number(d.day)===day);
 const btn=make("button",String(day));btn.type="button";btn.dataset.memory=found.length?"yes":"no";btn.setAttribute("aria-label",new Date(year,month,day).toLocaleDateString("en-US",{month:"long",day:"numeric"})+(found.length?", "+found.map(d=>d.title).join(", "):""));btn.setAttribute("aria-pressed","false");
 btn.onclick=()=>{grid.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed","false"));btn.setAttribute("aria-pressed","true");detail.replaceChildren();if(!found.length){detail.append(make("p","No memory has been placed here."));return}for(const d of found){detail.append(make("h3",d.title||"A memory"),make("p",d.text||"A reflection is waiting to be written."))}};grid.append(btn)
 }}
 prev.onclick=()=>{if(--month<0){month=11;year--}render()};next.onclick=()=>{if(++month>11){month=0;year++}render()};render();
}
let timerInterval=null;
function stopTimer(){clearInterval(timerInterval);timerInterval=null}
function showTimer(){
 title.textContent="A moment of stillness";
 const box=make("div",undefined,"reflection-timer"),clock=make("div","01:00","reflection-clock"),select=make("select"),start=make("button","Start"),reset=make("button","Reset"),status=make("p","");
 select.setAttribute("aria-label","Reflection duration");status.setAttribute("role","status");[1,3,5,10].forEach(n=>select.append(new Option(n+" minute"+(n===1?"":"s"),n)));
 box.append(select,clock,start,reset,status);body.append(box);let remaining=60,end=0;
 const draw=()=>{clock.textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0")};
 const restart=()=>{stopTimer();remaining=Number(select.value)*60;start.textContent="Start";status.textContent="";draw()};select.onchange=restart;reset.onclick=restart;
 start.onclick=()=>{if(timerInterval){remaining=Math.max(0,Math.ceil((end-Date.now())/1000));stopTimer();start.textContent="Resume";draw();return}if(!remaining)remaining=Number(select.value)*60;end=Date.now()+remaining*1000;start.textContent="Pause";status.textContent="";timerInterval=setInterval(()=>{remaining=Math.max(0,Math.ceil((end-Date.now())/1000));draw();if(!remaining){stopTimer();start.textContent="Start again";status.textContent="Your moment of stillness is complete."}},200)};
}
async function open(id){
 await loaded;stopTimer();body.replaceChildren();
 if(topicNames[id]){const topic=data.gallery?.find(t=>t.id===id);title.textContent=topic?.title||topicNames[id];entries(topic?.entries)}
 else if(id==="calendar")showCalendar();
 else if(id==="hourglass")showTimer();
 else if(id==="journal"){title.textContent="The reflection journal";entries(data.journal)}
 else if(id.startsWith("note")){title.textContent="A handwritten note";const txt=data.notes?.[Number(id.slice(4))-1];txt?para(txt):empty()}
 else if(id.startsWith("photo")){const p=data.photos?.[Number(id.slice(5))-1]||{};title.textContent=p.title||"A memory";if(validPhoto(p.src)){const img=make("img",undefined,"reflection-picture");img.src=p.src;img.alt=p.title||"Personal photograph";body.append(img)}else para("A photograph will be tucked here.");if(p.caption)para(p.caption)}
 else {const items={mirror:["The looking glass",data.mirror],jewelry:["The jewelry box",data.jewelry],bird:["A little discovery",data.bird]};const item=items[id];if(!item)return;title.textContent=item[0];if(item[1])para(item[1]);else if(id==="bird")para("You found the little brass bird. A secret note is waiting for this spot.");else empty()}
 if(!dialog.open)dialog.showModal();
}
document.querySelectorAll("[data-reflection]").forEach(b=>b.onclick=()=>{const d=b.closest("details");if(d)d.open=false;open(b.dataset.reflection)});
by("close-reflection").onclick=()=>dialog.close();dialog.addEventListener("close",stopTimer);
const clues=by("reflection-clues");clues.onclick=()=>{const on=clues.getAttribute("aria-pressed")!=="true";clues.setAttribute("aria-pressed",String(on));clues.textContent=on?"✧  Hide clues":"✧  Show clues";by("reflection-scene").classList.toggle("show-clues",on)};
applyPhotos();
})();
