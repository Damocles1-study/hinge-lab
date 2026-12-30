const {api,base,read}=require('../共用/contract.cjs')
const assert=require('node:assert/strict')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const {Pass,Paths,Bay,Light,Crossing}=api
const q=Pass.initial
const data=spawnSync('python3',['-B',path.join(base,'随行/复算.py'),'--sweep'],{encoding:'utf8',maxBuffer:4096*1024})
assert.equal(data.status,0,data.stderr)
const solved=data.stdout.trim().split(/\r?\n/), seen=new Set()
let count=0
for(let g=0;g<3;g++)for(let p=0;p<3;p++)for(let e=0;e<2;e++)for(let l=0;l<3;l++)for(let i=0;i<3;i++)for(let n=0;n<=100;n++){
 const s={g,p,e,l,i,n},code=Pass.print(s)
 assert(!seen.has(code))
 seen.add(code)
 assert.equal(JSON.stringify(Pass.read(code)),JSON.stringify(s))
 assert.equal(Pass.receipt(s),solved[count])
 assert.match(Pass.verify(s,solved[count++]),/一致/)
}
assert.equal(count,16362)
assert.equal(count,solved.length)
console.log('PASS H1 / W1 · '+count+' 组唯一、回读、复算，Node 与 Python 全部一致')
const rows=[
 [0,0,2,1,2,13],[0,1,0,0,0,null],[0,2,1,1,1,14],
 [1,0,2,2,2,13],[1,1,1,1,1,16],[1,2,2,2,2,14],
 [2,0,2,1,3,13],[2,1,0,0,0,null],[2,2,1,1,1,14]]
for(const [g,p,m,k,f,a] of rows){
 const s={...q,g,p},r=Paths.solve(s)
 assert.deepEqual([r.edge.length,r.vertex.length,r.flow.length,Bay.trip(s).arrival],[m,k,f,a])
 assert.equal(Bay.trip({...s,e:1}).arrival,a===null?null:a-2)
}
assert.equal(Paths.solve(q).sep,'X')
assert.equal(Bay.trip({...q,g:1,p:1}).admit,false)
assert.equal(Bay.trip({...q,g:1,p:1,e:1}).admit,true)
assert.equal(Bay.trip(q,{routes:[{time:8,keys:[]}]}).admit,true)
console.log('PASS 图与时刻 · 9 种路况 × 2 个时刻，门限等于 15 分')
const arr=(r,m,b)=>{assert.equal(r.missed.join(''),m);assert.equal(r.blocked.join(''),b)}
arr(Crossing.make(48),'','37')
arr(Crossing.score(48,Crossing.next),'6','37')
arr(Crossing.score(43,Crossing.next),'','357')
arr(Light.inspect(0,62),'26','')
arr(Light.inspect(1,48),'','7')
arr(Light.inspect(2,48),'6','7')
for(let n=0;n<=100;n++){
 const x=Crossing.make(n)
 assert.equal(JSON.stringify(Pass.old(JSON.stringify(x))),JSON.stringify(x))
 assert.equal(JSON.stringify(Pass.old(JSON.stringify(x,null,2))),JSON.stringify(x))
 const y=Crossing.score(n,Crossing.next)
 arr(Light.inspect(0,n),y.missed.join(''),y.blocked.join(''))
}
const old=Crossing.make(48)
const bad=[{...old,threshold:101},{...old,threshold:1.5},{...old,threshold:true},{...old,version:2},{...old,batch:'B'},{...old,user:'a'},{...old,blocked:[7,3]},{...old,missed:[5]},{...old,threshold:null},{...old,caseId:'other'},[],null,{}].map(x=>JSON.stringify(x))
bad.push('','{{',' '.repeat(2049),JSON.stringify(old).replace('{','{"version":1,'),JSON.stringify(old).replace('threshold','thresh\\u006Fld'))
for(const x of bad)assert.throws(()=>Pass.old(x))
console.log('PASS 栖山 A 批 · 101 档 × 2 种 JSON 格式，'+bad.length+' 个拒收例，B 批与正光相同')
const valid=Pass.print(q)
const mistakes=[valid.replace('H1','H2'),valid+'X','',undefined,{},'H1-00200-000-00','H1-00000-101-04',valid.replace('048',' 48'),'<svg onload=0>',valid.repeat(20)]
for(let i=3;i<valid.length;i++)if(/\d/.test(valid[i]))for(let j=0;j<10;j++)if(j!==Number(valid[i]))mistakes.push(valid.slice(0,i)+j+valid.slice(i+1))
mistakes.forEach(x=>assert.throws(()=>Pass.read(x)))
for(const k in q)for(const v of [NaN,-1,101,Infinity,'0',null,false,1.2])assert.throws(()=>Pass.print({...q,[k]:v}))
assert.throws(()=>Pass.verify({...q,p:1},Pass.receipt(q)))
assert.throws(()=>Pass.verify(q,Pass.receipt(q).replace('/37','/73')))
assert.throws(()=>Pass.verify(q,undefined))
for(const x of ['H1-00200-000-00','H1-00000-101-04','H1-00000-048-47','h2-00000-048-48',' / ']){
 const res=spawnSync('python3',['-B',path.join(base,'随行/复算.py'),x],{encoding:'utf8'})
 assert.equal(res.status,2);assert.equal(res.stdout,'')
}
console.log('PASS 拒收 · '+mistakes.length+' 个短码、48 个字段范围、3 个回执、5 个脚本输入')
console.log('初始票',valid,Pass.receipt(q))
