/* Weekend PM + BA Track: front end. Progress is kept in this browser and
   synced to the server so every signed-in device sees the same data. */
(function(){
'use strict';
var SC=window.SyncCore;
var KEY='pmba-state-v3', UIKEY='pmba-ui-v1', METAKEY='pmba-meta-v1';
var ST={ns:'Not started',ip:'In progress',cm:'Completed'};
var TYPE_LABEL={lesson:'Lesson',activity:'Activity',cert:'Certification'};
var OLD_CERT_MAP={'cert-goskills':'c-goskills','cert-scrumopen':'c-scrum','cert-alison':'c-alison','cert-googlepm':'c-google','cert-greatlearning':'c-gl','cert-ibmskillsbuild':'c-ibm','cert-capm':'c-capm'};
var STATUSES=['ns','ip','cm'];
var DATE_RE=/^\d{4}-\d{2}-\d{2}$/;

var state=SC.emptyState();
var storageOk=true;
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})};
function pad(n){return n<10?'0'+n:''+n}
function dstr(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function today(){return dstr(new Date())}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}

/* every edit gets a timestamp that is later than anything seen before, so the
   newest edit always wins when devices merge */
var lastU=0;
function stamp(){lastU=Math.max(Date.now(),lastU+1);return lastU}
function bumpClock(){
  var m=0;
  function see(o){if(o&&typeof o.u==='number'&&o.u>m)m=o.u}
  Object.keys(state.tasks).forEach(function(k){see(state.tasks[k])});
  Object.keys(state.certs).forEach(function(k){see(state.certs[k])});
  Object.keys(state.habits).forEach(function(h){Object.keys(state.habits[h]).forEach(function(d){see(state.habits[h][d])})});
  state.log.forEach(see);
  Object.keys(state.gone).forEach(function(k){if(state.gone[k]>m)m=state.gone[k]});
  if(m>lastU)lastU=m;
}

/* ---- UI preferences (stay on this device, never synced) ---- */
function defaultUi(){return {view:'dashboard',open:{p1:true},openTask:{},fType:'all',fTrack:'all',fStatus:'all',fQuery:'',cTrack:'all',cKind:'all'}}
var ui=defaultUi();
function cleanUi(u){
  var o=defaultUi();
  if(!u||typeof u!=='object')return o;
  if(['dashboard','roadmap','certs','habits','awards'].indexOf(u.view)>-1)o.view=u.view;
  if(u.open&&typeof u.open==='object')Object.keys(u.open).forEach(function(k){if(PHASES.some(function(p){return p.id===k})&&u.open[k])o.open[k]=true});
  if(u.openTask&&typeof u.openTask==='object')Object.keys(u.openTask).forEach(function(k){if(BY_ID[k]&&u.openTask[k])o.openTask[k]=true});
  if(['all','lesson','activity','cert'].indexOf(u.fType)>-1)o.fType=u.fType;
  if(['all','PM','BA','Agile'].indexOf(u.fTrack)>-1)o.fTrack=u.fTrack;
  if(['all','ns','ip','cm'].indexOf(u.fStatus)>-1)o.fStatus=u.fStatus;
  if(typeof u.fQuery==='string')o.fQuery=u.fQuery.slice(0,80);
  if(['all','PM','BA','Agile'].indexOf(u.cTrack)>-1)o.cTrack=u.cTrack;
  if(['all','free','audit','trial','paid'].indexOf(u.cKind)>-1)o.cKind=u.cKind;
  return o;
}
function saveUi(){try{localStorage.setItem(UIKEY,JSON.stringify(ui))}catch(e){}}

/* flatten roadmap */
var ALL=[];
PHASES.forEach(function(p){p.sessions.forEach(function(s){s.items.forEach(function(it){ALL.push(Object.assign({},it,{phase:p.id,session:s.id}))})})});
var BY_ID={};ALL.forEach(function(t){BY_ID[t.id]=t});

/* ---- sanitising anything loaded, synced or imported ----
   Accepts the current format, the standalone file's v2 exports and the very
   first version. Records without a timestamp get `now`. */
