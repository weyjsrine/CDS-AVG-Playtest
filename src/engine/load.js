import {compile} from './validate.js'
import {parseStory} from './parser.js'
async function read(path){
  try{
    const response=await fetch(path,{cache:'no-store'})
    if(!response.ok)throw Error('HTTP '+response.status)
    const text=await response.text()
    if(path.endsWith('.md'))return text
    return JSON.parse(text)
  }catch(e){throw Error(path+' · '+e.message)}
}
export async function load(onTitle){
  const [config,chars,assets,objects]=await Promise.all(['config','characters','assets','objects'].map(n=>read('data/'+n+'.json')))
  const files=await parseStory(read,chars,assets,'M+咖啡馆.md')
  const db=compile(config,chars,assets,files,objects)
  db.nodeRecap=db.nodes.get(db.start).title==='前情提要'
  db.recap=db.nodeRecap?"":await read("data/前情提要.md")
  for(const id of ["ui_emblem","ui_title"])if(!assets[id])throw Error("data/assets.json · 缺少 "+id)
  // Keep decoded images alive so changing a pose never shows an empty sprite.
  db.images=new Map()
  await Promise.all(Object.entries(assets).map(async ([id,path])=>{
    const img=new Image();if(id===config.titleBackground){img.fetchPriority="high";onTitle(img)}img.src=path
    try{await img.decode()}catch{
      const refs=[]
      for(const node of db.nodes.values())node.steps.forEach((s,i)=>{
        const c=chars[s.show||s.pose]
        if([s.background,s.item,c?.poses?.[s.to||s.pose||c.default]].includes(id))refs.push(node.file+':'+node.lines[i])
      })
      throw Error((refs.join('、')||'data/assets.json')+' · 无法载入 '+id+' · '+path)
    }
    db.images.set(id,img)
  }))
  return db
}
