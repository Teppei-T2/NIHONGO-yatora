/* ヤトラボード２（試作）の ロボ対戦。使い方: node tools/board2_sim.js board2.js 500 def.json（def.json は カード一覧 DEF を id ごとに 書き出した もの） */
const fs=require('fs'),vm=require('vm');
const arr=require(process.argv[4]||'./def.json');const D={};for(const k in arr){const c=arr[k];D[c.id]=c;}
const src=fs.readFileSync(process.argv[2],'utf8');
const ctx={window:{B2_DEF:D},document:{},Math,console,setTimeout,Promise};ctx.window.window=ctx.window;
vm.createContext(ctx);vm.runInContext(src,ctx);
const B=ctx.window.YBoard2;
(async()=>{for(const st of [1,2,3]){const N=+process.argv[3]||200;let w0=0,rs=[],bt=0,why={};for(let i=0;i<N;i++){const r=await B._sim(st);if(r.winner===0)w0++;rs.push(r.round);bt+=r.battles;why[r.why]=(why[r.why]||0)+1}
rs.sort((a,b)=>a-b);console.log('stage',st,'先手勝率',(w0/N*100).toFixed(0)+'%','R中央',rs[N>>1],'R10%',rs[Math.floor(N*.1)],'R90%',rs[Math.floor(N*.9)],'戦闘/試合',(bt/N).toFixed(1),JSON.stringify(why))}})().catch(e=>console.error(e));
