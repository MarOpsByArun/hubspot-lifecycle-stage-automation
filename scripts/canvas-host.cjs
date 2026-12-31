/* Runs the same deterministic browser drawing code on a native Canvas renderer. */
const fs=require('node:fs');const vm=require('node:vm');
const {createCanvas}=require('@napi-rs/canvas');
function load(file){
 const html=fs.readFileSync(file,'utf8'),canvas=createCanvas(1280,720),elements=new Map();
 const element=()=>({value:'0',textContent:'',max:0,appendChild(){},classList:{add(){}}});
 const document={body:element(),getElementById(id){if(id==='c')return canvas;if(!elements.has(id))elements.set(id,element());return elements.get(id);},createElement:element};
 const host={document,location:{search:'?render'},URLSearchParams,console,requestAnimationFrame(){}};
 host.window=host;host.globalThis=host;vm.createContext(host);
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 for(const [i,s] of scripts.entries())vm.runInContext(s[1],host,{filename:'player-script-'+i+'.js'});
 return {host,canvas,html};
}
module.exports={load};
