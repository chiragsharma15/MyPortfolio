import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {collections,detail,escape,heading,slug,timeline,title} from '../timelines.js'
import data from '../portfolio.json' with {type:'json'}

const base='https://chiragsharma15.github.io/MyPortfolio/'
const load=file=>readFileSync('dist/'+file,'utf8')
const save=(file,content)=>writeFileSync('dist/'+file,content)
const urls=new Set()
const preview=base+'portfolio.png'
copyFileSync('docs/portfolio.png','dist/portfolio.png')

function publish(file,html,label,description) {
  const url=file==='index.html'?base:base+file
  if(urls.has(url)) throw Error('Repeated page URL. Use distinct entry titles for '+url)
  urls.add(url)
  const shareTitle=escape(label+' | '+data.name)
  const pageTitle=file==='index.html'?escape(data.name):shareTitle
  const summary=escape(description || data.summary)
  const metadata=`<title>${pageTitle}</title>
<meta name="description" content="${summary}">
<link rel="canonical" href="${url}">
<link rel="icon" href="./favicon.svg" type="image/svg+xml">
<link rel="sitemap" type="application/xml" href="${base}sitemap.xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${escape(data.name)}">
<meta property="og:title" content="${shareTitle}">
<meta property="og:description" content="${summary}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${preview}">
<meta property="og:image:width" content="1440">
<meta property="og:image:height" content="795">
<meta property="og:image:alt" content="${escape(data.name)} portfolio with an interactive keyboard">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${preview}">`
  save(file,html.replace(/[ \t]+$/gm,"").replace(/<meta name="description"[^>]*>/,'').replace(/<title>.*?<\/title>/,()=>metadata))
}

// Generate real HTML files so case studies load directly on static hosting.
let home=load('index.html')
  .replace('<h1></h1>',()=>`<h1>${escape(data.name)}</h1>`)
  .replace('<p class="role"></p>',()=>`<p class="role">${escape(data.role)}</p>`)
for(const field of ['summary','lead','bio','invitation','status','location']){
  home=home.replace('id="'+field+'">',match=>match+escape(data[field]))
}
const descriptions={
  projects:'Machine learning and backend case studies by '+data.name+', with model comparisons, implementation notes and source code.',
  experience:'Education, work experience and internship projects by '+data.name+'.'
}
for(const kind of ['experience','projects']){
  const template=load(kind+'.html')
  const slot='<div class="entries">'
  home=home.replace(slot+'</div>',()=>slot+timeline(kind)+'</div>')
  publish(kind+'.html',template.replace(slot,()=>slot+timeline(kind,true)),heading[kind],descriptions[kind])
  for(const item of collections[kind].filter(entry=>entry.work || entry.title)){
    const id=slug(item)
    if(!id) throw Error('Missing page slug for '+title(item))
    const html=template.replace('<body ',`<body data-item="${id}" `)
      .replace('class="archive"','class="archive detail"')
      .replace(/<h1>.*?<\/h1>/,()=>`<h1>${escape(title(item))}</h1>`)
      .replace(slot,()=>slot+detail(item))
    publish(kind+'-'+id+'.html',html,title(item),item.description)
  }
}
publish('index.html',home,data.role,data.summary)
save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls].sort().map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')}
</urlset>\n`)
save('robots.txt',`User-agent: *
Allow: /
Sitemap: ${base}sitemap.xml
`)
