/* ===== The census at headquarters (roadmap R8) =====
 Runs after the calendar step, so it sees the new month. Each January the electorate moves on a year (syncEra).
 In the January after a census year (2031, 2041, ...) the count is taken, seats move and every state gets new
 district maps; a priority event tells the player. The maths lives in world/era.js. */
addOrgPhase({id:'census',run(w,rep){const h=w.hq,cy=h.y-1;
 if(h.m===0&&cy>=2030&&cy%10===0){const C=ensureCensus(w);
  if(!C.hist.some(c=>c.y===cy)){const before=seatsBefore(w,cy),c=censusCount(cy,w);C.hist.push(c);C.show=cy;
   const ch=seatChanges(c,before),o=orgOf(w),mine=ch.filter(x=>(o.chapters[x[0]]||0)>=25);
   const top=xs=>xs.slice(0,3).map(x=>`${SM[x[0]].name} ${x[1]>0?'+':'−'}${Math.abs(x[1])}`).join(', ');
   hqNews(ch.length?`The ${cy} census is in: ${top(ch.filter(x=>x[1]>0))} gain seats; ${top(ch.filter(x=>x[1]<0).reverse())} lose them. New maps take effect for ${cy+2}.`:`The ${cy} census is in: no state gains or loses a House seat.`,'info',w);
   rep.push(`The ${cy} census moves ${sum(ch.filter(x=>x[1]>0).map(x=>x[1]))} House seats between states${mine.length?`, including ${mine.length} where your party is strong`:''}.`)}}
 syncEra(w)}},{after:'calendar'});

/* The announcement. */
function censusEvent(next){const w=W,C=w.census,cy=C.show;C.show=0;const c=C.hist.find(x=>x.y===cy);if(!c){next();return}
 const ch=seatChanges(c,seatsBefore(w,cy)),up=ch.filter(x=>x[1]>0),down=ch.filter(x=>x[1]<0).reverse(),o=orgOf(w);
 const line=xs=>xs.map(x=>`${SM[x[0]].name} ${x[1]>0?'+':'−'}${Math.abs(x[1])}`).join(', ')||'none';
 const yours=ch.filter(x=>(o.chapters[x[0]]||0)>=25).map(x=>`${SM[x[0]].name} (${x[1]>0?'+':'−'}${Math.abs(x[1])})`);
 const evMove=sum(up.map(x=>x[1]));
 ask({k:`Census ${cy}`,ic:'census',title:`The ${cy} census moves ${evMove} House seat${evMove===1?'':'s'}`,
  body:`<b>Gaining:</b> ${line(up)}<br><b>Losing:</b> ${line(down)}<br><br>Electoral votes change with the seats, starting with the ${cy+2} elections. Every state now draws new districts, so the places that took to your party may sit in different seats next time.${yours.length?`<br><br><b>Where you are strong:</b> ${yours.join(', ')}.`:''}`,
  choices:[{t:'See the new map',h:'Seat changes by state',fx:()=>{w.hq.mode='cen';return'The map now shows where seats moved.'}},
   {t:'Back to work',h:'',fx:()=>'The new maps will be ready before the next House elections.'}]},()=>{if(!AUTO)renderHQ();next()})}
