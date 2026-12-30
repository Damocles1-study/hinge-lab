/* 合成试片。只有 3、6 受灯位影响，数值是教学查表，非照度预测。 */
const Light={
  table:[[Crossing.next[2][0],Crossing.next[5][0]],[38,55],[26,34]],
  sample(l){
    const data=Crossing.next.map(a=>a.slice())
    ;[data[2][0],data[5][0]]=this.table[l]
    return data
  },
  inspect(l,n){
    const data=this.sample(l)
    return {data,...Crossing.score(n,data)}
  }
}
