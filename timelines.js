import data from './portfolio.json' with {type:'json'}
import {siGithub, siGmail, siLeetcode, siPython, siPostgresql, siJavascript, siCplusplus,
  siGit, siPandas, siNumpy, siPytorch, siScikitlearn, siFlask} from 'simple-icons'
import {faLinkedin} from '@fortawesome/free-brands-svg-icons'

const symbols = {
  python:siPython, postgresql:siPostgresql, javascript:siJavascript, 'c++':siCplusplus,
  git:siGit, pandas:siPandas, numpy:siNumpy, pytorch:siPytorch, 'scikit-learn':siScikitlearn, flask:siFlask,
  github:siGithub, leetcode:siLeetcode, gmail:siGmail
}
export const escape = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
export const icon = name => `<i aria-hidden="true" data-lucide="${name}"></i>`
export function mark(name) {
  const key=name.toLowerCase()
  const glyph=symbols[key]
  const linkedIn=faLinkedin.icon
  if(!glyph && key!=='linkedin') return icon(key==='sql'?'database':'code-xml')
  const box=glyph?'24 24':linkedIn.slice(0,2).join(' ')
  return `<svg aria-hidden="true" viewBox="0 0 ${box}" fill="currentColor"><path d="${glyph?.path || linkedIn[4]}"/></svg>`
}
export function social(url, name, label=name) {
  if(!/^(https:\/\/|mailto:)/i.test(url)) return ''
  return `<a class="social" href="${escape(url)}" target="_blank" rel="noopener" aria-label="${escape(label)}" title="${escape(label)}">${mark(name)}</a>`
}

const limit=5
export const heading={projects:'Projects',experience:'Experience & Education'}
const history=[
  ...data.experience.map(item=>({...item,work:true})),
  ...data.education
].sort((a,b)=>b.start.localeCompare(a.start))
const projects=[...data.projects].sort((a,b)=>a.rank-b.rank)
export const collections={projects,experience:history}

function tags(p) {
  return `<div class="tags">${p.stack.split(',').map(tag=>`<span>${escape(tag.trim())}</span>`).join('')}</div>`
}
function image(p) {
  return `<div class="cover">${icon('image')}${p.image?`<img src="${escape(p.image)}" alt="${escape(p.alt)}">`:''}</div>`
}
function logo(entry) {
  const label=entry.company || entry.college
  const initials=label.split(' ').slice(0,2).map(s=>s[0]).join('')
  return `<span class="org" aria-hidden="true"><span>${escape(initials)}</span>${entry.logo?`<img src="${escape(entry.logo)}" alt="">`:''}</span>`
}
export function title(entry) {
  return entry.title || (entry.work ? entry.position+' — '+entry.company : entry.degree)
}
export function slug(item) {
  return [title(item),item.start].filter(Boolean).join('-').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
}
function more(kind,item,archive) {
  const id=slug(item)
  const url=import.meta.env?.DEV
    ? kind+'.html?item='+id+(archive?'&amp;from=all':'')
    : kind+'-'+id+'.html'+(archive?'?from=all':'')
  return `<a class="more" href="${url}">${item.work?'What I worked on':'View case study'} ${icon('arrow-right')}</a>`
}
function historyCard(entry,archive) {
  const cardHeading=archive?'h2':'h3'
  return `<article class="card history-card">
    <div class="card-title"><${cardHeading}>${escape(title(entry))}</${cardHeading}>${logo(entry)}</div>
    ${entry.work?'':`<p class="school">${escape(entry.college)}</p>`}
    <span class="dates">${escape(entry.dates)}</span>
    <p>${escape(entry.description)}</p>
    ${entry.work?more('experience',entry,archive):''}
  </article>`
}
function projectCard(p,archive) {
  const cardHeading=archive?'h2':'h3'
  return `<article class="card project-card">
    ${image(p)}
    <div class="project-body">
      <div class="card-title"><${cardHeading}>${escape(p.title)}</${cardHeading}>${social(p.url,'GitHub',p.title+' on GitHub')}</div>
      <p>${escape(p.description)}</p>${tags(p)}${more('projects',p,archive)}
    </div>
  </article>`
}
export function detail(item) {
  const meta=item.work?`<div class="detail-meta">${logo(item)}${escape(item.dates)}</div>`:
    `${image(item)}<div class="detail-meta">${tags(item)}${social(item.url,'GitHub','View code on GitHub')}</div>`
  return meta+`<p class="lead">${escape(item.description)}</p><div class="prose">${escape(item.details)}</div>`
}
export function timeline(kind,archive=false) {
  const list=collections[kind]
  const visible=archive ? list : list.slice(0,limit)
  const card=kind==='projects'?projectCard:historyCard
  const link=(!archive && list.length>limit) ?
    `<a class="btn all" href="${kind}.html">View all ${heading[kind].toLowerCase()} ${icon('arrow-right')}</a>` : ''
  return `<ol class="timeline">${visible.map(entry=>`<li>${card(entry,archive)}</li>`).join('')}</ol>${link}`
}
function showDetail(kind,item) {
  const back=document.querySelector('.back')
  if(new URLSearchParams(location.search).get('from')==='all') {
    back.href=kind+'.html'
    back.textContent='← All '+heading[kind].toLowerCase()
  }
  document.querySelector('.archive').classList.add('detail')
  document.querySelector('h1').textContent=title(item)
  document.title=title(item)+' | '+data.name
  return detail(item)
}
export function renderTimeline(kind) {
  const container=document.querySelector('#'+kind+' .entries')
  const archive=Boolean(document.body.dataset.page)
  const list=collections[kind]
  const legacyId=archive && new URLSearchParams(location.search).get('item')
  const id=document.body.dataset.item || legacyId
  const item=id && list.find(entry=>(entry.work || entry.title) && slug(entry)===id)
  if(item && legacyId && import.meta.env.PROD && !document.body.dataset.item) {
    location.replace(kind+'-'+slug(item)+'.html'+(new URLSearchParams(location.search).get('from')==='all'?'?from=all':''))
    return
  }
  if(item) container.innerHTML=showDetail(kind,item)
  else if(!container.children.length) container.innerHTML=timeline(kind,archive)
  container.querySelectorAll('img').forEach(img=>{
    img.onerror=()=>img.remove()
    if(img.complete && !img.naturalWidth) img.remove()
  })
}
