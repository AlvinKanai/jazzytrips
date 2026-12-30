// The admin's link to the server. Screens read from here; every change goes to /api/admin.
const COLLS=['site','trips','destinations','courses','posts','stories','letters','team'];
const SEED=Object.fromEntries(COLLS.map(c=>[c,{}]));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const Store={mode:'live',over:Object.fromEntries(COLLS.map(c=>[c,{}])),enquiries:{},people:[],saves:[],nameless:0,readN:{},fanN:{},me:{},can:{},desks:{},timers:{},subs:new Set(),
  async api(path,data,method){let r;try{r=await fetch('/api/admin/'+path,{method:method||'POST',...(method==='GET'?{}:data instanceof Blob?{body:data}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data??{})})})}catch(e){throw Error('You seem to be offline. Check your connection and try again.')}
    const j=await r.json().catch(()=>null);if(!r.ok)throw Object.assign(Error(j?.error||'That did not save. Try again in a moment.'),{status:r.status});return j},
  async load(quiet){const s=await this.api('state',null,'GET'),old=[this.enquiries,this.people,this.over];COLLS.forEach(c=>this.over[c]=Object.fromEntries((s.over[c]||[]).map(({id,...x})=>[id,x])));
    const enq=Object.fromEntries(s.requests.map(({id,...x})=>[id,x]));const eq=same(enq,this.enquiries),pq=same(s.people,this.people);this.enquiries=enq;this.people=s.people;this.saves=s.saves;this.nameless=s.nameless;this.readN=s.reads;this.fanN=s.fans;this.me=s.me;this.can=s.can;
    if(quiet){if(!eq)this.emit('enquiries');if(!pq)this.emit('contacts')}},
  get(c,id){return this.over[c][id]||null},
  list(c,all){return Object.entries(this.over[c]).map(([id,d])=>({...d,id})).filter(d=>all||!d.draft).sort((a,b)=>(a.o??99)-(b.o??99))},
  get site(){return this.over.site.main||{}},
  emit(c){this.subs.forEach(f=>{try{f(c)}catch(e){console.error(e)}})},
  async put(c,id,data){const prev=this.over[c][id],d=JSON.parse(JSON.stringify(data));delete d.id;if(d.deleted)delete this.over[c][id];else this.over[c][id]=d;this.emit(c);
    try{await this.api(`content/${c}/${id}`,d,d.deleted?'DELETE':'PUT')}catch(e){if(prev)this.over[c][id]=prev;else delete this.over[c][id];this.emit(c);throw e}},
  remove(c,id){return this.put(c,id,{deleted:true})},
  async setEnquiry(id,d){const p=this.enquiries[id];this.enquiries[id]=d;this.emit('enquiries');try{await this.api('requests/'+id,{status:d.status},'PATCH')}catch(e){this.enquiries[id]=p;this.emit('enquiries');throw e}},
  getDesk(id){return this.enquiries[id]||{}},
  // notes, drafts and reminders. Typing is saved a moment after it stops.
  setDesk(id,patch,quiet){this.enquiries[id]={...this.enquiries[id],...patch};this.desks[id]={...this.desks[id],...patch};if(!quiet)this.emit('desk');clearTimeout(this.timers[id]);
    return new Promise((ok,no)=>{this.timers[id]=setTimeout(()=>{const p=this.desks[id];delete this.desks[id];this.deskQ=(this.deskQ||Promise.resolve()).catch(()=>{}).then(()=>this.api('requests/'+id,p,'PATCH'));this.deskQ.then(ok,no)},quiet?900:0)})},
  async setContact(id,patch){const i=this.people.findIndex(p=>p.id===id),old=this.people[i],{news,interests,...r}=patch;this.people[i]={...old,...r,...(interests?{ints:interests}:{}),...(news?{sub:news.on,blocked:news.on?false:old.blocked,news:{on:news.on,at:Date.now(),src:news.how?'the team, '+news.how:'the team'}}:{})};this.emit('contacts');try{await this.api('contacts/'+id,patch,'PATCH')}catch(e){this.people[i]=old;this.emit('contacts');throw e}},
  async addContact(d){const {id}=await this.api('contacts',d);await this.load();return id},
  async forget(id){await this.api('contacts/'+id,{},'DELETE');await this.load()},
  saveCount(k,id){return this.saves.filter(x=>x[k].includes(id)).length},reads(id){return this.readN[id]||0},fans(id){return this.fanN[id]||0},
  async upload(file){return 'media:'+(await this.api('photos',await shrink(file))).id},
  async ask(prompt,onText,signal){const r=await fetch('/api/admin/ask',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});if(!r.ok)throw Error((await r.json().catch(()=>null))?.error||'down');const rd=r.body.pipeThrough(new TextDecoderStream()).getReader();let left='',got='';for(;;){const {done,value}=await rd.read();if(done)break;const l=(left+value).split('\n');left=l.pop();for(const x of l){const o=JSON.parse(x);if(o.t){got+=o.t;onText(got)}if(o.error&&!got)throw Error(o.error)}}return got}
};
function shrink(file,max=2000){return new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(Error('That image could not be read')),'image/jpeg',.86)};i.onerror=()=>{URL.revokeObjectURL(u);no(Error('That file is not an image this browser can open'))};i.src=u})}
