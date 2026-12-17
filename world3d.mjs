// MANGA WORLD v0.1.11 — optional source-based natural surfaces; flat terrain.
export function heightOf(p={}) {
  const valid=(v)=>{if(typeof v!=='number'&&typeof v!=='string')return null;const m=String(v).trim().match(/^([0-9]+(?:\.[0-9]+)?)\s*(m)?$/i);return m?Number(m[1]):null;};
  const h=valid(p.height);if(h!==null&&h>0&&h<=500)return {height:h,kind:'actual'};
  const levels=valid(p.num_floors??p.levels??p['building:levels']);if(levels!==null&&levels>0&&levels<=150)return {height:levels*3,kind:'levels'};
  return {height:6,kind:'estimated'};
}
export function makeProjection(box){const [s,w,n,e]=box;if(!box.every(Number.isFinite)||n<=s||e<=w)throw Error('ขอบเขตไม่ถูกต้อง');const lat=(s+n)/2,lon=(w+e)/2,k=111195,scale=k*Math.cos(lat*Math.PI/180);const width=(e-w)*scale,depth=(n-s)*k;return {width,depth,project:([x,y])=>[(x-lon)*scale,(y-lat)*k],clip:[[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2],[-width/2,-depth/2]]]};}
// Rule-based district inference, not a land-use survey or AI service.
export const DISTRICTS=Object.freeze({mixed:'พื้นที่ผสม / ข้อมูลจำกัด',residential:'ย่านที่พักอาศัย',commercial:'ย่านการค้า',urban:'ใจกลางเมือง / อาคารหนาแน่น',rural:'พื้นที่อาคารเบาบาง'});
export function districtProfile(features,width,depth){
 const counts={residential:0,commercial:0,known:0,total:0,tall:0};
 for(const f of features){const p=f.properties||{};if(p.mangaKind!=='building')continue;counts.total++;const h=heightOf(p);if(h.kind!=='estimated'&&h.height>=24)counts.tall++;
 const tags=[p.subtype,p.class,p.building].map(v=>String(v||'').toLowerCase());
 if(tags.some(t=>['commercial','retail','office','shop','supermarket','hotel','mall'].includes(t))){counts.commercial++;counts.known++;}
 else if(tags.some(t=>['residential','house','apartments','apartment','detached','terrace','bungalow','dormitory'].includes(t))){counts.residential++;counts.known++;}
 }
 const density=counts.total/Math.max(1,width*depth)*10000, fraction=counts.known/Math.max(1,counts.total);let kind='mixed',reason='ข้อมูลไม่พอหรือหลายประเภท';
 if(counts.known>=3&&fraction>=.25&&counts.commercial/counts.known>=.65){kind='commercial';reason='แท็กอาคารการค้าเด่น';}
 else if(counts.known>=3&&fraction>=.25&&counts.residential/counts.known>=.65){kind='residential';reason='แท็กอาคารพักอาศัยเด่น';}
 else if(counts.total>=5&&counts.tall>=3&&counts.tall/counts.total>=.18){kind='urban';reason='สัดส่วนอาคารสูงจากข้อมูล';}
 else if(density>=12&&counts.total>=8){kind='urban';reason='ชิ้นอาคารหนาแน่น (ประมาณ)';}
 else if(width*depth>=40000&&counts.total>=1&&density<=1.8){kind='rural';reason='ชิ้นอาคารเบาบาง (ประมาณ ไม่ยืนยันชนบท)';}
 return {kind,label:DISTRICTS[kind],reason,counts,density};
}
const DISTRICT_ART={mixed:{wall:[0xe5d7cc,0xd9ddeb,0xe9dfc7,0xc9d9d7],roof:[0xa76960,0x7d8796,0xb28f76],spacing:2.8,window:1.35,tree:60,lamp:65},residential:{wall:[0xf0dfbe,0xe5c6b6,0xc8d8db,0xe1ded3],roof:[0xa76960,0x7d6659,0x818b9d],spacing:3.1,window:1.15,tree:80,lamp:45},commercial:{wall:[0xd6d9e5,0xc1d4df,0xf0dfcc,0xc9c3d9],roof:[0x7a8191,0x9692a7,0xafaaa0],spacing:2.2,window:1.75,tree:30,lamp:80},urban:{wall:[0xbfcbdc,0xdce3e7,0xc5c0d4,0xe1d6c8],roof:[0x777f90,0x9a9da5,0x858496],spacing:2.4,window:1.55,tree:35,lamp:80},rural:{wall:[0xf1e2bf,0xe1d5c3,0xc8d4b9,0xe2c5b1],roof:[0x9a6149,0x8d7463,0x6d8876],spacing:3.5,window:1.05,tree:90,lamp:25}};
export function buildingArt(kind,x,y){const p=DISTRICT_ART[kind]||DISTRICT_ART.mixed;const seed=Math.abs(Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(y*10),19349663))>>>0;return {...p,wallColor:p.wall[seed%p.wall.length],roofColor:p.roof[Math.floor(seed/7)%p.roof.length]};}
// Optional visual additions only: base footprint and height stay unchanged.
export const ARCH_STYLES=Object.freeze({auto:'ตามประเภทพื้นที่',japanese:'บ้านญี่ปุ่น',modern:'สมัยใหม่',classic:'เรียบง่าย (เดิม)'});
export function architectureChoice(style,district,x,y,h){
 if(!Object.hasOwn(ARCH_STYLES,style))throw Error('Unknown architecture style');
 if(style==='classic')return {roof:'none',facade:'none'};
 const seed=(Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(y*10),19349663))>>>0;
 const family=style==='auto'?(['commercial','urban'].includes(district)?'modern':district==='mixed'&&seed%2?'modern':'japanese'):style;
 return {roof:h<=15&&family==='japanese'?(seed%2?'gable':'hip'):h>=5&&h<=28&&family==='modern'?'step':'none',facade:family==='japanese'?(h>=5&&seed%3===0?'balcony':'awning'):(h>=5&&seed%2?'balcony':'shop')};
}
export function rectangleRoof(poly){
 if(!Array.isArray(poly)||poly.length!==1)return null;const ring=poly[0];if(!Array.isArray(ring)||ring.length<4||ring.length>128||!ring.every(p=>Array.isArray(p)&&p.length>=2&&p.slice(0,2).every(Number.isFinite)))return null;
 const p=ring.map(v=>v.slice(0,2));if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.001)p.pop();
 // Remove redundant collinear tile vertices without reshaping the footprint.
 let changed=true;while(changed&&p.length>4){changed=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];if(distanceToSegment(b,a,c)<.005){p.splice(i,1);changed=true;break;}}}
 if(p.length!==4)return null;const v=p.map((a,i)=>[p[(i+1)%4][0]-a[0],p[(i+1)%4][1]-a[1]]),l=v.map(a=>Math.hypot(...a));if(l.some(a=>a<3||a>45))return null;
 if(Math.abs(l[0]-l[2])>.04||Math.abs(l[1]-l[3])>.04)return null;for(let i=0;i<4;i++){const j=(i+1)%4;if(Math.abs(v[i][0]*v[j][0]+v[i][1]*v[j][1])/(l[i]*l[j])>.008)return null;}
 const start=l[0]>=l[1]?0:1;const corners=Array.from({length:4},(_,i)=>p[(start+i)%4]);return {corners,length:l[start],width:l[(start+1)%4]};
}
export function roofTriangles(rect,h,kind){
 if(!rect||!Number.isFinite(h)||h<=0||!['gable','hip'].includes(kind))return [];
 const [a,b,c,d]=rect.corners,mid=(x,y)=>[(x[0]+y[0])/2,(x[1]+y[1])/2],left=mid(a,d),right=mid(b,c),rise=Math.min(2.2,rect.width*.27), inset=kind==='hip'?Math.min(rect.width*.42,rect.length*.42)/rect.length:0;
 const r0=[left[0]+(right[0]-left[0])*inset,left[1]+(right[1]-left[1])*inset],r1=[right[0]+(left[0]-right[0])*inset,right[1]+(left[1]-right[1])*inset];
 const v=(p,y)=>[p[0],y,-p[1]],A=v(a,h),B=v(b,h),C=v(c,h),D=v(d,h),R=v(r0,h+rise),S=v(r1,h+rise);
 // No horizontal bottom face: avoid coplanar roof surfaces.
 return [A,B,S,A,S,R,B,C,S,C,D,R,C,R,S,D,A,R].flat();
}
export function clipSegment(a,b,w,d){let lo=0,hi=1;const dx=b[0]-a[0],dy=b[1]-a[1];for(const [p,q] of [[-dx,a[0]+w/2],[dx,w/2-a[0]],[-dy,a[1]+d/2],[dy,d/2-a[1]]]){if(Math.abs(p)<1e-12){if(q<0)return null;continue;}const r=q/p;if(p<0)lo=Math.max(lo,r);else hi=Math.min(hi,r);if(lo>hi)return null;}return [[a[0]+lo*dx,a[1]+lo*dy],[a[0]+hi*dx,a[1]+hi*dy]];}
export function roadWidth(p={}){const cls=p.class||p.highway||p.subclass||'';return ({motorway:12,trunk:10,primary:9,secondary:7,tertiary:6,residential:5,service:3,footway:1.6,path:1.5,cycleway:2,track:3})[cls]||4;}
export const STYLE_NAMES=Object.freeze({data:'ข้อมูลความสูง',color:'มังงะสี',mono:'มังงะขาวดำ'});
export function styleSpec(mode){
 const styles={data:{sky:0xe5e8f3,ground:0xb9c6ad,actual:0xa29dcf,levels:0xc0b3df,estimated:0xe9dbc6,road:0x777b8b,ink:0x6551ad,toon:false},color:{sky:0xc8e8f5,ground:0xbad4ae,actual:0xe6c7ab,levels:0xf0dfbe,estimated:0xd9ddeb,road:0x7d8796,ink:0x273042,toon:true},mono:{sky:0xffffff,ground:0xe5e5e5,actual:0xffffff,levels:0xffffff,estimated:0xffffff,road:0x888888,ink:0x171717,toon:true}};
 if(!Object.hasOwn(styles,mode))throw Error('รูปแบบภาพไม่ถูกต้อง');return styles[mode];
}

