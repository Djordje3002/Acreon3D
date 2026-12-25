'use strict'

// A fixed seed keeps the planting pattern stable between visits.
function createFarm(fields, select) {
  const T = THREE, canvas = document.querySelector('#land')
  const labels = document.querySelector('#labels')
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'high-performance'})
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-20,20,20,-20,.1,240)
  const vector = (x,y,z) => new T.Vector3(x,y,z)
  const sun = new T.DirectionalLight(0xffecd0,2.15)
  sun.position.set(-19,32,11)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {left:-23,right:23,top:23,bottom:-23,near:1,far:80})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias = .025
  sun.shadow.bias = -.00018
  sun.shadow.radius = 2
  const sky = new T.HemisphereLight(0xe0f6ff,0x85977c,1.72)
  const rim = new T.DirectionalLight(0xffdf9e,1.05)
  rim.position.set(6,7,-16)
  scene.add(sun,sky,rim)
  let seed=313
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pi=Math.PI
  const geo={
    box:new T.BoxGeometry(), leaf:new T.DodecahedronGeometry(.5,0),
    stone:new T.IcosahedronGeometry(.5), cone:new T.ConeGeometry(.5,1,8),
    round:new T.CylinderGeometry(.5,.5,1,28), rod:new T.CylinderGeometry(.5,.5,1,8),
    pine:new T.ConeGeometry(.5,1,6)
  }
  const groups=new Map(), tmp=new T.Object3D()
  const baseMat=new T.MeshLambertMaterial({flatShading:true})
  // Group by shape so thousands of plants need only a handful of draw calls.
  function part(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(!groups.has(shape))groups.set(shape,[])
    tmp.position.set(x,y,z)
    tmp.rotation.set(rx,ry,rz)
    tmp.scale.set(w,h,d)
    tmp.updateMatrix()
    groups.get(shape).push([tmp.matrix.clone(),new T.Color(color)])
  }
  const box=(...a)=>part('box',...a)
  const cylinder=(color,x,y,z,r,h)=>part('round',color,x,y,z,r,h,r)
  function node(parent,x,y,z){
    const g=new T.Group()
    g.position.set(x,y,z)
    parent.add(g)
    return g
  }
  function mesh(parent,shape,color,x,y,z,w,h,d,lit=true){
    const mat=lit ? new T.MeshLambertMaterial({color}):new T.MeshBasicMaterial({color})
    const m=new T.Mesh(geo[shape],mat)
    m.scale.set(w,h,d)
    m.position.set(x,y,z)
    m.castShadow=m.receiveShadow=lit
    parent.add(m)
    return m
  }
  const cp=document.createElement('canvas')
  cp.width=cp.height=128
  const ctx=cp.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [x,a] of [[0,1],[.16,.62],[.45,.2],[1,0]])gradient.addColorStop(x,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,128,128)
  const glowMap=new T.CanvasTexture(cp)
  function glow(parent,x,y,z,size,color,opacity){
    const sprite=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))
    sprite.position.set(x,y,z)
    sprite.scale.setScalar(size)
    parent.add(sprite)
    return sprite
  }
  // Stratified soil, verges and a grid of service roads.
  box(0x193629,0,-.98,0,32.2,.38,26.6)
  box(0x60442f,0,-.57,0,32.1,.53,26.5)
  box(0x405331,0,-.23,0,32.2,.21,26.6)
  box(0x668646,0,-.07,0,32.25,.17,26.65)
  const roadsX=[-14.85,-4.95,4.95,14.85],roadsZ=[-6.4,0,6.4,12.8]
  for(const x of roadsX){
    box(0x847354,x,.019,3.14,1.06,.045,19.98)
    box(0xb3a082,x,.045,3.14,.88,.023,19.98)
    for(const dir of [-1,1])box(0xc6b697,x+.24*dir,.059,3.14,.105,.012,19.98)
  }
  for(const z of roadsZ){
    box(0x89785a,0,.025,z,30.8,.05,1.02)
    box(0xb9a584,0,.06,z,30.7,.022,.86)
    for(const dir of [-1,1])box(0xccb99a,0,.074,z+.24*dir,30.7,.01,.11)
  }
  function tree(x,z,h){
    part('rod',0x574530,x,h*.27,z,.115*h,h*.53,.115*h)
    const evergreen=rnd()<.48
    if(evergreen){
      for(let k=0;k<3;k++)part('pine',[0x16533a,0x247149,0x399451][k],x,h*(.43+k*.2),z,h*(.68-k*.115),h*.64,h*(.68-k*.115),0,k*.7)
    }else{
      const leaf=[0x458435,0x31803e,0x88a940,0x3e8d49,0x779839][Math.floor(rnd()*5)]
      for(let k=0;k<3;k++)part('leaf',leaf,x+Math.sin(k*2)*h*.14,h*(.6+k*.075),z+Math.cos(k*2)*h*.15,h*.53,h*.60,h*.5,rnd(),rnd())
    }
  }
  for(let i=0;i<36;i++){
    const x=-15.55+i*.89
    tree(x,-12.8+rnd()*.66,.95+rnd()*1.35)
    if(i%3===0)tree(x,-11.98,1+rnd()*.9)
  }
  for(const sign of [-1,1]){
    for(let i=0;i<28;i++)tree(sign*(15.5+.3*rnd()),-11.6+i*.88,(.65+rnd()*1.48)*(i>20 ? 0.76:1))
  }
  function fence(x,z,n,step){
    for(let i=0;i<=n;i++)box(0xe3d8b4,x+step*i,.255,z,.088,.47,.088)
    for(let y of [.19,.365])box(0xd3bc94,x+step*n/2,y,z,n*step,.073,.055)
  }
  for(let x of [-14.25,-4.36,5.54])fence(x,13.17,10,.87)
  fence(-14.3,-7.14,5,.85)
  fence(6.15,-7.12,9,.85)
  // Grain silos, ring seams, ladders, roof vents and the transfer gallery.
  box(0xb29e7c,-9.84,.04,-9.38,9.05,.07,4.34)
  box(0xb49f7e,-4.94,.05,-8.65,1.05,.06,4.38)
  for(const [x,z,h] of [[-12.7,-9.96,3.5],[-10.32,-9.96,3.85],[-7.94,-9.96,3.26]]){
    cylinder(0x727f83,x,.17,z,2.13,.24)
    cylinder(0xc3d0cf,x,h/2+.2,z,2,h)
    for(let y=.4;y<h+.1;y+=.4)cylinder(0x879794,x,y,z,2.03,.047)
    part('cone',0xe5e6d9,x,h+.55,z,2.17,.76,2.17)
    cylinder(0x859996,x,h+.99,z,.34,.23)
    for(const j of [-1,1])box(0x485653,x+.14*j,h/2+.18,z+1.02,.043,h,.043)
    for(let k=.25;k<h+.25;k+=.22)box(0x515e61,x,k,z+1.03,.3,.035,.05)
  }
  box(0x596361,-10.32,3.2,-9.95,6,.26,.34)
  function barn(x,z,w,h,d,body,roof){
    box(body,x,h/2+.05,z,w,h,d)
    for(const s of [-1,1]){
      const angle=.52
      box(roof,x+s*w*.25,h+.07+w*.25*Math.tan(angle),z,w*.5/Math.cos(angle)+.24,.15,d+.36,0,0,-s*angle)
      box(0xe2ddd0,x+s*(w/2-.046),h/2+.08,z+d/2,.105,h,.11)
      box(0x823f2d,x+s*w*.145,h*.39,z+d/2+.042,w*.28,h*.71,.09)
      box(0xfff1d3,x+s*w*.29,h*.41,z+d/2+.107,.09,h*.77,.08)
      box(0xf3eacb,x+s*w*.142,h*.404,z+d/2+.102,.068,Math.hypot(h*.7,w*.268),.045,0,0,-s*Math.atan2(w*.268,h*.7))
      for(let j=-1;j<=1;j++){
        box(0xf2e4c1,x+s*(w/2+.02),h*.55,z+j*d*.275,.07,h*.38,d*.17)
        box(0x496066,x+s*(w/2+.06),h*.55,z+j*d*.275,.075,h*.295,d*.13)
      }
    }
    box(0xf3ead3,x,h*.79,z+d/2+.08,w*.65,.11,.12)
    box(0xefe3c9,x,h,z+d/2+.038,w,.105,.09)
    for(let j=0;j<14;j++){
      const a=1-j/14
      box(body,x,h+.036+j*w*.01,z,w*a,w*.011,d)
    }
    box(0x87928c,x,h+.12+w*.144,z,.16,.13,d+.4)
  }
  box(0xa99e7a,-.5,.04,-9.38,8,.06,4.8)
  barn(-2.1,-9.73,3.44,1.95,3.57,0xcd4931,0x394851)
  barn(1.55,-10.07,2.54,1.38,2.9,0xede3c0,0x55655f)
  for(let i=0;i<6;i++)cylinder(0xedb44b,-5.85+i%3*.59,.33+Math.floor(i/3)*.52,-10.9,.56,.52)
  for(let i=0;i<4;i++)tree(3.68,-11.7+i*1.1,1.1+rnd()*.7)
  // Pond and waterside reeds.
  const lake=node(scene,7.58,0,-9.77)
  for(let i=0;i<3;i++){
    const x=[0,.97,-1.05][i],z=[0,.51,-.1][i]
    mesh(lake,'round',0xe1ca8d,x,.024,z,3.77,.046,3.66)
    mesh(lake,'round',0x3098a7,x,.057,z,3.49,.033,3.41)
  }
  for(let i=0;i<18;i++)box(0x80dcd7,7.6+rnd()*3.4-1.7,.077,-10.7+rnd()*2,.16+rnd()*.39,.009,.025)
  for(let i=0;i<22;i++){
    let a=i*.29
    part('stone',i%2?0x87968a:0x657665,7.62+Math.sin(a)*2.89,.1,-9.65+Math.cos(a)*1.91,.2+rnd()*.4,.18+rnd()*.28,.3,rnd(),a)
  }
  const rotors=[]
  for(const [x,z,h] of [[10.84,-10.55,4.35],[13.74,-8.39,3.52]]){
    cylinder(0x9ba59c,x,.17,z,.7,.24)
    part('rod',0xf1f2e7,x,h*.5,z,.215,h,.215)
    box(0xe1eae1,x,h,z,.35,.32,.73)
    const turbine=node(scene,x,h,z+.44)
    rotors.push(turbine)
    mesh(turbine,'round',0x94aaae,0,0,0,.39,.39,.39).rotation.x=pi/2
    for(let i=0;i<3;i++){
      const blade=node(turbine,0,0,0)
      blade.rotation.z=i*2*pi/3
      mesh(blade,'box',0xf5f6ee,0,.59,0,.18,1.05,.09)
      mesh(blade,'box',0xf5f6ee,.026,1.49,0,.11,.85,.083)
      mesh(blade,'box',0xee674d,.026,1.97,0,.11,.17,.084)
    }
  }
  const crops = {
    Corn:[0x326e20,0x8bc138,0xc3dd51], Wheat:[0xb07a22,0xeab338,0xffdb73],
    Soybeans:[0x166039,0x369949,0x7cc757], Sunflowers:[0x406629,0x66912e,0xffbf20],
    Cabbage:[0x246a4a,0x4aba77,0x85dc73]
  }
  const fields3d=[]
  const clean=new T.Color('#74ffb1'), watch=new T.Color('#ffb142')
  const risk=new T.Color('#ff806e'), waterBlue=new T.Color('#52c9ff')
  const statusColor=f=>f.health>=82?clean:f.health>=75?watch:risk
  const ground=new T.PlaneGeometry(8.9,5.41)
  const lineGeo=new T.BufferGeometry().setFromPoints([[-4.46,-2.72],[4.46,-2.72],[4.46,2.72],[-4.46,2.72]].map(([x,z])=>vector(x,.44,z)))
  fields.forEach((f,i)=>{
    const x=(i%3-1)*9.9,z=-3.2+6.4*Math.floor(i/3)
    const pivot=node(scene,x,0,z)
    box(0x533c25,x,.087,z,8.94,.14,5.46)
    box(0x75502a,x,.16,z,8.79,.06,5.34)
    const [dark,mid,top]=crops[f.crop]
    const wheat=f.crop==='Wheat',corn=f.crop==='Corn',flower=f.crop==='Sunflowers'
    const h=wheat ? 0.47:corn ? 0.61:flower ? 0.52:.34
    const across=i%3===1||i===6||i===2
    const rows=across?13:21, plants=across?29:18
    for(let row=0;row<rows;row++){
      const offset=(row-(rows-1)/2)*.407
      const a=x+(across?0:offset),b=z+(across?offset:0)
      box(0x684326,a,.22,b,across?8.52:.31,.085,across ? 0.31:5.1)
      box(dark,a,.25+h*.19,b,across?8.46:.245,h*.44,across ? 0.245:5.05)
      for(let j=0;j<plants;j++){
        const px=a+(across?(j-14)*.293:0)+rnd()*.06-.03
        const pz=b+(across?0:(j-8.5)*.279)+rnd()*.055-.026
        const size=h*(.77+rnd()*.38)
        part(wheat?'box':'leaf',rnd()<.2?top:mid,px,.226+size*.45,pz,.302,size,.305,.13,rnd()*.6)
        if(flower||corn||wheat){
          part(flower?'rod':'stone',top,px,.19+size,pz,flower ? 0.236:.148,.17,flower ? 0.236:.17,flower ? 0.74:.1,rnd()*.43)
          if(flower)part('rod',0x6c411d,px,.267+size,pz+.065,.108,.034,.108,.74)
        }
      }
    }
    const zone=new T.Mesh(ground,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}))
    zone.rotation.x=-pi/2
    zone.position.y=.87
    pivot.add(zone)
    const border=new T.LineLoop(lineGeo,new T.LineBasicMaterial({color:clean,transparent:true,opacity:0}))
    border.position.y=.44
    pivot.add(border)
    const bar=mesh(pivot,'box',clean,0,1,0,1.46,1,1.46,false)
    Object.assign(bar.material,{transparent:true,opacity:.53,depthWrite:false})
    const cap=mesh(pivot,'box',0xeefff7,0,1,0,1.5,.045,1.5,false)
    const halo=glow(pivot,0,1,0,4.2,0x67ffb1,.78)
    const label=document.createElement('button')
    label.className='tag'
    label.onclick=()=>select(i)
    label.onpointerenter=()=>hover=i
    label.onpointerleave=()=>hover=-1
    labels.append(label)
    fields3d.push({pivot,label,border,zone,bar,halo,cap,column:0})
  })
  for(const [shape,items] of groups){
    const instances=new T.InstancedMesh(geo[shape],baseMat,items.length)
    instances.castShadow=instances.receiveShadow=true
    items.forEach(([matrix,color],i)=>{
      instances.setMatrixAt(i,matrix)
      instances.setColorAt(i,color)
    })
    scene.add(instances)
  }
  groups.clear()
  // Road traffic. Positions are measured in distance along a closed loop.
  function vehicle(color,truck){
    const g=node(scene,0,.12,0)
    const chassis=(c,x,y,z,w,h,d)=>mesh(g,'box',c,x,y,z,w,h,d)
    chassis(0x263e46,0,.2,0,.57,.19,1.37)
    chassis(color,0,.42,.36,.62,.41,.58)
    chassis(0x25404a,0,.69,.32,.54,.27,.49)
    chassis(color,0,.855,.32,.64,.07,.6)
    chassis(truck?0xe2e4d9:color,0,.54,-.48,.7,truck ? 0.79:.27,.97)
    for(const s of [-1,1]){
      for(const z of [-.64,.45]){
        mesh(g,'rod',0x1a2428,s*.34,.185,z,.4,.135,.4).rotation.z=pi/2
        mesh(g,'rod',0xb4b9aa,s*.417,.185,z,.19,.018,.19).rotation.z=pi/2
      }
      mesh(g,'box',0xfff9be,s*.203,.41,.67,.12,.11,.04,false)
      glow(g,s*.2,.38,.7,.8,0xffeb9d,.63)
    }
    return g
  }
  const journeys=[
    {truck:vehicle(0xe65b32,true),a:-14.85,b:-4.95,z:6.4,speed:2.2,d:4},
    {truck:vehicle(0x379bd8,true),a:4.95,b:14.85,z:12.8,speed:2.38,d:25},
    {truck:vehicle(0xf5b83f,false),a:-4.95,b:4.95,z:12.8,speed:1.08,d:16}
  ]
  for(const j of journeys){
    const corners=[[j.a,-6.4],[j.b,-6.4],[j.b,j.z],[j.a,j.z]]
    const pts=[]
    corners.forEach(([x,z],i)=>{
      for(const k of [3,1]){
        const [u,v]=corners[(i+k)%4]
        pts.push(vector(x+Math.sign(u-x)*.58,.116,z+Math.sign(v-z)*.58))
      }
    })
    j.route=new T.CatmullRomCurve3(pts,true,'catmullrom',.12)
    j.length=j.route.getLength()
    const trail=new T.BufferGeometry().setFromPoints(j.route.getSpacedPoints(130))
    j.line=new T.Line(trail,new T.LineDashedMaterial({color:0x94ffda,dashSize:.45,gapSize:.27}))
    j.line.computeLineDistances()
    scene.add(j.line)
    j.lamp=glow(j.truck,0,1,0,2.7,0x79ffb4,.83)
  }
  const drone=node(scene,0,0,0)
  mesh(drone,'box',0xf8fcfb,0,0,0,.53,.22,.42)
  for(let i=0;i<4;i++){
    const arm=node(drone,0,0,0)
    arm.rotation.y=pi*.5*i+.785
    mesh(arm,'box',0x243438,0,0,.38,.085,.083,.47)
    const rotor=mesh(arm,'round',0x3c5659,0,.07,.6,.51,.035,.51)
    Object.assign(rotor.material,{transparent:true,opacity:.56})
    glow(arm,0,.14,.6,.44,0x74ffd5,.86)
  }
  const sprinklerCount=55
  const drops=new Float32Array(sprinklerCount*3)
  const stream=new T.BufferGeometry()
  stream.setAttribute('position',new T.BufferAttribute(drops,3))
  const rain=new T.Points(stream,new T.PointsMaterial({color:0x82e4ff,size:3,sizeAttenuation:false,transparent:true,opacity:.9}))
  rain.frustumCulled=false
  scene.add(rain)
  let watering=-1,selected=-1,hover=-1,layer=0,mode='3D',night=false,time=0
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
  let width=0,height=0,span=40,angle=.29,elevation=.76,zoom=.92,focus=vector(0,0,0)
  const target={angle:.235,elevation:.76,zoom:1,focus:vector(0,.65,0)}
  const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(vector(0,1,0),-.42)
  function hit(event){
    const r=canvas.getBoundingClientRect()
    pointer.set((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2)
    ray.setFromCamera(pointer,camera)
    const p=ray.ray.intersectPlane(plane,vector(0,0,0))
    return p?fields3d.findIndex(({pivot:g})=>Math.abs(p.x-g.position.x)<4.52&&Math.abs(p.z-g.position.z)<2.77):-1
  }
  const limit=(x,a,b)=>Math.max(a,Math.min(x,b))
  function magnify(v){target.zoom=limit(target.zoom*v,.7,3)}
  let drag=null
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,a:target.angle,b:target.elevation,moved:false,focus:target.focus.clone()}
  }
  canvas.onpointermove=e=>{
    if(!drag){
      hover=hit(e)
      canvas.style.cursor=hover<0?'grab':'pointer'
      return
    }
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)>4)drag.moved=true
    if(!drag.moved)return
    hover=-1
    if(mode==='2D'||e.shiftKey){
      target.focus.copy(drag.focus)
      target.focus.x-=dx*span/width
      target.focus.z-=dy*span/width
      target.focus.clamp(vector(-15,-1,-12),vector(15,2,12))
    }else{
      target.angle=drag.a-dx*.007
      target.elevation=limit(drag.b+dy*.005,.29,1.44)
    }
  }
  canvas.onpointerleave=()=>hover=-1
  canvas.onpointerup=e=>{
    if(drag&&!drag.moved){const i=hit(e);if(i!==-1)select(i)}
    drag=null
  }
  canvas.onlostpointercapture=()=>drag=null
  canvas.onwheel=e=>{
    if(e.ctrlKey)return
    e.preventDefault()
    magnify(Math.exp(-limit(e.deltaY,-100,100)*.0019))
  }
  canvas.onkeydown=e=>{
    if(e.key==='+'||e.key==='=')magnify(1.18)
    if(e.key==='-')magnify(.85)
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      target.angle+=e.key==='ArrowLeft' ? 0.21:-.21
    }
  }
  function frameView(view=mode){
    mode=view
    const shots=[[.235,.76],[-.19,.65],[.08,.97],[-.26,.87],[.43,.61],[.2,.71]]
    if(mode==='2D'){
      target.angle=0
      target.elevation=pi/2-.0001
    }else if(mode==='3D'){
      target.angle=shots[layer][0]
      target.elevation=shots[layer][1]
    }
    target.zoom=1
    target.focus.set(0,mode==='2D'?0:.65,0)
  }
  function switchLayer(n){
    layer=n
    frameView()
    for(const j of journeys)j.line.visible=j.lamp.visible=n===4
    updateLabels()
  }
  function updateLabels(){
    fields3d.forEach(({label},i)=>{
      const f=fields[i]
      label.classList.toggle('warn',layer===3?f.water<40:f.health<82)
      label.classList.toggle('risk',layer!==3&&f.health<75)
      label.classList.toggle('water',layer===3&&f.water>=40)
      label.classList.toggle('selected',selected===i)
      label.classList.toggle('wet',watering===i)
      label.setAttribute('aria-label','Field '+f.id+', '+f.crop)
      label.title=f.crop+' · '+f.area+' ha'
      const value=['F'+f.id, f.yield.toFixed(1)+' t/ha', f.health+'%',f.water+'%', 'F'+f.id][layer]
      label.innerHTML='<em></em>'+value
    })
  }
  let last=performance.now(),clock=0,dark=0
  const compass=document.querySelector('#north')
  function resize(){
    width=canvas.clientWidth
    height=canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))
    renderer.setSize(width,height,false)
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  function tick(now){
    requestAnimationFrame(tick)
    if(document.hidden||!width||!height)return
    if(paused && now-last<50)return
    const dt=limit((now-last)*.001,0,.065)
    last=now
    const fast=paused?1:1-Math.exp(-dt*(drag?19:5.6))
    const t=paused?1:1-Math.exp(-dt*4.6)
    if(!paused){
      time+=dt
      if(mode==='Orbit'&&!drag)target.angle+=.104*dt
    }
    elevation+=(target.elevation-elevation)*fast
    angle+=Math.atan2(Math.sin(target.angle-angle),Math.cos(target.angle-angle))*fast
    zoom+=(target.zoom-zoom)*fast
    focus.lerp(target.focus,fast)
    dark+=(Number(night)-dark)*t
    sky.intensity=1.72-dark*1.22
    sun.intensity=2.15-dark*1.64
    rim.intensity=1.05+dark*.95
    sun.color.setRGB(1-.75*dark,.84-.37*dark,.64+.36*dark)
    rim.color.setRGB(1-.6*dark,.75+.1*dark,.34+.66*dark)
    const a=Math.abs(Math.sin(angle)),b=Math.abs(Math.cos(angle))
    const sx=32.6*b+27*a, sy=(27*b+32.6*a)*Math.sin(elevation)+3.7*Math.cos(elevation)
    span=Math.max(sx,sy*width/height)*1.055/zoom
    const v=span*height/width
    Object.assign(camera,{left:-span/2,right:span/2,top:v/2,bottom:-v/2})
    camera.updateProjectionMatrix()
    const radius=66*Math.cos(elevation)
    camera.position.set(Math.sin(angle)*radius,66*Math.sin(elevation),Math.cos(angle)*radius).add(focus)
    camera.lookAt(focus)
    camera.updateMatrixWorld()
    compass.style.transform='rotate('+(-angle)+'rad)'
    rotors.forEach((g,i)=>g.rotation.z=-time*.89+i*2.1)
    drone.position.set(11*Math.sin(time*.21+.66),2.68+Math.sin(time*1.7)*.22,2+6.4*Math.cos(time*.21+.66))
    drone.rotation.y=time*.21
    for(const j of journeys){
      j.u=((j.d+time*j.speed)%j.length)/j.length
      j.truck.position.copy(j.route.getPointAt(j.u))
      j.truck.lookAt(j.route.getPointAt((j.u+.005)%1))
    }
    rain.visible=watering>=0
    if(watering>=0){
      rain.position.copy(fields3d[watering].pivot.position)
      for(let i=0;i<sprinklerCount;i++){
        const p=(time*1.1+i*.037)%1,a=i*2.399+time
        drops[i*3]=3.86*p*Math.cos(a)
        drops[i*3+1]=.8+5.2*p*(1-p)
        drops[i*3+2]=2.46*p*Math.sin(a)
      }
      stream.attributes.position.needsUpdate=true
    }
    const compact=width<630
    fields3d.forEach((obj,i)=>{
      const {border,zone,bar,cap,halo,label,pivot}=obj,f=fields[i]
      const active=selected===i||hover===i
      const col=layer===3?(f.water<40?watch:waterBlue):statusColor(f)
      const tint=layer===3||layer===2
      border.material.color.copy(col)
      border.material.opacity+=((active||tint||watering===i ? 0.96:0)-border.material.opacity)*fast
      zone.material.color.copy(col)
      zone.material.opacity+=((active ? 0.34:tint ? 0.21:0)-zone.material.opacity)*fast
      obj.column+=((layer===1&&mode!=='2D'?f.yield*.79:0)-obj.column)*fast
      const h=obj.column
      bar.visible=cap.visible=halo.visible=h>.02
      bar.scale.y=Math.max(.001,h)
      bar.position.y=.73+h/2
      bar.material.color.copy(col)
      cap.position.y=halo.position.y=.73+h
      halo.material.color.copy(col)
      const p=vector(pivot.position.x,1.06+h+(Math.min(.71,h*.55)),pivot.position.z).project(camera)
      label.style.transform='translate3d('+Math.round((p.x+1)*width/2)+'px,'+Math.round((1-p.y)*height/2)+'px,0) translate(-50%,-50%)'
      label.classList.toggle('compact',compact)
      label.style.opacity=layer===4&&!active ? 0.3:1
    })
    if(now-clock>250){
      clock=now
      journeys.forEach((j,i)=>{
        const p=document.querySelector('#route'+i)
        if(p)p.style.width=(j.u*100)+'%'
      })
    }
    renderer.render(scene,camera)
  }
  switchLayer(0)
  requestAnimationFrame(tick)
  return {
    frameView,magnify,switchLayer,updateLabels,
    north(){target.angle=0},
    lighting(value){night=value},
    motion(value){paused=value},
    irrigate(i){watering=i;updateLabels()},
    highlight(i){
      selected=i
      updateLabels()
      if(i<0){frameView();return}
      target.focus.copy(fields3d[i].pivot.position).multiplyScalar(.78)
      target.zoom=1.86
    },
    snapshot(){
      renderer.setClearColor(0x0a1816,1)
      renderer.render(scene,camera)
      const url=canvas.toDataURL('image/jpeg',.94)
      renderer.setClearColor(0x000000,0)
      return url
    }
  }
}

