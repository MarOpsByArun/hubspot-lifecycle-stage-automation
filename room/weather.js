(function(root){
 'use strict';
 const ZONE='Europe/Berlin',LAT=50.9375,LON=6.9603;
 const API='https://api.open-meteo.com/v1/forecast?latitude='+LAT+'&longitude='+LON+'&current=temperature_2m,weather_code,cloud_cover,snowfall,rain&daily=sunrise,sunset&timeformat=unixtime&timezone=Europe%2FBerlin&forecast_days=2';
 function localParts(now){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(now)).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));return p;}
 function season(month){return [12,1,2].includes(month)?'Winter':[3,4,5].includes(month)?'Spring':[6,7,8].includes(month)?'Summer':'Autumn';}
 function category(code){if([71,73,75,77,85,86].includes(code))return 'snow';if([45,48].includes(code))return 'fog';if([95,96,99].includes(code))return 'storm';if(code>=51&&code<=82)return 'rain';if(code===3)return 'overcast';if(code===1||code===2)return 'cloudy';if(code===0)return 'clear';return 'unknown';}
 function solarAltitude(now){const d=new Date(now),start=Date.UTC(d.getUTCFullYear(),0,1),n=(now-start)/86400000+1,hr=d.getUTCHours()+d.getUTCMinutes()/60;const g=2*Math.PI/365*(n-1+(hr-12)/24);const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));const mins=hr*60+4*LON+eq;const ha=(mins/4-180)*Math.PI/180,lat=LAT*Math.PI/180;return Math.asin(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha))*180/Math.PI;}
 function context(now,weather,preview='live'){
  const local=localParts(now),alt=solarAltitude(now);let day=alt>-.833,twilight=alt>-8&&alt<5;
  if(weather?.daily?.sunrise&&weather?.daily?.sunset){const i=weather.daily.sunrise.findIndex((r,j)=>now/1000>=r-21600&&now/1000<weather.daily.sunset[j]+21600);if(i>=0)day=now/1000>=weather.daily.sunrise[i]&&now/1000<weather.daily.sunset[i];}
  const fresh=weather&&Math.abs(now/1000-weather.current.time)<5400;const code=fresh?weather.current.weather_code:null;
  const s={local,season:season(local.month),day,twilight,weather:category(code),cloud:fresh?weather.current.cloud_cover:0,temperature:fresh?weather.current.temperature_2m:null,live:!!fresh,preview,moon:((now-Date.UTC(2000,0,6,18,14))/86400000/29.530588853%1+1)%1};
  if(preview!=='live'){s.preview=preview;s.live=false;s.weather=preview==='snow'?'snow':preview==='fog'?'fog':preview==='rain'?'rain':'clear';s.day=preview!=='night';s.twilight=false;s.cloud=preview==='sunny'?0:preview==='night'?10:85;s.season=preview==='sunny'?'Summer':preview==='snow'?'Winter':s.season;}
  return s;
 }
 function calendar(p){const first=new Date(Date.UTC(p.year,p.month-1,1)),days=new Date(Date.UTC(p.year,p.month,0)).getUTCDate();return {offset:(first.getUTCDay()+6)%7,days};}
 const api={ZONE,LAT,LON,API,localParts,season,category,solarAltitude,context,calendar};root.RoomWeather=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
