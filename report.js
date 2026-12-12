/* 学習きろくを 組合に おくる（v5.40〜）
   - 送り先は 組合の Google スプレッドシート（Apps Script のウェブアプリ）。見られるのは シートの持ち主だけ。
   - 送るのは まとめだけ：なまえ・レベル・セクションべつの できた わりあい・もぎしけんの てんと日付・さいごに 学習した日・7日間の 学習日数/時間/正答率。
     1問ごとの こたえ・端末の 情報・位置などは 送らない。
   - RPT_URL が 空のあいだは 何もしない（お知らせも 出さない）。
   - 実習生は「きろく」画面で とめられる（DB.rptOff）。はじめに 1回だけ お知らせを 出す（DB.rptAsk）。 */
(function(){
const RPT_URL='';            /* ← Apps Script の ウェブアプリの URL（https://script.google.com/macros/s/…/exec）を ここに入れる */
const TAG='yatora1';
const APPV='5.48';
const Y=window.YT;if(!Y||!Y.db)return;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LASTK='yatra-rpt-last';
const SEC={v:'v',k:'k',g:'g',o:'o',x:'x',r:'r',l:'l',p:'p'};
function dev(){const D=Y.db();if(!D.rptDev){D.rptDev='d'+Date.now().toString(36)+(Math.random()*1e6|0).toString(36);Y.save()}return D.rptDev}
function dk(t){const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
/* セクションべつ・レベルべつの 習熟度（b>=2 の わりあい、%）と ひとつでも 正解した わりあい */
function mast(p){const out={};const add=(lv,sec,s)=>{const L=out[lv]||(out[lv]={});const c=L[sec]||(L[sec]=[0,0,0]);c[0]++;if(s){c[2]++;if((s.b||0)>=2)c[1]++}};
 Y.items().forEach(x=>{if(!SEC[x.kind])return;add(x.lv,x.kind,p.stats[x.id])});
 Y.kitems().forEach(x=>add(x.lv,'k'+x.kind,p.stats[x.id]));
 /* どっかい（長文）は p.readDone[i]＝ その文章で いちばん よく できた 問題数 */
 const R=(window.DATA&&window.DATA.R)||[],rd={};R.forEach((x,i)=>{const n=(x[5]||[]).length;if(!n)return;const c=rd[x[0]]||(rd[x[0]]=[0,0,0]);c[0]+=n;const d=(p.readDone||{})[i];if(d){c[1]+=Math.min(d,n);c[2]++}});
 for(const lv in rd){const L=out[lv]||(out[lv]={});L.r=rd[lv]}
 const res={};for(const lv in out){const L=out[lv];let n=0,m=0,any=0;const r={};for(const sec in L){const c=L[sec];r[sec]=Math.round(100*c[1]/c[0]);n+=c[0];m+=c[1];any+=c[2]}if(!any)continue;r.all=Math.round(100*m/n);res[lv]=r}return res}
function payload(p){const t=Date.now();let d7=0,s7=0,ok7=0,ng7=0,d30=0;const days=Object.keys(p.log||{});
 for(let i=0;i<30;i++){const l=(p.log||{})[dk(t-i*864e5)];if(!l||!(l.ok+l.ng+l.xp))continue;d30++;if(i<7){d7++;s7+=l.sec||0;ok7+=l.ok||0;ng7+=l.ng||0}}
 let u7=0,u30=0,ud30=0,s30=0;const U=p.use||{};for(let i=0;i<30;i++){const k=dk(t-i*864e5),v=U[k]||0,l=(p.log||{})[k];if(v){u30+=v;ud30++;if(i<7)u7+=v}if(l)s30+=l.sec||0}
 return{k:TAG,v:APPV,dev:dev(),pid:String(p.id).slice(0,40),name:String(p.name||'').slice(0,30),rname:String(p.rname||'').slice(0,40),
  sel:p.sel,open:p.start,xp:p.xp|0,lvl:Y.lvOf(p.xp||0),streak:Y.streakNow(p),last:p.lastDay||'',first:days.sort()[0]||'',
  d7,d30,min7:Math.round(s7/60),min30:Math.round(s30/60),u7:Math.round(u7/60),u30:Math.round(u30/60),ud30,ustart:Object.keys(U).sort()[0]||'',ok7,ng7,mast:mast(p),
  moshi:(p.moshi||[]).slice(0,20).map(m=>({t:m.t,lv:m.lv,g:m.g|0,r:m.r|0,l:m.l|0,pass:!!m.pass}))}}
function sendOne(body){try{if(navigator.sendBeacon&&navigator.sendBeacon(RPT_URL,new Blob([body],{type:'text/plain;charset=utf-8'})))return true}catch(e){}
 try{fetch(RPT_URL,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body});return true}catch(e){return false}}
let busy=false;
function sync(force){if(!RPT_URL||busy)return;const D=Y.db();if(D.rptOff||!D.rptAsk||!navigator.onLine)return;busy=true;
 try{let last={};try{last=JSON.parse(localStorage.getItem(LASTK))||{}}catch(e){}
  (D.profiles||[]).forEach(p=>{const pl=payload(p);const h=JSON.stringify(pl);if(!force&&last[p.id]===h)return;if(sendOne(h))last[p.id]=h});
  try{localStorage.setItem(LASTK,JSON.stringify(last))}catch(e){}}catch(e){}busy=false}
/* はじめの お知らせ（1回だけ） */
function ask(){const D=Y.db();if(!RPT_URL||D.rptAsk||D.rptOff)return;const p=Y.P();if(!p)return;if($('#rptask'))return;
 const o=document.createElement('div');o.className='ov';o.id='rptask';
 o.innerHTML=`<div class="modal" style="text-align:left"><h2 style="margin:0 0 8px;text-align:center">📊 がくしゅうの きろくを<br>くみあいに おくります</h2>
 <p style="margin:0 0 8px;font-weight:700;line-height:1.6">この アプリの がくしゅうの きろく（なまえ・レベル・できた わりあい・もぎしけんの てん・さいごに べんきょうした 日・アプリを つかった 時間）を、プライムスタッフ<ruby>協同組合<rt>きょうどうくみあい</rt></ruby>に おくります。くみあいの せんせいが、あなたの にほんごの べんきょうを サポートするために 見ます。ほかの 人には 見せません。おくりたくない ときは「きろく」の がめんで とめられます。</p>
 <p class="ne" style="margin:0 0 6px;font-size:14px;line-height:1.5">यो एपको अध्ययन रेकर्ड (नाम, तह, सही उत्तरको प्रतिशत, नमुना परीक्षाको अंक, अन्तिम पटक पढेको मिति, एप प्रयोग गरेको समय) प्राइम स्टाफ सहकारी संघलाई पठाइन्छ। संघका शिक्षकले तपाईंको जापानी भाषाको अध्ययनमा सहयोग गर्न यो हेर्नुहुन्छ। अरू कसैलाई देखाइँदैन। पठाउन नचाहेमा "रेकर्ड" पेजबाट रोक्न सकिन्छ।</p>
 <p class="en mut" style="margin:0 0 10px;font-size:13px;line-height:1.45">Your study record (name, level, correct rate, mock exam scores, last study date, time spent in the app) is sent to Prime Staff Cooperative. Teachers there use it to support your Japanese study. It is not shown to anyone else. You can stop sending on the Record screen.</p>
 <label style="font-weight:900;font-size:14px">なまえ（ローマじ）<span class="ne" style="font-weight:500"> · नाम (रोमन अक्षरमा)</span></label>
 <input class="input" id="rptname" maxlength="40" autocomplete="name" style="width:100%;margin:4px 0 12px" value="${esc(p.rname||p.name||'')}">
 <button class="btn g" id="rptok" style="width:100%">OK</button></div>`;
 document.body.appendChild(o);
 $('#rptok').onclick=()=>{const v=($('#rptname').value||'').trim().slice(0,40);(Y.db().profiles||[]).forEach(q=>{if(q.id===p.id&&v)q.rname=v});const D2=Y.db();D2.rptAsk=Date.now();Y.save();o.remove();setTimeout(()=>sync(true),300)}}
/* 「きろく」画面の スイッチ */
function mount(){const el=$('#rptset');if(!el||!RPT_URL)return;const D=Y.db();const on=!D.rptOff;
 el.innerHTML=`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><button class="btn ${on?'g':'w'}" id="rptsw">${on?'📊 ON':'📊 OFF'} くみあいに きろくを おくる<span class="sub"><span class="ne">संघलाई रेकर्ड पठाउने</span><span class="sep"> · </span><span class="en">Send record to the cooperative</span></span></button></div>`;
 $('#rptsw').onclick=()=>{const D2=Y.db();if(D2.rptOff){D2.rptOff=false;D2.rptAsk=D2.rptAsk||Date.now();Y.save();sync(true)}else{D2.rptOff=true;Y.save()}mount()}}
/* アプリを つかった 時間（v5.48〜）: 画面が 見えていて、さいごの タッチから 2分いないの あいだだけ 15秒ごとに 数える。
   いま えらんでいる プロフィールの p.use[日付]＝秒。60日より 前は けす。端末の中だけに あり、送るのは 7日・30日の 合計だけ。 */
let lastAct=Date.now(),useTick=0;
['pointerdown','keydown','touchstart','wheel'].forEach(e=>document.addEventListener(e,()=>{lastAct=Date.now()},{passive:true,capture:true}));
function tickUse(){try{if(document.visibilityState!=='visible'||Date.now()-lastAct>120000)return;const p=Y.P();if(!p)return;const u=p.use||(p.use={});const d=dk(Date.now());u[d]=(u[d]||0)+15;
 if(++useTick%4===0){const old=dk(Date.now()-60*864e5);for(const k in u)if(k<old)delete u[k];Y.save()}}catch(e){}}
setInterval(tickUse,15000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')try{Y.save()}catch(e){}});
window.YRPT={mount,sync,ask,payload,_url:()=>RPT_URL};
if(!RPT_URL)return;
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')sync()});
window.addEventListener('pagehide',()=>sync());
setInterval(()=>sync(),180000);
setTimeout(()=>{ask();sync()},6000);
setInterval(ask,15000);
})();
