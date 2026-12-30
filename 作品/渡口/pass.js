const Pass=(()=>{
  const initial=Object.freeze({g:0,p:0,e:0,l:0,i:0,n:48})
  const choices={g:['原路','加侧廊','北线加宽'],p:['畅通','关中门 X','断路 AX'],e:['18:07','18:05'],l:['正光','侧光','擦边光'],i:Proof.labels}
  // 只检出一部分抄写错误，不认证身份。
  function print(s){
    if(!s||Object.keys(s).length!==6||Object.keys(initial).some(k=>!Number.isInteger(s[k])||s[k]<0||s[k]>(k==='n'?100:choices[k].length-1)))throw Error('票面条件超出范围。')
    const stem=[s.g,s.p,s.e,s.l,s.i,String(s.n).padStart(3,'0')].join('')
    return 'H1-'+stem.slice(0,5)+'-'+stem.slice(5)+'-'+String(Number(stem)%97).padStart(2,'0')
  }
  function read(input){
    if(typeof input!=='string'||input.length>30)throw Error('只接收合页 H1 短码。')
    const code=input.trim().toUpperCase()
    const hit=/^H1-([0-2])([0-2])([01])([0-2])([0-2])-(\d{3})-\d{2}$/.exec(code)
    if(!hit)throw Error('请输入 H1 开头的完整短码，保留短横线。')
    const [,g,p,e,l,i,n]=hit.map(Number),s={g,p,e,l,i,n}
    if(print(s)!==code)throw Error('短码没对上。逐组核对数字，原票已保留。')
    return s
  }
  function describe(s){
    return Object.keys(choices).map(k=>choices[k][s[k]]).concat('阈值 '+s.n).join(' · ')
  }
  function old(s){
    // 原入口输出只有 ASCII 键和固定值。先拒绝重复键、转义键及异常体积。
    if(typeof s!=='string'||s.length>2048||/[^\x09\x0a\x0d\x20-\x7e]|\\/.test(s)||(s.match(/:/g)||[]).length!==7)
      throw Error('请选用栖山相机题原版 A 批 JSON，限 2 KB。')
    return Crossing.parse(s)
  }
  function receipt(s){
    const g=Paths.solve(s), t=Bay.trip(s,g), c=Light.inspect(s.l,s.n)
    const facts=[g.edge.length,g.vertex.length,g.flow.length,t.arrival??'X',c.missed.join('')||'0',c.blocked.join('')||'0']
    return 'W1-'+print(s).slice(3)+'/'+facts.join('/')
  }
  function verify(s,raw){
    if(typeof raw!=='string'||raw.length>64||raw.trim().toUpperCase()!==receipt(s))throw Error('回执和当前票不一致。核对票码、题版与计算结果。')
    return '六项结果与本页重算一致。无法凭此确认设备或作者。'
  }
  return {initial,choices,print,read,describe,old,receipt,verify}
})()
