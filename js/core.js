'use strict';
const KEY='conactivy_admin_demo_v1';
let DB=null,SESSION=JSON.parse(sessionStorage.getItem('cx_session')||'null');
const $=(s,r)=> (r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'€'+Number(n).toLocaleString('en-US',{minimumFractionDigits:Number(n)%1?2:0,maximumFractionDigits:2});
const num=n=>Number(n).toLocaleString('en-US');
const NOW=()=>new Date('2026-12-28T10:00:00');
const dstr=d=>{d=new Date(d);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
const dtime=d=>{d=new Date(d);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+', '+d.toTimeString().slice(0,5)};
function load(){try{DB=JSON.parse(localStorage.getItem(KEY));}catch(e){}if(!DB||DB.v!==SEED_VERSION){DB=seed();save()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function resetData(){localStorage.removeItem(KEY);DB=seed();save();render()}
/* permissions */
const ROLES={Owner:['*'],Support:['review','reports','content','users','view'],Finance:['money','packages','view','ads'],Moderator:['reports','content','view']};
function can(p){if(!SESSION)return false;const r=ROLES[SESSION.role]||[];return r.includes('*')||r.includes(p)||p==='view'}
function need(p){if(can(p))return true;toast('Your role ('+SESSION.role+') can’t do this.');return false}
function audit(action,target,detail){DB.audit.unshift({t:NOW().toISOString().slice(0,10)+'T'+new Date().toTimeString().slice(0,5),who:SESSION?SESSION.name:'System',action,target:target||'',detail:detail||''});DB.audit=DB.audit.slice(0,400);save()}
/* ui */
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),3200)}
const chipCls={live:'ok',active:'ok',approved:'ok',paid:'ok',published:'ok',done:'ok',actioned:'ok',on:'ok',open:'wa',pending:'wa',review:'wa',scheduled:'wa',draft:'wa',failed:'er',rejected:'er',suspended:'er',removed:'er',flagged:'er',refunded:'pu',paused:'pu',ended:'',dismissed:'',cancelled:'',trial:'pu'};
const chip=(s,label)=>`<span class="chip ${chipCls[String(s).toLowerCase()]||''}">${esc(label||s)}</span>`;
const stat=(l,v,d)=>`<div class="card glass stat"><small>${esc(l)}</small><b>${v}</b>${d!=null?`<em class="${String(d).startsWith('-')?'dn':'up'}">${String(d).startsWith('-')?'▼':'▲'} ${esc(String(d).replace('-',''))}</em>`:''}</div>`;
const toggle=(id,on,dis)=>`<label class="sw"><input type="checkbox" data-bind="${id}" ${on?'checked':''} ${dis?'disabled':''}><span></span></label>`;
function ask(o){return new Promise(res=>{
  const m=document.createElement('div');m.className='modal'+(o.wide?' wide':'');
  const f=(o.fields||[]).map(x=>{const id='f_'+x.k;let inp;
    if(x.type==='select')inp=`<select id="${id}">${x.options.map(op=>{const v=Array.isArray(op)?op[0]:op,l=Array.isArray(op)?op[1]:op;return `<option value="${esc(v)}" ${String(x.value)===String(v)?'selected':''}>${esc(l)}</option>`}).join('')}</select>`;
    else if(x.type==='textarea')inp=`<textarea id="${id}" placeholder="${esc(x.ph||'')}">${esc(x.value||'')}</textarea>`;
    else if(x.type==='check')return `<div class="row"><div class="l">${esc(x.label)}</div>${toggle(id,x.value)}</div>`;
    else inp=`<input id="${id}" type="${x.type||'text'}" value="${esc(x.value==null?'':x.value)}" placeholder="${esc(x.ph||'')}" ${x.min!=null?'min="'+x.min+'"':''} ${x.max!=null?'max="'+x.max+'"':''}>`;
    return `<div class="fld"><label>${esc(x.label)}</label>${inp}</div>`}).join('');
  m.innerHTML=`<div class="box glass"><h2>${esc(o.title)}</h2>${o.text?`<p>${o.text}</p>`:''}${o.html||''}${f}<div class="fr"><button class="btn" data-x="no">${o.cancel||'Cancel'}</button>${o.ok===false?'':`<button class="btn ${o.danger?'d':'p'}" data-x="ok">${esc(o.ok||'Confirm')}</button>`}</div></div>`;
  const close=v=>{m.remove();res(v)};
  m.addEventListener('click',e=>{if(e.target===m)close(null);const b=e.target.closest('[data-x]');if(!b)return;
    if(b.dataset.x==='no')return close(null);
    const out={};let bad=null;(o.fields||[]).forEach(x=>{const el=m.querySelector('#f_'+x.k);let v=x.type==='check'?el.checked:el.value;if(x.type==='number')v=Number(v);if(x.required&&(v===''||v==null||(x.type==='number'&&isNaN(v))))bad=x;out[x.k]=v});
    if(bad){toast(bad.label+' is required.');return}close(out)});
  document.body.appendChild(m);const first=m.querySelector('input,textarea,select');first&&first.focus();
})}
const info=(title,html,extra)=>ask({title,html,ok:false,cancel:'Close',wide:true,...(extra||{})});
/* tables */
const TB={},TS={};
function tbl(id,cfg){TB[id]=cfg;TS[id]=TS[id]||{q:'',p:0,sort:null,dir:1,f:cfg.tab||'all'};
  const s=TS[id];
  const tabs=cfg.tabs?`<div class="tabs">${cfg.tabs.map(t=>`<button class="${s.f===t[0]?'on':''}" data-act="tab" data-a="${id}|${t[0]}">${esc(t[1])}${t[2]?` <small>${typeof t[2]==='function'?t[2]():t[2]}</small>`:''}</button>`).join('')}</div>`:'';
  const bar=`<div class="bar">${cfg.search?`<input type="search" placeholder="${esc(cfg.ph||'Search')}" value="${esc(s.q)}" data-tsearch="${id}">`:''}${(cfg.filters||[]).map(f=>`<select data-tfilter="${id}|${f.k}"><option value="">${esc(f.label)}</option>${f.options.map(o=>`<option ${s['f_'+f.k]===String(o)?'selected':''}>${esc(o)}</option>`).join('')}</select>`).join('')}<span class="sp"></span>${cfg.csv?`<button class="btn s" data-act="csv" data-a="${id}">Export CSV</button>`:''}${cfg.bar||''}</div>`;
  return tabs+bar+`<div class="card glass" style="padding:6px 8px" data-tbody="${id}">${tblBody(id)}</div>`}
function tblRows(id){const c=TB[id],s=TS[id];let r=typeof c.rows==='function'?c.rows():c.rows;
  if(c.tabs){const t=c.tabs.find(x=>x[0]===s.f);if(t&&t[0]!=='all'&&c.tabFn)r=r.filter(x=>c.tabFn(x,t[0]))}
  (c.filters||[]).forEach(f=>{const v=s['f_'+f.k];if(v)r=r.filter(x=>String(x[f.k])===v)});
  if(s.q){const q=s.q.toLowerCase();r=r.filter(x=>(c.search||[]).some(k=>String(x[k]).toLowerCase().includes(q)))}
  if(s.sort){const k=s.sort;r=r.slice().sort((a,b)=>(a[k]>b[k]?1:a[k]<b[k]?-1:0)*s.dir)}
  return r}
function tblBody(id){const c=TB[id],s=TS[id],all=tblRows(id),ps=c.size||10,pages=Math.max(1,Math.ceil(all.length/ps));if(s.p>=pages)s.p=pages-1;const r=all.slice(s.p*ps,s.p*ps+ps);
  if(!all.length)return `<div class="empty">${esc(c.empty||'Nothing here.')}</div>`;
  return `<table><thead><tr>${c.cols.map(k=>`<th class="${k.sort!==false?'s':''} ${k.r?'r':''}" ${k.sort!==false?`data-act="sort" data-a="${id}|${k.k}"`:''}>${esc(k.label)}${s.sort===k.k?(s.dir>0?' ↑':' ↓'):''}</th>`).join('')}${c.act?'<th></th>':''}</tr></thead><tbody>${r.map(x=>`<tr class="${c.open?'cl':''}" ${c.open?`data-act="open" data-a="${id}|${x.id}"`:''}>${c.cols.map(k=>`<td class="${k.r?'r':''}">${k.f?k.f(x):esc(x[k.k])}</td>`).join('')}${c.act?`<td class="r" data-stop>${c.act(x)}</td>`:''}</tr>`).join('')}</tbody></table><div class="pager"><span>${all.length} result${all.length===1?'':'s'}</span><span class="sp"></span><button class="btn s" data-act="page" data-a="${id}|-1" ${s.p?'':'disabled'}>Previous</button><span>${s.p+1} / ${pages}</span><button class="btn s" data-act="page" data-a="${id}|1" ${s.p<pages-1?'':'disabled'}>Next</button></div>`}
function redrawTables(){document.querySelectorAll('[data-tbody]').forEach(e=>{if(TB[e.dataset.tbody])e.innerHTML=tblBody(e.dataset.tbody)})}
/* charts */
function lineChart(vals,labels,o){o=o||{};const W=620,H=o.h||190,p=28,mx=Math.max(...vals)*1.1||1,x=i=>p+i*(W-p-8)/(vals.length-1||1),y=v=>H-22-(v/mx)*(H-34);
  const pts=vals.map((v,i)=>x(i)+','+y(v)).join(' ');const band=o.band?`<polygon fill="rgba(177,151,252,.16)" points="${o.band[0].map((v,i)=>x(i)+','+y(v)).join(' ')} ${o.band[1].map((v,i)=>x(i)+','+y(v)).reverse().join(' ')}"/>`:'';
  const grid=[0,.5,1].map(f=>`<line x1="${p}" x2="${W-8}" y1="${y(mx*f/1.1*1.1)}" y2="${y(mx*f/1.1*1.1)}" stroke="rgba(255,255,255,.07)"/><text x="2" y="${y(mx*f)+3}">${num(Math.round(mx*f))}</text>`).join('');
  const lb=(labels||[]).map((l,i)=>(i%Math.ceil(labels.length/7)===0)?`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${esc(l)}</text>`:'').join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}">${grid}${band}<polyline fill="none" stroke="#B197FC" stroke-width="2" stroke-linejoin="round" points="${pts}"/>${lb}</svg>`}
function barChart(vals,labels,o){o=o||{};const W=620,H=o.h||170,mx=Math.max(...vals)*1.1||1,bw=(W-20)/vals.length;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}">${vals.map((v,i)=>{const h=(v/mx)*(H-30);return `<rect x="${10+i*bw+bw*.18}" y="${H-22-h}" width="${bw*.64}" height="${h}" rx="4" fill="${o.hi===i?'#B197FC':'#7547E8'}"/><text x="${10+i*bw+bw/2}" y="${H-7}" text-anchor="middle">${esc(labels[i])}</text>`}).join('')}</svg>`}
const hbars=(rows)=>{const mx=Math.max(...rows.map(r=>r[1]))||1;return `<div class="bars">${rows.map(r=>`<div><span>${esc(r[0])}</span><i style="width:${r[1]/mx*100}%"></i><b>${esc(r[2]!=null?r[2]:num(r[1]))}</b></div>`).join('')}</div>`};
/* router */
const PAGES={};
function route(){const h=location.hash.replace(/^#\/?/,'')||'overview';const [k,...a]=h.split('/');return {k,a}}
function render(){
  const root=$('#root');
  if(!SESSION){root.innerHTML=signinView();return}
  const {k,a}=route();const pg=PAGES[k]||PAGES.overview;
  const np=(NAV.find(i=>Array.isArray(i)&&i[0]===k)||[])[2],pp=pg.perm||np;if(pp&&!can(pp)){root.innerHTML=shell(`<div class="top"><div><h1>No access</h1><p>Your role (${esc(SESSION.role)}) can’t open this page. Ask an Owner to change your role under Team.</p></div></div>`,k);return}
  let body;try{body=pg.render(a)}catch(e){console.error(e);body=`<div class="note">Something went wrong on this page: ${esc(e.message)}</div>`;window.__errs=(window.__errs||[]).concat(k+': '+e.message)}
  const keep=$('main')?$('main').scrollTop:0;
  root.innerHTML=shell(body,k);const m=$('main');if(m&&keep&&root.dataset.k===k)m.scrollTop=keep;root.dataset.k=k;
}
function head(t,sub,btns){return `<div class="top"><div><h1>${esc(t)}</h1>${sub?`<p>${sub}</p>`:''}</div><span class="sp"></span>${btns||''}</div>`}
const ICON={grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',dot:'<circle cx="12" cy="12" r="4"/>'};
function shell(body,k){
  let g='';const pend=n=>n?`<span class="n">${n}</span>`:'';
  NAV.forEach(it=>{if(typeof it==='string'){g+=`<div class="g">${it}</div>`;return}
    const [key,label,perm,cnt]=it;if(perm&&!can(perm))return;
    const c=cnt?cnt():0;g+=`<a href="#/${key}" class="${k===key||(NAVGROUP[k]===key)?'on':''}"><svg viewBox="0 0 24 24">${ICON[key]||ICON.dot}</svg>${esc(label)}${pend(c)}</a>`});
  return `<div id="glow"></div><div id="app"><aside class="glass"><div class="brand"><span class="logo"></span>Conactivy<i>Admin</i></div><nav>${g}</nav><div class="me"><span class="av">${esc(SESSION.name.split(' ').map(x=>x[0]).join(''))}</span><div><b>${esc(SESSION.name)}</b><small>${esc(SESSION.role)}</small></div><a href="#" data-act="signout">Sign out</a></div></aside><main>${body}</main></div>`}
function signinView(){return `<div id="glow"></div><div class="signin"><div class="box glass"><span class="logo" style="display:block;width:44px;height:44px;border-radius:14px"></span><h1>Conactivy Admin</h1><p>Sign in with the Google account your team uses. Only invited team members can enter.</p>
<div id="gpick"><button class="btn gbtn" data-act="gstart"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.1z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>Continue with Google</button><p class="muted mt" style="font-size:12px">Demo: this prototype has no real login. Pick a sample account on the next step.</p></div></div></div>`}
function gpicker(){return ask({title:'Choose an account',ok:false,html:ACCOUNTS.map((a,i)=>`<button class="acct" data-pick="${i}"><span class="av">${esc(a.name.split(' ').map(x=>x[0]).join(''))}</span><span><b>${esc(a.name)}</b><small>${esc(a.email)} · ${esc(a.role||'not invited')}</small></span></button>`).join('')})}
const ACCOUNTS=[{name:'Nora Weiss',email:'nora@conactivy.app',role:'Owner'},{name:'Ben Okafor',email:'ben@conactivy.app',role:'Support'},{name:'Lina Hart',email:'lina@conactivy.app',role:'Finance'},{name:'Someone Else',email:'someone@gmail.com',role:null}];
/* events */
const ACT={};
document.addEventListener('click',async e=>{
  const pick=e.target.closest('[data-pick]');if(pick){const a=ACCOUNTS[pick.dataset.pick];document.querySelector('.modal')&&document.querySelector('.modal').remove();
    if(!a.role){$('#root').innerHTML=`<div id="glow"></div><div class="signin"><div class="box glass"><h1>Not allowed</h1><p>${esc(a.email)} isn’t on the Conactivy team. Ask an Owner to invite this address.</p><button class="btn p" data-act="signout">Try another account</button></div></div>`;return}
    SESSION=a;sessionStorage.setItem('cx_session',JSON.stringify(a));audit('Signed in',a.email);location.hash='#/overview';render();return}
  const el=e.target.closest('[data-act]');if(!el)return;if(e.target.closest('[data-stop]')&&el.tagName==='TR')return;
  const fn=ACT[el.dataset.act];if(fn){await fn(el.dataset.a,el,e)}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.tsearch){TS[t.dataset.tsearch].q=t.value;TS[t.dataset.tsearch].p=0;redrawTables()}
  if(t.dataset.range){const o=$('#'+t.dataset.range);if(o)o.textContent=t.value}});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.tfilter){const [id,k]=t.dataset.tfilter.split('|');TS[id]['f_'+k]=t.value;TS[id].p=0;redrawTables()}
  if(t.dataset.bind&&ACT.bind)ACT.bind(t.dataset.bind,t,e)});
