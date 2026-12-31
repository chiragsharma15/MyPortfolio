import '@fontsource/montserrat/latin-700.css'
import '@fontsource/poppins/latin-200.css'
import '@fontsource/poppins/latin-300.css'
import '@fontsource/poppins/latin-400.css'
import './style.css'
import {createIcons,ChevronDown,ArrowUp,ArrowRight,ArrowUpRight,Copy,Database,CodeXml,
  Download,Image,MapPin,BriefcaseBusiness} from 'lucide'
import data from './portfolio.json'
import {mountKeyboard} from './keyboard.js'
import {renderTimeline,escape,mark,social} from './timelines.js'

const el = selector => document.querySelector(selector)
const set = (selector,value) => el(selector).textContent=value

function contact() {
  for(const field of ['invitation','location','status']) set('#'+field,data[field])
  set('#mail',data.email)
  el('#mail').href='mailto:'+data.email
  el('.email button').onclick=async()=>{
    try{await navigator.clipboard.writeText(data.email); set('.email small','Copied!')}
    catch{set('.email small','Select the address to copy it.')}
    setTimeout(()=>set('.email small',''),2500)
  }
  el('.links').innerHTML=Object.entries(data.links).map(([name,url])=>social(url,name)).join('')+
    social('mailto:'+data.email,'Gmail','Email '+data.name)
  const form=el('#message-form')
  const hint=el('#message-form small').textContent
  form.oninput=()=>set('#message-form small',hint)
  form.onsubmit=event=>{
    event.preventDefault()
    const fields=new FormData(form)
    const message=fields.get('message').trim()
    if(!message) {
      set('#message-form small','Please enter your message.')
      form.elements.message.focus()
      return
    }
    const sender=fields.get('sender').trim()
    const subject=encodeURIComponent(('Portfolio enquiry from '+sender).toWellFormed())
    const body=encodeURIComponent((message+'\n\n'+sender+'\n'+fields.get('email')).toWellFormed())
    const draft='mailto:'+data.email+'?subject='+subject+'&body='+body
    if(draft.length>2000) {
      set('#message-form small','This draft is too long for some email apps. Shorten the message or copy it into your email app directly.')
      form.elements.message.focus()
      return
    }
    set('#message-form small','Send the draft in your email app. If it didn’t open, copy my email address to contact me directly.')
    window.location.href=draft
  }
}

function home() {
  set('h1',data.name)
  set('.role',data.role)
  for(const field of ['summary','bio','lead']) set('#'+field,data[field])
  set('footer span','© '+new Date().getFullYear()+' '+data.name)
  el('.tools').innerHTML=data.skills.map(skill=>`<div>${mark(skill)}${escape(skill)}</div>`).join('')
  const stats=[
    [data.projects.length,'Projects','#projects'],
    [data.skills.length,'Technologies','#skills'],
    [data.experience.length,data.experience.length===1?'Industry role':'Industry roles','#experience'],
    [data.skills.filter(skill=>['Python','JavaScript','C++','SQL','C','Java','TypeScript','Go','Rust','R'].includes(skill)).length,'Languages','#skills']
  ]
  el('.stats').innerHTML=stats.map(([count,label,href])=>`<a href="${href}"><strong>${count}</strong>${label}</a>`).join('')
  renderTimeline('experience')
  renderTimeline('projects')
  contact()
  mountKeyboard(el('#keys'), data.name.trim().split(/\s+/)[0])
}

if(document.body.dataset.page) renderTimeline(document.body.dataset.page)
else home()
createIcons({icons:{ChevronDown,ArrowUp,ArrowRight,ArrowUpRight,Copy,Database,CodeXml,Download,Image,MapPin,BriefcaseBusiness}})