// Lighting settings are deliberately independent of geographic/height data.
export const ATMOSPHERE_NAMES=Object.freeze({day:'กลางวัน',sunset:'พระอาทิตย์ตก',night:'กลางคืน'});
export function atmosphereSpec(style,time){
 const p=styleSpec(style);
 if(!Object.hasOwn(ATMOSPHERE_NAMES,time))throw Error('เวลาไม่ถูกต้อง');
 if(style==='data')return {sky:p.sky,hemi:0xffffff,groundLight:0x8a8895,ambient:2,sun:0xfff4e5,power:2,direction:[-1,2,1],cloud:0xffffff,window:0,windowGlow:0,lamp:0,lampGlow:0,localPower:0};
 const mono=style==='mono';
 if(time==='day')return {sky:p.sky,hemi:0xffffff,groundLight:mono?0x999999:0x8a8895,ambient:.65,sun:0xffffff,power:2.3,direction:[-1,2,1],cloud:mono?0xe6e6e6:0xfffdf9,window:0,windowGlow:0,lamp:0,lampGlow:0,localPower:0};
 if(time==='sunset')return {sky:mono?0xbfbfbf:0xf3b4a1,hemi:mono?0xffffff:0xffdfcf,groundLight:mono?0x777777:0x8a677e,ambient:.65,sun:mono?0xffffff:0xffaa68,power:1.85,direction:[-2,.48,.8],cloud:mono?0xe3e3e3:0xffdac9,window:mono?0xffffff:0xffc97d,windowGlow:.38,lamp:mono?0xffffff:0xffd18a,lampGlow:.65,localPower:12};
 return {sky:mono?0x242424:0x182946,hemi:mono?0xdadada:0x9bb8ef,groundLight:mono?0x696969:0x596487,ambient:.48,sun:mono?0xe9e9e9:0xaac3ff,power:.72,direction:[1,1.6,-1],cloud:mono?0x555555:0x465674,window:mono?0xffffff:0xffcf85,windowGlow:.9,lamp:mono?0xffffff:0xffdb9c,lampGlow:1.15,localPower:28};
}
// Pick up to four well-separated lights. The remaining lamps are emissive only.
export function chooseLampLights(points,limit=4){const out=[];for(const p of points){if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))continue;if(out.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=12))out.push(p);if(out.length>=Math.max(1,Math.min(4,limit)))break;}return out;}
export function cloudLayout(span){const scale=Math.max(1,Math.min(36,span*.042)),radius=Math.max(8,span*1.12),height=Math.max(7,span*.38);return Array.from({length:8},(_,i)=>{const angle=(i+.35)*Math.PI/4;return {x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,y:height*(1+.16*Math.sin(i*2.1)),scale:Math.min(36,scale*(.8+.2*(i%3)))};});}

