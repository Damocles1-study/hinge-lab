// Public, synthetic observations only. This module never opens a learner's store.
const Crossing=(()=>{
 const sample=Object.freeze([[12,0],[53,1],[64,0],[91,1],[30,0],[48,1],[49,0],[76,1]].map(Object.freeze))
 const next=Object.freeze([[15,0],[50,1],[61,0],[94,1],[47,0],[43,1],[51,0],[70,1]].map(Object.freeze))
 const threshold=n=>Number.isInteger(n)&&n>=0&&n<=100
 function score(n,items=sample){
  if(!threshold(n))throw Error('阈值超出本题范围。')
  const missed=[],blocked=[]
  items.forEach(([v,truth],i)=>{
   if(v<n&&truth)missed.push(i+1)
   if(v>=n&&!truth)blocked.push(i+1)
  })
  return {missed,blocked}
 }
 function make(n){
  const {missed,blocked}=score(n)
  return {protocol:'qishan.case',version:1,caseId:'inspection.lake.01',batch:'A',threshold:n,missed,blocked}
 }
 function parse(s){
  if(typeof s!=='string'||s.length>2048)throw Error('只接受 2 KB 以内的练习单。')
  let x
  try{x=JSON.parse(s)}catch{throw Error('读不懂这个文件。请使用相机阈值演示导出的 JSON。')}
  if(!x||x.protocol!=='qishan.case'||x.caseId!=='inspection.lake.01'||x.version!==1||x.batch!=='A')throw Error('请使用栖山相机记录第 1 版的 A 批练习单。')
  const expected=make(x.threshold)
  if(Object.keys(x).length!==Object.keys(expected).length||!Object.keys(expected).every(k=>JSON.stringify(x[k])===JSON.stringify(expected[k])))throw Error('有额外字段或记录与本题不符，已停止导入。')
  return expected
 }
 function save(filename,text,type){
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type}))
  link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 return Object.freeze({sample,next,score,make,parse,save})
})()
if(typeof module!=='undefined')module.exports=Crossing
