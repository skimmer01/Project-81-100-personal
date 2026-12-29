import {Store,PREFIX,CATEGORIES,ENERGY,STATUSES,LESSONS,id,day,dayOffset,labelCategory,validUrl,cleanText,splitCapture,suggestCategory,recommend} from './model.js';

const store=new Store(localStorage);
const $=s=>document.querySelector(s);
const html=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const paths={
 today:'<path d="M3 16h18M5 20h14M12 3v2M4.9 7l1.4 1.4M19.1 7l-1.4 1.4M7 16a5 5 0 0 1 10 0"/>',
 life:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
 grow:'<path d="M12 7v14M3 4h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v14h-5a4 4 0 0 0-4 3 4 4 0 0 0-4-3H3Z"/>',
 coach:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Zm7 0v4m-2-2h4"/>',
 journey:'<path d="M4 19h16M5 16l5-6 4 3 5-8M16 5h3v3"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m12 2 2 3 3 .5 3 3-.5 3 2 2-2 3-3 .5-2.5 3-3-.5-3 1-2-3-3-.5-2-3 1.5-3L3 8l3-2 3-.5L12 2Z"/>',
 mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-3 0h6"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 5 5L19 7"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 activity:'<path d="M2 12h4l3-7 5 14 3-7h5"/>',
 wallet:'<path d="M3 6h16v14H3zM3 6l13-3 2 3m-5 5h8v5h-8z"/>',
 brain:'<path d="M12 5c-3-4-7-1-7 3-3 0-4 5-1 7-1 4 4 6 8 3m0-13c3-4 7-1 7 3 3 0 4 5 1 7 1 4-4 6-8 3m0-13v13m-7-7 3 2m11-2-3 2"/>',
 heart:'<path d="M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z"/>',
 briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18m-11 0v3h4v-3"/>',
 home:'<path d="m3 11 9-8 9 8M5 10v10h14V10m-10 10v-6h6v6"/>',
 mountain:'<path d="m2 20 8-14 4 7 3-4 5 11H2Zm5-9 3 3 2-2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',archive:'<path d="M4 7h16v13H4zm-1-4h18v4H3zm6 9h6"/>',
 edit:'<path d="m4 20 4-1 12-12-4-4L4 15v5Zm10-15 4 4"/>',bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
 inbox:'<path d="M4 4h16l2 11v5H2v-5L4 4Zm-2 11h6l2 3h4l2-3h6"/>',
 pause:'<path d="M9 5v14m6-14v14"/>',play:'<path d="m8 5 12 7-12 7Z"/>',shield:'<path d="M12 3 4 6v6c0 4 3 7 8 9 5-2 8-5 8-9V6l-8-3Z"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.life)+'</svg>';
const ic=name=>'<span data-icon="'+name+'">'+icon(name)+'</span>';
function installIcons(root=document){root.querySelectorAll('[data-icon]:empty').forEach(el=>{el.innerHTML=icon(el.dataset.icon)});}
const nav=[['today','Today','today'],['life','My Life','life'],['grow','Grow','grow'],['coach','My Coach','coach'],['journey','Journey','journey']];
let page='today',filter='all',goalFilter='all',toastTimer,modalLastFocus,focusTimer=null,recognition=null,rendering=false;
let captureDraft=[];
const list=c=>store.list(c).sort((a,b)=>String(a.createdAt||'').localeCompare(String(b.createdAt||'')));
const get=(c,i)=>store.get(c,i);
const pref=(k,v)=>store.pref(k,v);
const date=()=>day();
const energy=()=>ENERGY.includes(pref('energy:'+date(),'normal'))?pref('energy:'+date(),'normal'):'normal';
const safeCategory=c=>CATEGORIES.some(x=>x[0]===c)?c:'joy';
const categoryIcon=c=>CATEGORIES.find(x=>x[0]===c)?.[2]||'life';
const dateLabel=(s)=>{try{return new Date(s.slice(0,10)+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});}catch{return 'Unknown date';}};
const activeMissions=()=>list('missions').filter(x=>x.date===date()&&!x.archived);
const currentGoals=()=>list('goals').filter(x=>x.status!=='archived');
const next=()=>recommend(list('missions'),currentGoals(),energy(),date());
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3500);}
function write(fn,message){try{const result=fn();if(message)toast(message);return result??true;}catch(e){toast('Could not save: '+(e.message||'storage unavailable'));return false;}}
function event(title,detail,category='mind'){store.put('events',id(),{title,detail,category,date:date()})}
function cat(c){return '<span class="category-symbol cat-'+safeCategory(c)+'">'+icon(categoryIcon(c))+'</span>'}
function dot(c){return '<span class="label-dot cat-'+safeCategory(c)+'"></span>'}
function btn(label,action,kind='secondary',args=''){return '<button type="button" class="btn btn-'+kind+'" data-action="'+action+'" '+args+'>'+label+'</button>'}
function title(s,sub='',right=''){return '<div class="section-head"><div><h2>'+s+'</h2>'+(sub?'<p class="muted">'+sub+'</p>':'')+'</div>'+right+'</div>'}
function catOptions(current='mind'){return CATEGORIES.map(c=>'<option value="'+c[0]+'" '+(c[0]===current?'selected':'')+'>'+c[1]+'</option>').join('');}
function updateTheme(){document.body.dataset.energy=energy();document.body.dataset.theme=pref('theme','adaptive');document.body.dataset.reduceMotion=String(!!pref('reduceMotion',false));document.body.dataset.contrast=String(!!pref('contrast',false));}
function navigation(){const markup=nav.map(([p,label,i])=>'<button type="button" data-page="'+p+'" class="'+(page===p?'active':'')+'" '+(page===p?'aria-current="page"':'')+'>'+ic(i)+'<span>'+label+'</span></button>').join('');$('#desktop-nav').innerHTML=markup;$('#mobile-nav').innerHTML=markup;}
function goto(p,scroll=true){if(!['today','life','grow','coach','journey','settings'].includes(p))p='today';page=p;render();if(scroll){window.scrollTo({top:0,behavior:'auto'});$('#main').focus({preventScroll:true});}}
function render(){if(rendering)return;rendering=true;try{updateTheme();navigation();$('#page-date').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}).toUpperCase();$('#page-title').textContent=nav.find(n=>n[0]===page)?.[1]||'Settings';$('#page-content').innerHTML=({today,life,grow,coach,journey,settings})[page]();installIcons();}finally{rendering=false;}}
function missionRow(m){let done=m.done?'done':'';return '<div class="mission '+done+'"><button type="button" class="check" data-action="toggle-mission" data-id="'+html(m.id)+'" aria-label="'+(m.done?'Mark incomplete: ':'Complete: ')+html(m.title)+'" aria-pressed="'+!!m.done+'">'+(m.done?icon('check'):'')+'</button><div class="grow"><div class="mission-text">'+html(m.title)+'</div><div class="muted">'+dot(m.category)+' '+html(labelCategory(m.category))+' · '+html(m.minutes||15)+' min'+(m.essential?' · Essential':'')+'</div></div><button class="btn btn-quiet" data-action="edit-mission" data-id="'+html(m.id)+'" aria-label="Edit mission">'+ic('edit')+'</button></div>'}
function energyButtons(){return '<div class="energy">'+[['low','Low energy','☾'],['normal','Steady','◐'],['high','High energy','✦']].map(([v,l,s])=>'<button data-action="energy" data-value="'+v+'" aria-pressed="'+(energy()===v)+'"><span>'+s+'</span>'+l+'</button>').join('')+'</div>';}
function today(){
 const missions=activeMissions(),complete=missions.filter(m=>m.done).length,planned=missions.length,reco=next(),name=cleanText(pref('name',''),35);
 const inbox=list('captures').filter(x=>!x.archived&&!x.converted);
 const lesson=LESSONS[new Date().getDay()%LESSONS.length];
 return '<section class="hero"><img class="hero-art" src="assets/wolfie.webp" alt="An amber-eyed wolf-like dog, in shadow and subtle gold light"><div class="hero-copy"><p class="eyebrow">YOUR NEXT CHAPTER</p><h2>Master yourself.<br><em>Build your 100.</em></h2><p>Life changes. So should your goals.</p>'+btn(ic('arrow')+' '+(reco.kind==='empty'?'Choose your next move':'Start your next move'),'focus','primary')+'</div><span class="hero-label">STRENGTH WITH INTENTION</span></section>'+
 '<div class="grid-two"><div class="stack">'+
 '<section class="card"><div class="row between"><div><h2>'+(name?'Welcome, '+html(name)+'.':'Make today yours.')+'</h2><p class="muted">What kind of day are you having?</p></div><span class="pill">'+html(dateLabel(date()))+'</span></div>'+energyButtons()+'</section>'+
 '<section class="card next-card"><div class="eyebrow">YOUR NEXT MOVE</div><h2>'+html(reco.text)+'</h2><p class="muted">'+(energy()==='low'?'Keep it small. A useful first step is enough.':energy()==='high'?'Use your energy deliberately. Finish one thing before starting the next.':'Start with one manageable action.')+'</p><div class="row-actions">'+btn(ic('play')+' Start '+reco.minutes+' min','focus','primary')+btn('Simplify today','comeback')+'</div></section>'+
 '<section class="card">'+title('Today’s missions','Choose up to three meaningful actions.',btn(ic('plus')+' Add','add-mission','secondary'))+'<div class="row between"><small>'+complete+' of '+planned+' completed</small><small>'+Math.max(0,planned-complete)+' remaining</small></div><progress max="'+Math.max(1,planned)+'" value="'+complete+'" aria-label="Daily missions completed"></progress><div class="mission-list section-gap">'+(missions.length?missions.map(missionRow).join(''):'<div class="empty">Start with one mission. What would make today meaningful?</div>')+'</div></section></div>'+
 '<div class="stack"><section class="card"><div class="capture-tile">'+cat('mind')+'<div class="grow"><h2>Brain Dump</h2><p class="muted">Get it out of your head.</p></div><span class="pill">'+inbox.length+' saved</span></div>'+btn(ic('mic')+' Capture a thought','capture','primary','')+'<div class="section-gap">'+(inbox.length?inbox.slice(-3).reverse().map(c=>'<div class="mission"><div class="grow"><div class="mission-text">'+html(c.text)+'</div><small>'+html(labelCategory(c.category))+'</small></div><button class="btn btn-quiet" data-action="capture-mission" data-id="'+html(c.id)+'">Add '+ic('arrow')+'</button><button class="btn btn-quiet" data-action="archive-capture" data-id="'+html(c.id)+'" aria-label="Archive capture">'+ic('archive')+'</button></div>').join(''):'<p class="muted">Type or speak. Review your thoughts before turning them into actions.</p>')+'</div></section>'+
 '<section class="card"><div class="row between"><h2>My life</h2><button class="btn btn-quiet" data-page="life">View goals '+ic('arrow')+'</button></div><p class="muted">'+currentGoals().filter(g=>g.status==='active').length+' active goals. Adapt them whenever life changes.</p><div class="links-grid section-gap">'+CATEGORIES.map(c=>'<button class="mission" data-action="view-category" data-value="'+c[0]+'">'+cat(c[0])+'<span>'+c[1]+'</span></button>').join('')+'</div></section>'+
 '<section class="card knowledge-feature"><span class="eyebrow">GROW · '+lesson.time+'</span><h2>'+html(lesson.title)+'</h2><p>'+html(lesson.summary)+'</p>'+btn('Read today’s insight '+ic('arrow'),'lesson','secondary','data-id="'+lesson.id+'"')+'</section></div></div>';
}
function life(){
 const goals=currentGoals(),filtered=goalFilter==='all'?goals:goals.filter(g=>g.category===goalFilter);
 return '<div class="banner"><div><h3>Your goals belong to the life you live now.</h3><p>Keep the progress. Change the direction whenever you need to.</p></div>'+btn(ic('plus')+' New goal','add-goal','primary')+'</div>'+
 '<div class="topic-list">'+[['all','All areas'],...CATEGORIES.map(c=>[c[0],c[1]])].map(([v,l])=>'<button class="chip '+(goalFilter===v?'active':'')+'" data-action="goal-filter" data-value="'+v+'" aria-pressed="'+(goalFilter===v)+'">'+html(l)+'</button>').join('')+'</div>'+
 '<div class="grid-3">'+(filtered.length?filtered.map(g=>'<section class="card goal-card"><div class="row">'+cat(g.category)+'<div class="grow"><div class="eyebrow">'+html(labelCategory(g.category))+'</div><span class="status '+(g.status==='active'?'active':'')+'">'+html(g.status||'active')+'</span></div><button class="btn btn-quiet" data-action="edit-goal" data-id="'+html(g.id)+'" aria-label="Edit goal">'+ic('edit')+'</button></div><h3>'+html(g.title)+'</h3>'+(g.why?'<p class="muted">'+html(g.why)+'</p>':'')+'<div class="notice"><b>Next step</b><p>'+html(g.next||'Choose a new first step.')+'</p></div><div class="row-actions">'+(g.status==='active'&&g.next?btn('Make a mission','goal-mission','primary','data-id="'+html(g.id)+'"'):'')+btn('Recalibrate','edit-goal','secondary','data-id="'+html(g.id)+'"')+'</div></section>').join(''):'<section class="card"><div class="empty">No goals here yet. Start with what matters to you now.</div></section>')+'</div>';
}
function ideaCard(i){return '<section class="card lesson-card"><div class="row">'+cat(i.category)+'<div class="grow"><span class="eyebrow">'+html(labelCategory(i.category))+'</span><h3>'+html(i.title)+'</h3></div></div><p>'+html(i.note||'')+'</p>'+(validUrl(i.url)?'<a href="'+html(validUrl(i.url))+'" target="_blank" rel="noopener noreferrer">Open original source '+ic('arrow')+'</a>':'')+'<div class="row-actions">'+btn('Make a mission','idea-mission','secondary','data-id="'+html(i.id)+'"')+btn('Archive','archive-idea','quiet','data-id="'+html(i.id)+'"')+'</div></section>'}
function grow(){
 const ideas=list('ideas').filter(i=>!i.archived);
 const f=filter==='all'?LESSONS:LESSONS.filter(l=>l.category===filter);
 return '<div class="banner"><div><h3>Learn. Apply. Reflect. Grow.</h3><p>One meaningful insight is worth more than another hour of scrolling.</p></div>'+btn(ic('bookmark')+' Save an idea','add-idea','primary')+'</div>'+
 title('Discover','Original quick reads · Choose what matters now.')+
 '<div class="topic-list">'+[['all','All topics'],...CATEGORIES.map(c=>[c[0],c[1]])].map(([v,l])=>'<button class="chip '+(filter===v?'active':'')+'" data-action="lesson-filter" data-value="'+v+'" aria-pressed="'+(filter===v)+'">'+html(l)+'</button>').join('')+'</div>'+
 '<div class="grid-3">'+(f.length?f.map(l=>'<section class="card lesson-card"><div class="row between"><span class="pill">'+html(labelCategory(l.category))+'</span><small>'+l.time+'</small></div><h3>'+html(l.title)+'</h3><p>'+html(l.summary)+'</p>'+btn('Read insight '+ic('arrow'),'lesson','secondary','data-id="'+l.id+'"')+'</section>').join(''):'<div class="empty">No original lessons in this area yet. Save your own idea or explore another topic.</div>')+'</div>'+
 '<section class="section-gap">'+title('Knowledge vault','Your personal notes and links. Saved here on this device.')+'<div class="grid-two">'+(ideas.length?ideas.map(ideaCard).join(''):'<div class="card"><p class="muted">Save a Deepstash share link, a book note, or a reflection. We do not copy proprietary lessons or connect to your Deepstash account.</p></div>')+'</div></section>';
}
function coach(){
 const r=next(),mode=energy(),missions=activeMissions().filter(m=>!m.done);
 return '<div class="grid-two"><div class="stack"><section class="card next-card"><span class="eyebrow">WOLFIE · YOUR GUIDE</span><h2>'+(mode==='low'?'Make it manageable.':mode==='high'?'Lead with intention.':'Choose one thing.')+'</h2><p class="muted">You have control of the pace. Your priorities can change.</p><div class="section-gap">'+energyButtons()+'</div><div class="notice section-gap"><b>Suggested next action</b><p>'+html(r.text)+'</p></div><div class="row-actions section-gap">'+btn(ic('play')+' Start focus','focus','primary')+btn('Reset my day','comeback')+'</div></section><section class="card"><h2>Make it smaller</h2><p class="muted">Break a mission into the first useful step.</p><form id="breakdown-form" class="form-grid section-gap"><label>What feels difficult to start?<input name="task" placeholder="e.g. Organize my week" required maxlength="150"></label><button class="btn btn-secondary full" type="submit">Find a first step</button></form><div id="breakdown-result"></div></section></div><div class="stack"><section class="card"><h2>Current priorities</h2><p class="muted">These are your own saved missions.</p><div class="mission-list section-gap">'+(missions.length?missions.map(missionRow).join(''):'<p class="muted">Nothing scheduled yet. Add one mission when you are ready.</p>')+'</div></section><section class="card"><h2>About this coach</h2><p class="muted">This preview uses your saved energy and missions to make local, rule-based suggestions. It is not an AI chat or a medical or financial adviser. No personal information is sent to an AI provider.</p></section></div></div>';
}
function journey(){
 const all=list('missions'),week=Array.from({length:7},(_,i)=>dayOffset(date(),i-6));
 const completed=all.filter(x=>x.done&&week.includes(x.date)).length;
 const reviews=list('reviews'),events=list('events').slice().reverse();
 return '<div class="grid-two"><div class="stack"><section class="card">'+title('Your last seven days','Progress is evidence, not a grade.')+'<div class="grid-3"><div class="stat"><small>Missions finished</small><strong>'+completed+'</strong></div><div class="stat"><small>Active goals</small><strong>'+currentGoals().filter(g=>g.status==='active').length+'</strong></div><div class="stat"><small>Reflections</small><strong>'+reviews.length+'</strong></div></div><div class="week section-gap">'+week.map(d=>'<div class="day '+(d===date()?'current':'')+'">'+new Date(d+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'})+'<span class="day-value">'+all.filter(x=>x.done&&x.date===d).length+'</span>done</div>').join('')+'</div></section><section class="card"><h2>Weekly recalibration</h2><p class="muted">What changed in your life? What matters now? What should you adjust?</p><form id="review-form" class="form-grid section-gap"><label>What changed?<textarea name="changed" maxlength="1000" required placeholder="What is different this week?"></textarea></label><label>What matters most now?<textarea name="matters" maxlength="1000" required placeholder="What do you want to prioritize?"></textarea></label><label>What will you adjust?<textarea name="adjust" maxlength="1000" placeholder="One change is enough."></textarea></label><button type="submit" class="btn btn-primary">Save reflection</button></form></section></div><div class="stack"><section class="card">'+title('Journey timeline','Your choices and milestones.')+'<div class="timeline">'+(events.length?events.map(e=>'<div class="timeline-entry">'+dot(e.category)+'<div><h3>'+html(e.title)+'</h3><p>'+html(e.detail)+'</p><small>'+html(dateLabel(e.date||e.createdAt))+'</small></div></div>').join(''):'<p class="muted">Your first meaningful action starts the timeline.</p>')+'</div></section><section class="card">'+title('Past reflections')+'<div class="timeline">'+(reviews.length?reviews.slice().reverse().map(r=>'<div class="timeline-entry">'+dot('mind')+'<div><h3>'+html(dateLabel(r.date))+'</h3><p>'+html(r.changed)+'</p><p><b>Priority:</b> '+html(r.matters)+'</p><p>'+html(r.adjust||'')+'</p></div></div>').join(''):'<p class="muted">Your reflections will appear here.</p>')+'</div></section></div></div>';
}
function settings(){
 const archiveCount=list('legacy').length;
 let legacyAvailable=false;try{legacyAvailable=!!(localStorage.getItem('project0100_v4')||localStorage.getItem('project0100_v26'))}catch{}
 return '<div class="grid-two"><div class="stack"><section class="card"><h2>Make it yours</h2><form id="prefs-form" class="form-grid section-gap"><label>Preferred name<input name="name" maxlength="35" value="'+html(pref('name',''))+'" placeholder="Your name"></label><label>Appearance<select name="theme"><option value="adaptive" '+(pref('theme','adaptive')==='adaptive'?'selected':'')+'>Adaptive · Obsidian &amp; gold</option><option value="focus" '+(pref('theme','adaptive')==='focus'?'selected':'')+'>Focus · Soft blue</option><option value="discover" '+(pref('theme','adaptive')==='discover'?'selected':'')+'>Discovery · Lavender</option><option value="light" '+(pref('theme','adaptive')==='light'?'selected':'')+'>Warm ivory</option></select></label><label><input type="checkbox" name="contrast" '+(pref('contrast',false)?'checked':'')+'> Higher contrast</label><label><input type="checkbox" name="motion" '+(pref('reduceMotion',false)?'checked':'')+'> Reduce motion</label><button type="submit" class="btn btn-primary">Save preferences</button></form></section><section class="card"><h2>Data &amp; backups</h2><p class="muted">This version stores information only in this browser. Export a backup if you want to move it to another device. Backups can contain private notes, so keep them somewhere safe.</p><div class="row-actions section-gap">'+btn(ic('download')+' Export backup','export','primary')+btn(ic('upload')+' Import backup','import')+'</div><p class="notice section-gap">Imports add new records without overwriting existing records. Legacy backups are saved as archives; conversion into new goals and missions is not automatic.</p><p class="muted">'+archiveCount+' legacy archives saved.</p>'+(legacyAvailable?btn('Archive legacy data on this origin','archive-legacy'):'<p class="muted section-gap">No legacy records were found on this browser. If you used the previous app on another browser, its records remain there.</p>')+'</section></div><div class="stack"><section class="card"><div class="row">'+ic('shield')+'<h2>Alpha boundaries</h2></div><ul class="muted"><li>No account sync, external AI, bank connection or Deepstash account access in this preview.</li><li>Data is stored in a new Alpha namespace, separate from the current app.</li><li>Do not enter sensitive financial or health data until secure accounts and migration are ready.</li><li>The legacy Debt War Room and Business OS are not yet ported to Alpha. Previous browser records are untouched and can be archived here if available.</li></ul></section><section class="card"><h2>Our philosophy</h2><p class="section-gap">Life changes. So should your goals.</p><p class="muted">Strength without arrogance. Discipline without shame. Ambition without burnout.</p></section></div></div>';
}
const dlg=$('#modal');
function openModal(title,markup){if(!dlg.open)modalLastFocus=document.activeElement;$('#modal-title').textContent=title;$('#modal-content').innerHTML=markup;installIcons(dlg);if(!dlg.open)dlg.showModal();requestAnimationFrame(()=>dlg.querySelector('input:not([type=hidden]),textarea,select,button:not([data-close])')?.focus());}
function closeModal(){if(dlg.open)dlg.close();}
dlg.addEventListener('close',()=>{if(focusTimer){clearInterval(focusTimer.interval);focusTimer=null;}if(recognition){try{recognition.stop()}catch{}recognition=null;}if(modalLastFocus?.isConnected)modalLastFocus.focus();});
function missionModal(m={},from=null){
 const isEdit=!!m.id;
 if(!isEdit&&activeMissions().length>=3){toast('Keep today manageable: three missions max. Archive or reschedule one first.');return;}
 openModal(isEdit?'Edit mission':'Choose a mission','<form id="mission-form" class="form-grid"><input type="hidden" name="id" value="'+html(m.id||'')+'"><input type="hidden" name="goalId" value="'+html(from?.goalId||m.goalId||'')+'"><input type="hidden" name="captureId" value="'+html(from?.captureId||'')+'"><label>What is the action?<input name="title" required maxlength="160" value="'+html(m.title||'')+'" placeholder="One clear, doable action"></label><div class="form-row"><label>Life area<select name="category">'+catOptions(m.category||'mind')+'</select></label><label>Time estimate<select name="minutes">'+[5,10,15,20,30,45,60,90].map(v=>'<option value="'+v+'" '+((m.minutes||15)===v?'selected':'')+'>'+v+' min</option>').join('')+'</select></label></div><label>Date<input name="date" type="date" required value="'+html(m.date||date())+'"></label><label><input name="essential" type="checkbox" '+(m.essential?'checked':'')+'> Essential today</label><button class="btn btn-primary" type="submit">Save mission</button>'+(isEdit?btn('Archive mission','archive-mission','quiet','data-id="'+html(m.id)+'"'):'')+'</form>');
}
function goalModal(g={}){
 const isEdit=!!g.id;
 openModal(isEdit?'Recalibrate your goal':'Create a goal','<form id="goal-form" class="form-grid"><input type="hidden" name="id" value="'+html(g.id||'')+'"><label>Goal<input name="title" required maxlength="150" value="'+html(g.title||'')+'" placeholder="What matters now?"></label><label>Life area<select name="category">'+catOptions(g.category||goalFilter)+'</select></label><label>Why does it matter?<textarea name="why" maxlength="500" placeholder="What makes this meaningful?">'+html(g.why||'')+'</textarea></label><label>Smallest next step<input name="next" maxlength="180" value="'+html(g.next||'')+'" placeholder="What could you do next?"></label><label>Status<select name="status">'+STATUSES.map(s=>'<option value="'+s+'" '+((g.status||'active')===s?'selected':'')+'>'+s[0].toUpperCase()+s.slice(1)+'</option>').join('')+'</select></label>'+(isEdit?'<label>What changed? <textarea name="reason" maxlength="500" placeholder="Optional reflection"></textarea></label>':'')+'<button class="btn btn-primary" type="submit">Save goal</button></form>');
}
function haveCapture(){openModal('Brain Dump','<form id="capture-form" class="form-grid"><label>Say it or type it<textarea name="thoughts" id="capture-text" maxlength="4000" rows="6" placeholder="Everything that is on your mind…" required></textarea></label><button type="button" class="btn btn-secondary" data-action="voice">'+ic('mic')+' Start voice capture</button><p class="notice" id="voice-status">Voice availability depends on your browser. It may use your browser provider’s speech service; typing stays on this device.</p><button class="btn btn-primary" type="submit">Review thoughts</button></form>')}
function captureReview(text){captureDraft=splitCapture(text).map(t=>({text:t,category:suggestCategory(t)}));if(!captureDraft.length){toast('Add a thought first.');return;}openModal('Review your thoughts','<form id="capture-review" class="form-grid">'+captureDraft.map((t,i)=>'<div class="notice"><label><input name="keep'+i+'" type="checkbox" checked> '+html(t.text)+'</label><label>Life area<select name="cat'+i+'">'+catOptions(t.category)+'</select></label></div>').join('')+'<button class="btn btn-primary" type="submit">Save to inbox</button></form>');}
function ideaModal(l=null){openModal(l?'Save this insight':'Save an idea','<form id="idea-form" class="form-grid"><label>Title<input name="title" required maxlength="150" value="'+html(l?.title||'')+'" placeholder="Name the insight"></label><label>Life area<select name="category">'+catOptions(l?.category||'mind')+'</select></label><label>Your reflection or takeaway<textarea name="note" maxlength="1200" placeholder="What did you learn?">'+html(l?.summary||'')+'</textarea></label><label>Source link (optional)<input name="url" type="url" maxlength="2000" placeholder="https://…"></label><button class="btn btn-primary" type="submit">Save to vault</button></form>')}
function lessonModal(i){const l=LESSONS.find(x=>x.id===i);if(!l)return;openModal(l.title,'<div class="stack"><p class="eyebrow">'+html(labelCategory(l.category))+' · '+l.time+' READ · ORIGINAL LESSON</p><p>'+html(l.body)+'</p><div class="notice"><b>Put it into practice</b><p>'+html(l.action)+'</p></div>'+btn('Create a mission','lesson-mission','primary','data-id="'+l.id+'"')+btn(ic('bookmark')+' Save insight','lesson-save','secondary','data-id="'+l.id+'"')+'</div>')}
function comeback(){openModal('Welcome back.','<div class="stack"><p>Nothing needs to be perfect. Let’s make the next few minutes manageable.</p><div class="notice">1. Choose your energy.<br>2. Pick one small action.<br>3. Revisit what matters without deleting progress.</div>'+btn('Set a low-energy day','comeback-low','primary')+btn('Review my goals','comeback-goals','secondary')+'</div>')}
function timerText(seconds){return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
function focus(){const r=next();if(r.kind==='empty'){closeModal();missionModal({title:energy()==='low'?'Take five quiet minutes':'',minutes:5});return;}openModal('Focus mode','<div class="timer"><h3>'+html(r.text)+'</h3><p>One task. Everything else can wait.</p><time id="timer-count" aria-label="Time remaining">'+timerText(r.minutes*60)+'</time><div class="row-actions">'+btn(ic('play')+' Start','timer-toggle','primary')+btn('Reset','timer-reset')+'</div></div><div class="notice">You can pause, stop early or decide that you are finished. This is a tool, not a test.</div><div class="section-gap">'+btn('Mark this action complete','timer-complete','secondary','')+'</div>');
 focusTimer={r,remaining:r.minutes*60,initial:r.minutes*60,end:0,running:false,interval:null};}
function timerPaint(){if(!focusTimer)return;const t=focusTimer;if(t.running){t.remaining=Math.max(0,Math.ceil((t.end-Date.now())/1000));if(!t.remaining){t.running=false;clearInterval(t.interval);t.interval=null;toast('Focus time complete. Take a moment to check in.');}}const c=$('#timer-count');if(c)c.textContent=timerText(t.remaining);const b=dlg.querySelector('[data-action=timer-toggle]');if(b)b.innerHTML=ic(t.running?'pause':'play')+' '+(t.running?'Pause':t.remaining===t.initial?'Start':'Resume');}
function toggleTimer(){if(!focusTimer)return;let t=focusTimer;if(t.running){t.running=false;t.remaining=Math.max(0,Math.ceil((t.end-Date.now())/1000));clearInterval(t.interval);t.interval=null;}else{if(t.remaining===0)t.remaining=t.initial;t.end=Date.now()+t.remaining*1000;t.running=true;t.interval=setInterval(timerPaint,250);}timerPaint();}
function archiveLegacy(){const raw={};for(const key of ['project0100_v4','project0100_v26']){const val=localStorage.getItem(key);if(val!==null){try{raw[key]=JSON.parse(val)}catch{raw[key]={raw:val}}}}if(!Object.keys(raw).length){toast('No legacy data was found on this origin.');return;}if(write(()=>store.import(raw),'Legacy records archived without changing originals.'))render();}
function exportBackup(){try{const payload=JSON.stringify(store.export(),null,2),blob=new Blob([payload],{type:'application/json'}),url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='project0100-alpha-backup-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Backup exported. Keep it private.');}catch(e){toast('Export failed.');}}
function importBackup(){openModal('Import a backup','<form class="form-grid" id="import-form"><p class="notice">Only import files you trust. Existing records are preserved, conflicting records are skipped, and old-format backups are archived.</p><label>JSON backup file<input name="file" type="file" accept="application/json,.json" required></label><button class="btn btn-primary" type="submit">Import backup</button></form>')}
function voice(){const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;const status=$('#voice-status'),input=$('#capture-text');if(!Speech){status.textContent='Voice is unavailable in this browser. Use the text box.';return;}if(recognition){recognition.stop();recognition=null;return;}try{const rec=new Speech();recognition=rec;rec.interimResults=false;rec.continuous=false;let existing=input.value;rec.onresult=e=>{const transcript=Array.from(e.results).map(x=>x[0].transcript).join(' ');input.value=(existing?existing+'\n':'')+transcript;};rec.onerror=()=>{if(status)status.textContent='Voice capture was unavailable. Your text is still here.';};rec.onend=()=>{recognition=null;if(status&&status.isConnected&&!status.textContent.includes('unavailable'))status.textContent='Voice capture stopped. Review the text before saving.';};rec.start();status.textContent='Listening…';}catch{status.textContent='Unable to start voice capture. Type your thought instead.';}}
function byId(c,i){const r=get(c,i);if(!r)toast('That item no longer exists.');return r;}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,[data-page]');if(!el)return;
 if(el.dataset.page){goto(el.dataset.page);return;}
 if(el.dataset.close){closeModal();return;}
 if(el.id==='capture-open'){haveCapture();return;}
 const a=el.dataset.action,i=el.dataset.id,v=el.dataset.value;
 if(!a)return;
 switch(a){
 case 'energy':if(ENERGY.includes(v)&&write(()=>store.setPref('energy:'+date(),v)))render();break;
 case 'add-mission':missionModal();break;
 case 'edit-mission':{let m=byId('missions',i);if(m)missionModal(m);break;}
 case 'toggle-mission':{let m=byId('missions',i);if(m&&write(()=>{store.patch('missions',i,{done:!m.done});if(!m.done)event('Mission completed',m.title,m.category);},m.done?'Mission reopened.':'One step forward.'))render();break;}
 case 'archive-mission':if(write(()=>store.patch('missions',i,{archived:true}),'Mission archived.')){closeModal();render();}break;
 case 'add-goal':goalModal({category:goalFilter==='all'?'mind':goalFilter});break;
 case 'edit-goal':{let g=byId('goals',i);if(g)goalModal(g);break;}
 case 'goal-filter':goalFilter=v;render();break;
 case 'view-category':goalFilter=v;goto('life');break;
 case 'goal-mission':{let g=byId('goals',i);if(g)missionModal({title:g.next,category:g.category},{goalId:g.id});break;}
 case 'capture':haveCapture();break;
 case 'capture-mission':{let c=byId('captures',i);if(c)missionModal({title:c.text,category:c.category},{captureId:c.id});break;}
 case 'archive-capture':if(write(()=>store.patch('captures',i,{archived:true}),'Thought archived.'))render();break;
 case 'voice':voice();break;
 case 'add-idea':ideaModal();break;
 case 'lesson-filter':filter=v;render();break;
 case 'lesson':lessonModal(i);break;
 case 'lesson-save':{let l=LESSONS.find(x=>x.id===i);if(l)ideaModal(l);break;}
 case 'lesson-mission':{let l=LESSONS.find(x=>x.id===i);if(l)missionModal({title:l.action,category:l.category});break;}
 case 'idea-mission':{let x=byId('ideas',i);if(x)missionModal({title:x.title,category:x.category});break;}
 case 'archive-idea':if(write(()=>store.patch('ideas',i,{archived:true}),'Idea archived.'))render();break;
 case 'comeback':comeback();break;
 case 'comeback-low':if(write(()=>store.setPref('energy:'+date(),'low'),'A smaller day is still progress.')){closeModal();goto('today');}break;
 case 'comeback-goals':closeModal();goto('life');break;
 case 'focus':focus();break;
 case 'timer-toggle':toggleTimer();break;
 case 'timer-reset':if(focusTimer){clearInterval(focusTimer.interval);focusTimer.running=false;focusTimer.remaining=focusTimer.initial;timerPaint();}break;
 case 'timer-complete':if(focusTimer){const r=focusTimer.r;if(write(()=>{if(r.kind==='mission'){store.patch('missions',r.item.id,{done:true});event('Mission completed',r.text,r.item.category)}else{event('Step completed',r.text,r.item.category)}},'You took a step forward.')){closeModal();render();}}break;
 case 'export':exportBackup();break;
 case 'import':importBackup();break;
 case 'archive-legacy':archiveLegacy();break;
 }
});
document.addEventListener('submit',async e=>{
 const f=e.target;if(!(f instanceof HTMLFormElement))return;e.preventDefault();const d=new FormData(f);
 const val=(k,max=250)=>cleanText(d.get(k),max);
 switch(f.id){
 case 'mission-form':{
  const old=val('id'),title=val('title',160),dt=val('date',10);
  if(!title||!/^\d{4}-\d{2}-\d{2}$/.test(dt)){toast('Enter a mission and a valid date.');return;}
  if(list('missions').filter(m=>m.date===dt&&!m.archived&&m.id!==old).length>=3){toast('Choose at most three missions for that day.');return;}
  const record={title,category:safeCategory(val('category')),minutes:Number(d.get('minutes'))||15,date:dt,essential:d.has('essential'),goalId:val('goalId')};
  if(write(()=>{if(old)store.patch('missions',old,record);else store.put('missions',id(),{...record,done:false});const capture=val('captureId');if(capture&&get('captures',capture))store.patch('captures',capture,{converted:true});},'Mission saved.')){closeModal();render();}
  break;}
 case 'goal-form':{
  const old=val('id'),g={title:val('title',150),category:safeCategory(val('category')),why:val('why',500),next:val('next',180),status:STATUSES.includes(val('status'))?val('status'):'active'};
  if(!g.title)return;
  if(write(()=>{if(old){store.patch('goals',old,g);event('Goal recalibrated',g.title+(val('reason',500)?' — '+val('reason',500):' · '+g.status),g.category);}else{store.put('goals',id(),g);event('Goal created',g.title,g.category)}},'Your goal is yours to define.')){closeModal();render();}break;}
 case 'capture-form':captureReview(val('thoughts',4000));break;
 case 'capture-review':if(write(()=>{captureDraft.forEach((item,i)=>{if(d.has('keep'+i))store.put('captures',id(),{text:item.text,category:safeCategory(val('cat'+i)),archived:false,converted:false})});},'Thoughts saved to your inbox.')){captureDraft=[];closeModal();render();}break;
 case 'idea-form':{const url=val('url',2000);if(url&&!validUrl(url)){toast('Please enter a valid http or https link.');return;}if(write(()=>store.put('ideas',id(),{title:val('title',150),category:safeCategory(val('category')),note:val('note',1200),url:validUrl(url),archived:false}),'Insight saved.')){closeModal();render();}break;}
 case 'review-form':if(write(()=>{store.put('reviews',id(),{date:date(),changed:val('changed',1000),matters:val('matters',1000),adjust:val('adjust',1000)});event('Recalibrated this week','Reflect and choose again.','mind');},'Reflection saved.'))render();break;
 case 'prefs-form':if(write(()=>{store.setPref('name',val('name',35));store.setPref('theme',['adaptive','focus','discover','light'].includes(val('theme'))?val('theme'):'adaptive');store.setPref('contrast',d.has('contrast'));store.setPref('reduceMotion',d.has('motion'));},'Preferences saved.'))render();break;
 case 'breakdown-form':{const task=val('task',150);const result=$('#breakdown-result');if(result){result.innerHTML='<div class="notice section-gap"><b>Try this first</b><p>For five minutes, prepare for “'+html(task)+'”. Identify the first physical action. Stop or continue intentionally.</p></div>';const b=document.createElement('button');b.className='btn btn-primary full section-gap';b.textContent='Make this a five-minute mission';b.onclick=()=>missionModal({title:'Prepare for: '+task,minutes:5,category:suggestCategory(task)});result.append(b);}break;}
 case 'import-form':{try{const file=d.get('file');if(!file||!file.size)throw Error('Choose a file.');if(file.size>8*1024*1024)throw Error('Backup is too large (8 MB maximum).');const result=store.import(JSON.parse(await file.text()));toast('Imported '+result.added+' records; '+result.skipped+' duplicates skipped; '+result.archived+' archives.');closeModal();render();}catch(err){toast('Import stopped: '+err.message);}break;}
 }
});
window.addEventListener('storage',e=>{if(e.key?.startsWith(PREFIX)&&!dlg.open)render()});
installIcons();render();
