// Psychology-informed preferences, not a psychometric or diagnostic test.
// Every recommendation is transparent and generated on-device.
import { CATEGORIES, cleanText, LESSONS } from './model.js?v=wolf2';
export const AREAS=CATEGORIES.map(([id,label])=>[id,label]);
export const VALUES=[['freedom','Freedom & independence'],['growth','Growth & mastery'],['security','Stability & security'],['connection','Connection & love'],['adventure','Adventure & discovery'],['purpose','Purpose & contribution'],['peace','Peace & balance'],['achievement','Achievement & recognition']];
export const FOUNDATION=[['body','Move my body'],['mind','Mind & recovery'],['money','Financial stability'],['relationships','Meaningful connections'],['home','A home that supports me'],['joy','Make space for joy']];
export const QUESTIONS=[
 {id:'name',section:'Meet Wolfie',title:'What should I call you?',hint:'Your name or nickname. Whatever feels right.',type:'text',max:35,placeholder:'Your name'},
 {id:'chapterName',section:'Your chapter',title:'What season of life are you in?',hint:'There is no right answer. Choose what feels closest.',options:[['rebuild','Rebuilding / starting over'],['growth','Building something bigger'],['explore','Exploring what’s possible'],['steady','Finding stability'],['recover','Resting or recovering'],['uncertain','Figuring it out']]},
 {id:'values',section:'What drives you',title:'What would make life feel meaningful?',hint:'Choose up to three. This is your definition, not anyone else’s.',options:VALUES,multi:3},
 {id:'alive',section:'What drives you',title:'When do you feel most like yourself?',hint:'A moment, place, person or activity. You can skip this.',type:'long',max:500,placeholder:'I feel alive when…'},
 {id:'foundations',section:'Your foundation',title:'What do you want to look after consistently?',hint:'Pick up to three anchors. No fixed numbers or streaks.',options:FOUNDATION,multi:3},
 {id:'priorities',section:'Your chapter',title:'What deserves your attention right now?',hint:'Choose up to three. These can change in a week or in a year.',options:AREAS,multi:3},
 {id:'goal',section:'Your chapter',title:'What’s one thing you’d love to move forward?',hint:'Optional. A specific project, change, experience or intention.',type:'long',max:240,placeholder:'I want to…'},
 {id:'goalArea',section:'Your chapter',title:'Which part of life does that intention belong to?',hint:'Optional. Choose an area if you want Wolfie to suggest a first step toward your intention.',options:AREAS},
 {id:'interests',section:'Your curiosity',title:'What are you excited about lately?',hint:'List hobbies, passions or interests, separated by commas. They don’t have to be forever.',type:'long',max:300,placeholder:'Motorcycles, music, hiking, cooking…'},
 {id:'notNow',section:'Your boundaries',title:'What isn’t a priority for you right now?',hint:'Optional. No need to explain or justify. Wolfie won’t set goals for this.',type:'long',max:240,placeholder:'Topics or commitments I’m not pursuing…'},
 {id:'excludedAreas',section:'Your boundaries',title:'Are there any areas you want Wolfie to leave alone?',hint:'Optional. Choose up to three. We won’t suggest missions in these areas, even if they were previously selected.',options:AREAS,multi:3},
 {id:'friction',section:'How you work',title:'What tends to get in the way?',hint:'Choose up to two. This isn’t a diagnosis.',multi:2,options:[['overwhelm','Too much to do'],['start','Getting started'],['distraction','Getting distracted'],['boredom','Losing interest'],['time','Losing track of time'],['energy','Running out of energy'],['unclear','Not knowing what matters'],['perfection','Wanting it to be perfect']]},
 {id:'motivation',section:'How you work',title:'What actually gets you moving?',hint:'Choose up to two.',multi:2,options:[['purpose','Knowing why it matters'],['progress','Seeing visible progress'],['novelty','Something new or exciting'],['company','Doing it alongside someone'],['challenge','A meaningful challenge'],['structure','A simple, clear plan']]},
 {id:'style',section:'Wolfie’s voice',title:'How should I talk to you?',hint:'You can change this anytime.',options:[['direct','Straightforward — tell me the next move'],['gentle','Encouraging — no pressure'],['challenge','Challenging — push me respectfully'],['reflective','Curious — help me think it through']]},
 {id:'pace',section:'Your pace',title:'How much time is realistic for an ordinary action?',hint:'This is a starting preference, not a commitment.',options:[['5','5 minutes'],['10','10 minutes'],['15','15 minutes'],['25','25 minutes'],['45','45 minutes']]},
 {id:'rhythm',section:'Your pace',title:'When does your day usually work best?',hint:'We’ll suggest a rhythm, not assume your schedule.',options:[['morning','Early in the day'],['afternoon','After I get going'],['evening','Later in the day'],['flexible','It changes all the time']]},
 {id:'ifThen',section:'Make it real',title:'What could help you restart when a day goes sideways?',hint:'Optional. Choose a personal cue — for example, “After coffee, I’ll take one small step.”',type:'long',max:240,placeholder:'When ___ happens, I’ll ___'}
];
export const MODES=[
 ['steady','Steady','I’m ready for a normal day','normal'],
 ['hunt','Hunt','I have energy to use','high'],
 ['den','Den','I need a smaller day','low'],
 ['reset','Reset','I’m stuck or overwhelmed','low'],
 ['explore','Explore','I want something interesting','normal']
];
export const STATE_CHOICES=[['overwhelm','Too much on my mind','reset'],['distraction','I keep getting distracted','reset'],['start','I can’t get started','reset'],['boredom','I need something interesting','explore'],['energy','I have no energy','den'],['ready','I’m ready to go','hunt']];
const CHAPTERS={rebuild:'Rebuilding',growth:'Building',explore:'Exploring',steady:'Finding stability',recover:'Recovering',uncertain:'Finding direction'};
const STYLE={direct:'Direct',gentle:'Encouraging',challenge:'Challenge with respect',reflective:'Reflective'};
const ACTIONS={
 body:['Step outside or try a comfortable few minutes of movement.','Choose a movement break you genuinely enjoy.','Choose a movement session that fits your energy.'],
 mind:['Take a quiet moment and name what you need right now.','Take a short reflection or recovery break.','Spend a focused block learning or reflecting.'],
 money:['Write down one money task that needs attention.','Review one financial priority without making a rushed decision.','Spend a focused block organizing a financial priority.'],
 relationships:['Send one kind check-in to someone you choose.','Make time for one meaningful conversation or connection.','Plan intentional time with someone who matters to you.'],
 business:['Name one useful outcome for your work. Open what you need.','Move one meaningful work task forward.','Choose one high-impact work task and give it a focused block.'],
 home:['Clear one small surface or put one item away.','Improve one small area of your space.','Work on one home project you care about.'],
 adventure:['Write down one place or experience you’d like to explore.','Explore one idea for a future adventure.','Research a new experience and take one practical planning step.'],
 joy:['Make a few minutes for something enjoyable.','Give yourself time for a hobby without needing a result.','Make intentional space for something you enjoy.']
};
export function normalizeAnswer(q,v){
 if(q.type)return cleanText(v,q.max||240);
 const keys=q.options.map(x=>x[0]);
 if(q.multi)return [...new Set((Array.isArray(v)?v:[]).filter(x=>keys.includes(x)))].slice(0,q.multi);
 return keys.includes(v)?v:'';
}
export function makeProfile(raw={},today=new Date().toISOString().slice(0,10)){
 const p={};for(const q of QUESTIONS)p[q.id]=normalizeAnswer(q,raw[q.id]);
 p.interestList=[...new Set(p.interests.split(/[,;\n]+/).map(s=>cleanText(s,60)).filter(Boolean))].slice(0,12);
 p.reviewedOn=today;
 return p;
}
export function chapterLabel(p){return CHAPTERS[p?.chapterName]||'Finding direction';}
export function styleLabel(p){return STYLE[p?.style]||'Your choice';}
export function labels(ids,options){return (Array.isArray(ids)?ids:[]).map(v=>options.find(x=>x[0]===v)?.[1]).filter(Boolean);}
export function coachingLine(p,mode){const name=p?.name?', '+p.name:'';
 if(mode==='den')return 'A smaller day is still your day'+name+'. Choose what supports you.';
 if(mode==='reset')return 'Let’s get one thing out of your head'+name+'. Nothing else needs to be solved right now.';
 if(mode==='explore')return 'Follow your curiosity'+name+'. It doesn’t have to become a lifelong goal.';
 if(p?.style==='challenge')return 'Choose one meaningful move'+name+'. Finish what matters before chasing the next thing.';
 if(p?.style==='reflective')return 'What would make today feel more aligned'+name+'? Start there.';
 if(p?.style==='direct')return 'One real action'+name+'. Let’s make it happen.';
 return 'Let’s choose a step that feels right'+name+'. You can always change direction.';
}
export function planFor(p,mode='steady',date='',missions=[],feedback=[]){
 const prefs=makeProfile(p||{},date),level=['den','reset'].includes(mode)?0:mode==='hunt'?2:1;
 const base=Math.min(level===0?5:level===2?25:15,Number(prefs.pace)||15,level!==2&&prefs.friction.includes('start')?10:45);
 const used=new Set(missions.filter(m=>!m.archived).map(m=>m.suggestionKey));
 const declined=new Set(feedback.filter(x=>x.date===date&&x.reason==='not-now').map(x=>x.key));
 const pool=[];
 // Explicit priorities, foundation anchors and optional interests; never promote interests to commitments.
 const push=(key,category,title,reason,minutes=base,kind='chapter')=>{if(!prefs.excludedAreas.includes(category)&&!used.has(key)&&!declined.has(key)&&!pool.some(x=>x.category===category&&x.kind===kind))pool.push({key,category,title,reason,minutes,kind});};
 const offset=Number(date.replace(/-/g,''))||0;
 const rotate=a=>a.length?[...a.slice(offset%a.length),...a.slice(0,offset%a.length)]:[];
 const goalArea=prefs.goalArea;
 if(prefs.goal&&goalArea&&prefs.priorities.includes(goalArea))push('goal:'+goalArea,goalArea,(level===0?'Identify one tiny first step toward: ':'Move one concrete step toward: ')+cleanText(prefs.goal,125),'The intention you chose · '+(AREAS.find(x=>x[0]===goalArea)?.[1]||goalArea),base);
 for(const c of rotate(prefs.priorities))push('chapter:'+c,c,ACTIONS[c][level], 'Current priority: '+(AREAS.find(x=>x[0]===c)?.[1]||c),base);
 for(const c of rotate(prefs.foundations))push('foundation:'+c,c,ACTIONS[c][level],'Foundation: '+(FOUNDATION.find(x=>x[0]===c)?.[1]||c),Math.min(base,10),'foundation');
 for(const interest of rotate(prefs.interestList)){push('interest:'+prefs.interestList.indexOf(interest),'joy',level===0?'Take a few minutes to enjoy or think about '+interest+'.':'Explore '+interest+' for a few minutes — no need to commit.', 'Curiosity you shared',Math.min(base,15),'curiosity');}
 if(!pool.length&&(!prefs.priorities.length&&!prefs.foundations.length&&!prefs.interestList.length&&!prefs.excludedAreas.includes('mind')))push('general','mind','Write down one thing that would make today meaningful.','No priorities selected yet; you decide.',5,'foundation');
 const ranks=mode==='den'||mode==='reset'?['foundation','chapter','curiosity']:mode==='explore'?['curiosity','chapter','foundation']:['chapter','foundation','curiosity'];
 const ordered=ranks.flatMap(k=>pool.filter(x=>x.kind===k));
 const unique=new Set(),result=[];for(const kind of ranks){const s=ordered.find(x=>x.kind===kind&&!unique.has(x.category));if(s){result.push(s);unique.add(s.category);}}
 for(const s of ordered){if(result.length>=3)break;if(!unique.has(s.category)){unique.add(s.category);result.push(s)}}
 return result.slice(0,level===0?1:3);
}
export function selectInsight(p,mode,date){const areas=mode==='den'||mode==='reset'?['mind','joy']:p?.priorities||[];const available=LESSONS.filter(x=>!p?.excludedAreas?.includes(x.category));const matching=available.filter(x=>areas.includes(x.category));const pool=matching.length?matching:available.length?available:LESSONS;return pool[(Number(date.replace(/-/g,''))||0)%pool.length];}
export function reviewDue(p,date){return !!p?.reviewedOn&&date>=p.reviewedOn&&((Date.parse(date)-Date.parse(p.reviewedOn))/86400000>=7);}

