import '@fontsource/montserrat/latin-700.css'
import '@fontsource/poppins/latin-200.css'
import '@fontsource/poppins/latin-300.css'
import '@fontsource/poppins/latin-400.css'
import './style.css'
import {createIcons,ChevronDown,ArrowUp,ArrowUpRight,Copy,Boxes,ChartNoAxesCombined,Database,CodeXml,FlaskConical,Table2,BrainCircuit} from 'lucide'
import {faPython,faJs,faGitAlt} from '@fortawesome/free-brands-svg-icons'
import data from './portfolio.json'

const el = selector => document.querySelector(selector)
const set = (selector,value) => el(selector).textContent=value
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const fill = (selector,items,render) => el(selector).innerHTML=items.map(render).join('')
const icon = name => '<i data-lucide="'+escape(name)+'"></i>'
const external = (url,label) => '<a href="'+escape(url)+'" target="_blank" rel="noopener">'+escape(label)+icon('arrow-up-right')+'</a>'
set('h1',data.name)
set('.role',data.role)
set('#summary',data.summary)
set('#bio',data.bio)
set('#invitation',data.invitation)
set('#mail',data.email)
el('#mail').href='mailto:'+data.email
set('footer span','© '+new Date().getFullYear()+' '+data.name)
el('button').onclick=async()=>{
  try{await navigator.clipboard.writeText(data.email); set('small','Copied!')}
  catch{set('small','Select the address to copy it.')}
  setTimeout(()=>set('small',''),2500)
}
fill('.links',Object.entries(data.links),([label,url])=>external(url,label))
const brands={Python:faPython,JavaScript:faJs,Git:faGitAlt}
const symbols={SQL:'database',PostgreSQL:'database',Flask:'flask-conical',Pandas:'table-2','Scikit-learn':'brain-circuit'}
fill('.tools',data.skills,skill=>{
  const glyph=brands[skill]?.icon
  const mark=glyph? `<svg viewBox="0 0 ${glyph[0]} ${glyph[1]}" fill="currentColor"><path d="${glyph[4]}"/></svg>`:icon(symbols[skill]||'code-xml')
  return `<div>${mark}${escape(skill)}</div>`
})
fill('#education',data.education,e=>`<article><time>${escape(e.dates)}</time><h3>${escape(e.degree)}</h3>${escape(e.college)}</article>`)
fill('#work',data.experience,e=>`<article><time>${escape(e.dates)}</time><div><h3>${escape(e.position)} · ${escape(e.company)}</h3><p>${escape(e.description)}</p></div></article>`)
fill('.timeline',data.projects,p=>`<article>${p.image?'<img src="'+escape(p.image)+'" alt="">':icon(p.icon||'code-xml')}<h3>${escape(p.title)}</h3><p>${escape(p.description)}</p><div class="tags">${p.stack.split(',').map(s=>'<span>'+escape(s.trim())+'</span>').join('')}</div>${external(p.url,'View project')}</article>`)
createIcons({icons:{ChevronDown,ArrowUp,ArrowUpRight,Copy,Boxes,ChartNoAxesCombined,Database,CodeXml,FlaskConical,Table2,BrainCircuit}})
const letters=data.name.split(' ')[0].toUpperCase().split('')
el('#keys').innerHTML='<div class="board">'+letters.map(letter=>`<div class="key"><b>${escape(letter)}</b></div>`).join('')+'</div>'
const keys=document.querySelectorAll('.key')
document.addEventListener('keydown',event=>{
  if(event.repeat||event.ctrlKey||event.metaKey||event.altKey)return
  const key=keys[letters.indexOf(event.key.toUpperCase())]
  if(key){key.classList.add('pressed');setTimeout(()=>key.classList.remove('pressed'),180)}
})
