// Unit cells are indexed once in row order. A hinge is a shared edge, never
// a line joining the centres of two squares. Local y points down the page.
const NetGeometry = (() => {
'use strict';
const DIR=[[1,0],[0,1],[-1,0],[0,-1]], CORNERS=[[0,0],[1,0],[1,1],[0,1]];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mul=(v,a)=>[v[0]*a,v[1]*a,v[2]*a];
const sum=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const unit=v=>mul(v,1/(Math.hypot(...v)||1));
const mix=(a,b,k)=>a+(b-a)*k;
const identity=[[1,0,0],[0,1,0],[0,0,1]];
const base={o:[0,0,0],u:identity[0],v:identity[1],n:identity[2]};
const point=(f,x,y)=>[f.o[0]+f.u[0]*x+f.v[0]*y,f.o[1]+f.u[1]*x+f.v[1]*y,f.o[2]+f.u[2]*x+f.v[2]*y];
const apply=(m,v)=>[dot(m[0],v),dot(m[1],v),dot(m[2],v)];
function product(a,b){
 return a.map(row=>sum(sum(mul(b[0],row[0]),mul(b[1],row[1])),mul(b[2],row[2])));
}
function camera(spin,tilt){
 const a=Math.cos(spin),b=Math.sin(spin),c=Math.cos(tilt),s=Math.sin(tilt);
 return [[a,-b,0],[b*c,a*c,s],[-b*s,-a*s,c]];
}
function dragView(yaw=0,pitch=0){
 const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
 return [[c,0,s],[s*v,u,-c*v],[-s*u,v,c*u]];
}
function quaternion(m){
 const tr=m[0][0]+m[1][1]+m[2][2];
 if(tr>0){
  const a=2*Math.sqrt(1+tr);
  return [a/4,(m[2][1]-m[1][2])/a,(m[0][2]-m[2][0])/a,(m[1][0]-m[0][1])/a];
 }
 let i=m[1][1]>m[0][0]?1:0;if(m[2][2]>m[i][i])i=2;
 const j=(i+1)%3,k=(i+2)%3,a=2*Math.sqrt(1+m[i][i]-m[j][j]-m[k][k]);
 const q=[(m[k][j]-m[j][k])/a,0,0,0];q[i+1]=a/4;
 q[j+1]=(m[i][j]+m[j][i])/a;q[k+1]=(m[i][k]+m[k][i])/a;
 return q;
}
function blendCamera(A,B,t){
 if(t<=0)return A;if(t>=1)return B;
 const a=quaternion(A),b=quaternion(B);
 if(a.reduce((s,x,i)=>s+x*b[i],0)<0)b.forEach((x,i)=>b[i]=-x);
 const q=a.map((x,i)=>mix(x,b[i],t)),r=Math.hypot(...q);
 const [w,x,y,z]=q.map(n=>n/r);
 return [[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]];
}
const key=(x,y)=>x+y*131072;
function check(ok,text){if(!ok)throw new Error('Net geometry: '+text)}
function load(data){
 const cells=[],ids=new Map(),a=data.runs;
 let x=0,y=0;
 for(let i=0;i<a.length;i+=3){
  y+=a[i];x+=a[i+1];
  for(let j=0;j<a[i+2];j++){ids.set(key(x+j,y),cells.length);cells.push([x+j,y])}
 }
 const n=cells.length,mask=Uint8Array.from(atob(data.creases),c=>c.charCodeAt(0));
 check(ids.size===data.n&&n===data.n&&mask.length===2*n,'bad cell count');
 const to=new Int32Array(4*n),edges=[],mean=[0,0];
 for(let i=0;i<n;i++){
  const [a,b]=cells[i];
  mean[0]+=a/n;mean[1]+=b/n;
  for(let d=0;d<4;d++){
   const j=to[4*i+d]=ids.get(key(a+DIR[d][0],b+DIR[d][1]))??-1;
   if(j!==-1&&d>=2)continue;
   const u=CORNERS[(d+1)%4],v=CORNERS[(d+2)%4];
   const bits=j<0?0:mask[2*i+d];
   edges.push({i,j,d,bits,x1:a+u[0],y1:b+u[1],x2:a+v[0],y2:b+v[1]});
  }
 }
 let A=0,B=0;
 for(const [x,y] of cells){const u=x-mean[0],v=y-mean[1];A+=u*u-v*v;B+=2*u*v}
 const angle=n===22?0:-Math.atan2(B,A)/2;
 const flag=(i,d)=>d<2?mask[2*i+d]:mask[2*to[4*i+d]+d-2];
 const models=[];
 const net={data,cells,ids,to,mask,edges,flag,mean,angle,model(i){return models[i]??(models[i]=model(net,i))}};
 return net;
}
// Turn the side beyond an actual hinge around its shared lattice line.
// Use the same quarter-turn convention at every crease of a convex box.
function bend(p,h,angle){
 if(!angle)return p;
 const sign=h.d>=2?-1:1,c=angle===1?0:Math.cos(angle*Math.PI/2),s=sign*(angle===1?1:Math.sin(angle*Math.PI/2));
 const a=h.d%2?p.v:p.u,b=diff(mul(a,c),mul(p.n,s));
 const o=sum(p.o,mul(diff(a,b),h.t)),n=sum(mul(p.n,c),mul(a,s));
 return {o,u:h.d%2?p.u:b,v:h.d%2?b:p.v,n};
}
function model(net,index){
 const {data,cells,to,flag}=net,orders=data.folds[index],bit=1<<index;
 const part=new Int32Array(cells.length).fill(-1),pieces=[];
 for(let k=0;k<cells.length;k++){
  if(part[k]>=0)continue;
  const id=pieces.length,q=[k];part[k]=id;
  let l=Infinity,r=-Infinity,b=-Infinity,t=Infinity;
  for(const i of q){
   const [x,y]=cells[i];l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);
   for(let d=0;d<4;d++){
    const j=to[4*i+d];
    if(j>=0&&part[j]<0&&!(flag(i,d)&bit)){q.push(j);part[j]=id}
   }
  }
  pieces.push({id,ids:q,l,r,b,t,cx:(l+r)/2,cy:(t+b)/2,lines:[],rims:[],seams:[]});
 }
 check(pieces.length===orders.length,'panel tree');
 const root=part[orders[0]],steps=[],done=Array(pieces.length);
 const joins=[],foldAt=new Uint16Array(2*cells.length);
 done[root]=base;
 for(let s=1;s<orders.length;s++){
  const code=orders[s],i=Math.floor(code/4),d=code%4,j=to[code],a=part[i],b=part[j];
  check(j>=0&&done[a]&&!done[b]&&(flag(i,d)&bit),'hinge order');
  const h={a,b,d,i,j,t:cells[i][d%2]+(d<2?1:0),step:s,lo:Infinity,hi:-Infinity,length:0};
  steps.push(h);joins[b]=h;done[b]=bend(done[a],h,1);
 }
 const normals=cells.map((p,i)=>done[part[i]].n);
 const faces=normals.map(n=>n[0]||n[1]*2||n[2]*3);
 const limits=[[Infinity,-Infinity],[Infinity,-Infinity],[Infinity,-Infinity]];
 const centres=new Set(),surfaceCounts=new Map();
 for(let i=0;i<cells.length;i++){
  const [x,y]=cells[i],f=done[part[i]],a=point(f,x,y),b=point(f,x+1,y+1);
  const p=sum(a,b);
  centres.add(p.join(','));surfaceCounts.set(faces[i],(surfaceCounts.get(faces[i])||0)+1);
  for(let k=0;k<3;k++){limits[k][0]=Math.min(limits[k][0],a[k],b[k]);limits[k][1]=Math.max(limits[k][1],a[k],b[k])}
 }
 const size=limits.map(([x,y])=>y-x);
 check(surfaceCounts.size===6&&centres.size===data.n&&size.slice().sort((a,b)=>a-b).join()===data.boxes[index].join(),'bad cover');
 let count=0;
 for(const e of net.edges){
  const {i,j,x1,y1,x2,y2}=e,p=pieces[part[i]],seg=[x1,y1,x2,y2];
  if(j<0){p.rims.push(seg);continue}
  const hinge=faces[i]!==faces[j];
  check(hinge===!!(e.bits&bit),'shifted crease');
  if(!hinge){p.lines.push(seg);continue}
  // One step can span many unit edges. Use the two incident rigid panels
  // to recover its complete line, including westward and northward turns.
  const other=part[j],h=joins[p.id]?.a===other?joins[p.id]:joins[other];
  check(h&&((h.a===p.id&&h.b===other)||(h.a===other&&h.b===p.id)),'hinge panels');
  const vertical=h.d%2===0;
  check(vertical?x1===x2&&x1===h.t:y1===y2&&y1===h.t,'hinge axis');
  foldAt[2*i+e.d]=h.step;
  h.lo=Math.min(h.lo,vertical?y1:x1,vertical?y2:x2);
  h.hi=Math.max(h.hi,vertical?y1:x1,vertical?y2:x2);
  h.length++;
  count++;
  const a=done[part[i]],b=done[part[j]];
  check(point(a,x1,y1).join()===point(b,x1,y1).join()&&point(a,x2,y2).join()===point(b,x2,y2).join(),'detached edge');
  p.seams.push(seg);
 }
 check(count===data.counts[index],'unit crease count');
 for(const h of steps){
  check(h.length===h.hi-h.lo,'disconnected hinge');
  h.line=h.d%2?[h.lo,h.t,h.hi,h.t]:[h.t,h.lo,h.t,h.hi];
 }
 // Convex hulls of the panels provide tight bounds without visiting every
 // cell on each frame. Straight portions of the contour are coalesced.
 for(const p of pieces){
  p.rims=merge(p.rims);p.seams=merge(p.seams);p.lines=merge(p.lines);
  const endpoints=p.rims.concat(p.seams).flatMap(([x,y,z,w])=>[[x,y],[z,w]]);
  for(const i of p.ids)for(let d=0;d<4;d++){
   const j=to[4*i+d];if(j<0||part[j]===p.id)continue;
   const [x,y]=cells[i];
   for(let h=1;h<=2;h++){const q=CORNERS[(d+h)%4];endpoints.push([x+q[0],y+q[1]])}
  }
  p.hull=hull(endpoints);
  p.rects=rectangles(p.ids,cells);
 }
 const m={net,index,root,pieces,part,steps,foldAt,closed:done,size,faces,surfaceCounts,limits};
 m.finish=finishBasis(m);
 return m;
}
function merge(lines){
 const groups=new Map();
 for(const [x,y,u,v] of lines){
  const h=y===v,k=h?'y'+y:'x'+x;
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(h?Math.min(x,u):Math.min(y,v));
 }
 const result=[];
 for(const [key,a] of groups){
  const v=+key.slice(1),hor=key[0]==='y';
  a.sort((a,b)=>a-b);
  for(let i=0;i<a.length;){
   const from=a[i++];let to=from+1;
   while(a[i]===to){i++;to++}
   result.push(hor?[from,v,to,v]:[v,from,v,to]);
  }
 }
 return result;
}
function rectangles(ids,cells){
 const lines=new Map(),res=[];
 for(const i of ids){
  const [x,y]=cells[i];if(!lines.has(y))lines.set(y,[]);lines.get(y).push(x)
 }
 const last=new Map();
 for(const y of [...lines.keys()].sort((a,b)=>a-b)){
  const row=lines.get(y).sort((a,b)=>a-b);
  for(let i=0;i<row.length;){
   const x=row[i++];let end=x+1;
   while(row[i]===end){end++;i++}
   const id=x+','+end,a=last.get(id);
   if(a&&a[3]===y)a[3]++;
   else{const b=[x,y,end,y+1];last.set(id,b);res.push(b)}
  }
 }
 return res;
}
function hull(points){
 const ps=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 function chain(points){
  const a=[];
  for(const p of points){
   while(a.length>=2){
    const s=a[a.length-2],t=a[a.length-1];
    if((t[0]-s[0])*(p[1]-s[1])-(t[1]-s[1])*(p[0]-s[0])>0)break;
    a.pop();
   }
   a.push(p);
  }
  a.pop();return a;
 }
 return chain(ps).concat(chain(ps.slice().reverse()));
}
function pose(m,q){
 if(q>=1)return m.closed;
 if(q<=0)return Array(m.pieces.length).fill(base);
 const count=m.steps.length,v=q*count,i=Math.floor(v),out=Array(m.pieces.length);
 out[m.root]=base;
 for(let j=0;j<count;j++){
  const h=m.steps[j];
  out[h.b]=j<i?m.closed[h.b]:j>i?out[h.a]:bend(out[h.a],h,smooth(v-i));
 }
 return out;
}
function finishBasis(m){
 if(m.net.data.n===22)return camera(-.57,-.985);
 const axes=[0,1,2].sort((a,b)=>m.size[b]-m.size[a]);
 const start=camera(m.net.angle,-.65);let best,score=-Infinity;
 for(const sx of [1,-1])for(const sz of [1,-1]){
  const x=mul(identity[axes[0]],sx),z=mul(identity[axes[2]],sz);
  const A=product(camera(-.49,-.95),[x,cross(z,x),z]);
  const s=A.reduce((u,row,i)=>u+dot(row,start[i]),0);
  if(s>score){score=s;best=A}
 }
 return best;
}
function foldState(m,q){
 const n=m.steps.length,v=clamp(q)*n,step=clamp(Math.ceil(v-1e-8),1,n);
 const turn=smooth(v-step+1);
 return {step,turn,angle:Math.round(90*turn),hinge:m.steps[step-1]};
}
// The hinge order visits every parent before any of its children.
// Reuse this set while a single step is turning in both views.
function movingPanels(m,h){
 if(m.turning?.hinge===h)return m.turning.panels;
 const panels=new Uint8Array(m.pieces.length);
 panels[h.b]=1;
 for(let j=h.step;j<m.steps.length;j++){
  const child=m.steps[j];panels[child.b]=panels[child.a];
 }
 m.turning={hinge:h,panels};
 return panels;
}
function projection(m,q,lean,drag=[0,0],locked=false){
 const ang=m.net.angle,turn=(m.net.data.n===22?-.25:-.1)*lean;
 const baseView=camera(ang+turn,-.66*lean);
 const M=product(dragView(...drag),locked?m.finish:blendCamera(baseView,m.finish,smooth((q-.52)/.48)));
 const transforms=pose(m,q),memo=new Map(),layers=[];
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(const p of m.pieces){
  const F=transforms[p.id];
  let f=memo.get(F);
  if(!f){f={o:apply(M,F.o),u:apply(M,F.u),v:apply(M,F.v),n:apply(M,F.n)};memo.set(F,f)}
  const {o,u,v}=f;
  if(!locked)for(const [x,y] of p.hull){
   const a=o[0]+u[0]*x+v[0]*y,c=o[1]+u[1]*x+v[1]*y;
   l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,c);b=Math.max(b,c);
  }
  layers.push({p,f,z:o[2]+p.cx*u[2]+p.cy*v[2]});
 }
 const map=layers.slice();
 layers.sort((a,b)=>a.z-b.z);
 if(locked){
  // Centre and scale depend on the finished cuboid alone. Its frame
  // stays still even when an unfolded tail swings far beyond the canvas.
  for(const x of m.limits[0])for(const y of m.limits[1])for(const z of m.limits[2]){
   const [a,c]=apply(M,[x,y,z]);
   l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,c);b=Math.max(b,c);
  }
 }
 return {m,q,M,layers,map,cx:(l+r)/2,cy:(t+b)/2,w:r-l,h:b-t};
}
function corner(P,i,dx=0,dy=0){
 const [x,y]=P.m.net.cells[i];return point(P.map[P.m.part[i]].f,x+dx,y+dy);
}
function locate(P,x,y){
 let result=-1,z=-Infinity;
 for(const {p,f} of P.layers){
  const a=x-f.o[0],b=y-f.o[1],det=f.u[0]*f.v[1]-f.u[1]*f.v[0];
  if(Math.abs(det)<1e-8)continue;
  const X=(a*f.v[1]-b*f.v[0])/det,Y=(b*f.u[0]-a*f.u[1])/det;
  if(X<p.l||Y<p.t||X>=p.r||Y>=p.b)continue;
  const i=P.m.net.ids.get(key(Math.floor(X),Math.floor(Y)));
  if(i===undefined||P.m.part[i]!==p.id)continue;
  const d=f.o[2]+f.u[2]*X+f.v[2]*Y;
  if(d>z){result=i;z=d}
 }
 return result;
}
return {load,pose,projection,foldState,movingPanels,corner,locate,point,DIR,CORNERS,clamp,smooth,mix,sum,diff,mul,dot,cross,unit,apply,product,camera,dragView,key};
})();