export function supportHint(p,mode){
 if(!p)return 'You can choose your own pace.';
 if(mode==='reset'||p.friction?.includes('overwhelm'))return 'You said too much can get in the way. Put competing thoughts in Brain Dump, then do one thing.';
 if(p.friction?.includes('distraction')||p.friction?.includes('time'))return 'Try the visual focus timer. You can pause anytime.';
 if(p.friction?.includes('start'))return 'Pick the first physical action. You can use “Make it smaller” if it still seems too big.';
 if(p.friction?.includes('perfection'))return 'Aim for a useful first version, not a perfect result.';
 if(p.motivation?.includes('company'))return 'Use the Wolfie focus session as a visual companion, or choose to work alongside a person.';
 if(p.motivation?.includes('purpose')&&p.values?.length)return 'You chose '+labels(p.values,VALUES).join(' and ')+' as values. Does this move support one of them?';
 if(p.motivation?.includes('progress'))return 'A completed action is a visible step forward. You don’t need a streak.';
 if(p.motivation?.includes('novelty')||p.friction?.includes('boredom'))return 'Want variety? Try Explore mode or rotate your curiosity ideas.';
 if(p.rhythm==='morning')return 'You said early in the day is often your best time; use that when it fits.';
 if(p.rhythm==='evening')return 'You said you often work better later in the day; no need to rush now.';
 return 'One action, chosen by you. You can always adjust.';
}
