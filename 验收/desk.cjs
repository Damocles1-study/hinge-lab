/* 运行交付 HTML 内原脚本，最小宿主只提供状态和事件，不能替代浏览器。 */
const {base,read}=require('../共用/contract.cjs')
const fs=require('node:fs')
const {tmpdir}=require('node:os')
const {spawnSync}=require('node:child_process')
const {join}=require('node:path')
const {render}=require('../工坊/带票.cjs')
const assert=require('node:assert/strict'),vm=require('node:vm')
// 在干净的临时目录调用实际命令行，不依赖读者保存的票据，也不向项目目录写文件。
function checkTicketFile(token){
 const root=fs.mkdtempSync(join(tmpdir(),'hinge-check-'))
 try{
  for(const item of ['index.html','作品','共用/contract.cjs','工坊/带票.cjs','验收/证据/本版.sha256']){
   fs.cpSync(join(base,item),join(root,item),{recursive:true})
  }
  fs.mkdirSync(join(root,'随行'))
  const run=()=>spawnSync(process.execPath,['工坊/带票.cjs',token],{cwd:root,encoding:'utf8',timeout:15000})
  const file=join(root,'随行','合页-'+token+'.html')
  const first=run()
  assert.equal(first.status,0,first.stderr)
  assert.equal(fs.readFileSync(file,'utf8'),render(token))
  assert.equal(run().status,0,'同内容再次生成应成功')
  const local='保留现有版本'
  fs.writeFileSync(file,local)
  const conflict=run()
  assert.equal(conflict.status,2)
  assert.match(conflict.stderr,/已有同名文件且内容不同/)
  assert.equal(fs.readFileSync(file,'utf8'),local)
 }finally{
  fs.rmSync(root,{recursive:true,force:true})
 }
}
const html=read('index.html'),src=html.split('<script>')[1].split('</script>')[0]
const body=html.split('<main tabindex="-1" id="page">')[1].split('</main>')[0]
assert(!/fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB|navigator\.|import\(|<iframe|<form|onload=|<script src/.test(html))
assert(html.includes("connect-src 'none'"))
const stub={outerHTML:'<i></i>',setAttribute(){},dataset:{},querySelector(){return stub},querySelectorAll(){return []},focus(){},addEventListener(){},classList:{add(){},remove(){},toggle(){}},scrollIntoView(){},closest(){return this}}
const cache={},listeners={},events={},docEvents={}
function get(k){return cache[k]??=(Object.create(stub))}
const main=get('page')
main.innerHTML=body
main.addEventListener=(n,f)=>listeners[n]=f
const location={hash:''}
let downloaded,link
const document={...stub,createElement(){return link={click(){},remove(){}}},body:{append(){}},getElementById:get,addEventListener:(n,f)=>docEvents[n]=f}
let tick=null
const box=vm.createContext({document,location,Blob:class{constructor(parts){downloaded=parts.join('')}},URL:{createObjectURL(){return 'blob:synthetic'}},setTimeout(){},window:{scrollTo(){},addEventListener:(k,f)=>events[k]=f},clearInterval(){tick=null},setInterval(f){tick=f;return 1}})
vm.runInContext(src,box)
const go=key=>{location.hash='#'+key;events.hashchange()}
const val=code=>vm.runInContext(code,box)
const code=()=>val('Pass.print(state)')
const press=(id,dataset={})=>listeners.click({target:{...stub,id,dataset}})
const set=(key,num)=>press('',{set:key,v:String(num)})
const input=(id,value)=>listeners.input({target:{...stub,id,value,dataset:{}}})
async function test(){
 assert(main.innerHTML.includes('怎么都堵了'))
 for(const key of ['__proto__','constructor','unknown!']){go(key);assert.equal(main.innerHTML,body)}
 go('study');assert(main.innerHTML.includes('X'));set('p',1)
 assert(main.innerHTML.includes('没有一条路'))
 set('g',1);go('bay');assert(main.innerHTML.includes('18:16'));set('e',1);assert(main.innerHTML.includes('18:14'))
 go('light');set('l',1);input('n','55');assert(get('readings').innerHTML.includes('划痕'))
 go('print');set('i',2);press('peel');assert(get('peelLabel').textContent.includes('底版'));go('hill')
 assert(main.innerHTML.includes('value="55"'))
 go('port');let last=code()
 press('example');assert.equal(code(),last);press('dismiss');press('accept');assert.equal(code(),last)
 get('incoming').value='H1-00000-048-47';press('preview');press('accept');assert.equal(code(),last)
 press('example');press('accept');assert.equal(code(),'H1-11000-048-54')
 press('undo');assert.equal(code(),last)
 press('reset');assert.equal(code(),'H1-00000-048-48')
 press('write');get('check').value=get('result').textContent.split('　')[1];press('verify')
 assert(get('result').textContent.includes('一致'))
 const f=text=>listeners.change({target:{id:'aSheet',files:[{size:150,text}]}})
 const raw=val('JSON.stringify(Crossing.make(73))')
 let release
 const slow=f(()=>new Promise(resolve=>{release=resolve}))
 input('incoming','x');release(raw);await slow;press('accept');assert.equal(code(),'H1-00000-048-48')
 await f(()=>Promise.resolve(raw));press('accept');assert.equal(val('state.n'),73)
 await f(()=>Promise.resolve('oops'));assert(get('feedback').textContent.includes('未换票'))
 go('film');last=code();press('play');tick();assert.equal(val('frame'),1);press('play');assert.equal(tick,null)
 press('play');while(tick)tick()
 assert.equal(val('frame'),5);press('play');assert.equal(val('frame'),0)
 document.hidden=true;docEvents.visibilitychange();assert.equal(tick,null)
 go('study');assert.equal(code(),last)
 for(const page of ['home','study','bay','hill','light','film','print','port','how','works']){
  go(page);assert(!/undefined|NaN|\[object Object\]/.test(main.innerHTML))
 }
 location.hash=''
 const marker='NOT_FOR_EXPORT_607'
 get('incoming').value=marker
 main.innerHTML+=marker
 set('g',1);set('p',1);go('port')
 get('check').value=marker
 press('carry')
 assert.equal(link.download,'合页-'+code()+'.html')
 let packet=downloaded
 const expected=code()
 const sample='H1-11111-048-86'
 checkTicketFile(sample)
 assert.equal(render(expected),packet,'本地带票与页面实际导出必须逐字节一致')
 for(const token of ['H1-00000-048-48',sample,'H1-11000-048-54']){
   assert.equal(render(token),val('carry(blueprint,'+JSON.stringify(token)+')'))
 }
 for(const wrong of ['H1-00000-048-47','../随行','<script>','H1-00000-101-04',null])assert.throws(()=>render(wrong))
 console.log('PASS 首次导出、重复生成、同名保护。离线生成与页面导出同字节，错码、越界、路径及空输入拒收')
 for(let j=0;j<3;j++){
  assert(!packet.includes(marker))
  assert.equal(packet.split('<script>').length,2)
  assert.equal(packet.split('</script>').length,2)
  const next=vm.createContext({...box,location:{hash:''}})
  main.innerHTML=body
  vm.runInContext(packet.split('<script>')[1].split('</script>')[0],next)
  assert.equal(vm.runInContext('Pass.print(state)',next),expected)
  assert.equal(vm.runInContext('page',next),'port')
  const again=vm.runInContext('carry(blueprint,Pass.print(state))',next)
  assert.equal(again,packet)
  assert.equal(vm.runInContext('carry(blueprint,null)',next),html)
  packet=again
 }
 assert.throws(()=>val('carry(blueprint,"<script>")'))
 console.log('PASS 带票网页 · 3 次重新装载，状态相等、大小稳定、不含合成输入框内容，拒绝非法码')
 console.log('PASS 合成事件 · 10 个路由、跨页、旧 JSON、过期读取、预览、拒收、撤回、放映、离开停播。未启动浏览器。')
}
test().catch(e=>{console.error(e);process.exitCode=1})
