const assert=require('node:assert/strict');const path=require('node:path');const {load}=require('../scripts/canvas-host.cjs');
const {host,html}=load(path.resolve(__dirname,'../lifecycle-workflow.html'));
assert(!/<(?:script|img|link)[^>]+(?:src|href)=["']https?:/i.test(html),'Unexpected network dependency');
const problems=new Set();let frames=0;
for(let f=0;f<host.FRAMES;f+=5){
 host.draw(f);frames++;const boxes=host.LAYOUT;
 for(const b of boxes){if(b.x<0||b.y<0||b.x+b.w>1280||b.y+b.h>720)problems.add(host.CURRENT_SCENE+': out of bounds '+b.label);}
 for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
  const a=boxes[i],b=boxes[j];const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
  if(ox>4&&oy>4)problems.add(host.CURRENT_SCENE+': '+a.label+' overlaps '+b.label);
 }
}
if(problems.size){console.log([...problems].join('\n'));process.exit(1);}
for(const s of host.SHOTS){host.draw((s.start+s.duration-.5)*host.FPS);const expected=s.late?'SQL':s.branch?'Recycle':host.LifecycleModel.buildJourney().snapshots[s.snapshot??0].stage;assert.equal(host.CURRENT_CONTACT.stage,expected,s.key);}
host.draw(111);const a=JSON.stringify(host.LAYOUT);host.draw(15);host.draw(111);assert.equal(JSON.stringify(host.LAYOUT),a);
console.log('CLEAN: '+frames+' sampled frames; text bounds, collisions, chapter states and deterministic seeking verified.');
