/* Pixel scene: no music, no remote iframe, no visitor location request. */
(function(root){
'use strict';
const glyphs={A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01110'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['111','010','010','010','010','010','111'],J:['00111','00010','00010','00010','10010','10010','01100'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','11001','10101','10011','10011','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','10101','01010'],X:['10001','10001','01010','00100','01010','10001','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111'],0:['111','101','101','101','111'],1:['010','110','010','010','111'],2:['111','001','111','100','111'],3:['111','001','111','001','111'],4:['101','101','111','001','001'],5:['111','100','111','001','111'],6:['111','100','111','101','111'],7:['111','001','010','010','010'],8:['111','101','111','101','111'],9:['111','101','111','001','111'],':':['0','1','0','1','0'],'/':['001','001','010','100','100'],'-':['000','000','111','000','000'],'.':['0','0','0','0','1'],'+':['000','010','111','010','000'],'>':['100','010','001','010','100']};
let ctx;function R(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function T(s,x,y,col='#f4ecdf',size=1){let xx=x;for(const c of String(s).toUpperCase()){const g=glyphs[c];if(!g){xx+=4*size;continue;}g.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')R(xx+i*size,y+j*size,size,size,col);}));xx+=(g[0].length+1)*size;}}
function disk(x,y,r,col){for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j));R(x-w,y+j,w*2+1,1,col);}}
function roof(x,y,w,h,col){for(let j=0;j<h;j++){const half=Math.ceil(w/2*j/h);R(x+w/2-half,y+j,half*2+1,1,col);}}
const h=(n)=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function plant(x,y,col,scale=1){const p=(a,b,w,hh,c)=>R(x+a*scale,y+b*scale,w*scale,hh*scale,c);p(10,9,2,22,'#476a47');p(1,2,9,6,col);p(5,7,7,5,col);p(12,0,8,7,col);p(12,11,11,6,col);p(5,18,7,5,col);p(3,27,19,4,'#b86a4b');p(5,31,15,12,'#d89565');p(5,31,4,10,'#edb282');}
function cloud(x,y,col){R(x,y+3,28,8,col);R(x+6,y,14,13,col);R(x-5,y+6,10,5,col);R(x+20,y+5,16,6,col);}
function cathedral(x,y,night){
 // One connected cathedral seen obliquely from the Rhine: a close western
 // twin-spire facade, with the long nave and flying buttresses to its right.
 const bx=x-35,stone=night?'#39404b':'#646b68',shade=night?'#242b39':'#404b50',edge=night?'#8f876b':'#8c8c78',light=night?'#d9b879':'#a3a18a',roofCol=night?'#303b47':'#53646b';
 function lancet(cx,top,w,h){roof(cx-w/2,top,w,4,shade);R(cx-w/2,top+3,w,h-3,shade);R(cx-w/2+1,top+4,1,h-5,light);R(cx,top+5,1,h-5,edge);}
 // The nave is attached to the facade, not a third freestanding church.
 R(bx+3,y+62,111,27,stone);
 for(let i=0;i<68;i++){const drop=Math.floor(i*.10);R(bx+44+i,y+51+drop,1,13,roofCol);R(bx+44+i,y+64+drop,1,23-drop,stone);}
 R(bx+44,y+62,68,2,edge);
 for(let i=0;i<7;i++){
  const xx=bx+48+i*9,drop=Math.floor(i*.7);
  lancet(xx+2,y+67+drop,4,14-drop);
  R(xx-2,y+63+drop,2,23-drop,edge);R(xx-3,y+70+drop,1,12-drop,shade);
  R(xx-3,y+60+drop,3,3,stone);roof(xx-4,y+54+drop,5,7,stone);
  R(xx-2,y+53+drop,1,5,light);
  for(let j=0;j<6;j++)R(xx-5+Math.floor(j/2),y+68+drop+j,2,1,edge);
 }
 // Shared western facade spans the space beneath both spires.
 R(bx+4,y+46,44,43,stone);roof(bx+15,y+51,23,13,shade);
 R(bx+17,y+62,20,24,stone);
 for(const cx of [bx+12,bx+37]){
  R(cx-9,y+40,19,47,stone);R(cx-9,y+43,2,43,shade);R(cx+7,y+44,2,42,edge);
  // Tall openwork spires, with horizontal stone bands and fine pinnacles.
  for(let j=0;j<41;j++){const half=1+Math.floor(j*.16);R(cx-half,y+j,half*2+1,1,shade);if(j>8&&j%6<2){R(cx-1,y+j,1,1,light);R(cx+1,y+j,1,1,edge);}if(j>14&&j%7===0){R(cx-half-1,y+j,half*2+3,1,edge);}}
  R(cx,y-5,1,9,edge);R(cx-2,y-2,5,1,light);
  for(const a of [-9,9]){roof(cx+a-2,y+32,5,13,stone);R(cx+a,y+31,1,7,edge);}
  R(cx-7,y+41,15,2,edge);R(cx-7,y+63,15,2,edge);
  lancet(cx-3,y+46,4,15);lancet(cx+3,y+46,4,15);
  lancet(cx,y+68,7,18);
  for(let yy=48;yy<84;yy+=9)R(cx+6,y+yy,2,1,light);
 }
 // Tracery, rose window and a continuous lower stone base.
 roof(bx+17,y+56,18,8,edge);disk(bx+26,y+68,5,shade);disk(bx+26,y+68,3,light);R(bx+26,y+65,1,7,shade);R(bx+23,y+68,7,1,shade);
 lancet(bx+26,y+76,8,12);R(bx+1,y+87,115,3,shade);R(bx+4,y+87,106,1,edge);
}
function outside(s,t){ctx.save();ctx.beginPath();ctx.rect(44,34,254,136);ctx.clip();const night=!s.day,sky=night?(s.twilight?'#655b86':'#17263d'):(s.twilight?'#e7aa8c':s.weather==='fog'?'#bdc9ca':s.cloud>65?'#a1bdc8':'#8fcbd4');
 R(44,34,254,136,sky);for(let j=0;j<4;j++)R(44,34+j*34,254,1,night?'#213047':'#b0dce0');
 if(night){if(s.cloud<65){for(let i=0;i<25;i++){const xx=48+h(i+40)*241,yy=41+h(i+60)*88;R(xx,yy,1+(i%5===0),1,'#dbe6dd');}disk(258,85,9,'#f3e8b6');const shadowOffset=Math.cos(s.moon*Math.PI*2)*8;disk(258+shadowOffset,84,8,sky);}}
 else if(s.cloud<65&&!['rain','snow','fog','storm'].includes(s.weather)){disk(252,87,10,'#fff0b4');R(251,72,2,4,'#f6d893');R(237,86,4,2,'#f6d893');R(264,86,4,2,'#f6d893');}
 for(let i=0;i<(s.cloud>60?6:2);i++){const xx=45+((i*73+t*(s.weather==='fog'?1:3))%254);cloud(xx,76+(i%3)*16,night?'#34435a':s.weather==='fog'?'#d1d9d5':'#dae4dc');}
 R(44,133,254,37,night?'#354553':'#8faeb0');for(let i=0;i<15;i++){const xx=47+i*18,hh=8+Math.floor(h(i+8)*20);R(xx,149-hh,15,hh+16,night?'#384352':'#91a1a0');roof(xx-1,143-hh,17,8,night?'#2a3445':'#7b8d8c');if(night)R(xx+4,146-hh,2,3,'#e1ba76');}
 cathedral(155,76,night);
 R(233,149,65,3,night?'#344b51':'#5f8581');for(let i=0;i<4;i++){R(233+i*17,141,2,20,night?'#3f5b5e':'#6d9187');R(236+i*17,135,12,2,night?'#3f5b5e':'#6d9187');R(235+i*17,137,2,7,night?'#3f5b5e':'#6d9187');R(247+i*17,137,2,7,night?'#3f5b5e':'#6d9187');}
 const leaves=s.season==='Autumn'?'#b78052':s.season==='Spring'?'#99b988':'#658d77';for(const xx of [66,276]){R(xx,129,3,40,'#6d675e');if(s.season!=='Winter'){disk(xx,131,12,leaves);disk(xx-6,139,9,leaves);if(s.season==='Spring'){R(xx-7,128,3,3,'#dfb5b4');R(xx+4,135,3,2,'#dfb5b4');}}else{R(xx-7,138,9,2,'#6d675e');R(xx+2,130,7,2,'#6d675e');}}
 if(s.weather==='fog'){ctx.globalAlpha=.6;R(44,106,254,64,'#cbd2cc');ctx.globalAlpha=.25;for(let i=0;i<4;i++)R(44+(Math.sin(t*.2+i)*6),113+i*12,254,4,'#edf0e7');ctx.globalAlpha=1;}
 if(['snow','rain','storm'].includes(s.weather)){const snow=s.weather==='snow';for(let i=0;i<75;i++){const xx=44+((h(i)*254+t*(snow?3:12))%254),yy=34+((h(i+99)*136+t*(snow?8:60))%136);if(snow){R(xx,yy,2,2,'#f2f4ec');if(i%5===0){R(xx-1,yy+1,4,1,'#f2f4ec');}}else R(xx,yy,1,5,night?'#6d92a9':'#d6ecdf');}if(snow)R(44,165,254,5,'#e3e9df');}ctx.restore();
}
function monitor(t){R(324,89,222,111,'#252d38');R(328,93,214,103,'#778a94');R(331,96,208,97,'#e9edf0');R(331,96,208,10,'#d0dbe0');R(335,99,4,3,'#c8897e');R(342,99,4,3,'#d3b476');R(349,99,4,3,'#82a38b');
 R(359,97,51,9,'#f5f6ef');R(412,98,42,7,'#b6c4ca');R(457,98,43,7,'#b6c4ca');T('GITHUB',363,100,'#526573');
 R(335,109,200,9,'#fffefa');R(339,112,3,3,'#94b3aa');R(347,112,152,2,'#b3c3c4');R(335,122,200,67,'#fffefa');
 disk(349,136,8,'#dcac60');R(346,131,7,4,'#393c40');R(346,137,2,2,'#363e40');R(352,137,2,2,'#363e40');R(346,142,8,2,'#57504b');
 T('MAROPSBYARUN',365,126,'#314750');R(365,138,163,14,'#193d42');T('ARUN MOHAN',372,142,'#fdbb2d');R(365,156,100,2,'#36aca8');R(365,161,142,2,'#c1cdca');
 for(let i=0;i<3;i++){R(366+i*54,170,49,13,'#e3eeeb');R(369+i*54,174,33,2,'#70a4a0');R(369+i*54,179,22,1,'#b7c8c0');}
 if(Math.floor(t)%2===0)R(521,181,2,5,'#7db8ab');R(422,201,23,22,'#48555e');R(405,223,56,4,'#343c46');R(426,203,5,16,'#63757c');R(332,198,8,1,'#54c9b9');
}
function laptop(){// Bamboo riser and connected MacBook.
 R(548,224,69,4,'#a97b49');R(551,216,6,9,'#c29762');R(607,216,6,9,'#c29762');R(549,213,67,4,'#d9b780');R(554,150,67,61,'#59616b');R(557,153,61,55,'#1c344b');R(560,156,55,49,'#eef2ed');R(560,156,55,8,'#24618c');T('IN',563,157,'#fff8dd');R(577,158,29,3,'#b4d2de');disk(570,177,6,'#cfb37d');R(566,172,8,4,'#4e4e45');R(580,172,30,2,'#718e9d');R(580,178,22,2,'#a5bac1');R(565,190,43,2,'#a4b3b0');R(565,196,34,2,'#bbc7bd');R(550,210,74,3,'#b5b8b8');R(552,214,70,2,'#77858a');R(551,199,2,15,'#2a3643');R(546,204,7,2,'#394e56');R(540,204,6,1,'#aeb5b0');}
function calendar(s){const x=119,y=176;R(x+2,y+4,75,51,'#8e775e');R(x,y,74,49,'#f4ecd8');R(x,y,74,11,'#167f80');const months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];T(months[s.local.month-1]+' '+s.local.year,x+6,y+2,'#fff5d5');R(x+12,y-3,3,6,'#d3be99');R(x+57,y-3,3,6,'#d3be99');const c=RoomWeather.calendar(s.local);for(let d=1;d<=c.days;d++){const pos=c.offset+d-1,xx=x+4+(pos%7)*10,yy=y+13+Math.floor(pos/7)*6;if(d===s.local.day)R(xx-1,yy-1,9,7,'#eeb049');T(d,xx,yy,'#5b635b');}}
function ipod(cover){R(63,173,39,55,'#8d8278');R(62,171,38,55,'#e7e4d8');R(64,173,34,51,'#f6f2e7');R(67,176,28,22,'#2c3d48');if(cover)ctx.drawImage(cover,68,177,13,16);else{R(68,177,13,16,'#e5af49');disk(74,184,4,'#795b3b');}T('SUN',83,178,'#ecdb9a');R(83,188,9,1,'#bad0c6');R(83,191,7,1,'#bad0c6');disk(81,211,10,'#d2d3cb');disk(81,211,4,'#f6f2e7');R(80,204,3,1,'#929e99');R(72,210,2,2,'#929e99');R(89,210,2,2,'#929e99');R(79,217,1,5,'#526a68');R(80,218,1,3,'#526a68');R(81,219,1,1,'#526a68');}
function chair(){const dark='#25313b',edge='#425761',teal='#448d8a';R(294,257,66,8,dark);R(289,265,76,43,dark);R(293,268,68,36,edge);R(299,267,56,36,dark);R(302,258,50,5,teal);R(301,270,5,27,teal);R(349,270,5,27,teal);R(315,271,24,7,'#1c2831');R(312,294,30,7,'#4a6670');R(280,293,8,19,dark);R(367,293,8,19,dark);R(279,291,14,5,edge);R(362,291,14,5,edge);R(289,307,76,12,dark);R(293,307,68,4,teal);R(322,319,11,19,'#46525a');R(326,322,3,14,'#a8b1aa');R(303,337,49,4,dark);R(293,342,17,4,dark);R(349,342,17,4,dark);R(324,338,5,11,dark);for(const xx of [295,354,324]){R(xx,346,8,5,'#202d35');R(xx+1,347,5,2,'#58696c');}}
function render(context,t,s,cover){ctx=context;ctx.save();ctx.imageSmoothingEnabled=false;
 const night=!s.day,wall=night?'#4b595e':s.season==='Summer'?'#e7d8b7':'#ddd3b9';R(0,0,800,360,wall);R(0,0,800,5,night?'#39464e':'#c3bca7');R(0,278,800,82,night?'#625b55':'#a98b68');for(let j=0;j<6;j++){R(0,281+j*15,800,2,night?'#534d4b':'#947755');for(let i=0;i<8;i++)R(i*110+(j%2)*49,j*15+280,1,14,night?'#4a4646':'#8e7557');}
 R(8,270,784,7,night?'#3c4a4b':'#c7bea5');R(0,272,800,3,night?'#2d3c42':'#a5a18e');
 // Left bookcase and right wall notes give the wide banner a lived-in frame.
 R(19,111,59,162,night?'#665b50':'#ad8e64');for(let y=116;y<267;y+=48){R(23,y,51,42,night?'#3b4548':'#8b7d63');for(let i=0;i<6;i++){const col=['#7b998a','#bea46a','#b07862','#608a90','#d4c7a6','#737b80'][i];R(26+i*7,y+7+(i%2)*5,6,29-(i%2)*5,col);R(27+i*7,y+10+(i%2)*5,4,1,'#e3d3b5');}R(20,y+42,58,4,night?'#827057':'#c1a477');}plant(31,73,s.season==='Autumn'?'#ba8d53':'#718b68');
 R(720,100,59,67,night?'#665f51':'#b7a283');R(723,103,53,61,night?'#716d5a':'#d4c19d');for(let i=0;i<4;i++){R(729+(i%2)*24,110+Math.floor(i/2)*24,18,18,['#d6ba7c','#a6bda8','#9bb9bb','#d8b4a1'][i]);R(736+(i%2)*24,109+Math.floor(i/2)*24,2,3,'#8e665c');}T('COLOGNE',714,184,night?'#beccb9':'#687f73');
 ctx.translate(80,0);R(32,23,278,160,night?'#344a50':'#827f6a');R(37,27,268,151,night?'#a1aa94':'#e7e2ca');outside(s,t);
 // Blinds cover exactly the top quarter of the inner window.
 R(44,34,254,34,night?'#909987':'#dad5bb');for(let j=0;j<7;j++){R(44,34+j*5,254,2,night?'#65766f':'#bdbca5');R(44,37+j*5,254,1,night?'#a3aa96':'#e9e3cb');}R(59,34,1,34,night?'#586b64':'#a1a58f');R(281,34,1,34,night?'#586b64':'#a1a58f');R(303,33,1,68,'#b4b19a');R(301,98,4,5,'#b7a47c');
 R(169,68,5,104,night?'#9ca68e':'#ddd7be');R(44,169,254,4,night?'#a3ad92':'#eee7ce');R(28,179,287,8,night?'#827b65':'#c9b891');R(32,187,279,3,night?'#676650':'#b29d7c');
 if(s.day&&s.cloud<65&&s.weather==='clear'){ctx.globalAlpha=.12;for(let i=0;i<110;i++)R(45+i*1.5,190+i*.7,223,1,'#fff4bd');ctx.globalAlpha=1;}
 // Floating shelf with books and a small clock.
 R(337,35,244,6,night?'#6b6255':'#b49870');for(let i=0;i<7;i++){R(345+i*9,13+(i%3)*4,7,22-(i%3)*4,['#638f8d','#b37e65','#c9ab72','#899d82'][i%4]);R(347+i*9,17+(i%3)*4,3,1,'#ded1ae');}R(436,17,49,17,'#485b60');T(String(s.local.hour).padStart(2,'0')+':'+String(s.local.minute).padStart(2,'0'),441,22,'#dfcc83');plant(541,4,s.season==='Autumn'?'#ad8b57':'#708b70',.7);
 // Desktop and the bamboo grain.
 R(39,225,554,13,night?'#a77b51':'#d7ad75');R(43,225,546,3,night?'#c19862':'#eed0a0');for(let i=0;i<28;i++)R(46+i*19,231,12,1,night?'#b48959':'#bc915c');R(42,238,549,6,night?'#6d5949':'#987653');R(57,244,10,89,'#625851');R(567,244,10,89,'#625851');R(59,245,3,88,'#9b8a73');R(569,245,3,88,'#9b8a73');R(57,330,16,4,'#454e4e');R(562,330,16,4,'#454e4e');
 if(night){R(45,241,544,2,'#d3a365');ctx.globalAlpha=.09;R(50,244,531,27,'#f1bd76');ctx.globalAlpha=1;}
 monitor(t);laptop();ipod(cover);calendar(s);plant(224,183,s.season==='Autumn'?'#a98959':'#6e966d');
 // Keyboard, mouse, coffee and the monitor cable.
 R(333,210,146,14,'#33414b');R(335,211,142,11,'#7e9193');for(let row=0;row<3;row++)for(let col=0;col<24;col++)R(338+col*5.6,212+row*3,4,2,(col+row)%8===0?'#64b5ad':'#c9cfbf');R(370,221,61,2,'#b6c6bd');R(490,209,15,16,'#a6bcb5');R(492,208,11,2,'#c5d5c7');R(497,210,1,5,'#526c68');R(518,204,13,19,'#c1b196');R(518,203,13,3,'#e0cba6');R(531,208,5,9,'#c1b196');R(531,210,3,5,night?'#4b595e':wall);R(520,204,9,1,'#605249');R(539,205,5,1,'#a6b4ae');R(539,205,1,19,'#546774');R(489,224,51,1,'#546774');
 // Steam is pixelated and subdued; weather is clipped to the window.
 for(let i=0;i<3;i++)R(521+Math.sin(t*1.5+i)*2,199-i*5-((t*3)%4),2,3,night?'#87918a':'#e4dcca');
 R(265,318,129,22,night?'#465e60':'#8fa6a0');R(257,326,144,11,night?'#465e60':'#8fa6a0');R(263,336,133,6,night?'#465e60':'#8fa6a0');chair();
 ctx.restore();
}
root.PixelRoom={render,glyphs};if(typeof module!=='undefined')module.exports=root.PixelRoom;
})(globalThis);
