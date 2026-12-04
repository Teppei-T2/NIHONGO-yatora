// すべての教材から、まだ音声がないものの一覧を作る（app.js の kk() と同じ正規化）
const D=require('../data.js');require('../data_n4.js');require('../data_n3.js');require('../data_n5.js');require('../data_n4b.js');require('../data_kanji.js');require('../data_kanji2.js');require('../data_more.js');require('../data_n4c.js');require('../data_n4d.js');require('../data_n5b.js');require('../data_q2.js');require('../data_n4e.js');require('../data_n4f.js');require('../data_n4g.js');require('../data_n5c.js');require('../data_n4h.js');require('../data_n5d.js');require('../data_n3b.js');require('../data_n3c.js');require('../data_n3d.js');require('../data_n3e.js');require('../data_n3f.js');require('../data_n3g.js');require('../data_n3h.js');
const idx=require('../audio/index.json');
const rd=s=>String(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'$2');
const kk=s=>rd(s).replace(/（[^）]*）/g,'').replace(/[\s　＿【】]/g,'').replace(/[「」]/g,'');
const w=new Set(),s=new Set();
D.V.forEach(v=>w.add(kk(v[1])));D.K.forEach(v=>w.add(kk(v[1])));
D.G.forEach(g=>s.add(kk(g[1].replace('＿＿',g[2][0]))));D.GD.forEach(g=>s.add(kk(g[6])));
D.O.forEach(o=>s.add(kk(o[1]==='c'?o[4].join(''):o[4]+o[5].join('')+o[6])));
D.R.forEach(r=>r[5].forEach(q=>s.add(kk(q[0]))));
const k2h=x=>x.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
(D.KJ||[]).forEach(k=>{k[2].forEach(r=>w.add(kk(k2h(r))));k[3].forEach(r=>{w.add(kk(r.split('.')[0]));w.add(kk(r.replace('.','')))})});
(D.KW||[]).forEach(x=>w.add(kk(x[1])));
(D.HOMO||[]).forEach(h=>h[2].forEach(x=>s.add(kk(x[0]))));
(D.ONO||[]).forEach(o=>{w.add(kk(o[0]));s.add(kk(o[5]))});
D.PARA.forEach(p=>s.add(kk(p[1])));D.CTX.forEach(c=>s.add(kk(c[1].replace('＿＿',c[2][0]))));
const out={w:[...w].filter(k=>k&&!idx[k]),s:[...s].filter(k=>k&&!idx[k]),
 R:D.R.map((r,i)=>({k:'R'+i,t:kk(r[2])})).filter(x=>!idx[x.k]),
 L:D.L.map((l,i)=>({i,type:l[1],lines:l[2],ch:l[3]})).filter(x=>!idx['L'+x.i])};
require('fs').writeFileSync('clips23.json',JSON.stringify(out));
console.log('w',out.w.length,'s',out.s.length,'R',out.R.length,'L',out.L.length);
