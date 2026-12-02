// 音声クリップ一覧を作る（app.js の kk() と同じ正規化）
const D=require('../data.js');
const rd=s=>String(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'$2');
const kk=s=>rd(s).replace(/（[^）]*）/g,'').replace(/[\s　＿]/g,'').replace(/[「」]/g,'');
const out={w:new Map(),s:new Map(),v:new Map(),r:new Map()};
const add=(c,t)=>{const k=kk(t);if(k)out[c].set(k,k)};
D.V.forEach(v=>add('w',v[1]));D.K.forEach(v=>add('w',v[1]));D.PR.forEach(p=>{add('w',p[0]);add('w',p[1])});D.KANA.forEach(k=>add('w',k[0]));
D.G.forEach(g=>add('s',g[1].replace('＿＿',g[2][0])));
D.GD.forEach(g=>add('s',g[6]));
D.O.forEach(o=>add('s',o[1]==='c'?o[4].join(''):o[4]+o[5].join('')+o[6]));
D.R.forEach((r,i)=>{out.r.set('R'+i,kk(r[2]));r[5].forEach(q=>add('s',q[0]))});
Object.values(D.VOICE).flat().forEach(t=>add('v',t));
add('v','にほんごヤトラ');add('v','ようこそなのだ！ぼくはヤクまる。いっしょにやまのてっぺんをめざすのだ！');
const res={};for(const c in out)res[c]=[...out[c]].map(([k,t])=>({k,t}));
require('fs').writeFileSync('clips.json',JSON.stringify(res));
console.log(Object.entries(res).map(([c,a])=>c+':'+a.length).join(' '));
