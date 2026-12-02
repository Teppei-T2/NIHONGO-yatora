/* にほんごヤトラ  app.js */
(function(){
'use strict';
const D=window.DATA,BR=window.BRAND||{name:'',logo:''};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const DAY=864e5,NOW=()=>Date.now();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const rd=s=>String(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'$2');
const plain=s=>String(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'$1');
const rb=s=>esc(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>');
const kk=s=>rd(s).replace(/（[^）]*）/g,'').replace(/[\s　＿]/g,'').replace(/[「」]/g,'');
const IMG=c=>'img/'+c+'.webp';
const im=(c,cls)=>`<img src="${IMG(c)}" alt="" class="${cls||'em'}">`;
const NE=(ne,en)=>`<span class="ne">${ne}</span><span class="sep"> · </span><span class="en">${en}</span>`;
const T=(ja,ne,en)=>`${ja}<span class="sub">${NE(ne,en)}</span>`;
const LV=[5,4,3,2,1];

/* ---------- items ---------- */
const ITEMS=[];
D.V.forEach((v,i)=>ITEMS.push({id:'v'+i,kind:'v',jp:v[0],ka:v[1],ne:v[2],en:v[3],lv:v[4]}));
D.K.forEach((v,i)=>ITEMS.push({id:'k'+i,kind:'k',jp:v[0],ka:v[1],ne:v[2],en:v[3],lv:v[4]}));
D.G.forEach((v,i)=>ITEMS.push({id:'g'+i,kind:'g',lv:v[0],q:v[1],c:v[2],ne:v[3],en:v[4]}));
D.O.forEach((v,i)=>ITEMS.push(v[1]==='c'?{id:'o'+i,kind:'o',t:'c',lv:v[0],ne:v[2],en:v[3],parts:v[4],gl:v[5]}:{id:'o'+i,kind:'o',t:'s',lv:v[0],ne:v[2],en:v[3],pre:v[4],parts:v[5],post:v[6],star:v[7]}));
D.PR.forEach((v,i)=>ITEMS.push({id:'p'+i,kind:'p',lv:5,a:[v[0],v[1]],m:[v[2],v[3]],me:[v[4],v[5]],tip:v[6]}));
const KIND_NAME={v:['ことば','शब्द','Vocabulary'],k:['かんじ','कान्जी','Kanji'],g:['ぶんぽう','व्याकरण','Grammar'],o:['ならべる','वाक्य क्रम','Word order'],p:['ききわけ','सुन्ने','Listening'],r:['どっかい','पढाइ','Reading']};

/* ---------- storage ---------- */
const KEY='nihongo-yatra-v1';
let DB=null;try{DB=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!DB||!Array.isArray(DB.profiles))DB={profiles:[],cur:null};
DB.snd=DB.snd!==false;DB.voice=DB.voice!==false;DB.lang=DB.lang||'both';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}};
const P=()=>DB.profiles.find(p=>p.id===DB.cur);
const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const weekKey=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return dk(d)};
function norm(p){const def={start:5,sel:5,xp:0,coins:100,streak:0,lastDay:'',todayXp:0,todayDay:'',stats:{},badges:[],freeze:0,best:0,sessions:0,boss:0,log:{},hist:[],typ:{},coll:{},avatar:'',tickets:1,loginN:0,lastLogin:'',mis:null,week:'',weekXp:0,league:0,boostUntil:0,readDone:{},gdSeen:{},pulls:0,minis:0};
  for(const k in def)if(p[k]===undefined)p[k]=JSON.parse(JSON.stringify(def[k]));if(p.sel>5||p.sel<1)p.sel=5;return p}
DB.profiles.forEach(norm);
function newProfile(name,start){return norm({id:'u'+NOW().toString(36)+(Math.random()*1e4|0),name,start,sel:start})}
function applyLang(){document.body.classList.toggle('l-ne',DB.lang==='ne');document.body.classList.toggle('l-en',DB.lang==='en')}
applyLang();

/* ---------- audio (Zundamon sprites) ---------- */
let AC=null,AIDX=null,AIDXp=null;const BUF={},BUFp={};let curSrc=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function loadIdx(){if(!AIDXp)AIDXp=fetch('audio/index.json').then(r=>r.json()).then(j=>AIDX=j).catch(()=>AIDX={});return AIDXp}
function loadBuf(f){if(!BUFp[f])BUFp[f]=fetch('audio/'+f).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,ng)=>ac().decodeAudioData(b,ok,ng))).then(b=>BUF[f]=b).catch(()=>null);return BUFp[f]}
async function playKey(key,vol){const c=ac();if(!c)return false;await loadIdx();const e=AIDX&&AIDX[key];if(!e)return false;const b=await loadBuf(e[0]);if(!b)return false;
  try{if(curSrc)curSrc.stop()}catch(x){}const s=c.createBufferSource(),g=c.createGain();g.gain.value=vol||1;s.buffer=b;s.connect(g);g.connect(c.destination);s.start(0,e[1],e[2]+.05);curSrc=s;return true}
