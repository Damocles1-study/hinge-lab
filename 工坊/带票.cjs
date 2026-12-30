// 只处理本项目的发行页和 H1 条件。无需打开浏览器，也不读取浏览器数据。
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {base,read,api:{Pass}}=require('../共用/contract.cjs')

function ticket(input){
  return Pass.print(Pass.read(input))
}
function render(input){
  const code=ticket(input)
  const raw=fs.readFileSync(path.join(base,'index.html'))
  const checksum=read('验收/证据/本版.sha256').match(/^([0-9a-f]{64})  index\.html$/m)
  if(!checksum || createHash('sha256').update(raw).digest('hex')!==checksum[1])
    throw Error('index.html 与本版记录不符，未写文件。')
  // 与生成器保持一致。排除文件尾换行，只替换外层程序的唯一初始值。
  const text=raw.toString('utf8').trim()
  const marker='\nconst carried=null;\n'
  if(text.split(marker).length!==2)throw Error('当前页面不支持此版带票格式。')
  return text.replace(marker,()=>'\nconst carried='+JSON.stringify(code)+';\n')
}
function save(input){
  const code=ticket(input)
  const content=render(code)
  const dir=path.join(base,'随行')
  if(!fs.lstatSync(dir).isDirectory())throw Error('随行目录不可用。')
  const file='合页-'+code+'.html'
  const out=path.join(dir,file)
  try{
    fs.writeFileSync(out,content,{flag:'wx'})
  }catch(error){
    if(error.code!=='EEXIST')throw error
    const previous=fs.lstatSync(out)
    if(!previous.isFile()||previous.size!==Buffer.byteLength(content)||fs.readFileSync(out,'utf8')!==content)
      throw Error('已有同名文件且内容不同，原件未动。')
  }
  return '随行/'+file
}
module.exports={render}
if(require.main===module){
  try{
    if(process.argv.length!==3)throw Error('用法　node 工坊/带票.cjs H1-11111-048-86')
    console.log(save(process.argv[2]))
  }catch(error){ console.error(error.message);process.exitCode=2 }
}
