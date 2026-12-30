/* 有向无环图。路线和割从不同方向穷举，不把容量当成道路数。 */
const Paths=(()=>{
  const vertices='SABXCDT', middle='ABXCD'
  const roads={SA:2,SB:3,AX:1,BX:1,XC:1,XD:2,CT:2,DT:2,AC:5}
  const sets=str=>Array.from({length:2**str.length},(_,i)=>[...str].filter((_,j)=>i&(1<<j)).join(''))
  function network({g,p}){
    return Object.keys(roads).filter(k=>(k!=='AC'||g===1)&&(p!==1||!k.includes('X'))&&(p!==2||k!=='AX'))
      .map(k=>({k,u:k[0],v:k[1],cap:g===2&&['SA','AX','XC','CT'].includes(k)?2:1,time:roads[k]}))
  }
  function solve(state){
    const edges=network(state),routes=[]
    function walk(nodes,keys,time){
      const end=nodes.slice(-1)
      if(end==='T'){routes.push({nodes,keys,time});return}
      for(const edge of edges) if(edge.u===end&&!nodes.includes(edge.v)) walk(nodes+edge.v,[...keys,edge.k],time+edge.time)
    }
    walk('S',[],0)
    routes.sort((a,b)=>a.time-b.time||a.nodes.localeCompare(b.nodes))
    function pack(type){
      let best=[]
      const used={}
      function add(from,chosen){
        if(chosen.length>best.length)best=chosen
        for(let i=from;i<routes.length;i++){
          const r=routes[i], keys=type==='vertex'?[...r.nodes.slice(1,-1)]:r.keys
          if(keys.some(k=>(used[k]||0)>=(type==='flow'?edges.find(e=>e.k===k).cap:1)))continue
          keys.forEach(k=>used[k]=(used[k]||0)+1)
          add(type==='flow'?i:i+1,chosen.concat(r.nodes))
          keys.forEach(k=>used[k]--)
        }
      }
      add(0,[])
      return best
    }
    const edge=pack('edge'),vertex=pack('vertex'),flow=pack('flow')
    const cuts=sets(middle).map(part=>{
      const side='S'+part,cut=edges.filter(e=>side.includes(e.u)&&!side.includes(e.v))
      return {side,keys:cut.map(e=>e.k),cost:cut.reduce((s,e)=>s+e.cap,0)}
    })
    const min=cuts.reduce((a,b)=>a.cost<=b.cost?a:b)
    const few=cuts.reduce((a,b)=>a.keys.length<=b.keys.length?a:b)
    const sep=sets(middle).filter(set=>routes.every(r=>[...set].some(v=>r.nodes.includes(v)))).sort((a,b)=>a.length-b.length)[0]
    if(flow.length!==min.cost||edge.length!==few.keys.length||vertex.length!==sep.length)throw Error('路径和割不一致，停止交接。')
    return {routes,edges,edge,vertex,flow,min,few,sep}
  }
  return {network,solve,vertices}
})()