// Pure geometry helpers. Coordinates are local metres [east,north].
export function distanceToSegment(p,a,b){const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/l)):0;return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);}
export function insideRing(p,ring){let yes=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
export function insidePolygon(p,poly){return insideRing(p,poly[0])&&!poly.slice(1).some(r=>insideRing(p,r));}
export function facadePlan(ring,h,w,d,limit=120,art={spacing:2.8,window:1.35}){const edges=[];const safe=(p)=>Math.abs(p[0])<w/2-.15&&Math.abs(p[1])<d/2-.15;for(let i=1;i<ring.length;i++){const a=ring[i-1],b=ring[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<2.5)continue;if(!safe([(a[0]+b[0])/2,(a[1]+b[1])/2]))continue;edges.push({a,b,l,dx,dy,angle:Math.atan2(dy,dx)});}const out=[];if(h<2.4||!edges.length)return out;const main=edges.reduce((a,b)=>a.l>=b.l?a:b);const floors=Math.min(12,Math.max(1,Math.floor(h/3)));for(const edge of edges){const {a,l,dx,dy,angle}=edge;const cols=Math.min(12,Math.max(1,Math.floor(l/art.spacing)));for(let j=0;j<cols;j++){const t=(j+.5)/cols,point=[a[0]+dx*t,a[1]+dy*t];if(!safe(point))continue;for(let k=0;k<floors;k++){if(out.length>=limit)return out;const door=edge===main&&j===Math.floor(cols/2)&&k===0;const y=door?1:1.5+k*3;const tall=door?2:Math.min(1.25,2*(h-y-.12));if(tall<.4||y+tall/2>h-.06)continue;out.push({point,y,angle,kind:door?'door':'window',width:Math.min(door?1.15:art.window,l/cols*.62),height:tall});}}}return out;}
const DETAIL_PALETTE={data:{roof:0x867eac,window:0x4e6178,door:0x675149,walk:0xd2c9b6,mark:0xfffaf1,trunk:0x785a45,leaf:0x5b8e59,pole:0x59616b,lamp:0xffefb5},color:{roof:0xa76960,window:0x52768b,door:0x77504a,walk:0xd8d1c3,mark:0xfff6c4,trunk:0x836044,leaf:0x6b9e66,pole:0x475363,lamp:0xffe6a1},mono:{roof:0xbababa,window:0x484848,door:0x666666,walk:0xcacaca,mark:0xfafafa,trunk:0x707070,leaf:0xa0a0a0,pole:0x404040,lamp:0xf8f8f8}};

// Partition non-indexed triangle positions into roof and other surfaces, without duplication.
export function roofPartition(pos,h){const roof=[],body=[];for(let i=0;i<pos.length;i+=9){const ys=[pos[i+1],pos[i+4],pos[i+7]];if(ys.every(y=>Math.abs(y)<1e-5))continue;const target=ys.every(y=>Math.abs(y-h)<1e-4)?roof:body;target.push(i/3,i/3+1,i/3+2);}return {roof,body};}
export function unionSurfaces(polys,union,limit=6000){
 if(polys.length<2)return {parts:polys,fallback:false};
 if(polys.length>limit)return {parts:polys,fallback:true};
 try{let batches=polys.map(p=>[p]);while(batches.length>1){const next=[];for(let i=0;i<batches.length;i+=16){const chunk=batches.slice(i,i+16);const merged=chunk.length===1?chunk[0]:union(...chunk);if(!Array.isArray(merged)||!merged.length)throw Error('empty union');next.push(merged);}batches=next;}return {parts:batches[0],fallback:false};}catch(e){return {parts:polys,fallback:true};}
}
export function groupBuildings(parts){const groups=new Map();for(const p of parts){const key=p.kind+'|'+p.h;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p.poly);}return groups;}
// Avoid unnecessary union of completely separated buildings. Touching edges are grouped too.
export function overlapGroups(polys){const boxes=polys.map(p=>{let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const [x,y] of p[0]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return {x0,y0,x1,y1};});const parent=polys.map((_,i)=>i);const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};const sorted=boxes.map((b,i)=>({i,...b})).sort((a,b)=>a.x0-b.x0);for(let j=0;j<sorted.length;j++){const a=sorted[j];for(let k=j+1;k<sorted.length;k++){const b=sorted[k];if(b.x0>a.x1)break;if(b.y0<=a.y1&&b.y1>=a.y0)parent[root(b.i)]=root(a.i);}}const groups=new Map();for(let i=0;i<polys.length;i++){const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(polys[i]);}return [...groups.values()];}
export const SURFACE_Y=Object.freeze({road:.08,mark:.16,walk:.21});
export function depthRange(span){return {near:Math.max(.3,span*.004),far:Math.max(100,span*7)};}
export function exteriorPoint(point,angle,ring,offset=.1){const nx=-Math.sin(angle),ny=Math.cos(angle);const probe=[point[0]+nx*offset,point[1]+ny*offset];return insideRing(probe,ring)?[point[0]-nx*offset,point[1]-ny*offset]:probe;}
// Ground-level collision in local metres [east,north]. Buildings and boundary only.
export function walkingSpace(footprints,width,depth){
 const cells=new Map(),cell=16;
 for(const f of footprints){const ring=f.poly[0];let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;for(const [x,y] of ring){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}for(let x=Math.floor(minX/cell);x<=Math.floor(maxX/cell);x++)for(let y=Math.floor(minY/cell);y<=Math.floor(maxY/cell);y++){const k=x+','+y;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(f);}}
 function clear(p,r=.38){if(!p.every(Number.isFinite)||Math.abs(p[0])+r>width/2||Math.abs(p[1])+r>depth/2)return false;const seen=new Set();for(let x=Math.floor((p[0]-r)/cell);x<=Math.floor((p[0]+r)/cell);x++)for(let y=Math.floor((p[1]-r)/cell);y<=Math.floor((p[1]+r)/cell);y++)for(const f of cells.get(x+','+y)||[]){if(seen.has(f))continue;seen.add(f);if(insidePolygon(p,f.poly)||f.poly.some(ring=>ring.some((a,i)=>distanceToSegment(p,a,ring[(i+1)%ring.length])<=r)))return false;}return true;}
 function move(p,dx,dy,r=.38){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.16));let q=p.slice();for(let i=0;i<steps;i++){const x=dx/steps,y=dy/steps;const both=[q[0]+x,q[1]+y];if(clear(both,r)){q=both;continue;}const a=[q[0]+x,q[1]];if(clear(a,r))q=a;const b=[q[0],q[1]+y];if(clear(b,r))q=b;}return q;}
 function spawn(roads=[]){let best=null,score=Infinity;for(const {a,b} of roads){const p=[(a[0]+b[0])/2,(a[1]+b[1])/2];const d=Math.hypot(...p);if(d<score&&clear(p)){best=p;score=d;}}if(best)return best;if(clear([0,0]))return [0,0];const stride=Math.max(1,Math.max(width,depth)/65);for(let y=-depth/2+.5;y<depth/2;y+=stride)for(let x=-width/2+.5;x<width/2;x+=stride){const p=[x,y],d=Math.hypot(x,y);if(d<score&&clear(p)){best=p;score=d;}}return best;}
 return {clear,move,spawn};
}
export function walkVector(yaw,x,y,speed,dt){const mag=Math.max(1,Math.hypot(x,y));return [(Math.cos(yaw)*x+Math.sin(yaw)*y)*speed*dt/mag,(-Math.sin(yaw)*x+Math.cos(yaw)*y)*speed*dt/mag];}
// Traffic is decorative, not a navigation or real population model.
export const CITY_DENSITY=Object.freeze({low:[6,10],medium:[12,20],high:[20,32]});
// Build finite safe straight runs, splitting at obstacles. Coordinates are [east,north].
export function safeCityRoutes(segments,space,kind){
 const routes=[],radius=kind==='car'?2.1:.45,min=kind==='car'?10:4;
 let budget=18000;
 for(const r of segments){if(budget<=0||routes.length>=500)break;
  const dx=r.b[0]-r.a[0],dy=r.b[1]-r.a[1],len=Math.hypot(dx,dy);
  if(!Number.isFinite(len)||len<min||(kind==='car'&&(r.half<2.4||r.vehicleAllowed===false)))continue;
  const steps=Math.ceil(len/.75),ux=dx/len,uy=dy/len,off=kind==='car'?Math.min(r.half-1.05,r.half*.45):0;
  for(const side of kind==='car'?[1,-1]:[0]){
   let start=null,last=null;
   const commit=()=>{if(start&&last){const length=Math.hypot(last[0]-start[0],last[1]-start[1]);if(length>=min)routes.push({a:start,b:last,length});}start=last=null;};
   for(let i=0;i<=steps;i++){if(--budget<0)break;const t=len*i/steps,p=[r.a[0]+ux*t-uy*off*side,r.a[1]+uy*t+ux*off*side];if(space.clear(p,radius)){if(!start)start=p;last=p;}else commit();}commit();if(budget<=0)break;
  }
 }
 return routes;
}
export function cityPoint(route,t){const f=Math.max(0,Math.min(1,t/route.length));return [route.a[0]+(route.b[0]-route.a[0])*f,route.a[1]+(route.b[1]-route.a[1])*f];}
export function advanceCityAgent(agent,dt,canMove){
 if(!(dt>0))return false;
 let dir=agent.dir,t=agent.t+dir*agent.speed*Math.min(dt,.05);
 if(t>agent.route.length||t<0){dir=-dir;t=Math.max(0,Math.min(agent.route.length,t));}
 const next=cityPoint(agent.route,t);
 if(!canMove(next,agent)){agent.wait=(agent.wait||0)+dt;return false;}
 agent.wait=0;agent.t=t;agent.dir=dir;agent.point=next;return true;
}
function makeCitySimulation(T,scene,space,roads,walks){
 const root=new T.Group();root.visible=false;scene.add(root);
 let style='data',enabled=true,density='low',agents=[],last=0,elapsed=0;
 let routes=null;
 const carColors=[0xb45b63,0x718cb8,0xdfc18c,0x99b8a5,0x667486];
 const shirtColors=[0x7564a9,0x5d8b8e,0xbb826d,0xb5a26b,0x647baf];
 const mat=()=>new T.MeshStandardMaterial({color:0xffffff,roughness:.85});
 function batch(geometry,count){const m=new T.InstancedMesh(geometry,mat(),count);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);return m;}
 const carBody=batch(new T.BoxGeometry(1.7,.62,3.4),20),carTop=batch(new T.BoxGeometry(1.45,.55,1.65),20),wheel=batch(new T.BoxGeometry(.24,.45,.62),80),head=batch(new T.SphereGeometry(.17,8,6),32),torso=batch(new T.BoxGeometry(.39,.59,.24),32),legs=batch(new T.BoxGeometry(.15,.52,.18),64);
 const dummy=new T.Object3D(),col=new T.Color();
 function draw(mesh,i,a,x,y,z,color,angle=0){const yaw=Math.atan2(a.route.b[0]-a.route.a[0],-(a.route.b[1]-a.route.a[1]))+(a.dir<0?Math.PI:0);dummy.position.set(a.point[0]+x*Math.cos(yaw)+z*Math.sin(yaw),y,-a.point[1]-x*Math.sin(yaw)+z*Math.cos(yaw));dummy.rotation.set(angle,yaw,0,'YXZ');dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,col.setHex(style==='mono'?(color===0x30333b?0x303030:0xaaaaaa):color));}
 function render(){let c=0,p=0;for(const a of agents){if(a.kind==='car'){draw(carBody,c,a,0,.56,0,carColors[a.id%carColors.length]);draw(carTop,c,a,0,1.05,-.15,0x5b7186);let j=0;for(const x of [-.84,.84])for(const z of [-1.02,1.02])draw(wheel,c*4+j++,a,x,.31,z,0x30333b);c++;}else{draw(head,p,a,0,1.56,0,0xe6ba98);draw(torso,p,a,0,1.05,0,shirtColors[a.id%shirtColors.length]);const swing=a.moving?Math.sin(elapsed*9+a.id)*.42:0;draw(legs,p*2,a,-.11,.49,0,0x30333b,swing);draw(legs,p*2+1,a,.11,.49,0,0x30333b,-swing);p++;}}
 for(const [mesh,count] of [[carBody,c],[carTop,c],[wheel,c*4],[head,p],[torso,p],[legs,p*2]]){mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}}
 function separated(point,a){return agents.every(b=>b===a||Math.hypot(point[0]-b.point[0],point[1]-b.point[1])> (a.kind==='car'?2.2:.48)+(b.kind==='car'?2.2:.48));}
 function rebuild(){agents=[];const [nc,np]=CITY_DENSITY[density];if(!root.visible){render();return;}
  if(!routes)routes={car:safeCityRoutes(roads,space,'car'),person:safeCityRoutes(walks,space,'person')};
  for(const [kind,target] of [['car',nc],['person',np]]){const list=routes[kind],used=new Set();let count=0;for(let i=0;i<list.length&&count<target;i++){const j=(i+Math.floor(list.length*.27))%list.length;if(used.has(j))continue;const route=list[j];const t=route.length*(.3+.13*(i%4));const a={kind,id:agents.length,route,t,dir:i%2?1:-1,speed:kind==='car'?4.5+(i%4)*.7:1.1+(i%3)*.15,point:cityPoint(route,t),moving:false};if(!separated(a.point,a))continue;used.add(j);agents.push(a);count++;}}
  render();}
 function configure(on,level,mode){if(!Object.hasOwn(CITY_DENSITY,level))return;const was=root.visible,changed=density!==level;enabled=Boolean(on);density=level;style=mode;root.visible=enabled&&style!=='data';if(changed||was!==root.visible)rebuild();else if(root.visible)render();last=0;}
 function tick(now){if(!root.visible)return;const dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0;last=now;elapsed+=dt;if(!dt)return;for(const a of agents){a.moving=advanceCityAgent(a,dt,(p,b)=>space.clear(p,b.kind==='car'?2.1:.45)&&separated(p,b));}render();}
 return {configure,tick,pause(){last=0;},get summary(){if(!root.visible)return 'เมืองจำลองปิด';return `จำลองรถ ${agents.filter(a=>a.kind==='car').length} / คน ${agents.filter(a=>a.kind==='person').length} · จำนวนขึ้นกับเส้นทางที่ปลอดภัย`;}};
}

