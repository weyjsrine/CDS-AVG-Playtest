import {opOf} from './core.js'
import {compatible,validValue,validateCondition} from './variables.js'
const obj=x=>x && typeof x==='object'&&!Array.isArray(x)
const str=x=>typeof x==='string' && x.trim().length>0
const validID=x=>str(x)&&/^[\p{L}_][\p{L}\p{N}_.-]*$/u.test(x)&&!(x in Object.prototype)
const num=Number.isFinite
const anchor=a=>Array.isArray(a)&&a.length===2&&a.every(num)
const own=(o,k)=>str(k)&&Object.hasOwn(o,k)
const effects=['cut','fade','black']

export function compile(config,characters,assets,files,objects={}) {
  const errors=[], nodes=new Map(),variables=Object.create(null)
  function check(ok,msg){ if(!ok) errors.push(loc+' · '+msg); return !!ok }
  let loc='data/config.json'
  if(!check(obj(config)&&obj(config.positions)&&obj(config.defaults)&&anchor(config.design)&&config.design.every(x=>x>0)&&Object.values(config.positions).every(num),'配置格式错误')) throw Error(errors.join('\n'))
  const pref=config.defaults
  check(num(pref.speed)&&pref.speed>=6&&pref.speed<=70&&num(pref.autoSpeed)&&pref.autoSpeed>=.5&&pref.autoSpeed<=2.5&&typeof pref.sound==='boolean'&&num(pref.volume)&&pref.volume>=0&&pref.volume<=100,'默认阅读设置格式或范围错误')
  check(num(config.dim)&&config.dim>=0&&config.dim<=1&&num(config.fadeMs)&&config.fadeMs>=0&&num(config.positions.center),'亮度、淡入时间或中央站位错误')
  loc='data/assets.json'
  if(!check(obj(assets),'应为资源对象'))throw Error(errors.join('\n'))
  for(const [id,path] of Object.entries(assets))check(validID(id)&&str(path)&&!/^\/|:|\.\./.test(path),'资源 ID 或相对路径错误 '+id)
  const asset=id=>check(own(assets,id),'不存在的资源 '+id)
  loc='data/objects.json'
  if(!check(obj(objects),'应为道具对象'))throw Error(errors.join('\n'))
  for(const [id,o] of Object.entries(objects)){
    loc='data/objects.json · '+id
    if(!check(validID(id)&&obj(o)&&str(o.name)&&typeof o.description==='string','道具定义错误'))continue
    if(o.image!=null)asset(o.image)
  }
  loc='data/config.json';asset(config.titleBackground)
  function placement(s) {
    for(const k of ['x','y','scale']) if(k in s) check(num(s[k])&&(k!=='scale'||s[k]>0),k+' 数值错误')
    if('flip' in s)check(typeof s.flip==='boolean','flip 应为布尔值')
    if('anchor' in s)check(anchor(s.anchor),'anchor 需要两个数字')
    for(const k of ['at','position'])if(k in s)check(own(config.positions,s[k]),'站位不存在 '+s[k])
  }
  loc='data/characters.json'
  if(!check(obj(characters),'应为角色对象'))throw Error(errors.join('\n'))
  for(const [id,c] of Object.entries(characters)){
    loc='data/characters.json · '+id
    if(!check(validID(id)&&obj(c)&&str(c.name),'角色定义错误'))continue
    placement(c)
    if(c.poses && check(obj(c.poses)&&own(c.poses,c.default),'默认姿势不存在')) Object.values(c.poses).forEach(asset)
  }
  for(const [file,f] of files) {
    loc=file+':1'
    if(!check(obj(f)&&f.version===1&&Array.isArray(f.nodes)&&f.nodes.length>0&&obj(f.variables??{}),'需要 version 1、非空 nodes 数组，variables 应为对象'))continue
    for(const [k,v] of Object.entries(f.variables||{})) if(check(validID(k)&&validValue(v)&&!own(variables,k),'变量重复或类型错误 '+k))variables[k]=v
    for(const node of f.nodes) {
      loc=file+':'+(node?.line||1)
      if(!check(obj(node)&&validID(node.id)&&Array.isArray(node.steps)&&node.steps.length,'节点格式错误 '+node?.id))continue
      if(check(!nodes.has(node.id),'重复 ID '+node.id)) nodes.set(node.id,{...node,file})
    }
  }
  const target=id=>check(nodes.has(id),'跳转目标不存在 '+id)
  const test=c=>validateCondition(c,variables,check)
  loc=files[0]?.[0]+':'+(files[0]?.[1]?.entryLine||1);const start=files[0]?.[1]?.start;target(start)
  const edges=new Map()
  const extra={portrait:'slot',say:'text',show:'pose at x y scale flip anchor',pose:'to at x y scale flip anchor',background:'keep effect ms',transition:'ms',choice:'options',set:'value add',if:'then else',item:'label'}
  for(const [id,node] of nodes){
    const {steps,file}=node
    steps.forEach((s,i)=>{
      loc=file+':'+(node.lines?.[i]||node.line)+' · '+(node.origin||id)+' #'+(i+1)
      if(!check(obj(s),'需要指令对象'))return
      const op=opOf(s),v=s[op]
      if(!check(op,'未知指令 '+Object.keys(s)))return
      for(const k of Object.keys(s))check(k===op||(extra[op]||'').split(' ').includes(k),'未知字段 '+k)
      const terminal=['if','jump','choice','end'].includes(op)
      check(terminal===(i===steps.length-1),terminal?'跳转或结束后还有指令':'末尾需要 jump、if、choice 或 end')
      if('ms'in s)check(num(s.ms)&&s.ms>0,'ms 应为正数')
      if(['show','hide','pose','say'].includes(op))check(own(characters,v),'不存在的角色 '+v)
      if(['show','pose'].includes(op)){
        placement(s)
        const c=characters[v],p=op==='show'?(s.pose??c?.default):s.to
        check(c?.poses&&own(c.poses,p),'姿势不存在 '+p)
      }
      if(['say','narrate','choice'].includes(op)){
        const t=op==='say'?s.text:v
        check(str(t)&&!/<\/?[a-z][^>]*>/i.test(t),'需要非空纯文本')
      }
      if(op==='portrait'&&'slot' in s)check(['L','M','R'].includes(s.slot),'立绘位置必须是 L、M 或 R')
      if(op==='portrait'&&v!==null)
        check(obj(v)&&own(characters,v.character)&&own(characters[v.character].poses??{},v.pose),'无效的立绘引用')
      if(op==='item'||op==='background')asset(v)
      if(op==='inspect')check(own(objects,v),'无效的检视道具 '+v)
      if(op==='item'&&'label'in s)check(str(s.label),'道具名称应为文本')
      if(op==='background')check(effects.includes(s.effect??'cut')&&(!('keep'in s)||typeof s.keep==='boolean'),'转场或 keep 错误')
      if(op==='transition')check(effects.includes(v),'转场类型错误')
      if(op==='wait')check(num(v)&&v>0,'wait 需要正毫秒数')
      if(op==='end'||op==='hide_item')check(v===true,'参数应为 true')
      if(op==='set'&&check(own(variables,v),'未声明变量 '+v)){
        if('add' in s)check(!('value' in s)&&typeof variables[v]==='number'&&compatible(variables[v],s.add),'数值修改的变量或增量类型错误 '+v)
        else check(compatible(variables[v],s.value),'变量赋值类型错误 '+v)
      }
      if(op==='choice'&&check(Array.isArray(s.options)&&s.options.length>0,'需要非空 options')){
        for(const o of s.options)if(check(obj(o)&&str(o.text),'选项格式错误')){
          loc=file+':'+(node.optionLines?.[s.options.indexOf(o)]||node.lines?.[i]||node.line)+' · '+(node.origin||id)
          if('inspect' in o)check(!('target' in o)&&own(objects,o.inspect),'无效的检视道具 '+o.inspect)
          else target(o.target)
          if('when'in o)test(o.when)
          for(const k in o)check(['text','target','when','inspect'].includes(k),'未知选项字段 '+k)
        }
      }
      if(op==='jump')target(v)
      if(op==='if'){test(v);target(s.then);target(s.else)}
      if(terminal&&!steps.slice(0,i).some(a=>obj(a)&&['say','narrate','inspect'].includes(opOf(a))))
        edges.set(id,op==='jump'?[v]:op==='if'?[s.then,s.else]:[])
    })
  }
  const active=new Set(),done=new Set()
  function visit(id){
    if(active.has(id)){errors.push(nodes.get(id).file+':'+nodes.get(id).line+' · '+id+' 可能存在无等待循环');return}
    if(done.has(id)||!edges.has(id))return
    active.add(id);edges.get(id).forEach(visit);active.delete(id);done.add(id)
  }
  edges.forEach((_,id)=>visit(id))
  if(errors.length)throw Error(errors.join('\n'))
  return {config,characters,assets,objects,nodes,variables,start}
}