function ttsFallback(t){try{if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
async function say(text){const ok=await playKey(kk(text));if(!ok)ttsFallback(rd(text))}
function voice(cat){if(!DB.voice)return;const l=D.VOICE[cat];if(l)playKey(kk(pick(l)),.95)}
function warm(){ac();loadIdx().then(()=>{loadBuf('v.mp3');loadBuf('w.mp3')})}

/* ---------- synth SFX ---------- */
function tone(f,d,type,when,vol){if(!DB.snd)return;const c=ac();if(!c)return;try{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+(when||0);o.type=type||'triangle';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol||.16,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={
 ok:c=>{const b=523*Math.pow(1.06,Math.min(c,14));[1,1.26,1.5,2].forEach((m,i)=>tone(b*m,.16,'square',i*.06,.09));tone(b*4,.3,'sine',.24,.06)},
 ng:()=>{tone(220,.2,'sawtooth',0,.12);tone(150,.35,'sawtooth',.12,.12)},
 win:()=>[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>tone(f,.22,'square',i*.09,.09)),
 coin:()=>{tone(988,.08,'square',0,.08);tone(1319,.25,'square',.07,.08)},
 tap:()=>tone(880,.05,'triangle',0,.08),
 spin:()=>{for(let i=0;i<14;i++)tone(400+i*60,.05,'square',i*.08,.05)},
 rare:()=>[392,523,659,784,1047,1319,1568,2093].forEach((f,i)=>tone(f,.4,'sawtooth',i*.07,.06)),
 lvup:()=>[523,659,784,1047,1319,1047,1319,1568,2093].forEach((f,i)=>tone(f,.3,'square',i*.08,.08))};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

/* ---------- FX ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],raf=0;
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function resizeFx(){cv.width=innerWidth;cv.height=innerHeight}resizeFx();addEventListener('resize',resizeFx);
const CS=['#2f6bff','#ff4757','#1fc46b','#ffc82e','#ff5fa8','#8f5bff','#ffffff'];
function burst(x,y,n,spd){if(RM())return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=(spd||8)*(.4+Math.random());parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,r:Math.random()*6+3,c:pick(CS),a:Math.random()*6,life:50+Math.random()*30,st:Math.random()<.35})}if(!raf)loop()}
function confetti(n){if(RM())return;for(let i=0;i<n;i++)parts.push({x:Math.random()*innerWidth,y:-20-Math.random()*200,vx:(Math.random()-.5)*4,vy:Math.random()*3+2,r:Math.random()*6+4,c:pick(CS),a:Math.random()*6,life:160+Math.random()*60,st:false});if(!raf)loop()}
function loop(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.life-->0);for(const p of parts){p.vy+=.25;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=.2;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;if(p.st){cx.beginPath();for(let k=0;k<5;k++){cx.lineTo(Math.cos(k*1.2566)*p.r*1.4,Math.sin(k*1.2566)*p.r*1.4);cx.lineTo(Math.cos(k*1.2566+.628)*p.r*.6,Math.sin(k*1.2566+.628)*p.r*.6)}cx.fill()}else cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);cx.restore()}raf=parts.length?requestAnimationFrame(loop):0;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}
function bigText(t,color){if(RM())return;const d=document.createElement('div');d.className='big-txt';d.textContent=t;if(color)d.style.color=color;document.body.appendChild(d);setTimeout(()=>d.remove(),1150)}
function flash(c){if(RM())return;const d=document.createElement('div');d.className='flash';d.style.background=c||'#fff';document.body.appendChild(d);setTimeout(()=>d.remove(),460)}
function shake(){document.body.classList.remove('shake');void document.body.offsetWidth;document.body.classList.add('shake');setTimeout(()=>document.body.classList.remove('shake'),320)}
function floatTxt(t,x,y){const d=document.createElement('div');d.className='float';d.textContent=t;d.style.left=(x-50)+'px';d.style.top=(y-20)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}
function toast(html,img){const d=document.createElement('div');d.className='toast';d.innerHTML=(img?im(img,''):'')+'<div>'+html+'</div>';document.body.appendChild(d);setTimeout(()=>d.remove(),2700)}
function ov(html,cls){const d=document.createElement('div');d.className='ov '+(cls||'');d.innerHTML=html;$('#ovs').appendChild(d);return d}
const ctr=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};

/* ---------- mascot: ヤクまる (original baby yak with a Nepali dhaka topi) ---------- */
let MID=0;function masc(mood,cls){const m=mood||'n';const u='m'+(++MID);
  const eyes=m==='h'?'<path d="M70,96 Q80,84 90,96" stroke="#2a1a10" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M110,96 Q120,84 130,96" stroke="#2a1a10" stroke-width="6" fill="none" stroke-linecap="round"/>'
   :`<circle cx="80" cy="94" r="13" fill="#fff"/><circle cx="120" cy="94" r="13" fill="#fff"/><circle cx="${m==='s'?79:82}" cy="${m==='s'?98:95}" r="8" fill="#2a1a10"/><circle cx="${m==='s'?119:122}" cy="${m==='s'?98:95}" r="8" fill="#2a1a10"/><circle cx="85" cy="91" r="3" fill="#fff"/><circle cx="125" cy="91" r="3" fill="#fff"/>`;
  const mouth=m==='h'?'<path d="M88,128 Q100,146 112,128 Z" fill="#d6344a"/>':m==='s'?'<path d="M90,136 Q100,126 110,136" stroke="#2a1a10" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M128,104 q4,10 0,14 q-4,-4 0,-14" fill="#5ab4ff"/>':'<path d="M90,130 Q100,138 110,130" stroke="#2a1a10" stroke-width="4" fill="none" stroke-linecap="round"/>';
  return `<svg class="masc ${cls||''}" viewBox="0 0 200 200" aria-label="ヤクまる"><defs><pattern id="${u}dk" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#f4ecdc"/><path d="M0,16 L8,0 L16,16Z" fill="#d6344a"/><path d="M4,16 L8,8 L12,16Z" fill="#1d1d3a"/><rect y="0" width="16" height="3" fill="#ff8a1f"/></pattern><radialGradient id="${u}fur" cx=".4" cy=".35"><stop offset="0" stop-color="#a7714b"/><stop offset="1" stop-color="#6e4428"/></radialGradient></defs>
  <ellipse cx="100" cy="190" rx="56" ry="8" fill="rgba(0,0,0,.15)"/>
  <rect x="62" y="160" width="20" height="28" rx="9" fill="#5a361f"/><rect x="118" y="160" width="20" height="28" rx="9" fill="#5a361f"/>
  <ellipse cx="100" cy="148" rx="62" ry="40" fill="url(#${u}fur)"/>
  <path d="M46,72 Q18,62 26,34" stroke="#f3e6cc" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M154,72 Q182,62 174,34" stroke="#f3e6cc" stroke-width="11" fill="none" stroke-linecap="round"/>
  <circle cx="100" cy="100" r="58" fill="url(#${u}fur)"/>
  ${[60,74,88,100,112,126,140].map((x,i)=>`<circle cx="${x}" cy="${66+(i%2)*6}" r="15" fill="#f3e3c4"/>`).join('')}
  <path d="M64,58 L136,58 L128,22 Q100,12 72,22 Z" fill="url(#${u}dk)" stroke="#2a1a10" stroke-width="3"/><rect x="62" y="54" width="76" height="9" rx="4" fill="#1d1d3a"/>
  ${eyes}<ellipse cx="68" cy="116" rx="10" ry="6" fill="#ff8fa5" opacity=".8"/><ellipse cx="132" cy="116" rx="10" ry="6" fill="#ff8fa5" opacity=".8"/>
  <ellipse cx="100" cy="124" rx="28" ry="18" fill="#e9c9a1"/><ellipse cx="91" cy="119" rx="4" ry="3" fill="#5a361f"/><ellipse cx="109" cy="119" rx="4" ry="3" fill="#5a361f"/>${mouth}</svg>`}
const MASC_LINES=[['きょうも いっしょに がんばるのだ！','आज पनि सँगै मेहनत गरौं!','Let us do our best today too!'],['れんぞく きろくを のばすのだ！','लगातार रेकर्ड बढाऔं!','Keep your streak going!'],['ガチャで レアキャラを ねらうのだ！','ग्याचामा दुर्लभ साथी खोजौं!','Aim for a rare buddy in the gacha!'],['にがてを なくせば つよく なるのだ！','कमजोरी हटाए बलियो बनिन्छ!','Beat your weak points to get stronger!'],['ミッションを クリアして コインを ゲットなのだ！','मिसन पूरा गरेर कोइन पाऔं!','Clear missions to earn coins!']];

/* ---------- progress ---------- */
const INT=[0,.2,1,3,7,16,35].map(d=>d*DAY);
const mcache={};
function mastery(p,lv){const its=ITEMS.filter(x=>x.lv===lv);if(!its.length)return 0;return its.filter(x=>(p.stats[x.id]||{}).b>=2).length/its.length}
function unlocked(p,lv){return lv===5||p.start<=lv||mastery(p,lv+1)>=.5}
const lvOf=xp=>Math.floor(Math.sqrt(xp/40))+1;const lvXp=l=>40*(l-1)*(l-1);
function streakNow(p){const t=NOW();return(p.lastDay===dk(t)||p.lastDay===dk(t-DAY))?p.streak:0}
function addXp(p,x){const t=NOW(),today=dk(t);if(p.todayDay!==today){p.todayDay=today;p.todayXp=0}
  if(p.lastDay!==today){if(p.lastDay===dk(t-DAY))p.streak++;else if(p.freeze>0&&p.lastDay===dk(t-2*DAY)){p.freeze--;p.streak++}else p.streak=1;p.lastDay=today}
  const L0=lvOf(p.xp);p.xp+=x;p.todayXp+=x;rollWeek(p);p.weekXp+=x;const lg=p.log[today]||(p.log[today]={xp:0,ok:0,ng:0,sec:0});lg.xp+=x;return lvOf(p.xp)>L0}
function logAns(p,kind,ok){const t=dk(NOW());const lg=p.log[t]||(p.log[t]={xp:0,ok:0,ng:0,sec:0});ok?lg.ok++:lg.ng++;const ty=p.typ[kind]||(p.typ[kind]=[0,0]);ty[ok?0:1]++}
const GOAL=100;
const BADGES=[['first','1f3c5','はじめの いっぽ','पहिलो कदम','First step',p=>p.sessions>=1],['c10','1f525','10コンボ','लगातार १०','10 combo',p=>p.best>=10],['c20','1f4ab','20コンボ','लगातार २०','20 combo',p=>p.best>=20],['s3','1f4c5','3にち れんぞく','३ दिन लगातार','3-day streak',p=>p.streak>=3],['s7','1f525','7にち れんぞく','७ दिन लगातार','7-day streak',p=>p.streak>=7],['s30','1f451','30にち れんぞく','३० दिन लगातार','30-day streak',p=>p.streak>=30],['xp1k','1f4af','1000 XP','१००० XP','1000 XP',p=>p.xp>=1000],['xp5k','1f48e','5000 XP','५००० XP','5000 XP',p=>p.xp>=5000],['boss','1f479','ボス げきは','बोस जित','Boss defeated',p=>p.boss>=1],['read','1f4d6','どくしょか','पाठक','Reader',p=>Object.keys(p.readDone).length>=3],['dex','1f3b0','コレクター','सङ्कलक','Collector',p=>Object.keys(p.coll).length>=10],
 ...LV.map(l=>['n'+l,'1f3c6','N'+l+' マスター','N'+l+' मास्टर','N'+l+' master',p=>mastery(p,l)>=.8])];
function checkBadges(p){const nw=[];BADGES.forEach(b=>{if(!p.badges.includes(b[0])&&b[5](p)){p.badges.push(b[0]);nw.push(b)}});return nw}
function boosted(p){return p.boostUntil>NOW()}

/* ---------- missions ---------- */
const MPOOL=[['ok',15,'15もん せいかい','१५ प्रश्न सही','15 correct answers',60,'2705'],['ok',40,'40もん せいかい','४० प्रश्न सही','40 correct answers',120,'2705'],['combo',5,'5コンボ','लगातार ५ सही','5 combo',60,'1f525'],['combo',12,'12コンボ','लगातार १२ सही','12 combo',120,'1f525'],['sess',2,'クイズを 2かい クリア','२ पटक क्विज','Clear 2 quizzes',60,'1f3af'],['g',1,'ぶんぽうクイズ 1かい','व्याकरण क्विज १ पटक','1 grammar quiz',50,'1f9e9'],['read',1,'ちょうぶんを 1つ よむ','१ लामो पाठ पढ्ने','Read 1 passage',80,'1f4d6'],['lis',1,'きくクイズ 1かい','सुन्ने क्विज १ पटक','1 listening quiz',50,'1f442'],['boss',1,'ボスせんに ちょうせん','बोससँग लड्ने','Challenge the boss',80,'1f479'],['mini',1,'ミニゲームで あそぶ','मिनी गेम खेल्ने','Play a mini game',40,'1f3ae'],['gd',3,'ぶんぽうかいせつを 3つ よむ','व्याकरण व्याख्या ३ वटा','Read 3 grammar notes',50,'1f4da']];
function missions(p){const t=dk(NOW());if(!p.mis||p.mis.day!==t){let s=[...t].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;const types=new Set(),list=[];const pool=MPOOL.map((m,i)=>i);while(list.length<3){s=(s*16807)%2147483647;const i=pool[s%pool.length];if(types.has(MPOOL[i][0]))continue;types.add(MPOOL[i][0]);list.push({i,prog:0,done:false,claimed:false})}p.mis={day:t,list}}return p.mis}
function mission(type,n,mode){const p=P();if(!p)return;const ms=missions(p);ms.list.forEach(m=>{const d=MPOOL[m.i];if(d[0]!==type||m.done)return;m.prog=mode==='max'?Math.max(m.prog,n):m.prog+n;if(m.prog>=d[1]){m.prog=d[1];m.done=true;toast(`ミッション クリア！<span class="sub">${NE(d[3],d[4])}</span>`,'1f3af');voice('mission');sfx.win()}});save()}

/* ---------- league (CPU rivals) ---------- */
const TIERS=[['ブロンズ','काँसा','Bronze','#c97a3f'],['シルバー','चाँदी','Silver','#9aa6b8'],['ゴールド','सुन','Gold','#ffb800'],['プラチナ','प्लाटिनम','Platinum','#30c5c9'],['ダイヤ','हिरा','Diamond','#4f8bff'],['レジェンド','लेजेन्ड','Legend','#ff4fa0']];
const RIVALS=['Sita','Hari','たけし','Bikash','ゆい','Anita','けんた','Suman','Pooja'];
function rollWeek(p){const w=weekKey(NOW());if(p.week===w)return null;let msg=null;if(p.week){const r=leagueRank(p,p.week,true);if(r<=3&&p.league<TIERS.length-1){p.league++;p.coins+=200;msg=['up',r]}else if(r>=9&&p.league>0){p.league--;msg=['down',r]}else msg=['stay',r]}p.week=w;p.weekXp=0;return msg}
function rivals(p,w,end){const days=end?7:((new Date().getDay()+6)%7)+1;const base=180*(1+p.league*.7);return RIVALS.map((n,i)=>{let s=[...(w+n)].reduce((a,c)=>a*33+c.charCodeAt(0)|0,5)>>>0;s=(s*16807)%2147483647;const f=.25+(s%1000)/700;return{n,xp:Math.round(base*f*days/7*(1+i*.02))}})}
function leagueRank(p,w,end){const all=rivals(p,w,end).concat([{n:'me',xp:p.weekXp}]).sort((a,b)=>b.xp-a.xp);return all.findIndex(x=>x.n==='me')+1}

/* ---------- routing ---------- */
let route='home';
const NAV=[['home','1f3d4','ホーム','होम','Home'],['dict','1f4da','ぶんぽう','व्याकरण','Grammar'],['read','1f4d6','どっかい','पढाइ','Reading'],['game','1f3ae','ゲーム','गेम','Games'],['rec','1f4c8','きろく','रेकर्ड','Records']];
function renderNav(){$('#nav').innerHTML=NAV.map(n=>`<button data-r="${n[0]}" class="${route===n[0]?'on':''}">${im(n[1],'')}<span>${n[2]}</span></button>`).join('')}
$('#nav').onclick=e=>{const b=e.target.closest('[data-r]');if(b){sfx.tap();go(b.dataset.r)}};
function go(r,arg){route=r;$('#quiz').hidden=true;$('#view').hidden=false;const p=P();if(!p&&r!=='prof'){route='prof'}
  $('#nav').hidden=route==='prof';renderNav();window.scrollTo(0,0);
  ({prof:vProf,home:vHome,dict:vDict,gd:vGd,read:vRead,reader:vReader,game:vGame,dex:vDex,rec:vRec,res:vRes})[route](arg)}
function topbar(p){const st=streakNow(p);const L=lvOf(p.xp);
  return `<div class="topbar"><button class="av" id="tav" style="cursor:pointer;border:3px solid #fff">${p.avatar?im(p.avatar,''):esc(p.name.slice(0,1))}</button>
  <div class="grow" style="min-width:110px"><b>${esc(p.name)}</b> <span class="mut">Lv.${L}</span><div class="xpbar"><b style="width:${(p.xp-lvXp(L))/(lvXp(L+1)-lvXp(L))*100}%"></b></div></div>
  <span class="pill">${im('1f525',st?'flame':'')}${st}</span><span class="pill" id="coinpill">${im('1fa99','')}${p.coins}</span><span class="pill">${im('1f39f','')}${p.tickets}</span>
  <button class="pill" id="langb" aria-label="language">${DB.lang==='both'?'ने+EN':DB.lang==='ne'?'नेपाली':'EN'}</button></div>`}
function bindTop(){const l=$('#langb');if(l)l.onclick=()=>{DB.lang=DB.lang==='both'?'ne':DB.lang==='ne'?'en':'both';save();applyLang();go(route)};const a=$('#tav');if(a)a.onclick=()=>go('dex')}

/* ---------- splash ---------- */
function splash(){const s=$('#splash');s.hidden=false;
  s.innerHTML=`<div class="rays" style="opacity:.6"></div><div class="in">${BR.name||BR.logo?`<div class="brand">${BR.logo?`<img src="${esc(BR.logo)}" alt="">`:''}${BR.name?`<span>${esc(BR.name)}</span>`:''}<small>提供 / प्रस्तुतकर्ता / Presented by</small></div>`:''}
  ${masc('h')}<h1 style="color:#fff;-webkit-text-stroke:2px #22184a;text-shadow:0 5px 0 #22184a">にほんごヤトラ</h1><b class="ne" style="font-size:19px">जापानी भाषाको यात्रा · Japanese Journey</b><span class="tapgo">タップして スタート ▶</span><span class="note" style="color:#22184a">VOICEVOX:ずんだもん</span></div>`;
  s.onclick=()=>{warm();playKey(kk('にほんごヤトラ'));s.style.transition='opacity .4s';s.style.opacity='0';setTimeout(()=>{s.hidden=true;s.style.opacity=''},400);boot()}}

/* ---------- profiles ---------- */
let startSel='5';
function vProf(){$('#view').innerHTML=`<div class="wrap"><div class="masc-row">${masc('h')}<div class="bubble">${T('ようこそ！ぼくは ヤクまる。','स्वागत छ! म याकमारु हुँ।','Welcome! I am Yakumaru.')}</div></div>
 <h1>にほんごヤトラ</h1><p class="ne" style="font-weight:800">N5 → N1 · जापानी भाषाको यात्रा</p><p class="en mut">Japanese journey from N5 to N1</p>
 <div class="gl" id="plist">${DB.profiles.map(p=>`<button class="gi" data-id="${esc(p.id)}"><span class="av">${p.avatar?im(p.avatar,''):esc(p.name.slice(0,1))}</span><span><b>${esc(p.name)}</b><br><span class="mut">Lv.${lvOf(p.xp)} · N${p.sel} · ${p.xp} XP</span></span></button>`).join('')}</div>
 <div class="card" style="margin-top:14px"><h2 style="margin-top:0">${T('あたらしく はじめる','नयाँ सुरु','Start new')}</h2>
 <form id="newf"><label for="nm">${T('なまえ','नाम','Name')}</label><input class="input" id="nm" maxlength="16" autocomplete="off" placeholder="Ram / ラム">
 <label>${T('どこから？','कहाँबाट सुरु?','Where to start?')}</label><div class="lvtabs" id="starts">${LV.map(l=>`<button type="button" class="lvt${startSel==l?' on':''}" data-s="${l}"><b>N${l}</b></button>`).join('')}</div>
 <button type="button" class="btn y full" data-s="t" id="tbtn">${T('テストで きめる','जाँच गरेर निर्णय','Decide by placement test')}</button>
 <p style="margin-top:16px"><button class="btn g full">${T('スタート！','सुरु गरौं!','Start!')}</button></p></form></div>
 <details class="card" style="margin-top:14px"><summary>${T('データを うつす','अर्को फोनबाट डाटा','Import data')}</summary><textarea class="input" id="impt" rows="3"></textarea><p><button class="btn" id="impb" type="button">${T('よみこむ','ल्याउनुहोस्','Import')}</button> <span id="impm" class="mut"></span></p></details></div>`;
 $('#plist').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;DB.cur=b.dataset.id;save();enterHome()};
 $('#starts').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;startSel=b.dataset.s;[...$('#starts').children].forEach(x=>x.classList.toggle('on',x===b))};
 $('#tbtn').onclick=()=>{startSel='t';$('#newf').requestSubmit?$('#newf').requestSubmit():$('#newf').dispatchEvent(new Event('submit'))};
 $('#newf').onsubmit=e=>{e.preventDefault();const n=$('#nm').value.trim();if(!n){$('#nm').focus();$('#nm').placeholder='なまえ / नाम / name';startSel=startSel==='t'?'5':startSel;return}
  const p=newProfile(n,startSel==='t'?5:+startSel);DB.profiles.push(p);DB.cur=p.id;save();if(startSel==='t'){startSel='5';startQuiz('place')}else enterHome()};
 $('#impb').onclick=()=>{try{const p=JSON.parse(decodeURIComponent(escape(atob($('#impt').value.trim()))));if(!p||!p.stats||!p.name)throw 0;if(DB.profiles.some(x=>x.id===p.id))p.id='u'+NOW().toString(36);DB.profiles.push(norm(p));DB.cur=p.id;save();enterHome()}catch(e){$('#impm').textContent='コードが ちがいます / कोड मिलेन / Invalid code'}}}

/* ---------- login bonus ---------- */
const LOGIN_R=[30,50,80,100,150,200,'t'];
function enterHome(){go('home');const p=P();const t=dk(NOW());const lw=rollWeek(p);
  if(p.lastLogin!==t){p.lastLogin=t;const d=p.loginN%7;const r=LOGIN_R[d];if(r==='t')p.tickets++;else p.coins+=r;p.loginN++;save();
    const o=ov(`<div class="modal" style="position:relative;overflow:hidden"><h2 style="margin-top:0">${T('ログインボーナス！','लगइन बोनस!','Login bonus!')}</h2>${masc('h')}
    <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:10px 0">${LOGIN_R.map((x,i)=>`<div style="border-radius:12px;padding:4px 0;border:3px solid ${i===d?'var(--pink)':'var(--line)'};background:${i<d?'#d8ffe6':i===d?'#ffe0f0':'#fff'};${i===d?'animation:pulse 1s infinite':''}"><small>${i+1}</small>${im(x==='t'?'1f39f':'1fa99','')}<b style="display:block;font-size:13px">${x==='t'?'×1':x}</b></div>`).join('')}</div>
    <p style="font-size:26px;font-weight:900">${r==='t'?im('1f39f')+' ガチャけん ×1':im('1fa99')+' +'+r}</p><button class="btn g full" id="okb">${T('うけとる','लिनुहोस्','Collect')}</button></div>`);
    setTimeout(()=>{voice('login');sfx.win();confetti(80)},150);
    o.querySelector('#okb').onclick=e=>{const[x,y]=ctr(e.target);burst(x,y,40);sfx.coin();o.remove();go('home');if(lw)leagueMsg(lw)}}
  else if(lw)leagueMsg(lw)}
function leagueMsg(lw){const p=P();const t=TIERS[p.league];toast(lw[0]==='up'?`${t[0]}リーグに しょうかく！ +200 <span class="sub">${NE('लिग माथि!','Promoted!')}</span>`:lw[0]==='down'?`リーグ ダウン… <span class="sub">${NE('फेरि माथि जाऔं!','Climb back up!')}</span>`:`せんしゅう ${lw[1]}い`,'1f3c6')}

/* ---------- home ---------- */
function vHome(){const p=P();if(!p)return go('prof');if(!unlocked(p,p.sel))p.sel=5;const ms=missions(p);
 const due=ITEMS.filter(x=>x.lv===p.sel&&p.stats[x.id]&&p.stats[x.id].d<=NOW()).length;
 const weak=ITEMS.filter(x=>p.stats[x.id]&&p.stats[x.id].w>0&&p.stats[x.id].b<3).length;
 const L=pick(MASC_LINES);const g=Math.min(1,(p.todayDay===dk(NOW())?p.todayXp:0)/GOAL);
 const M=[['vocab','1f9e0','ことば','शब्द','Vocabulary','#2f6bff','#1b45c4',due],['kanji','1f4dd','かんじ','कान्जी','Kanji','#ff4757','#c22a37'],['grammar','1f9e9','ぶんぽう','व्याकरण','Grammar','#1fc46b','#0f8a48'],['order','1f3af','ならべる','वाक्य क्रम','Word order','#8f5bff','#5f33c9'],['listen','1f442','きく','सुन्ने','Listening','#ff8a1f','#c45f00'],['review','1f4aa','にがて','कमजोर ठाउँ','Weak points','#ff5fa8','#c8337c',weak],['boss','1f479','ボスせん','बोस ×2 XP','Boss ×2 XP','#22184a','#000'],['read','1f4d6','どっかい','लामो पाठ','Reading','#00a6b8','#007a88']];
 const riv=rivals(p,p.week||weekKey(NOW())).concat([{n:'me',xp:p.weekXp}]).sort((a,b)=>b.xp-a.xp);const myR=riv.findIndex(x=>x.n==='me');const tier=TIERS[p.league];
 const show=riv.map((r,i)=>[r,i]).filter(([r,i])=>i<3||Math.abs(i-myR)<=1);
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}
 ${boosted(p)?`<div class="card" style="background:linear-gradient(90deg,#ffe0f0,#fff3c4);margin-bottom:10px;padding:8px 14px;font-weight:900">${im('1f680')} XP ×2 ブースト ${Math.ceil((p.boostUntil-NOW())/60000)}ふん</div>`:''}
 <div class="masc-row">${masc('n')}<div class="bubble">${T(L[0],L[1],L[2])}</div></div>
 <div class="fig" id="mtn" role="img" aria-label="map"></div>
 <div class="lvtabs" id="lvtabs">${LV.map(l=>{const u=unlocked(p,l),m=Math.round(mastery(p,l)*100);return`<button class="lvt${p.sel===l?' on':''}" data-l="${l}" ${u?'':'disabled'}><b>N${l}</b><small>${u?m+'%':'🔒'}</small></button>`}).join('')}</div>
 <div class="modes" id="modes">${M.map(m=>`<button class="mode" data-m="${m[0]}" style="background:linear-gradient(160deg,${m[5]},${m[6]});box-shadow:0 6px 0 ${m[6]}">${im(m[1],'')}${m[7]?`<em>${m[7]}</em>`:''}<b>${m[2]}</b><span class="sub">${NE(m[3],m[4])}</span></button>`).join('')}</div>
 <div class="row2"><div class="card"><h2 style="margin:0 0 6px">${im('1f3af')} ${T('きょうの ミッション','आजको मिसन','Daily missions')}</h2>
  ${ms.list.map((m,i)=>{const d=MPOOL[m.i];return`<div class="mis">${im(d[6],'')}<div><b>${d[2]}</b><span class="sub">${NE(d[3],d[4])}</span><div class="minibar"><b style="width:${m.prog/d[1]*100}%"></b></div></div>${m.claimed?'<span class="mut">✔</span>':m.done?`<button class="btn y" data-claim="${i}" style="min-height:40px;padding:6px 10px;animation:pulse 1s infinite">${im('1fa99')}${d[5]}</button>`:`<span class="mut">${m.prog}/${d[1]}</span>`}</div>`}).join('')}</div>
  <div class="card"><h2 style="margin:0 0 6px">${im('1f3c6')} <span style="color:${tier[3]}">${tier[0]}</span> ${T('リーグ','लिग','League')}</h2><p class="note">${NE('हप्ताको XP · माथिका ३ जना माथिल्लो लिगमा (CPU प्रतिद्वन्द्वी)','Weekly XP · Top 3 promote (CPU rivals)')}</p>
  ${show.map(([r,i])=>`<div class="lg${r.n==='me'?' me':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="av" style="width:30px;height:30px;font-size:13px;border-width:2px;background:${r.n==='me'?'var(--pink)':'#9a8fd0'}">${r.n==='me'?(p.avatar?im(p.avatar,''):esc(p.name.slice(0,1))):esc(r.n.slice(0,1))}</span><span>${r.n==='me'?esc(p.name):esc(r.n)+' <small class="mut">CPU</small>'}</span><b>${r.xp}</b></div>`).join('')}</div></div>
 <div class="row2"><div class="card" style="display:flex;gap:14px;align-items:center"><svg viewBox="0 0 80 80" style="width:84px;height:84px;flex:none"><circle cx="40" cy="40" r="32" fill="none" stroke="#ffeec4" stroke-width="11"/><circle cx="40" cy="40" r="32" fill="none" stroke="${g>=1?'#1fc46b':'#ff8a1f'}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${201*g} 201" transform="rotate(-90 40 40)"/><text x="40" y="47" text-anchor="middle" style="font-size:18px">${Math.round(g*100)}%</text></svg><div><b>${T('きょうの もくひょう','आजको लक्ष्य','Daily goal')}</b><div class="mut">${p.todayDay===dk(NOW())?p.todayXp:0} / ${GOAL} XP</div></div></div>
  <div class="card"><b>${T('バッジ','ब्याज','Badges')}</b> <span class="mut">${p.badges.length}/${BADGES.length}</span><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${BADGES.map(b=>`<img src="${IMG(b[1])}" title="${esc(b[2])}" style="width:34px;height:34px;${p.badges.includes(b[0])?'':'filter:grayscale(1) opacity(.3)'}">`).join('')}</div></div></div>
 <h2>${im('1f1f3-1f1f5')} ${T('ネパール人のための ポイント','नेपालीका लागि विशेष','Tips for Nepali speakers')}</h2>
 <div class="gl">${TIPS.map(t=>`<div class="card"><b style="font-size:18px">${t[0]}</b><p class="ne">${t[1]}</p><p class="en mut">${t[2]}</p></div>`).join('')}</div>
 <details class="card" style="margin-top:12px"><summary>${T('ひらがな ＋ देवनागरी','हिरागाना तालिका','Hiragana chart')}</summary><div class="kana" id="kana">${D.KANA.map(k=>`<button data-k="${k[0]}"><b>${k[0]}</b><small>${k[1]} · ${k[2]}</small></button>`).join('')}</div></details></div>`;
 bindTop();drawMtn();
 $('#lvtabs').onclick=e=>{const b=e.target.closest('[data-l]');if(!b||b.disabled)return;p.sel=+b.dataset.l;save();sfx.tap();go('home')};
 $('#modes').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;sfx.tap();if(b.dataset.m==='read')go('read');else startQuiz(b.dataset.m)};
 $('#kana').onclick=e=>{const b=e.target.closest('[data-k]');if(b)say(b.dataset.k)};
 $('#view').querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const m=ms.list[+b.dataset.claim];const d=MPOOL[m.i];m.claimed=true;p.coins+=d[5];addXp(p,20);save();const[x,y]=ctr(b);burst(x,y,60,10);sfx.coin();floatTxt('+'+d[5],x,y);go('home')});
 const mc=$('.masc-row .masc');if(mc)mc.onclick=()=>{mc.classList.remove('jump');void mc.offsetWidth;mc.classList.add('jump');voice(pick(['ok','combo','login']));const[x,y]=ctr(mc);burst(x,y,20)}}
const TIPS=[['ごじゅん（語順）は おなじ！','नेपाली र जापानी दुवैमा क्रिया वाक्यको अन्तिममा आउँछ (SOV)। म भात खान्छु → わたしは ごはんを たべます।','Nepali and Japanese both put the verb at the end (SOV).'],['じょし ＝ विभक्ति','ले/चाहिँ → が/は · लाई → に/を · मा → に/で · बाट → から · सम्म → まで · को → の · सँग → と','Particles work like Nepali postpositions.'],['は と が','नेपालीमा "ले" एउटै, जापानीमा दुई। は = विषय ("चाहिँ"), が = नयाँ कुरा। "को आयो?" → だれが きましたか।','は marks the topic, が marks new information.'],['のばす おと・ちいさい っ','おばさん (आन्टी) ≠ おばあさん (हजुरआमा) · きて (आऊ) ≠ きって (टिकट)। "पक्का" को "क्क" जस्तै रोकिनुहोस्।','Long vowels and small っ change meaning.'],['「つ」と「ざ」','つ = "त्सु" (ts), "चु" होइन। ざ・ず・ぜ・ぞ = "z" ध्वनि, "ज" होइन।','つ is "tsu"; ざ-row is a "z" sound, not "j".'],['けいご（敬語）','तँ / तिमी / तपाईं / हजुर जस्तै जापानीमा पनि तह छ। हाकिमलाई: いらっしゃいます (आउनुहुन्छ)। आफ्नो लागि: まいります।','Japanese politeness levels resemble Nepali honorifics.']];

/* ---------- mountain map ---------- */
const PATH=[[.06,.94],[.3,.86],[.16,.76],[.44,.68],[.3,.58],[.54,.5],[.4,.41],[.6,.33],[.48,.25],[.64,.18],[.7,.09]];
function drawMtn(){const s=$('#mtn');if(!s||!s.clientWidth)return;const p=P();if(!p)return;const W=s.clientWidth,H=s.clientHeight;const pt=PATH.map(a=>[a[0]*W,a[1]*H]);
 const t=LV.reduce((a,l)=>a+mastery(p,l),0)/5;const seg=[];let tot=0;for(let i=1;i<pt.length;i++){const d=Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]);seg.push(d);tot+=d}
 let r=t*tot,cx0=pt[0][0],cy0=pt[0][1];for(let i=0;i<seg.length;i++){if(r<=seg[i]){const k=r/seg[i];cx0=pt[i][0]+(pt[i+1][0]-pt[i][0])*k;cy0=pt[i][1]+(pt[i+1][1]-pt[i][1])*k;break}r-=seg[i];cx0=pt[i+1][0];cy0=pt[i+1][1]}
 const fc=['#2f6bff','#ffffff','#ff4757','#1fc46b','#ffc82e'];let flags='';const n=Math.max(9,Math.round(W/30));for(let i=0;i<n;i++){const x=i/(n-1)*W,y=H*.04+Math.sin(i/(n-1)*Math.PI)*H*.08;flags+=`<path d="M${x-9},${y} L${x+9},${y+1} L${x},${y+24}Z" fill="${fc[i%5]}" stroke="rgba(0,0,0,.12)"/>`}
 let clouds='';for(let i=0;i<4;i++){const x=(i*.27+.05)*W,y=H*(.2+(i%2)*.12);clouds+=`<g opacity=".9" class="cl"><ellipse cx="${x}" cy="${y}" rx="${W*.07}" ry="${H*.035}" fill="#fff"/><ellipse cx="${x+W*.04}" cy="${y-H*.02}" rx="${W*.05}" ry="${H*.035}" fill="#fff"/></g>`}
 const st=[[0,'N5'],[2,'N4'],[4,'N3'],[6,'N2'],[8,'N1'],[10,'ゴール']];
 const avs=Math.min(W,H)*.13;
 s.innerHTML=`<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb3ff"/><stop offset=".7" stop-color="#bfe8ff"/><stop offset="1" stop-color="#fff2c2"/></linearGradient><linearGradient id="mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f9cff"/><stop offset="1" stop-color="#4459c9"/></linearGradient><radialGradient id="sun"><stop offset="0" stop-color="#fff7b0"/><stop offset=".5" stop-color="#ffd52e"/><stop offset="1" stop-color="#ffd52e" stop-opacity="0"/></radialGradient></defs>
 <rect width="${W}" height="${H}" fill="url(#sk)"/><circle cx="${W*.12}" cy="${H*.28}" r="${H*.2}" fill="url(#sun)"/>${clouds}
 <path d="M0,${H*.6} L${W*.15},${H*.36} L${W*.3},${H*.52} L${W*.88},${H*.26} L${W},${H*.42} L${W},${H} L0,${H}Z" fill="#b5c8ff" opacity=".8"/>
 <path d="M${-W*.05},${H} L${W*.7},${H*.07} L${W*1.05},${H*.72} L${W*1.05},${H}Z" fill="url(#mt)"/>
 <path d="M${W*.7},${H*.07} L${W*1.05},${H*.72} L${W*1.05},${H} L${W*.8},${H}Z" fill="#2e3c9e" opacity=".45"/>
 <path d="M${W*.7},${H*.07} L${W*.6},${H*.2} L${W*.64},${H*.19} L${W*.67},${H*.24} L${W*.71},${H*.18} L${W*.75},${H*.23} L${W*.8},${H*.18}Z" fill="#fff"/>
 <path d="M0,${H*.86} Q${W*.3},${H*.76} ${W*.6},${H*.9} T${W},${H*.84} L${W},${H} L0,${H}Z" fill="#3ccf6e"/><path d="M0,${H*.94} Q${W*.4},${H*.87} ${W},${H*.97} L${W},${H} L0,${H}Z" fill="#20a956"/>
 <polyline points="${pt.map(a=>a.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>
 ${flags}
 <image href="${IMG('1f1f3-1f1f5')}" x="${W*.01}" y="${H*.62}" width="${H*.16}" height="${H*.16}"/><image href="${IMG('1f3c6')}" x="${pt[10][0]-H*.07}" y="${pt[10][1]-H*.17}" width="${H*.14}" height="${H*.14}"/>
 <image href="${IMG('1f338')}" x="${W*.82}" y="${H*.8}" width="${H*.13}" height="${H*.13}"/>
 ${st.map(a=>{const q=pt[a[0]],right=q[0]>W*.55;return`<circle cx="${q[0]}" cy="${q[1]}" r="9" fill="#ffc82e" stroke="#fff" stroke-width="3"/><text x="${q[0]+(right?-15:15)}" y="${q[1]+6}" text-anchor="${right?'end':'start'}" style="font-size:16px">${a[1]}</text>`}).join('')}
 <g transform="translate(${cx0},${cy0})"><circle r="${avs*.62}" fill="#ff5fa8" stroke="#fff" stroke-width="4"/>${p.avatar?`<image href="${IMG(p.avatar)}" x="${-avs/2}" y="${-avs/2}" width="${avs}" height="${avs}"/>`:`<text y="7" text-anchor="middle" style="font-size:18px">${esc(p.name.slice(0,1))}</text>`}</g>
 <text x="${W-12}" y="${H-12}" text-anchor="end" style="font-size:15px">ぜんたい ${Math.round(t*100)}%</text></svg>`}
const ro=new ResizeObserver(()=>{if(route==='home')drawMtn()});ro.observe(document.body);

/* ---------- quiz ---------- */
let Q=null;
function others(kind,lv,field,not,n){const pool=ITEMS.filter(x=>x.kind===kind&&x[field]!==not);const out=[];for(const x of shuffle(pool.filter(x=>x.lv===lv)).concat(shuffle(pool.filter(x=>x.lv!==lv)))){if(!out.some(o=>o[field]===x[field]))out.push(x);if(out.length>=n)break}return out}
function meanChoice(x){return{key:x.ne,html:`<span class="ne">${esc(x.ne)}</span><span class="en">${esc(x.en)}</span>`}}
function prep(it,mode){const q={it};
 if(it.kind==='v'){const subs=['j2n','n2j','lis'];const sb=mode==='listen'?'lis':mode==='place'?'j2n':pick(subs);const lab=it.jp===it.ka?it.ka:`${it.jp}（${it.ka}）`;q.say=it.ka;q.note=`<b>${esc(lab)}</b> = ${NE(esc(it.ne),esc(it.en))}`;
  if(sb==='j2n'){q.type=T('いみは？','अर्थ के हो?','What does it mean?');q.html=`<div class="qbig">${esc(it.jp)}</div>${it.jp!==it.ka?`<div class="mut" style="font-size:20px">${esc(it.ka)}</div>`:''}`;q.ch=shuffle([it,...others('v',it.lv,'ne',it.ne,3)]).map(meanChoice);q.ans=it.ne}
  else if(sb==='n2j'){q.type=T('にほんごで？','जापानीमा?','In Japanese?');q.html=`<div class="qbig" style="font-size:clamp(28px,8vw,44px)">${NE(esc(it.ne),esc(it.en))}</div>`;q.ch=shuffle([it,...others('v',it.lv,'ka',it.ka,3)]).map(x=>({key:x.ka,html:esc(x.ka)}));q.ans=it.ka}
  else{q.type=T('きいて えらぶ','सुनेर छान्नुहोस्','Listen and choose');q.html=`<button class="speak" data-say="${esc(it.ka)}">▶</button>`;q.ch=shuffle([it,...others('v',it.lv,'ka',it.ka,3)]).map(x=>({key:x.ka,html:esc(x.ka)}));q.ans=it.ka;q.auto=true}}
 else if(it.kind==='k'){q.say=it.ka;q.note=`<b>${esc(it.jp)}（${esc(it.ka)}）</b> = ${NE(esc(it.ne),esc(it.en))}`;
  if(Math.random()<.6){q.type=T('よみかたは？','कसरी पढ्ने?','How do you read it?');q.html=`<div class="qbig">${esc(it.jp)}</div>`;q.ch=shuffle([it,...others('k',it.lv,'ka',it.ka,3)]).map(x=>({key:x.ka,html:esc(x.ka)}));q.ans=it.ka}
  else{q.type=T('いみは？','अर्थ के हो?','What does it mean?');q.html=`<div class="qbig">${esc(it.jp)}</div>`;q.ch=shuffle([it,...others('k',it.lv,'ne',it.ne,3)]).map(meanChoice);q.ans=it.ne}}
 else if(it.kind==='g'){q.type=T('（　）に はいるのは？','खाली ठाउँमा के आउँछ?','Fill in the blank');q.html=`<div class="qmid">${esc(it.q).replace('＿＿','<span style="color:var(--pink)">（　）</span>')}</div>`;q.ch=shuffle(it.c).map(c=>({key:c,html:esc(c)}));q.ans=it.c[0];q.say=it.q.replace('＿＿',it.c[0]);q.note=`<b>${esc(q.say)}</b><br>${NE(esc(it.ne),esc(it.en))}`}
 else if(it.kind==='o'&&it.t==='c'){q.type=T('ならべて ください','क्रम मिलाउनुहोस्','Put in order');q.order=true;q.pool=shuffle(it.parts.map((t,i)=>({t,i})));q.pick=[];q.say=it.parts.join('');
  q.html=`<div class="qbig" style="font-size:clamp(22px,6vw,30px)">${NE(esc(it.ne),esc(it.en))}</div>`;
  q.note=`<b>${esc(it.parts.join(' '))}</b><div class="gloss ne">${it.gl.map((g,i)=>`<span>${esc(it.parts[i])} = ${esc(g)}</span>`).join('')}</div>${NE('नेपाली र जापानीको क्रम उस्तै!','Japanese word order follows Nepali!')}`}
 else if(it.kind==='o'){q.type=T('★に はいるのは どれ？','★ मा कुन आउँछ?','Which goes in ★?');const sl=it.parts.map((_,i)=>`<span class="slot${i===it.star?' star':''}">${i===it.star?'★':'＿'}</span>`).join('');
  q.html=`<div class="slots"><span>${esc(it.pre)}</span>${sl}<span>${esc(it.post)}</span></div><p>${NE(esc(it.ne),esc(it.en))}</p><p class="note">${NE('खाली ठाउँका शब्दहरू (क्रम मिलाएर सोच्नुहोस्)','Words for the blanks (think about the order)')}: ${esc(it.parts.slice().sort().join(' / '))}</p>`;
  q.ch=shuffle(it.parts).map(c=>({key:c,html:esc(c)}));q.ans=it.parts[it.star];q.say=it.pre+it.parts.join('')+it.post;
  q.note=`<b>${esc(it.pre)} ${it.parts.map((x,i)=>i===it.star?`<span style="color:var(--pink)">${esc(x)}</span>`:esc(x)).join(' ')} ${esc(it.post)}</b><br>${NE(`★ = ${it.star+1} औं शब्द`,`★ = word no. ${it.star+1}`)}`}
 else{const t=Math.random()<.5?0:1;q.type=T('どっち？','कुन सुनियो?','Which did you hear?');q.html=`<button class="speak" data-say="${esc(it.a[t])}">▶</button><p class="ne mut">${esc(it.tip)}</p>`;q.ch=[0,1].map(i=>({key:it.a[i],html:esc(it.a[i])}));q.ans=it.a[t];q.auto=true;q.say=it.a[t];
  q.note=`<b>${esc(it.a[0])}</b> = ${NE(esc(it.m[0]),esc(it.me[0]))}<br><b>${esc(it.a[1])}</b> = ${NE(esc(it.m[1]),esc(it.me[1]))}`}
 return q}
function pickItems(pool,n){const p=P(),t=NOW();return pool.map(x=>{const s=p.stats[x.id];const pr=!s?1:(s.d<=t?0:2+s.b*.3);return[pr+Math.random()*.9,x]}).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1])}
function startQuiz(mode,opt){const p=P();const lv=(opt&&opt.lv)||p.sel;let list=[];const byK=k=>ITEMS.filter(x=>x.kind===k&&x.lv===lv);
 if(mode==='vocab')list=pickItems(byK('v'),10);else if(mode==='kanji')list=pickItems(byK('k'),10);else if(mode==='grammar')list=pickItems(byK('g'),8);
 else if(mode==='order')list=pickItems(byK('o'),5);else if(mode==='listen')list=pickItems(ITEMS.filter(x=>x.kind==='p'||(x.kind==='v'&&x.lv===lv)),10);
 else if(mode==='review'){list=shuffle(ITEMS.filter(x=>p.stats[x.id]&&p.stats[x.id].w>0&&p.stats[x.id].b<3)).slice(0,10);if(!list.length)list=pickItems(ITEMS.filter(x=>x.lv===lv),10)}
 else if(mode==='boss')list=pickItems(ITEMS.filter(x=>x.lv===lv&&x.kind!=='p'),12);
 else if(mode==='place')list=LV.flatMap(l=>shuffle(ITEMS.filter(x=>x.lv===l&&(x.kind==='g'||x.kind==='v'))).slice(0,3));
 if(!list.length)list=pickItems(ITEMS.filter(x=>x.lv===lv),8);
 Q={mode,lv,qs:list.map(x=>prep(x,mode)),i:0,combo:0,best:0,ok:0,xp:0,hearts:mode==='boss'?3:0,lvOk:{},t0:NOW(),time:mode==='boss'?110:0,fever:false};
 $('#view').hidden=true;$('#nav').hidden=true;const z=$('#quiz');z.hidden=false;z.className='';
 z.innerHTML=`<div class="qtop"><button class="x" id="qx" aria-label="close">✕</button><div class="prog"><b id="qp"></b></div><span class="pill" id="qh"></span></div><div class="tbar" id="tbar" ${mode==='boss'?'':'hidden'}><b id="tb"></b></div><div class="qmain"><div class="qhead"><span id="qm">${masc('n')}</span><div class="combo" id="combo"></div><span class="mult" id="mult" hidden></span></div><div id="qbox"></div></div><div class="fb" id="fb" hidden><div class="in"><div class="fbs"><h3 id="fbh"></h3><div id="fbt"></div></div><button class="btn full" id="fbn">${T('つぎへ','अर्को','Next')}</button></div></div>`;
 window.scrollTo(0,0);
 if(mode==='boss'){voice('boss');bigText('BOSS!','#ff4757');Q.tm=setInterval(()=>{if(!Q)return;Q.time-=.25;$('#tb').style.width=(Q.time/110*100)+'%';if(Q.time<=0){clearInterval(Q.tm);finish()}},250)}
 $('#qx').onclick=()=>{clearInterval(Q&&Q.tm);Q=null;go('home')};
 $('#qbox').onclick=qclick;$('#fbn').onclick=next;$('#fbt').onclick=e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say)};
 renderQ()}
function mult(){let m=1;if(Q.fever)m*=2;if(Q.mode==='boss')m*=2;if(boosted(P()))m*=2;return m}
function renderQ(){const q=Q.qs[Q.i];$('#fb').hidden=true;$('#qp').style.width=(Q.i/Q.qs.length*100)+'%';
 $('#qh').innerHTML=Q.mode==='boss'?'<span style="color:var(--red)">'+'❤'.repeat(Math.max(0,Q.hearts))+'</span>':`${Q.i+1}/${Q.qs.length}`;
 const m=mult();$('#mult').hidden=m<2;$('#mult').textContent='×'+m;
 let h=`<div class="qcard"><div class="qtype">${q.type}</div>${q.html}</div>`;
 if(q.order)h+=`<div class="ans" id="oans"></div><div class="pool" id="opool"></div><p style="margin-top:14px"><button class="btn g full" id="ochk" disabled>${T('チェック','जाँच','Check')}</button></p>`;
 else h+=`<div class="chs">${q.ch.map((c,i)=>`<button class="ch" data-i="${i}">${c.html}</button>`).join('')}</div>`;
 $('#qbox').innerHTML=h;if(q.order)drawOrder(q);if(q.auto)setTimeout(()=>say(q.say),300)}
function drawOrder(q){const inA=new Set(q.pick.map(x=>x.i));$('#oans').innerHTML=q.pick.map((x,k)=>`<button class="chip" data-a="${k}">${esc(x.t)}</button>`).join('')||`<span class="mut" style="padding:10px">${NE('यहाँ थिच्दै राख्नुहोस्','Tap words to place them')}</span>`;
 $('#opool').innerHTML=q.pool.map((x,k)=>inA.has(x.i)?'':`<button class="chip" data-p="${k}">${esc(x.t)}</button>`).join('');$('#ochk').disabled=q.pick.length!==q.pool.length}
function qclick(e){if(!Q)return;const q=Q.qs[Q.i];const sp=e.target.closest('[data-say]');if(sp){say(sp.dataset.say);return}if(q.done)return;
 if(q.order){const a=e.target.closest('[data-a]'),pp=e.target.closest('[data-p]');
  if(pp){q.pick.push(q.pool[+pp.dataset.p]);sfx.tap();drawOrder(q)}else if(a){q.pick.splice(+a.dataset.a,1);drawOrder(q)}
  else if(e.target.closest('#ochk')){const s=q.pick.map(x=>x.t).join('|')===q.it.parts.join('|');answer(s,$('#ochk'))}return}
 const b=e.target.closest('[data-i]');if(!b)return;const ok=q.ch[+b.dataset.i].key===q.ans;
 document.querySelectorAll('.ch').forEach(x=>{x.disabled=true;if(q.ch[+x.dataset.i].key===q.ans)x.classList.add('ok')});if(!ok)b.classList.add('ng');answer(ok,b)}
function answer(ok,el){const q=Q.qs[Q.i];q.done=true;const p=P(),id=q.it.id,s=p.stats[id]||{b:0,d:0,w:0,n:0};s.n++;const[x,y]=el?ctr(el):[innerWidth/2,innerHeight/2];
 let crit=false;
 if(Q.mode==='place'){if(ok){Q.lvOk[q.it.lv]=(Q.lvOk[q.it.lv]||0)+1;Q.ok++}}
 else if(ok){s.b=Math.min(6,s.b+1);s.d=NOW()+INT[s.b];Q.combo++;Q.best=Math.max(Q.best,Q.combo);Q.ok++;
  if(Q.combo===5&&!Q.fever){Q.fever=true;$('#quiz').className='fever';bigText('FEVER!!','#ffc82e');voice('fever');flash('#ffe14d');confetti(120)}
  crit=Math.random()<.12;let g=(10+Math.min(Q.combo,10)*2)*mult();if(crit)g*=3;Q.xp+=g;
  sfx.ok(Q.combo);buzz(crit?[40,30,80]:35);burst(x,y,crit?90:30+Math.min(Q.combo,10)*4,crit?14:8);floatTxt('+'+g+' XP',x,y);
  if(crit){bigText('CRITICAL!','#ff4fa0');flash('#fff');shake();voice('crit')}else if(Q.combo>=3&&Q.combo%3===0){bigText(Q.combo+' COMBO!','#2f6bff');voice('combo')}else voice('ok');
  mission('ok',1);mission('combo',Q.combo,'max')}
 else{s.b=0;s.d=NOW();s.w++;Q.combo=0;if(Q.fever){Q.fever=false;$('#quiz').className=''}sfx.ng();buzz([80,40,80]);shake();flash('#ff4757');voice('ng');if(Q.mode==='boss')Q.hearts--}
 p.stats[id]=s;if(Q.mode!=='place')logAns(p,q.it.kind,ok);save();
 $('#qm').innerHTML=masc(ok?'h':'s','jump');
 const c=$('#combo');c.textContent=Q.combo>=2?Q.combo+' COMBO':'';c.classList.remove('pop');void c.offsetWidth;if(Q.combo>=2)c.classList.add('pop');
 const m=mult();$('#mult').hidden=m<2;$('#mult').textContent='×'+m;
 const fb=$('#fb');fb.className='fb '+(ok?'ok':'ng');fb.hidden=false;
 const praise=[['すごい！','गजब!','Great!'],['てんさい！','जिनियस!','Genius!'],['かんぺき！','एकदम सही!','Perfect!'],['やったね！','स्याबास!','Well done!']];const pr=pick(praise);
 $('#fbh').innerHTML=ok?`${crit?'CRITICAL! ':''}${pr[0]} <span class="sub">${NE(pr[1],pr[2])}</span>`:`ざんねん… <span class="sub">${NE('ठिक छ, यो फेरि आउँछ!','It is OK, this will come again!')}</span>`;
 $('#fbt').innerHTML=q.note+(q.say?` <button class="play" data-say="${esc(q.say)}" style="width:38px;height:38px;font-size:14px;vertical-align:middle">▶</button>`:'');
 if(q.say&&!q.auto&&ok)setTimeout(()=>say(q.say),700);$('#fbn').focus()}
function next(){if(!Q)return;Q.i++;if(Q.i>=Q.qs.length||(Q.mode==='boss'&&Q.hearts<=0))finish();else renderQ()}
function finish(){clearInterval(Q.tm);const p=P();const n=Q.qs.length,pct=Q.ok/n;const sec=Math.min(900,(NOW()-Q.t0)/1000|0);
 if(Q.mode==='place'){const o=Q.lvOk;let st=5;for(const l of [1,2,3,4]){if((o[l]||0)>=2&&(o[l+1]||0)>=2){st=l;break}}p.start=st;p.sel=st;save();
  route='res';$('#quiz').hidden=true;$('#view').hidden=false;
  $('#view').innerHTML=`<div class="wrap res">${masc('h')}<h1>${T('けっか','नतिजा','Result')}</h1><div class="rank">N${st}</div><p>${LV.map(l=>`N${l}: ${o[l]||0}/3`).join(' · ')}</p><p>${NE('यहाँबाट यात्रा सुरु गरौं!','Let the journey begin here!')}</p><button class="btn g full" id="rh">${T('はじめる','सुरु','Start')}</button></div>`;
  $('#rh').onclick=enterHome;confetti(120);sfx.win();Q=null;return}
 const win=Q.mode==='boss'&&Q.hearts>0&&pct>=.6;if(win){p.boss++;Q.xp+=150}
 const lg=p.log[dk(NOW())]||(p.log[dk(NOW())]={xp:0,ok:0,ng:0,sec:0});lg.sec+=sec;
 const lvup=addXp(p,Q.xp);p.sessions++;p.best=Math.max(p.best,Q.best);const coins=Math.round(Q.xp/4);p.coins+=coins;
 p.hist.unshift({t:NOW(),m:Q.mode,lv:Q.lv,ok:Q.ok,n,xp:Q.xp});p.hist=p.hist.slice(0,60);
 mission('sess',1);if(Q.mode==='grammar')mission('g',1);if(Q.mode==='listen')mission('lis',1);if(Q.mode==='boss')mission('boss',1);
 const newB=checkBadges(p);save();
 const rank=pct>=.9?'S':pct>=.7?'A':pct>=.5?'B':'C';const R={mode:Q.mode,ok:Q.ok,n,xp:Q.xp,best:Q.best,rank,win,lvup,newB,coins};Q=null;go('res',R)}
function vRes(R){const p=P();const msg={S:['てんさい！','तपाईं जिनियस!','You are a genius!'],A:['すごい！','धेरै राम्रो!','Awesome!'],B:['いいね！','राम्रो! अझै अभ्यास गरौं।','Nice! Keep practicing.'],C:['だいじょうぶ！','गल्तीबाटै सिकिन्छ!','Mistakes help you learn!']}[R.rank];
 $('#nav').hidden=true;
 $('#view').innerHTML=`<div class="wrap res" style="overflow:hidden"><div class="rays" style="opacity:.5;z-index:-1;background:repeating-conic-gradient(rgba(255,200,46,.35) 0 10deg,transparent 10deg 20deg)"></div>
 ${R.mode==='boss'?`<h1>${R.win?'ボス げきは！':'まけた…'}</h1>`:''}<div class="rank">${R.rank}</div><h2 style="margin-top:0">${T(msg[0],msg[1],msg[2])}</h2>
 <div class="stats3"><div><b>${R.ok}/${R.n}</b>${NE('सही','Correct')}</div><div><b>+${R.xp}</b>XP</div><div><b>${R.best}</b>${NE('कम्बो','Combo')}</div></div>
 <p class="pill" style="font-size:20px">${im('1fa99','')}+${R.coins}</p>
 ${R.newB.map(b=>`<p class="card" style="display:flex;gap:8px;align-items:center;justify-content:center">${im(b[1])} <b>${b[2]}</b> <span class="sub">${NE(b[3],b[4])}</span></p>`).join('')}
 <p>${T('たからばこを タップ！','सन्दुक थिच्नुहोस्!','Tap the treasure box!')}</p>
 <button class="chest shk" id="chest" aria-label="chest">${im('1f381','')}</button><p id="chestm" style="font-size:26px;font-weight:900;min-height:40px"></p>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn g" id="ragain">${T('もういちど','फेरि','Again')}</button><button class="btn w" id="rhome">${T('ホーム','होम','Home')}</button></div></div>`;
 if(R.rank==='S'||R.rank==='A'||R.win){sfx.win();confetti(160);voice('win')}
 if(R.lvup)setTimeout(()=>{if(route==='res'&&!Q)lvUp(lvOf(p.xp))},500);
 $('#ragain').onclick=()=>startQuiz(R.mode);$('#rhome').onclick=()=>go('home');
 let opened=false;$('#chest').onclick=e=>{if(opened)return;opened=true;const r=Math.random();const jp=r<.04,rare=r<.16;const c=jp?500:rare?150:15+(Math.random()*45|0)+(R.rank==='S'?30:0);p.coins+=c;let tk='';if(Math.random()<.08){p.tickets++;tk=` + ${im('1f39f')}`}save();
  const b=$('#chest');b.classList.remove('shk');b.innerHTML=im(jp?'1f48e':rare?'1f4b0':'1fa99','');const[x,y]=ctr(b);burst(x,y,jp?200:rare?120:60,jp?16:11);flash(jp?'#ffd52e':'#fff');
  $('#chestm').innerHTML=(jp?'JACKPOT!! ':rare?'レア！ ':'')+`+${c} ${im('1fa99')}${tk}`;if(jp){voice('jackpot');sfx.rare();bigText('JACKPOT!','#ffc82e')}else{sfx.coin();if(rare)voice('sr')}}}
function lvUp(L){const o=ov(`<div class="modal" style="position:relative;overflow:hidden;background:linear-gradient(160deg,#fff3c4,#ffe0f0)"><div class="rays"></div><div style="position:relative">${masc('h')}<h1>LEVEL UP!</h1><p class="rank" style="font-size:90px">${L}</p><p>${NE('नयाँ लेभलमा पुग्नुभयो!','You reached a new level!')}</p><button class="btn g full" id="lok">OK</button></div></div>`);
 sfx.lvup();voice('lvup');confetti(200);flash('#ffd52e');o.querySelector('#lok').onclick=()=>o.remove()}

/* ---------- grammar dictionary ---------- */
let dictLv=5,dictQ='';
function vDict(){const p=P();const list=D.GD.map((g,i)=>[g,i]).filter(([g])=>(dictQ?(g[1]+g[4]+g[5]+g[3]).toLowerCase().includes(dictQ.toLowerCase()):g[0]===dictLv));
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4da','')} ${T('ぶんぽう かいせつ','व्याकरण व्याख्या','Grammar guide')}</h1>
 <p class="mut">${D.GD.length} ${NE('वटा व्याकरण · N5 देखि N1 सम्म','grammar points · N5 to N1')}</p>
 <input class="input" id="dq" placeholder="さがす / खोज्नुहोस् / search" value="${esc(dictQ)}" style="margin:8px 0">
 <div class="chips" id="dlv">${LV.map(l=>`<button class="chipb${!dictQ&&dictLv===l?' on':''}" data-l="${l}">N${l} <small>(${D.GD.filter(g=>g[0]===l).length})</small></button>`).join('')}</div>
 <div class="gl" id="dl">${list.map(([g,i])=>`<button class="gi${p.gdSeen[i]?' seen':''}" data-g="${i}"><span class="lvb">N${g[0]}</span><span><b>${esc(g[1])}</b><span class="sub">${NE(esc(g[4]),esc(g[5]))}</span></span>${p.gdSeen[i]?'<span style="margin-left:auto">✅</span>':''}</button>`).join('')||'<p class="mut">—</p>'}</div>
 ${dictQ?'':`<p style="margin-top:14px"><button class="btn g full" id="dpr">${im('1f9e9','')} N${dictLv} ${T('ぶんぽう クイズ','व्याकरण क्विज','Grammar quiz')}</button></p>`}</div>`;
 bindTop();$('#dq').oninput=e=>{dictQ=e.target.value;const pos=e.target.selectionStart;vDict();const n=$('#dq');n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}};
 $('#dlv').onclick=e=>{const b=e.target.closest('[data-l]');if(b){dictLv=+b.dataset.l;dictQ='';vDict()}};
 $('#dl').onclick=e=>{const b=e.target.closest('[data-g]');if(b){sfx.tap();go('gd',+b.dataset.g)}};
 const pr=$('#dpr');if(pr)pr.onclick=()=>startQuiz('grammar',{lv:dictLv})}
function vGd(i){const p=P(),g=D.GD[i];if(!p.gdSeen[i]){p.gdSeen[i]=1;mission('gd',1);addXp(p,5);save()}
 const same=D.GD.map((x,j)=>[x,j]).filter(([x])=>x[0]===g[0]);const k=same.findIndex(([,j])=>j===i);const prev=same[k-1],nx=same[k+1];
 $('#view').innerHTML=`<div class="wrap"><button class="btn w" id="gb">← ${T('もどる','फर्कने','Back')}</button>
 <div class="card" style="margin-top:12px"><span class="pill" style="padding:3px 10px">N${g[0]}</span><h1 style="margin:10px 0 4px">${esc(g[1])}</h1>
 <p><b>${T('せつぞく','जोड्ने तरिका','Form')}</b>: <span style="font-size:18px">${esc(g[2])}</span></p>
 <p style="font-size:18px">${esc(g[3])}</p><p class="ne" style="font-size:19px;font-weight:600">${esc(g[4])}</p><p class="en" style="font-size:17px">${esc(g[5])}</p>
 <div class="ex"><div style="display:flex;gap:10px;align-items:flex-start"><button class="play" data-say="${esc(g[6])}">▶</button><div><div class="jp">${rb(g[6])}</div><div class="ne">${esc(g[7])}</div><div class="en mut">${esc(g[8])}</div></div></div></div>
 ${g[9]?`<div class="tip">${im('1f1f3-1f1f5')} <b>${NE('नेपालीका लागि','For Nepali speakers')}</b><p class="ne" style="margin:4px 0 0">${esc(g[9])}</p></div>`:''}
 <label style="display:flex;gap:6px;align-items:center;font-weight:600;margin-top:10px"><input type="checkbox" id="furi" ${document.body.classList.contains('nofuri')?'':'checked'}> ふりがな</label></div>
 <div style="display:flex;gap:10px;margin-top:14px">${prev?`<button class="btn w" data-go="${prev[1]}" style="flex:1">← ${esc(prev[0][1])}</button>`:''}${nx?`<button class="btn" data-go="${nx[1]}" style="flex:1">${esc(nx[0][1])} →</button>`:''}</div>
 <p style="margin-top:12px"><button class="btn g full" id="gq">${im('1f9e9','')} N${g[0]} ${T('れんしゅう','अभ्यास','Practice')}</button></p></div>`;
 $('#gb').onclick=()=>go('dict');$('#gq').onclick=()=>startQuiz('grammar',{lv:g[0]});
 $('#view').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go('gd',+b.dataset.go));
 $('#view').querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
 $('#furi').onchange=e=>document.body.classList.toggle('nofuri',!e.target.checked);setTimeout(()=>say(g[6]),250)}

/* ---------- reading ---------- */
function vRead(){const p=P();$('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4d6','')} ${T('ちょうぶん どっかい','लामो पाठ पढाइ','Reading')}</h1>
 <p class="mut">${NE('पढेर प्रश्नको उत्तर दिनुहोस्। ज्याक्मारुको आवाजमा सुन्न पनि सकिन्छ।','Read and answer. You can also listen to the whole passage.')}</p>
 <div class="gl">${D.R.map((r,i)=>{const u=unlocked(p,r[0]);return`<button class="gi" data-r="${i}" ${u?'':'disabled style="opacity:.5"'}><span class="lvb">N${r[0]}</span><span><b>${rb(r[1]).replace(/<rt>[^<]*<\/rt>/g,'')}</b><span class="sub">${u?(p.readDone[i]?'✅ '+p.readDone[i]+'/'+r[5].length:NE('नयाँ','New')):'🔒'}</span></span>${im('1f4dc','')}</button>`}).join('')}</div></div>`;
 bindTop();$('#view').querySelector('.gl').onclick=e=>{const b=e.target.closest('[data-r]');if(b&&!b.disabled)go('reader',+b.dataset.r)}}
function vReader(i){const p=P(),r=D.R[i];const ans={};
 $('#view').innerHTML=`<div class="wrap"><button class="btn w" id="rb">← ${T('もどる','फर्कने','Back')}</button>
 <h1 style="margin:12px 0">${rb(r[1])}</h1><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" id="rplay">▶ ${T('ぜんぶ きく','पूरै सुन्ने','Listen')}</button><label style="display:flex;gap:6px;align-items:center;font-weight:900"><input type="checkbox" id="furi" ${document.body.classList.contains('nofuri')?'':'checked'}> ふりがな</label></div>
 <div class="passage" style="margin-top:12px">${rb(r[2])}</div>
 <div id="rq">${r[5].map((q,k)=>{const ch=shuffle(q[1]);return`<div class="card" style="margin-top:12px"><b style="font-size:18px">Q${k+1}. ${rb(q[0])}</b><div class="gl">${ch.map(c=>`<button class="ch" style="font-size:17px;min-height:54px" data-q="${k}" data-c="${esc(c)}">${rb(c)}</button>`).join('')}</div></div>`}).join('')}</div>
 <details class="card" style="margin-top:12px" id="trd"><summary>${T('やく','अनुवाद','Translation')}</summary><div class="tr ne">${esc(r[3])}</div><div class="tr en">${esc(r[4])}</div></details></div>`;
 $('#rb').onclick=()=>go('read');$('#rplay').onclick=()=>playKey('R'+i).then(ok=>{if(!ok)ttsFallback(rd(r[2]))});
 $('#furi').onchange=e=>document.body.classList.toggle('nofuri',!e.target.checked);
 $('#rq').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const k=+b.dataset.q;if(ans[k]!==undefined)return;const ok=b.dataset.c===r[5][k][1][0];ans[k]=ok;
  b.parentNode.querySelectorAll('[data-q]').forEach(x=>{x.disabled=true;if(x.dataset.c===r[5][k][1][0])x.classList.add('ok')});if(!ok)b.classList.add('ng');
  const[x,y]=ctr(b);logAns(p,'r',ok);if(ok){sfx.ok(2);burst(x,y,40);voice('ok');floatTxt('+30 XP',x,y)}else{sfx.ng();voice('ng');shake()}
  if(Object.keys(ans).length===r[5].length){const n=Object.values(ans).filter(Boolean).length;const xp=n*30;const lvup=addXp(p,xp);p.coins+=n*10;p.readDone[i]=Math.max(p.readDone[i]||0,n);mission('read',1);checkBadges(p);save();$('#trd').open=true;
   toast(`${n}/${r[5].length} せいかい！ +${xp} XP +${n*10}`,'1f4d6');if(n===r[5].length){confetti(120);sfx.win();voice('win')}if(lvup)setTimeout(()=>lvUp(lvOf(p.xp)),900)}else save()}}

