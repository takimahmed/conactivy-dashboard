'use strict';
const LOGO='<svg width="34" height="26" viewBox="0 0 120 90" role="img" aria-label="Conactivy logo"><circle cx="60" cy="13" r="12" fill="#F4F3F7"/><circle cx="24" cy="30" r="8.5" fill="#B197FC"/><circle cx="96" cy="30" r="8.5" fill="#B44BE8"/><path d="M3 64C7 48 15 42 24 42c6 0 11 2 15 6l-6 8c-9-5-20-2-30 8Z" fill="#B197FC"/><path d="M117 64c-4-16-12-22-21-22-6 0-11 2-15 6l6 8c9-5 20-2 30 8Z" fill="#B44BE8"/><path d="M34 52c4-15 14-22 26-22s22 7 26 22l-11 7c-2-9-8-14-15-14s-13 5-15 14Z" fill="#F4F3F7"/><path d="M34 52l11 7c1 6 6 11 15 17 9-6 14-11 15-17l11-7c3 14-8 23-26 37-18-14-29-23-26-37Z" fill="#7547E8"/></svg>';
const KEY='conactivy_admin_demo_v1';
let DB=null,SESSION=JSON.parse(sessionStorage.getItem('cx_session')||'null');
const $=(s,r)=> (r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'€'+Number(n).toLocaleString('en-US',{minimumFractionDigits:Number(n)%1?2:0,maximumFractionDigits:2});
const num=n=>Number(n).toLocaleString('en-US');
const NOW=()=>new Date('2026-12-28T10:00:00');
const dstr=d=>{d=new Date(d);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
const dtime=d=>{d=new Date(d);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+', '+d.toTimeString().slice(0,5)};
function load(){try{DB=JSON.parse(localStorage.getItem(KEY));}catch(e){}if(!DB||DB.v!==SEED_VERSION){DB=seed();save()}if(DB.roles)Object.keys(DB.roles).forEach(k=>ROLES[k]=DB.roles[k])}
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
const ICON={phases:'<path d="M4 6h16M4 12h10M4 18h6"/>',stories:'<rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="12" cy="12" r="3"/>',highlights:'<path d="M12 3l2.600 5.600 6 .8-4.400 4.200 1.100 6L12 16.800 6.700 19.600l1.100-6L3.400 9.400l6-.8z"/>',challenges:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/>',scans:'<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16"/>',subscriptions:'<path d="M4 12a8 8 0 0114-5.300M20 12a8 8 0 01-14 5.300M18 3v4h-4M6 21v-4h4"/>',employees:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.5-5 4-7 8-7s7.500 2 8 7"/>',insights:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.500c.700.700 1 1.500 1 2.500h6c0-1 .300-1.800 1-2.500A6 6 0 0012 3z"/>',locations:'<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>',awards:'<circle cx="12" cy="9" r="5"/><path d="M8.500 13.500L7 21l5-3 5 3-1.500-7.500"/>',packages:'<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',datarules:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',requests:'<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',rewards:'<path d="M12 3l2.600 5.600 6 .8-4.400 4.200 1.100 6L12 16.800 6.700 19.600l1.100-6L3.400 9.400l6-.8z"/>',levels:'<path d="M4 20V14M10 20V9M16 20V5M22 20H2"/>',emails:'<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',team:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 010 7M18 14c2 .7 3.200 2.700 3.500 6"/>',events:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',ranking:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/>',overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',businesses:'<path d="M4 10l1-5h14l1 5M5 10v9h14v-9M9 19v-5h6v5"/>',heatwaves:'<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',promotions:'<path d="M3 10v4h4l9 5V5l-9 5z"/>',ads:'<path d="M3 10v4h4l9 5V5l-9 5zM19 9c1.5 1.5 1.5 4.5 0 6"/>',reports:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',analytics:'<path d="M5 20V10M12 20V4M19 20v-7"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 010 7M18 14c2 .7 3.200 2.700 3.500 6"/>',settings:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',appcontrol:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',payments:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>',audit:'<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>',events:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',places:'<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>',ranking:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3"/>',awards:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/>',notifications:'<path d="M6 17V11a6 6 0 1112 0v6l2 2H4zM10 21h4"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',dot:'<circle cx="12" cy="12" r="4"/>'};
function shell(body,k){
  let g='';const pend=n=>n?`<span class="n">${n}</span>`:'';
  NAV.forEach(it=>{if(typeof it==='string'){g+=`<div class="g">${it}</div>`;return}
    const [key,label,perm,cnt]=it;if(perm&&!can(perm))return;
    const c=cnt?cnt():0;g+=`<a href="#/${key}" class="${k===key||(NAVGROUP[k]===key)?'on':''}"><svg viewBox="0 0 24 24">${ICON[key]||ICON.dot}</svg>${esc(label)}${pend(c)}</a>`});
  return `<div id="glow"></div><div class="mnav"><select onchange="location.hash=this.value">${NAV.filter(i=>Array.isArray(i)&&(!i[2]||can(i[2]))).map(i=>`<option value="#/${i[0]}" ${i[0]===k?'selected':''}>${esc(i[1])}</option>`).join('')}</select></div><div id="app"><aside class="glass"><div class="brand">${LOGO}Conactivy<i>Admin</i></div><nav>${g}</nav><div class="me"><span class="av">${esc(SESSION.name.split(' ').map(x=>x[0]).join(''))}</span><div><b>${esc(SESSION.name)}</b><small>${esc(SESSION.role)}</small></div><a href="#" data-act="signout">Sign out</a></div></aside><main>${body}</main></div>`}
function signinView(){return `<div id="glow"></div><div class="signin"><div class="box glass"><div>${LOGO.replace('width="34" height="26"','width="64" height="48"')}</div><h1>Conactivy Admin</h1><p>Sign in with the Google account your team uses. Only invited team members can enter.</p>
<div id="gpick"><button class="btn gbtn" data-act="gstart"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.1z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>Continue with Google</button><div style="display:flex;align-items:center;gap:10px;margin:18px 0;color:var(--t3)"><span style="flex:1;height:1px;background:var(--line)"></span>or<span style="flex:1;height:1px;background:var(--line)"></span></div><form id="loginform" data-form="login"><div class="fld"><label>Work email</label><input id="lg_email" type="email" placeholder="you@conactivy.app" autocomplete="username"></div><div class="fld"><label>Password</label><input id="lg_pw" type="password" placeholder="Password" autocomplete="current-password"></div><div id="lg_err" style="color:var(--danger);min-height:18px;font-size:13px;margin-bottom:6px"></div><button class="btn p" type="submit" style="width:100%;justify-content:center;padding:11px">Sign in</button></form><p class="muted mt" style="font-size:12px">Demo only, nothing is checked online. Use nora@conactivy.app, ben@conactivy.app or lina@conactivy.app with the password <b>demo1234</b>, or pick a sample account with Google.</p></div></div></div>`}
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
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form=login]');if(!f)return;e.preventDefault();
  const em=$('#lg_email').value.trim().toLowerCase(),pw=$('#lg_pw').value,err=$('#lg_err');
  const a=ACCOUNTS.find(x=>x.email===em);
  if(!em||!pw){err.textContent='Enter your email and password.';return}
  if(!a){err.textContent='No account with this email.';return}
  if(!a.role){$('#root').innerHTML='<div id="glow"></div><div class="signin"><div class="box glass"><h1>Not allowed</h1><p>'+esc(a.email)+' isn’t on the Conactivy team. Ask an Owner to invite this address.</p><button class="btn p" data-act="signout">Try another account</button></div></div>';return}
  if(pw!=='demo1234'){err.textContent='Wrong password. In this demo it is demo1234.';return}
  SESSION=a;sessionStorage.setItem('cx_session',JSON.stringify(a));audit('Signed in',a.email);location.hash='#/overview';render()});
window.addEventListener('hashchange',render);
window.addEventListener('error',e=>{window.__errs=(window.__errs||[]).concat(e.message)});
