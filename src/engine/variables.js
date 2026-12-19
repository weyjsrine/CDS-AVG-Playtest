// Conditions are JSON-compatible trees. No author text is evaluated as code.
export const variableType=value=>typeof value==='number'
  ? (Number.isSafeInteger(value)?'Integer':'Number')
  : typeof value==='boolean'?'Boolean':'String'
export const validValue=value=>typeof value==='number'
  ? Number.isFinite(value)&&(!Number.isInteger(value)||Number.isSafeInteger(value))
  : ['boolean','string'].includes(typeof value)
export const compatible=(initial,value)=>validValue(value)&&typeof initial===typeof value
  &&(!Number.isSafeInteger(initial)||Number.isSafeInteger(value))

const compare={
  '==':(a,b)=>a===b,
  '!=':(a,b)=>a!==b,
  '>':(a,b)=>a>b,
  '<':(a,b)=>a<b,
  '>=':(a,b)=>a>=b,
  '<=':(a,b)=>a<=b
}
export function matches(vars,condition){
  if(!condition)return true
  if(condition.all)return condition.all.every(c=>matches(vars,c))
  if(condition.any)return condition.any.some(c=>matches(vars,c))
  if(condition.not)return !matches(vars,condition.not)
  return compare[condition.op](vars[condition.key],condition.value)
}

export function validateCondition(c,vars,check){
  if(!check(c&&typeof c==='object'&&!Array.isArray(c),'无效的条件'))return
  if(c.all||c.any){
    const terms=c.all||c.any
    if(check(Array.isArray(terms)&&terms.length>=2,'组合条件至少需要两项'))
      terms.forEach(term=>validateCondition(term,vars,check))
  }else if(c.not)validateCondition(c.not,vars,check)
  else{
    if(!check(Object.hasOwn(vars,c.key),'未声明变量 '+c.key))return
    check(Object.hasOwn(compare,c.op)&&compatible(vars[c.key],c.value),'条件比较的运算符或类型错误 '+c.key)
    if(!['==','!='].includes(c.op))check(typeof vars[c.key]==='number','大小比较需要数值变量 '+c.key)
  }
}

export function formatCondition(c){
  if(!c)return '始终'
  if(c.all)return '('+c.all.map(formatCondition).join(' 且 ')+')'
  if(c.any)return '('+c.any.map(formatCondition).join(' 或 ')+')'
  if(c.not)return '非 ('+formatCondition(c.not)+')'
  return c.key+' '+c.op+' '+JSON.stringify(c.value)
}
