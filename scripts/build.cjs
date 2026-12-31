const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');
let html=fs.readFileSync(path.join(root,'src/player.html'),'utf8');
html=html.replace('/* MODEL */',fs.readFileSync(path.join(root,'src/model.js'),'utf8'));
html=html.replace('/* SCENES */',fs.readFileSync(path.join(root,'src/scenes.js'),'utf8'));
fs.writeFileSync(path.join(root,'lifecycle-workflow.html'),html);
console.log('Built self-contained lifecycle-workflow.html');
