export const $=id=>document.getElementById(id)
export function fit(config){
  const [w,h]=config?.design||[1920,1080],stage=$('stage')
  stage.style.setProperty('--zoom',Math.min(innerWidth/w,innerHeight/h))
  stage.style.width=w+'px';stage.style.height=h+'px'
  stage.style.setProperty('--fade',(config?.fadeMs??300)+'ms')
}
export function background(db,id,duration=0){
  const land=$('land'),img=db.images.get(id).cloneNode()
  img.style.setProperty('--duration',duration+'ms')
  if(!duration)land.replaceChildren(img)
  else{
    const old=[...land.children]
    land.append(img)
    setTimeout(()=>old.forEach(e=>e.remove()),duration+20)
  }
}
export function draw(db,state,speaker='',instant=false){
  const layer=$('actors')
  for(const el of [...layer.children]){
    if(!Object.hasOwn(state.cast,el.dataset.id)){
      if(instant||el.dataset.portrait)el.remove()
      else if(!el.classList.contains('leave')){
        el.className='leave'
        setTimeout(()=>{if(el.classList.contains('leave'))el.remove()},db.config.fadeMs)
      }
    }
  }
  for(const [id,a] of Object.entries(state.cast)){
    let el=[...layer.children].find(e=>e.dataset.id===id)
    const character=a.character??id
    const c=db.characters[character],src=db.images.get(c.poses[a.pose]).src
    if(!el){
      el=new Image();el.dataset.id=id;el.alt=c.name
      if(!instant&&!a.portrait)el.className='enter'
      layer.append(el)
    }
    el.classList.remove('leave')
    if(a.portrait){
      el.dataset.portrait='true'
      el.classList.remove('enter')
    }else delete el.dataset.portrait
    el.alt=c.name
    if(a.slot)el.dataset.slot=a.slot
    else delete el.dataset.slot
    if(el.src!==src)el.src=src
    el.style.setProperty('--lit',!a.portrait && speaker && speaker!==character?db.config.dim:1)
    if(!a.slot)Object.assign(el.style,{left:a.x*100+'%',top:a.y*100+'%',height:a.scale*100+'%',
      transform:'translate('+(-100*a.anchor[0])+'%,'+(-100*a.anchor[1])+'%) scaleX('+(a.flip?-1:1)+')'})
  }
  $('detail').hidden=!state.item
  if(!state.item)$('detail').lastElementChild.textContent=''
  if(state.item){
    $('detail').firstElementChild.src=db.images.get(state.item.id).src
    $('detail').firstElementChild.alt=state.item.label||state.item.id
    $('detail').lastElementChild.textContent=state.item.label
  }
}
// Measure using the actual Chinese font and line-breaking rules, in design px.
export function paginate(text){
  const m=$('measure'),height=$('text').clientHeight,pages=[]
  let rest=inline(text)
  while(rest.length){
    let lo=1,hi=Math.min(rest.length,800)
    while(lo<hi){
      const mid=Math.ceil((lo+hi)/2)
      typeset(m,rest.slice(0,mid))
      if(m.scrollHeight<=height)lo=mid
      else hi=mid-1
    }
    if(lo<rest.length){
      // Prefer complete sentences and keep closing punctuation with its text.
      for(let i=lo;i>=Math.ceil(lo*.73);i--){
        if(/[。！？；…]/.test(rest[i-1].ch)){lo=i;break}
      }
      while(lo>1 && /[，。？！、：；…」』）”]/.test(rest[lo]?.ch))lo--
    }
    pages.push(rest.splice(0,lo))
  }
  m.textContent=''
  return pages
}
export function renderLog(history){
  const box=$('log')
  box.replaceChildren()
  for(const {name,text} of history){
    const b=document.createElement('b')
    b.textContent=name||'旁白'
    box.append(b,document.createTextNode(text))
  }
  box.scrollTop=box.scrollHeight
}

// Only explicit inline formatting. Never interpret authored text as DOM markup.
export function inline(text){
  const out=[]
  const push=(s,tag='')=>{for(const ch of s)out.push({ch,tag})}
  let start=0
  for(const m of text.matchAll(/(\*\*|~~|\*|\x60)(.+?)\1/g)){
    push(text.slice(start,m.index))
    push(m[2],({'**':'strong','*':'em','~~':'s'})[m[1]]||'code')
    start=m.index+m[0].length
  }
  push(text.slice(start))
  return out
}
export function typeset(el,chars){
  el.replaceChildren()
  for(let i=0;i<chars.length;){
    const tag=chars[i].tag,span=document.createElement(tag||'span')
    let text=''
    while(i<chars.length&&chars[i].tag===tag)text+=chars[i++].ch
    span.textContent=text;el.append(span)
  }
}
