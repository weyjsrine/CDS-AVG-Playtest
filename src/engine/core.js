import {compatible,matches} from './variables.js'

// Pure state machine. The renderer owns page boundaries, clocks and input.
export const commands = 'say narrate background show hide pose portrait choice jump set if inspect item hide_item transition wait end'.split(' ')
export const opOf = step => commands.find(k=>Object.hasOwn(step,k))
export const copy = value => JSON.parse(JSON.stringify(value))

export function actor(db,id,step={},previous) {
  const c=db.characters[id]
  const a=previous ? {...previous} : {
    pose:c.default, x:db.config.positions[c.position || 'center'],
    y:c.y??1, scale:c.scale??1, flip:c.flip??false, anchor:c.anchor??[.5,1]
  }
  if(step.at) a.x=db.config.positions[step.at]
  if(step.to || step.pose) a.pose=step.to || step.pose
  for(const key of ['x','y','scale','flip','anchor']) if(key in step) a[key]=step[key]
  return a
}

const defaultSlot={left:'L',center:'M',right:'R'}

function applyPortrait(db,cast,step){
  const {slot,portrait}=step
  if(!slot){
    if(!portrait)return {}
    const {character,pose,resource}=portrait
    return {[character]:{...actor(db,character,{pose}),portrait:true,resource}}
  }
  // Bring a legacy single portrait into its default slot when switching to slot layout.
  for(const [character,current] of Object.entries(cast)){
    if(!current.portrait||current.slot)continue
    const position=defaultSlot[db.characters[character].position]??'M'
    cast['@'+position]={...current,character,slot:position}
    delete cast[character]
  }
  const key='@'+slot
  if(!portrait)delete cast[key]
  else{
    const {character,pose,resource}=portrait
    cast[key]={...actor(db,character,{pose}),portrait:true,character,slot,resource}
  }
  return cast
}

export class Game {
  constructor(db,state) {
    this.db=db
    this.changes=[]
    this.lastCondition=null
    this.s=state || {node:db.start,index:0,vars:{...db.variables},bg:db.config.titleBackground,cast:{},item:null}
  }
  go(id) { this.s.node=id; this.s.index=0 }
  options(){return this.gate.step.options.filter(o=>matches(this.s.vars,o.when))}
  choiceIssue(){
    if(this.gate?.op!=='choice'||this.options().length)return ''
    return this.location(this.gate.index)+' · 所有选项均被隐藏。请核对条件或添加无条件选项。'
  }
  location(index){
    const node=this.db.nodes.get(this.s.node)
    return node.file+':'+(node.lines?.[index]||node.line)+' · '+(node.origin||node.id)
  }
  setVariable(key,value,source){
    if(!Object.hasOwn(this.db.variables,key)||!compatible(this.db.variables[key],value))
      throw Error(source+' · 变量类型错误或数值超出安全范围 '+key)
    const before=this.s.vars[key]
    if(before===value)return
    this.s.vars[key]=value
    this.changes.push({key,before,value,source})
    if(this.changes.length>50)this.changes.shift()
  }
  choose(target) {
    if(this.gate?.op!=='choice'||!target||!this.options().some(o=>o.target===target)) throw Error('选择不可用')
    this.go(target)
    return this.next()
  }
  next(onEntry) {
    const s=this.s
    for(let n=0;n<4096;n++){
      const node=this.db.nodes.get(s.node)
      if(!s.index && onEntry) onEntry(s)
      const index=s.index++, step=node.steps[index], op=opOf(step), value=step[op]
      const stop=()=>this.gate={op,step,index,node:s.node,file:node.file}
      switch(op){
        case 'jump': this.go(value); break
        case 'if': {
          const result=matches(s.vars,value)
          this.lastCondition={condition:value,result,source:this.location(index)}
          this.go(result?step.then:step.else);break
        }
        case 'set':
          this.setVariable(value,'add' in step?s.vars[value]+step.add:step.value,this.location(index));break
        case 'portrait': s.cast=applyPortrait(this.db,s.cast,step); break
        case 'show': s.cast[value]=actor(this.db,value,step); break
        case 'hide': delete s.cast[value]; break
        case 'pose': s.cast[value]=actor(this.db,value,step,s.cast[value]); break
        case 'hide_item': s.item=null; break
        case 'item': s.item={id:value,label:step.label||''}; return stop()
        case 'background':
          s.bg=value
          if(!step.keep) s.cast=Object.fromEntries(Object.entries(s.cast).filter(([,a])=>a.portrait))
          s.item=null
          return stop()
        case 'choice':return stop()
        case 'inspect':case 'say':case 'narrate':case 'end':case 'wait':case 'transition':return stop()
        default:throw Error('未知指令')
      }
    }
    throw Error(this.location(s.index-1)+' · 连续执行超过 4096 条，检查循环')
  }
}

