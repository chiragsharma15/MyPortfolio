import {readFileSync,readdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const files=new Set(readdirSync('dist',{recursive:true}).map(name=>name.replaceAll('\\','/')))
const read=path=>readFileSync('dist/'+path,'utf8')
const sitemap=read('sitemap.xml')
const site=new URL(read('index.html').match(/rel="canonical" href="([^"]+)"/)[1])
const check=url=>{
  const dest=new URL(url,site)
  if(dest.origin!==site.origin)return
  assert(dest.pathname.startsWith(site.pathname),'Link outside project: '+url)
  const path=decodeURIComponent(dest.pathname.slice(site.pathname.length)) || 'index.html'
  assert(files.has(path),'Missing file or incorrect case: '+path)
  if(dest.hash)assert(read(path).includes('id="'+dest.hash.slice(1)+'"'),'Missing anchor: '+url)
}
for(const file of files) {
  if(file.endsWith('.html')){
    const html=read(file)
    const canonical=new URL(file==='index.html'?'':file,site).href
    assert(sitemap.includes('<loc>'+canonical+'</loc>'),file+' missing from sitemap')
    assert(html.includes('rel="canonical" href="'+canonical+'"'),file+' canonical URL')
    assert(html.includes('property="og:url" content="'+canonical+'"'),file+' sharing URL')
    assert.equal((html.match(/<h1>/g)||[]).length,1,file+' heading')
    for(const [tag] of html.matchAll(/<img\b[^>]*>/g))assert(tag.includes(' alt="'),file+' image alt')
    for(const [,url] of html.matchAll(/(?:src|href|property="og:image" content)="([^"]+)"/g))check(url)
  }
  if(file.endsWith('.css')){
    for(const [,url] of read(file).matchAll(/url\(["']?([^"')]+)["']?\)/g))check(new URL(url,new URL(file,site)))
  }
}
assert(!files.has('editor.html'),'Editor should stay local')
console.log('Checked static pages, links, anchors, images, fonts and metadata.')
