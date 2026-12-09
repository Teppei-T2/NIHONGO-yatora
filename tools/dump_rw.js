// v5.44: 読解の「ことばの いみ」用に D.R・D.V・D.K を rw_in.json に 書き出す（build_rw.py が 読む）
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(R,'index.html'),'utf8');const files=[...html.matchAll(/<script src="(data[^"]*\.js)"/g)].map(m=>m[1]);
const ctx=vm.createContext({});ctx.window=ctx;for(const f of files)vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),ctx);const D=vm.runInContext('DATA',ctx);
fs.writeFileSync(process.argv[2]||'rw_in.json',JSON.stringify({R:D.R.map(r=>[r[0],r[1],r[2]]),V:D.V.map(v=>v.slice(0,5)),K:D.K.map(v=>v.slice(0,5))}));
