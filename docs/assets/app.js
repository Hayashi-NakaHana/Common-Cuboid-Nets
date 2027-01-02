async function loadAtlas() {
 const reply=await fetch(atlasPath);
 if(!reply.ok)throw new Error('HTTP '+reply.status);
 return reply.json();
}
function startAtlas(atlasData) {
'use strict';
const $=id=>document.getElementById(id),$$=s=>Array.from(document.querySelectorAll(s));
const G=NetGeometry,R=NetRender,{smooth,clamp}=G,{dims}=R;
const num=x=>Number(x).toLocaleString('en-US'),vol=d=>d.reduce((a,b)=>a*b),math=x=>'<b class="m">'+x+'</b>';
const params=new URLSearchParams(location.search);
let zh=params.get('lang')!=='en';
const t=(cn,en)=>zh?cn:en;
const flag=(el,pressed)=>el.setAttribute('aria-pressed',String(pressed));
const label=(el,s)=>{el.setAttribute('aria-label',s);el.title=s};
const home=G.load(atlasData.find(d=>d.n===22));
const blankAngles=n=>Array.from({length:n},()=>[0,0]);
const openingText=[$('followZh').innerHTML,$('followEn').innerHTML];
// Start each large sheet at a square near creases for all six targets.
const intro=$('heroArt'),pairs=$('compareNets');
const marks=new Map([[home.data.id,5],['N5038-0001',3579],['N5038-0002',3579]]);
for(const d of atlasData)if(d.n===5032)marks.set(d.id,d.id==='N5032-0005'?1439:3592);
let showCreases=true,changes=false;
let followHinge=true,preferredCamera=null;
const markOf=net=>marks.get(net.data.id)??Math.floor(net.cells.length/2);
function choose(net,i,center=true){
 if(!Number.isInteger(i)||i<0||i>=net.cells.length)return;
 if(i===markOf(net)){if(net===book.net&&center&&view?.limit>0){centerStrip(i);drawStrip()}return}
 marks.set(net.data.id,i);
 if(net===home){R.mark(intro,i);R.mark(pairs,i);follow();lesson.draw()}
 if(net===book.net){
  if(center)centerStrip(i);
  book.draw();drawStrip();
  if(book.inspect&&book.net!==home)shareSelection('foldDesk',true);
 }
}
function follow(){
 const i=markOf(home);
 if(i===5){$('followZh').innerHTML=openingText[0];$('followEn').innerHTML=openingText[1];return}
 const [a,b]=[0,1].map(k=>{const m=home.model(k);return math(m.surfaceCounts.get(m.faces[i]))});
 $('followZh').innerHTML='看看橙色方格落在哪个面上。折成细长盒时，这个面有 '+a+' 格。折成短盒后，同一格所在的面有 '+b+' 格。';
 $('followEn').innerHTML='The orange square belongs to a face of '+a+' '+(a===math(1)?'square':'squares')+' on the long box and a face of '+b+' squares on the short box.';
}
// Keep the interactive root alive throughout a drag. A press and release
// with no significant motion selects a square even on a touch screen.
function gestures(el,find,rotate,tap,hover){
 let down=null;
 const local=e=>{const b=el.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||down)return;
  const p=local(e),obj=find(e,...p);
  if(!obj)return;
  down={obj,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  el.setPointerCapture(e.pointerId);
 });
 el.addEventListener('pointermove',e=>{
  if(!down){
   if(hover&&e.pointerType!=='touch'&&!e.buttons)hover(e,...local(e));
   return;
  }
  if(e.pointerId!==down.id)return;
  const dx=e.clientX-down.x,dy=e.clientY-down.y;
  if(!down.moved&&Math.hypot(dx,dy)<4)return;
  down.moved=true;
  if(down.obj.spin){
   el.classList.add('dragging');rotate(down.obj,dx,dy);
  }
 });
 el.addEventListener('pointerup',e=>{
  if(!down||down.id!==e.pointerId)return;
  const a=down;down=null;el.classList.remove('dragging');
  if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);
  if(!a.moved&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<5)tap(a.obj,e);
 });
 for(const type of ['pointercancel','lostpointercapture'])el.addEventListener(type,e=>{
  if(down&&e.pointerId===down.id){down=null;el.classList.remove('dragging')}
 });
}
const heroAngles=blankAngles(2),pairAngles=blankAngles(2);
function actor(el,k){
 const isHome=el===intro,g=el.querySelector('[data-rotor="'+k+'"]');
 const angles=isHome?heroAngles:pairAngles;
 g.innerHTML=R.box(home,k,...(isHome?[k?396:123,336,43,235,144]:[160,61,31,292,110]),angles[k]);
 R.mark(g,markOf(home));
}
function setupSmall(el,angles){
 // Some touch engines ignore touch-action on an SVG group. Keep a
 // vertical spin inside the solid without blocking scrolling on the sheet.
 el.addEventListener('touchstart',e=>{
  if(e.cancelable&&e.touches.length===1&&e.target.closest('[data-rotor]'))e.preventDefault();
 },{passive:false});
 const tile=e=>e.target.closest('[data-cell]')?.dataset.cell;
 gestures(el,e=>{
  const node=e.target.closest('[data-rotor]'),i=tile(e);
  if(node){const k=+node.dataset.rotor;return {i,k,spin:angles[k].slice()}}
  if(i!==undefined)return {i};
 },({spin,k},dx,dy)=>{
  angles[k]=[spin[0]+dx*.014,spin[1]-dy*.014];actor(el,k);
 },o=>choose(home,+o.i),e=>choose(home,+tile(e)));
 el.addEventListener('dblclick',e=>{
  const g=e.target.closest('[data-rotor]');if(!g)return;
  const k=+g.dataset.rotor;angles[k]=[0,0];actor(el,k);
 });
 el.addEventListener('keydown',e=>{
  const g=e.target.closest('[data-rotor]');
  if(g){
   const k=+g.dataset.rotor;
   const d={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowDown:[0,-.2],ArrowUp:[0,.2],Home:[0,0]}[e.key];
   if(!d)return;
   e.preventDefault();
   angles[k]=e.key==='Home'?d:d.map((v,j)=>v+angles[k][j]);actor(el,k);
   return;
  }
  const i=+tile(e);if(!Number.isFinite(i))return;
  const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1,Home:-i,End:21-i,' ':0,Enter:0}[e.key];
  if(step===undefined)return;
  e.preventDefault();const j=(i+step+22)%22;
  choose(home,j);
  e.target.parentNode.querySelector('[data-cell="'+j+'"]').focus({preventScroll:true});
 });
}
function rotor(k){
 return '<g data-rotor="'+k+'" tabindex="0" role="group" aria-label="'+dims(home.data.boxes[k])+t('，拖动或用方向键旋转',' – drag or use arrow keys to rotate')+'"></g>';
}
function hero(){
 let s='<defs><pattern id="p-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle r=".86" cx="2" cy="2" fill="#6b9b88" opacity=".32"/></pattern><marker id="p-arr" viewBox="0 0 9 9" refX="7.2" refY="4.5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L9 4.5L0 9 2.5 4.5Z" fill="#669982"/></marker></defs>';
 s+='<ellipse cx="262" cy="221" rx="248" ry="216" fill="url(#p-dots)"/>';
 s+='<g transform="rotate(-8 260 125)">'+R.sheet(home,52,31,32,-1,false,false,markOf(home))+'</g>';
 s+='<g stroke="#669982" stroke-width="1.55" stroke-dasharray="5 5" fill="none" marker-end="url(#p-arr)"><path d="M206 133C146 154 97 197 106 257"/><path d="M342 201Q397 218 402 257"/></g>';
 home.data.boxes.forEach((d,k)=>{
  const x=k?396:123;
  s+=rotor(k)+'<text font-size="23" text-anchor="middle" fill="#182f31" x="'+x+'" y="431">'+dims(d)+'</text><text font-size="19" text-anchor="middle" fill="#09675e" x="'+x+'" y="461">V = '+vol(d)+'</text>';
 });
 intro.innerHTML=s;
 for(const k of [0,1])actor(intro,k);
 R.mark(intro,markOf(home));follow();
 $('heroCap').textContent=matchMedia('(hover:hover)').matches?t('把指针移到纸上或盒面的一格，拖动盒子可旋转。','Hover over a square on the net or either box. Drag a box to rotate it.'):t('轻触纸上或盒面的一格，拖动盒子旋转。','Tap a square on the net or either box. Drag to rotate.');
}
const shared=home.edges.filter(e=>e.bits===3).length;
function compare(){
 const unique=changes&&showCreases;
 for(const id of ['turn','sideAtlas'])$(id).setAttribute('aria-checked',String(showCreases));
 flag($('only'),unique);$('only').disabled=!showCreases;
 pairs.innerHTML=home.data.boxes.map((box,k)=>{
  const count=math(home.data.counts[k]-(unique?shared:0));
  const name=dims(box)+' · '+(unique?t('独有折痕','Unique creases'):showCreases?t('折痕','Creases'):t('平纸','Flat sheet'));
  const sheet='<svg role="group" aria-label="'+name+'" viewBox="0 0 320 151">'+R.sheet(home,17,9,22,k,showCreases,unique,markOf(home))+'</svg>';
  return '<figure><figcaption>'+dims(box)+'</figcaption>'+sheet+
   '<svg class="rotorStage" viewBox="0 0 320 122" aria-label="'+dims(box)+'">'+rotor(k)+'</svg><div class="tiny">'+
   (unique?t('独有 '+count+' 条单位边',count+' unique edges'):t('折起 '+count+' 条单位边',count+' folded edges'))+'</div></figure>';
 }).join('');
 for(const k of [0,1])actor(pairs,k);
 R.mark(pairs,markOf(home));
 const legend=(id,caption)=>'<span><i class="swatch '+id+'"></i>'+caption+'</span>';
 $('edgeLegend').innerHTML=legend('rim',t('外轮廓','Outline'))+legend('grid',t('格线','Grid'))+
  (showCreases?legend('crease',unique?t('独有折痕','Unique creases'):t('折痕','Creases')):'');
 $('compareCap').textContent=!showCreases?t('折痕已隐藏，仍可追踪同一格纸。','Creases hidden. You can still track a square.'):unique?
  t('两图共用的 '+shared+' 条单位边已隐去。','The '+shared+' shared edges are hidden.'):
  t('橙色标出同一格纸。拖动盒子可旋转。','Orange tracks one square. Drag a box to rotate it.');
}
for(const b of ['turn','sideAtlas'])$(b).onclick=()=>{
 showCreases=!showCreases;
 compare();book.draw();drawStrip();
};
$('only').onclick=()=>{changes=!changes;compare()};
setupSmall(intro,heroAngles);setupSmall(pairs,pairAngles);
const iconPath=['M10 3L5 8L10 13M5 8H13A6 6 0 1 1 7 17','M5 5H7V19H5ZM19 5L8 12L19 19Z','M6 4L20 12L6 20Z','M19 5H17V19H19ZM5 5L16 12L5 19Z','M2 5L10 12L2 19ZM10 5L18 12L10 19ZM19 5H21V19H19Z','M6 5H10V19H6ZM14 5H18V19H14Z'];
const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="'+(i?'currentColor':'none')+'" stroke="'+(i?'none':'currentColor')+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" d="'+iconPath[i]+'"/></svg>';
// Times are in seconds. An interval with motion always spans an integer
// number of hinges. Stepping and seeking evaluate that same continuous pose.
function route(net,mode,target){
 const slots=[],stops=[0];
 let end=0;
 function add(k,sec,stage,moving=false){
  const hinges=moving?net.data.folds[k].length-1:1;
  const start=end;end+=sec;
  slots.push({k,start,end,stage});
  for(let j=1;j<=hinges;j++)stops.push(start+sec*j/hinges);
 }
 if(mode==='lesson'){
  add(0,1.5,'lift');add(0,6.75,'fold',true);add(0,1.25,'box');
  add(0,4.75,'undo',true);add(0,.50,'lower');
  add(1,.75,'lift');add(1,6,'fold',true);add(1,1.75,'box');
  add(1,1,'fade');add(1,.75,'compare');
 }else{
  const ids=mode==='cycle'?net.data.boxes.map((_,i)=>i):[target];
  ids.forEach((k,j)=>{
   const sec=clamp(.36*(net.data.folds[k].length-1),5.8,net.data.n>2500?52:21);
   add(k,sec,'fold',true);
   if(mode==='cycle'){
    add(k,1.65,'box');
    if(j+1<ids.length)add(k,sec*.59,'undo',true);
    else{add(k,.85,'fade');add(k,.65,'compare')}
   }
  });
 }
 function frame(time){
  const s=slots.find(a=>time<a.end-1e-7)||slots.at(-1),k=s.k;
  const v=time>=s.end-1e-7?1:time<=s.start+1e-7?0:clamp((time-s.start)/(s.end-s.start)),stage=s.stage;
  const q=stage==='lift'||stage==='lower'?0:stage==='fold'?v:stage==='undo'?1-v:1;
  const lean=mode!=='lesson'?smooth(q/.12):stage==='lift'?smooth(v):stage==='lower'?1-smooth(v):1;
  const compare=stage==='fade'?smooth(v):stage==='compare'?1:0;
  const stepCount=net.data.folds[k].length-1,step=Math.round(q*stepCount);
  return {index:k,stage,q,lean,compare,step,stepCount};
 }
 function atStep(k,step,part){
  const f=slots.find(a=>a.stage==='fold'&&a.k===k);
  return f.start+(step-1+part)*(f.end-f.start)/(net.data.folds[k].length-1);
 }
 return {end,stops,frame,atStep};
}
const controlsZh=['从头开始','上一步','播放','下一步','跳到结尾','暂停'],controlsEn=['Restart','Step back','Play','Step forward','Go to the end','Pause'];
const players=[];
class Player{
 constructor(atlas){
  this.atlas=atlas;
  const a=id=>$(atlas?'atlas'+id[0].toUpperCase()+id.slice(1):id);
  this.canvas=a('stage');this.camera=a('camera');this.read=a('phase');
  this.info=$(atlas?'atlasAction':'actionReadout');
  this.timeline=a('timeline');this.pct=a('pct');this.rates=a('rates');
  this.keys=a('keys');
  this.keys.innerHTML=iconPath.slice(0,5).map((_,i)=>'<button type="button" data-key="'+i+'">'+icon(i)+'</button>').join('');
  this.buttons=Array.from(this.keys.children);
  this.rate=1;this.playing=false;this.animation=0;this.time=0;
  players.push(this);
  this.keys.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   [()=>this.go(0),()=>this.step(-1),()=>this.toggle(),()=>this.step(1),()=>this.go(this.track.end)][+b.dataset.key]();
  };
  this.rates.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   this.rate=+b.dataset.speed;
   for(const v of this.rates.children)flag(v,v===b);
  };
  this.timeline.oninput=e=>this.go(+e.target.value*this.track.end/100);
  const key=e=>{
   const fn={ArrowLeft:()=>this.step(-1),ArrowRight:()=>this.step(1),' ':()=>this.toggle(),Home:()=>this.go(0),End:()=>this.go(this.track.end)}[e.key];
   if(fn){e.preventDefault();fn()}
  };
  this.canvas.onkeydown=key;this.timeline.onkeydown=key;
  this.camera.onclick=()=>this.resetAngles();
  this.canvas.ondblclick=()=>this.resetAngles();
  gestures(this.canvas,(_,x,y)=>{
   const v=this.views.find(v=>x>=v.x&&x<v.x+v.w&&y>=v.y&&y<v.y+v.h)
    ||(this.frame.compare<.5?this.views[0]:null);
   if(!v)return;
   this.pause();
   return {k:v.k,i:v.hit(x,y),spin:this.angles[v.k].slice()};
  },({k,spin},dx,dy)=>{
   this.angles[k]=[spin[0]+dx*.011,spin[1]-dy*.011];this.draw();
  },o=>choose(this.net,o.i));
  this.tick=now=>{
   if(!this.playing)return;
   const dt=clamp(now-this.last,0,180);
   this.last=now;
   const replay=this.replay;
   if(replay){
    replay.fraction=clamp(replay.fraction+dt*this.rate/1650);
    this.time=this.track.atStep(this.index,replay.step,replay.fraction);
   }else this.time=Math.min(this.time+dt*this.rate/1000,this.track.end);
   this.draw();
   if(this.time>=this.track.end||replay?.fraction===1)this.pause();
   else this.animation=requestAnimationFrame(this.tick);
  };
 }
 set(net,mode,k=0,end=false){
  this.pause();this.mode=mode;this.net=net;this.index=k;this.compareIndex=null;
  this.inspect=false;this.replay=null;this.stripFrame=null;
  this.track=route(net,mode,k);this.time=end?this.track.end:0;
  this.angles=blankAngles(net.data.boxes.length);
 }
 resetAngles(){this.angles=blankAngles(this.net.data.boxes.length);this.draw()}
 labels(){
  this.buttons.forEach((b,i)=>{
   const j=(i===2&&this.playing)?5:i;
   if(b.dataset.icon!==String(j)){b.innerHTML=icon(j);b.dataset.icon=j}
   label(b,t(controlsZh[j],controlsEn[j]));
  });
 }
 pause(){
  if(!this.playing)return;
  this.playing=false;this.replay=null;cancelAnimationFrame(this.animation);this.labels();
  if(this.atlas)flag($('atlasCycle'),false);
 }
 play(){
  for(const o of players)o.pause();
  if(this.atlas&&!this.replay)clearStepLink();
  if(!this.replay&&this.time>=this.track.end-1e-6){this.time=0;this.compareIndex=null}
  this.inspect=false;
  this.playing=true;this.last=performance.now();this.labels();this.draw();
  this.animation=requestAnimationFrame(this.tick);
 }
 toggle(){if(this.playing)this.pause();else this.play()}
 go(time){
  if(this.atlas)clearStepLink();
  this.pause();this.inspect=false;this.time=clamp(time,0,this.track.end);this.draw();
 }
 // Inspect a real hinge halfway through its quarter turn. Replaying one
 // step uses exactly the same pose function as continuous playback.
 selectStep(value,replay=false){
  this.pause();
  const k=this.index,step=clamp(Math.round(value),1,this.net.model(k).steps.length);
  if(this.mode!=='one'){
   this.mode='one';this.track=route(this.net,'one',k);this.compareIndex=null;
  }
  this.inspect=!replay;
  this.time=this.track.atStep(k,step,replay?0:.5);
  if(replay)this.replay={step,fraction:0};
  this.stripFrame=null;
  if(replay)this.play();else this.draw();
  const point=R.creaseMap(this.net.model(k))[step-1];
  if(view.limit>0&&Math.abs(view.center-point.x)>view.span*.42)drawStrip(point.x);
 }
 step(direction){
  if(this.atlas&&this.inspect){
   const n=this.frame.active.step+direction;
   if(n>0&&n<=this.frame.stepCount){this.selectStep(n);shareSelection('foldDesk',true);return}
  }
  const stops=this.track.stops;
  if(direction===1)this.go(stops.find(s=>s>this.time+1e-6)??this.track.end);
  else{
   let j=stops.length-1;
   while(j>0&&stops[j]>=this.time-1e-6)j--;
   this.go(stops[j]);
  }
 }
 draw(){
  const a=this.atlas,end=this.track.end,f=this.track.frame(this.time);
  if(f.compare===1&&this.compareIndex!==null)f.index=this.compareIndex;
  const k=f.index;
  const flat=f.q<=1e-8,all=f.compare>.5,closed=f.q>=1-1e-8;
  if(a&&this.index!==k){this.index=k;updateSize()}
  this.index=k;this.frame=f;
  const selected=markOf(this.net),d=this.net.data.boxes[k];
  const spans=a?'#atlasJump [data-view]':'#jump button';
  const tab=a?(all?'all':flat?'net':closed?'box':''):(all?'100':flat?'0':k?'90':'36');
  for(const el of $$(spans))flag(el,(a?el.dataset.view:el.dataset.at)===tab);
  const fraction=this.time*100/end;
  this.timeline.value=fraction;
  this.pct.value=fraction>0&&fraction<.5?'<1%':fraction>=99.5&&this.time<end?'>99%':Math.round(fraction)+'%';
  this.buttons[0].disabled=this.buttons[1].disabled=this.time<=1e-8;
  this.buttons[3].disabled=this.buttons[4].disabled=this.time>=end-1e-8;
  this.camera.hidden=!this.angles.some(pair=>pair.some(v=>v!==0));
  if(a){
   flag($('atlasCycle'),this.playing&&this.mode==='cycle');
   f.lens=this.lens;
   f.stepCount=this.net.model(k).steps.length;
   f.active=G.foldState(this.net.model(k),f.q);
   if(this.replay?.fraction===0)f.active={step:this.replay.step,angle:0,turn:0,hinge:this.net.model(k).steps[this.replay.step-1]};
   f.highlight=showCreases;
   f.detailLabel=t('第 '+f.active.step+' 步 · 局部放大','Step '+f.active.step+' · Close-up');
   for(const b of $('framing').children){
    flag(b,!all&&b.dataset.camera===this.lens);
    b.disabled=all;
   }
   this.canvas.classList.toggle('multi',all&&this.net.data.boxes.length>=3);
  }
  if(a){
   const hint=this.net.data.n!==22&&all?
    t('各盒按窗口分别缩放。可拖动任意一个盒子，单独旋转。','Each box is scaled to its own frame. Drag any box to rotate it independently.'):
    t('拖动旋转，双击复位。按左右键逐步查看。','Drag to rotate. Double-click to reset. Use ← and → to step.');
   if($('playHint').textContent!==hint)$('playHint').textContent=hint;
  }
  this.views=R.scene(this.canvas,this.net,f,selected,this.angles);
  const title=a?dims(d):k?t('短盒','Short box'):t('细长盒','Long box');
  let state=all?t('并排比较','Side by side'):flat?t('同一张平纸','Flat sheet'):closed?t('合拢','Folded'):f.stage==='undo'?t('展开','Unfolding'):t('折叠','Folding');
  const text=(flat||all?'':(a?'<span class="targetName">'+math(title)+' · </span>':title+' · '))+state;
  if(this.read.innerHTML!==text)this.read.innerHTML=text;
  if(a){
   const {step,angle,hinge}=f.active;
   const current=$('foldStep'),cell=$('cellNumber');
   if(document.activeElement!==current)current.value=step;
   if(document.activeElement!==cell)cell.value=selected+1;
   current.max=f.stepCount;cell.max=this.net.cells.length;
   $('stepCount').textContent='/ '+f.stepCount;
   $('replayHinge').disabled=all;
   this.info.innerHTML=math(angle+'°')+'<span>'+t(math(hinge.length)+' 条边',math(hinge.length)+(hinge.length===1?' edge':' edges'))+'</span>';
   this.timeline.setAttribute('aria-valuetext',state+' '+step+' / '+f.stepCount+' · '+angle+'°');
   this.canvas.dataset.lens=all?'compare':this.lens;
   this.canvas.dataset.step=step;this.canvas.dataset.angle=angle;
   const id=k+':'+step;
   if(id!==this.stripFrame){
    this.stripFrame=id;
    const point=R.creaseMap(this.net.model(k))[step-1];
    const pan=followHinge&&showCreases&&!all;
    const shift=view?.A!==this.net.view||Math.abs(point.x-view.center)>view.span*.34;
    drawStrip(pan&&shift?point.x:null);
   }
   return;
  }
  const item=math(num(selected+1)),n=math(num(this.net.data.n));
  this.info.innerHTML=all?t('同一格 · ','Same square · ')+item:flat?t('第 '+item+' 格，共 '+n+' 格','Square '+item+' of '+n):closed?math(dims(d))+'　'+math('V = '+num(vol(d)))+'　'+t('第 '+item+' 格','Square '+item):
    t('折轴 ','Hinges ')+math(f.step+' / '+f.stepCount);
  this.timeline.setAttribute('aria-valuetext',this.read.textContent+' '+this.pct.value);
 }
}
const lesson=new Player(false),book=new Player(true);
lesson.set(home,'lesson');
$('jump').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 lesson.angles=blankAngles(2);lesson.go(+b.dataset.at*lesson.track.end/100);
};
$('start').onclick=()=>{
 lesson.set(home,'lesson');lesson.draw();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)lesson.play();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const a of players)a.pause()});