/* ---------- game hub ---------- */
const COST={gacha:100,catch:30,mem:20,slot:20};
function vGame(){const p=P();
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<div class="masc-row">${masc('h')}<div class="bubble">${T('コインで あそぶのだ！','कोइनले खेलौं!','Play with your coins!')}</div></div>
 <div class="games" id="games">
  <button class="game" data-g="gacha" style="background:linear-gradient(160deg,#ff5fa8,#8f5bff);grid-column:1/-1;min-height:170px">${im('1f3b0','')}<b>${T('ヤクまるガチャ','ग्याचा','Gacha')}</b><span class="sub" style="color:#fff">${NE('दुर्लभ साथी जम्मा गर्नुहोस्! SSR 3%','Collect rare buddies! SSR 3%')}</span><span class="cost">${im('1fa99','')}${COST.gacha} / ${im('1f39f','')}1</span></button>
  <button class="game" data-g="gacha10" style="background:linear-gradient(160deg,#ffc82e,#ff4757)">${im('1f48e','')}<b>10れん</b><span class="sub" style="color:#fff">${NE('SR पक्का!','SR guaranteed!')}</span><span class="cost">${im('1fa99','')}900</span></button>
  <button class="game" data-g="catch" style="background:linear-gradient(160deg,#2f6bff,#00a6b8)">${im('1f680','')}<b>${T('ことばキャッチ','शब्द समात्ने','Word catch')}</b><span class="cost">${im('1fa99','')}${COST.catch}</span></button>
  <button class="game" data-g="mem" style="background:linear-gradient(160deg,#1fc46b,#0f8a48)">${im('1f0cf','')}<b>${T('しんけいすいじゃく','जोडी मिलाउने','Memory')}</b><span class="cost">${im('1fa99','')}${COST.mem}</span></button>
  <button class="game" data-g="slot" style="background:linear-gradient(160deg,#ff8a1f,#ff4757)">${im('1f3b2','')}<b>${T('クイズスロット','क्विज स्लट','Quiz slot')}</b><span class="cost">${im('1fa99','')}${COST.slot}</span></button>
 </div>
 <h2>${im('1f6e1','')} ${T('ショップ','पसल','Shop')}</h2>
 <div class="games"><button class="game" data-g="boost" style="background:linear-gradient(160deg,#8f5bff,#22184a)">${im('1f680','')}<b>XP×2 15ふん</b><span class="cost">${im('1fa99','')}150</span></button>
  <button class="game" data-g="freeze" style="background:linear-gradient(160deg,#00a6b8,#2f6bff)">${im('1f9ea','')}<b>${T('ストリーク まもり','लगातार जोगाउने','Streak freeze')}</b><span class="sub" style="color:#fff">×${p.freeze}</span><span class="cost">${im('1fa99','')}150</span></button></div>
 <p style="margin-top:14px"><button class="btn w full" id="dexb">${im('1f4d6','')} ${T('ずかん','सङ्ग्रह','Collection')} ${Object.keys(p.coll).length}/${D.CHARS.length}</button></p></div>`;
 bindTop();$('#dexb').onclick=()=>go('dex');
 $('#games').parentNode.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;sfx.tap();
  if(g==='gacha'){if(p.tickets>0)p.tickets--;else if(!pay(COST.gacha))return;save();gacha(1)}
  else if(g==='gacha10'){if(!pay(900))return;gacha(10)}
  else if(g==='boost'){if(!pay(150))return;p.boostUntil=Math.max(NOW(),p.boostUntil)+15*60000;save();bigText('XP ×2!','#8f5bff');sfx.win();go('game')}
  else if(g==='freeze'){if(!pay(150))return;p.freeze++;save();sfx.coin();go('game')}
  else{if(!pay(COST[g]))return;p.minis++;mission('mini',1);({catch:gCatch,mem:gMem,slot:gSlot})[g]()}})}
function pay(c){const p=P();if(p.coins<c){toast(`コインが たりない… <span class="sub">${NE('कोइन पुगेन। क्विज खेल्नुहोस्!','Not enough coins. Play a quiz!')}</span>`,'1fa99');sfx.ng();return false}p.coins-=c;save();return true}

/* gacha */
const RATE=[['SSR',.03],['SR',.12],['R',.3],['N',1]];
const RCOL={N:'#8a8aa8',R:'#2f6bff',SR:'#b04bff',SSR:'#ff4fa0'};
function roll(minR){let r=Math.random(),rar='N';for(const[k,v]of RATE){if(r<v){rar=k;break}r-=v}if(minR==='SR'&&(rar==='N'||rar==='R'))rar='SR';return pick(D.CHARS.filter(c=>c[4]===rar))}
function gacha(n){const p=P();const res=[];for(let i=0;i<n;i++)res.push(roll(n===10&&i===9?'SR':null));
 let bonus=0;res.forEach(c=>{const had=p.coll[c[0]]||0;p.coll[c[0]]=had+1;if(had)bonus+={N:5,R:15,SR:50,SSR:200}[c[4]]});p.coins+=bonus;p.pulls+=n;checkBadges(p);save();
 const best=res.slice().sort((a,b)=>'SSR SR R N'.split(' ').indexOf(a[4])-'SSR SR R N'.split(' ').indexOf(b[4]))[0];
 voice('gacha');const o=ov(`<div class="modal" style="padding:14px"><div class="reveal" id="rv" style="background:radial-gradient(circle,#4a3a9a,#22184a)"><div style="position:relative;display:grid;justify-items:center;gap:8px">${im('1f381','big')}<b style="font-size:22px">${NE('के निस्कन्छ?','What will it be?')}</b></div></div></div>`);
 const rv=o.querySelector('#rv');const gift=rv.querySelector('img');gift.style.animation='wob .25s infinite';sfx.spin();
 setTimeout(()=>{const R=best[4];const ssr=R==='SSR',sr=R==='SR';
  rv.style.background=ssr?'linear-gradient(135deg,#ff4757,#ffc82e,#1fc46b,#2f6bff,#8f5bff)':`radial-gradient(circle,${RCOL[R]},#22184a)`;if(ssr){rv.style.backgroundSize='300% 300%';rv.style.animation='rain 2s linear infinite'}
  flash(ssr?'#ffe14d':sr?'#e0b0ff':'#fff');if(ssr||sr){shake();sfx.rare();voice(ssr?'ssr':'sr');bigText(R+'!!',ssr?'#ffc82e':'#d79bff');confetti(ssr?260:120)}else sfx.win();
  rv.innerHTML=`<div class="rays"></div><div style="position:relative;display:grid;justify-items:center;gap:6px"><div class="rar">${R}</div><img class="big" src="${IMG(best[0])}" alt=""><b style="font-size:26px">${esc(best[1])}</b><span class="sub" style="color:#fff">${NE(esc(best[2]),esc(best[3]))}</span>
   ${n>1?`<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;background:rgba(255,255,255,.2);border-radius:14px;padding:6px">${res.map(c=>`<div style="position:relative"><img src="${IMG(c[0])}" style="width:44px;height:44px"><span class="r R-${c[4]}" style="position:absolute;left:0;top:0;font-size:9px;border-radius:4px;padding:0 3px;color:#fff">${c[4]}</span></div>`).join('')}</div>`:''}
   ${bonus?`<b>${NE('दोहोरिएकोले','Duplicate bonus')} +${bonus} ${im('1fa99')}</b>`:'<b>NEW!</b>'}</div>`;
  const ok=document.createElement('div');ok.style.cssText='display:flex;gap:8px;margin-top:12px';ok.innerHTML=`<button class="btn p" id="again" style="flex:1">${T('もういっかい','फेरि','Again')}</button><button class="btn w" id="gok" style="flex:1">OK</button>`;o.querySelector('.modal').appendChild(ok);
  o.querySelector('#gok').onclick=()=>{o.remove();go('game')};o.querySelector('#again').onclick=()=>{o.remove();const pp=P();if(pp.tickets>0)pp.tickets--;else if(!pay(COST.gacha))return go('game');save();gacha(1)}},1500)}
function vDex(){const p=P();$('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4d6','')} ${T('ずかん','सङ्ग्रह','Collection')}</h1><p class="mut">${NE('थिचेर आफ्नो अवतार बनाउनुहोस्','Tap to set as your avatar')}</p>
 <div class="dex" id="dex">${D.CHARS.map(c=>{const own=p.coll[c[0]];return`<button class="${own?'':'no'}${p.avatar===c[0]?' cur':''}" data-c="${c[0]}" ${own?'':'disabled'}><span class="r R-${c[4]}">${c[4]}</span>${im(c[0],'')}<small>${own?esc(c[1])+' ×'+own:'？？？'}</small></button>`}).join('')}</div>
 <p style="margin-top:14px"><button class="btn p full" id="tog">${im('1f3b0','')} ${T('ガチャへ','ग्याचा','To gacha')}</button></p></div>`;
 bindTop();$('#tog').onclick=()=>go('game');$('#dex').onclick=e=>{const b=e.target.closest('[data-c]');if(!b||b.disabled)return;p.avatar=b.dataset.c;save();sfx.coin();const[x,y]=ctr(b);burst(x,y,40);vDex()}}

/* mini games */
function gameShell(title,body){$('#nav').hidden=true;$('#view').innerHTML=`<div class="wrap"><div class="topbar"><button class="x" id="gx">✕</button><h2 style="margin:0;flex:1">${title}</h2><span class="pill" id="gs">0</span><span class="pill" id="gt"></span></div>${body}</div>`;$('#gx').onclick=()=>{gStop();go('game')}}
let gTimer=null,gSpawn=null;function gStop(){clearInterval(gTimer);clearInterval(gSpawn);gTimer=gSpawn=null}
function gEnd(score,coins,xp){gStop();const p=P();p.coins+=coins;const lvup=addXp(p,xp);save();
 const o=ov(`<div class="modal">${masc('h')}<h1>${T('おわり！','सकियो!','Finished!')}</h1><p class="rank" style="font-size:80px">${score}</p><p style="font-size:22px;font-weight:900">${im('1fa99')} +${coins} · +${xp} XP</p><button class="btn g full" id="ge">OK</button></div>`);
 sfx.win();confetti(100);voice('win');o.querySelector('#ge').onclick=()=>{o.remove();go('game');if(lvup)lvUp(lvOf(p.xp))}}
function gCatch(){const p=P();const pool=ITEMS.filter(x=>x.kind==='v'&&x.lv>=p.sel);let score=0,time=30,target=null;
 gameShell(T('ことばキャッチ','शब्द समात्ने','Word catch'),`<div class="card" style="text-align:center;margin-bottom:10px"><span class="mut">${NE('यो अर्थको जापानी शब्द थिच्नुहोस्!','Tap the Japanese word with this meaning!')}</span><div id="tg" style="font-size:28px;font-weight:900"></div></div><div class="arena" id="ar"></div>`);
 const newT=()=>{target=pick(pool);$('#tg').innerHTML=NE(esc(target.ne),esc(target.en))};newT();
 const ar=$('#ar');const spawn=()=>{const opts=[target,...others('v',target.lv,'ka',target.ka,2)];const x=Math.random()<.45?target:pick(opts);const b=document.createElement('button');b.className='fall';b.textContent=x.ka;b.dataset.k=x.ka;b.style.left=(5+Math.random()*60)+'%';b.style.animationDuration=(4+Math.random()*2.5-Math.min(score,20)*.08)+'s';b.onanimationend=()=>b.remove();ar.appendChild(b)};
 ar.onclick=e=>{const b=e.target.closest('.fall');if(!b)return;const[x,y]=ctr(b);if(b.dataset.k===target.ka){score++;$('#gs').textContent=score;sfx.ok(score);burst(x,y,30);floatTxt('+1',x,y);say(target.ka);b.remove();newT()}else{time=Math.max(0,time-3);sfx.ng();shake();b.remove()}};
 $('#gt').textContent=time+'s';gSpawn=setInterval(spawn,800);spawn();gTimer=setInterval(()=>{time--;$('#gt').textContent=time+'s';if(time<=0)gEnd(score,score*4,score*3)},1000)}
function gMem(){const p=P();const its=shuffle(ITEMS.filter(x=>x.kind==='v'&&x.lv>=p.sel)).slice(0,6);let cards=shuffle(its.flatMap((x,i)=>[{i,t:x.ka},{i,t:x.ne,n:1}]));let open=[],done=0,time=0,miss=0;
 gameShell(T('しんけいすいじゃく','जोडी मिलाउने','Memory'),`<p class="mut">${NE('जापानी शब्द र नेपाली अर्थको जोडी मिलाउनुहोस्','Match each Japanese word with its Nepali meaning')}</p><div class="mem" id="mm">${cards.map((c,k)=>`<button class="mc${c.n?' ne':''}" data-k="${k}">${esc(c.t)}</button>`).join('')}</div>`);
 gTimer=setInterval(()=>{time++;$('#gt').textContent=time+'s'},1000);
 $('#mm').onclick=e=>{const b=e.target.closest('.mc');if(!b||b.classList.contains('open')||b.classList.contains('done')||open.length===2)return;b.classList.add('open');sfx.tap();const c=cards[+b.dataset.k];if(!c.n)say(c.t);open.push(b);
  if(open.length===2){const[a,bb]=open.map(x=>cards[+x.dataset.k]);if(a.i===bb.i&&a!==bb){open.forEach(x=>{x.classList.add('done');const[px,py]=ctr(x);burst(px,py,25)});sfx.ok(++done);open=[];$('#gs').textContent=done;if(done===6){const sc=Math.max(10,100-time-miss*3);gEnd(sc,Math.round(sc/2),sc)}}
  else{miss++;setTimeout(()=>{open.forEach(x=>x.classList.remove('open'));open=[]},800);sfx.ng()}}}}
const SLOTS=['1f48e','1f525','2b50','1f338','1fa99','1f3c6','1fadb'];
function gSlot(){const p=P();const it=pick(ITEMS.filter(x=>x.kind==='v'&&x.lv===p.sel));const q=prep(it,'place');
 gameShell(T('クイズスロット','क्विज स्लट','Quiz slot'),`<div class="card" style="text-align:center"><p class="mut">${NE('सही भए स्लट घुम्छ!','Answer correctly to spin!')}</p>${q.html}</div><div class="chs" id="sq" style="margin-top:12px">${q.ch.map((c,i)=>`<button class="ch" data-i="${i}">${c.html}</button>`).join('')}</div><div class="reels" id="reels">${[0,1,2].map(()=>`<div class="reel"><div>${SLOTS.map(s=>im(s,'')).join('')}</div></div>`).join('')}</div><p id="sm" style="text-align:center;font-size:24px;font-weight:900"></p>`);
 $('#gt').textContent='';$('#sq').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled)return;const ok=q.ch[+b.dataset.i].key===q.ans;document.querySelectorAll('#sq .ch').forEach(x=>{x.disabled=true;if(q.ch[+x.dataset.i].key===q.ans)x.classList.add('ok')});
  if(!ok){b.classList.add('ng');sfx.ng();$('#sm').innerHTML=NE('गलत… स्लट घुमेन','Wrong... no spin');setTimeout(()=>go('game'),1600);return}
  sfx.ok(3);sfx.spin();const r=Math.random();let res;if(r<.06){const s=Math.random()*SLOTS.length|0;res=[s,s,s]}else if(r<.36){const s=Math.random()*SLOTS.length|0;res=[s,s,(s+1+(Math.random()*6|0))%SLOTS.length]}else{res=shuffle(SLOTS.map((_,i)=>i)).slice(0,3)}
  document.querySelectorAll('.reel>div').forEach((d,i)=>{d.style.transitionDuration=(1.2+i*.5)+'s';d.style.transform=`translateY(-${res[i]*92}px)`});
  setTimeout(()=>{const three=res[0]===res[1]&&res[1]===res[2],two=!three&&(res[0]===res[1]||res[1]===res[2]||res[0]===res[2]);const c=three?(SLOTS[res[0]]==='1fadb'?1000:300):two?40:8;
   p.coins+=c;addXp(p,10);save();$('#sm').innerHTML=(three?'JACKPOT!! ':two?'WIN! ':'')+`+${c} ${im('1fa99')}`;if(three){voice('jackpot');sfx.rare();confetti(240);flash('#ffd52e');bigText('JACKPOT!','#ffc82e')}else{sfx.coin();if(two){confetti(60);voice('ok')}}
   const bb=document.createElement('p');bb.innerHTML=`<button class="btn p full">${T('もういっかい','फेरि','Again')} ${im('1fa99')}${COST.slot}</button>`;$('#sm').after(bb);bb.firstChild.onclick=()=>{if(pay(COST.slot)){p.minis++;gSlot()}}},2400)}}

