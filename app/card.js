/* FairyHost invitation card: shared by the app (index.html) and the guest page (invite.html) */
(function(){
const MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fmtDate=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');if(!m)return '';const d=new Date(+m[1],+m[2]-1,+m[3]);return `${WD[d.getDay()]}, ${d.getDate()} ${MS[d.getMonth()]} ${d.getFullYear()}`};
const fmtTime=t=>{const m=/^(\d{1,2}):(\d\d)/.exec(t||'');if(!m)return '';let h=+m[1];const ap=h>=12?'PM':'AM';h=h%12||12;return `${h}:${m[2]} ${ap}`};
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const b64=u=>{let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const SEP='\u0001';
/* compact: fields joined by a control char, date as YYYYMMDD, time as HHMM, empty tail dropped */
const esc1=v=>encodeURIComponent(v).replace(/[_~!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g,'_');
/* readable & short: ~Name~Guest~YYYYMMDD~HHMM~Venue~Dress~Note  (spaces as _) */
const enc=o=>{const a=[o.n||'',o.f||'',(o.d||'').replace(/-/g,''),(o.t||'').replace(':',''),o.v||'',o.c||'',o.o||''];while(a.length&&!a[a.length-1])a.pop();return '~'+a.map(esc1).join('~')};
const unpack=a=>{const d=a[2]||'',tm=a[3]||'';return {n:a[0]||'',f:a[1]||'',d:d.length===8?d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6):'',t:tm.length===4?tm.slice(0,2)+':'+tm.slice(2):'',v:a[4]||'',c:a[5]||'',o:a[6]||''}};
const dec=str=>{try{if(str[0]==='~')return unpack(str.slice(1).split('~').map(v=>decodeURIComponent(v.replace(/_/g,' '))));let p=str.replace(/-/g,'+').replace(/_/g,'/');while(p.length%4)p+='=';const t=new TextDecoder().decode(Uint8Array.from(atob(p),c=>c.charCodeAt(0)));
  if(t[0]==='{')return JSON.parse(t);
  const a=t.split(SEP),d=a[2]||'',tm=a[3]||'';return {n:a[0]||'',f:a[1]||'',d:d.length===8?d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6):'',t:tm.length===4?tm.slice(0,2)+':'+tm.slice(2):'',v:a[4]||'',c:a[5]||'',o:a[6]||''}}catch(e){return null}};

/* data: {n:name, f:guest first name, d:'YYYY-MM-DD', t:'HH:MM', v:venue, c:dress code, o:note} */
async function draw(D,img){img=img||(n=>'img/'+n);
 try{await Promise.all(['400 64px "Great Vibes"','italic 600 38px "Fraunces"','700 20px "Quicksand"'].map(f=>document.fonts.load(f)))}catch(_){}
 const [bg,iCal,iClock,iPin,iDress,iNote,fy]=await Promise.all(['inv-bg.webp','ic-cal.png','ic-clock.png','ic-pin.png','ic-dress.png','ic-note.png','inv-poppy.webp'].map(n=>loadImg(img(n))));
 const W=900,H=650,S=1.2,CX=W/2+48,cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;const x=cv.getContext('2d');x.scale(S,S);
 const LS=v=>{if('letterSpacing' in x)x.letterSpacing=v};
 {const r=H/bg.height,bw=bg.width*r,cut=W*.46,sw=cut/r;x.drawImage(bg,(W-bw)/2,0,bw,H);
  const side=(sx,dx,fadeL)=>{const o=document.createElement('canvas');o.width=Math.ceil(cut*S);o.height=Math.ceil(H*S);const q=o.getContext('2d');q.scale(S,S);q.drawImage(bg,sx,0,sw,bg.height,0,0,cut,H);
   q.globalCompositeOperation='destination-in';const gr=q.createLinearGradient(0,0,cut,0);if(fadeL){gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.45,'#000')}else{gr.addColorStop(.55,'#000');gr.addColorStop(1,'rgba(0,0,0,0)')}q.fillStyle=gr;q.fillRect(0,0,cut,H);x.drawImage(o,dx,0,cut,H)};
  side(0,0,false);side(bg.width-sw,W-cut,true)}
 const PL='#7A264E',ROSE='#C95E84',SOFT='#b27a93',VAL='700 21px "Quicksand"',LAB='700 11px "Quicksand"';
 const first=(D.f||'').trim(),venue=(D.v||'').trim(),dress=(D.c||'').trim(),note=(D.o||'').trim();
 const items=[[iCal,'Date',fmtDate(D.d)||'To be confirmed'],[iClock,'Time',fmtTime(D.t)||'To be confirmed']];
 if(venue)items.push([iPin,'Venue',venue]);if(dress)items.push([iDress,'Dress code',dress]);
 const wrap=(t,max)=>{x.font=VAL;const w=t.split(/\s+/),L=[];let c='';for(const p of w){const n=c?c+' '+p:p;if(x.measureText(n).width>max&&c){L.push(c);c=p}else c=n}if(c)L.push(c);return L};
 const wrapNice=(t,max)=>{let m=max,L=wrap(t,m);while(L.length>1&&L[L.length-1].split(' ').length<2&&m>200){m-=40;L=wrap(t,m)}return L.slice(0,3)};
 const clip=(t,max)=>{x.font=VAL;if(x.measureText(t).width<=max)return t;while(t.length>1&&x.measureText(t+'…').width>max)t=t.slice(0,-1);return t+'…'};
 const nmT=(D.n||'Our celebration').trim();let px=40;x.font=`italic 600 ${px}px "Fraunces"`;while(x.measureText(nmT).width>580&&px>18){px--;x.font=`italic 600 ${px}px "Fraunces"`}const nameFz=x.font;
 const RH=52,RG=18,single=items.length+(note?1:0)<=3;
 // build the rows to place: each {it,lines}
 let blocks=[],hGrid=0;
 if(single){const all=note?[...items,[iNote,'Notes',note]]:items;
  all.forEach(it=>{const lines=it[1]==='Notes'?wrapNice(it[2],440):[clip(it[2],440)];blocks.push({it,lines});});
  hGrid=blocks.reduce((a,b)=>a+Math.max(RH,22+b.lines.length*25),0)+RG*(blocks.length-1);
 }
 x.font=VAL;const tw=it=>x.measureText(it[2]).width;
 const Lc=items.filter((_,i)=>i%2===0),Rc=items.filter((_,i)=>i%2===1);
 const colW=a=>Math.min(230,Math.max(0,...a.map(tw)))+64;
 const lw=colW(Lc),rw=Rc.length?colW(Rc):0,gap=Rc.length?40:0,gridW=lw+gap+rw;
 const noteL=!single&&note?wrapNice(note,Math.min(470,Math.max(gridW,420))-64):[];
 const rows=Math.ceil(items.length/2);
 if(!single)hGrid=rows*RH+(rows-1)*RG+(note?RG+Math.max(RH,22+noteL.length*25):0);
 const hDear=first?70:0,total=20+hDear+10+44+14+22+20+hGrid;let y=Math.max(30,(H-30-total)/2);
 x.textAlign='center';x.textBaseline='alphabetic';
 x.fillStyle=ROSE;x.font='700 14px "Quicksand"';LS('4px');x.fillText("✨ YOU'RE INVITED ✨",CX,y+14);LS('0px');y+=20;
 if(first){x.fillStyle='#953563';x.font='400 64px "Great Vibes"';x.fillText('Dear '+first+',',CX,y+58);y+=hDear}
 y+=10;x.fillStyle=PL;x.font=nameFz;x.fillText(nmT,CX,y+34);y+=44;
 y+=14;x.fillStyle='#d77a9c';x.font='600 15px "Quicksand"';x.fillText('♡   ♡   ♡',CX,y+15);y+=22+20;
 const cell=(it,cx,cy,lines)=>{x.save();x.shadowColor='rgba(201,94,132,.2)';x.shadowBlur=10;x.shadowOffsetY=3;x.fillStyle='#fff';x.beginPath();x.arc(cx+26,cy+26,26,0,7);x.fill();x.restore();
  x.drawImage(it[0],cx+26-15.5,cy+26-15.5,31,31);x.textAlign='left';x.fillStyle=SOFT;x.font=LAB;LS('1.5px');x.fillText(it[1].toUpperCase(),cx+64,cy+16);LS('0px');
  x.fillStyle=PL;x.font=VAL;lines.forEach((l,i)=>x.fillText(l,cx+64,cy+40+i*25))};
 const wOf=b=>{x.font=VAL;const v=Math.max(...b.lines.map(l=>x.measureText(l).width));x.font=LAB;LS('1.5px');const l=x.measureText(b.it[1].toUpperCase()).width;LS('0px');return 64+Math.max(v,l)};
 if(single){const bw=Math.max(...blocks.map(wOf)),bx=CX-bw/2;let cy=y;blocks.forEach(b=>{cell(b.it,bx,cy,b.lines);cy+=Math.max(RH,22+b.lines.length*25)+RG})}
 else{const gx=CX-gridW/2;
  for(let r=0;r<rows;r++){const cy=y+r*(RH+RG);if(Lc[r])cell(Lc[r],gx,cy,[clip(Lc[r][2],lw-64)]);if(Rc[r])cell(Rc[r],gx+lw+gap,cy,[clip(Rc[r][2],rw-64)])}
  if(note){const b={it:[iNote,'Notes',note],lines:noteL};cell(b.it,CX-wOf(b)/2,y+rows*(RH+RG),noteL)}}
 {const fh=245,fw=fh*fy.width/fy.height;x.save();x.shadowColor='rgba(201,94,132,.18)';x.shadowBlur=14;x.drawImage(fy,30,H-fh-62,fw,fh);x.restore()}
 x.textAlign='center';x.fillStyle='#c9a0b3';x.font='700 10px "Quicksand"';LS('1.5px');x.fillText('MADE WITH FAIRYHOST BY PIXIES ✨',W/2,H-16);LS('0px');
 return cv}
window.FHCard={draw,enc,dec,fmtDate,fmtTime};
})();
