// Orthographic projection keeps the faces and lettering aligned as the board tilts.
const ns = 'http://www.w3.org/2000/svg'
function part(parent, tag, attributes) {
  const node = document.createElementNS(ns, tag)
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  parent.append(node)
  return node
}

function gradient(defs, id, colors, x2 = 0, y2 = 1) {
  const fill = part(defs, 'linearGradient', {id, x2, y2})
  colors.forEach((color, i) => part(fill, 'stop', {
    offset: i / (colors.length - 1), 'stop-color': color
  }))
}

// Round each corner by the same distance, including on the long metal base.
function outline(points, radius) {
  const near = ([x,y], [u,v]) => {
    const ratio = radius / Math.hypot(u-x, v-y)
    return [x + (u-x)*ratio, y + (v-y)*ratio]
  }
  return points.map((point, i) => {
    const start = near(point, points.at(i-1))
    const end = near(point, points[(i+1)%points.length])
    return (i ? 'L' : 'M') + start + 'Q' + point + ' ' + end
  }).join('') + 'Z'
}

function solid(parent, width, depth, isKey) {
  const face = (fill, stroke = fill, thickness = 1) =>
    part(parent, 'path', {fill, stroke, 'stroke-width':thickness, 'stroke-linejoin':'round'})
  const body = face(isKey ? '#272729' : '#bababc')
  const side = face(isKey ? 'url(#edge)' : '#e3e3e4')
  const front = face(isKey ? 'url(#front)' : 'url(#aluminium)')
  const rim = face('none', isKey ? '#ffffff30' : '#ffffff99', 1.2)
  const top = face(isKey ? 'url(#graphite)' : 'url(#plate)', isKey ? '#545457' : '#fff', 1.1)
  const legend = isKey && part(parent,'text',{
    'text-anchor':'middle', y:14, fill:'#fafafa', 'font-size':43,
    'font-family':'Poppins, sans-serif', 'font-weight':400
  })
  // Keep the raised silhouette clickable even while the cap is moving down.
  const hitArea = isKey && face('transparent','none')

  function draw(project, height) {
    const corners = (inset, z) => {
      const x = width/2 - inset, y = depth/2 - inset
      return [project(-x,-y,z),project(x,-y,z),project(x,y,z),project(-x,y,z)]
    }
    const [,br,fr,fl] = corners(0,0)
    const cap = corners(isKey ? 8 : 0, height)
    const [a,b,c,d] = cap
    body.setAttribute('d',outline([a,b,br,fr,fl,d],3))
    side.setAttribute('d',outline([b,br,fr,c],2))
    front.setAttribute('d',outline([d,c,fr,fl],2))
    rim.setAttribute('d','M'+c+'L'+fr)
    top.setAttribute('d',outline(cap,3.5))
    if (legend) {
      const [backLeft,backRight,,frontLeft] = corners(8,43)
      hitArea.setAttribute('d',outline([backLeft,backRight,br,fr,fl,frontLeft],3))
      const origin = project(0,0,height)
      legend.setAttribute('transform','matrix('+[...project(1,0,0),...project(0,1,0),...origin]+')')
    }
  }
  return {draw, legend}
}

