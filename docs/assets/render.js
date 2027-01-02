// The SVGs, folding stage and crease strips all share the same cell indices.
const NetRender = (() => {
'use strict';
const G=NetGeometry,{clamp,corner,apply,CORNERS}=G;
const ink='#153f3c',crease='#155bc0',orange='#d6541f';
const gold='#f4b644',amber='#99500a';
const tint=n=>n[1]<-.43?'#f6eac1':n[0]<-.33?'#92caba':'#3c9484';
const rounded=x=>Math.round(100*x)/100;
const vec=(x,y)=>rounded(x)+','+rounded(y);
const dims=a=>a.join(' × ');
function sheet(net,x,y,scale,k,showCreases,changes,marked){
 let fill='',inside='',outer='',fold='',hits='',count=0;
 net.cells.forEach(([a,b],i)=>{
  fill+='<rect data-paint="'+i+'" x="'+a+'" y="'+b+'" width="1" height="1" fill="'+(k<0?'#deeee4':'#f3f3e8')+'"/>';
  hits+='<rect data-cell="'+i+'" role="button" aria-label="'+(i+1)+'" tabindex="'+(i===marked?0:-1)+'" x="'+a+'" y="'+b+'" width="1" height="1" fill="transparent"/>';
 });
 for(const e of net.edges){
  const s='M'+e.x1+' '+e.y1+'L'+e.x2+' '+e.y2;
  if(e.j<0)outer+=s;
  else if(showCreases && (e.bits&(1<<k)) && (!changes || e.bits===(1<<k))){fold+=s;count++}
  else inside+=s;
 }
 const path=(d,c,width,tag='')=>d?'<path '+tag+' d="'+d+'" stroke="'+c+'" fill="none" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>':'';
 return '<g transform="translate('+x+' '+y+') scale('+scale+')" class="flatNet">'+fill+
  path(inside,'#76a599',.032,'class="netGrid"')+path(outer,ink,.058,'class="netRim"')+path(fold,crease,.106,'data-crease="blue" data-edges="'+count+'"')+hits+'</g>';
}
// Sorted by face orientation. Rear faces are translucent and never catch a
// pointer through a front face. The selected tile remains visible on either.
function box(net,k,cx,cy,unit,capW,capH,angles){
 const P=G.projection(net.model(k),1,1,angles),z=Math.min(unit,capW/P.w,capH/P.h);
 const xy=p=>vec(cx+(p[0]-P.cx)*z,cy+(p[1]-P.cy)*z);
 const sides=[[],[]],strokes=[new Map(),new Map()];
 for(let i=0;i<net.cells.length;i++){
  const n=P.map[P.m.part[i]].f.n;
  if(Math.abs(n[2])<1e-7)continue;
  const front=n[2]>0?1:0;
  const verts=CORNERS.map(([u,v])=>xy(corner(P,i,u,v)));
  const attrs=front?'data-cell="'+i+'"':'pointer-events="none"';
  sides[front].push('<polygon '+attrs+' data-paint="'+i+'" points="'+verts.join(' ')+'" fill="'+(front?tint(n):'#bad6cd')+'" fill-opacity="'+(front?.53:.27)+'"/>');
  for(let j=0;j<4;j++){
   const a=verts[j],b=verts[(j+1)%4],key=a>b?a+' '+b:b+' '+a;
   const edges=strokes[front],prev=edges.get(key);
   if(prev)prev.heavy=G.dot(prev.n,n)<.99;
   else edges.set(key,{d:'M'+a+'L'+b,n,heavy:true});
  }
 }
 let result='';
 for(let i=0;i<2;i++){
  const paths=['',''];
  for(const s of strokes[i].values())paths[+s.heavy]+=s.d;
  result+='<g class="'+(i?'near':'far')+'">'+sides[i].join('')+
   '<g pointer-events="none" fill="none" stroke-linecap="round" stroke-linejoin="round" '+(i?'':'stroke-dasharray="3 3" opacity=".54"')+'>'+
   '<path d="'+paths[0]+'" stroke="'+(i?'#427e72':'#658d86')+'" stroke-width="'+(i?.94:.76)+'"/>'+
   '<path d="'+paths[1]+'" stroke="'+(i?ink:'#56857c')+'" stroke-width="'+(i?1.65:1.06)+'"/></g></g>';
 }
 return result;
}
function mark(svg,i){
 for(const el of svg.querySelectorAll('[data-paint].chosen'))el.classList.remove('chosen');
 for(const el of svg.querySelectorAll('[data-paint="'+i+'"]'))el.classList.add('chosen');
 for(const el of svg.querySelectorAll('rect[role="button"]')){
  const a=+el.dataset.cell===i;
  el.setAttribute('tabindex',a?0:-1);el.setAttribute('aria-pressed',a);
 }
 svg.dataset.selected=i;
}
// Unfolded surfaces and crease details use CSS pixel widths for crisp lines
// even when the panel is turned nearly edge on.
function canvas(el){
 const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,3);
 const a=Math.round(w*d),b=Math.round(h*d);
 if(el.width!==a||el.height!==b){el.width=a;el.height=b}
 const ctx=el.getContext('2d');
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 ctx.lineJoin=ctx.lineCap='round';
 return {ctx,w,h,d};
}
function layers(ctx,P,ox,oy,z,mark,alpha){
 const flat=P.q<=0,closed=P.q>=1,net=P.m.net;
 const px=(f,x,y)=>ox+z*(f.o[0]+f.u[0]*x+f.v[0]*y),py=(f,x,y)=>oy+z*(f.o[1]+f.u[1]*x+f.v[1]*y);
 const lite=z<2.8,large=net.cells.length>2000;
 const weight=clamp(z/14,P.atlas?.63:.45,1.25);
 const line=(a,c,size,op=1)=>{
  ctx.globalAlpha=op*alpha;ctx.strokeStyle=c;ctx.lineWidth=size;ctx.stroke(a);
 };
 const filled=(poly,c,op)=>{
  ctx.globalAlpha=op*alpha;ctx.fillStyle=c;ctx.fill(poly);
 };
 function path(p){
  const a=new Path2D();
  for(let j=0;j<p.length;j++)a[j?'lineTo':'moveTo'](ox+z*p[j][0],oy+z*p[j][1]);
  a.closePath();return a;
 }
 const pos=corner(P,mark,.5,.5),normal=P.map[P.m.part[mark]].f.n;
 const H=P.active?.hinge;
 // The parent side of the selected hinge is stationary. Descendants
 // share the rotation until their own hinges start to bend.
 const moving=H?G.movingPanels(P.m,H):null;
 if(P.reference&&!closed){
  const back=new Path2D(),front=new Path2D();
  for(const face of prism(P.m.limits,P.M)){
   (face.front?front:back).addPath(path(face.vertices));
   filled(path(face.vertices),'#b7d9cd',.085);
  }
  ctx.setLineDash([4,4]);line(back,'#6d958a',1,.6);ctx.setLineDash([]);
  line(front,'#497f79',1.1,.73);
 }
 function highlight(){
  const u=ox+z*pos[0],v=oy+z*pos[1],rear=normal[2]<0;
  if(z<6||Math.abs(normal[2])*z<1.2){
   const c=new Path2D();c.arc(u,v,Math.max(2.6,Math.min(4.5,z*.22)),0,Math.PI*2);
   filled(c,orange,.94);line(c,'#fff9e8',1.1);return;
  }
  const a=path(CORNERS.map(([x,y])=>corner(P,mark,x,y)));
  if(P.atlas)line(a,'#fffdf7',3,.94);
  filled(a,orange,rear?.78:.96);
  if(rear)ctx.setLineDash([3,3]);
  line(a,rear?'#a8421c':'#9d431e',clamp(weight*1.15,.6,1.25));
  ctx.setLineDash([]);
  if(P.tracking&&Math.abs(normal[2])<.22){
   // A marked tile can turn nearly edge-on. Retain a visible centre.
   const dot=new Path2D();dot.arc(u,v,4,0,Math.PI*2);
   line(dot,'#fffdf7',2);filled(dot,orange,1);
  }
 }
 if(closed){
  // The six exact faces are cheaper to draw than thousands of seam fragments.
  // The cell picked below still comes from the original hinge transforms.
  const faces=prism(P.m.limits,P.M);
  for(const F of faces){
   const {vertices,n,front,dx,dy}=F;
   const poly=path(vertices),fine=new Path2D();
   filled(poly,front?tint(n):'#a2c8bd',front?.52:.23);
   if(z>3.7){
    for(const [i,j,count] of [[1,3,dx],[3,1,dy]]){
     const p=vertices[0],a=vertices[i],b=vertices[j];
     if(z*Math.hypot(a[0]-p[0],a[1]-p[1])/count<2.4)continue;
     for(let k=1;k<count;k++){
      const x=(a[0]-p[0])*k/count,y=(a[1]-p[1])*k/count;
      fine.moveTo(ox+z*(p[0]+x),oy+z*(p[1]+y));fine.lineTo(ox+z*(b[0]+x),oy+z*(b[1]+y));
     }
    }
   }
   if(!front&&z>9)ctx.setLineDash([3,4]);
   line(fine,front?'#3b786e':'#718f86',weight*.78,front?.82:.55);
   line(poly,front?ink:'#558579',clamp(weight*1.32,.68,1.95),front?.98:.65);
   ctx.setLineDash([]);
  }
 }else{
  const flatGrid=flat&&z>=3?new Path2D():null,flatRim=flat?new Path2D():null;
  function segments(list,f,a){
   for(const [x,y,b,c] of list){
    a.moveTo(px(f,x,y),py(f,x,y));a.lineTo(px(f,b,c),py(f,b,c));
   }
   return a;
  }
  const paintPanel=(p,f)=>{
   const n=f.n,front=n[2]>0,poly=new Path2D();
   for(const [x,y,b,c] of p.rects){
    poly.moveTo(px(f,x,y),py(f,x,y));poly.lineTo(px(f,b,y),py(f,b,y));
    poly.lineTo(px(f,b,c),py(f,b,c));poly.lineTo(px(f,x,c),py(f,x,c));poly.closePath();
   }
   const hot=moving?.[p.id]&&!P.idle;
   const fill=hot?(p.id===H.b?'#f6b341':'#ffcf70'):
    flat?'#dcece3':P.atlas&&large?(front?(n[1]<-.43?'#67bbaa':'#239782'):'#8ab6cb'):
    front?tint(n):'#9cc5ba';
   filled(poly,fill,hot?.9:flat?1:front?.67:.46);
   if(flat){
    if(flatGrid){segments(p.lines,f,flatGrid);segments(p.seams,f,flatGrid)}
    segments(p.rims,f,flatRim);
   }else{
    if(!lite&&(!large||z>5))line(segments(p.lines,f,new Path2D()),front?'#5c9588':'#62847c',weight*.68,front?.84:.48);
    const a=segments(p.rims,f,new Path2D());
    line(a,hot?'#8b571e':front?ink:'#456f65',weight*1.22,front?.9:.64);
    if(!lite)line(segments(p.seams,f,new Path2D()),front?'#23675e':'#557e77',weight*.95,front?.77:.6);
   }
  };
  for(const {p,f} of P.layers){
   // A close-up of a long net only needs the panels near the chosen cell.
   if(large||P.reference||P.closeHinge){
    const cx=px(f,p.cx,p.cy),cy=py(f,p.cx,p.cy);
    const dx=(p.r-p.l)*.5*z,dy=(p.b-p.t)*.5*z;
    const rx=Math.abs(f.u[0])*dx+Math.abs(f.v[0])*dy+2;
    const ry=Math.abs(f.u[1])*dx+Math.abs(f.v[1])*dy+2;
    if(cx+rx<0||cy+ry<0||cx-rx>ctx.canvas.clientWidth||cy-ry>ctx.canvas.clientHeight)continue;
   }
   paintPanel(p,f);
  }
  if(flatGrid)line(flatGrid,'#619487',weight*.72,.83);
  if(flatRim)line(flatRim,ink,weight*1.24);
 }
 if(H){
  const [x,y,b,c]=H.line,f=P.map[H.a].f;
  const a=px(f,x,y),d=py(f,x,y),u=px(f,b,c),v=py(f,b,c);
  const edge=new Path2D();edge.moveTo(a,d);edge.lineTo(u,v);
  const weight=clamp(z*.2,2.4,4.4);
  line(edge,'#fffcf2',weight+3.8,.96);line(edge,amber,weight+1.7);line(edge,gold,weight);
  if(Math.hypot(u-a,v-d)<5){
   const dot=new Path2D();dot.arc((a+u)/2,(d+v)/2,4.4,0,2*Math.PI);
   filled(dot,gold,1);line(dot,amber,1.25);
  }
 }
 highlight();ctx.globalAlpha=1;
}
function prism(bounds,M){
 const faces=[];
 for(let k=0;k<3;k++)for(let side=0;side<2;side++){
  const i=(k+1)%3,j=(k+2)%3;
  const n=M.map(v=>v[k]*(side?1:-1));
  if(Math.abs(n[2])<1e-9)continue;
  const vertices=CORNERS.map(([u,v])=>{
   const a=[];a[k]=bounds[k][side];a[i]=bounds[i][u];a[j]=bounds[j][v];
   return apply(M,a);
  });
  faces.push({n,vertices,dx:bounds[i][1]-bounds[i][0],dy:bounds[j][1]-bounds[j][0],front:n[2]>0});
 }
 return faces.sort((a,b)=>Number(a.front)-Number(b.front));
}
function specimen(ctx,P,bounds,mark,alpha=1,zoom=false,cap=Infinity){
 const [x,y,w,h]=bounds;
 const margin=Math.min(15,w*.035,h*.055);
 const fit=Math.min((w-2*margin)/P.w,(h-2*margin)/P.h,cap);
 let z=zoom?Math.max(fit*1.42,Math.min(34,w/10,h/8)):fit;
 let p=zoom?corner(P,mark,.5,.5):[P.cx,P.cy];
 if(P.closeHinge){
  const hinge=P.closeHinge,[x1,y1,x2,y2]=hinge.line,f=P.map[hinge.a].f;
  const a=G.point(f,x1,y1),b=G.point(f,x2,y2);
  p=G.mul(G.sum(a,b),.5);
  z=Math.min(44,(w-2*margin)/(Math.abs(b[0]-a[0])+9),(h-2*margin)/(Math.abs(b[1]-a[1])+8));
 }
 const ox=x+w/2-z*p[0],oy=y+h/2-z*p[1];
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 layers(ctx,P,ox,oy,z,mark,alpha);ctx.restore();
 return {P,k:P.m.index,x,y,w,h,ox,oy,z,hit:(x,y)=>G.locate(P,(x-ox)/z,(y-oy)/z)};
}
function scene(target,net,frame,mark,angles){
 const {ctx,w,h}=canvas(target),views=[];
 if(w===0||h===0)return views;
 const {index,q,lean,compare}=frame,boxes=net.data.boxes;
 const crowded=boxes.length>2,narrow=w<450;
 const columns=boxes.length===2?2:boxes.length<=4||narrow?2:3,rows=Math.ceil(boxes.length/columns);
 const ph=h/rows,pw=w/columns;
 if(compare<1){
  const model=net.model(index),lens=frame.lens;
  const locked=!!lens&&lens!=='whole';
  const P=G.projection(model,q,lean,angles[index],locked);
  P.reference=locked;P.atlas=!!lens;P.tracking=lens==='cell';
  P.active=frame.highlight?frame.active:null;
  P.idle=q===0||q===1;
  if(lens==='crease')P.closeHinge=frame.active.hinge;
  // A full 1 × 8 × 1079 box can be just a few pixels thick. Keep the
  // finished frame above an independent magnification of the same pose.
  const [,width,length]=boxes[index];
  const split=lens==='box'&&length>=8*width&&length>22;
  const mid=split?Math.round(h*.48):h;
  const v=specimen(ctx,P,[0,0,w,split?mid-10:h],mark,1-compare,lens==='cell');
  if(compare<.5)views.push(v);
  if(split){
   const close={...P,closeHinge:frame.active.hinge};
   const inset=specimen(ctx,close,[0,mid+10,w,h-mid-10],mark,1-compare);
   if(compare<.5)views.push(inset);
   ctx.save();ctx.globalAlpha=1-compare;
   ctx.font='12px "TeX Gyre Pagella", SourceSans, sans-serif';
   ctx.fillStyle='#435e58';ctx.textAlign='center';ctx.textBaseline='middle';
   const caption=frame.detailLabel;
   const pad=ctx.measureText(caption).width/2+12;
   ctx.fillText(caption,w/2,mid);
   ctx.lineWidth=.8;ctx.strokeStyle='#c8d7ce';ctx.beginPath();
   ctx.moveTo(7,mid);ctx.lineTo(w/2-pad,mid);ctx.moveTo(w/2+pad,mid);ctx.lineTo(w-7,mid);ctx.stroke();ctx.restore();
  }
 }
 if(compare>0){
  const text=clamp(Math.min(pw/10.8,ph*.166),10,narrow?14:18),tag=text*1.8;
  let maxScale=Infinity;
  if(net.data.n===22){
   const margin=2*Math.min(15,(pw-4)*.035,(ph-tag-2)*.055);
   for(let k=0;k<2;k++){
    const base=G.projection(net.model(k),1,1);
    maxScale=Math.min(maxScale,(pw-4-margin)/base.w,(ph-tag-2-margin)/base.h);
   }
  }
  boxes.forEach((d,k)=>{
   const x=(k%columns)*pw+((k===boxes.length-1&&k%columns===0)?pw/2:0),y=Math.floor(k/columns)*ph;
   const P=G.projection(net.model(k),1,1,angles[k]);
   const view=specimen(ctx,P,[x+2,y+1,pw-4,ph-tag-2],mark,compare,false,maxScale);
   if(compare>=.5)views.push(view);
   ctx.save();ctx.globalAlpha=compare;ctx.font=text+'px Euler, serif';ctx.fillStyle=ink;
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(dims(d)+(crowded?'':'     V = '+d.reduce((a,b)=>a*b)),x+pw/2,y+ph-tag*.58,pw-7);
   ctx.restore();
  });
 }
 target.dataset.selected=mark;
 return views;
}
// The crease strip is a rigid 2D transform of the actual lattice. The inverse
// uses the same origin and basis, so a tap also works on a diagonal strip.
function sheetView(net){
 if(net.view)return net.view;
 const c=Math.cos(net.angle),s=Math.sin(net.angle);
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 const X=(x,y)=>c*x-s*y,Y=(x,y)=>s*x+c*y;
 const points=net.cells.map(([x,y],i)=>{
  const a=X(x+.5,y+.5),v=Y(x+.5,y+.5);
  l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,v);b=Math.max(b,v);
  return {i,x:a,y:v};
 });
 const pad=(Math.abs(c)+Math.abs(s))*.5;
 l-=pad;r+=pad;t-=pad;b+=pad;
 const edges=net.edges.map(e=>({code:2*e.i+e.d,bits:e.bits,outer:e.j<0,x:X(e.x1,e.y1),y:Y(e.x1,e.y1),u:X(e.x2,e.y2),v:Y(e.x2,e.y2)}));
 const order=(x,y)=>x.x-y.x;
 return net.view={points,sorted:[...points].sort(order),edges:edges.sort(order),l,r,t,b,w:r-l,h:b-t,c,s};
}
function windowOf(a,start,end,fn){
 let l=0,r=a.length;
 while(l<r){const m=(l+r)>>1;if(a[m].x<start)l=m+1;else r=m}
 for(;l<a.length&&a[l].x<=end;l++)fn(a[l]);
}
// Compare the left ends in the same units as the full-size crease strip.
function tip(net){
 const A=sheetView(net),span=32;
 let lo=Infinity,hi=-Infinity,rim='',grid='',fill='';
 windowOf(A.sorted,A.l,A.l+span+1,p=>{
  lo=Math.min(lo,p.y);hi=Math.max(hi,p.y);
  for(const [a,b] of CORNERS){
   const u=a-.5,v=b-.5;
   fill+=(!a&&!b?'M':'L')+vec(p.x+A.c*u-A.s*v,p.y+A.s*u+A.c*v);
  }
  fill+='Z';
 });
 windowOf(A.edges,A.l,A.l+span+1,e=>{
  const line='M'+vec(e.x,e.y)+'L'+vec(e.u,e.v);
  if(e.outer)rim+=line;else grid+=line;
 });
 const box=[A.l-1,(lo+hi-12)/2,span,12].join(' ');
 return '<svg viewBox="'+box+'" aria-hidden="true"><path fill="#dfefe6" d="'+fill+'"/>'+
  '<path stroke="#80ab9f" stroke-width=".065" d="'+grid+'"/>'+
  '<path stroke="#153f3c" stroke-width=".16" d="'+rim+'"/></svg>';
}
// One centre per folding step. The locator and detail use the same
// longitudinal coordinate, even when the locator exaggerates the width.
function creaseMap(m){
 const A=sheetView(m.net);
 return m.creaseMap??(m.creaseMap=m.steps.map(h=>{
  const [x,y,u,v]=h.line,a=(x+u)/2,b=(y+v)/2;
  return {x:A.c*a-A.s*b,y:A.s*a+A.c*b};
 }));
}
// Place the numbers outside the paper. Search from the middle of each
// visible line towards nearby free space, with a short leader if needed.
function labelPositions(lines,occupied,w,h,step){
 const labels=[],pad=3;
 const clashes=(a,b)=>a.l<b.r+pad&&a.r>b.l-pad&&a.t<b.b+pad&&a.b>b.t-pad;
 const work=Array.from(lines,([id,l])=>({id,x:(l.x+l.u)/2,y:(l.y+l.v)/2}));
 work.sort((a,b)=>Number(b.id===step)-Number(a.id===step)||a.x-b.x);
 for(const p of work){
  const rw=8+4.2*String(p.id).length,rh=11;
  const clampX=x=>clamp(x,rw+1,w-rw-1),clampY=y=>clamp(y,rh+1,h-rh-1);
  let best=null,min=Infinity;
  for(let r=17;r<=h+w;r+=8){
   if(best&&r>min+12)break;
   if(r>140&&p.id!==step)break;
   const count=Math.min(48,Math.max(12,Math.round(.36*r)));
   for(let i=0;i<count;i++){
    const theta=i*Math.PI*2/count;
    const u=clampX(p.x+Math.sin(theta)*r),v=clampY(p.y+Math.cos(theta)*r);
    const rect={l:u-rw,r:u+rw,t:v-rh,b:v+rh};
    const cost=Math.hypot(u-p.x,v-p.y)+Math.abs(u-p.x)*.17;
    if(cost>=min||labels.some(a=>clashes(rect,a))||occupied.some(a=>clashes(rect,a)))continue;
    min=cost;best={...p,...rect,u,v};
   }
  }
  if(best)labels.push(best);
 }
 return labels.sort((a,b)=>a.id-b.id);
}
function strip(el,net,k,mark,showCreases,region,active=0,centreX=null){
 const A=sheetView(net),{w,h,ctx}=canvas(el),m=net.model(k);
 const z=Math.max(.5,Math.min(41,(h-68)/A.h,(w-20)/Math.min(A.w,22)));
 const span=(w-18)/z,limit=Math.max(0,A.w-span);
 if(centreX!==null&&limit)region=clamp((centreX-A.l-span/2)/limit);
 const left=A.l+(limit?region*limit:(A.w-span)/2),X=x=>9+z*(x-left),Y=y=>h/2+z*(y-(A.t+A.b)/2);
 const grid=new Path2D(),rim=new Path2D(),fold=new Path2D(),hot=new Path2D();
 const background=new Path2D(),spot=new Path2D(),panel=new Path2D(),moving=new Path2D();
 const lines=new Map(),occupied=[],segments=[];
 const hinge=showCreases&&active?m.steps[active-1]:null;
 const group=hinge?G.movingPanels(m,hinge):null;
 const radius=(Math.abs(A.s)+Math.abs(A.c))*z/2;
 let visible=0;
 windowOf(A.sorted,left-1,left+span+1,p=>{
  const x=X(p.x),y=Y(p.y),id=m.part[p.i];
  const path=mark===p.i?spot:group?.[id]?(id===hinge.b?panel:moving):background;
  for(const [u,v] of CORNERS){
   const a=(u-.5)*z,b=(v-.5)*z;
   path[u===0&&v===0?'moveTo':'lineTo'](x+a*A.c-b*A.s,y+a*A.s+b*A.c);
  }
  path.closePath();
  if(showCreases)occupied.push({l:x-radius,r:x+radius,t:y-radius,b:y+radius});
 });
 windowOf(A.edges,left-1,left+span+1,e=>{
  const show=showCreases&&(e.bits&(1<<k)),id=show?m.foldAt[e.code]:0;
  const path=e.outer?rim:!show?grid:id===active?hot:fold;
  const x=X(e.x),y=Y(e.y),u=X(e.u),v=Y(e.v);
  path.moveTo(x,y);path.lineTo(u,v);
  if(!show||Math.max(x,u)<0||Math.min(x,u)>w)return;
  visible++;
  segments.push({x,y,u,v,id});
  // Accumulate the visible portion only. A very long hinge may have
  // both of its ends outside this particular window.
  const l=lines.get(id);
  if(!l)lines.set(id,{x:Math.min(x,u),y:Math.min(y,v),u:Math.max(x,u),v:Math.max(y,v)});
  else{
   l.x=Math.min(l.x,x,u);l.u=Math.max(l.u,x,u);
   l.y=Math.min(l.y,y,v);l.v=Math.max(l.v,y,v);
  }
 });
 function stroke(path,c,size){ctx.strokeStyle=c;ctx.lineWidth=size;ctx.stroke(path)}
 ctx.fillStyle='#dceee4';ctx.fill(background);
 ctx.fillStyle='#f9e9c1';ctx.fill(moving);
 ctx.fillStyle='#f9d787';ctx.fill(panel);
 ctx.fillStyle=orange;ctx.fill(spot);
 stroke(grid,'#7da89b',clamp(z*.04,.47,.95));
 stroke(rim,ink,clamp(z*.072,.85,1.68));
 const labels=labelPositions(lines,occupied,w,h,active);
 if(showCreases){
  stroke(fold,crease,clamp(z*.14,1.5,2.9));
  stroke(hot,amber,clamp(z*.27,3.5,5));stroke(hot,gold,clamp(z*.18,2,3.2));
  for(const p of labels){
   const leader=new Path2D();
   leader.moveTo(p.u,p.v);leader.lineTo(p.x,p.y);
   stroke(leader,p.id===active?amber:'#5676a0',p.id===active?1.65:1);
   const dot=new Path2D();dot.arc(p.x,p.y,p.id===active?2.75:1.8,0,Math.PI*2);
   ctx.fillStyle=p.id===active?gold:crease;ctx.fill(dot);
   if(p.id===active)stroke(dot,amber,1.1);
  }
 }
 el.dataset.crease=showCreases?'blue':'none';el.dataset.edges=visible;el.dataset.selected=mark;
 return {span,limit,center:left+span/2,A,region,labels,active:showCreases?active:0,creases:creaseMap(m),
  stepAt(x,y,touch){
   let dist=clamp(z*(touch?.29:.19),1.8,touch?6:4),id=0;
   for(const q of segments){
    const a=q.u-q.x,b=q.v-q.y,t=clamp(((x-q.x)*a+(y-q.y)*b)/(a*a+b*b));
    const d=Math.hypot(x-q.x-a*t,y-q.y-b*t);
    if(d<dist){id=q.id;dist=d}
   }
   return id;
  },
  hit(x,y){
   const a=(x-9)/z+left,b=(y-h/2)/z+(A.t+A.b)/2;
   return net.ids.get(G.key(Math.floor(A.c*a+A.s*b),Math.floor(A.c*b-A.s*a)))??-1;
  }};
}
function overview(el,view,mark){
 const {A,span,center,active,creases}=view,{ctx,w,h}=canvas(el);
 const z=(w-16)/A.w,z2=(h-18)/A.h,X=x=>8+(x-A.l)*z,Y=y=>9+(y-A.t)*z2;
 if(!A.image||A.image.width!==el.width||A.image.height!==el.height){
  const img=document.createElement('canvas');img.width=el.width;img.height=el.height;
  const pen=img.getContext('2d');pen.scale(el.width/w,el.height/h);
  const edge=new Path2D(),fill=new Path2D();
  for(const p of A.points){
   for(const [i,j] of CORNERS){
    const a=i-.5,b=j-.5;
    fill[i||j?'lineTo':'moveTo'](X(p.x+A.c*a-A.s*b),Y(p.y+A.s*a+A.c*b));
   }
   fill.closePath();
  }
  for(const e of A.edges)if(e.outer){edge.moveTo(X(e.x),Y(e.y));edge.lineTo(X(e.u),Y(e.v))}
  pen.fillStyle='#7ab5a7';pen.fill(fill);pen.strokeStyle='#377e74';pen.lineWidth=.74;pen.stroke(edge);
  A.image=img;
 }
 ctx.drawImage(A.image,0,0,w,h);
 const x=X(center),width=Math.max(10,z*span);
 ctx.fillStyle='#1c78651c';ctx.fillRect(x-width/2,3,width,h-6);
 ctx.lineWidth=1.5;ctx.strokeStyle=ink;ctx.strokeRect(x-width/2,3,width,h-6);
 const cell=A.points[mark];
 ctx.fillStyle=orange;ctx.fillRect(X(cell.x)-3.5,Y(cell.y)-3.5,7,7);
 ctx.strokeStyle='#fffdf4';ctx.lineWidth=1;ctx.strokeRect(X(cell.x)-3.5,Y(cell.y)-3.5,7,7);
 if(active){
  const a=creases[active-1];
  ctx.beginPath();ctx.arc(X(a.x),Y(a.y),4.2,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill();
  ctx.strokeStyle=amber;ctx.lineWidth=1.1;ctx.stroke();
 }
}
return {sheet,box,mark,scene,prism,sheetView,strip,overview,creaseMap,dims,vec,tint,tip};
})();
