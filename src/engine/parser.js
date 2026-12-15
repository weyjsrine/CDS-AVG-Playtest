// Parse author text to the portable v1 instruction set. Line maps stay outside steps.
const safe=s=>/^[\p{L}_][\p{L}\p{N}_.-]*$/u.test(s)&&!(s in Object.prototype)
const fail=msg=>{throw Error(msg)}
const terminal=s=>s&&['choice','jump','if','end'].some(k=>k in s)
const effects={淡入:'fade',直切:'cut',黑场:'black'}
const positions={左:'left',中:'center',右:'right'}
function assignment(s){
  const m=s.match(/^([^\s=]+)\s*={1,2}\s*(.+)$/)
  if(!m||!safe(m[1]))fail('请写 变量名 = 值')
  let v=m[2].trim()
  if(['真','true'].includes(v))v=true
  else if(['假','false'].includes(v))v=false
  else if(/^[-+]?\d+(\.\d+)?$/.test(v))v=Number(v)
  else if(/^".*"$|^“.*”$/.test(v))v=v.slice(1,-1)
  else fail('文本值请用双引号，数字和真假值不加引号')
  return [m[1],v]
}
function condition(source){
  const tokens=[]
  const token=/\s*(==|!=|>=|<=|[=<>!()]|"[^"]*"|“[^”]*”|[-+]?\d+(?:\.\d+)?|[\p{L}_][\p{L}\p{N}_.-]*)/uy
  source=source.trim()
  while(token.lastIndex<source.length){
    const match=token.exec(source)
    if(!match)fail('无效的条件表达式 '+source)
    tokens.push(match[1])
  }
  let index=0
  const take=(...values)=>values.includes(tokens[index])&&++index
  const need=(...values)=>{if(!take(...values))fail('无效的条件表达式 '+source)}
  function atom(){
    if(take('非','NOT','!'))return {not:atom()}
    if(take('(')){
      const value=or()
      need(')')
      return value
    }
    const [key,op,literal]=tokens.slice(index,index+3)
    if(!key||!safe(key)||!literal||!['=','==','!=','>','<','>=','<='].includes(op))
      fail('条件需要 变量名 比较符 值')
    index+=3
    return {key,op:op==='='?'==':op,value:assignment(key+' = '+literal)[1]}
  }
  function combine(parse,field,operators){
    const terms=[parse()]
    while(take(...operators))terms.push(parse())
    return terms.length===1?terms[0]:{[field]:terms}
  }
  const and=()=>combine(atom,'all',['且','AND'])
  const or=()=>combine(and,'any',['或','OR'])
  const tree=or()
  if(index!==tokens.length)fail('无效的条件表达式 '+source)
  return tree
}
function indexOf(text,chars,assets,errors){
  const map=new Map()
  text.split(/\r?\n/).forEach((line,i)=>{
    if(!line.trim()||line.trim().startsWith('#'))return
    const alias=line.trim().match(/^检视\s+(.+?)\s+(\S+)$/)
    if(alias){
      const key='检视 '+alias[1]
      if(!safe(alias[2])||!assets[alias[2]]||map.has(key))
        errors.push('资源索引.md:'+(i+1)+' · 无效的检视映射 '+line)
      else map.set(key,alias[2])
      return
    }
    const [type,name,id,pose,...extra]=line.trim().split(/\s+/)
    if(type==='立绘'){
      const key='立绘 '+name
      if(!safe(name)||!chars[id]?.poses||!Object.hasOwn(chars[id].poses,pose)||extra.length||map.has(key))
        errors.push('资源索引.md:'+(i+1)+' · 无效的立绘映射 '+line)
      else map.set(key,{character:id,pose})
      return
    }
    const key=type+' '+name+(pose?' '+id:'')
    const value=pose||id
    const ok=type==='表情'?chars[map.get('人物 '+name)]?.poses?.[pose]:
      type==='人物'?chars[id]&&!pose:['道具','背景'].includes(type)&&assets[id]&&!pose
    if(!ok||!safe(value)||extra.length||map.has(key))errors.push('资源索引.md:'+ (i+1)+' · 重复或无效的映射 '+line)
    else map.set(key,value)
  })
  return (key,fallback)=>map.get(key)??fallback??fail('未定义或缺失资源 '+key)
}
export async function parseStory(read,chars,assets,root='主线.md'){
  const files=[],errors=[],queue=[root],visited=new Set(),ids=new Map(),variables=new Set()
  const resolve=indexOf(await read('data/资源索引.md'),chars,assets,errors)
  let serial=0
  for(const file of queue){
    if(visited.has(file))continue
    visited.add(file)
    let source
    try{source=await read('data/story/'+file)}catch(e){errors.push(file+':1 · '+e.message);continue}
    const doc={version:1,nodes:[],variables:{}}
    files.push([file,doc])
    let node,ln=0,stack=[],choice,base
    const error=(msg,line=ln)=>errors.push(file+':'+line+' · '+(base?base+' · ':'')+msg)
    function make(id){
      const n={id,line:ln,lines:[],optionLines:[],steps:[],origin:base}
      doc.nodes.push(n);return n
    }
    function add(step){
      if(!node)fail('需要先写二级标题和节点 ID')
      node.steps.push(step);node.lines.push(ln)
    }
    function finish(){
      for(const s of stack)error('如果缺少条件结束',s.line)
      stack=[]
    }
    const sourceLines=source.replace(/^\uFEFF/,'').split(/\r?\n/)
    function prose(step,key){
      const first=ln
      while(/ {2,}$/.test(sourceLines[ln-1])){
        const next=sourceLines[ln]?.trim()
        if(!next||/^(?:#|<!--|- |\*\*.+?\*\*\s*[:：]|(?:旁白|背景|立绘[LMR]?|登场|退场|表情|展示道具|道具|转场|等待|选项|跳转|如果|否则如果|设置变量|增加变量|减少变量)\s*[:：]|(?:否则|条件结束|收起道具|结束剧情|暂止)$)/.test(next))break
        step[key]+='\n'+next
        ln++
      }
      const last=ln
      ln=first;add(step);ln=last
    }
    for(ln=1;ln<=sourceLines.length;ln++){
      const line=sourceLines[ln-1].trim()
      if(!line||/^<!--.*-->$/.test(line))continue
      try{
        if(line.startsWith('- ')){
          if(!choice)fail('选项列表前缺少 选项：提示')
          const m=line.match(/^-\s+(.+?)\s*(?:→|->)\s*(?:(展示道具|跳转)\s*[:：]\s*)?([^\s【]+)(?:\s*【如果\s+(.+)】)?$/)
          if(!m)fail('选项需要 - 文字 → 节点ID')
          const action=m[2]==='展示道具'?{inspect:m[3]}:{target:m[3]}
          choice.options.push({text:m[1],...action,...(m[4]?{when:condition(m[4])}:{})})
          node.optionLines.push(ln);continue
        }
        choice=null
        if(/^#\s+/.test(line)){
          if(doc.title||node)fail('一级标题只能在开头出现一次')
          doc.title=line.slice(2);continue
        }
        if(line.startsWith('##')){
          finish()
          const m=line.match(/^##\s+(.+?)\s+\{#([^}]+)\}$/)
          if(!m||!safe(m[2])||m[2].startsWith('__md.'))fail('节点格式应为 ## 标题 {#唯一ID}')
          base=m[2]
          if(ids.has(base))error('重复节点 ID '+base+'，首次定义 '+ids.get(base))
          ids.set(base,file+':'+ln);node=make(base);node.title=m[1];continue
        }
        const talk=line.match(/^\*\*(.+?)\*\*\s*[:：]\s*(.*)$/)
        if(talk){prose({say:resolve('人物 '+talk[1].trim()),text:talk[2]},'text');continue}
        const [,cmd,arg='']=line.match(/^([^:：]+?)(?:\s*[:：]\s*(.*))?$/)||[]
        const [a,b,c,d,...rest]=arg.split(/\s+/)
        if(['载入','入口','变量'].includes(cmd)&&node)fail('请放在首个节点之前')
        if(['否则','条件结束','结束剧情','暂止','收起道具'].includes(cmd)&&arg)fail('此指令不接受参数')
        switch(cmd){
          case '入口':
            if(file!==root||doc.start)fail('只能在主文件声明一次入口')
            doc.start=arg;doc.entryLine=ln;break
          case '载入':
            if(!/^[\p{L}\p{N}_. -]+\.md$/u.test(arg))fail('请填写同目录的 .md 文件名')
            queue.push(arg);break
          case '变量':case '设置变量':case '增加变量':case '减少变量':{
            const [key,value]=assignment(arg)
            if(cmd==='变量'){
              if(variables.has(key))fail('重复变量 '+key)
              variables.add(key);doc.variables[key]=value
            }else if(cmd==='设置变量')add({set:key,value})
            else{
              if(cmd==='减少变量'&&(!Number.isSafeInteger(value)||value<0))fail('减少量必须为非负安全整数')
              add({set:key,add:cmd==='减少变量'?-value:value})
            }
            break
          }
          case '旁白':prose({narrate:arg},'narrate');break
          case '立绘':case '立绘L':case '立绘M':case '立绘R':{
            const slot=cmd.slice(2),resource=arg.replace(/^`([^`]+)`$/,'$1')
            add({portrait:resource==='无'?null:{...resolve('立绘 '+resource),resource},...(slot?{slot}:{})})
            break
          }
          case '背景':
            if((b&&!Object.hasOwn(effects,b))||(c&&c!=='保留')||d)fail('背景参数错误')
            add({background:resolve('背景 '+a),effect:effects[b]||'cut',...(c?{keep:true}:{})});break
          case '登场':
            if((b&&!Object.hasOwn(positions,b))||d)fail('格式为 登场：人物 左/中/右 表情')
            add({show:resolve('人物 '+a),...(b?{at:positions[b]}:{}),...(c?{pose:resolve('表情 '+a+' '+c)}:{})});break
          case '退场':add({hide:resolve('人物 '+arg)});break
          case '表情':
            if(c)fail('格式为 表情：人物 表情名')
            add({pose:resolve('人物 '+a),to:resolve('表情 '+a+' '+b)});break
          case '展示道具':add({inspect:resolve('检视 '+arg,arg)});break
          case '道具':add({item:resolve('道具 '+arg),label:arg});break
          case '收起道具':add({hide_item:true});break
          case '转场':
            if(!Object.hasOwn(effects,a)||c)fail('转场参数错误')
            add({transition:effects[a],ms:Number(b||600)});break
          case '等待':add({wait:Number(arg)});break
          case '选项':choice={choice:arg||'请选择',options:[]};add(choice);break
          case '跳转':add({jump:arg});break
          case '暂止':add({end:true});node.hold=true;break
          case '结束剧情':add({end:true});break
          case '如果':{
            // Lower structured branches into private labels with an optional join.
            const key='__md.'+(++serial)
            const test={if:condition(arg),then:key+'.yes',else:key+'.join'}
            add(test);stack.push({line:ln,test,key});node=make(test.then);break
          }
          case '否则如果':case '否则':{
            const top=stack.at(-1)
            if(!top||top.other)fail('否则缺少对应的如果')
            const nextCondition=cmd==='否则如果'?condition(arg):null
            if(node&&!terminal(node.steps.at(-1))){add({jump:top.key+'.join'});top.join=true}
            top.test.else=top.key+'.next.'+(++serial)
            node=make(top.test.else)
            if(nextCondition){
              const test={if:nextCondition,then:node.id+'.yes',else:top.key+'.join'}
              add(test);top.test=test;node=make(test.then)
            }else top.other=true
            break
          }
          case '条件结束':{
            const top=stack.pop()
            if(!top)fail('条件结束缺少对应的如果')
            if(node&&!terminal(node.steps.at(-1))){add({jump:top.key+'.join'});top.join=true}
            node=top.join||!top.other?make(top.key+'.join'):null;break
          }
          default:fail('无法识别的剧情指令 '+line)
        }
      }catch(e){error(e.message)}
    }
    // A final reading line in the root story can lead directly to the end screen.
    if(file===root&&!stack.length&&node===doc.nodes.at(-1)){
      const last=node?.steps.at(-1)
      if(last&&('say' in last||'narrate' in last)){ln=node.lines.at(-1);add({end:true})}
    }
    finish()
    if(!doc.title)error('缺少 # 章节标题',1)
    if(file===root&&!doc.start)error('缺少 入口：节点ID',1)
  }
  if(errors.length)throw Error(errors.join('\n'))
  return files
}
