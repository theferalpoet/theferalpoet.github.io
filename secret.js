(()=>{
"use strict";
const by=id=>document.getElementById(id),room=by("secret"),scene=by("secret-scene"),dialog=by("secret-dialog"),title=by("secret-title"),content=by("secret-content"),effects=by("secret-effects"),clues=by("secret-clues");
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
const button=(t,fn)=>{const n=el("button",t);n.type="button";n.onclick=fn;return n};
const p=(t,parent=content,cls)=>{const n=el("p",t,cls);parent.append(n);return n};
const actions=(...nodes)=>{const n=el("div",undefined,"secret-actions");n.append(...nodes);content.append(n);return n};
const paper=(heading,cls="")=>{const n=el("article",undefined,"secret-paper "+cls);if(heading)n.append(el("h3",heading));content.append(n);return n};
const items={membership:"Too Many Hobbies",certificate:"Certificate of Distinction",invitation:"An invitation for you",review:"Confidential: Human Performance Review",promise:"A solemn promise",receipt:"Evidence of a questionable decision",key:"A mysterious little key",envelope:"Open in case of adulthood"};
const found=new Set();
function updateProgress(){by("secret-progress").textContent=found.size===8?"You found every little treasure. A proper snoop!":found.size+" of 8 treasures discovered";}
clues.onclick=()=>{const on=clues.getAttribute("aria-pressed")!=="true";clues.setAttribute("aria-pressed",String(on));clues.textContent=on?"✧ Hide clues":"✧ Show clues";scene.classList.toggle("show-clues",on)};
let override=null,effectsOn=false,wasHere=false,timer=0,token=0;
function audio(src){const a=new Audio(src);a.preload="metadata";return a}
const drawer=audio("kitchen-drawer.mp3"),page=audio("entrance-page.mp3");
function stop(a){a.pause();try{a.currentTime=0}catch{}}
function stopEffects(){++token;clearTimeout(timer);stop(drawer);stop(page)}
function preference(){try{return sessionStorage.getItem("rosewood-manor-sound-v1")==="on"}catch{return false}}
function syncSound(){effectsOn=override===null?preference():override;effects.setAttribute("aria-pressed",String(effectsOn));effects.textContent=effectsOn?"Drawer sound: on":"Drawer sound: off"}
function play(a){try{Promise.resolve(a.play()).catch(()=>{})}catch{}}
function drawerCue(closing=false){if(!effectsOn)return;stopEffects();const t=++token;drawer.volume=.55;try{drawer.currentTime=closing?3.45:0}catch{};play(drawer);timer=setTimeout(()=>{if(t===token)stop(drawer)},closing?2250:2200)}
function paperCue(){if(!effectsOn)return;stop(page);page.volume=.46;play(page)}
effects.onclick=()=>{override=!effectsOn;syncSound();if(effectsOn)drawerCue();else stopEffects()};
function route(){const here=!room.hidden;if(here===wasHere){if(!here&&location.hash!=="#home")stopEffects();return}wasHere=here;if(here){syncSound();drawerCue()}else{if(dialog.open)dialog.close();if(location.hash==="#home"&&effectsOn)drawerCue(true);else stopEffects()}}
window.addEventListener("hashchange",route);window.addEventListener("pagehide",stopEffects);syncSound();route();
const titles=["Distinguished Drawer Detective","Chief Inspector of Other People’s Business","Keeper of Unnecessary Details","Grand Curator of Curiosities","Honorary Investigator of Odd Little Things","Official Finder of Things Not Meant to Be Found"];
let member=null;
function makeCard(m){
 const c=el("canvas",undefined,"secret-card");c.width=1120;c.height=700;c.setAttribute("role","img");c.setAttribute("aria-label","Membership card for "+m.name+", "+m.title+", member "+m.number);
 const x=c.getContext("2d");if(!x)return c;
 x.fillStyle="#eee1c5";x.fillRect(0,0,c.width,c.height);x.strokeStyle="#77513a";x.lineWidth=5;x.strokeRect(26,26,1068,648);x.lineWidth=1.8;x.strokeRect(40,40,1040,620);
 x.textAlign="center";x.fillStyle="#713941";x.font="italic 32px Georgia";x.fillText("Rosewood Manor",560,102);
 x.fillStyle="#473627";x.font="bold 45px Georgia";x.fillText("Secret Society of",560,169);x.fillText("Delightfully Nosy People",560,224);
 x.strokeStyle="#9b7a4a";x.beginPath();x.moveTo(175,252);x.lineTo(945,252);x.stroke();
 x.font="24px Georgia";x.fillText("THIS CERTIFIES THAT",560,305);
 let size=56;do{x.font="italic "+size+"px Georgia";if(x.measureText(m.name).width<=930||size<=22)break;size-=2}while(size>20);
 x.fillStyle="#713941";x.fillText(m.name,560,378);
 x.fillStyle="#473627";x.font="27px Georgia";x.fillText("has been formally inducted as",560,436);
 size=34;do{x.font="bold "+size+"px Georgia";if(x.measureText(m.title).width<=930||size<=20)break;size-=2}while(size>18);x.fillText(m.title,560,487);
 x.font="italic 24px Georgia";x.fillText("Curiosity is highly encouraged.",560,550);
 x.textAlign="left";x.font="21px Georgia";x.fillText("Member No. "+m.number,76,623);x.textAlign="right";x.fillText("Rosewood Manor • Private Society",1044,623);
 return c;
}
function invitation(){
 const a=paper("Well, well, well. Someone’s been snooping.");
 p("Fortunately, curiosity is highly encouraged at Rosewood Manor. You are hereby invited to join the Secret Society of Delightfully Nosy People.",a);
 p("Membership is free. Discretion is negotiable. A healthy interest in other people’s drawers is absolutely essential.",a);
 const form=el("form",undefined,"secret-form"),label=el("label","Name or nickname for your membership card"),input=el("input");input.type="text";input.id="secret-name";input.maxLength=48;input.required=true;input.autocomplete="off";input.value=member?.name||"";label.htmlFor=input.id;
 const submit=el("button","Accept my invitation");submit.type="submit";form.append(label,input,submit);content.append(form);
 p("Your name stays in this page. Nothing is submitted to the manor.",content,"secret-status");
 const output=el("div");output.setAttribute("aria-live","polite");content.append(output);
 function show(){output.replaceChildren();if(!member)return;output.append(el("h3","Welcome, fellow snoop!"));const c=makeCard(member);output.append(c);const b=button("Download my membership card",()=>{try{const a=el("a");a.href=c.toDataURL("image/png");a.download="rosewood-secret-society-membership.png";a.click()}catch{p("The card could not download. Try again.",output,"secret-status")}});output.append(b)}
 form.onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name){input.focus();return}if(!member||member.name!==name)member={name,title:titles[Math.floor(Math.random()*titles.length)],number:String(100000+Math.floor(Math.random()*900000))};paperCue();show()};show();
}
function membership(){const a=paper("The Society of Women Who Have Too Many Hobbies");p("Official bylaws",a,"secret-red");const ul=el("ul");["One does not require a reason to purchase ribbon.","The phrase ‘I could make that’ constitutes a binding promise to start another project.","A new hobby may be adopted before any existing project is completed.","Supplies bought on sale do not count. Obviously.","There is no such thing as too many hobbies. This club’s name is misleading."].forEach(t=>ul.append(el("li",t)));a.append(ul);p("Membership status: lifelong. Resignation requests are not taken seriously.",a)}
function certificate(){const a=paper("Jane of All Trades");p("Awarded to Addrienne",a,"secret-red");p("Mistress of None, Collector of Everything.",a);p("In recognition of exemplary dabbling, unreasonable curiosity, and the refusal to choose just one creative pursuit.",a);p("Signed, The Completely Unbiased Committee on Having Too Many Interests",a)}
function review(){const a=paper("The Cat Council • Annual review");p("Subject: Our human, Addrienne",a);p("Classification: strictly confidential (unless discovered by a nosy person).",a,"secret-red");const ul=el("ul");["Snack provision: meets expectations.","Warm blankets and lap availability: exceeds expectations.","Willingness to admire us for no reason: exemplary.","Promptness of breakfast service: needs improvement. We have been waiting for approximately forever.","Respect for our right to sit on every work surface: inconsistent.","Ability to open doors immediately upon demand: under review."].forEach(t=>ul.append(el("li",t)));a.append(ul);p("Overall rating: A−",a,"secret-red");p("Recommendation: retain human indefinitely. Provide additional training in treats. No improvement plan required; we love her.",a);actions(button("Visit the reviewing committee",()=>{dialog.close();location.hash="cats"}))}
function promise(){const a=paper("I solemnly swear…");const crossed=el("s","I will not buy any more craft supplies.");a.append(crossed);p("Amendment: unless they are on sale, especially pretty, or might someday be useful.",a);p("Status: promise rescinded.",a,"secret-red")}
function receipt(){const a=paper("The Craft Emporium");a.append(el("pre","Fabric scraps      23.96\nEmbroidery floss   18.50\nBeads               6.40\nRibbon              9.00\nWashi tape         14.70\nSketchbook         12.95\nPaints             16.80\nBrushes             7.60\nClay               11.99\n‘Just one more’    12.75\n------------------------\nTOTAL             134.65","secret-receipt"));p("Evidence of questionable decisions. (A fictional receipt, of course.)",a,"secret-status")}
function key(){const a=paper("A tiny brass key");p("It opens absolutely nothing. Or does it?",a);p("Some doors have yet to reveal themselves.",a);const s=p("",content,"secret-status");let kept=false;try{kept=sessionStorage.getItem("rosewood-secret-key")==="found"}catch{};const b=button(kept?"Key tucked away":"Keep the little key",()=>{kept=true;try{sessionStorage.setItem("rosewood-secret-key","found")}catch{}b.disabled=true;b.textContent="Key tucked away";s.textContent="Perhaps it will come in handy on a future visit to the manor."});b.disabled=kept;if(kept)s.textContent="You have already tucked this key away.";actions(b)}
function envelope(){const a=paper("In case of excessive adulthood","secret-envelope");p("A little emergency envelope, sealed with love.",a);const b=button("Open the envelope",()=>{paperCue();a.replaceChildren(el("h3","Official Permission Slip"));p("The bearer of this letter has full permission to:",a);const ul=el("ul");["Eat a slice of cake just because.","Take a nap without feeling guilty.","Leave the laundry for tomorrow.","Make something simply because it makes you happy."].forEach(t=>ul.append(el("li",t)));a.append(ul);p("May you always notice the things others walk past, and may the world never run out of small wonders to offer you.",a);p("With a little magic, The Feral Poet",a);b.remove()});actions(b)}
const render={membership,certificate,invitation,review,promise,receipt,key,envelope};
function open(id){if(room.hidden||!Object.hasOwn(render,id))return;found.add(id);updateProgress();paperCue();content.replaceChildren();title.textContent=items[id];render[id]();if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
for(const b of document.querySelectorAll("[data-secret]"))b.onclick=()=>{const d=b.closest("details");if(d)d.open=false;open(b.dataset.secret)};
by("secret-close").onclick=()=>dialog.close();dialog.addEventListener("close",()=>{stop(page);content.replaceChildren()});
})();