function num(v,now){return typeof v==='number'&&isFinite(v)&&v>0&&v<=8.64e15?v:now}
function clean(raw){
  var d=SC.emptyState(),now=Date.now();
  if(!raw||typeof raw!=='object')return d;
  if(raw.tasks&&typeof raw.tasks==='object')Object.keys(raw.tasks).forEach(function(id){
    if(!SC.okKey(id))return;
    var t=raw.tasks[id];if(!t||typeof t!=='object')return;
    var c={};if(t.c&&typeof t.c==='object')Object.keys(t.c).forEach(function(k){if(SC.okKey(k)&&t.c[k]===true)c[k]=true});
    var x=Array.isArray(t.x)?t.x.filter(function(o){return o&&typeof o.t==='string'}).slice(0,50).map(function(o){return {id:SC.okKey(o.id)?String(o.id):uid(),t:o.t.slice(0,300),d:!!o.d}}):[];
    d.tasks[id]={s:STATUSES.indexOf(t.s)>-1?t.s:'ns',n:typeof t.n==='string'?t.n.slice(0,5000):'',c:c,x:x,u:num(t.u,now)};
  });
  if(raw.certs&&typeof raw.certs==='object')Object.keys(raw.certs).forEach(function(id){
    if(!SC.okKey(id))return;
    var v=raw.certs[id];
    if(typeof v==='string'){if(STATUSES.indexOf(v)>-1)d.certs[id]={s:v,u:now}}
    else if(v&&typeof v==='object'&&STATUSES.indexOf(v.s)>-1)d.certs[id]={s:v.s,u:num(v.u,now)};
  });
  if(raw.habits&&typeof raw.habits==='object')Object.keys(raw.habits).forEach(function(h){
    if(!SC.okKey(h)||!raw.habits[h]||typeof raw.habits[h]!=='object')return;
    var o={};
    Object.keys(raw.habits[h]).forEach(function(k){
      var v=raw.habits[h][k];if(!DATE_RE.test(k))return;
      if(v===true)o[k]={v:true,u:now};
      else if(v&&typeof v==='object'&&typeof v.v==='boolean')o[k]={v:v.v,u:num(v.u,now)};
    });
    d.habits[h]=o;
  });
  if(Array.isArray(raw.log)){
    var seen={};
    raw.log.forEach(function(l){
      if(!l||typeof l!=='object'||!DATE_RE.test(l.date)||!isFinite(l.hours)||Number(l.hours)<=0)return;
      var id=SC.okKey(l.id)?String(l.id):uid();
      if(seen[id]||d.log.length>=2000)return;seen[id]=1;
      d.log.push({id:id,date:l.date,hours:Math.min(4,Math.round(Number(l.hours)*4)/4||0.25),u:num(l.u,now)});
    });
  }
  if(raw.gone&&typeof raw.gone==='object')Object.keys(raw.gone).forEach(function(k){if(SC.okKey(k)&&isFinite(raw.gone[k]))d.gone[k]=Number(raw.gone[k])});
  d.log=d.log.filter(function(l){return !(l.id in d.gone)});
  return d;
}
function legacy(old){
  var d=SC.emptyState(),now=Date.now();
  if(old&&Array.isArray(old.sessionLog))old.sessionLog.forEach(function(l){
    if(l&&DATE_RE.test(l.date)&&l.hours>0)d.log.push({id:uid(),date:l.date,hours:Math.min(4,Number(l.hours)),u:now});
  });
  if(old&&old.certStatus)Object.keys(old.certStatus).forEach(function(k){
    var n=OLD_CERT_MAP[k],v=old.certStatus[k];
    if(n&&(v==='in-progress'||v==='completed'))d.certs[n]={s:v==='completed'?'cm':'ip',u:now};
  });
  return d;
}

/* ---- local cache ---- */
function saveLocal(){
  try{localStorage.setItem(KEY,JSON.stringify(state));storageOk=true}catch(e){storageOk=false}
}
function loadLocal(){
  try{
    var raw=localStorage.getItem(KEY);if(raw)state=clean(JSON.parse(raw));
    var u=localStorage.getItem(UIKEY);if(u)ui=cleanUi(JSON.parse(u));
  }catch(e){storageOk=false}
  bumpClock();
}

/* task helpers */
function T(id){return state.tasks[id]||{s:'ns',n:'',c:{},x:[]}}
function mut(id){
  var t=state.tasks[id];
  if(!t)t=state.tasks[id]={s:'ns',n:'',c:{},x:[],u:0};
  t.u=stamp();return t;
}
function stat(id){return T(id).s}
function certStat(id){var c=state.certs[id];return c?c.s:'ns'}
function counts(items){
  var cm=0,ip=0;items.forEach(function(t){var s=stat(t.id);if(s==='cm')cm++;else if(s==='ip')ip++});
  var n=items.length;
  return {cm:cm,ip:ip,ns:n-cm-ip,n:n,pct:n?Math.floor(cm/n*100):0,wipPct:n?Math.round(ip/n*100):0,cmPct:n?cm/n*100:0};
}
function phaseItems(pid){return ALL.filter(function(t){return t.phase===pid})}
function sessionMins(s){return s.items.reduce(function(a,t){return a+t.min},0)}
function hoursLogged(){return state.log.reduce(function(a,l){return a+l.hours},0)}
function weekKey(ds){var d=new Date(ds+'T00:00:00');var day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return dstr(d)}
function weeksActive(){var o={};state.log.forEach(function(l){o[weekKey(l.date)]=1});return Object.keys(o).length}
function habitOn(h,d){var r=state.habits[h];return !!(r&&r[d]&&r[d].v===true)}
function habitCount(){var n=0;Object.keys(state.habits).forEach(function(h){Object.keys(state.habits[h]).forEach(function(d){if(state.habits[h][d].v===true)n++})});return n}
function habitWeek(){
  var ws=weekKey(today()),n=0;
  Object.keys(state.habits).forEach(function(h){Object.keys(state.habits[h]).forEach(function(d){if(state.habits[h][d].v===true&&weekKey(d)===ws)n++})});return n;
}
function nextTask(){
  return ALL.find(function(t){return stat(t.id)==='ip'})||ALL.find(function(t){return stat(t.id)==='ns'})||null;
}
function certDone(){return CERTS.filter(function(c){return certStat(c.id)==='cm'}).length}

