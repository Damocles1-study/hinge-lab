const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {base,logic,read}=require('../共用/contract.cjs')
const {mark,names}=require('../设计/mark.cjs')
const {makeScene}=require('../设计/scenes.cjs')
const put=(name,s)=>fs.writeFileSync(path.join(base,name),s.trim()+'\n')
for(const dir of ['设计/标记','设计/原画']) fs.mkdirSync(path.join(base,dir),{recursive:true})
const items={
 study:'两条路，为什么一扇门就能堵住？',
 bay:'18:15 停止检票。侧廊要走五分钟。',
 light:'票面那条白线，挪一挪灯还在吗？',
 print:'两版油墨，把 3 印成了 8。',
 port:'在另一块屏幕上，复算这张票。',
 hill:'把相机阈值从第一批带到下一批。'
}
const icon=k=>'<span class="icon">'+mark(k)+'</span>'
const art=k=>makeScene(k).replace('<svg ','<svg class="scene" ')
for(const k in names){
 for(const v of ['color','mono','inverse','mini'])put('设计/标记/'+k+'-'+v+'.svg',mark(k,v))
 if(k!=='hill')put('设计/原画/'+k+'.svg',makeScene(k))
}
const home=`<section class="intro">
 <div><div class="eyebrow">洄湾夜场　/　R3</div>
 <h1 class="headline">两条路，<br>怎么都堵了？</h1>
 <p>傍晚六点零七分，电车到站。八分钟后，展馆停止检票。地图上明明画着两条路，偏偏只关了一扇门。</p>
 <div class="commands"><a href="#study" class="action primary">摊开路线图　→</a><a class="link" href="#film">▷　看六格分镜</a></div></div>
 <figure class="ticket">${art('heye')}<figcaption class="rip"><b>R3</b><span>18:07　→　18:15</span><i aria-hidden="true"></i><span>№ 0018</span></figcaption></figure>
</section><div class="slug" id="works"><h2>凭票入场</h2><span>随处开始，换页时保留同一张票。</span></div>
<section class="shelf">${Object.entries(items).map(([k,v])=>`<a href="#${k}"><figure>${k==='hill'?'<svg class="scene" viewBox="0 0 900 600" aria-hidden="true"><rect width="900" height="600" fill="#d7dfc8"/><circle cx="450" cy="245" r="160" fill="#fcf0ca"/><path d="M0 312 144 180 280 285 394 205 545 320 735 89 900 245V600H0Z" fill="#85a193"/><path d="M0 470 150 310 250 412 450 231 690 433 777 338 900 466V600H0Z" fill="#396854"/><path d="M0 380 243 513 649 329 900 540V600H0Z" fill="#122d2e"/><circle cx="450" cy="300" r="34" fill="#ffeac1"/><circle cx="450" cy="300" r="21" fill="#122d2e"/></svg>':art(k)}</figure><h3>${icon(k)}${names[k]}</h3><p>${v}</p></a>`).join('')}</section>`
const page=`<!doctype html>
<html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>合页　洄湾夜场</title><style>${read('共用/sheet.css')}</style></head>
<body><div class="wrap">
<header class="mast"><a class="family" href="#home">${icon('heye')}合页 <em>HEYE</em></a><nav class="nav" aria-label="主导航"><a href="#works">作品</a><a href="#port">接票</a><a href="#how">换设备</a></nav></header>
<noscript><p class="silent">这台设备只能预览。请用支持 JavaScript 的浏览器打开。纸上也可以试，把 S→A→X→C→T 与 S→B→X→D→T 写在一起，划掉 X。再画一条 A→C。哪条路能留下来？</p></noscript>
<main tabindex="-1" id="page">${home}</main>
<footer class="between colophon"><span>合页　01　／　合成练习 · 离开文件前记下短码</span><a href="#port" id="ticket-link">取票</a></footer></div>
<script>
'use strict';
const blueprint=/*SHEET_VALUE*/;
const carried=/*TICKET_VALUE*/;
${logic}
const titles=${JSON.stringify(names)}
${read('共用/desk.js')}
</script></body></html>`
const assemble=vm.runInNewContext('('+read('共用/desk.js').match(/function carry[\s\S]*?\n}/)[0]+')')
const html=assemble(page,null)
put('index.html',html)
console.log('index.html',Buffer.byteLength(html),'bytes')