export function mountKeyboard(host, name) {
  const letters = Array.from(name.toUpperCase())
  if (!letters.length) return
  const length = 100*letters.length + 10
  const width = Math.max(length, 300)
  const svg = part(host,'svg',{viewBox:[-width/2,-width/3,width,2*width/3].join(' ')})
  const defs = part(svg,'defs',{})
  gradient(defs,'plate',['#bababc','#fcfcfc','#ffffff'],.35,1)
  gradient(defs,'aluminium',['#b8b8ba','#c5c5c6','#aaa9ab'],1,.1)
  gradient(defs,'graphite',['#525254','#49494b','#404042','#515153'],.9,.5)
  gradient(defs,'front',['#303032','#232325','#19191b'],.25,.9)
  gradient(defs,'edge',['#777779','#59595b','#373739'],.8,.5)
  const base = part(svg,'g',{})
  const plate = solid(base,length,116,false)
  const keys = letters.map((letter,index) => {
    const group = part(svg,'g',{class:'key'})
    const cap = solid(group,95,103,true)
    cap.legend.textContent = letter
    return {group, ...cap, letter, x:(index-(letters.length-1)/2)*100, depth:0, hover:false}
  })

  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const visible = matchMedia('(min-width: 48rem)')
  const held = new Set()
  let yaw=0, pitch=0, targetYaw=0, targetPitch=0, frame=0, last=0

  function paint(now) {
    frame=0
    const dt = Math.min(48, now-last)
    const redrawBoard = !last || yaw!==targetYaw || pitch!==targetPitch
    last=now
    let moving=false
    function approach(value,target,speed) {
      if (motion.matches || Math.abs(target-value)<.001) return target
      moving=true
      return value+(target-value)*(1-Math.exp(-dt/speed))
    }
    yaw=approach(yaw,targetYaw,95)
    pitch=approach(pitch,targetPitch,95)
    const angle=.67+yaw, elevation=.69+pitch
    const c=Math.cos(angle), s=Math.sin(angle), rise=Math.sin(elevation), up=Math.cos(elevation)
    const project=(x,y,z)=>[x*c-y*s, (x*s+y*c)*rise-z*up]
    const translate=(node,x,z)=>node.setAttribute('transform','translate('+project(x,0,z)+')')
    if (redrawBoard) {
      translate(base,0,-34)
      plate.draw(project,26)
    }
    for(const key of keys) {
      const down=held.has(key.letter) || key.pointer || key.pulse
      const target = down ? 22 : key.hover ? 5 : 0
      if (!redrawBoard && key.depth===target) continue
      key.depth=approach(key.depth,target,down?30:65)
      if (redrawBoard) translate(key.group,key.x,-7)
      key.draw(project,43-key.depth)
    }
    if(moving) update()
  }
  function update() {
    if (!frame && visible.matches) frame=requestAnimationFrame(paint)
  }
  function tap(key) {
    clearTimeout(key.timer)
    key.pulse=true
    key.timer=setTimeout(()=>{ key.pulse=false; update() },135)
    update()
  }
  keys.forEach(key=>{
    const group=key.group
    group.onpointerenter=()=>{ key.hover=true; update() }
    group.onpointerleave=()=>{ key.hover=false; update() }
    group.onpointerdown=event=>{
      if(event.button!==0) return
      group.setPointerCapture(event.pointerId)
      key.pointer=true
      tap(key)
    }
    group.onlostpointercapture=()=>{ key.pointer=false; update() }
  })
  host.onpointermove=event=>{
    if(motion.matches || event.pointerType==='touch') return
    const box=host.getBoundingClientRect()
    targetYaw=((event.clientX-box.left)/box.width-.5)*.32
    targetPitch=((event.clientY-box.top)/box.height-.5)*.28
    update()
  }
  host.onpointerleave=()=>{targetYaw=targetPitch=0;update()}
  document.addEventListener('keydown',event=>{
    if(!visible.matches || event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
      event.target.isContentEditable || event.target.matches('input,textarea,select')) return
    const letter=event.key.toUpperCase()
    for(const key of keys) if(key.letter===letter) {
      held.add(letter)
      tap(key)
    }
  })
  document.addEventListener('keyup',event=>{
    if(held.delete(event.key.toUpperCase())) update()
  })
  window.addEventListener('blur',()=>{held.clear();update()})
  visible.addEventListener('change',update)
  // A single ripple hints that the keyboard is playable.
  if (visible.matches && !motion.matches) {
    keys.forEach((key,i)=>setTimeout(()=>{
      if (visible.matches && !motion.matches && !host.matches(':hover') && !held.size) tap(key)
    },850+i*85))
  }
  update()
}