var AWARDS=[
 {id:'a1',t:'First task done',d:'Mark any task as Completed.',f:()=>counts(ALL).cm>=1},
 {id:'a2',t:'10 tasks completed',d:'Complete 10 tasks.',f:()=>counts(ALL).cm>=10},
 {id:'a3',t:'25 tasks completed',d:'Complete 25 tasks.',f:()=>counts(ALL).cm>=25},
 {id:'a4',t:'Foundations complete',d:'Complete every Phase 1 task.',f:()=>counts(phaseItems('p1')).pct>=100},
 {id:'a5',t:'Depth complete',d:'Complete every Phase 2 task.',f:()=>counts(phaseItems('p2')).pct>=100},
 {id:'a6',t:'Specialist complete',d:'Complete every Phase 3 task.',f:()=>counts(phaseItems('p3')).pct>=100},
 {id:'a7',t:'Halfway there',d:'Complete 50% of all tasks.',f:()=>counts(ALL).cm*2>=ALL.length},
 {id:'a8',t:'Roadmap graduate',d:'Complete every task in the roadmap.',f:()=>counts(ALL).pct>=100},
 {id:'a9',t:'Process mapper',d:'Complete the As-Is / To-Be swimlane activity.',f:()=>stat('p1s4c')==='cm'},
 {id:'a10',t:'Traceability tracker built',d:'Complete the requirement-to-deliverable tracker activity.',f:()=>stat('p1s5d')==='cm'},
 {id:'a11',t:'Story writer',d:'Complete the user stories activity.',f:()=>stat('p2s2c')==='cm'},
 {id:'a12',t:'UAT ready',d:'Complete the UAT plan activity.',f:()=>stat('p3s3d')==='cm'},
 {id:'a13',t:'First credential',d:'Mark a certification as Completed on the Certifications page.',f:()=>certDone()>=1},
 {id:'a14',t:'10 hours logged',d:'Log 10 hours of study.',f:()=>hoursLogged()>=10},
 {id:'a15',t:'25 hours logged',d:'Log 25 hours of study.',f:()=>hoursLogged()>=25},
 {id:'a16',t:'50 hours logged',d:'Log 50 hours of study.',f:()=>hoursLogged()>=50},
 {id:'a17',t:'Consistent learner',d:'Log study time in 4 different weeks.',f:()=>weeksActive()>=4},
 {id:'a18',t:'On-the-job habit builder',d:'Check in on the daily habits 10 times.',f:()=>habitCount()>=10}
];

/* ===== RENDER ===== */
var ICO={
 grid:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 route:'<path d="M4 20Q4 12 9 12T14 6Q14 4 16 4"/><circle cx="4" cy="20" r="2"/><circle cx="16" cy="4" r="2"/>',
 medal:'<circle cx="12" cy="8" r="5.2"/><path d="M8.3 12.6 7 21l5-2.6L17 21l-1.3-8.4"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 star:'<path d="M12 2.5 14.6 8l6 .9-4.3 4.2 1 6-5.3-2.8L6.7 19l1-6L3.4 8.9l6-.9Z"/>',
 chev:'<path d="M9 6l6 6-6 6"/>'
};
var svg=(p,w)=>'<svg viewBox="0 0 24 24" width="'+(w||16)+'" height="'+(w||16)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
var CHECK='<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>';
var META={
 dashboard:['Dashboard','Your progress at a glance. Only tasks marked Completed count toward the percentage.'],
 roadmap:['Roadmap','Three phases, paced by weekend sessions of 4 hours or less. Click a task to open it.'],
 certs:['Certifications','Free and low-cost PM, BA and Agile credentials. Checked against provider pages in late 2026.'],
 habits:['On the job','Small daily habits that put the roadmap to work right now.'],
 awards:['Achievements','Unlocked automatically from your completed tasks, study time and habits.']
};
function trackChip(t){return '<span class="chip '+(t==='PM'?'c-pm':t==='BA'?'c-ba':'c-ag')+'">'+t+'</span>'}
function pbar(c,sm){return '<div class="pbar'+(sm?' sm':'')+'"><div class="done" style="width:'+c.cmPct+'%"></div><div class="wip" style="width:'+c.wipPct+'%"></div></div>'}
function legend(c){return '<div class="legend"><span><i style="background:var(--teal)"></i>Completed '+c.cm+'</span><span><i style="background:#E9C98F"></i>In progress '+c.ip+' (not counted)</span><span><i style="background:var(--soft);border:1px solid var(--line)"></i>Not started '+c.ns+'</span></div>'}

function viewDash(){
  const o=counts(ALL),nx=nextTask();
  let h='';
  if(!storageOk)h+='<div class="warn">Your browser is blocking local storage, so this device cannot keep an offline copy. Progress still syncs to the server while you are online.</div>';
  if(sync.persistent===false)h+='<div class="warn"><b>Server storage is temporary.</b> Add a Volume to the Railway service and mount it at <code>/data</code>, otherwise progress is lost when the service redeploys. See the README.</div>';
  h+='<div class="hero"><div class="card"><div class="muted small">Overall progress</div><div class="big">'+o.pct+'%</div><p class="small muted" style="margin:6px 0 12px">'+o.cm+' of '+o.n+' tasks completed</p>'+pbar(o)+legend(o)+'</div>';
  h+='<div class="card"><div class="muted small">Study time logged</div><div class="big">'+hoursLogged().toFixed(1)+'<span style="font-size:1rem"> h</span></div><p class="small muted" style="margin:6px 0 0">'+weeksActive()+' week'+(weeksActive()===1?'':'s')+' with activity</p>';
  const rec=state.log.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
  h+='<div style="margin-top:10px">'+(rec.length?rec.map(l=>'<div class="logrow"><span>'+esc(l.date)+' &middot; '+l.hours+' h</span><button data-act="dellog" data-id="'+l.id+'">Remove</button></div>').join(''):'<p class="small muted" style="margin:0">Use &ldquo;Log study time&rdquo; after each session.</p>')+'</div></div></div>';
  h+='<div class="stats"><div class="stat"><b>'+o.cm+'</b><span>Tasks completed</span></div><div class="stat"><b>'+o.ip+'</b><span>Tasks in progress</span></div><div class="stat"><b>'+certDone()+'/'+CERTS.length+'</b><span>Certifications completed</span></div><div class="stat"><b>'+habitWeek()+'</b><span>Habit check-ins this week</span></div></div>';
  if(nx){
    const verb=stat(nx.id)==='ip'?'Continue':'Start next';
    h+='<div class="next"><div><small>'+verb+'</small><h3>'+esc(nx.title)+'</h3><p>'+TYPE_LABEL[nx.type]+' &middot; about '+nx.min+' min</p></div><button class="btn amber" data-act="goto" data-id="'+nx.id+'">Open task</button></div>';
  }else h+='<div class="next"><div><small>Roadmap complete</small><h3>Every task is done.</h3><p>Check the Certifications page for your next credential.</p></div></div>';
  h+='<div class="phase-row">'+PHASES.map((p,i)=>{const c=counts(phaseItems(p.id));
    return '<button class="phase-card" data-act="gophase" data-id="'+p.id+'"><span class="chip c-tag">'+p.months+'</span><h3>Phase '+(i+1)+': '+esc(p.name)+'</h3>'+pbar(c,true)+'<p class="small muted" style="margin:8px 0 0">'+c.cm+'/'+c.n+' completed &middot; '+c.ip+' in progress</p></button>'}).join('')+'</div>';
  return h;
}

