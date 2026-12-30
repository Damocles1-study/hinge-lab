const el=id=>document.getElementById(id), main=el('page'), home=main.innerHTML
const pictures={},icons={}
for(const key of Object.keys(titles)){
 const holder=key==='heye'?document:document.querySelector('.shelf [href="#'+key+'"]')
 pictures[key]=holder.querySelector('.scene').outerHTML
 icons[key]=holder.querySelector('.icon').outerHTML
}
// 只用发行模板和已校验的短码重建离线页，绝不序列化屏幕、文件或输入框。
function carry(blueprint,code){
  if(code!==null && Pass.print(Pass.read(code))!==code)throw Error('票码不能带走。')
  const string=JSON.stringify(blueprint).replaceAll('<','\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')
  return blueprint.replace('/*TICKET_VALUE*/',()=>JSON.stringify(code)).replace('/*SHEET_VALUE*/',()=>string)
}
let state=carried?Pass.read(carried):{...Pass.initial}, undo=null, page='',peek=false, frame=0,timer=0,review=null,revision=0
const ctl=(key,title)=>`<fieldset><legend>${title}</legend><div class="choices">${Pass.choices[key].map((label,j)=>`<button data-set="${key}" data-v="${j}" aria-pressed="${state[key]===j}">${label}</button>`).join('')}</div></fieldset>`
const link=(key,label= titles[key],primary=true)=>`<a class="action ${primary?'primary':''}" href="#${key}">${label}　→</a>`
const nav=(dest,text,other='port')=>`<div class="commands follow">${link(dest,text)}${link(other,titles[other],false)}</div>`
const stats=pairs=>`<div class="stats">${pairs.map(([label,val])=>`<div><span>${label}</span><b>${val}</b></div>`).join('')}</div>`
const listText=x=>x.length?x.join('、'):'无'
const bar=k=>`<div class="byline"><a class="family" href="#works">${icons[k]}${titles[k]}</a><a class="fig" href="#port">${Pass.print(state)}</a></div>`
const lab=(k,title,lead,left,right)=>`<article class="panel">${bar(k)}<header><h1 class="lab-title">${title}</h1><p class="lead">${lead}</p></header><div class="lab"><div class="stage">${left}</div><section>${right}</section></div></article>`
const summary=(label,inside,open=false)=>`<details ${open?'open':''}><summary>${label}</summary>${inside}</details>`
function map(state,result){
 const pts={S:[85,300],A:[227,155],B:[227,445],X:[450,300],C:[673,155],D:[673,445],T:[815,300]}
 const route=result.routes[0]
 const edges=Paths.network({...state,p:0}).map(({k,u,v,time,cap})=>{
   const [x1,y1]=pts[u],[x2,y2]=pts[v], midX=(x1+x2)/2,midY=(y1+y2)/2
   const on=result.edges.some(z=>z.k===k),fast=on&&route&&route.keys.includes(k),angle=Math.atan2(y2-y1,x2-x1)*180/Math.PI
   const color=on?fast?'#1645b2':'#334441':'#ad422e'
   return `<g stroke="${color}" fill="${color}"><path d="M${x1} ${y1} L${x2} ${y2}" stroke-width="${fast?10:5}" ${on?'':'stroke-dasharray="10 11"'}/><g transform="translate(${midX} ${midY}) rotate(${angle})"><path d="M-3 -13 19 0 -3 13Z"/></g></g><text text-anchor="middle" font-size="36" font-weight="700" x="${midX}" y="${midY-25}" fill="${color}">${on?time:'×'}</text>${cap===2&&on?`<text x="${midX}" y="${midY+52}" text-anchor="middle" fill="#803414" font-weight="700" font-size="32">×2</text>`:''}`
 }).join('')
 const dots=Object.entries(pts).map(([k,[x,y]])=>`<circle cx="${x}" cy="${y}" r="${k==='X'?39:32}" fill="${k==='X'?'#ac321d':'#102c30'}"/><text x="${x}" y="${y+14}" fill="white" font-size="40" font-weight="600" text-anchor="middle">${k}</text>`).join('')
 return `<svg class="map" role="img" aria-label="有向图，箭头为去向，点和边可在下方逐项阅读。" viewBox="0 0 900 600"><defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" stroke="#ddd7c6" stroke-width="1.7" fill="none"/></pattern></defs><rect width="900" height="600" fill="url(#grid)"/><text x="36" y="58" font-size="26" fill="#2545a9">R3 / 0018</text><text x="855" text-anchor="end" y="58" font-size="26">S → T</text>${edges}${state.p===1?'<path d="M400 250l100 100M400 350l100 -100" stroke="#ac321d" stroke-width="10"/><circle cx="450" cy="300" r="44" fill="#f0ebda"/>':''}${dots}</svg>`
}
function study(){
 const r=Paths.solve(state), t=Bay.trip(state,r)
 const words=r.flow.length===0?'关掉 X 后，没有一条路通到 T。试着加一条不经中门的侧廊。':
 state.p===1?'侧廊绕过了中门。要走多久，得再把每一段的分钟数加起来。':
 r.flow.length>r.edge.length?'加宽允许多通过一人。北线依旧是同一组边，中门也只有一个。':
 r.vertex.length<r.edge.length?'两条路线没共用一条边，却都要经过 X。关掉中门，看看还剩几条路。':
 r.vertex.length===2?'现在能选出两条连中间站都不共用的路线。再关中门试试。':'有一条路可走。对比断开 AX 和关掉整个 X，哪一次损失更大？'
 return lab('study','如果把中门关了呢？','从车站 S 走到展厅 T。箭头上的数字是分钟，每条路默认能过一人。分别试试断开 AX 和关掉 X。',
 `<figure>${map(state,r)}<figcaption>有路时粗线标出最快走法，虚线已断。×2 表示这条边的容量翻倍。<br><b>${t.arrival==null?'没有可走的路线':r.routes[0].nodes.split('').join(' → ')+'　'+Bay.clock(t.arrival)}</b></figcaption></figure>`+
 summary('逐条读图 · 当前开放的路',`<p>${r.edges.map(e=>e.u+' → '+e.v+'　'+e.time+' 分钟，容量 '+e.cap).join('<br>')}</p><p>全部可走路线　${listText(r.routes.map(x=>x.nodes+'（'+x.time+' 分）'))}</p>`),
 ctl('p','试一次封路')+ctl('g','只改一处设计')+
 `<div aria-live="polite">${stats([['边不交路径',r.edge.length],['内部点不交',r.vertex.length],['最大流',r.flow.length]])}<p class="notice">${words}</p></div>`+
 summary('展开验算 · 哪两个数不该混用？',`<p>边不交只要求不共用道路。内部点不交还要避开共同的中间站，起终点除外。最大流按边的容量计。本题不另限站点容量。</p>
 <p>最多能选的边不交路线　<code>${listText(r.edge)}</code>。${r.few.keys.length?"删除 "+listText(r.few.keys)+" 就能断开。":"已经不通，无需再删边。"}</p>
 <p>内部点不交路线　<code>${listText(r.vertex)}</code>。最少需去掉的中间站　<code>${listText([...r.sep])}</code>。</p>
 <p>逐人走法　<code>${listText(r.flow)}</code>。把 <code>${r.min.side}</code> 留在起点这侧，跨出去的边为 ${listText(r.min.keys)}，容量和为 ${r.min.cost}。</p>
 <p>网页枚举简单路径和 32 种起点侧集合，给出一组达到上界的走法。仅说明这个例子。加宽模式把 SA、AX、XC、CT 各改为容量 2。侧廊模式只加 A→C。</p>`)+
 nav('bay','带路线去赶末场'))
}
function bay(){
 const r=Paths.solve(state), t=Bay.trip(state,r),base=Bay.trip({...state,e:0})
 const explain=t.admit?'到门时还可以检票。'+(t.arrival===15?'正好踩线。':'还剩 '+(15-t.arrival)+' 分钟。'):
 t.arrival===null?'路断了。早出发也过不去，试试加侧廊。':'晚了 '+(t.arrival-15)+' 分钟。侧廊救得了断路，赶场还得提前。'
 return lab('bay','最后一班，等不等？','两次发车，共用一条路线。18:15 整还能进门。只计步行，不计排队。检票请看抵达时刻。',
 `<figure>${pictures.bay}<span class="clock">R3　${Bay.clock(t.departure)}</span><figcaption>${t.stops.map(([k,m])=>k+' '+Bay.clock(m)).join('　→　')}${t.arrival===null?'　→　中断':''}</figcaption></figure>`,
 ctl('e','电车到站')+ctl('p','路况')+ctl('g','改道或扩容')+
 `<div aria-live="polite">${stats([['原班抵达',Bay.clock(base.arrival)],['这次抵达',Bay.clock(t.arrival)]])}<p class="notice">${explain}</p></div>`+
 summary('重演一次晚到', '<p>关中门 X，加侧廊。S→A 走两分钟，A→C 走五分钟，C→T 再走两分钟。18:07 出发到门已是 18:16。提前到 18:05，到门就变成 18:14。</p><p>可以随时翻到馆内试片，错过检票不影响做实验。</p>')+nav('light','进馆看试片','study'))
}
function chart(data,result){
 const rows=data.map(([v,truth],i)=>{
  const msg=result.missed.includes(i+1)?'漏检':result.blocked.includes(i+1)?'错拦':'一致'
  return `<tr ${msg==='一致'?'':'class="hit"'}><td>${i+1}</td><td>${truth?'划痕':'完好'}</td><td>${v}</td><td>${msg}</td></tr>`
 }).join('')
 return `<table><thead><tr><th>片号</th><th>标注</th><th>分值</th><th>核对</th></tr></thead><tbody>${rows}</tbody></table>`
}
const dial=()=>`<label for="n">达到 <output id="threshold" for="n">${state.n}</output> 分即拦下　·　范围 0–100</label><input type="range" id="n" min="0" max="100" value="${state.n}"><div class="choices">${[43,48,50,55].map(j=>`<button data-set="n" data-v="${j}" aria-pressed="${state.n===j}">${j}</button>`).join('')}</div>`
const errors=r=>'漏检 '+(r.missed.length?r.missed.join('、')+' 号':'无')+'，错拦 '+(r.blocked.length?r.blocked.join('、')+' 号':'无')
function readLight(){
 const c=Light.inspect(state.l,state.n),b=Crossing.score(state.n,Crossing.next)
 const m=c.missed.includes(6),w=c.blocked.includes(3)
 return stats([['3 号 · 完好',c.data[2][0]],['6 号 · 划痕',c.data[5][0]]])+`<p class="notice">${w?'反光让 3 号被错拦。':'3 号已放行。'}${m?'6 号划痕被漏掉了。':'6 号划痕已检出。'}<br>全批　${errors(c)}。</p>`+
 summary('对照原 B 批与八张合成试片',`<p>原 B 批在相同阈值下，${errors(b)}。新试片只改变第 3、6 号。还要检查其余六件。</p>${chart(c.data,c)}<p>正光 61 / 43，侧光 38 / 55，擦边光 26 / 34。查表演示，画面亮度不参与计算。只换阈值也许要付出更多错拦。</p>`)
}
function light(){
 return lab('light','这一道亮，是划痕吗？','一批八张合成试片。3 号完好，6 号有划痕。保持阈值 48，只挪灯，看哪一张改判了。',
 `<figure><div class="canvas" data-side="${state.l}">${pictures.light}<div class="beam"></div></div><figcaption>《折廊》　原创图示。灯位和分值是教学假设，画中没有真实损伤。</figcaption></figure>`,
 ctl('l','照明方向')+'<div class="spaced">'+dial()+'</div><div id="readings" aria-live="polite">'+readLight()+'</div>'+nav('print','去查票面上的字','hill'))
}
function readHill(){
 const a=Crossing.make(state.n),b=Crossing.score(state.n,Crossing.next)
 return `<div class="notice">A 批　${errors(a)}。<br>B 批　${errors(b)}。</div>`+
 summary('逐件复验',`<h2>A 批</h2>${chart(Crossing.sample,a)}<h2>B 批</h2>${chart(Crossing.next,b)}`)+
 `<div class="commands"><button id="saveA">存 A 批练习单</button></div><p class="sub spaced">在原栖山宣传页的渡口打开这份 JSON。也能从这里的「接票」读回。灯位只影响借光馆的试片。</p>`
}
function hill(){
 return lab('hill','阈值没变，漏掉了哪一件？','栖山公开相机题。A 批的阈值照搬到 B 批，再看 6 号。这里不读写栖山应用或学习进度。',
 `<figure>${pictures.hill}<figcaption>栖山　·　外部练习页。回到 Mac 可从原入口找「视觉检测」与「像素处理」。</figcaption></figure>`,
 dial()+'<div id="readings" aria-live="polite">'+readHill()+'</div>'+nav('light','带阈值去挪灯'))
}
function proof(){
 return lab('print','R 后面，是 3 还是 8？','印刷机多走了一遍。先记下你读到的数字，再抽走一层油墨。把底版和读数分开保留。',
 `<figure id="proof" class="${peek?'reveal':''}">${pictures.print}<figcaption id="peelLabel">${peek?'只留底版。':'两层叠印。'}海报为合成字样，按钮模拟移版。</figcaption></figure>`,
 `<fieldset><legend>我读到</legend><div class="choices">${['暂不判断','R3','R8'].map((v,j)=>`<button data-set="i" data-v="${j}" aria-pressed="${state.i===j}">${v}</button>`).join('')}</div></fieldset><div class="commands"><button id="peel" aria-pressed="${peek}">${peek?'叠回第二层':'抽走第二层'}</button></div>
 <p class="notice" id="peelNote" aria-live="polite">${peek?Proof.body[state.i]:['先看看数字左侧。','已记下 R3。试着拆开套印。','已记下 R8。试着拆开套印。'][state.i]}</p>
 <p class="sub">短码只记录你的选择。不会改动原始车次，也不会授权检票。海报只演示视觉误认，没有调用 OCR。</p>`+nav('port','交给另一台设备','study'))
}