let deps;
function libraries(){return deps||(deps=Promise.all([import('three'),import('three/addons/controls/OrbitControls.js'),import('three/addons/utils/BufferGeometryUtils.js'),import('https://esm.sh/polygon-clipping@0.15.7')]).catch(e=>{deps=null;throw Error('โหลดไลบรารี 3D ไม่สำเร็จ: '+e.message);}));}
export async function createWorld(host,data){
 const [T,{OrbitControls},{mergeGeometries},polyModule]=await libraries();const polygon=polyModule.default||polyModule;const {width,depth,project,clip}=makeProjection(data.bbox);const span=Math.max(width,depth);const district=districtProfile(data.features,width,depth),districtArt=DISTRICT_ART[district.kind];if(data.features.length>3500)throw Error('ข้อมูลมากกว่า 3,500 ชิ้น กรุณาเลือกพื้นที่เล็กลงเพื่อทดสอบบน iPad');
 let vertexCount=0;function countCoordinates(a){if(!Array.isArray(a))return;if(typeof a[0]==='number'){vertexCount++;return;}for(const child of a)countCoordinates(child);}for(const f of data.features)countCoordinates(f.geometry?.coordinates);if(vertexCount>60000)throw Error('รายละเอียดรูปทรงมากเกิน 60,000 จุด กรุณาเลือกพื้นที่เล็กลง');
 const scene=new T.Scene();scene.background=new T.Color(0xe5e8f3);const range=depthRange(span);const camera=new T.PerspectiveCamera(48,1,range.near,range.far);let renderer,controls,observer,explorer=null,simulation=null,raf=0,active=false,disposed=false;const buckets={actual:[],levels:[],estimated:[],road:[],roof_actual:[],roof_levels:[],roof_estimated:[]};let buildings=0,roads=0,skipped=0,actual=0,levels=0,estimated=0;
 const mats={actual:new T.MeshStandardMaterial({color:0xa29dcf,roughness:.85}),levels:new T.MeshStandardMaterial({color:0xc0b3df,roughness:.9}),estimated:new T.MeshStandardMaterial({color:0xe9dbc6,roughness:.9}),road:new T.MeshStandardMaterial({color:0x777b8b,roughness:1,side:T.DoubleSide})};
 const meshes={}, edgeParts=[];const roofMaterial=new T.MeshStandardMaterial({color:DETAIL_PALETTE.color.roof,roughness:.9});let outlines=null,gradient=null,mode='data',inkEnabled=true,ground,border,hemi,sun;const styleMaterials={data:mats};
 const natureGroup=new T.Group();scene.add(natureGroup);let natureEnabled=true;const naturePolys={water:[],forest:[],park:[],farm:[]},natureStats={water:0,forest:0,park:0,farm:0},natureMeshes={},waterBlocks=[];let natureSkipped=0;const naturePalette={color:{water:0x67b8d9,forest:0x558b58,park:0x9dc781,farm:0xcfb77d},mono:{water:0x8b8b8b,forest:0x666666,park:0xb5b5b5,farm:0xc8c8c8}};
 function setNature(on){natureEnabled=Boolean(on);natureGroup.visible=natureEnabled;}
 function tintNature(){for(const [k,m] of Object.entries(natureMeshes))m.material.color.setHex(naturePalette[mode==='mono'?'mono':'color'][k]);}
 const detailGroup=new T.Group();scene.add(detailGroup);const detailBuckets=Object.fromEntries(Object.keys(DETAIL_PALETTE.data).map(k=>[k,[]]));const detailMeshes={};let detailEnabled=true,detailCount=0,detailLimited=false,detailError=false;const detailStats={window:0,door:0,roof:0,walk:0,mark:0,tree:0,lamp:0};const footprints=[],roadSegments=[],walkSegments=[],lampPositions=[],buildingParts=[],roadPolys=[];let unionFallbacks=0,roadMarkings=true;let atmosphere="day",cloudsEnabled=true,cloudGroup=null,cloudMaterial=null;const localLights=[];const architectureGroup=new T.Group();architectureGroup.visible=false;scene.add(architectureGroup);let architectureStyle='auto',architectureBuilt=null,architectureError=false,architectureLimited=false,architectureStats={gable:0,hip:0,step:0,balcony:0,awning:0,shop:0};

 function buildStyle(which){if(styleMaterials[which])return styleMaterials[which];const p=styleSpec(which);if(!gradient){gradient=new T.DataTexture(new Uint8Array([72,153,255]),3,1,T.RedFormat);gradient.minFilter=T.NearestFilter;gradient.magFilter=T.NearestFilter;gradient.generateMipmaps=false;gradient.needsUpdate=true;}const result={};for(const k of ['actual','levels','estimated','road','ground'])result[k]=new T.MeshToonMaterial({color:which==='color'&&['actual','levels','estimated'].includes(k)?0xffffff:p[k],vertexColors:which==='color'&&['actual','levels','estimated'].includes(k),gradientMap:gradient,side:k==='road'?T.DoubleSide:T.FrontSide});styleMaterials[which]=result;return result;}
 function applyStyle(which,ink=inkEnabled){const p=styleSpec(which);if(disposed)return;const set=buildStyle(which);mode=which;tintNature();inkEnabled=Boolean(ink);for(const [k,mesh] of Object.entries(meshes))if(!k.startsWith('roof_'))mesh.material=set[k];refreshRoofs();ground.material=set.ground;scene.background.setHex(p.sky);border.material.color.setHex(p.ink);if(outlines){outlines.material.color.setHex(p.ink);outlines.visible=p.toon&&inkEnabled;}for(const [k,m] of Object.entries(detailMeshes))m.material.color.setHex(DETAIL_PALETTE[which][k]);detailGroup.visible=detailEnabled&&which!=='data'&&!detailError;refreshAtmosphere();}
 function setRoadMarkings(on){roadMarkings=Boolean(on);if(detailMeshes.mark)detailMeshes.mark.visible=roadMarkings;}
 function refreshAtmosphere(){const a=atmosphereSpec(mode,atmosphere),decor=detailEnabled&&mode!=='data'&&!detailError;scene.background.setHex(a.sky);hemi.color.setHex(a.hemi);hemi.groundColor.setHex(a.groundLight);hemi.intensity=a.ambient;sun.color.setHex(a.sun);sun.intensity=a.power;sun.position.set(...a.direction.map(v=>v*span));if(cloudGroup){cloudGroup.visible=mode!=='data'&&cloudsEnabled;cloudMaterial.color.setHex(a.cloud);}for(const [key,color,glow] of [['window',a.window,a.windowGlow],['lamp',a.lamp,a.lampGlow]]){const m=detailMeshes[key]?.material;if(m){m.color.setHex(decor&&glow>0?color:DETAIL_PALETTE[mode][key]);m.emissive.setHex(color);m.emissiveIntensity=decor?glow:0;}}for(const l of localLights){l.color.setHex(a.lamp||0xffffff);l.intensity=decor?a.localPower:0;l.visible=decor&&a.localPower>0;}}
 function setAtmosphere(time,clouds=cloudsEnabled){atmosphereSpec(mode,time);atmosphere=time;cloudsEnabled=Boolean(clouds);refreshAtmosphere();}
 function makeAtmosphere(){cloudGroup=new T.Group();cloudMaterial=new T.MeshBasicMaterial({color:0xffffff});const shape=new T.SphereGeometry(1,10,7);for(const c of cloudLayout(span)){for(let j=0;j<4;j++){const m=new T.Mesh(shape,cloudMaterial);m.position.set(c.x+(j-1.5)*c.scale*.75,c.y+Math.sin(j*1.8)*c.scale*.16,c.z+Math.cos(j*1.3)*c.scale*.28);m.scale.set(c.scale*(1+.12*(j%2)),c.scale*(.36+.09*(j%2)),c.scale*.62);cloudGroup.add(m);}}cloudGroup.visible=false;scene.add(cloudGroup);for(const p of chooseLampLights(lampPositions)){const light=new T.PointLight(0xffdb9c,0,14,2);light.position.set(p[0],4.15,-p[1]);light.visible=false;scene.add(light);localLights.push(light);}}
 function refreshRoofs(){roofMaterial.color.setHex(mode==='color'?0xffffff:DETAIL_PALETTE[mode].roof);if(roofMaterial.vertexColors!==(mode==='color')){roofMaterial.vertexColors=mode==='color';roofMaterial.needsUpdate=true;}const set=buildStyle(mode);for(const [k,mesh] of Object.entries(meshes))if(k.startsWith('roof_'))mesh.material=detailEnabled&&mode!=='data'&&!detailError?roofMaterial:set[k.slice(5)];}
 function shapeOf(rings){const shape=new T.Shape();rings.forEach((ring,i)=>{const path=i===0?shape:new T.Path();ring.forEach((p,j)=>j===0?path.moveTo(...p):path.lineTo(...p));path.closePath();if(i)shape.holes.push(path);});return shape;}
 function subsetGeometry(g,indices){const out=new T.BufferGeometry();for(const [name,attr] of Object.entries(g.attributes)){const a=new Float32Array(indices.length*attr.itemSize);for(let i=0;i<indices.length;i++){const from=indices[i]*attr.itemSize;for(let k=0;k<attr.itemSize;k++)a[i*attr.itemSize+k]=attr.array[from+k];}out.setAttribute(name,new T.BufferAttribute(a,attr.itemSize));}return out;}
 function tint(g,hex){const c=new T.Color(hex),n=g.getAttribute('position').count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}g.setAttribute('color',new T.BufferAttribute(a,3));return g;}
 function addPolygon(poly,h,kind){const art=buildingArt(district.kind,poly[0][0][0],poly[0][0][1]);const shape=shapeOf(poly);let g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,steps:1});g.rotateX(-Math.PI/2);if(g.index){const plain=g.toNonIndexed();g.dispose();g=plain;}if(g.getAttribute('position').count){const {roof,body}=roofPartition(g.getAttribute('position').array,h);if(body.length)buckets[kind].push(tint(subsetGeometry(g,body),art.wallColor));if(roof.length)buckets['roof_'+kind].push(tint(subsetGeometry(g,roof),art.roofColor));const eg=new T.EdgesGeometry(g,25),ep=eg.getAttribute('position').array,kept=[];for(let i=0;i<ep.length;i+=6){if(Math.abs(ep[i+1])<1e-5&&Math.abs(ep[i+4])<1e-5)continue;kept.push(...ep.subarray(i,i+6));}eg.dispose();if(kept.length)edgeParts.push(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(kept,3)));footprints.push({poly,h,roof:roof.length>0});g.dispose();return true;}g.dispose();return false;}
 function validRing(r){return Array.isArray(r)&&r.length>=4&&r.every(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]));}
 function addRoadSegment(a,b,half,vehicleAllowed=true){const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<.01)return false;const x=-dy/len*half,y=dx/len*half;const ring=[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y],[a[0]+x,a[1]+y]];let any=false;for(const part of polygon.intersection([ring],clip)){roadPolys.push(part);any=true;}if(any)roadSegments.push({a,b,half,vehicleAllowed});return any;}
 
 function addDetail(k,g){if(detailCount>=3200){detailLimited=true;g.dispose();return false;}detailBuckets[k].push(g);detailCount++;return true;}
 function boxDetail(k,p,y,w,h,d,angle=0){const g=new T.BoxGeometry(w,h,d);g.rotateY(angle);g.translate(p[0],y,-p[1]);return addDetail(k,g);}
 function within(p,r=0){return Math.abs(p[0])+r<width/2&&Math.abs(p[1])+r<depth/2;}
 // Conservative collision checks; cap candidate work independently of base geometry.
 const index=new Map(), cell=20;
 function indexBox(minX,minY,maxX,maxY,item){for(let x=Math.floor(minX/cell);x<=Math.floor(maxX/cell);x++)for(let y=Math.floor(minY/cell);y<=Math.floor(maxY/cell);y++){const k=x+','+y;if(!index.has(k))index.set(k,[]);index.get(k).push(item);}}
 function nearby(p,r){const found=new Set();for(let x=Math.floor((p[0]-r)/cell);x<=Math.floor((p[0]+r)/cell);x++)for(let y=Math.floor((p[1]-r)/cell);y<=Math.floor((p[1]+r)/cell);y++)for(const item of index.get(x+','+y)||[])found.add(item);return found;}
 function free(p,r,ignore=null){if(!within(p,r))return false;for(const item of nearby(p,r)){if(item===ignore)continue;if(item.poly){if(insidePolygon(p,item.poly)||item.poly.some(ring=>ring.slice(1).some((b,i)=>distanceToSegment(p,ring[i],b)<r)))return false;}else if(distanceToSegment(p,item.a,item.b)<item.half+r)return false;}return true;}
 function clearArchitecture(){for(const o of [...architectureGroup.children]){architectureGroup.remove(o);o.geometry.dispose();o.material.dispose();}architectureBuilt=null;architectureStats={gable:0,hip:0,step:0,balcony:0,awning:0,shop:0};architectureLimited=false;}
 function refreshArchitecture(){
  const show=detailEnabled&&mode!=='data'&&!detailError&&architectureStyle!=='classic';architectureGroup.visible=false;if(!show)return;
  if(architectureBuilt!==architectureStyle){clearArchitecture();architectureError=false;const groups=new Map();let total=0;
   const add=(key,g)=>{if(total>=360){architectureLimited=true;g.dispose();return false;}const plain=g.index?g.toNonIndexed():g;if(plain!==g)g.dispose();plain.clearGroups();if(!groups.has(key))groups.set(key,[]);groups.get(key).push(plain);total++;return true;};
   const box=(key,p,y,w,h,d,angle)=>{const g=new T.BoxGeometry(w,h,d);g.rotateY(angle);g.translate(p[0],y,-p[1]);return add(key,g);};
   const isolated=f=>{for(const p of f.poly[0])if(!within(p,.12))return false;const ring=f.poly[0],xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]),c=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2],r=Math.hypot(Math.max(...xs)-c[0],Math.max(...ys)-c[1])+.2;for(const other of nearby(c,r)){if(other===f||!other.poly)continue;if(polygon.intersection(f.poly,other.poly).length)return false;if(ring.some(p=>other.poly.some(rr=>rr.slice(1).some((b,i)=>distanceToSegment(p,rr[i],b)<.08)))||other.poly[0].some(p=>ring.slice(1).some((b,i)=>distanceToSegment(p,ring[i],b)<.08)))return false;}return true;};
   try{let seen=0;for(const f of footprints){if(++seen>140||total>=350){architectureLimited=true;break;}const r=f.poly[0],choice=architectureChoice(architectureStyle,district.kind,...r[0],f.h);const rect=rectangleRoof(f.poly);
    if(rect&&f.roof&&choice.roof!=='none'&&isolated(f)){
     if(choice.roof==='step'){const [a,b,c,d]=rect.corners,center=[(a[0]+c[0])/2,(a[1]+c[1])/2],angle=Math.atan2(b[1]-a[1],b[0]-a[0]);if(box('step',center,f.h+.29,rect.length*.45,.64,rect.width*.5,angle))architectureStats.step++;}
     else{const pos=roofTriangles(rect,f.h,choice.roof);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();if(add('roof',geo))architectureStats[choice.roof]++;}
    }
    // Select a facade with clearance; attachments are raised above the walking surface.
    if(f.h<3.2||choice.facade==='none')continue;const edges=r.slice(1).map((b,i)=>({a:r[i],b,l:Math.hypot(b[0]-r[i][0],b[1]-r[i][1])})).filter(e=>e.l>=4).sort((a,b)=>b.l-a.l);
    for(const {a,b,l} of edges){const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],w=Math.min(3.2,l*.52),p=exteriorPoint(mid,angle,r,.62),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;if(![0,-w/2,w/2].every(t=>free([p[0]+ux*t,p[1]+uy*t],.52,f)))continue;
     if(choice.facade==='balcony'&&f.h>=5){if(box('balcony',p,3.3,w,.16,1.12,angle)){const rail=exteriorPoint(mid,angle,r,1.15);box('rail',rail,3.8,w,.76,.08,angle);architectureStats.balcony++;}}
     else if(choice.facade==='awning'){if(box('awning',p,2.65,w,.16,1.15,angle))architectureStats.awning++;}
     else if(choice.facade==='shop'){const panel=exteriorPoint(mid,angle,r,.23);if(box('sign',panel,2.67,w,.37,.11,angle)){box('awning',p,2.42,w,.12,1.1,angle);architectureStats.shop++;}}
     break;
    }
   }
   for(const [key,geos] of groups){const g=mergeGeometries(geos,false);if(!g)throw Error('architecture merge');const m=new T.MeshStandardMaterial({roughness:.9,side:key==='roof'?T.DoubleSide:T.FrontSide});const mesh=new T.Mesh(g,m);mesh.userData.archKey=key;architectureGroup.add(mesh);}architectureBuilt=architectureStyle;
   }catch(e){clearArchitecture();architectureError=true;architectureBuilt=architectureStyle;console.warn('Optional architecture:',e);}finally{for(const geos of groups.values())geos.forEach(g=>g.dispose());}
  }
  const japanese=architectureStyle==='japanese';const palette=mode==='mono'?{roof:0x666666,step:0xbcbcbc,balcony:0xbdbdbd,rail:0x555555,awning:0x777777,sign:0xaaaaaa}:{roof:japanese?0x49556b:0x78524b,step:0xb1bccb,balcony:0xd2c4b0,rail:0x556477,awning:japanese?0x8c5448:0x456d83,sign:0xd8a16a};for(const o of architectureGroup.children)o.material.color.setHex(palette[o.userData.archKey]);architectureGroup.visible=!architectureError;
 }
 function setArchitecture(which){if(!Object.hasOwn(ARCH_STYLES,which))return;architectureStyle=which;refreshArchitecture();}
 function makeDetails(){
  for(const f of [...footprints,...waterBlocks]){const xs=f.poly[0].map(p=>p[0]),ys=f.poly[0].map(p=>p[1]);indexBox(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),f);}
  for(const r of roadSegments){indexBox(Math.min(r.a[0],r.b[0])-r.half,Math.min(r.a[1],r.b[1])-r.half,Math.max(r.a[0],r.b[0])+r.half,Math.max(r.a[1],r.b[1])+r.half,r);}
  detailStats.roof=footprints.filter(f=>f.roof).length;for(const f of footprints){if(detailCount>=2000){detailLimited=true;break;}
   for(const d of facadePlan(f.poly[0],f.h,width,depth,Math.min(72,2000-detailCount),districtArt)){if(boxDetail(d.kind,exteriorPoint(d.point,d.angle,f.poly[0],.16),d.y,d.width,d.height,.08,d.angle))detailStats[d.kind]++;}
  }
  const placed=[];let samples=0;
  for(const r of roadSegments){if(detailCount>=2800||samples>=1800){detailLimited=true;break;}const dx=r.b[0]-r.a[0],dy=r.b[1]-r.a[1],len=Math.hypot(dx,dy);if(r.half<2||len<5)continue;const angle=Math.atan2(dy,dx),ux=dx/len,uy=dy/len,nx=-uy,ny=ux;
   for(let t=2.5;t<len-2.5;t+=5){if(++samples>1800||detailCount>=2800){detailLimited=true;break;}const mid=[r.a[0]+ux*t,r.a[1]+uy*t];const along=(p,a)=>[p[0]+ux*a,p[1]+uy*a];
    if(free(mid,.7,r)&&free(along(mid,-1.1),.2,r)&&free(along(mid,1.1),.2,r)&&boxDetail('mark',mid,SURFACE_Y.mark,2,.018,.13,angle))detailStats.mark++;
    for(const side of [-1,1]){const p=[mid[0]+nx*(r.half+.8)*side,mid[1]+ny*(r.half+.8)*side];if(![-2,-1,0,1,2].every(a=>free(along(p,a),.65,r)))continue;if(boxDetail('walk',p,SURFACE_Y.walk-.08,4.98,.16,1.35,angle)){detailStats.walk++;walkSegments.push({a:along(p,-2.4),b:along(p,2.4),half:.675});}
     const lp=[p[0]+nx*.25*side,p[1]+ny*.25*side];if(detailStats.lamp<districtArt.lamp&&free(lp,.35,r)&&!placed.some(q=>Math.hypot(q[0]-lp[0],q[1]-lp[1])<17)){if(boxDetail('pole',lp,2.2,.12,4.4,.12)&&boxDetail('lamp',lp,4.45,.65,.23,.36,angle)){detailStats.lamp++;placed.push(lp);lampPositions.push(lp);}}
    }
   }
  }
  // Decorative trees are sampled on vacant ground, not sourced vegetation.
  const stride=Math.max(13,Math.sqrt(width*depth/350));let tries=0;for(let y=-depth/2+stride/2;y<depth/2;y+=stride){for(let x=-width/2+stride/2;x<width/2;x+=stride){if(++tries>500||detailStats.tree>=districtArt.tree||detailCount>=3198)break;const p=[x+Math.sin(x*1.7+y)*stride*.16,y+Math.cos(y*1.3-x)*stride*.16];if(!free(p,2.2)||placed.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<3))continue;const trunk=new T.CylinderGeometry(.16,.24,2.2,6);trunk.translate(p[0],1.1,-p[1]);const crown=new T.IcosahedronGeometry(1.5,0);crown.scale(1,1.23,1);crown.translate(p[0],3,-p[1]);if(addDetail('trunk',trunk)&&addDetail('leaf',crown))detailStats.tree++;}if(tries>500||detailStats.tree>=districtArt.tree||detailCount>=3198)break;}
  for(const [k,geos] of Object.entries(detailBuckets)){if(!geos.length)continue;const plain=geos.map(g=>{g.clearGroups();return g.index?g.toNonIndexed():g;});try{const merged=mergeGeometries(plain,false);if(!merged)throw Error('detail merge');const mesh=new T.Mesh(merged,new T.MeshStandardMaterial({color:DETAIL_PALETTE.data[k],roughness:.9,side:k==='roof'?T.DoubleSide:T.FrontSide}));detailMeshes[k]=mesh;detailGroup.add(mesh);}finally{plain.forEach(g=>g.dispose());geos.forEach(g=>g.dispose());detailBuckets[k]=[];}}
 }
 function setDetails(on){detailEnabled=Boolean(on);detailGroup.visible=detailEnabled&&mode!=='data'&&!detailError;refreshRoofs();refreshAtmosphere();refreshArchitecture();}
 function release(){if(disposed)return;explorer?.dispose();disposed=true;active=false;cancelAnimationFrame(raf);observer?.disconnect();controls?.dispose();scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of (Array.isArray(o.material)?o.material:[o.material]))m.dispose();}});Object.values(buckets).flat().forEach(g=>g.dispose());Object.values(detailBuckets).flat().forEach(g=>g.dispose());Object.values(styleMaterials).forEach(set=>Object.values(set).forEach(m=>m.dispose()));edgeParts.forEach(g=>g.dispose());gradient?.dispose();roofMaterial.dispose();if(renderer){renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}}
 try{
 for(const f of data.features){let any=false;try{const p=f.properties||{},g=f.geometry;if(p.mangaKind==='building'){const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];const h=heightOf(p);for(const rings of polys){if(!rings.length||!rings.every(validRing))continue;const projected=rings.map(r=>r.map(project));for(const part of polygon.intersection(projected,clip)){buildingParts.push({poly:part,h:h.height,kind:h.kind});any=true;}}if(any){buildings++;if(h.kind==='actual')actual++;else if(h.kind==='levels')levels++;else estimated++;}}
 else if(Object.hasOwn(naturePolys,p.mangaKind)){const k=p.mangaKind,polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];for(const rings of polys){if(!rings.length||!rings.every(validRing))continue;for(const part of polygon.intersection(rings.map(r=>r.map(project)),clip)){naturePolys[k].push(part);any=true;}}if(k==='water'&&/LineString/.test(g.type)){const lines=g.type==='LineString'?[g.coordinates]:g.coordinates;const raw=Number(p.width),half=Number.isFinite(raw)&&raw>0&&raw<=100?raw/2:1.5;for(const line of lines)for(let i=1;i<line.length;i++){const a=project(line[i-1]),b=project(line[i]),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!Number.isFinite(len)||len<.01)continue;const x=-dy/len*half,y=dx/len*half;const ring=[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y],[a[0]+x,a[1]+y]];for(const part of polygon.intersection([ring],clip)){naturePolys[k].push(part);any=true;}}}if(any)natureStats[k]++;else natureSkipped++;}
 else if(p.mangaKind==='road'){const lines=g.type==='LineString'?[g.coordinates]:g.type==='MultiLineString'?g.coordinates:[];const half=roadWidth(p)/2;for(const line of lines){if(!Array.isArray(line))continue;for(let i=1;i<line.length;i++){const a0=line[i-1],b0=line[i];if(![a0,b0].every(q=>Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1])))continue;const seg=clipSegment(project(a0),project(b0),width+2*half,depth+2*half);if(seg)any=addRoadSegment(...seg,half,!['footway','path','cycleway','steps','pedestrian','bridleway','track'].includes(p.class||p.highway||p.subclass||''))||any;}}if(any)roads++;}if(!any)skipped++;}catch(e){skipped++;} }
 if(!buildings&&!roads&&!Object.values(natureStats).some(Boolean))throw Error('ไม่มีรูปทรงที่สร้างได้ภายในกรอบ');
 // Preserve original geographic counts; clean only the rendered shapes. Equal-height, same-class overlapping footprints share one solid.
 for(const [key,polys] of groupBuildings(buildingParts)){const [kind,h]=key.split('|');for(const group of overlapGroups(polys)){const result=unionSurfaces(group,polygon.union,1000);if(result.fallback)unionFallbacks++;for(const part of result.parts)addPolygon(part,Number(h),kind);}}
 // Road segments still feed walking and decoration; only their visible surface is dissolved.
 const roadResult=unionSurfaces(roadPolys,polygon.union);if(roadResult.fallback)unionFallbacks++;for(const part of roadResult.parts){const g=new T.ShapeGeometry(shapeOf(part));g.rotateX(-Math.PI/2);g.translate(0,SURFACE_Y.road,0);buckets.road.push(g);}

 // Natural overlays below roads; distinct heights avoid coplanar flicker. No elevation data is invented.
 for(const [i,k] of ['farm','park','forest','water'].entries()){if(!naturePolys[k].length)continue;try{const result=unionSurfaces(naturePolys[k],polygon.union);if(result.fallback){natureSkipped++;continue;}const geos=[];for(const part of result.parts){const g=new T.ShapeGeometry(shapeOf(part));g.rotateX(-Math.PI/2);g.translate(0,.012+i*.014,0);geos.push(g); }const plain=geos.map(g=>g.index?g.toNonIndexed():g);try{const merged=mergeGeometries(plain,false);if(!merged)throw Error('nature merge');const mesh=new T.Mesh(merged,new T.MeshStandardMaterial({color:naturePalette.color[k],roughness:k==='water'?.65:1,side:T.DoubleSide}));natureMeshes[k]=mesh;natureGroup.add(mesh);if(k==='water')for(const part of result.parts)waterBlocks.push({poly:part,h:0});}finally{plain.forEach(g=>g.dispose());geos.forEach(g=>g.dispose());}}catch(e){natureSkipped++;console.warn('Optional nature:',e);}}
 try{makeDetails();} catch(e){detailError=true;detailGroup.visible=false;Object.values(detailBuckets).flat().forEach(g=>g.dispose());for(const k of Object.keys(detailBuckets))detailBuckets[k]=[];console.warn('Optional environment details:',e);}detailGroup.visible=false;
 for(const [key,geos] of Object.entries(buckets)){if(!geos.length)continue;const plain=geos.map(g=>{g.clearGroups();return g.index?g.toNonIndexed():g;});const merged=mergeGeometries(plain,false);if(!merged)throw Error('รวมรูปทรง 3D ไม่สำเร็จ');const mesh=new T.Mesh(merged,mats[key.startsWith('roof_')?key.slice(5):key]);meshes[key]=mesh;scene.add(mesh);for(const g of plain)g.dispose();for(const g of geos)g.dispose();buckets[key]=[];}
 if(edgeParts.length){const edgeGeometry=mergeGeometries(edgeParts,false);if(edgeGeometry){outlines=new T.LineSegments(edgeGeometry,new T.LineBasicMaterial({color:0x273042}));outlines.visible=false;scene.add(outlines);}edgeParts.forEach(g=>g.dispose());edgeParts.length=0;}
 mats.ground=new T.MeshStandardMaterial({color:0xb9c6ad,roughness:1});ground=new T.Mesh(new T.BoxGeometry(width,.5,depth),mats.ground);ground.position.y=-.25;scene.add(ground);border=new T.LineLoop(new T.BufferGeometry().setFromPoints([[-width/2,0,-depth/2],[width/2,0,-depth/2],[width/2,0,depth/2],[-width/2,0,depth/2]].map(v=>new T.Vector3(v[0],.06,v[2]))),new T.LineBasicMaterial({color:0x6551ad}));scene.add(border);
 hemi=new T.HemisphereLight(0xffffff,0x8a8895,2);scene.add(hemi);sun=new T.DirectionalLight(0xfff4e5,2);sun.position.set(-span,span*2,span);scene.add(sun);makeAtmosphere();
 renderer=new T.WebGLRenderer({antialias:true,alpha:false,logarithmicDepthBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));host.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-label','โมเดลเมืองสามมิติ');controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.15;controls.maxPolarAngle=Math.PI/2-.03;controls.minDistance=Math.max(3,span*.025);controls.maxDistance=Math.max(200,span*5);controls.touches.ONE=T.TOUCH.ROTATE;controls.touches.TWO=T.TOUCH.DOLLY_PAN;
 function reset(top=false){explorer?.exit();controls.target.set(0,0,0);if(top)camera.position.set(0,span*1.7,.01);else camera.position.set(span*.85,span*.95,span*1.15);controls.update();}
 function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);if(active)renderer.render(scene,camera);}
 function frame(now){if(!active||disposed)return;if(explorer?.mode!=='orbit'&&explorer)explorer.tick(now);else controls.update();simulation?.tick(now);renderer.render(scene,camera);raf=requestAnimationFrame(frame);}
 observer=new ResizeObserver(resize);observer.observe(host);reset();
 const space=walkingSpace([...footprints,...waterBlocks],width,depth);explorer=makeExplorer(T,scene,camera,controls,renderer.domElement,host,space,roadSegments,range,reset);
 simulation=makeCitySimulation(T,scene,space,roadSegments,detailError?[]:walkSegments);
 const summary=`${data.source} · โมเดลอาคาร/ชิ้น ${buildings} | ทาง ${roads} · สูงตามข้อมูล ${actual} · คำนวณจากชั้น ${levels} · สมมติ 6 ม. ${estimated} · ข้าม ${skipped} รายการ · ถนนใช้ความกว้างประมาณ · ${unionFallbacks?`รวมพื้นผิวไม่ครบ ${unionFallbacks} กลุ่ม (ใช้รูปเดิม)`:'รวมพื้นผิวซ้อนแล้ว'} · ลากนิ้วเดียวหมุน / สองนิ้วซูมและเลื่อน`;
 return {get district(){return district;},get summary(){return summary+` · ธรรมชาติ: น้ำ ${natureStats.water} ป่า ${natureStats.forest} สวน/หญ้า ${natureStats.park} เกษตร ${natureStats.farm}${natureEnabled?'':' (ซ่อน)'}${natureSkipped?' · ข้ามรูปทรงธรรมชาติบางส่วน':''} · พื้นราบ / ยังไม่มีระดับสูงจริง`+' · '+STYLE_NAMES[mode]+(mode==='data'?' (ม่วง = ข้อมูลความสูง, ม่วงอ่อน = จำนวนชั้น, ครีม = สมมติ)':(inkEnabled?' · เส้นหมึกเปิด':' · เส้นหมึกปิด'))+(detailError?' · รายละเอียดเสริมสร้างไม่สำเร็จ':mode==='data'||!detailEnabled?' · รายละเอียดจำลองซ่อนอยู่':` · จำลอง: หน้าต่าง ${detailStats.window} ประตู ${detailStats.door} หลังคา ${detailStats.roof} ทางเท้า ${detailStats.walk} ช่วง เส้นถนน ${detailStats.mark}${roadMarkings?'':' (ซ่อน)'} ต้นไม้ ${detailStats.tree} เสาไฟ ${detailStats.lamp}${detailLimited?' · จำกัดจำนวนเพื่อประสิทธิภาพ':''}`)+(mode==='data'?' · แสงมาตรฐาน':` · ${ATMOSPHERE_NAMES[atmosphere]} · เมฆ${cloudsEnabled?'เปิด':'ปิด'}`)+' · '+simulation.summary+' · รูปแบบจำลอง: '+district.label+' ('+district.reason+')'+(mode==='data'||!detailEnabled?'':` · สถาปัตย์ ${ARCH_STYLES[architectureStyle]}${architectureError?' (สร้างไม่สำเร็จ ใช้แบบเดิม)':architectureStyle==='classic'?'':` · จั่ว ${architectureStats.gable} ปั้นหยา ${architectureStats.hip} ดาดฟ้ายกชั้น ${architectureStats.step} ระเบียง ${architectureStats.balcony} กันสาด ${architectureStats.awning} หน้าร้าน ${architectureStats.shop}${architectureLimited?' · จำกัดรายละเอียด':''}`}`);},setNature,setArchitecture,setSimulation:(on,level)=>simulation.configure(on,level,mode),setStyle:applyStyle,setDetails,setAtmosphere,setRoadMarkings,explore:(m)=>explorer.enter(m),respawn:()=>explorer.respawn(),get walkMode(){return explorer.mode;},reset:()=>reset(),top:()=>reset(true),resume(){if(disposed||active)return;active=true;resize();raf=requestAnimationFrame(frame);},pause(){explorer?.exit();simulation?.pause();active=false;cancelAnimationFrame(raf);},dispose:release};
 }catch(e){release();throw e;}
}

