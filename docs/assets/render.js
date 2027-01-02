// The SVGs, folding stage and crease strips all share the same cell indices.
const NetRender = (() => {
'use strict';
const G=NetGeometry,{clamp,corner,apply,CORNERS}=G;
const ink='#153f3c',crease='#155bc0',orange='#d6541f';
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
 const weight=clamp(z/14,.45,1.25);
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
 function highlight(){
  const u=ox+z*pos[0],v=oy+z*pos[1],rear=normal[2]<0;
  if(z<6||Math.abs(normal[2])*z<1.2){
   const c=new Path2D();c.arc(u,v,Math.max(2.6,Math.min(4.5,z*.22)),0,Math.PI*2);
   filled(c,orange,.94);line(c,'#fff9e8',1.1);return;
  }
  const a=path(CORNERS.map(([x,y])=>corner(P,mark,x,y)));
  filled(a,orange,rear?.78:.96);
  if(rear)ctx.setLineDash([3,3]);
  line(a,rear?'#a8421c':'#9d431e',clamp(weight*1.15,.6,1.25));
  ctx.setLineDash([]);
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
   filled(poly,flat?'#dcece3':front?tint(n):'#9cc5ba',flat?1:front?.58:.37);
   if(flat){
    if(flatGrid){segments(p.lines,f,flatGrid);segments(p.seams,f,flatGrid)}
    segments(p.rims,f,flatRim);
   }else{
    if(!lite&&(!large||z>5))line(segments(p.lines,f,new Path2D()),front?'#5c9588':'#62847c',weight*.68,front?.84:.48);
    const a=segments(p.rims,f,new Path2D());
    line(a,front?ink:'#456f65',weight*1.22,front?.9:.64);
    if(!lite)line(segments(p.seams,f,new Path2D()),front?'#23675e':'#557e77',weight*.95,front?.77:.6);
   }
  };
  for(const {p,f} of P.layers){
   // A close-up of a long net only needs the panels near the chosen cell.
   if(large&&z>4){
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
 const z=zoom?Math.max(fit*1.42,Math.min(34,w/10,h/8)):fit;
 const p=zoom?corner(P,mark,.5,.5):[P.cx,P.cy];
 const ox=x+w/2-z*p[0],oy=y+h/2-z*p[1];
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 layers(ctx,P,ox,oy,z,mark,alpha);ctx.restore();
 return {P,k:P.m.index,x,y,w,h,ox,oy,z,hit:(x,y)=>G.locate(P,(x-ox)/z,(y-oy)/z)};
}
function scene(target,net,frame,mark,angles,focus,captions){
 const {ctx,w,h}=canvas(target),views=[];
 if(w===0||h===0)return views;
 const {index,q,lean,compare}=frame,boxes=net.data.boxes;
 const crowded=boxes.length>2,narrow=w<450;
 const columns=boxes.length===2?2:boxes.length<=4||narrow?2:3,rows=Math.ceil(boxes.length/columns);
 const ph=h/rows,pw=w/columns;
 if(compare<1){
  const P=G.projection(net.model(index),q,lean,angles[index]);
  // Keep the full, undistorted silhouette of a long strip and add a
  // second, magnified view. The lower window retracts as the paper lifts.
  const occupancy=P.h*w/(P.w*h);
  const unit=Math.min((w-16)/P.w,(h-16)/P.h);
  const sheet=q===0&&net.data.n>60?(1-G.smooth((occupancy-.23)/.30))*(1-G.smooth((lean-.24)/.75)):0;
  const tiny=net.data.n>1500?1-G.smooth((unit-1.2)/2.1):0;
  const detail=!focus&&captions?Math.max(sheet,tiny)*(1-compare):0;
  const view=specimen(ctx,P,[0,0,w,h*(1-.56*detail)],mark,1-compare,focus);
  if(compare<.5)views.push(view);
  if(detail>.005){
   const y=.43*h;
   ctx.save();ctx.globalAlpha=detail;ctx.font='12px "TeX Gyre Pagella", SourceSans, sans-serif';
   ctx.fillStyle='#55716a';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(q>0?captions[2]:captions[0],w/2,10);ctx.fillText(captions[1],w/2,y+6);
   const pad=ctx.measureText(captions[1]).width/2+12;
   ctx.lineWidth=.8;ctx.strokeStyle='#c8d7ce';ctx.beginPath();
   ctx.moveTo(7,y+6);ctx.lineTo(w/2-pad,y+6);ctx.moveTo(w/2+pad,y+6);ctx.lineTo(w-7,y+6);ctx.stroke();ctx.restore();
   const close=specimen(ctx,P,[0,y+17,w,h-y-17],mark,detail,true);
   if(detail>.55)views.push(close);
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
 const edges=net.edges.map(e=>({bits:e.bits,outer:e.j<0,x:X(e.x1,e.y1),y:Y(e.x1,e.y1),u:X(e.x2,e.y2),v:Y(e.x2,e.y2)}));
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
function strip(el,net,k,mark,showCreases,region){
 const A=sheetView(net),{w,h,ctx}=canvas(el);
 const z=Math.min(37,(h-15)/A.h,(w-20)/Math.min(A.w,24));
 const span=(w-18)/z,limit=Math.max(0,A.w-span);
 const left=A.l+(limit?region*limit:(A.w-span)/2),X=x=>9+z*(x-left),Y=y=>h/2+z*(y-(A.t+A.b)/2);
 const grid=new Path2D(),rim=new Path2D(),fold=new Path2D(),background=new Path2D(),spot=new Path2D();
 let visible=0;
 windowOf(A.sorted,left-1,left+span+1,p=>{
  const x=X(p.x),y=Y(p.y),path=mark===p.i?spot:background;
  for(const [u,v] of CORNERS){
   const a=(u-.5)*z,b=(v-.5)*z;
   path[u===0&&v===0?'moveTo':'lineTo'](x+a*A.c-b*A.s,y+a*A.s+b*A.c);
  }
  path.closePath();
 });
 windowOf(A.edges,left-1,left+span+1,e=>{
  const show=showCreases&&(e.bits&(1<<k));
  if(show)visible++;
  const path=e.outer?rim:show?fold:grid;
  path.moveTo(X(e.x),Y(e.y));path.lineTo(X(e.u),Y(e.v));
 });
 ctx.fillStyle='#e2efe6';ctx.fill(background);ctx.fillStyle='#ee9059';ctx.fill(spot);
 function stroke(path,c,size){ctx.strokeStyle=c;ctx.lineWidth=size;ctx.stroke(path)}
 stroke(grid,'#88ab9f',clamp(z*.04,.47,.88));
 stroke(rim,ink,clamp(z*.072,.85,1.68));
 if(showCreases)stroke(fold,crease,clamp(z*.118,1.22,2.35));
 el.dataset.crease=showCreases?'blue':'none';el.dataset.edges=visible;el.dataset.selected=mark;
 return {span,limit,center:left+span/2,A,hit:(x,y)=>{
  const a=(x-9)/z+left,b=(y-h/2)/z+(A.t+A.b)/2;
  return net.ids.get(G.key(Math.floor(A.c*a+A.s*b),Math.floor(A.c*b-A.s*a)))??-1;
 }};
}
function overview(el,view,mark){
 const {A,span,center}=view,{ctx,w,h}=canvas(el);
 const z=(w-14)/A.w,z2=(h-15)/A.h;
 if(!A.image||A.image.width!==el.width||A.image.height!==el.height){
  const img=document.createElement('canvas');img.width=el.width;img.height=el.height;
  const pen=img.getContext('2d');pen.scale(el.width/w,el.height/h);
  const edge=new Path2D();
  for(const e of A.edges)if(e.outer){edge.moveTo(7+(e.x-A.l)*z,7+(e.y-A.t)*z2);edge.lineTo(7+(e.u-A.l)*z,7+(e.v-A.t)*z2)}
  pen.strokeStyle='#72a08d';pen.lineWidth=.83;pen.stroke(edge);A.image=img;
 }
 ctx.drawImage(A.image,0,0,w,h);
 const x=7+(center-A.l)*z,width=Math.max(6,z*span);
 ctx.fillStyle='#ef9e5738';ctx.fillRect(x-width/2,3,width,h-6);
 ctx.lineWidth=1.6;ctx.strokeStyle='#bd5018';ctx.strokeRect(x-width/2,3,width,h-6);
 ctx.beginPath();ctx.arc(7+(A.points[mark].x-A.l)*z,7+(A.points[mark].y-A.t)*z2,2.8,0,Math.PI*2);ctx.fillStyle=orange;ctx.fill();
}
return {sheet,box,mark,scene,prism,sheetView,strip,overview,dims,vec,tint,tip};
})();