/* ---------- records ---------- */
function vRec(){const p=P();const days=Object.keys(p.log).sort();const tot=days.reduce((a,d)=>{const l=p.log[d];a.xp+=l.xp;a.ok+=l.ok;a.ng+=l.ng;a.sec+=l.sec;return a},{xp:0,ok:0,ng:0,sec:0});
 const acc=tot.ok+tot.ng?Math.round(tot.ok/(tot.ok+tot.ng)*100):0;
 const heat=[];const today=new Date();today.setHours(12,0,0,0);const st0=new Date(today);st0.setDate(st0.getDate()-34);const pad=(st0.getDay()+6)%7;for(let i=0;i<pad;i++)heat.push(null);for(let i=0;i<35;i++){const d=new Date(st0);d.setDate(st0.getDate()+i);heat.push(d)}
 const mx=Math.max(50,...days.map(d=>p.log[d].xp));const col=x=>x<=0?'#f3ecd9':`color-mix(in srgb,#ff8a1f ${Math.round(25+x/mx*75)}%,#fff3c4)`;
 const last14=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);const k=dk(d);return[d,(p.log[k]||{}).xp||0]});const m14=Math.max(10,...last14.map(a=>a[1]));
 const MN={vocab:'ことば',kanji:'かんじ',grammar:'ぶんぽう',order:'ならべる',listen:'きく',review:'にがて',boss:'ボス'};
 $('#view').innerHTML=`<div class="wrap">${topbar(p)}<h1>${im('1f4c8','')} ${T('がくしゅう きろく','अध्ययन रेकर्ड','Study records')}</h1>
 <div class="kv" style="margin-top:12px"><div>${NE('जम्मा XP','Total XP')}<b>${p.xp}</b></div><div>${NE('पढेका दिन','Study days')}<b>${days.length}</b></div><div>${NE('उत्तर','Answers')}<b>${tot.ok+tot.ng}</b></div><div>${NE('शुद्धता','Accuracy')}<b>${acc}%</b></div><div>${NE('समय','Time')}<b>${Math.round(tot.sec/60)}<small>ふん</small></b></div><div>${NE('लगातार','Streak')}<b>${streakNow(p)}</b></div></div>
 <h2>${T('カレンダー','क्यालेन्डर','Calendar')}</h2><div class="card"><div class="heat">${['月','火','水','木','金','土','日'].map(w=>`<div style="background:none;font-size:12px;font-weight:900">${w}</div>`).join('')}${heat.map(d=>{if(!d)return'<div style="background:none"></div>';const x=(p.log[dk(d)]||{}).xp||0;return`<div title="${dk(d)}: ${x}XP" style="background:${col(x)};${dk(d)===dk(new Date())?'outline:3px solid var(--pink)':''}">${d.getDate()}</div>`}).join('')}</div></div>
 <h2>${T('さいきん 14にち','पछिल्लो १४ दिन','Last 14 days')} (XP)</h2><div class="card" style="padding-bottom:30px"><div class="bars">${last14.map(([d,x])=>`<div style="height:${x/m14*100}%" title="${x}"><span>${d.getDate()}</span></div>`).join('')}</div></div>
 <h2>${T('レベルべつ マスター','तहअनुसार','Mastery by level')}</h2><div class="card">${LV.map(l=>{const m=Math.round(mastery(p,l)*100);return`<div style="display:grid;grid-template-columns:44px minmax(0,1fr) 48px;gap:8px;align-items:center;margin:6px 0"><b>N${l}</b><div class="xpbar"><b style="width:${m}%"></b></div><b style="text-align:right">${m}%</b></div>`}).join('')}</div>
 <h2>${T('ぶんや べつ せいかいりつ','विषयअनुसार शुद्धता','Accuracy by type')}</h2><div class="card">${Object.keys(KIND_NAME).map(k=>{const t=p.typ[k]||[0,0];const a=t[0]+t[1]?Math.round(t[0]/(t[0]+t[1])*100):0;return`<div style="display:grid;grid-template-columns:minmax(0,120px) minmax(0,1fr) 90px;gap:8px;align-items:center;margin:6px 0"><span><b>${KIND_NAME[k][0]}</b><span class="sub">${NE(KIND_NAME[k][1],KIND_NAME[k][2])}</span></span><div class="minibar" style="height:14px"><b style="width:${a}%"></b></div><span style="text-align:right;font-variant-numeric:tabular-nums">${a}% <small class="mut">(${t[0]+t[1]})</small></span></div>`}).join('')}</div>
 <h2>${T('さいきんの きろく','हालका सत्र','Recent sessions')}</h2><div class="card">${p.hist.slice(0,15).map(h=>{const d=new Date(h.t);return`<div class="hr"><span>${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} · N${h.lv} ${MN[h.m]||h.m}</span><b>${h.ok}/${h.n} · +${h.xp}XP</b></div>`}).join('')||'<p class="mut">—</p>'}</div>
 <h2>${T('せってい・データ','सेटिङ / डाटा','Settings / data')}</h2><div class="card">
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn w" id="snd">${DB.snd?'🔊':'🔇'} ${T('こうかおん','आवाज','Sound')}</button><button class="btn w" id="vce">${DB.voice?'🗣':'🔇'} ${T('ボイス','भ्वाइस','Voice')}</button></div>
 <p class="note" style="margin-top:12px">${NE('प्रगति यही फोन/ब्राउजरमा सेभ हुन्छ। फोन बदल्दा तलको कोड कपि गरेर नयाँ फोनमा टाँस्नुहोस्।','Progress is saved in this phone/browser. To move it, copy the code below into the new phone.')}</p>
 <textarea class="input" id="expt" rows="3" readonly></textarea><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="expb">${T('コピー','कपि','Copy')}</button><button class="btn" id="rept">${T('きろくを コピー','रेकर्ड कपि','Copy report')}</button><button class="btn w" id="swb">${T('ユーザー きりかえ','प्रयोगकर्ता बदल्ने','Switch user')}</button><button class="btn r" id="delb">${T('けす','मेटाउने','Delete')}</button></div><p id="expm" class="mut"></p>
 <p class="note">VOICEVOX:ずんだもん · Images: Microsoft Fluent Emoji (MIT) · ${BR.name?esc(BR.name):''}</p></div></div>`;
 bindTop();
 $('#snd').onclick=()=>{DB.snd=!DB.snd;save();vRec()};$('#vce').onclick=()=>{DB.voice=!DB.voice;save();vRec()};$('#swb').onclick=()=>go('prof');
 const cp=(s,msg)=>{$('#expt').value=s;$('#expt').select();try{navigator.clipboard.writeText(s).then(()=>$('#expm').textContent=msg,()=>$('#expm').textContent='↑ コピーしてね / कपि गर्नुहोस्')}catch(e){$('#expm').textContent='↑ コピーしてね'}};
 $('#expb').onclick=()=>cp(btoa(unescape(encodeURIComponent(JSON.stringify(p)))),'コピーしました / कपि भयो / Copied');
 $('#rept').onclick=()=>cp(`【にほんごヤトラ】${p.name}\nLv.${lvOf(p.xp)} / ${p.xp}XP / ${days.length}日 / せいかいりつ ${acc}% / ${Math.round(tot.sec/60)}分\n`+LV.map(l=>`N${l}: ${Math.round(mastery(p,l)*100)}%`).join(' / ')+'\n'+days.slice(-14).map(d=>`${d} ${p.log[d].xp}XP ${p.log[d].ok}/${p.log[d].ok+p.log[d].ng}`).join('\n'),'コピーしました / Copied');
 let arm=false;$('#delb').onclick=()=>{if(!arm){arm=true;$('#delb').innerHTML=T('ほんとうに？','पक्का? फेरि थिच्नुहोस्','Sure? Tap again');setTimeout(()=>{arm=false},4000);return}DB.profiles=DB.profiles.filter(x=>x.id!==DB.cur);DB.cur=null;save();go('prof')}}

/* ---------- boot ---------- */
function boot(){if(P())enterHome();else go('prof')}
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
document.addEventListener('pointerdown',()=>ac(),{once:true});
splash();
})();
