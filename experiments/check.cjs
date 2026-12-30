// Compare three states of the public seven-stop map with its five-node reduction.
'use strict'
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const {api: {Paths}} = require('../共用/contract.cjs')
const path = require('node:path')

const states = [0,1,2].map(p => Paths.solve({g:0,p}))
const roads = new Set(Array.from(states[0].edges, e => e.k))
assert.deepEqual(roads, new Set(['SA','SB','AX','BX','XC','XD','CT','DT']))
assert.ok(states[0].edges.every(e=>e.cap===1))
// Suppress original B and D on the two unbranched chains. Rename X to B.
const chains = {SA:['SA'], SB:['SB','BX'], AB:['AX'], BC:['XC'], BT:['XD','DT'], CT:['CT']}
const reduced = states.map(s => {
  const names = new Set(Array.from(s.edges, e => e.k))
  return Object.keys(chains).filter(e => chains[e].every(k => names.has(k)))
})
const script = [
  'import json, runpy, sys',
  'module = runpy.run_path(sys.argv[1])',
  'cases = json.load(sys.stdin)',
  'def values(edges):',
  '    edge, vertex, _arc_cut, _vertex_cut, flow = module["check"](edges)',
  '    return [len(edge), len(vertex), flow]',
  'counts, sample = module["enumerate_graphs"]()',
  'print(json.dumps([list(map(values,cases)), sorted(sample[0]),',
  '                  sorted([a,b,c] for (a,b),c in counts.items())]))'
].join('\n')
const windows = process.platform === 'win32'
const args = ['-I','-B','-c',script,path.join(__dirname,'five_nodes.py')]
if(windows) args.unshift('-3')
const result = spawnSync(windows?'py':'python3',args,{input:JSON.stringify(reduced),encoding:'utf8'})
if(result.error) throw result.error
assert.equal(result.status,0,result.stderr)
const [observed,example,summary] = JSON.parse(result.stdout)
const expected = states.map(s=>[s.edge.length,s.vertex.length,s.flow.length])
assert.deepEqual(expected,[[2,1,2],[0,0,0],[1,1,1]])
assert.deepEqual(observed,expected)
assert.deepEqual(example,reduced[0].slice().sort())
assert.deepEqual(summary,[[0,0,1200],[1,1,2016],[2,1,48],[2,2,768],[3,3,64]])
console.log('PASS 原路、关 X、断 AX 三种通行状态与五点图逐项相符。')
console.log('PASS 4096 张有向图，48 张可走两条边不交的路线，却只能选一条内部点不交的路线。')
