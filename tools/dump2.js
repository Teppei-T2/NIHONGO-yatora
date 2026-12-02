const D=require('../data.js');
const rd=s=>String(s).replace(/\{([^|}]+)\|([^}]+)\}/g,'$2');
const kk=s=>rd(s).replace(/（[^）]*）/g,'').replace(/[\s　＿【】]/g,'').replace(/[「」]/g,'');
const x=[];D.PARA.forEach(p=>x.push(kk(p[1])));D.CTX.forEach(c=>x.push(kk(c[1].replace('＿＿',c[2][0]))));
const L=D.L.map((l,i)=>({i,type:l[1],lines:l[2],ch:l[3]}));
require('fs').writeFileSync('clips2.json',JSON.stringify({x:[...new Set(x)],L}));console.log(x.length,L.length);
