// GM Desk | Assisted Combat 0.1.0 — Foundry 14, D&D 5e 5.3.3
(()=>{
function ready(){
 if(game.system.id!=='dnd5e'||document.getElementById('desk-assist'))return;
 const host=document.createElement('div');
 host.id='desk-assist';
 host.style.cssText='position:fixed;z-index:1050;pointer-events:auto;display:block';
 const root=host.attachShadow({mode:'open'});
 root.innerHTML='<style>'+
 ':host{font:14px/1.45 system-ui;color:#e4eaf3;color-scheme:dark}*{box-sizing:border-box}button,input{font:inherit;color:inherit;border:1px solid #35455d;background:#17263a;border-radius:7px;padding:7px 10px}button{cursor:pointer}button:hover,.on{color:#f2cf86;border-color:#c89a58}button:disabled{opacity:.55;cursor:default}#toggle{background:#122031;color:#f3ce89;border-color:#8b744f;box-shadow:0 4px 14px #0006}section{background:#101926;border:1px solid #8c7449;border-radius:12px;width:min(355px,94vw);max-height:72vh;overflow:auto;padding:14px;box-shadow:0 10px 40px #0007}header{cursor:move;touch-action:none;display:flex;justify-content:space-between;align-items:center}strong{font:20px Georgia;overflow-wrap:anywhere}small{font:600 10px system-ui;text-transform:uppercase;color:#a9cfdc;letter-spacing:1px}nav{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0}nav button{font-size:12px;padding:6px}input{width:100%;background:#0a1320;margin-bottom:6px}#list button{display:flex;align-items:center;text-align:left;width:100%;border:0;background:none;border-bottom:1px solid #ffffff19;padding:10px 4px;gap:10px}#list span{flex:1;overflow-wrap:anywhere}#list button:hover{background:#213149}#aim{margin:8px 0;color:#eaca90;overflow-wrap:anywhere}p{color:#bccbdd}#list{max-height:34vh;overflow:auto;overscroll-behavior:contain}#list button[aria-pressed=true]{color:#f2cf86}'+
 '</style><button id="toggle">Actions</button><section hidden><header><strong>Combat actions</strong><button id="close" aria-label="Collapse">×</button></header><div id="aim"></div><nav></nav><input type="search" aria-label="Search actions" placeholder="Find an action…"><div id="list"></div></section>';
 document.body.append(host);
 const $=q=>root.querySelector(q),panel=$('section'),toggle=$('#toggle'),query=$('input');
 const key='assist.'+game.world.id+'.'+game.user.id;
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(key+k))??d}catch{return d}};
 const write=(k,v)=>{try{localStorage.setItem(key+k,JSON.stringify(v))}catch{}};
 let pos=read('.pos',{}),tab='Weapons',busy=false;
 const warn=t=>ui.notifications.warn(t);
 function place(){
  host.style.left=Math.max(0,Math.min(innerWidth-host.offsetWidth-6,pos.x??85))+'px';
  host.style.top=Math.max(0,Math.min(innerHeight-host.offsetHeight-6,pos.y??innerHeight-188))+'px';
 }
 $('header').onpointerdown=e=>{
  if(e.button||e.target.closest('button'))return;
  const bar=$('header'),dx=e.clientX-host.offsetLeft,dy=e.clientY-host.offsetTop;
  bar.setPointerCapture(e.pointerId);
  bar.onpointermove=f=>{pos={x:f.clientX-dx,y:f.clientY-dy};place()};
  bar.onlostpointercapture=()=>{bar.onpointermove=null;write('.pos',pos)};
 };
 function acting(){
  const selected=canvas.tokens?.controlled??[];
  if(game.user.isGM)return selected.length===1?selected[0].actor:null;
  const pc=game.user.character;
  if(pc?.type!=='character'||!pc.isOwner)return null;
  const choices=selected.filter(t=>t.actor?.id===pc.id&&t.actor.isOwner);
  if(choices.length>1)return null;
  return choices[0]?.actor??pc;
 }
 const visible=t=>!!t?.actor&&t.visible&&(game.user.isGM||!t.document.hidden);
 const display=t=>game.user.isGM||t.actor.isOwner||t.isNameVisible?t.name:"Token "+(canvas.tokens.placeables.filter(visible).indexOf(t)+1);
 const names=()=>[...game.user.targets].filter(visible).map(display);
 function actionButton(text,tag,click){
  const el=document.createElement('button'),a=document.createElement('span'),b=document.createElement('small');
  a.textContent=text;b.textContent=tag;el.append(a,b);el.onclick=click;$('#list').append(el);return el;
 }
 function collapse(){panel.hidden=true;toggle.hidden=false;place()}
 async function use(actor,item,activity){
  if(busy)return;
  try{
   const current=acting();
   if(!current?.isOwner||current.uuid!==actor.uuid)throw Error('Acting token changed. Choose the action again.');
   const choice=current.items.get(item.id)?.system.activities?.get(activity.id);
   if(!choice?.use||choice.canUse===false)throw Error('Action unavailable. Check the character sheet.');
   if([...game.user.targets].some(t=>!visible(t)))throw Error('Clear stale targets before rolling.');
   busy=true;collapse();
   await choice.use();
  }catch(e){warn(e.message)}finally{busy=false}
 }
 function draw(){
  if(panel.hidden)return;
  const actor=acting(),list=$('#list'),term=query.value.trim().toLowerCase();
  $('strong').textContent=actor?.name||'Combat actions';
  $('#aim').textContent='Target · '+(names().join(', ')||'None selected');
  $('nav').replaceChildren();list.replaceChildren();
  for(const t of ['Targets','Weapons','Spells','Features','Items']){
   const b=document.createElement('button');b.textContent=t;b.className=t===tab?'on':'';
   b.onclick=()=>{tab=t;query.value='';draw()};$('nav').append(b);
  }
  if(!actor){
   list.textContent=game.user.isGM?'Control one token on the map.':'Assign and own a character. Select just one of its tokens.';return;
  }
  if(tab==='Targets'){
   for(const t of canvas.tokens.placeables.filter(visible)){
    if(!display(t).toLowerCase().includes(term))continue;
    const picked=game.user.targets.has(t);
    actionButton(display(t),picked?'✓ Targeted':'Target',()=>{
     if(!visible(t))return draw();
     t.setTarget(!game.user.targets.has(t),{user:game.user,releaseOthers:false});draw();
    }).setAttribute('aria-pressed',String(picked));
   }
  }else{
   for(const item of [...actor.items].sort((a,b)=>a.name.localeCompare(b.name))){
    const group=({weapon:'Weapons',spell:'Spells',feat:'Features'})[item.type]||'Items';
    if(group!==tab)continue;
    const acts=[...(item.system.activities?.values()||[])].filter(a=>typeof a.use==='function');
    for(const a of acts){
     const label=item.name+(a.name&&a.name!==item.name?' · '+a.name:'');
     if(!label.toLowerCase().includes(term))continue;
     const tag=(item.type==='spell'?'L'+item.system.level+' · ':'')+(a.type||'Use');
     const b=actionButton(label,tag,()=>use(actor,item,a));
     if(a.canUse===false)b.disabled=true;
    }
   }
  }
  if(!list.children.length)list.textContent='Nothing available here. Check the sheet or clear the filter.';
  place();
 }
 toggle.onclick=()=>{toggle.hidden=true;panel.hidden=false;draw();place()};
 $('#close').onclick=collapse;query.oninput=draw;
 root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')collapse()});
 window.addEventListener('resize',place);
 new ResizeObserver(place).observe(host);
 for(const event of ['controlToken','targetToken','canvasReady','updateUser','updateActor','updateToken','deleteToken','createToken','updateItem','createItem','deleteItem','sightRefresh']){
  Hooks.on(event,()=>{if(!panel.hidden)refresh()});
 }
 let timer;
 function refresh(){clearTimeout(timer);timer=setTimeout(draw,90)}
 place();
 if(!game.user.isGM)return;

 // GM-side controls live only in the GM client. Use the system's own typed roll application.
 const pending=new Set(),handled=new Set(read('.review',[]));
 function review(message,entry){
  if(!game.user.isGM||message.flags?.dnd5e?.roll?.type!=="damage"||!message.isContentVisible||!message.isRoll||typeof message.applyChatCardDamage!=='function')return;
  const box=entry.querySelector('.message-content')||entry;
  if(box.querySelector('.desk-review'))return;
  const review=document.createElement('button');
  review.type='button';review.className='desk-review';review.textContent='GM · Review roll';
  review.style.cssText='width:100%;background:#152439;color:#f5d293;border:1px solid #967847;border-radius:6px;padding:6px;margin-top:6px';
  box.append(review);
  review.onclick=()=>{
   const selection=canvas.tokens.controlled;
   if(selection.length!==1||!selection[0].actor)return warn('Control exactly one recipient token on the map.');
   const token=selection[0],actor=token.actor;
   if(!message.canApplyDamage)return warn('Check this card and your token selection.');
   const signature=message.id+'|'+actor.uuid;
   if(pending.has(signature)||handled.has(signature))return warn('This desk already reviewed that roll for this recipient. Check HP before a manual correction.');
   const hp=actor.system.attributes?.hp;
   if(!hp)return warn('No HP resource on this actor.');
   const old=box.querySelector('.desk-check');old?.remove();
   const check=document.createElement('div');check.className='desk-check';box.append(check);
   check.style.cssText='background:#142137;color:#eef4ff;padding:9px;border-radius:6px';
   const text=document.createElement('div');
   text.textContent=token.name+' · '+hp.value+'/'+hp.max+' HP, '+(hp.temp||0)+' temp. Verify the recipient, hit or save and roll type.';
   check.append(text);
   const before=[hp.value,hp.max,hp.temp].join('/');
   for(const [label,mult] of [['Apply roll',1],['Half',0.5],['Skip this target',0],['Cancel',null]]){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.style.cssText='margin:4px 2px;background:#253a54;color:#fff;padding:6px;font:13px system-ui';
    check.append(b);
    b.onclick=async()=>{
     if(mult===null){check.remove();return}
     if(pending.has(signature)||handled.has(signature))return warn('Already handled. Check HP.');
     const now=canvas.tokens.controlled,current=token.actor?.system.attributes?.hp;
     if(!game.user.isGM||now.length!==1||now[0]!==token||token.actor!==actor||!current||[current.value,current.max,current.temp].join('/')!==before||game.messages.get(message.id)!==message||!message.canApplyDamage){
      check.remove();return warn('Recipient or roll changed. Review the card again.');
     }
     pending.add(signature);
     check.remove();
     try{
      if(mult)await message.applyChatCardDamage(entry,mult);
      handled.add(signature);
      write('.review',[...handled].slice(-500));
      ui.notifications.info(mult?'Roll processed. Verify the recipient on the sheet.':'Skipped for this recipient.');
     }catch(e){warn('Check HP before retrying. '+e.message)}
     finally{pending.delete(signature)}
    };
   }
  };
 }
 Hooks.on('renderChatMessageHTML',review);
 for(const el of document.querySelectorAll('[data-message-id]')){
  const m=game.messages.get(el.dataset.messageId);
  if(m&&el.querySelector('.message-content'))review(m,el);
 }
}
if(game.ready)ready();else Hooks.once('ready',ready);
})();