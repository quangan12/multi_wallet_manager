import fs from 'node:fs/promises';
import path from 'node:path';

const file = path.resolve('data/wallets.json');
await fs.mkdir(path.dirname(file), {recursive:true});
async function load(){ try{return JSON.parse(await fs.readFile(file,'utf8'));}catch{return [];} }
async function save(rows){await fs.writeFile(file,JSON.stringify(rows,null,2));}
function validAddress(a){return /^0x[a-fA-F0-9]{40}$/.test(a);}
async function rpc(url, method, params=[]){
  const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
  if(!r.ok) throw new Error(`RPC HTTP ${r.status}`);
  const j=await r.json(); if(j.error) throw new Error(j.error.message); return j.result;
}
const [cmd,...args]=process.argv.slice(2);
const rows=await load();
if(cmd==='add'){
  const [label,address]=args;
  if(!label || !validAddress(address??'')){console.log('Usage: npm start -- add <label> <0x-address>');process.exit(1);}
  if(rows.some(x=>x.address.toLowerCase()===address.toLowerCase())){console.log('Address already exists.');process.exit(0);}
  rows.push({label,address,addedAt:new Date().toISOString()}); await save(rows); console.log('Wallet saved.');
}else if(cmd==='list'){
  console.table(rows);
}else if(cmd==='balances'){
  const networks=Object.fromEntries((process.env.NETWORKS||'').split(',').filter(Boolean).map(x=>{const i=x.indexOf('=');return [x.slice(0,i),x.slice(i+1)];}));
  if(!Object.keys(networks).length){console.log('Set NETWORKS in .env first.');process.exit(1);}
  for(const [network,url] of Object.entries(networks)){
    for(const w of rows){
      try{const hex=await rpc(url,'eth_getBalance',[w.address,'latest']); const value=Number(BigInt(hex))/1e18; console.log(`${network} | ${w.label} | ${w.address} | ${value}`);}
      catch(e){console.error(`${network} | ${w.label} | ${e.message}`);}
    }
  }
}else console.log('Commands: add <label> <address> | list | balances');
