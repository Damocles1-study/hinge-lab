/* 两扇页的内缘各留半孔。实心轮廓在单色下也可分辨。 */
const sides={
  heye:'M26 8 46 2V40L26 46V31A7.28 7.28 0 0 0 26 17Z',
  study:'M26 7H46V16H37V32H46V41H26V31A7.28 7.28 0 0 0 26 17Z',
  bay:'M26 8H36Q46 8 46 18V22H35V26H46V30Q46 40 36 40H26V31A7.28 7.28 0 0 0 26 17Z',
  light:'M26 2Q46 7 46 24T26 46V31A7.28 7.28 0 0 0 26 17Z',
  print:'M26 7 46 3 41 17 47 19 40 41 26 44V31A7.28 7.28 0 0 0 26 17Z',
  port:'M26 7H46L40 15 46 24 40 33 46 41H26V31A7.28 7.28 0 0 0 26 17Z',
  hill:'M26 13 34 4 46 23V43L26 38V31A7.28 7.28 0 0 0 26 17Z'
}
const names={heye:'合页',study:'反例书房',bay:'洄湾',light:'借光馆',print:'错版社',port:'渡口',hill:'栖山'}
const colors=['#ce4028','#214ab8','#136868','#99621f','#92215e','#a53f28','#306a58']
function mark(key,kind='color'){
  const mini=kind==='mini'
  const ink=kind==='inverse'?'#fff9ec':'#132a2b'
  const page=kind==='color'?colors[Object.keys(names).indexOf(key)]:ink
  const gap=mini?3:2
  let left=`M${24-gap} 8 2 2V40L${24-gap} 46V31A7.28 7.28 0 0 1 ${24-gap} 17Z`
  // 圆孔需从相邻的实心页上扣除
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><path fill="${ink}" d="${left}"/><path fill="${page}" d="${sides[key]}"${mini?' transform="translate(1 0)"':''}/></svg>`
}
module.exports={names,mark,colors}