function active(){const u=ui;return u.fType!=='all'||u.fTrack!=='all'||u.fStatus!=='all'||u.fQuery.trim()!==''}
function match(t){
  const u=ui;
  if(u.fType!=='all'&&t.type!==u.fType)return false;
  if(u.fTrack!=='all'&&t.track!==u.fTrack)return false;
  if(u.fStatus!=='all'&&stat(t.id)!==u.fStatus)return false;
  const q=u.fQuery.trim().toLowerCase();
  if(q&&!(t.title+' '+t.desc+' '+t.points.join(' ')).toLowerCase().includes(q))return false;
  return true;
}
function opt(v,l,cur){return '<option value="'+v+'"'+(v===cur?' selected':'')+'>'+l+'</option>'}
function filtersHtml(){
  const u=ui;
  return '<div class="filters"><label>Type<select data-f="fType">'+opt('all','All types',u.fType)+opt('lesson','Lessons',u.fType)+opt('activity','Activities',u.fType)+opt('cert','Certifications',u.fType)+'</select></label>'
   +'<label>Track<select data-f="fTrack">'+opt('all','All tracks',u.fTrack)+opt('PM','Project management',u.fTrack)+opt('BA','Business analysis',u.fTrack)+opt('Agile','Agile',u.fTrack)+'</select></label>'
   +'<label>Status<select data-f="fStatus">'+opt('all','Any status',u.fStatus)+opt('ns','Not started',u.fStatus)+opt('ip','In progress',u.fStatus)+opt('cm','Completed',u.fStatus)+'</select></label>'
   +'<label>Search<input type="search" data-f="fQuery" value="'+esc(u.fQuery)+'" placeholder="e.g. UAT"></label>'
   +(active()?'<button class="btn ghost sm" data-act="clearf" style="align-self:flex-end">Clear filters</button>':'')+'</div>';
}
function taskHtml(t){
  const s=T(t.id),open=!!ui.openTask[t.id];
  const stepsDone=t.steps.filter((_,i)=>s.c[i]).length;
  const hasNote=s.n.trim()!=='';
  let h='<div class="task '+s.s+(open?' open':'')+'" id="t-'+t.id+'"><div class="task-h" data-act="toggle" data-id="'+t.id+'">'
   +'<button class="sdot '+s.s+'" data-act="cycle" data-id="'+t.id+'" title="Status: '+ST[s.s]+'. Click to change." aria-label="'+esc(t.title)+': '+ST[s.s]+'. Change status">'+CHECK+'</button>'
   +'<div class="task-t"><b>'+esc(t.title)+'</b><div class="meta">'+trackChip(t.track)+'<span class="chip c-tag">'+TYPE_LABEL[t.type]+'</span><span class="mins">~'+t.min+' min</span>'
   +(t.steps.length?'<span class="mins">'+stepsDone+'/'+t.steps.length+' steps</span>':'')+(hasNote?'<span class="has-note">note</span>':'')+'</div></div></div>';
  h+='<div class="det"><p>'+esc(t.desc)+'</p>';
  if(t.points.length)h+='<ul>'+t.points.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>';
  if(t.res)h+='<p class="small">Resource: <a href="'+esc(t.res.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t.res.name)+'</a></p>';
  h+='<span class="lbl">STATUS</span><div class="seg" role="group" aria-label="Status">'+['ns','ip','cm'].map(k=>'<button data-act="status" data-id="'+t.id+'" data-s="'+k+'" class="'+(s.s===k?'on':'')+'">'+ST[k]+'</button>').join('')+'</div>';
  if(t.steps.length)h+='<span class="lbl">STEPS</span>'+t.steps.map((x,i)=>'<label class="sub'+(s.c[i]?' d':'')+'"><input type="checkbox" data-act="step" data-id="'+t.id+'" data-i="'+i+'"'+(s.c[i]?' checked':'')+'><span>'+esc(x)+'</span></label>').join('');
  h+='<span class="lbl">YOUR SUB-TASKS</span>'+s.x.map(x=>'<div class="sub'+(x.d?' d':'')+'"><input type="checkbox" data-act="xsub" data-id="'+t.id+'" data-x="'+x.id+'"'+(x.d?' checked':'')+'><span>'+esc(x.t)+'</span><button data-act="xdel" data-id="'+t.id+'" data-x="'+x.id+'" aria-label="Remove sub-task">&times;</button></div>').join('');
  h+='<div class="addsub"><input type="text" data-add="'+t.id+'" maxlength="300" placeholder="Add a sub-task and press Enter"><button class="btn sm ghost" data-act="xadd" data-id="'+t.id+'">Add</button></div>';
  h+='<span class="lbl">NOTES</span><textarea class="notes" data-note="'+t.id+'" maxlength="5000" placeholder="Your notes. Saved as you type.">'+esc(s.n)+'</textarea>';
  h+='<p class="small muted" style="margin:6px 0 0">Writing a note or ticking a step moves a Not started task to In progress. Only you can mark it Completed.</p></div></div>';
  return h;
}
function viewRoadmap(){
  let h=filtersHtml(),shown=0;
  PHASES.forEach((p,i)=>{
    const c=counts(phaseItems(p.id));
    const sess=p.sessions.map(s=>({s,items:s.items.filter(match)})).filter(x=>x.items.length);
    if(active()&&!sess.length)return;
    shown++;
    const open=active()?true:!!ui.open[p.id];
    h+='<section class="phase" id="ph-'+p.id+'"><button class="phase-h" data-act="phase" data-id="'+p.id+'" aria-expanded="'+open+'"><div class="pnum'+(c.pct>=100?' ok':'')+'">'+(c.pct>=100?CHECK.replace('<svg','<svg width="14" height="14" fill="none" stroke="#fff" stroke-width="3"'):(i+1))+'</div>'
     +'<div class="t"><h3>'+esc(p.name)+'</h3><p>'+p.months+' &middot; '+esc(p.blurb)+'</p></div><div class="pside" data-pside="'+p.id+'">'+pbar(c,true)+c.cm+'/'+c.n+' done</div><span class="chev'+(open?' open':'')+'">'+svg(ICO.chev)+'</span></button>';
    h+='<div class="phase-b'+(open?' open':'')+'">'+sess.map(x=>'<div class="sess"><div class="sess-h"><h4>Session '+x.s.num+' &ndash; '+esc(x.s.title)+'</h4><span>'+Math.round(sessionMins(x.s)/6)/10+' h</span></div>'+x.items.map(taskHtml).join('')+'</div>').join('')+'</div></section>';
  });
  if(!shown)h+='<div class="card empty">No tasks match these filters.</div>';
  return h;
}

