// Immediate, on-device thought organizer. It is deliberately not AI inference.
// User reviews every provisional classification before anything is saved.
import {cleanText,CATEGORIES} from './model.js?v=wolf3';
const verbs=/^(?:i\s+(?:really\s+)?(?:need|want|have|plan|should|must|got)\s+to\s+|i\s+(?:should|must|could|will)\s+|(?:need|want|have|plan)\s+to\s+)?(call|text|message|email|reply|respond|send|contact|book|schedule|confirm|pay|check|review|finish|complete|submit|write|draft|start|open|update|organize|clean|tidy|wash|walk|move|exercise|train|read|learn|research|plan|pack|buy|sell|cancel|return|pick up|drop off|follow up|fix|build|make|prepare|get|do)\b/i;
const urgent=/\b(?:urgent|asap|overdue|due today|today|deadline|by tonight|before (?:noon|[0-9]))\b/i;
const choice=/\b(?:whether|should i|should we|can't decide|can’t decide|decid(?:e|ing)|tempted|thinking about (?:buying|selling)|want to (?:buy|sell)|buy or|sell or|worth it)\b/i;
const neg=/\b(?:don['’]t|do not|not going to|no longer|already|finished|cancelled|canceled|can['’]t|cannot)\b/i;
const immediateSafety=/\b(?:suicid(?:e|al)|kill myself|end my life|hurt myself|chest pain|can't breathe|can’t breathe|cannot breathe|overdose|hurt someone|kill someone|medical emergency)\b/i;
const categoryRules=[
 ['body',/\b(?:gym|workout|exercise|walk|run|sleep|health|move|stretch|training)\b/i],
 ['business',/\b(?:client|customer|business|invoice|work|meeting|team|website|contract|project|staff|email)\b/i],
 ['money',/\b(?:bill|budget|debt|rent|mortgage|money|payment|spend|purchase|buy|sell|tax)\b/i],
 ['relationships',/\b(?:family|friend|partner|dog|wolfie|mila|parent|relationship|date night)\b/i],
 ['home',/\b(?:clean|laundry|dishes|room|house|garage|home|repair|tidy)\b/i],
 ['adventure',/\b(?:travel|trip|ride|kayak|hike|camp|motorcycle|adventure)\b/i],
 ['mind',/\b(?:read|learn|study|journal|meditate|reflect|book|research)\b/i]
];
export function areaOf(text){return categoryRules.find(([,r])=>r.test(text))?.[0]||'joy';}
function stripLead(s){return s.replace(/^(?:and\s+|also\s+|then\s+|but\s+|[-•]\s*|\d+\.\s*)+/i,'').trim();}
export function splitThoughts(raw){
 const s=cleanText(raw,4000).replace(/\r/g,'\n');
 return s.split(/\n+|;\s*|(?<=[.!?])\s+|,\s*(?=(?:i\s+|also\b|then\b|(?:need|want|have)\s+to\b|(?:call|text|email|pay|finish|clean|walk|book|update|send|write|fix|check|schedule|review)\b))|\s+and\s+(?=(?:i\s+(?:need|want|have|should|must|will)|(?:need|want|have)\s+to\b|(?:call|email|reply|pay|finish|clean|walk|book|update|send|write|fix|check|schedule|review)\b))/gi)
 .map(stripLead).filter(Boolean).slice(0,18);
}
function taskTitle(s){return cleanText(s.replace(/^(?:i\s+(?:really\s+)?(?:need|want|have|plan|got)\s+to\s+|i\s+(?:should|must|could|will)\s+|(?:need|want|have|plan)\s+to\s+)/i,'').replace(/[.!?]+$/,''),160);}
function lead(s){return s?s[0].toUpperCase()+s.slice(1):s;}
function firstStep(title){
 if(/^(call|text|message|email|reply|respond|send|contact|follow up)\b/i.test(title))return 'Open the conversation or contact, then draft one clear sentence.';
 if(/^(pay|buy|sell|cancel|book|schedule|confirm)\b/i.test(title))return 'Find the relevant details or options. Review them before making any commitment.';
 if(/^(finish|complete|build|write|draft|start|update|fix|make|prepare)\b/i.test(title))return 'Open the relevant document or project. Identify and start one small piece.';
 if(/^(clean|tidy|wash|organize)\b/i.test(title))return 'Choose one small surface or item. Stop after five minutes if you want.';
 if(/^(walk|move|exercise|train)\b/i.test(title))return 'Choose a comfortable, appropriate starting activity. A smaller day is fine.';
 if(/^(learn|read|research|review|check)\b/i.test(title))return 'Find the relevant source or information. Take one note about what matters.';
 return 'Choose one physical action that moves this forward. Give it a few minutes.';
}
export function organize(raw,profile={},mode='steady'){
 const text=cleanText(raw,4000);if(!text)return {items:[],best:null,safety:false};
 if(immediateSafety.test(text))return {items:[],best:null,safety:true};
 const items=splitThoughts(text).map((s,index)=>{
  const category=areaOf(s),title=lead(taskTitle(s));
  const kind=choice.test(s)?'decide':verbs.test(s)&&!neg.test(s)&&!s.endsWith('?')?'act':'park';
  const isUrgent=urgent.test(s),alignment=Array.isArray(profile?.priorities)&&profile.priorities.includes(category),excluded=Array.isArray(profile?.excludedAreas)&&profile.excludedAreas.includes(category);
  const rank=kind==='act'?(isUrgent?4:0)+(alignment?2:0)-(excluded?20:0):kind==='decide'?0:-2;
  return {index,text:s,title:title||s,kind,category,isUrgent,alignment,excluded,rank,step:firstStep(title)};
 });
 const candidates=items.filter(x=>x.kind==='act'&&!x.excluded).sort((a,b)=>b.rank-a.rank||a.index-b.index);
 const best=candidates[0]||null;
 const minutes=Math.max(5,Math.min(['den','reset'].includes(mode)?5:10,Number(profile?.pace)||10));
 return {items,best,minutes,safety:false};
}
export function reasonFor(item){
 if(item.isUrgent&&item.alignment)return 'You mentioned a time cue, and this matches one of your chosen priorities. Verify the deadline.';
 if(item.isUrgent)return 'You mentioned urgency or a time cue. Check whether it really needs attention first.';
 if(item.alignment)return 'This matches a life area you selected. Confirm it matters today.';
 return 'This looks like an actionable item in your own words. You can choose a different one.';
}
export function mirror(missions,captures,feedback,from){
 const recent=missions.filter(m=>m.date>=from&&!m.archived);
 const done=recent.filter(m=>m.done);
 const tally={};for(const m of done)if(CATEGORIES.some(([k])=>k===m.category))tally[m.category]=(tally[m.category]||0)+1;
 const top=Object.entries(tally).sort((a,b)=>b[1]-a[1])[0];
 return {done:done.length,planned:recent.length,parked:captures.filter(c=>!c.archived&&!c.converted).length,smaller:feedback.filter(x=>x.date>=from&&x.reason==='smaller').length,top:top?.[0]||null};
}
