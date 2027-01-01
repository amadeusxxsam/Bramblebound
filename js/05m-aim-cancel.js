// Bramblebound 0.9 - Thinking twice, v181: bring the aim back onto your own hero and let go, and nothing is fired. No turn, stamina or arrow is lost.
//   Dragging: back onto the hero (or to where the drag began).   A chosen spell: click your hero.   Any time: right click or Esc.

const AIM_BACK=30 // that near to where the drag began counts as "not aiming"
// The pointer in battlefield units
function aimSpot(e,el){const r=el.getBoundingClientRect();return [B.pan+((e.clientX-r.left)*VW/r.width-VW/2)/B.zoom,(B.panY??480)+((e.clientY-r.top)*720/r.height-480)/B.zoom]}
const heroMid=u=>[u.x,u.y-u.size*122*heroGrow(u)]
function overHero(u,wx,wy){const [cx,cy]=heroMid(u),s=u.size*heroGrow(u),k=Math.max(1,.62/B.zoom);return Math.abs(wx-cx)<=s*92*k&&wy>=cy-s*128*k&&wy<=u.y-2}
// An ultimate that works on the hero himself has nothing to aim at: no dial, no dots, a tap anywhere (or Cast) lets it loose
const selfUlt=id=>{const s=id>=0?skillById(id):null;return !!s&&s.kind==='ultimate'&&s.target==='self'}
// While the title card or the scene of an ultimate is on, no names, bars or health are written over it
const ultScene=()=>!!(B.ultIntro||B.ultShow||B.state==='cinema')
const aimKeep=u=>({angle:u.angle,power:u.power,dir:u.dir})
const aimBusy=()=>ready()&&(B.charge||!!B.drag?.[2]||B.chosen!==-1)
// Puts everything back as it was before the aiming began
function aimCancel(say=true){
 if(!B||B.state!=='ready')return false
 const u=actor(),k=B.aimWas;if(k&&(B.charge||B.drag))Object.assign(u,k)
 const spell=B.chosen!==-1;B.charge=false;B.drag=null;B.aimOff=false;B.aimWas=null;B.chosen=-1;B.mark=B.markY=B.hoverX=B.hoverY=null;keys[' ']=0
 if(say){chime('page');if(S.fx){const [x,y]=heroMid(u);B.fx.push({ring:70,life:.3,max:.3,x,y,col:'#ffd98a',vx:0,vy:0})}toast(spell?'Spell put away':'Aim again, your turn is still yours')}
 controls();return true
}
// The ring round the hero: faint while you aim, red and clear when letting go would cancel
function drawAimCancel(u,t){
 const drag=!!B.drag?.[2],spell=B.chosen!==-1&&!B.drag;if(B.state!=='ready'||!human(u)||!drag&&!(spell&&B.aimOff))return
 const [x,y]=heroMid(u),r=u.size*heroGrow(u)*150,on=B.aimOff,k=popK();B._acK=(B._acK||0)+((on?1:0)-(B._acK||0))*Math.min(1,Math.max(0,t-(B._acT??t))*15);B._acT=t;const a=B._acK
 ctx.save();ctx.translate(x,y);ctx.lineCap='round'
 if(on)light(0,0,r*1.7,'#ff5a4666')
 ctx.setLineDash([13,11]);ctx.lineDashOffset=-t*26;ctx.strokeStyle='#1c0b14';ctx.globalAlpha=.3+.6*a;ctx.lineWidth=(5+a*2)*k;ctx.beginPath();ctx.arc(0,0,r*(1+.05*a*Math.sin(t*8)),0,7);ctx.stroke()
 ctx.strokeStyle=on?'#ff7a66':'#fff0c4';ctx.globalAlpha=.38+.62*a;ctx.lineWidth=(2.2+a*1.6)*k;ctx.stroke();ctx.setLineDash([])
 // a round badge with a cross on the rim
 const s=(10+a*7)*k;ctx.translate(-u.dir*r*.72*(1-a),-r*.72-a*r*.42);ctx.globalAlpha=.6+.4*a
 ctx.beginPath();ctx.arc(0,0,s,0,7);ctx.fillStyle=on?'#c8322a':'#3a2230';ctx.fill();ctx.lineWidth=2.4*k;ctx.strokeStyle=on?'#ffe1c8':'#fff0c4aa';ctx.stroke()
 ctx.lineWidth=(2.4+a*1.6)*k;ctx.strokeStyle='#fff6e4';const c=s*.38;ctx.beginPath();ctx.moveTo(-c,-c);ctx.lineTo(c,c);ctx.moveTo(c,-c);ctx.lineTo(-c,c);ctx.stroke()
 if(a>.3){ctx.translate(u.dir*r*.72*(1-a),r*.72+a*r*.42);ctx.globalAlpha=clamp((a-.3)*1.5,0,1);btDraw(drag?'Let go to cancel':'Click to put it away',0,r+24*k,['#ffffff','#ffb8a4','#3a0a0c','',22],22,k)}
 ctx.restore()
}
addEventListener('contextmenu',e=>{if(e.target?.id==='arena'&&B){e.preventDefault();if(aimBusy())aimCancel()}})
