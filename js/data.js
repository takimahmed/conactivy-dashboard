'use strict';
const SEED_VERSION=5;
function seed(){
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(r()*a.length)],int=(a,b)=>a+Math.floor(r()*(b-a+1));
  const day=n=>{const d=NOW();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)};
  const cats=['Bars','Restaurants','Cafés','Clubs','Salons','Gyms','Shops','Culture'];
  const cities=['Berlin','Hamburg','Munich','Cologne','Leipzig','Dresden','Frankfurt','Stuttgart','Bremen','Hanover'];
  const pre=['Chapter','Sundial','Lighthouse','Brasserie','Nordlicht','Kupfer','Mondo','Haus','Atlas','Fika','Blau','Rooftop','Vinyl','Mühle','Linden'];
  const suf=['House','Café','Bar','Kitchen','Club','Studio','Corner','Social','Garden','Room'];
  const first=['Anna','Ben','Clara','David','Emma','Felix','Greta','Hugo','Ida','Jonas','Kira','Leon','Mara','Noah','Olga','Paul','Rosa','Sven','Tina','Uwe'];
  const last=['Weiss','Hart','Okafor','Schmidt','Fischer','Becker','Wolf','Keller','Roth','Braun'];
  const pk=['Basic','Pro','Business'];
  const biz=[];for(let i=1;i<=48;i++){const st=i<=7?'pending':i%17===0?'suspended':i%13===0?'rejected':'live';const n=pick(pre)+' '+pick(suf);const o=pick(first)+' '+pick(last);
    biz.push({id:i,name:n,cat:pick(cats),city:pick(cities),owner:o,email:o.split(' ')[0].toLowerCase()+'@'+n.split(' ')[0].toLowerCase()+'.de',status:st,pkg:st==='live'?pk[i%3===0?2:i%2]:'—',submitted:day(int(1,40)),score:int(40,96),locations:st==='live'&&i%11===0?3:1,docs:['Trade licence','Photo ID','Address proof'],note:'',checkins:int(40,2400)})}
  const names=biz.map(b=>b.name);
  const heat=[];for(let i=1;i<=14;i++){heat.push({id:i,biz:pick(names),when:day(-int(1,20)),hours:pick([1,2,3]),bonus:pick([2,3,5]),price:pick([1,2,3])*10,status:i<=3?'pending':pick(['approved','approved','live','ended','rejected']),note:''})}
  const promos=[];for(let i=1;i<=9;i++)promos.push({id:i,biz:pick(names),title:pick(['Free drink','Two for one','Happy hour','Quiz night','Brunch deal','Student night']),status:i<=2?'pending':pick(['live','live','ended','rejected']),start:day(int(0,10)),note:''});
  const adGoal=['More visits','More event signups','Fill quiet hours','Announce an opening'];
  const ads=[];for(let i=1;i<=18;i++){const st=i<=4?'pending':pick(['live','live','paused','ended','rejected','ended']);ads.push({id:i,biz:pick(names),goal:pick(adGoal),text:pick(['Quiz night every Thursday','New cocktail menu','Grand opening this weekend','Brunch is back','Live jazz on Friday','Happy hour until 7']),budget:pick([40,60,100,150,250]),spent:st==='pending'?0:int(5,140),reach:st==='pending'?0:int(300,9000),clicks:int(0,400),status:st,created:day(int(0,30)),radius:pick([1,2,5]),note:st==='rejected'?'Claims could not be verified.':''})}
  const rep=[];const types=['Story','Profile','Venue','Event','Message'],why=['Spam','Offensive content','Fake business','Harassment','Wrong information','Underage'];
  for(let i=1;i<=16;i++)rep.push({id:i,type:pick(types),target:pick(names),reason:pick(why),by:pick(first)+' '+pick(last),status:i<=5?'open':pick(['actioned','dismissed']),date:day(int(0,14)),note:''});
  const ev=[];for(let i=1;i<=20;i++)ev.push({id:i,title:pick(['Quiz night','Live jazz','Wine tasting','DJ set','Open mic','Brunch club','Salsa night','Board games']),biz:pick(names),date:day(-int(0,25)),going:int(4,180),status:pick(['live','live','live','removed','ended'])});
  const st=[];for(let i=1;i<=24;i++)st.push({id:i,biz:pick(names),text:pick(['Tonight’s special','Behind the bar','New menu','Doors open at 8','Team night out']),views:int(40,3200),replies:int(0,30),status:pick(['live','live','live','removed','review']),date:day(int(0,6))});
  const hl=[];for(let i=1;i<=12;i++)hl.push({id:i,biz:pick(names),title:pick(['Menu','Events','Our team','Last summer','Opening']),stories:int(2,12),views:int(100,9000),status:i<=2?'review':pick(['live','live','removed'])});
  const ch=[];for(let i=1;i<=12;i++)ch.push({id:i,biz:pick(names),title:pick(['Visit 3 times this month','Bring a friend','Try the new menu','Weekday regular','Early bird']),goal:pick([3,5,2]),reward:pick(['10 points','Free coffee','Free dessert','20 points']),joined:int(0,200),done:int(0,60),status:i<=3?'pending':pick(['live','live','ended','removed']),flag:''});
  const users=[];for(let i=1;i<=60;i++){const n=pick(first)+' '+pick(last);users.push({id:i,name:n,email:n.toLowerCase().replace(' ','.')+i+'@mail.com',city:pick(cities),xp:int(0,9000),level:0,status:i%19===0?'suspended':'active',joined:day(int(1,400)),premium:i%4===0?'Yes':'No',reports:int(0,3)})}
  users.forEach(u=>u.level=Math.min(10,1+Math.floor(u.xp/900)));
  const req=[];for(let i=1;i<=8;i++)req.push({id:i,type:i%2?'Delete account':'Export data',user:users[i].name,email:users[i].email,date:day(int(0,20)),status:i<=4?'open':'done'});
  const pay=[];for(let i=1;i<=44;i++){const ty=pick(['Package','Package','Heatwave','Ad','Add-on']);const am=ty==='Package'?pick([120,250,590]):ty==='Heatwave'?pick([10,20,30]):ty==='Ad'?pick([40,60,100,150]):pick([9,19,29]);pay.push({id:'INV-'+(2000+i),biz:pick(names),type:ty,amount:am,status:i%14===0?'failed':i%11===0?'refunded':'paid',date:day(int(0,60)),method:pick(['Card','PayPal'])})}
  const loc=[];for(let i=1;i<=14;i++)loc.push({id:i,biz:pick(names),city:pick(cities),address:int(1,99)+' '+pick(['Linden','Mühlen','Bahnhof','Garten'])+'strasse',status:i<=3?'pending':pick(['active','active','active','removed']),added:day(int(0,60)),pkg:pick(['Business','Business','Pro'])});
  const scans=[];for(let i=1;i<=18;i++)scans.push({id:i,venue:pick(names),who:pick(first)+' (employee)',guest:pick(first)+' '+pick(last),reason:pick(['Same guest scanned 3 times','Scan outside opening hours','Many scans in 1 minute','Guest far from venue']),when:day(int(0,10)),status:i<=6?'flagged':pick(['dismissed','actioned'])});
  const awards=[];['November','December'].forEach((m,mi)=>cats.slice(0,6).forEach(c=>awards.push({id:awards.length+1,month:m+' 2026',cat:c,winner:pick(names),score:int(80,98),status:mi?'draft':'published'})));
  const team=[{id:1,name:'Domi Leva',email:'domi@conactivy.app',role:'Owner',status:'active',last:'Today'},{id:2,name:'Basti',email:'basti@conactivy.app',role:'Owner',status:'active',last:'Today'},{id:5,name:'Ben Okafor',email:'ben@conactivy.app',role:'Support',status:'active',last:'Today'},{id:3,name:'Lina Hart',email:'lina@conactivy.app',role:'Finance',status:'active',last:'Yesterday'},{id:4,name:'Marc Voss',email:'marc@conactivy.app',role:'Moderator',status:'active',last:'3 days ago'}];
  const emails=['Welcome','Verify email','Reset password','Premium receipt','Business approved','Business receipt','Heatwave approved','Payment failed','Plan cancelled','Ad approved','Ad rejected','Trial ending'].map((n,i)=>({id:i+1,name:n,subject:n==='Welcome'?'Welcome to Conactivy, {{name}}':'Conactivy: '+n.toLowerCase(),body:'Hi {{name}},\n\nThis is the “'+n+'” email. Edit the text and save.\n\nThe Conactivy team',on:true}));
  const subs=biz.filter(b=>b.status==='live').map((b,i)=>({id:b.id,biz:b.name,pkg:b.pkg,status:['active','active','active','trial','past due','active','cancelled'][i%7],renews:day(-int(1,30)),since:day(int(30,400)),note:''}));
  const emps=[];biz.filter(b=>b.status==='live').slice(0,16).forEach((b,i)=>{emps.push({id:i+1,name:pick(first)+' '+pick(last),venue:b.name,role:pick(['Scanner','Manager','Scanner']),status:i%9===8?'suspended':'active',last:day(int(0,6)),scans:int(5,420)})});
  const tips=[{id:1,name:'Quiet hours: suggest a Heatwave',desc:'When a weekday evening has under 40% of the usual visits.',on:true,limit:40},{id:2,name:'Rising star: suggest a challenge',desc:'When check-ins grow 20% two weeks in a row.',on:true,limit:20},{id:3,name:'Low repeat visits: suggest a loyalty challenge',desc:'When fewer than 25% of guests come back.',on:true,limit:25},{id:4,name:'Quiet weekday: suggest a promotion',desc:'When a weekday is 30% below the average weekday.',on:false,limit:30},{id:5,name:'Event reminder',desc:'When an event has fewer than 10 people going 2 days before.',on:true,limit:10}];
  return {v:SEED_VERSION,subs,emps,tips,biz,heat,promos,ads,rep,ev,st,hl,ch,users,req,pay,loc,scans,awards,team,emails,
   cats:cats.map((c,i)=>({id:i+1,name:c,on:i!==7,venues:int(8,120)})),
   cities:cities.map((c,i)=>({id:i+1,name:c,on:i<7,launch:i<7?'2026-0'+(i+1):'Planned',venues:int(5,160)})),
   rules:{banned:'scam, free money, adult',photoRule:'Real photos of the venue only',storyMax:20,minAge:16,autoHide:3},
   rewards:{perCheckin:1,daily:1,minRedeem:10,expire:365,heatwaveMax:5,verify:true},
   levels:Array.from({length:10},(_,i)=>({lv:i+1,xp:i*900,name:['Newcomer','Explorer','Local','Regular','Insider','Trendsetter','Connector','Icon','Legend','Mythic'][i]})),
   rank:{visitors:25,interactions:25,ratings:20,events:15,retention:15,antiFraud:true,decay:30},
   flags:{stories:true,heatwaves:true,ads:true,challenges:true,highlights:true,forecasts:true,multiLoc:true,employees:true,nationalRank:true,occupancy:true,premium:true,calls:true},
   settings:{supportEmail:'support@conactivy.app',timezone:'Europe/Berlin',currency:'EUR',sessionHours:12,require2fa:true,weeklyDigest:true},
   roles:null,
   maint:{on:false,msg:'We’re making Conactivy better. Back in a few minutes.',start:'',end:''},
   pkgs:[{id:1,name:'Basic',price:120,locs:1,staff:2,stats:'Basic',ads:false,fc:false},{id:2,name:'Pro',price:250,locs:1,staff:10,stats:'Extended',ads:true,fc:false},{id:3,name:'Business',price:590,locs:5,staff:50,stats:'Extended + forecasts',ads:true,fc:true}],
   addons:[{id:1,name:'Extra location',price:79,on:true},{id:2,name:'Extra 5 employees',price:19,on:true},{id:3,name:'Monthly report by email',price:9,on:true},{id:4,name:'Priority support',price:29,on:false}],
   price:{trial:14,heatwaveHour:10,adPer1000:12,vat:19,proration:true,dunning:3,adMin:20,adMax:5000},
   privacy:{occMin:30,groupMin:10,mapMin:50,forecastDays:60,showBusy:true,anonymise:true},
   adrules:{noHealth:true,noAlcoholMinors:true,noPolitics:true,label:true,maxPerDay:3,review:true},
   broadcasts:[{id:1,title:'Heatwave tonight',to:'Berlin users',sent:'2026-12-20T18:00',n:5240,status:'published'},{id:2,title:'Christmas market open',to:'All users',sent:'2026-12-15T10:00',n:18420,status:'published'},{id:3,title:'New: Challenges for bars',to:'Businesses',sent:'2026-12-10T09:00',n:62,status:'published'}],
   audit:[{t:'2026-12-27T16:40',who:'Domi Leva',action:'Approved business',target:'Sundial Café',detail:''},{t:'2026-12-27T15:10',who:'Ben Okafor',action:'Removed story',target:'Story #14',detail:'Spam'},{t:'2026-12-26T11:05',who:'Lina Hart',action:'Refunded payment',target:'INV-2011',detail:'€120'},{t:'2026-12-24T09:30',who:'Domi Leva',action:'Changed setting',target:'Ad price per 1,000',detail:'€10 → €12'}],
   traffic:{labels:Array.from({length:30},(_,i)=>(i+1)+' Dec'),checkins:Array.from({length:30},(_,i)=>Math.round(450+i*9+Math.sin(i/2)*120+r()*60)),users:[3,10,17,24,1,8,15,22].map(()=>int(500,1300))}};
}