function makeExplorer(T,scene,camera,controls,canvas,host,space,roads,range,reset){
 let mode='orbit',position=null,yaw=0,pitch=0,last=0,joy=[0,0],joyId=null,lookId=null,lookXY=[0,0],walking=0;const keys=new Set();const handlers=[];
 const rig=new T.Group(),body=new T.Group();rig.add(body);scene.add(rig);rig.visible=false;
 const coat=new T.MeshStandardMaterial({color:0x6551ad,roughness:.85}),skin=new T.MeshStandardMaterial({color:0xf1c6a3}),hair=new T.MeshStandardMaterial({color:0x302c42}),pants=new T.MeshStandardMaterial({color:0x343b52});
 function part(g,m,x,y,z,parent=body){const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
 part(new T.BoxGeometry(.48,.64,.28),coat,0,1.05,0);part(new T.SphereGeometry(.21,12,8),skin,0,1.58,0);part(new T.SphereGeometry(.218,12,8,0,Math.PI*2,0,Math.PI*.56),hair,0,1.63,0);part(new T.BoxGeometry(.38,.31,.17),pants,0,.64,0);
 const limbs=[];for(const side of [-1,1]){for(const leg of [true,false]){const pivot=new T.Group();pivot.position.set(side*(leg?.13:.32),leg?.59:1.31,0);body.add(pivot);part(new T.BoxGeometry(leg?.19:.14,leg?.52:.46,leg?.2:.15),leg?pants:coat,0,leg?-.26:-.23,0,pivot);if(leg)part(new T.BoxGeometry(.2,.12,.28),hair,0,-.52,-.045,pivot);limbs.push({pivot,side,leg});}}
 const hud=host.querySelector('#walkHud'),pad=host.querySelector('#walkPad'),knob=host.querySelector('#walkKnob'),hint=host.querySelector('#walkHint');
 function on(o,event,fn,opts){o.addEventListener(event,fn,opts);handlers.push(()=>o.removeEventListener(event,fn,opts));}
 function clearJoy(){joy=[0,0];joyId=null;knob.style.transform='translate(-50%,-50%)';}
 function stop(){clearJoy();lookId=null;keys.clear();last=0;}
 function changeJoy(e){const b=pad.getBoundingClientRect(),r=Math.max(1,b.width*.34),x=(e.clientX-b.left-b.width/2)/r,y=(b.top+b.height/2-e.clientY)/r,m=Math.max(1,Math.hypot(x,y));joy=Math.hypot(x,y)<.12?[0,0]:[x/m,y/m];knob.style.transform=`translate(calc(-50% + ${joy[0]*r}px),calc(-50% + ${-joy[1]*r}px))`;}
 on(pad,'pointerdown',e=>{if(mode==='orbit'||joyId!==null)return;e.preventDefault();e.stopPropagation();joyId=e.pointerId;pad.setPointerCapture(e.pointerId);changeJoy(e);});on(pad,'pointermove',e=>{if(e.pointerId===joyId){e.preventDefault();changeJoy(e);}});for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(pad,ev,e=>{if(e.pointerId===joyId)clearJoy();});
 on(canvas,'pointerdown',e=>{if(mode==='orbit'||lookId!==null)return;e.preventDefault();lookId=e.pointerId;lookXY=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});on(canvas,'pointermove',e=>{if(e.pointerId!==lookId||mode==='orbit')return;const dx=e.clientX-lookXY[0],dy=e.clientY-lookXY[1];lookXY=[e.clientX,e.clientY];yaw+=dx*.006;pitch=Math.max(-.65,Math.min(.65,pitch-dy*.005));});for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(canvas,ev,e=>{if(e.pointerId===lookId)lookId=null;});
 const keyset=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];on(window,'keydown',e=>{if(mode==='orbit'||/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target?.tagName||''))return;const k=e.key.toLowerCase();if(keyset.includes(k)){e.preventDefault();keys.add(k);}});on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));on(window,'blur',stop);on(document,'visibilitychange',()=>{if(document.hidden)stop();});
 function placeCamera(){if(!position)return;const [x,n]=position,fx=Math.sin(yaw),fn=Math.cos(yaw);rig.position.set(x,.025,-n);rig.rotation.y=-yaw;rig.visible=mode==='third';const eye=1.68;if(mode==='first'){camera.position.set(x,eye,-n);camera.lookAt(x+fx*Math.cos(pitch),eye+Math.sin(pitch),-n-fn*Math.cos(pitch));}else{let dist=0;for(let d=.2;d<=4.4;d+=.2){if(!space.clear([x-fx*d,n-fn*d],.25))break;dist=d;}const cy=eye+Math.min(1.5,dist*.4)+Math.max(-.5,Math.min(.5,pitch));camera.position.set(x-fx*dist,cy,-n+fn*dist);const desired=Math.atan2(eye-.15+Math.sin(pitch)*2-cy,dist+1.8);const half=camera.fov*Math.PI/360,margin=.085;const bottom=Math.atan2(.025-cy,Math.max(.01,dist)),top=Math.atan2(1.88-cy,Math.max(.01,dist));const lo=top-half+margin,hi=bottom+half-margin;rig.visible=dist>=1.2&&lo<=hi;const angle=rig.visible?Math.max(lo,Math.min(hi,desired)):desired;camera.lookAt(camera.position.x+fx*Math.cos(angle),cy+Math.sin(angle),camera.position.z-fn*Math.cos(angle));}}
 function enter(next){if(!['first','third'].includes(next))return false;if(!position||!space.clear(position))position=space.spawn(roads);if(!position)return false;if(mode==='orbit'){controls.enabled=false;stop();}mode=next;camera.near=.18;camera.updateProjectionMatrix();hud.hidden=false;hint.textContent=mode==='first'?'บุคคลที่หนึ่ง · ลากจอเพื่อมอง':'บุคคลที่สาม · ลากจอเพื่อหมุนมุมมอง';placeCamera();return true;}
 function exit(){if(mode==='orbit')return;mode='orbit';stop();rig.visible=false;hud.hidden=true;camera.near=range.near;camera.updateProjectionMatrix();controls.enabled=true;reset();}
 function tick(now){const dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0;last=now;const x=joy[0]+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),y=joy[1]+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));const [dx,dy]=walkVector(yaw,x,y,3.1,dt),old=position;position=space.move(position,dx,dy);const delta=Math.hypot(position[0]-old[0],position[1]-old[1]);walking+=delta*4.5;for(const {pivot,side,leg} of limbs)pivot.rotation.x=delta>.0001?Math.sin(walking)*side*(leg?.55:-.45):0;placeCamera();}
 function respawn(){if(mode==='orbit')return false;const p=space.spawn(roads);if(!p)return false;position=p;stop();placeCamera();return true;}
 function dispose(){stop();hud.hidden=true;for(const off of handlers)off();}
 return {get mode(){return mode;},enter,exit,tick,respawn,dispose};
}
