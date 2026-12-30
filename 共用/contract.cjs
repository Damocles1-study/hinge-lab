const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const base=path.join(__dirname,'..')
const read=name=>fs.readFileSync(path.join(base,name),'utf8').trim()
const units=['栖山/bridge','反例书房/paths','洄湾/clock','借光馆/light','错版社/proof','渡口/pass']
const logic=units.map(s=>read('作品/'+s+'.js')).join('\n')
const api=vm.runInNewContext(logic+'\n;({Paths,Bay,Light,Pass,Crossing,Proof})')
module.exports={base,read,logic,api}