function viewCerts(){
  const u=ui;
  const kinds={free:'Free',audit:'Free course, paid certificate',trial:'Free trial or aid',paid:'Paid'};
  let h='<div class="notice">Prices and free offers change. Each card says what was confirmed on the provider page. Where something could not be confirmed, it says so. Mark a certification Completed here only when you have actually earned it.</div>';
  h+='<div class="filters"><label>Track<select data-f="cTrack">'+opt('all','All',u.cTrack)+opt('PM','Project management',u.cTrack)+opt('BA','Business analysis',u.cTrack)+opt('Agile','Agile',u.cTrack)+'</select></label>'
   +'<label>Cost<select data-f="cKind">'+opt('all','Any cost',u.cKind)+Object.keys(kinds).map(k=>opt(k,kinds[k],u.cKind)).join('')+'</select></label></div>';
  const list=CERTS.filter(c=>(u.cTrack==='all'||c.track===u.cTrack)&&(u.cKind==='all'||c.kind===u.cKind));
  h+='<div class="grid">'+list.map(c=>{
    const st=certStat(c.id);
    return '<div class="cert"><div class="top2"><div><h3>'+esc(c.name)+'</h3><div class="muted small">'+esc(c.by)+'</div></div><span class="cost k-'+c.kind+'">'+esc(kinds[c.kind])+'</span></div>'
     +'<div>'+trackChip(c.track)+'</div><div class="d">'+esc(c.desc)+'</div>'
     +'<div class="m"><b>Price:</b> '+esc(c.price)+'<br><b>You get:</b> '+esc(c.cred)+'<br><b>Time:</b> '+esc(c.time)+'</div>'
     +(c.warn?'<div class="notice" style="margin:0;font-size:.78rem">'+esc(c.warn)+'</div>':'')
     +'<div class="foot"><select data-cert="'+c.id+'" aria-label="Status for '+esc(c.name)+'">'+opt('ns','Not started',st)+opt('ip','In progress',st)+opt('cm','Completed',st)+'</select><a class="small" href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">Open page</a></div></div>';
  }).join('')+'</div>';
  if(!list.length)h+='<div class="card empty">No certifications match these filters.</div>';
  return h;
}

function viewHabits(){
  const t=today(),days=[];
  for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d)}
  let h='<p class="hint">Tap &ldquo;Done today&rdquo; when you have used the habit. Check-ins sync across your devices.</p>';
  h+=HABITS.map(x=>{
    const doneToday=habitOn(x.id,t);
    return '<div class="habit"><div class="habit-top"><div style="flex:1;min-width:230px"><h3>'+esc(x.title)+'</h3><p>'+esc(x.why)+'</p><p class="try">'+esc(x.tryit)+'</p></div>'
     +'<button class="btn sm'+(doneToday?'':' amber')+'" data-act="habit" data-id="'+x.id+'">'+(doneToday?'Done today (undo)':'Done today')+'</button></div>'
     +'<div class="week">'+days.map(d=>{const k=dstr(d);return '<div class="day'+(habitOn(x.id,k)?' on':'')+(k===t?' today':'')+'"><span>'+['S','M','T','W','T','F','S'][d.getDay()]+'</span><i></i></div>'}).join('')+'</div></div>';
  }).join('');
  return h;
}
function viewAwards(){
  const list=AWARDS.map(a=>Object.assign({},a,{on:!!a.f()}));
  return '<p class="hint">'+list.filter(a=>a.on).length+' of '+list.length+' unlocked.</p><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">'+list.map(a=>'<div class="ach'+(a.on?' on':'')+'"><b>'+esc(a.t)+'</b><span>'+esc(a.d)+'</span></div>').join('')+'</div>';
}

function render(){
  const v=ui.view;
  document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
  $('#pgTitle').textContent=META[v][0];$('#pgSub').textContent=META[v][1];
  $('#content').innerHTML=v==='dashboard'?viewDash():v==='roadmap'?viewRoadmap():v==='certs'?viewCerts():v==='habits'?viewHabits():viewAwards();
}
function setView(v){ui.view=v;saveUi();render();window.scrollTo(0,0)}


