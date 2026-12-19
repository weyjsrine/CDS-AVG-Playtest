import {load} from './engine/load.js'
import {Game} from './engine/core.js'
import {playSound} from './audio/sound.js'
import {$,fit,background,draw,paginate,renderLog,typeset} from './ui/display.js'
import {drawInvestigationReport} from './ui/investigation.js'

let db,game,prefs,busy=true,mode='title',epoch=0
let history=[],pages=[],page=0,shown=0,elapsed=0,auto=false,hidden=false,confirmAction,noticeTimer
const stage=$('stage'),modal=$('modal')
const sound=kind=>playSound(kind,prefs)
const paused=()=>hidden||!modal.hidden||document.hidden
function notice(text){
  $('notice').textContent=text;$('notice').hidden=false;clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('notice').hidden=true,2600)
}
function setMode(m){
  mode=m
  $('recap').hidden=m!=='recap'
  $('opening').hidden=m!=='title';$('ending').hidden=m!=='end';$('play').hidden=m!=='game'||hidden
}
function setAuto(value){
  auto=value;elapsed=0
  const button=document.querySelector('[data-do=auto]')
  button.classList.toggle('on',value);button.setAttribute('aria-pressed',value)
}
function reset(){
  epoch++;hidden=false;busy=false;history=[];game=null;pages=[]
  setAuto(false);modal.hidden=true
  $('veil').getAnimations().forEach(a=>a.cancel())
  $('veil').style.opacity=0;$('actors').replaceChildren();$('detail').hidden=true
  $('panel').hidden=$('options').hidden=true
}
function title(){
  reset();background(db,db.config.titleBackground);setMode('title')
}
function start(){
  reset();game=new Game(db);setMode('game')
  background(db,game.s.bg);draw(db,game.s,'',true)
  run()
}
async function initialize(){
  try{
    db=await load(img=>$('land').replaceChildren(img))
    prefs={...db.config.defaults}
    document.querySelector('[data-do=start] span').textContent='开始游戏'
    document.querySelectorAll('[data-art]').forEach(img=>img.src=db.images.get(img.dataset.art).src)
    $('recapText').textContent=db.recap.trim()
    fit(db.config);settings();title()
  }catch(error){
    document.querySelector('[data-do=start] span').textContent='载入失败'
    document.querySelector('[data-do=start]').disabled=true
    notice('游戏资源载入失败，请刷新页面。')
    console.error(error)
  }
}
function settings(){
  for(const key of ['speed','autoSpeed','sound','volume']){
    const el=$(key)
    if(key==='sound')el.checked=prefs.sound
    else{
      el.value=prefs[key]
      el.nextElementSibling.value=prefs[key]+({speed:' 字/秒',autoSpeed:' ×',volume:' %'}[key])
    }
  }
  document.querySelector('[data-do=sound] use').setAttribute('href',prefs.sound?'#speakerIcon':'#mute')
}
$('settings').oninput=e=>{
  const el=e.target
  prefs[el.id]=el.type==='checkbox'?el.checked:el.valueAsNumber
  settings()
}
$('settings').onchange=()=>sound('menu')
function dialog(id,title){
  modal.hidden=false;$('heading').textContent=title
  for(const k of ['settings','log','confirm','inspection','investigation'])$(k).hidden=k!==id
  if(id==='log')renderLog(history)
  if(id==='settings')settings()
}
let inspectionTrigger,continueAfterInspection=false
function inspect(id,trigger){
  continueAfterInspection=!trigger
  const item=db.objects[id],img=$('objectImage')
  inspectionTrigger=trigger
  img.hidden=!item.image
  if(item.image){img.src=db.images.get(item.image).src;img.alt=item.name}
  else img.removeAttribute('src')
  $('objectPlaceholder').hidden=!!item.image
  $('objectDescription').textContent=item.description
  dialog('inspection',item.name)
  $('play').inert=true
  modal.querySelector('.close').focus()
}
function closeModal(){
  const wasReport=!$('investigation').hidden
  modal.hidden=true
  if(wasReport)$('ending').querySelector('[data-do=restart]').focus()
  if(continueAfterInspection){
    continueAfterInspection=false
    $('play').inert=false
    run()
    return
  }
  if(inspectionTrigger){
    $('play').inert=false
    const option=[...$('optionList').children].indexOf(inspectionTrigger)
    inspectionTrigger=null
    choices()
    $('optionList').children[option]?.focus()
  }
}
function choices(){
  const list=$('optionList');list.replaceChildren()
  for(const option of game.options()){
    const b=document.createElement('button')
    b.textContent=option.text;if(option.inspect)b.dataset.inspect=option.inspect
    else b.dataset.target=option.target
    list.append(b)
  }
  const issue=game.choiceIssue()
  if(issue){
    const message=document.createElement('p')
    message.textContent=issue+' 可使用下方的重来或标题。'
    list.append(message)
  }
  $('options').hidden=false
}
function finalPage(){
  const node=db.nodes.get(game.s.node)
  return node.hold && game.s.index===node.steps.length-1 && page===pages.length-1
}
// The final line stays onscreen after typing so it can be read at any speed.
function isReportEnding(){
  const gate=game.gate
  return gate.node==='Demo_End'
}
function reportAfterPage(){
  return game.gate.op==='narrate' && isReportEnding()
    && page===pages.length-1 && db.nodes.get(game.s.node).steps[game.s.index]?.end===true
}
function showPage(){
  typeset($('text'),pages[page].slice(0,Math.floor(shown)))
  const text=$('text').textContent
  $('next').hidden=shown<pages[page].length||game.gate.op==='choice'||finalPage()||reportAfterPage()
  history.at(-1).text=text
}
function beginPage(){
  shown=0;elapsed=0;history.push({name:$('name').textContent,text:''});showPage()
}
function line({op,step}){
  const c=db.characters[step.say]
  $('panel').hidden=false
  $('name').textContent=c?.name||''
  $('text').classList.toggle('thought',!!c?.thought)
  const text=step.text??step.narrate??step.choice
  pages=paginate(text);page=0;beginPage()
  if(op==='choice'){
    setAuto(false);shown=pages[0].length;showPage()
    if(pages.length===1)choices()
  }
  busy=false
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function effect(g,token){
  const {step,op}=g,s=game.s
  const fx=op==='background'?(step.effect||'cut'):step.transition
  const ms=step.ms??(fx==='black'?760:420)
  const paint=duration=>{
    if(op==='background')background(db,s.bg,duration)
    draw(db,s,'',true)
  }
  if(fx==='cut'){paint(0);return}
  if(op==='background'&&fx==='fade'){
    paint(ms);await delay(ms);return
  }
  const veil=$('veil')
  const animate=async(from,to)=>{
    veil.style.opacity=to
    await veil.animate([{opacity:from},{opacity:to}],{duration:ms*.45}).finished.catch(()=>{})
  }
  await animate(0,1);if(epoch!==token)return
  paint(0);await delay(ms*.1);if(epoch===token)await animate(1,0)
}
async function run(target){
  busy=true;$('options').hidden=$('panel').hidden=true
  const token=epoch
  try{
    for(let i=0;i<4096&&epoch===token;i++){
      const g=target?game.choose(target):game.next();target=null
      const {op,step}=g
      if(op==='background'||op==='transition'){await effect(g,token);continue}
      if(op==='item')setAuto(false)
      draw(db,game.s,step.say)
      if(op==='item')continue
      if(op==='inspect'){setAuto(false);busy=false;inspect(step.inspect);return}
      if(op==='wait'){await delay(step.wait);continue}
      if(op==='end'){
        setAuto(false);setMode('end');busy=false
        if(isReportEnding()){
          drawInvestigationReport($('investigation'),game.s.vars)
          dialog('investigation','MYSTERY PLUS')
          $('investigation').querySelector('button').focus()
        }
        return
      }
      if(db.nodeRecap && g.node===db.start && op==='narrate'){
        $('recapText').textContent=step.narrate
        history.push({name:'前情提要',text:step.narrate})
        setMode('recap');busy=false
        document.querySelector('[data-do=continue]').focus()
        return
      }
      line(g);return
    }
    if(epoch===token)throw Error('执行次数超限')
  }catch(e){
    busy=false;setAuto(false)
    console.error(e)
    notice('剧情无法继续，可选择重来或返回标题。')
  }
}
function advance(manual=true){
  if(mode!=='game'||busy||paused()||!$('options').hidden)return
  if(manual)sound('advance')
  if(shown<pages[page].length){shown=pages[page].length;showPage();elapsed=0;return}
  if(page+1<pages.length){
    page++;beginPage()
    if(game.gate.op==='choice'&&page===pages.length-1){shown=pages[page].length;showPage();choices()}
    return
  }
  if(reportAfterPage())return
  if(finalPage()){setAuto(false);return}
  if(game.gate.op!=='choice')run()
}
let last=performance.now()
function tick(time){
  const dt=Math.min(350,time-last);last=time
  if(!busy&&mode==='game'&&!paused()&&$('options').hidden){
    const n=pages[page].length
    if(shown<n){
      const old=Math.floor(shown)
      shown=Math.min(n,shown+dt*prefs.speed/1000)
      if(Math.floor(shown)!==old)showPage()
    }else if(reportAfterPage()){
      elapsed+=dt
      if(elapsed>=2200)run()
    }else if(auto){
      elapsed+=dt
      if(elapsed>(1200+n*84)/prefs.autoSpeed)advance(false)
    }
  }
  requestAnimationFrame(tick)
}
function hide(){
  if(mode==='game'&&!busy&&modal.hidden){hidden=!hidden;setMode(mode)}
}
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{notice('此窗口限制全屏，请使用浏览器全屏功能')}
}
function action(key){
  if(!db)return
  if(key==='sound'){prefs.sound=!prefs.sound;settings()}
  sound(key==='start'?'choice':'menu')
  switch(key){
    case 'start':if(db.nodeRecap){start();break}setMode('recap');document.querySelector('[data-do=continue]').focus();break
    case 'continue':if(mode==='recap'){if(game){setMode('game');run()}else start()}break
    case 'fullscreen':fullscreen();break
    case 'auto':
      if(game.s.item||game.gate.op==='choice')notice('请先确认调查或选择')
      else setAuto(!auto)
      break
    case 'log':dialog('log','阅读记录');break
    case 'settings':dialog('settings','游戏设置');break
    case 'hide':hide();break
    case 'restart':case 'home':
      confirmAction=key==='restart'?()=>start():title
      dialog('confirm',key==='restart'?'重新开始？':'返回标题？');break
    case 'yes':confirmAction();break
    case 'close':closeModal();break
  }
}
stage.addEventListener('click',e=>{
  if(hidden)return
  const b=e.target.closest('button')
  if(b){
    if(!modal.hidden&&!modal.contains(b))return
    b.blur()
    if(b.dataset.inspect){
      if(!busy&&!paused()&&!$('options').hidden){sound('choice');inspect(b.dataset.inspect,b)}
    }else if(b.dataset.target){
      if(!busy&&!paused()&&!$('options').hidden){
        sound('choice');history.push({name:'选择',text:b.textContent});run(b.dataset.target)
      }
    }else action(b.dataset.do)
  }else if(modal.hidden)advance()
})
window.addEventListener('contextmenu',e=>{e.preventDefault();hide()})
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
  const k=e.key.toLowerCase()
  if(k==='escape'&&!e.repeat){
    if(!modal.hidden)closeModal()
    else if(hidden)hide()
    return
  }
  if(!modal.hidden)return
  if(hidden&&k!=='h'){e.preventDefault();return}
  if(k===' '||k==='enter'){
    if(mode!=='game'&&!e.repeat)return
    e.preventDefault()
    if(!e.repeat)advance()
    return
  }
  if(!e.repeat&&k==='h')hide()
  if(!e.repeat&&k==='f')fullscreen()
})
window.addEventListener('resize',()=>fit(db?.config))
fit();requestAnimationFrame(tick);initialize()
