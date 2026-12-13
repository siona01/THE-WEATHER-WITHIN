export const worlds=[
 {name:'SELF',sub:'EXPERIENCE',verb:'REFLECT',question:'WHAT SHAPED YOU?',line:'Similar beginnings. Different experiences. Different individuals.',choices:['A PERSON','A PLACE','A MOMENT','A CHANGE']},
 {name:'BODY',sub:'PERCEPTION',verb:'SENSE',question:'HOW DO YOU SENSE THE WORLD FIRST?',line:'The body is the interface through which we meet the world.',choices:['SEE','HEAR','TOUCH','MOVE']},
 {name:'NATURE',sub:'ENVIRONMENT',verb:'ADAPT',question:'WHERE DID YOU BECOME YOU?',line:'Environment participates in shaping who we become.',choices:['PLACE','WEATHER','CITY','CULTURE','MEMORY']},
 {name:'SOCIETY',sub:'CONNECTION',verb:'CONNECT',question:'WHO DO YOU BECOME WITH OTHERS?',line:'Relationships turn separate individuals into a system.',choices:['FAMILY','FRIENDSHIP','A STRANGER','A COMMUNITY']},
 {name:'TECHNOLOGY',sub:'NETWORK',verb:'NETWORK',question:'WHEN A PERSON BECOMES A NODE, WHAT REMAINS?',line:'Behind each signal, a lived experience.',choices:['A MEMORY','A VOICE','A CONNECTION','A TRACE']},
 {name:'COSMOS',sub:'SCALE',verb:'EXPAND',question:'HOW FAR DOES ONE INDIVIDUAL REACH?',line:'A small individual can reveal the structure of a larger system.',choices:[]}
];
export type Trace={choice:number|null;motion:number;complete:boolean};
export type RecordTrace={id:string;params:number[];story:string;image:string;timestamp:number;example?:boolean};
export type JourneyData={id:string;traces:Trace[];story:string;shareStory:boolean;image:string;shareImage:boolean;params:number[]};
export const blank=():JourneyData=>({id:typeof crypto!=='undefined'?crypto.randomUUID():'visitor',traces:Array.from({length:6},()=>({choice:null,motion:0,complete:false})),story:'',shareStory:false,image:'',shareImage:false,params:[.5,.5,.5,.5,.5,.5]});
export const parameters=(d:JourneyData)=>d.traces.map((t,i)=>{let hash=0;const str=d.id+String(i);for(const c of str)hash=(hash*31+c.charCodeAt(0))>>>0;return Math.min(.98,.12+(t.choice??1)*.13+t.motion*.25+(hash%100)*.001)});
export const examples:RecordTrace[]=['Someone believed in me before I did.','I carry the places I have left.','Learning to listen changed my world.','A stranger helped me find my way.','I found belonging in a new city.','A small change became a new beginning.'].map((story,i)=>({id:'example-'+i,story,params:Array.from({length:6},(_,j)=>.15+((i*17+j*23)%73)/100),image:i===1?'/archive/place.jpg':'',timestamp:0,example:true}));
export function readField():RecordTrace[]{try{const v=JSON.parse(localStorage.getItem('crystal-field-v1')||'[]');return Array.isArray(v)?v.filter(r=>typeof r.id==='string'&&Array.isArray(r.params)&&r.params.length===6&&r.params.every((n:unknown)=>typeof n==='number'&&Number.isFinite(n))&&typeof r.story==='string'&&typeof r.image==='string').slice(-40):[]}catch{return []}}