/* ===== SYNC ===== */
var sync={rev:0,epoch:null,dirty:false,replacePending:false,pulled:false,ver:0,busy:false,again:false,
  persistent:null,authNeeded:false,offline:false,pendingRender:false,p:null,timer:null,retry:null,fatalShown:false};
var PILL={ok:['Synced','',"All changes are saved to the server."],saving:['Saving…','spin','Saving your latest changes.'],
  offline:['Offline · saved on this device','warn','Changes are kept on this device and sync when you are back online.'],
  auth:['Sign in to sync','warn','Sign in to load and save your progress.'],
  error:['Not syncing','bad','The server rejected the last save. Export a backup and see the README.'],
  local:['Connecting…','spin','Contacting the server.']};
function setPill(k){
  var el=$('#saved');if(!el)return;
  el.innerHTML='<span class="dot '+PILL[k][1]+'"></span>'+PILL[k][0];el.title=PILL[k][2];
}
function loadMeta(){
  try{
    var m=JSON.parse(localStorage.getItem(METAKEY)||'null');
    if(m&&typeof m==='object'){
      if(isFinite(m.rev))sync.rev=m.rev;
      if(isFinite(m.epoch))sync.epoch=m.epoch;
      sync.dirty=m.dirty===true;sync.replacePending=m.replacePending===true;
    }
  }catch(e){}
}
function saveMeta(){
  try{localStorage.setItem(METAKEY,JSON.stringify({rev:sync.rev,epoch:sync.epoch,dirty:sync.dirty,replacePending:sync.replacePending}))}catch(e){}
}
function api(method,path,body,keepalive){
  var ctl=new AbortController(),t=setTimeout(function(){ctl.abort()},20000);
  var o={method:method,headers:{'Content-Type':'application/json'},signal:ctl.signal,credentials:'same-origin'};
  if(body!==undefined)o.body=JSON.stringify(body);
  if(keepalive&&o.body&&o.body.length<60000)o.keepalive=true;
  return fetch(path,o).then(function(r){clearTimeout(t);return r},function(e){clearTimeout(t);throw e});
}
/* a data change: keep a local copy, then sync shortly after */
function persist(){
  sync.ver++;sync.dirty=true;saveLocal();saveMeta();
  setPill(sync.authNeeded?'auth':sync.offline?'offline':'saving');
  if(!sync.authNeeded){clearTimeout(sync.timer);sync.timer=setTimeout(syncNow,700)}
}
function remoteRender(){
  var a=document.activeElement;
  if(a&&$('#content').contains(a)&&/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)){sync.pendingRender=true;return}
  render();
}
function adopt(d){
  var remote=clean(d.state),changed=false,note='';
  sync.persistent=d.persistent!==false;
  if(sync.replacePending){
    /* an import or reset made here is still waiting to be sent; it wins */
  }else if(sync.epoch!==null&&d.epoch!==sync.epoch){
    state=remote;sync.dirty=false;changed=true;
    note='Progress was reset or imported on another device, so this device now matches it.';
  }else{
    var merged=SC.merge(state,remote);
    if(!SC.same(merged,remote))sync.dirty=true;
    changed=!SC.same(merged,state);state=merged;
  }
  sync.rev=d.rev;sync.epoch=d.epoch;sync.pulled=true;
  bumpClock();saveLocal();saveMeta();
  if(changed)remoteRender();
  if(note)toast(note);
}
function fail(kind,status){var e=new Error(kind);e.kind=kind;e.status=status;return e}
function doPull(){
  return api('GET','/api/state').then(function(r){
    if(r.status===401)throw fail('auth');
    if(!r.ok)throw fail('http',r.status);
    return r.json();
  }).then(adopt);
}
function doPush(){
  var replace=sync.replacePending,sent=sync.ver;
  var body={baseRev:sync.rev,epoch:sync.epoch,state:state};
  if(replace)body.replace=true;
  return api('PUT','/api/state',body,true).then(function(r){
    if(r.status===401)throw fail('auth');
    if(r.status===409)return r.json().then(function(d){
      sync.rev=d.rev;sync.epoch=d.epoch;
      if(!replace){
        state=clean(d.state);sync.dirty=false;bumpClock();saveLocal();saveMeta();render();
        toast('Progress was reset or imported on another device, so this device now matches it.');
      }
    });
    if(r.status===400||r.status===413)throw fail('rejected',r.status);
    if(!r.ok)throw fail('http',r.status);
    return r.json().then(function(d){
      sync.persistent=d.persistent!==false;sync.rev=d.rev;sync.epoch=d.epoch;
      var merged=SC.merge(state,clean(d.state)),changed=!SC.same(merged,state);
      state=merged;
      if(sync.ver===sent){sync.dirty=false;if(replace)sync.replacePending=false}else sync.again=true;
      bumpClock();saveLocal();saveMeta();
      if(changed)remoteRender();
    });
  });
}
function needLogin(){
  sync.authNeeded=true;setPill('auth');
  document.body.classList.add('locked');$('#app').inert=true;
  $('#login').classList.add('open');
  setTimeout(function(){var p=$('#pw');if(p)p.focus()},30);
}
function syncNow(){
  if(sync.authNeeded)return Promise.resolve();
  if(sync.busy){sync.again=true;return sync.p}
  sync.busy=true;clearTimeout(sync.retry);
  function loop(){
    sync.again=false;
    var step=(!sync.pulled||!sync.dirty)?doPull():Promise.resolve();
    return step.then(function(){return sync.dirty?doPush():null}).then(function(){if(sync.again)return loop()});
  }
  sync.p=loop().then(function(){
    sync.offline=false;sync.fatalShown=false;setPill(sync.dirty?'saving':'ok');
    if(sync.dirty)sync.retry=setTimeout(syncNow,5000);
    if($('#content')&&sync.persistent===false&&ui.view==='dashboard')render();
  }).catch(function(e){
    if(e&&e.kind==='auth')needLogin();
    else if(e&&e.kind==='rejected'){
      setPill('error');
      if(!sync.fatalShown){sync.fatalShown=true;toast('The server rejected this save. Export a backup, then see the README.')}
    }else{sync.offline=true;setPill('offline');sync.retry=setTimeout(syncNow,15000)}
  }).then(function(){sync.busy=false});
  return sync.p;
}