// The atlas is keyed by ID. Area alone does not identify a net (e.g. 532).
const remembered=new Map(),levels=[2,3,4,5,6],levelsZh=['两重','三重','四重','五重','六重'];
const positions=new Map();
const variants={
 'N5032-0001':'A','N5032-0002':'B','N5032-0003':'C',
 'N5032-0004':'D','N5032-0005':'E','N5032-0006':'F',
 'N5038-0001':'A','N5038-0002':'B'
};
const sheetName=d=>num(d.n)+(variants[d.id]?' · '+variants[d.id]:'');
function printLinks(d){
 if(d.n===5032){
  const name=variants[d.id];
  return '<a href="'+net5032Path(name)+'">'+t('纸样 '+name+' 与六种折痕 · PDF','Net '+name+' and six crease patterns · PDF')+'</a>';
 }
 const code=d.n+(variants[d.id]?'-'+variants[d.id]:'');
 const file=kind=>'print/Six-'+kind+'-'+code+'.pdf';
 if(!resources.some(r=>r.path===file('Net')))return '';
 return '<a href="'+file('Net')+'">'+t('完整纸样','Net PDF')+'</a> · '+
        '<a href="'+file('Creases')+'">'+t('六种折痕图','Creases PDF')+'</a>';
}
function shareSelection(anchor='atlas',step=false){
 const u=new URL(location.href);
 u.searchParams.set('net',book.net.data.id);
 u.searchParams.set('box',book.net.data.boxes[book.index].join('x'));
 for(const key of ['step','cell','view'])u.searchParams.delete(key);
 if(step){
  u.searchParams.set('step',book.frame.active.step);
  u.searchParams.set('cell',markOf(book.net)+1);
  u.searchParams.set('view',book.lens);
 }
 u.hash=anchor;
 history.replaceState(null,'',u);
}
function clearStepLink(){
 if(new URLSearchParams(location.search).has('step'))shareSelection('foldDesk');
}
let region=.5,view;
function chooseNet(d,k=0,closed=false){
 if(book.net)positions.set(book.net.data.id,region);
 const net=d===home.data?home:d===book.net?.data?book.net:G.load(d);
 remembered.set(d.boxes.length,d);
 book.set(net,'one',k,closed);
 book.lens=preferredCamera||(d.n>=106?'box':'whole');
 region=positions.get(d.id)??.5;
 if(!positions.has(d.id)){
  const A=R.sheetView(net),p=A.points[markOf(net)];
  region=clamp((p.x-A.l)/A.w);
 }
 atlasControls();book.draw();drawStrip();
 if(!followHinge&&!positions.has(d.id)){centerStrip(markOf(net));drawStrip()}
 if(featured.includes(d)&&six!==d){six=d;lineup()}
}
function switchNet(d,anchor){
 const current=book.net.data.boxes[book.index].join('x');
 const k=d.boxes.findIndex(v=>v.join('x')===current);
 chooseNet(d,Math.max(k,0),k>=0&&book.frame.q===1&&book.frame.compare===0);
 shareSelection(anchor);
}
function atlasControls(){
 const d=book.net.data,K=d.boxes.length;
 const row=atlasData.filter(v=>v.boxes.length===K);
 $('level').innerHTML=levels.map((n,i)=>'<button type="button" data-level="'+n+'" aria-pressed="'+(n===K)+'">'+t(levelsZh[i],n+' boxes')+'</button>').join('');
 $('sheet').innerHTML=row.map(v=>'<option value="'+v.id+'" '+(v===d?'selected':'')+'>'+sheetName(v)+'</option>').join('');
 $('sheetIndex').innerHTML=math(row.indexOf(d)+1+' / '+row.length)+'　'+t(d.zh,d.en);
 label($('paperBack'),t('上一张纸样','Previous net'));label($('paperNext'),t('下一张纸样','Next net'));
 $('sizes').style.setProperty('--n',K<4?K:K===4?2:3);
 $('sizes').style.setProperty('--boxes',K);
 $('sizes').innerHTML=d.boxes.map((v,i)=>'<button type="button" data-box="'+i+'">'+dims(v)+'</button>').join('');
 const credit=d.url?'<a href="'+d.url+'">'+d.author+'</a>':t('林建华','Jianhua Lin');
 const prints=printLinks(d);
 $('paperCredit').innerHTML='<span>'+t(d.zh,d.en)+'　'+d.id+'</span>'+(prints?'<span>'+prints+'</span>':'')+'<span>'+credit+'</span>';
 updateSize();
}
function updateSize(){
 const {net,index:k}=book,d=net.data;
 for(const v of $('sizes').children)flag(v,+v.dataset.box===k);
 $('metrics').innerHTML=[[t('格数','Squares'),d.n],[t('体积','Volume'),vol(d.boxes[k])],[t('折起的单位边','Folded edges'),d.counts[k]]].map(([s,v])=>'<span>'+s+math(num(v))+'</span>').join('');
}
$('level').onclick=e=>{
 const b=e.target.closest('[data-level]');if(!b)return;
 const k=+b.dataset.level;
 switchNet(remembered.get(k)||atlasData.find(d=>d.boxes.length===k));
};
$('sheet').onchange=e=>switchNet(atlasData.find(d=>d.id===e.target.value));
function adjacent(direction){
 const el=$('sheet');el.selectedIndex=(el.selectedIndex+direction+el.length)%el.length;
 el.dispatchEvent(new Event('change'));
}
$('paperBack').onclick=()=>adjacent(-1);
$('paperNext').onclick=()=>adjacent(1);
$('sizes').onclick=e=>{
 const b=e.target.closest('[data-box]');if(!b)return;
 const k=+b.dataset.box;
 book.set(book.net,'one',k,book.frame.q===1);
 updateSize();book.draw();drawStrip();shareSelection();
};
$('atlasJump').onclick=e=>{
 const b=e.target.closest('[data-view]');if(!b)return;
 const state=b.dataset.view,k=book.index,angles=book.angles;
 if(state==='all'){book.set(book.net,'cycle',k,true);book.compareIndex=k}
 else book.set(book.net,'one',k,state==='box');
 book.angles=angles;
 book.draw();updateSize();drawStrip();shareSelection();
};
$('atlasCycle').onclick=()=>{
 if(book.playing&&book.mode==='cycle'){book.pause();return}
 if(book.mode!=='cycle'||book.time>=book.track.end-1e-6){
  book.set(book.net,'cycle');updateSize();
 }
 book.play();
};
function cameraMode(id){
 if(id==='cell'&&book.lens==='cell')id=book.previousLens||'box';
 if(book.lens!=='cell')book.previousLens=book.lens;
 preferredCamera=book.lens=id;
 if(id==='cell')locateCell();
 if(id==='crease')drawStrip(R.creaseMap(book.net.model(book.index))[book.frame.active.step-1].x);
 book.draw();
 if(book.inspect)shareSelection('foldDesk',true);
}
$('framing').onclick=e=>{
 const b=e.target.closest('[data-camera]');if(b)cameraMode(b.dataset.camera);
};
function locateCell(){
 const i=markOf(book.net);
 if(view.limit>0){followHinge=false;drawStrip(view.A.points[i].x)}
 if(book.inspect)shareSelection('foldDesk',true);
}
$('locateCell').onclick=locateCell;
function inspectStep(step){
 book.selectStep(step);
 shareSelection('foldDesk',true);
}
function numericInput(el,onChange){
 el.addEventListener('focus',()=>{book.pause();el.select()});
 el.addEventListener('keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();el.blur()}
  if(e.key==='Escape'){el.value='';el.blur()}
 });
 el.addEventListener('change',()=>{
  if(!el.value)return;
  const n=clamp(Math.round(+el.value),1,+el.max);el.value=n;
  onChange(n);
 });
 el.addEventListener('blur',()=>book.draw());
}
numericInput($('cellNumber'),n=>{choose(book.net,n-1);locateCell()});
numericInput($('foldStep'),inspectStep);
$('replayHinge').onclick=()=>book.selectStep(book.frame.active.step,true);
$('followHinge').onclick=()=>{
 followHinge=!followHinge;
 drawStrip(followHinge?view.creases[book.frame.active.step-1].x:null);
};
function centerStrip(i){
 if(view?.limit>0&&view.A===book.net.view)region=clamp((view.A.points[i].x-view.A.l-view.span/2)/view.limit);
}
function placeLabels(){
 const el=$('creaseLabels'),buttons=new Map([...el.children].map(b=>[+b.dataset.step,b]));
 for(const p of view.labels){
  let b=buttons.get(p.id);
  if(!b){
   b=document.createElement('button');b.type='button';b.dataset.step=p.id;
   b.textContent=p.id;b.setAttribute('aria-controls','atlasStage foldStep');
   el.append(b);
  }
  buttons.delete(p.id);
  label(b,t('第 '+p.id+' 步，查看折痕','Inspect crease '+p.id));
  flag(b,view.active===p.id);
  b.style.left=p.u+'px';b.style.top=p.v+'px';b.style.width=(p.r-p.l)+'px';
 }
 for(const b of buttons.values())b.remove();
}
$('creaseLabels').onpointerdown=()=>book.pause();
$('creaseLabels').onclick=e=>{
 const b=e.target.closest('button');if(b)inspectStep(+b.dataset.step);
};
function drawStrip(centreX=null){
 const {net,index:k}=book,mark=markOf(net);
 const el=$('detail');
 if(!el.clientWidth||!el.clientHeight)return;
 el.setAttribute('aria-label',dims(net.data.boxes[k])+' · '+(showCreases?t('展开图与折痕','Net with creases'):t('展开图','Net')));
 const step=book.frame?.active?.step||1;
 view=R.strip(el,net,k,mark,showCreases,region,step,centreX);
 region=view.region;
 placeLabels();
 const pan=view.limit>.001;
 $('pan').hidden=$('panLine').hidden=!pan;
 $('atlasCaption').innerHTML=(showCreases?t('折痕图','Creases'):t('纸样','Net'))+'　'+math(dims(net.data.boxes[k]));
 flag($('followHinge'),followHinge&&showCreases);$('followHinge').disabled=!showCreases;
 const hint=(pan?t('拖动查看局部。','Drag to pan. '):'')+(showCreases?t('点编号看折痕，点方格作标记。','Pick a step or mark a square.'):t('点方格作标记。','Tap to mark a square.'));
 if($('stripHint').textContent!==hint)$('stripHint').textContent=hint;
 if(pan){
  R.overview($('overview'),view,mark);
  $('scroll').value=region*1000;$('where').value=Math.round(region*100)+'%';
 }
}
$('scroll').oninput=e=>{followHinge=false;region=+e.target.value/1000;drawStrip()};
{
 const el=$('detail');
 gestures(el,(e,x,y)=>{
  book.pause();
  return {i:view.hit(x,y),step:view.stepAt(x,y,e.pointerType==='touch'),origin:region,spin:view.limit>0};
 },({origin},dx)=>{
  followHinge=false;region=clamp(origin-dx/(el.clientWidth-18)*view.span/view.limit);drawStrip();
 },o=>{
  if(o.step)inspectStep(o.step);
  else if(o.i>=0){choose(book.net,o.i,false);if(book.inspect)shareSelection('foldDesk',true)}
 });
 el.addEventListener('pointermove',e=>{
  if(e.buttons||e.pointerType==='touch')return;
  const n=view.stepAt(e.offsetX,e.offsetY,false);
  el.style.cursor=n?'pointer':'crosshair';
  el.title=n?t('第 '+n+' 步','Step '+n):'';
 });
}
function moveStrip(e){
 followHinge=false;
 const b=$('overview').getBoundingClientRect(),ratio=clamp((e.clientX-b.left-8)/(b.width-16));
 region=clamp((ratio*view.A.w-view.span/2)/view.limit);drawStrip();
}
$('overview').onpointerdown=e=>{$('overview').setPointerCapture(e.pointerId);moveStrip(e)};
$('overview').onpointermove=e=>{if($('overview').hasPointerCapture(e.pointerId))moveStrip(e)};
// Six miniature orthographic views share a common linear scale at rest.
const featured=atlasData.filter(d=>variants[d.id]||d.id==='N5668-0001');
let six=featured[0];
const lineAngles=blankAngles(6);
const previousSix=new Map();
$('sixAreas').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const n=Number(b.dataset.area);
 const d=previousSix.get(n)||featured.find(v=>v.n===n);
 if(d!==book.net.data)switchNet(d,'six');
};
$('sixChoice').innerHTML=featured.map(d=>
 '<button type="button" data-id="'+d.id+'" aria-controls="lineup sixSummary" hidden></button>').join('');