ACT.tab=a=>{const [id,k]=a.split('|');TS[id].f=k;TS[id].p=0;render()};
ACT.sort=a=>{const [id,k]=a.split('|'),s=TS[id];if(s.sort===k)s.dir*=-1;else{s.sort=k;s.dir=1}redrawTables()};
ACT.page=a=>{const [id,d]=a.split('|');TS[id].p+=Number(d);redrawTables()};
ACT.open=(a)=>{const [id,rid]=a.split('|');TB[id].open(rid)};
ACT.csv=a=>{const c=TB[a],rows=tblRows(a);const csv=[c.cols.map(k=>k.label)].concat(rows.map(r=>c.cols.map(k=>r[k.k]))).map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(',')).join('\n');
  const u=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const x=document.createElement('a');x.href=u;x.download=a+'.csv';x.click();audit('Exported CSV',a,rows.length+' rows');toast('Exported '+rows.length+' rows.')};
ACT.signout=()=>{audit('Signed out','');SESSION=null;sessionStorage.removeItem('cx_session');render()};
ACT.gstart=async()=>{await gpicker()};
ACT.reset=async()=>{const r=await ask({title:'Reset demo data?',text:'This puts all sample data back to how it started. It only affects this browser.',ok:'Reset',danger:true});if(r)resetData()};
window.addEventListener('hashchange',render);
window.addEventListener('error',e=>{window.__errs=(window.__errs||[]).concat(e.message)});