/* ===== ACTIONS ===== */
function toast(msg){var t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('show')},4200)}
function rerender(){sync.pendingRender=false;render()}
function setStatusOf(id,s){mut(id).s=s;persist();rerender()}
function autoStart(id){var t=mut(id);if(t.s==='ns'){t.s='ip';return true}return false}
function refreshTaskDom(id){
  var el=document.getElementById('t-'+id);if(!el)return;
  var s=T(id);STATUSES.forEach(function(k){el.classList.toggle(k,s.s===k)});
  var dot=el.querySelector('.sdot');if(dot)dot.className='sdot '+s.s;
  el.querySelectorAll('.seg button').forEach(function(b){b.classList.toggle('on',b.dataset.s===s.s)});
  var meta=el.querySelector('.meta'),n=meta.querySelector('.has-note'),has=s.n.trim()!=='';
  if(has&&!n){n=document.createElement('span');n.className='has-note';n.textContent='note';meta.appendChild(n)}else if(!has&&n)n.remove();
}
function refreshPhaseBars(){
  PHASES.forEach(function(p){var c=counts(phaseItems(p.id)),el=document.querySelector('[data-pside="'+p.id+'"]');if(el)el.innerHTML=pbar(c,true)+c.cm+'/'+c.n+' done'});
}
function addSub(id){
  var inp=document.querySelector('[data-add="'+id+'"]');if(!inp)return;
  var v=inp.value.trim();if(!v)return;
  var t=mut(id);if(t.x.length>=50){toast('You can add up to 50 sub-tasks per task.');return}
  t.x.push({id:uid(),t:v.slice(0,300),d:false});persist();rerender();
  var again=document.querySelector('[data-add="'+id+'"]');if(again)again.focus();
}
function openTask(id){
  var t=BY_ID[id];if(!t)return;
  Object.assign(ui,{view:'roadmap',fType:'all',fTrack:'all',fStatus:'all',fQuery:''});
  ui.open[t.phase]=true;ui.openTask[id]=true;saveUi();rerender();
  var el=document.getElementById('t-'+id);if(el)el.scrollIntoView({block:'center'});
}

$('#content').addEventListener('click',function(e){
  var el=e.target.closest('[data-act]');if(!el)return;
  var a=el.dataset.act,id=el.dataset.id;
  if(a==='toggle'){
    ui.openTask[id]=!ui.openTask[id];if(!ui.openTask[id])delete ui.openTask[id];
    saveUi();var n=document.getElementById('t-'+id);if(n)n.classList.toggle('open',!!ui.openTask[id]);
  }else if(a==='cycle'){setStatusOf(id,{ns:'ip',ip:'cm',cm:'ns'}[stat(id)])}
  else if(a==='status'){setStatusOf(id,el.dataset.s)}
  else if(a==='phase'){ui.open[id]=!ui.open[id];saveUi();rerender()}
  else if(a==='step'){
    var t=mut(id),i=el.dataset.i;if(el.checked){t.c[i]=true;autoStart(id)}else delete t.c[i];persist();rerender();
  }else if(a==='xsub'){
    var x=mut(id).x.find(function(o){return o.id===el.dataset.x});if(x){x.d=el.checked;persist();rerender()}
  }else if(a==='xdel'){var t2=mut(id);t2.x=t2.x.filter(function(o){return o.id!==el.dataset.x});persist();rerender()}
  else if(a==='xadd'){addSub(id)}
  else if(a==='goto'){openTask(id)}
  else if(a==='gophase'){ui.view='roadmap';ui.open[id]=true;saveUi();rerender();window.scrollTo(0,0)}
  else if(a==='clearf'){Object.assign(ui,{fType:'all',fTrack:'all',fStatus:'all',fQuery:''});saveUi();rerender()}
  else if(a==='habit'){
    var d=today(),r=state.habits[id]||(state.habits[id]={});
    r[d]={v:!(r[d]&&r[d].v===true),u:stamp()};persist();rerender();
  }else if(a==='dellog'){
    state.log=state.log.filter(function(l){return l.id!==id});state.gone[id]=stamp();persist();rerender();
  }
});
$('#content').addEventListener('input',function(e){
  var el=e.target;
  if(el.dataset.note){
    var t=mut(el.dataset.note);t.n=el.value;autoStart(el.dataset.note);persist();refreshTaskDom(el.dataset.note);refreshPhaseBars();
  }else if(el.dataset.f==='fQuery'){
    ui.fQuery=el.value.slice(0,80);saveUi();rerender();
    var q=document.querySelector('[data-f="fQuery"]');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}
  }
});
$('#content').addEventListener('change',function(e){
  var el=e.target;
  if(el.dataset.f&&el.dataset.f!=='fQuery'){ui[el.dataset.f]=el.value;saveUi();rerender()}
  else if(el.dataset.cert&&STATUSES.indexOf(el.value)>-1){
    state.certs[el.dataset.cert]={s:el.value,u:stamp()};persist();rerender();
  }
});
$('#content').addEventListener('keydown',function(e){
  if(e.key==='Enter'&&e.target.dataset.add){e.preventDefault();addSub(e.target.dataset.add)}
});
/* a change from another device waits while you type, then appears */
document.addEventListener('focusout',function(){
  if(!sync.pendingRender)return;
  setTimeout(function(){
    var a=document.activeElement;
    if(!(a&&$('#content').contains(a)&&/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)))rerender();
  },0);
});

