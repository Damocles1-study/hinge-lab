const Bay=({
  clock:m=>m==null?'无路可走':'18:'+String(m).padStart(2,'0'),
  trip(s,res=Paths.solve(s)){
    const departure=s.e?5:7
    const route=res.routes[0]
    const arrival=route?departure+route.time:null
    const stops=[['S',departure]]
    if(route)for(const k of route.keys)stops.push([k[1],stops[stops.length-1][1]+res.edges.find(x=>x.k===k).time])
    return {departure,stops,arrival,admit:arrival!==null&&arrival<=15}
  }
})