function port(){
 const code=Pass.print(state),t=Bay.trip(state),r=Paths.solve(state),c=Light.inspect(state.l,state.n)
 return `<article class="panel">${bar('port')}<h1 class="lab-title">把票翻过来。</h1>
 <p>两台设备分别打开同一版《合页》，在另一台的「接票」输入短码。内容只有六项条件，知道短码的人都能重建。</p>
 <div class="pair"><section><div class="twins"><small>本页短码　/　H1</small><strong class="code">${code}</strong><p>${Pass.describe(state)}</p></div>
 <div class="commands"><button id="carry" class="primary">保存带票网页</button><button id="reset">恢复初始票</button><button id="undo" ${undo?'':'disabled'}>撤回上次更改</button>${link('study','摊开路线图')}</div>
 <p class="caption">保存的网页包含本版程序和当前六项条件。用可信方式传送，收件人打开即可从这张票开始。仅接收可信来源的网页。刷新会回到文件自带的票。</p><p id="saved" class="msg" role="status"></p>
 </section><section><label for="incoming">从另一台设备接票</label>
 <input id="incoming" type="text" maxlength="30" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="H1-00000-048-48">
 <div class="choices"><button id="preview" class="primary">预览条件</button><button id="example">填入晚到示例</button></div>
 ${summary('或导入栖山相机题 A 批 JSON','<label for="aSheet">仅替换阈值。不要选择个人进度文件。</label><input type="file" id="aSheet" accept=".json,application/json">')}
 <div id="feedback" role="status" class="msg"></div><div id="confirmBox" class="choices" hidden><button id="accept" class="primary">换成这张票</button><button id="dismiss">取消</button></div>
 </section></div>
 <section class="ledger"><h2>当面核对</h2>
 <div class="pair"><div>${stats([['边不交',r.edge.length],['内部点不交',r.vertex.length],['最大流',r.flow.length],['到门',Bay.clock(t.arrival)]])}
 <p class="spaced">合成试片　${errors(c)}。<br>票号底版 R3　·　${Proof.labels[state.i]}。</p>
 <div class="commands">${link('bay','看抵达时间',false)}${link('light','查试片',false)}${link('print','拆套印',false)}</div></div>
 <div><label for="check">核对另一台的 W1 回执</label>
 <input id="check" type="text" maxlength="64" placeholder="W1-…" autocomplete="off" spellcheck="false">
 <div class="choices"><button id="verify">核对六项</button><button id="write">出示本页回执</button></div>
 <p id="result" class="msg" role="status"></p>
 ${summary('回执怎样读？', '<p>前半段沿用票码。斜线后依次是边不交数、内部点不交数、最大流、18 点后的到达分钟（X 代表不通）、漏检片号、错拦片号。片号逐位读，0 表示没有。</p><p>第二台可以在本页出示回执，也可以在 Ubuntu 用随行目录中的复算脚本独立核验。结果匹配只代表算得一样。</p>')}</div></div></section></article>`
}
function how(){
 return `<article class="panel"><div class="eyebrow">H1　/　离线随行</div><h1 class="lab-title">出门前，先试一次断网。</h1>
 <div class="pair"><section><h2>01　只带这一份文件</h2><p class="spaced">用自己信任的文件传输方式把 <b>合页.html</b> 复制到另一台设备。请在能执行本地网页脚本的浏览器中打开。点「摊开路线图」，关掉 X，再试一次。只显示预览、按钮不动时，请换电脑浏览器或使用下面的纸上题。</p>
 <hr><h2>02　各算一次</h2><p class="spaced">在「接票」点「保存带票网页」即可生成包含本次条件的单文件。另一台直接打开。也可记下 H1 码。另一台打开同一页，输入、预览、确认。两边的结果能逐项核对。无需填写 IP 或登录 Codex。它不会自动同步。</p><div class="commands">${link('port','打开接票页')}</div></section>
 <section><h2>03　拯救者和 Ubuntu</h2><p class="spaced">Windows 浏览器可以直接做题。若 Ubuntu 已有 Python 3.8 以上版本，在复算脚本所在目录运行 <code>python3 复算.py</code>，提示后只输入短码。把 W1 结果带回 Mac 的「接票」页核对。脚本只算本题。</p><hr>
 <h2>04　手机或平板只能预览时</h2><p class="spaced">截下这道纸上题。车站到 A、B 各走 2、3 分钟。两处到 X 都走 1 分钟。X 到 C、D 各走 1、2 分钟。两处到 T 都走 2 分钟。关 X，另开 A 到 C 的五分钟侧廊，18:07 出发，18:15 前能到吗？</p>${summary('对答案','<p>S→A→C→T，走 9 分钟，18:16 才到。提前两分钟出发能赶上。</p>')}</section></div>
 <p class="silent">本页只有合成案例。手机、平板、Windows 与 Ubuntu 真机兼容性尚待实测。没有开通云端服务、遥控、AI 代理或后台同步。</p></article>`
}
const filmFrames=[
 ['heye','18:07，最后一班电车。','站台边，有人收起了伞。','bay'],
 ['study','两条路。','指尖沿着不同的线，停在同一扇门上。','study'],
 ['bay','还差一分钟。','有人从侧廊赶来，检票口已经熄了灯。','bay'],
 ['light','他把票举到灯下。','纸上的白痕随灯移开。','light'],
 ['print','原来是个 3。','抽走一层油墨。那条多出来的弧线也跟着走了。','print'],
 ['port','这次，早两分钟。','回到车站，把出发时刻换成 18:05。','bay']
]
function film(){
 const [k,line,text,dest]=filmFrames[frame]
 return `<article class="film"><div class="between"><span class="eyebrow">《末场》　/　静音分镜</span><span class="code">0${frame+1} / 06</span></div>
 <figure>${pictures[k]}</figure><h1>${line}</h1><p>${text}</p><div class="choices">
 <button id="play">${timer?'暂停':frame===5?'重放':'播放'}</button>${filmFrames.map((f,i)=>`<button data-frame="${i}" aria-label="第 ${i+1} 镜" aria-pressed="${i===frame}">${i+1}</button>`).join('')}</div>
 <a href="#${dest}">用手头的票试一遍　→　${titles[dest]}</a><p class="sub">故事中的票已关中门、加侧廊。逐镜看或播放，每镜 3 秒。放映不改你的票。</p></article>`
}
const pages={home:()=>home,works:()=>home,study,bay,light,print:proof,hill,port,how,film}
function stopFilm(){clearInterval(timer);timer=0}
function remember(){
 const code=Pass.print(state)
 el('ticket-link').textContent='接票　'+code
 const a=main.querySelector('.byline .fig')
 if(a)a.textContent=code
}
function render(focus='',scroll=false){
 const prev=scroll?[]:[...main.querySelectorAll('details')].map(d=>d.open)
 main.innerHTML=pages[page]()
 main.querySelectorAll('details').forEach((d,i)=>{if(prev[i])d.open=true})
 document.title=(titles[page]||({how:'换设备',film:'末场',works:'作品'})[page]||'洄湾夜场')+' · 合页'
 document.querySelectorAll('.nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 remember()
 if(scroll){
   main.classList.remove("arrive")
   if(page!=="works"&&page!=="home"){void main.offsetWidth;main.classList.add("arrive")}
   main.focus({preventScroll:true})
   if(page==='works')el('works').scrollIntoView()
   else window.scrollTo(0,0)
 }else if(focus)main.querySelector(focus)?.focus({preventScroll:true})
}
function clearPreview(msg=''){
 revision++
 review=null
 if(el('confirmBox'))el('confirmBox').hidden=true
 if(el('feedback'))el('feedback').textContent=msg
}
function propose(s){
 clearPreview('将换为　'+Pass.describe(s)+'。确认前，手头的票不变。')
 review=s
 el('confirmBox').hidden=false
}
function swap(next,focus='',undoing=false){
 if(!next)return
 if(Pass.print(next)!==Pass.print(state))undo=undoing?null:state
 state=next
 clearPreview()
 render(focus)
}
function route(){
 stopFilm();clearPreview()
 let key=location.hash.slice(1)||(carried?'port':'home')
 page=Object.prototype.hasOwnProperty.call(pages,key)?key:'home'
 frame=0;peek=false
 render('',true)
}
main.addEventListener('input',ev=>{
 const {id,value}=ev.target
 if(id==='incoming')clearPreview()
 if(id==='check')el('result').textContent=''
 if(id==='n'){
   if(Number(value)!==state.n){
     if(!ev.target.dataset.drag)undo=state
     ev.target.dataset.drag='1'
     state={...state,n:Number(value)}
     el('threshold').textContent=String(state.n)
     el('readings').innerHTML=page==='hill'?readHill():readLight()
     main.querySelectorAll('[data-set="n"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.v)===state.n)))
     remember()
   }
 }
})
main.addEventListener('change',async ev=>{
 const input=ev.target
 if(input.id==='n'){delete input.dataset.drag;return}
 if(input.id!=='aSheet')return
 clearPreview()
 const f=input.files[0],serial=revision
 if(!f)return
 input.value='';el('incoming').value=''
 try{
   if(f.size>2048||f.size<1)throw Error('请选 2 KB 内的栖山相机题 A 批 JSON。')
   const raw=await f.text()
   if(serial!==revision)return
   propose({...state,n:Pass.old(raw).threshold})
 }catch(e){if(serial===revision)clearPreview('未换票。请核对 A 批 JSON、阈值与复算结果。文件限 2 KB。')}
})
main.addEventListener('keydown',ev=>{
 if(ev.key==='Enter'&&['incoming','check'].includes(ev.target.id)){ev.preventDefault();el(ev.target.id==='check'?'verify':'preview').click()}
})
main.addEventListener('click',ev=>{
 const b=ev.target.closest('button')
 if(!b||b.disabled)return
 const {id,dataset:d}=b
 if(d.set){
   const next={...state,[d.set]:Number(d.v)}
   if(page==='light'&&d.set==='l'){
     if(next.l!==state.l)undo=state
     state=next
     main.querySelector('.canvas').dataset.side=String(state.l)
     main.querySelectorAll('[data-set="l"]').forEach(x=>x.setAttribute('aria-pressed',String(Number(x.dataset.v)===state.l)))
     const open=el('readings').querySelector('details')?.open
     el('readings').innerHTML=readLight()
     if(open)el('readings').querySelector('details').open=true
     remember()
     return
   }
   swap(next,`[data-set="${d.set}"][data-v="${d.v}"]`)
 }else if(d.frame!=null){stopFilm();frame=Number(d.frame);render('[data-frame="'+frame+'"]')}
 else if(id==='play'){
   if(timer)stopFilm()
   else{
     if(frame===5)frame=0
     timer=setInterval(()=>{
       const i=document.activeElement,focus=i?.id==='play'?'#play':i?.dataset?.frame!=null?'[data-frame="'+i.dataset.frame+'"]':''
       frame++;if(frame===5)stopFilm()
       render(focus)
     },3000)
   }
   render('#play')
 }else if(id==='peel'){
   peek=!peek
   el('proof').classList.toggle('reveal',peek)
   el('peelLabel').textContent=(peek?'只留底版。':'两层叠印。')+'海报为合成字样，按钮模拟移版。'
   el('peelNote').textContent=peek?Proof.body[state.i]:['先看看数字左侧。','已记下 R3。试着拆开套印。','已记下 R8。试着拆开套印。'][state.i]
   b.textContent=peek?'叠回第二层':'抽走第二层'
   b.setAttribute('aria-pressed',String(peek))
 }
 else if(id==='saveA')Crossing.save('qishan-A-'+state.n+'.json',JSON.stringify(Crossing.make(state.n)),'application/json')
 else if(id==='carry'){
   try{
     const code=Pass.print(state)
     Crossing.save('合页-'+code+'.html',carry(blueprint,code),'text/html;charset=utf-8')
     el('saved').textContent='已请求保存，请在下载中确认文件。收件人仍需自己打开。'
   }catch{el('saved').textContent='没有保存。请记下 H1 短码。'}
 }
 else if(id==='reset'){swap({...Pass.initial},'#reset');clearPreview('已回到初始票。')}
 else if(id==='undo'){swap(undo,'#incoming',true);clearPreview('已撤回，当前为 '+Pass.print(state))}
 else if(id==='dismiss'){clearPreview('取消换票，原票保留。');el('incoming').focus()}
 else if(id==='example'||id==='preview'){
   if(id==='example')el('incoming').value=Pass.print({...Pass.initial,g:1,p:1})
   try{propose(Pass.read(el('incoming').value))}catch(e){clearPreview(e.message)}
 }else if(id==='accept'&&review){swap(review,'#incoming');clearPreview('已接票。'+Pass.describe(state))}
 else if(id==='write')el('result').textContent='本页回执　'+Pass.receipt(state)
 else if(id==='verify'){
   try{el('result').textContent=Pass.verify(state,el('check').value)}catch(e){el('result').textContent=e.message}
 }
})
window.addEventListener('hashchange',route)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){stopFilm();render()}})
route()