$('sixChoice').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=featured.find(v=>v.id===b.dataset.id);
 if(d!==book.net.data)switchNet(d,'six');
};
function drawLine(i){
 const [h,w,l]=six.boxes[i],el=$('lineup').children[i].querySelector('svg');
 const M=G.product(G.dragView(...lineAngles[i]),G.camera(-.032,-.88));
 const data=R.prism([[0,l],[0,w],[0,h]],M);
 const pts=data.flatMap(d=>d.vertices),x=Math.min(...pts.map(v=>v[0])),y=Math.min(...pts.map(v=>v[1]));
 const height=Math.max(...pts.map(v=>v[1]))-y;
 const H=Math.max(25,Math.min(height+7,103));
 el.setAttribute('viewBox','-1 0 '+(six.boxes[0][2]+10)+' '+H);
 const scale=Math.min(1,(H-4)/height);
 const xy=p=>R.vec((p[0]-x)*scale,(p[1]-y-height/2)*scale+H/2);
 el.innerHTML=data.map(v=>'<polygon points="'+v.vertices.map(xy).join(' ')+'" stroke="'+(v.front?'#165d56':'#65a194')+'" stroke-width=".84" stroke-linejoin="round" fill="'+(v.front?'#6eb39e':'#b7dace')+'" opacity="'+(v.front?.69:.34)+'"/>').join('');
}
function lineup(){
 previousSix.set(six.n,six);
 for(const b of $$('#sixAreas button'))flag(b,+b.dataset.area===six.n);
 $('sixChoice').dataset.area=six.n;
 featured.forEach((d,i)=>{
  const b=$('sixChoice').children[i];
  flag(b,d===six);
  b.hidden=d.n!==six.n;
  if(b.hidden)return;
  if(!b.firstChild){
   const net=book.net.data===d?book.net:G.load(d);
   b.dataset.rim=net.edges.filter(e=>e.j<0).length;
   b.innerHTML=math(sheetName(d))+R.tip(net)+'<span></span>';
  }
  b.lastElementChild.innerHTML=t('周长 ','Perimeter ')+math(num(b.dataset.rim));
 });
 const p=six.boxes[0][0],product=six.n/2+p*p;
 for(const el of $$('[data-side]'))el.textContent=p;
 $('sixArea').textContent=six.n;
 $('sixProduct').textContent=product;
 $('factorization').setAttribute('aria-label','(q+'+p+')(r+'+p+') = '+six.n+'/2 + '+p+'² = '+product);
 const pair=([,q,r])=>(q+p)+' × '+(r+p);
 for(const el of $$('[data-factors]'))el.textContent=[pair(six.boxes[0]),pair(six.boxes.at(-1)),product].join(' = ');
 $('sixSummary').innerHTML='<a id="openSix" href="?lang='+t('zh','en')+'&amp;net='+six.id+'#atlas">'+
   t('在图鉴中看 ','Explore ')+math(sheetName(six))+t(' 的六种折法',' in the atlas')+' ↑</a><span>'+printLinks(six)+'</span>';
 $('openSix').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(book.net.data!==six)switchNet(six);else shareSelection();
  $('sheet').focus({preventScroll:true});$('atlas').scrollIntoView({block:'start'});
 };
 $('lineup').innerHTML=six.boxes.map((d,i)=>{
  const n=math(num(six.folds[i].length-1));
  const turns=t('转动 '+n+' 次',n+' turns');
  return '<button type="button" data-box="'+i+'"><strong>'+dims(d)+'</strong><svg aria-hidden="true"></svg><strong>V = '+num(vol(d))+'<span class="turnCount">'+turns+'</span></strong></button>';
 }).join('');
 six.boxes.forEach((d,i)=>{
  const b=$('lineup').children[i];drawLine(i);
  let dragged=false;
  gestures(b,e=>{dragged=false;return {spin:lineAngles[i].slice()}},({spin},dx,dy)=>{
   dragged=true;lineAngles[i]=[spin[0]+dx*.014,spin[1]-dy*.014];drawLine(i);
  },()=>{});
  b.onclick=e=>{
   if(dragged&&e.detail){dragged=false;return}
   chooseNet(six,i);shareSelection();$('sizes').children[i].focus({preventScroll:true});$('sizes').scrollIntoView({block:'start'});
  };
 });
}
function language(){
 document.documentElement.lang=zh?'zh-Hans':'en';
 document.title=t('长方体公共展开图','Common Cuboid Nets');
 $('lang').textContent=t('English','简体中文');$('lang').lang=t('en','zh-Hans');
 $$('[data-en]').forEach(el=>{if(!el.dataset.zh)el.dataset.zh=el.textContent;el.textContent=t(el.dataset.zh,el.dataset.en)});
 $('toc').innerHTML=$$('main section').map((el,i)=>'<a href="#'+el.id+'"><b>0'+(i+1)+'</b>'+el.querySelector('h2').textContent+'</a>').join('');
 for(const [id,a,b] of [['timeline','折叠演示进度','Folding progress'],['stage','两种折法，拖动旋转','Two foldings, drag to rotate'],['camera','重置视角','Reset view'],['scroll','纸样位置','Net position'],['overview','纸样索引','Overview'],['heroArt','同一张纸，两种长方体','One sheet, two cuboids'],['sheet','纸样面积','Net area'],['atlasTimeline','图鉴播放进度','Atlas playback'],['atlasStage','图鉴折叠演示','Atlas folding animation']])$(id).setAttribute('aria-label',t(a,b));
 label($('camera'),t('重置视角','Reset view'));
 label($('foldStep'),t('输入折叠步数','Go to folding step'));
 label($('cellNumber'),t('输入方格编号','Select square by number'));
 label($('locateCell'),t('在纸样上找到橙色方格','Find the marked square on the net'));
 $('framing').setAttribute('aria-label',t('取景方式','Camera view'));
 label(document.querySelector('.closeDia'),t('关闭','Close'));
 $('downloads').innerHTML=resources.map((r,i)=>'<a download="'+r.file+'" href="'+r.src+'" data-res="'+i+'"><span>'+t(r.zh,r.en)+'</span><span>'+r.type+'　↓</span></a>').join('');
 hero();compare();lineup();atlasControls();drawStrip();
 for(const a of players){a.labels();a.draw()}
}
$('lang').onclick=()=>{
 zh=!zh;
 const url=new URL(location.href);
 url.searchParams.set('lang',zh?'zh':'en');
 history.replaceState(null,'',url);
 language();
};
$('downloads').addEventListener('click',downloadFromRepo);
$('toc').onclick=()=>{$('contents').open=false};
document.addEventListener('pointerdown',e=>{if(!$('contents').contains(e.target))$('contents').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('contents').open=false});
$('fontInfo').onclick=()=>{$('colophon').showModal();showNotices()};
let resizeTick=0;
const resize=()=>{
 cancelAnimationFrame(resizeTick);resizeTick=requestAnimationFrame(()=>{for(const a of players)a.draw();drawStrip()});
};
const initial=atlasData.find(d=>d.id===params.get('net'))||atlasData.find(d=>d.n===54&&d.boxes.length===2);
const initialBox=initial.boxes.findIndex(b=>b.join('x')===params.get('box'));
const firstCell=Number(params.get('cell')),firstStep=Number(params.get('step'));
if(Number.isInteger(firstCell)&&firstCell>0&&firstCell<=initial.n)marks.set(initial.id,firstCell-1);
if(['box','whole','crease','cell'].includes(params.get('view')))preferredCamera=params.get('view');
chooseNet(initial,Math.max(0,initialBox));
if(Number.isInteger(firstStep)&&firstStep>0&&firstStep<=book.frame.stepCount)book.selectStep(firstStep);
language();
const observer=new ResizeObserver(resize);
for(const el of [$('stageArea'),$('atlasArea'),$('stripSet')])observer.observe(el);
document.fonts.ready.then(()=>{
 resize();
 const anchor=document.getElementById(location.hash.slice(1));
 if(anchor)anchor.scrollIntoView({block:'start'});
});
}
loadAtlas().then(startAtlas).catch(error=>{
 const el=document.getElementById('loadNotice');
 const file=location.protocol==='file:';
 el.hidden=false;
 el.textContent=file
   ?'本地预览请在仓库根目录运行 python3 -m http.server 8000 --directory docs ，再打开 http://localhost:8000/ 。 For local viewing, serve docs over HTTP.'
   :'图鉴加载失败，请刷新重试。 The atlas could not load. Please reload the page.';
 console.error(error);
});
