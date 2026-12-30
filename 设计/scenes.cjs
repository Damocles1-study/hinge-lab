/* 900 × 600, the ticket punch always returns to (450,300). */
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function makeScene(id){
 let seed=1703
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const seas='#102e36',cream='#ffedbd',yellow='#ffbc59',red='#e95732'
 const path=(d,c,opt='')=>`<path d="${d}" fill="${c}" ${opt}/>`
 const line=(d,c,w=1,opt='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" ${opt}`)
 const rect=(x,y,w,h,c,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`
 const circle=(x,y,r,c,opt='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${opt}/>`
 const group=(tr,art,op=1)=>`<g opacity="${op}" transform="${tr}">${art}</g>`
 const url=k=>'url(#'+id+k+')'
 const grad=(k,colors,vertical=true)=>`<linearGradient id="${id+k}" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
 const hair=(n,fn,color,w=1)=>line(list(n,fn),color,w)
 function svg(art,title,defs=''){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600" role="img" aria-label="${title}"><defs>${defs}</defs>${art}</svg>`
 }
 const punch=(c,d)=>circle(450,300,34,c)+circle(450,300,21,d)
 if(id==='bay'||id==='heye'){
   const defs=grad('sky',['#872e36','#e14b32','#ff8850','#ffd36b'])+grad('lake',['#44757a','#1a535e',seas,'#0b222b'])+
    `<pattern id="${id}windows" width="14" height="15" patternUnits="userSpaceOnUse">${rect(0,0,14,15,'#99504a')}${rect(3,5,4,6,yellow)}</pattern>`
   let sky=rect(0,0,900,347,url('sky'))+circle(450,254,190,cream)
   sky+=hair(19,i=>`M0 ${i*9+116}h900`,'#ffa65f',.8)
   for(let i=0;i<16;i++){
     let x=~~(rnd()*940)-133,y=~~(rnd()*140)+60
     sky+=path(`M${x} ${y}q36 1 63 -5t118 3l-66 2Z`,'#ffcd7e','opacity=".46"')
   }
   sky+=path('M0 242 100 186 143 201 182 210 238 193 310 228 398 207 443 236 589 212 638 187 692 199 771 164 900 147V346H0Z','#ce6041')
   const buildings=list(49,i=>{
     let w=10+~~(rnd()*35),x=19*i-8,y=~~(244-rnd()*(45+Math.abs(x-450)/5))
     return rect(x,y,w,339-y,i%3===0?url('windows'):'#92463f')+rect(x,y,w,3,'#e17a45')+(i%7?'':rect(x+w/2,y-21,2,21,seas))
   })
   const spire=(x,y,z)=>group(`translate(${x} ${y}) scale(${z})`,path('M-3 -15 0 -66 3 -15 6 0 17 18 25 24 23 46H36V193H-36V46H-23V24L-17 18-6 0Z','#24434b')+rect(-30,54,60,125,url('windows'))+
      hair(4,i=>`M${i*15-23} 48v130`,seas,6)+rect(-9,16,18,20,yellow)+rect(0,0,3,44,'#e75a3a'))
   sky+=buildings+spire(164,147,1.1)+spire(760,90,1.35)+spire(84,210,.72)
   sky+=path('M0 208 40 208 40 202 112 218 123 266 211 252 246 231 285 255 365 221 472 268 601 225 650 252 681 221 738 231 797 188 867 174 900 195V347H0Z','#365460')
   sky+=path('M0 298 0 202 79 227V267L143 253 183 228 201 252 314 268 314 294H0M900 296V195L811 233 756 218 713 267 632 252 588 294Z',seas)
   sky+=list(6,i=>group('translate('+(530+i*27)+' '+(98-13*i+(i%3)*11)+') scale('+(1-i*.08)+')',path('M-13 -4Q-6 -5 0 0Q8 -10 18 -6Q7 -4 0 4Z',seas)))
   let water=rect(0,330,900,270,url('lake'))+path('M303 330H595L510 600H198Z','#cf5538')
   water+=list(98,i=>{
     let y=331+~~(rnd()*279),x=425-~~((y-330)*.37)+~~(rnd()*230)-108
     return rect(x-~~(rnd()*90),y,12+~~(rnd()*142),1+~~(rnd()*8),[cream,yellow,'#ff8041',seas,'#397e82'][i%5])
   })
   water+=list(140,i=>rect(~~(rnd()*965)-65,334+~~(rnd()*270),15+~~(rnd()*120),1+~~(rnd()*4),i%3===0?'#598987':seas,.82))
   const river=path('M0 292H900V387H810Q775 321 675 324Q573 324 540 406H483Q479 324 371 324Q271 324 243 426H196Q191 330 70 330Q28 330 0 367Z',seas)
   let bridge=river+line('M0 345Q117 264 221 393Q337 229 512 373Q635 242 839 360',yellow,3)+rect(0,286,900,7,cream)+rect(0,279,900,8,seas)+rect(0,273,900,3,seas)
   bridge+=hair(80,i=>'M'+12*i+' 273v8',seas,2)
   let tram=rect(-8,-10,231,53,seas)+rect(0,-5,216,43,'#f95127')+rect(-5,16,226,6,cream)+list(10,i=>rect(6+i*21,-1,16,17,cream)+rect(6+i*21,1,4,16,'#3e4441'))+rect(0,32,216,4,yellow)+line('M66 -10l18 -19 -18 -14h32',seas,4)
   bridge+=group('translate(323 236)',tram)
   bridge+=line('M0 155Q193 205 290 191Q490 203 592 185Q752 211 900 180M0 188Q320 176 568 148T900 113',seas,2)
   for(let x of [290,592,840,67]) bridge+=line(`M${x} 280v-125q0 -20 25 -20h12m-48 33h56`,seas,4)+circle(x+29,135,8,cream)
   let bank=path('M-15 386Q81 374 172 463L297 600H0ZM912 335Q760 411 689 472L514 600H900Z','#0d2730')
   bank+=path('M900 416 794 453 741 494 900 468Z','#416b6a')+line('M910 354 592 543M910 370 592 567M0 398 206 540M0 419 206 550','#ffb254',3)
   bank+=hair(9,i=>`M${735+21*i} ${458-i*13}v46`,seas,8)
   // 紧靠河沿的候车人和一把红伞
   bank+=group('translate(688 437)',path('M-6 -21Q-27 -34 -13 -47A13 13 0 0 1 8 -41L8 -23 24 23 42 56H-29L-38 50Z','#10222c')+line('M-14 50l7 58m21 -58 7 58M-8 106h-14m42 0h-14','#10222c',10)+line('M-12 7l-13 -83',cream,3)+path('M-98 -30Q-64 -115 52 -64Q18 -68 -2 -54Q-39 -56 -51 -39Q-72 -45 -98 -30Z',red)+line('M-96 -32Q-56 -116 51 -64M-51 -40Q-49 -73 -23 -78Q-7 -70 -2 -54',yellow,2))
   bank+=group('translate(688 437)',line('M-6 -21Q-27 -34 -13 -47A13 13 0 0 1 8 -41M-6 -21L-38 50L-14 56L-7 108H-21M14 56L21 108H7M9 -22L24 23L42 56H26','#ec8844',2))
   bank+=line('M300 445l75 7 70 -6 -19 13h-99ZM366 444V411M366 414l-48 26 28 -2Z',seas,5)
   let plate=sky+water+bridge+bank+punch(cream,seas)
   if(id==='bay')plate+=hair(100,i=>`M${~~(rnd()*970)} ${~~(rnd()*600)}l-12 29`,'#ffefc380',1.3)
   return svg(plate,'傍晚，一辆电车越过水面。撑伞的人在岸边，桥中央有一处圆孔。',defs)
 }
 if(id==='light'){
   const defs=grad('foil',['#875431','#f1bb61','#f6e398','#ce863d','#86532e','#efd185'],false)+grad('slab',['#342239','#26192b','#110e21'])
   let work=rect(0,0,900,600,url('slab'))+circle(450,300,270,url('foil'))
   work+=hair(11,i=>'M'+(225+i*45)+' 17v565','#3e2836',1.3)
   work+=hair(12,i=>'M180 '+(55+i*45)+'H720','#5e3529',.65)
   work+=list(96,i=>group('rotate('+(i*3.75)+' 450 300)',rect(449,15,i%4===0?3:1,i%4===0?19:7,'#edc176')))
   // A folded walkway, material edges deliberately kept in register.
   work+=path('M30 438 328 303 490 336 741 209 888 219 874 252 748 237 516 389 362 344 28 521Z','#2a2036')+line('M26 477 341 324 501 359 744 222 875 236','#ba8440',3)
   function flower(x,y,s,a){
     return group(`translate(${x} ${y}) rotate(${a}) scale(${s})`,path('M-1 0Q12 178 -9 410H-15L-7 65Q-3 1 -1 0','#1d5147')+
        path('M-10 259Q-56 243 -58 81Q-17 210 -10 259M-3 324Q-14 185 54 96Q28 185 -3 324','#17443c')+line('M-51 124Q-24 199 -13 247M0 274L42 131','#6b9966',2)+
        list(5,i=>group(`rotate(${i*72})`,path('M0 -5Q-16 -8 -31 -34Q-42 -72 -17 -63Q-8 -89 11 -70Q39 -79 30 -41Q23 -19 0 -5Z',i%2?'#35419b':'#18264f')+line('M0 -8Q-18 -24 -18 -50M0 -6Q14 -28 17 -56M0 -21L2 -67','#8c84cf',1)+path('M0 0 -9 -20 2 -44 8 -26Z',yellow)))+
        circle(0,0,11,'#fcdb94'))
   }
   for(let f of [[155,214,1.07,-21],[239,319,.88,-3],[324,201,.67,11],[333,427,1,-13],[706,193,1,6],[824,123,.86,14],[605,293,.71,1],[843,370,1.44,10],[711,413,1.15,12],[79,389,1.32,-17]])work+=flower(...f)
   work+=line('M435 223h-62v61M465 223h62v61M373 317v60h62M527 317v60h-62',cream,3)+punch(cream,'#26192b')
   return svg(work,'金色屏面、折廊和蓝花。中心方框对准同一个圆孔。',defs)
 }
 if(id==='print'){
   const zinc='#dcff39',black='#1a1721',pink='#f55388',blue='#68e3ff'
   let poster=rect(0,0,900,600,black)+path('M-30 99 410 3 900 69 894 575 517 520 27 594Z',zinc)
   poster+=group('rotate(-17 450 300)',hair(50,i=>`M-66 ${i*12}h1080`,black,2))
   poster+=path('M0 223 70 213 63 219 162 211 361 110 875 137 908 261 783 368 886 415 41 553Z',pink)
   poster+=list(132,i=>circle(~~(rnd()*920),~~(rnd()*600),~~(rnd()*6)+1,i%3?black:cream))
   let r='M94 482V103H282C476 103 470 309 363 329L450 482H316L247 346H222V482ZM222 196V260H277C324 260 322 196 277 196Z'
   let three='M489 112Q780 26 797 198Q800 258 744 284Q835 322 798 412Q749 533 480 464L494 367Q680 428 681 354Q681 323 560 335V251Q685 257 677 216Q663 168 499 208Z'
   const letters=(c)=>path(r+three,c,'fill-rule="evenodd"')
   poster+=group('translate(20 12) skewX(-5)',letters(blue))+group('skewX(-5)',letters(black))
   poster+=`<g class="overprint">${line('M493 174Q402 278 532 301Q416 373 501 424','#241924',69)}${line('M483 152Q394 283 512 297Q395 358 491 448',blue,9)}</g>`
   poster+=line('M28 532 715 487 691 508 930 462',cream,8)+line('M20 92 97 41 57 135 188 60',pink,14)+punch(cream,black)
   return svg(poster,'R3 套印海报。第二层在数字左侧留下两段弧线。')
 }
 if(id==='study'){
   const blue='#1645b2'
   let s=rect(0,0,900,600,'#f5ecd6')+hair(40,i=>`M${i*25} 0v600M0 ${i*25}h900`,'#cfc7ae',.7)
   s+=rect(80,100,175,200,blue)+rect(651,300,175,200,blue)+circle(737,204,96,red)+circle(164,395,95,red)
   s+=hair(18,i=>`M111 ${131+i*7}h225L568 ${468-i*7}h222`,blue,6)
   s+=hair(18,i=>`M111 ${131+i*7}h225L568 ${468-i*7}h222`,'#f5ecd6',2)
   s+=hair(18,i=>`M110 ${469-i*7}h226L568 ${131+i*7}h222`,seas,4)+punch('#f5ecd6',seas)
   return svg(s,'两束平行的线穿过同一个圆孔。')
 }
 let rings=rect(0,0,900,600,seas)
 rings+=list(53,i=>circle(450,300,46+7*i,'none',`stroke="${i%6===0?yellow:'#468c89'}" stroke-width="${i%6===0?4:1}" stroke-dasharray="${i+17} 3"`))
 rings+=path('M0 180 449 300 0 419ZM900 180 450 300 900 419Z',red)+punch(cream,seas)
 return svg(rings,'两扇朱色页合拢，切口叠在同一个位置。')
}
module.exports={makeScene}
