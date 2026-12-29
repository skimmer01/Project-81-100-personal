// Local-first preview storage. Each record has its own key so unrelated screens
// cannot overwrite one another by saving a stale global snapshot.
export const PREFIX = 'project0100.wolf.v2:';
export const PRIOR_PREFIX = 'project0100.alpha.v1:';
export const COLLECTIONS = ['missions','goals','ideas','reviews','captures','events','preferences','legacy','feedback'];
export const CATEGORIES = [
 ['body','Body','activity'],['money','Money','wallet'],['mind','Mind','brain'],['relationships','Relationships','heart'],
 ['business','Business','briefcase'],['home','Home','home'],['adventure','Adventure','mountain'],['joy','Joy','sun']
];
export const ENERGY = ['low','normal','high'];
export const STATUSES = ['active','paused','completed','archived'];
export function id(){return globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
export function day(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export function dayOffset(date,n){const a=new Date(date+'T12:00:00');a.setDate(a.getDate()+n);return day(a);}
export function labelCategory(key){return CATEGORIES.find(c=>c[0]===key)?.[1]||'General';}
export function validUrl(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}}
export function cleanText(x,max=250){return typeof x==='string'?x.trim().slice(0,max):'';}
export function splitCapture(raw){return cleanText(raw,4000).split(/\n|;|,(?=\s)|\band then\b/gi).map(s=>s.trim()).filter(Boolean).slice(0,20);}
export function suggestCategory(text){if(/dog|wolf|mila|friend|family/i.test(text))return 'relationships';if(/debt|pay|bill|budget|money/i.test(text))return 'money';if(/workout|walk|gym|swim|sleep/i.test(text))return 'body';if(/client|email|work|meeting|business/i.test(text))return 'business';if(/learn|read|study|journal/i.test(text))return 'mind';if(/kayak|ride|hike|travel/i.test(text))return 'adventure';if(/clean|room|house/i.test(text))return 'home';return 'joy';}
export function recommend(missions,goals,energy,date=day()){
 const active=missions.filter(m=>m.date===date&&!m.done&&!m.archived);
 const order=active.slice().sort((a,b)=>energy==='low'?(a.minutes??15)-(b.minutes??15)||Number(!!b.essential)-Number(!!a.essential):Number(!!b.essential)-Number(!!a.essential)||(a.createdAt||'').localeCompare(b.createdAt||''));
 if(order.length)return {kind:'mission',item:order[0],text:order[0].title,minutes:order[0].minutes||15};
 const g=goals.find(g=>g.status==='active'&&g.next);
 if(g)return {kind:'goal',item:g,text:g.next,minutes:energy==='low'?5:15};
 return {kind:'empty',text:energy==='low'?'Give yourself five quiet minutes.':'Choose one action that matters today.',minutes:5};
}
function recordKey(c,i){if(!COLLECTIONS.includes(c)||typeof i!=='string'||!i||i.length>120||!/^[-a-zA-Z0-9_:.]+$/.test(i))throw Error('Invalid record key');return PREFIX+c+':'+i;}
function objectRecord(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function parse(s){try{return JSON.parse(s);}catch{return null;}}
export class Store {
 constructor(storage){this.storage=storage;}
 remove(c,i){this.storage.removeItem(recordKey(c,i));}
 get(c,i){return parse(this.storage.getItem(recordKey(c,i)));}
 list(c){const p=PREFIX+c+':',out=[];for(let i=0;i<this.storage.length;i++){const k=this.storage.key(i);if(k?.startsWith(p)){const v=parse(this.storage.getItem(k));if(objectRecord(v))out.push(v);}}return out;}
 put(c,i,record){if(!objectRecord(record))throw Error('Invalid record');const old=this.get(c,i);const value={...record,id:i,createdAt:record.createdAt||old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};this.storage.setItem(recordKey(c,i),JSON.stringify(value));return value;}
 patch(c,i,delta){const old=this.get(c,i);if(!old)throw Error('Record no longer exists');return this.put(c,i,{...old,...delta});}
 pref(i,fallback){return this.get('preferences',i)?.value??fallback;}
 setPref(i,value){return this.put('preferences',i,{value});}
 export(){const records={};for(const c of COLLECTIONS)records[c]=this.list(c);return {format:'project0100-alpha-backup',version:1,createdAt:new Date().toISOString(),records};}
 // Import is append-only. It never clears a key and never overwrites conflicting
 // records. Original backups and old app data can be archived without mutation.
 import(doc){if(!objectRecord(doc))throw Error('This backup is not a JSON object.');
   if(doc.format!=='project0100-alpha-backup'){
     if(!('project0100_v4' in doc||'project0100_v26' in doc||'missionsByDate' in doc||'pile' in doc||'debts' in doc))throw Error('Unrecognized backup format. Use an Alpha export or a legacy Project 0 to 100 backup.');
     this.put('legacy',id(),{format:'legacy',payload:doc});return {added:0,skipped:0,archived:1};
   }
   if(doc.version!==1||!objectRecord(doc.records))throw Error('Unsupported backup version.');
   let added=0,skipped=0;
   for(const c of COLLECTIONS){if(!Array.isArray(doc.records[c]||[]))throw Error('Invalid backup collection');for(const r of doc.records[c]||[]){if(!objectRecord(r)||!r.id||typeof r.id!=='string')throw Error('Invalid backup record');recordKey(c,r.id);}}
   for(const c of COLLECTIONS){for(const r of doc.records[c]||[]){const k=recordKey(c,r.id);const old=parse(this.storage.getItem(k));if(old){skipped++;continue;}this.storage.setItem(k,JSON.stringify(r));added++;}}
   return {added,skipped,archived:0};
 }
}
export const LESSONS=[
 {id:'small',category:'mind',title:'Make the beginning smaller',time:'2 min',summary:'When a task feels too large, reduce the first step until it feels possible to start.',body:'Instead of promising yourself an entire productive afternoon, decide what the first useful action looks like. Opening the document, laying out your gear, or writing one sentence is enough to create a starting point. You can stop there or continue deliberately.',action:'Choose one task and do only its first five-minute step.'},
 {id:'direction',category:'mind',title:'A changed goal is not a failed goal',time:'3 min',summary:'Changing direction can be evidence of learning rather than failure.',body:'A goal serves a need in a season of life. If that season changes, you can review the goal without erasing what you learned. Name what changed, decide what still matters, and choose whether to revise, pause or finish it.',action:'Review one existing goal and ask whether it still matters.'},
 {id:'attention',category:'business',title:'One outcome, not ten',time:'2 min',summary:'Decide the one outcome that would make this work block worthwhile.',body:'A list of tasks can mix urgent, interesting and meaningful work. Choose one result for your next block. Make the next step visible and place competing ideas in a capture list so they are not lost.',action:'Write the single outcome for your next work block.'},
 {id:'reset',category:'joy',title:'Rest without earning it',time:'2 min',summary:'Rest and joy belong in a life plan, not at the end of an impossible checklist.',body:'You do not need to finish everything before taking a break. Choose something restorative because it matters to you. Return to the day with a smaller plan if that is what you need.',action:'Make room for one restorative activity today.'},
 {id:'money',category:'money',title:'Create a pause before spending',time:'3 min',summary:'Put a deliberate moment between an impulse and a decision.',body:'An appealing purchase can feel more urgent than it is. Write down the purchase, its purpose and whether it supports a current priority. Delay nonessential purchases until a time you have chosen in advance, and revisit it without pressure.',action:'Write down one nonessential purchase to reconsider later.'},
 {id:'listen',category:'relationships',title:'Listen before solving',time:'2 min',summary:'Give a conversation space before jumping to solutions.',body:'Ask an open question, listen to the answer, and reflect back what you heard. The point is connection, not winning the conversation or immediately fixing everything.',action:'Check in with someone and ask one open question.'},
 {id:'pause',category:'mind',title:'A craving is not a commitment',time:'2 min',summary:'An exciting thought can be worth noticing without becoming tomorrow’s plan.',body:'Separate what attracts you from what committing would require. Ask what experience, value or feeling you are looking for. Write down one safe, reversible way to explore it. You can decide later without treating curiosity as a promise.',action:'Write down one interest to explore without making a commitment.'},
 {id:'movement',category:'body',title:'Match the movement to the day',time:'2 min',summary:'A realistic action can vary by energy, circumstances and capacity.',body:'Consider the movement you enjoy and can comfortably do today. Your usual routine can be a starting point rather than a demand. If you need a smaller day or rest, choose that intentionally.',action:'Choose a comfortable movement break or restorative pause that fits today.'},
 {id:'adventure',category:'adventure',title:'Make adventure easier to begin',time:'2 min',summary:'A little preparation can turn a vague wish into an option you can actually use.',body:'Choose one experience that sounds appealing. Instead of planning the whole adventure, find one practical piece of information that would make it easier to choose: the location, a time window or a companion. Save it without pressure to commit.',action:'Find one practical detail about an adventure you are curious about.'},
 {id:'space',category:'home',title:'Reset one corner',time:'2 min',summary:'A single usable surface can be more helpful than an ambitious home overhaul.',body:'Pick the smallest space that affects your daily life. Move one item where it belongs, or make a little room for what you want to do there. Stop when your chosen time is up. Notice whether it feels useful.',action:'Choose one surface and spend five minutes making it more useful.'},
 {id:'choice',category:'joy',title:'Enjoyment does not have to be productive',time:'2 min',summary:'Curiosity and play are allowed to exist without turning into projects.',body:'Consider a hobby or interest you like simply because it feels good to explore. Give it a short space in your day without a performance target. If your enjoyment changes, you are allowed to change with it.',action:'Make a little time for an interest just for enjoyment.'},
 {id:'tradeoff',category:'money',title:'Look at the trade-off, not just the desire',time:'3 min',summary:'Every choice uses resources that could serve another priority.',body:'Before a discretionary decision, name what it offers and what saying yes would use up. Include time and attention as well as money. If the trade-off is unclear, gather information rather than rushing to a verdict.',action:'Write down the upside and trade-off of one decision you are considering.'},
 {id:'next-day',category:'business',title:'Leave a re-entry point',time:'2 min',summary:'When you stop mid-project, make restarting tomorrow easier.',body:'At the end of a work block, write one sentence that says where you stopped and what the next small action is. Keep that note where you will see it next time. You are reducing the need to reconstruct the whole project.',action:'Write a one-sentence next step before ending your next work block.'}
];
