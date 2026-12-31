const fs=require('node:fs');const path=require('node:path');const {spawn}=require('node:child_process');
const {once}=require('node:events');const {load}=require('./canvas-host.cjs');
async function main(){
 const root=path.resolve(__dirname,'..'),{host,canvas}=load(path.join(root,'lifecycle-workflow.html'));
 const out=process.argv[2]||'media/lifecycle-workflow.mp4';
 if(process.argv.includes('--stills')){
  for(const s of host.SHOTS){host.draw(Math.round((s.start+Math.min(s.duration-1,4))*host.FPS));fs.writeFileSync(path.join(root,'media',s.key+'.png'),canvas.toBuffer('image/png'));}
  host.draw(host.FRAMES-1);fs.writeFileSync(path.join(root,'media/lifecycle-poster.png'),canvas.toBuffer('image/png'));
  const sharp=require('sharp'),tiles=[];
  for(let i=0;i<host.SHOTS.length;i++){const png=await sharp(path.join(root,'media',host.SHOTS[i].key+'.png')).resize(384,216).png().toBuffer();tiles.push({input:png,left:(i%4)*384,top:Math.floor(i/4)*216});}
  await sharp({create:{width:1536,height:Math.ceil(host.SHOTS.length/4)*216,channels:3,background:'#edf2f2'}}).composite(tiles).jpeg({quality:90}).toFile(path.join(root,'media/storyboard.jpg'));
  console.log('Rendered '+host.SHOTS.length+' chapter stills, poster and storyboard');return;
 }
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(host.FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',path.resolve(root,out)],{stdio:['pipe','inherit','inherit']});
 let failed=false;ff.stdin.on('error',()=>failed=true);const done=once(ff,'close');
 for(let f=0;f<host.FRAMES;f++){host.draw(f);const jpg=canvas.toBuffer('image/jpeg',90);if(failed)throw Error('Encoder stopped');if(!ff.stdin.write(jpg))await once(ff.stdin,'drain');if(f%(host.FPS*10)===0)console.log('Rendered '+Math.round(f/host.FPS)+' / '+host.DUR+' seconds');}
 ff.stdin.end();const [code]=await done;if(code)throw Error('ffmpeg exited '+code);console.log('MP4 complete: '+out);
}
main().catch(e=>{console.error(e);process.exit(1);});
