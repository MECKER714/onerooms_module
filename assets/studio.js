
const $=id=>document.getElementById(id),c=$('view'),ctx=c.getContext('2d'),S=[-1,1],clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
let type=0,selected=2,states=[],angle=-.56,tilt=.34,zoom=1,spread=0,target=0,timer,mesh=[],ids,W,H,ratio,frame,focus=false
const defaults=t=>({on:t?[1,1,1,1,1]:[1,1,1,1],pos:t?[0,6,4,2,0]:[0,0,4,2],side:[0,0,1,1]})
states=[defaults(0),defaults(1)]
let state=states[0]
function say(t){$('msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',1700)}
function home(){angle=-.56;tilt=.34;zoom=1;focus=false;draw()}
function front(){angle=0;tilt=.035;draw()}
function scaleBy(x){zoom=clamp(zoom*x,.55,3);draw()}
let morph=null,install=null
function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function swapModel(){choose(1-type)}
function choose(t){
if(morph!==null)return
cancelAnimationFrame(frame);install=null;target=spread=0
if(t===type){state=states[t];$('parts').scrollTop=0;selected=2;home();ui();return}
angle=-.56;tilt=.34;zoom=1;focus=false;clearTimeout(timer)
document.body.classList.add('busy');document.querySelectorAll('button').forEach(b=>b.inert=true)
let start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:3600
function tick(now){
let p=clamp((now-start)/duration,0,1);morph=t?p:1-p
$('msg').textContent=(p<.31?'01   '+(t?'트레이와 레일 분리':'선반 분리'):p<.63?'02   프레임 폭과 높이 변경':'03   '+(t?'선반 장착':'레일과 트레이 장착'))
$('bar').style.width=p*100+'%'
if(p<1){draw();frame=requestAnimationFrame(tick);return}
morph=null;type=t;state=states[t];selected=2;document.body.classList.remove('busy');document.querySelectorAll('button').forEach(b=>b.inert=false);$('bar').style.width='0';$('msg').textContent='';ui();draw();$('parts').scrollTop=0
}
frame=requestAnimationFrame(tick)
}
function occupied(n,s,skip=-1){
return state.pos.some((v,j)=>j!==skip&&j>=(type?1:2)&&state.on[j]&&v===n&&(type||state.side[j]===s))
}
function free(s){return (type?[4,2,5,3,1,6,0]:[4,3,2,1,0]).find(n=>!occupied(n,s))}
function add(s){
let n=free(s);if(n===undefined)return
let i=state.on.findIndex((v,j)=>!v&&j>=(type?1:2))
if(i<0)i=state.on.length
state.on[i]=1;state.pos[i]=n;state.side[i]=s;selected=i;attach()
}
function attach(){
cancelAnimationFrame(frame);spread=target;focus=false;ui()
let item=$('parts').children[selected];$('parts').scrollTop=item.offsetTop-50
say(names()[selected]+' · '+(state.pos[selected]+1)+'단 장착')
let start=performance.now()
function tick(now){
let p=matchMedia("(prefers-reduced-motion: reduce)").matches?1:ease((now-start)/550);install=p===1?null:[selected,1-p];draw()
if(install)frame=requestAnimationFrame(tick)
}
frame=requestAnimationFrame(tick)
}
function side(s){
let n=state.pos[selected]
if(occupied(n,s,selected)){n=free(s);if(n===undefined)return}
state.side[selected]=s;state.pos[selected]=n;focus=true;ui();draw()
}
function names(){return state.on.map((_,j)=>j===0?(type?'기둥 프레임':'기본 프레임'):type?'선반 '+String.fromCharCode(64+j):j===1?'책상 상판':'트레이 '+String.fromCharCode(63+j))}
function reset(){states[type]=defaults(type);choose(type);say('기본 구성으로 돌아왔어요')}
function split(){if(matchMedia('(prefers-reduced-motion: reduce)').matches){cancelAnimationFrame(frame);install=null;spread=target=1-target;ui();draw();return}install=null;target=1-target;focus=false;ui();cancelAnimationFrame(frame);function go(){spread+=(target-spread)*.17;if(Math.abs(target-spread)<.005)spread=target;draw();if(spread!==target)frame=requestAnimationFrame(go)}go()}
function select(i){if(morph!==null)return;selected=i;focus=true;ui();let item=$('parts').children[i];if(item.offsetTop<$('parts').scrollTop||item.offsetTop+item.offsetHeight>$('parts').scrollTop+$('parts').clientHeight)$('parts').scrollTop=item.offsetTop-50;draw()}
function toggle(){state.on[selected]^=1;if(state.on[selected]&&selected>=(type?1:2)){attach();return}focus=false;ui();draw();say(names()[selected]+(state.on[selected]?' 장착 완료':' 분리 완료'))}
function move(n){state.pos[selected]=n;focus=true;ui();draw()}
function icon(i){
const frame=i===0,tray=!type&&i>1
return '<svg viewBox="0 0 74 50" aria-hidden="true" style="stroke-width:1.1;stroke:#595f6a"><ellipse cx="36" cy="39" rx="28" ry="5" fill="#1212120a" stroke="none"/>'+
(frame?'<path stroke-width="2.5" d="M8 14V36L27 44V22M66 12V35L47 27V5M8 36L47 27M8 21L27 30M47 12L66 20"/><path stroke-width="3" stroke="#939ba9" d="M8 14L47 5L66 12L27 22Z M8 20L47 12"/>':
'<g transform="translate(0 8)"><path fill="#a2a9b4" d="M5 17L28 27L69 17V20L28 31L5 21Z"/><path fill="#e0e3e8" d="M5 17L46 8L69 17L28 27Z"/>'+
(tray?'<path fill="#b5bbc4" d="M5 17V10L46 1V8ZM28 27V20L69 10V17Z"/><path stroke-width=".7" stroke="#8c939c" d="M12 16L24 21M19 14L31 19M26 13L38 18M33 11L45 16M40 10L52 15"/>':'')+'</g>')+'</svg>'
}
function ui(){
$('destination').textContent=type?'책상으로 변환':'수납장으로 변환'
$('plus').innerHTML=(type?[0]:S).map(s=>'<button '+(free(s)===undefined?'disabled':'')+' onclick="add('+s+')">＋ '+(type?'선반 추가':(s<0?'왼쪽':'오른쪽')+' 트레이 추가')+'</button>').join('')


$('title').textContent=type?'모듈 수납장':'모듈 책상'
$('explode').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg>'+(target?'조립 보기':'분해 보기')
let {on,pos,side}=state,i=selected,can=i>1||type&&i===1
$('count').textContent=(type?'선반 ':'트레이 ')+on.slice(type?1:2).filter(Boolean).length+' / '+(type?7:10)+'개'
$('parts').innerHTML=names().map((n,j)=>'<button class="part '+(i===j?'sel':on[j]?'':'off')+'" aria-pressed="'+(i===j)+'" onclick="select('+j+')">'+icon(j)+n+'<b>'+(on[j]?(j<(type?1:2)?'장착됨':(type?'':side[j]<0?'왼쪽 ':'오른쪽 ')+(pos[j]+1)+'단'):'분리됨')+'</b></button>').join('')
let h='<h3>'+names()[i]+(can&&!type?' 위치':'')+'</h3>'
if(can){
if(!type)h+='<div class="tabs">'+S.map(s=>'<button class="'+(s===side[i]?'sel':'')+'" '+(s!==side[i]&&free(s)===undefined?'disabled':'')+' onclick="side('+s+')">'+(s<0?'왼쪽':'오른쪽')+'</button>').join('')+'</div>'
h+='<div class="row"><h3>장착 높이</h3><span class="muted">아래부터 '+(pos[i]+1)+'단</span></div><div class="tabs">'+Array.from({length:type?7:5},(_,n)=>'<button '+(occupied(n,side[i],i)?'disabled':'')+' class="'+(pos[i]===n?'sel':'')+'" onclick="move('+n+')">'+(n+1)+'</button>').join('')+'</div>'
}else h+='<p>'+(i?'상판을 분리해 아래쪽 레일을 확인하세요.':'기둥과 연결 레일을 한 번에 분리할 수 있어요.')+'</p>'
let clash=can&&!on[i]&&occupied(pos[i],side[i],i)
$('edit').innerHTML=h+'<button class="active" id="toggle" '+(clash?'disabled':'')+' onclick="toggle()">'+(clash?'빈 높이를 선택하세요':on[i]?'−　모듈 분리하기':'＋　모듈 장착하기')+'</button>'
}
let group,dx,dy,dz
function build(){
mesh=[]
if(morph===null){assemble(type,state,0);return}
let k=ease((morph-.30)/.32)
assemble(0,states[0],k);assemble(1,states[1],k)
}
function assemble(type,state,k){
let w=type?370:590,d=type?205:296,h=type?960:740,e=spread,{on,pos,side:sides}=state
let shared=states[0].on[1]&&states[1].pos.some((p,j)=>j>0&&p===6&&states[1].on[j]);let stage=0,slide=0,shift=0,lift=0,anim=morph!==null
if(anim){w=590-220*k;d=296-91*k;h=740+220*k}
function start(g,x=0,y=0,z=0){group=g;dx=x*e;dy=y*e;dz=z*e}
function box(x,y,z,a,b,k,col=0){if(on[group]&&slide<1)mesh.push([[x+dx+shift,y+dy-h/2+lift,z+dz+(install&&install[0]===group?install[1]*480:0)+(stage===1?slide*2400:0)],[a/2,b/2,k/2],col,group])}
function post(x,z,low,high){
let y=(high+low)/2,b=high-low
box(x,y,z,32,b,32,-65)
for(let i of S)for(let j of S)box(x+i*10.5,y,z+j*10.5,17,b,17)
box(x,low+4,z,37,8,37,-32)
}
function rail(x,y,z,len,axis){
for(let u of S)box(x,y+u*10,z,axis?len:32,15,axis?32:len)
box(x,y,z,axis?len:25,8,axis?25:len,-55)
}
function latch(x,y,z,i,j){
box(x,y,z,41,40,41,-9)
box(x-i*13,y,z+j*21,64,33,6,-54)
box(x-i*13,y,z+j*25,60,29,5,-7)
box(x-i*15,y,z+j*29,48,22,5,9)
for(let q=0;q<3;q++)box(x-i*(23+q*4),y,z+j*32,1.4,14,1,-30)
box(x+i*21,y,z-j*9,5,29,51,-12)
box(x+i*24,y,z-j*9,4,21,40,4)
}
function shelf(y,noPlate){
for(let i of S){
rail(0,y-21,i*d,2*w-38,true)
rail(w*i,y-21,0,2*d-38,false)
for(let j of S)latch(w*i,y-21,d*j,i,j)
}
if(!noPlate)plate(y)
}
function plate(y){
box(0,y-4,0,w*2-50,8,d*2+32,7)
for(let i of S)box(i*(w-4),y-4,0,42,8,d*2-50,7)
}
if(!anim||type===(morph<.5?0:1))for(let i of S)for(let j of S){
start(0,i*105,0,j*118);post(w*i,d*j,0,h-2)
}
if(type){
for(let g=1;g<on.length;g++){
if(anim){stage=1;slide=1-ease((morph-.60-pos[g]*.022)/.185)}
start(g,0,(pos[g]-2)*52,0);shelf(90+pos[g]*145,anim&&shared&&pos[g]===6)}
}else{
if(anim){stage=1;slide=ease((morph-.14)/.17);lift=slide*75}
for(let i of S){
start(0,0,0,i*118);rail(0,h-21,d*i,w*2-38,true)
start(0,i*105);for(let y of [108,453,h-21])rail(w*i,y,0,2*d-38,false)
for(let j of S){start(0,i*105,0,j*118);latch(w*i,h-21,d*j,i,j)}
}
start(0,0,0,-118);rail(0,453,-d,2*w-38,true)
if(anim){stage=0;if(shared){slide=0;lift=128*ease(morph/.16)*(1-ease((morph-.91)/.09))}else{slide=ease(morph/.20);lift=slide*1800}}
start(1,0,201);plate(h)
if(anim){stage=1;lift=0;slide=ease((morph-.085)/.20)}
for(let s of S)if(on.some((v,j)=>j>=2&&v&&sides[j]===s))for(let j of S){start(0,0,0,j*118);post(s*244,j*d,224,h-38)}
for(let g=2;g<on.length;g++){
let s=sides[g];if(anim)slide=ease((morph-.014*(4-pos[g]))/.19)
let y=250+pos[g]*85,x=417*s
start(g,s*169,(pos[g]-3)*68,154)
box(x,y,0,310,10,554,-9)
for(let i of S){
box(x+i*151,y+10,0,8,26,554)
box(x+i*151,y+40,0,8,12,554)
for(let j of S){box(x+i*151,y+27,j*242,8,22,70);box(x+i*173,y+8,j*d,43,33,43);box(x+i*173,y+8,j*(d+23),28,23,5,-26)}
}
for(let k=-5;k<=5;k++)box(x,y+6,k*48,292,2,3,-36)
}
}
}
function draw(){
build()
let blend=morph===null?type:ease((morph-.30)/.32)
ratio=Math.min((morph!==null||install||drag||spread!==target)?1:2,Math.sqrt(3100000/(c.clientWidth*c.clientHeight)))
let w=W=Math.round(c.clientWidth*ratio),h=H=Math.round(c.clientHeight*ratio)
if(c.width!==w||c.height!==h){c.width=w;c.height=h}
let A=Math.cos(angle),B=Math.sin(angle),C=Math.cos(tilt),D=Math.sin(tilt)
let scale=Math.min(w/(1660-460*blend),(h-Math.min(135*ratio,h*.37))/(1460+125*blend))*zoom/(1+.32*spread+(morph===null?0:.15*Math.sin(Math.PI*morph)))
let cx=w/2,cy=h*(c.clientWidth<820?.511:.50)
function proj(x,y,z){let k=B*x+A*z;return [cx+scale*(A*x-B*z),cy+scale*(D*k-C*y),scale*(D*y+C*k)]}
ctx.clearRect(0,0,w,h)
function shadow(x,z,a,b,alpha){
let p=proj(x,-370-110*blend,z)
ctx.save();ctx.translate(p[0],p[1]);ctx.transform(A,D*B,-B,D*A,0,0);ctx.scale(a*scale,b*scale)
let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(43,38,30,'+alpha+')');g.addColorStop(1,'rgba(43,38,30,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
if(states[Math.round(blend)].on[0]){shadow(25,-5,940-250*blend,670-160*blend,.19)
for(let i of S)for(let j of S)shadow(i*((590-220*blend)+spread*105),j*((296-91*blend)+spread*118),113,102,.32)}
let im=ctx.getImageData(0,0,w,h),data=im.data,zbuf=new Float32Array(w*h).fill(-Infinity)
ids=new Uint8Array(w*h)
let look=[B*C,D,A*C],light=[-.43,.79,.38]
for(let [p,size,col,id] of mesh){
for(let axis=0;axis<3;axis++){
let s=Math.sign(look[axis]);if(Math.abs(look[axis])<.0001)continue
let u=(axis+1)%3,v=(axis+2)%3,o=p.slice();o[axis]+=s*size[axis];o[u]-=size[u];o[v]-=size[v]
let [X,Y,Z]=proj(...o);o[u]+=2*size[u];let [a,b,f]=proj(...o);o[u]-=2*size[u];o[v]+=2*size[v];let [l,m,n]=proj(...o)
a-=X;b-=Y;f-=Z;l-=X;m-=Y;n-=Z
let det=a*m-l*b,x0=Math.max(0,Math.floor(X+Math.min(a,0)+Math.min(l,0))),x1=Math.min(w-1,Math.ceil(X+Math.max(a,0)+Math.max(l,0))),y0=Math.max(0,Math.floor(Y+Math.min(b,0)+Math.min(m,0))),y1=Math.min(h-1,Math.ceil(Y+Math.max(b,0)+Math.max(m,0)))
let base=axis===1?(s>0?214:125):axis===2?175:154
base+=col+12*(1-Math.abs(look[axis]))
let hi=focus&&id===selected
for(let y=y0;y<=y1;y++){
let t=((x0-X)*m-(y-Y)*l)/det,r=((y-Y)*a-(x0-X)*b)/det
for(let x=x0;x<=x1;x++,t+=m/det,r-=b/det){
if(t<0||t>1||r<0||r>1)continue
let k=y*w+x,z=Z+f*t+n*r;if(z<zbuf[k])continue
zbuf[k]=z;ids[k]=id+1
let du=Math.min(t,1-t)*2*size[u]*scale,dv=Math.min(r,1-r)*2*size[v]*scale
let edge=Math.min(du,dv),bevel=clamp(1-edge/Math.max(.95,2*scale),0,1)
if(col===7&&axis===1&&Math.abs(Math.abs((o[0]+r*size[0]*2))- (type?345:565))<3&&Math.abs(o[2]+t*size[2]*2)<(type?180:271))bevel=0
let grain=size[u]>size[v]?r*size[v]:t*size[u]
let shade=base+13*Math.sin((x+.28*y)/w*9)+7*Math.cos(y/h*12)+3*Math.sin(grain*17)+2*Math.sin(grain*47)+bevel*((du<dv?(t<.5?-1:1)*light[u]:(r<.5?-1:1)*light[v])*85-15)
if(axis===1&&p[1]<300)shade-=22*(1-t)
if(col===7&&axis===1)shade-=10+8*Math.sin((x+y*.5)/w*6)
let k4=k*4;data[k4]=hi?shade*.48+12:shade+1;data[k4+1]=hi?shade*.52+38:shade;data[k4+2]=hi?shade*.6+99:shade+1;data[k4+3]=255
}
}
}
}
ctx.putImageData(im,0,0);$('zoom').textContent=Math.round(zoom*100)+'%'
}
let pointers=new Map(),dist=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)},drag=false
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=pointers.size>1}
c.onpointermove=e=>{
let p=pointers.get(e.pointerId);if(!p)return
let x=e.clientX-p.x,y=e.clientY-p.y;if(!drag&&Math.hypot(x,y)<3)return;drag=true
let old=pointers.size===2?dist():0;p.x=e.clientX;p.y=e.clientY
if(old)scaleBy(dist()/old);else{angle-=x*.009;tilt=clamp(tilt+y*.007,-1.48,1.48);draw()}
}
c.onpointerup=e=>{pointers.delete(e.pointerId);if(drag){drag=false;draw();return}let b=c.getBoundingClientRect(),id=ids[Math.floor((e.clientY-b.top)*ratio)*W+Math.floor((e.clientX-b.left)*ratio)]
if(id)select(id-1);else{focus=false;draw()}}
c.onpointercancel=e=>pointers.delete(e.pointerId)
c.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.001))};window.onresize=draw;choose(0)