/* nav */
document.querySelectorAll('.nav').forEach(function(b){
  b.innerHTML=svg(ICO[b.dataset.ico],17)+'<span>'+b.textContent+'</span>';
  b.addEventListener('click',function(){setView(b.dataset.view)});
});

/* log study time */
function closeLog(){$('#logOv').classList.remove('open')}
$('#logBtn').addEventListener('click',function(){$('#logDate').value=today();$('#logOv').classList.add('open');$('#logHrs').focus()});
$('#logCancel').addEventListener('click',closeLog);
$('#logOv').addEventListener('click',function(e){if(e.target.id==='logOv')closeLog()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeLog()});
$('#logSave').addEventListener('click',function(){
  var d=$('#logDate').value,h=parseFloat($('#logHrs').value);
  if(!d||!DATE_RE.test(d)||!isFinite(h)||h<=0){toast('Enter a date and hours greater than 0.');return}
  var capped=h>4;h=Math.min(4,Math.round(h*4)/4);if(h<0.25)h=0.25;
  state.log.push({id:uid(),date:d,hours:h,u:stamp()});persist();closeLog();rerender();
  toast('Logged '+h+' h on '+d+(capped?' (sessions are capped at 4 hours)':'')+'.');
});

/* export / import / reset */
$('#exportBtn').addEventListener('click',function(){
  var payload={app:'weekend-pm-ba-track',version:3,exportedAt:new Date().toISOString(),data:state};
  var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='weekend-pm-ba-track-'+today()+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},1000);
  toast('Progress exported.');
});
$('#importBtn').addEventListener('click',function(){$('#importFile').click()});
$('#importFile').addEventListener('change',function(e){
  var input=e.target,f=input.files[0];if(!f)return;
  if(f.size>2000000){toast('That file is too large to be a progress backup.');input.value='';return}
  var r=new FileReader();
  r.onload=function(){
    try{
      var o=JSON.parse(r.result),next,note='';
      if(o&&o.data&&o.data.tasks)next=clean(o.data);
      else if(o&&o.tasks)next=clean(o);
      else if(o&&(o.sessionLog||o.certStatus||o.completedItems)){next=legacy(o);note=' Task progress from the first version could not be carried over; study log and certification statuses were.'}
      else throw new Error('unrecognised');
      if(!confirm('Replace your progress on ALL your devices with this backup?')){input.value='';return}
      state=next;bumpClock();sync.replacePending=true;persist();rerender();toast('Progress imported.'+note);
    }catch(err){toast('That file is not a valid progress backup.')}
    input.value='';
  };
  r.readAsText(f);
});
$('#resetBtn').addEventListener('click',function(){
  if(confirm('Reset all progress, notes, study log and habit check-ins on ALL your devices? This cannot be undone. Export a backup first if unsure.')){
    state=SC.emptyState();sync.replacePending=true;persist();rerender();toast('Progress reset.');
  }
});

/* sign in / out */
$('#loginForm').addEventListener('submit',function(e){
  e.preventDefault();
  var pw=$('#pw').value,err=$('#loginErr'),btn=$('#loginBtn');
  if(!pw)return;
  err.textContent='';btn.disabled=true;
  api('POST','/api/login',{password:pw}).then(function(r){
    if(r.status===401){err.textContent='That password is not correct.';return}
    if(r.status===429){err.textContent='Too many attempts. Wait a few minutes and try again.';return}
    if(!r.ok){err.textContent='Could not sign in (error '+r.status+').';return}
    $('#pw').value='';sync.authNeeded=false;sync.offline=false;
    document.body.classList.remove('locked');$('#app').inert=false;$('#login').classList.remove('open');
    setPill('local');syncNow();
  }).catch(function(){err.textContent='Cannot reach the server. Check your connection.'})
  .then(function(){btn.disabled=false});
});
$('#signOutBtn').addEventListener('click',function(){
  var go=sync.dirty?syncNow():Promise.resolve();
  go.then(function(){
    if(sync.dirty&&!confirm('Some changes have not reached the server yet and will be lost on this device if you sign out. Sign out anyway?'))return;
    return api('POST','/api/logout',{}).catch(function(){}).then(function(){
      try{localStorage.removeItem(KEY);localStorage.removeItem(METAKEY)}catch(e){}
      state=SC.emptyState();sync.rev=0;sync.epoch=null;sync.dirty=false;sync.replacePending=false;sync.pulled=false;
      rerender();needLogin();
    });
  });
});

/* keep several tabs on this device in step */
window.addEventListener('storage',function(e){
  if(e.key===KEY&&e.newValue){
    try{var m=SC.merge(state,clean(JSON.parse(e.newValue)));if(!SC.same(m,state)){state=m;bumpClock();remoteRender()}}catch(x){}
  }else if(e.key===METAKEY&&e.newValue){
    try{var o=JSON.parse(e.newValue);if(o.dirty===true)sync.dirty=true;if(o.replacePending===true)sync.replacePending=true}catch(x){}
  }else if(e.key===UIKEY&&e.newValue){
    try{ui=cleanUi(JSON.parse(e.newValue));remoteRender()}catch(x){}
  }
});
window.addEventListener('online',function(){sync.offline=false;syncNow()});
window.addEventListener('offline',function(){sync.offline=true;setPill('offline')});
window.addEventListener('focus',function(){syncNow()});
document.addEventListener('visibilitychange',function(){if(!document.hidden||sync.dirty)syncNow()});
setInterval(function(){if(!document.hidden)syncNow()},45000);

/* start */
loadLocal();loadMeta();
render();
setPill(sync.dirty?'offline':'local');
syncNow();
})();
