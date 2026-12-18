// Standalone model preview; no mutation of the map scene or its geometry.
export const MAX_BYTES=25*1024*1024;
export function inspectModel(buffer,name='model.glb'){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<12||buffer.byteLength>MAX_BYTES)throw Error('ไฟล์ต้องมีขนาดไม่เกิน 25 MB');
 const v=new DataView(buffer),binary=v.getUint32(0,true)===0x46546c67;let json;
 if(binary){if(v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength||buffer.byteLength<20||v.getUint32(16,true)!==0x4e4f534a)throw Error('GLB 2.0 ไม่สมบูรณ์');const n=v.getUint32(12,true);if(n<2||n%4||20+n>buffer.byteLength)throw Error('ข้อมูล GLB เสียหาย');json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)).trim());}
 else {if(!/\.gltf$/i.test(name))throw Error('รองรับ GLB หรือ GLTF 2.0');json=JSON.parse(new TextDecoder().decode(buffer));}
 if(json.asset?.version!=='2.0'||!Array.isArray(json.meshes)||!json.meshes.length)throw Error('ต้องเป็นโมเดล glTF 2.0 ที่มี Mesh');
 const ext=[...(json.extensionsUsed||[]),...(json.extensionsRequired||[])];if(ext.some(e=>/draco|meshopt|basisu|gpu_instancing/i.test(e)))throw Error('ยังไม่รองรับโมเดลบีบอัดหรือ instancing');
 if(json.skins?.length||json.meshes.some(m=>m.primitives?.some(p=>p.targets?.length)))throw Error('รุ่นนี้รองรับโมเดลอาคารแบบนิ่ง ไม่รองรับ skin หรือ morph');
 for(const r of [...(json.buffers||[]),...(json.images||[])])if(r.uri!==undefined&&(typeof r.uri!=='string'||!/^data:(?:application\/(?:octet-stream|gltf-buffer)|image\/(?:png|jpeg|webp));base64,/i.test(r.uri)))throw Error('ไฟล์ต้องฝัง texture และ buffer มาในตัว ไม่โหลดไฟล์หรือ URL ภายนอก');
 if((json.nodes?.length||0)>1000||(json.images?.length||0)>24||(json.materials?.length||0)>128)throw Error('โมเดลมีรายละเอียดมากเกินขีดจำกัด');
 let triangles=0,vertices=0;for(const mesh of json.meshes)for(const p of mesh.primitives||[]){if(p.mode!==undefined&&p.mode!==4)throw Error('รองรับ Mesh แบบสามเหลี่ยมเท่านั้น');const n=json.accessors?.[p.attributes?.POSITION]?.count,i=p.indices===undefined?n:json.accessors?.[p.indices]?.count;if(!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(i)||i<3)throw Error('ข้อมูล Mesh ไม่ถูกต้อง');vertices+=n;triangles+=Math.ceil(i/3);}
 if(!triangles||triangles>150000||vertices>300000)throw Error('จำกัด 150,000 สามเหลี่ยม / 300,000 จุดยอด');
 return {binary,json,triangles,vertices};
}
export function uniformScale(value){const n=Number(value);if(!Number.isFinite(n)||n<.25||n>4)throw Error('ขนาดต้องอยู่ระหว่าง 0.25–4 เท่า');return n;}
export function styleSpec(mode){if(!['original','color','mono'].includes(mode))throw Error('โหมดไม่ถูกต้อง');return {toon:mode!=='original',texture:mode==='color',mono:mode==='mono'};}
let deps;
function libraries(){return deps||(deps=Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/controls/OrbitControls.js')]).catch(e=>{deps=null;throw e;}));}
function releaseObject(root){const gs=new Set(),ms=new Set(),ts=new Set();root?.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(x=>x.dispose());ms.forEach(x=>x.dispose());const imgs=new Set();ts.forEach(t=>{if(t.source?.data?.close)imgs.add(t.source.data);t.dispose();});imgs.forEach(i=>i.close());}
export async function createStudio(host,buffer,name){
 const info=inspectModel(buffer,name),[T,{GLTFLoader},{OrbitControls}]=await libraries();
 const manager=new T.LoadingManager();manager.setURLModifier(url=>{if(!/^(blob:|data:)/i.test(url))throw Error('ไม่อนุญาตให้โหลดทรัพยากรภายนอก');return url;});
 const gltf=await new GLTFLoader(manager).parseAsync(info.binary?buffer:JSON.stringify(info.json),'');
 const root=gltf.scene, meshes=[];let renderer,controls,observer,disposed=false,ramp,scene,pivot,edgeMat;const generated=new Set(),outlines=[];
 function restore(){for(const item of meshes)item.mesh.material=item.original;for(const m of generated)m.dispose();generated.clear();}
 function dispose(){if(disposed)return;disposed=true;observer?.disconnect();controls?.dispose();restore();for(const line of outlines){line.removeFromParent();line.geometry.dispose();}edgeMat?.dispose();ramp?.dispose();releaseObject(root);renderer?.dispose();renderer?.forceContextLoss();renderer?.domElement.remove();}
 try{
 root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),span=Math.max(size.x,size.y,size.z);if(box.isEmpty()||!Number.isFinite(span)||span<=0||span>1e7)throw Error('ขนาดโมเดลไม่ถูกต้อง');
 let total=0;root.traverse(o=>{if(o.isMesh){if(o.isSkinnedMesh||o.isInstancedMesh)throw Error('ไม่รองรับ Mesh เคลื่อนไหวหรือ instancing');const g=o.geometry;total+=(g.index?.count||g.attributes.position.count)/3;meshes.push({mesh:o,original:o.material});}});if(!meshes.length||total>150000||meshes.length>400)throw Error('โมเดลที่แสดงมีรายละเอียดมากเกินไป');
 scene=new T.Scene();scene.background=new T.Color(0xe9e6f4);scene.add(new T.HemisphereLight(0xffffff,0x88849a,1.8));const sun=new T.DirectionalLight(0xfff2e0,2.1);sun.position.set(4,7,3);scene.add(sun);
 pivot=new T.Group();const centered=new T.Group();centered.position.copy(center).negate();centered.add(root);pivot.add(centered);scene.add(pivot);const base=6/span;pivot.scale.setScalar(base);
 const camera=new T.PerspectiveCamera(42,1,.02,150);camera.position.set(10,7,11);renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;host.append(renderer.domElement);controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.minDistance=.5;controls.maxDistance=70;controls.enableDamping=false;controls.update();
 ramp=new T.DataTexture(new Uint8Array([90,160,255]),3,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.generateMipmaps=false;ramp.needsUpdate=true;
 edgeMat=new T.LineBasicMaterial({color:0x232133,transparent:true,opacity:.85});
 function render(){if(!disposed)renderer.render(scene,camera);}
 function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;if(w<1||h<1)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render();}observer=new ResizeObserver(resize);observer.observe(host);controls.addEventListener('change',render);
 let mode='original',ink=true;
 function setStyle(next,showInk=true){const spec=styleSpec(next);restore();mode=next;ink=Boolean(showInk);if(spec.toon){const cache=new Map();const convert=m=>{if(cache.has(m))return cache.get(m);const c=m.color?.clone()||new T.Color(0xffffff);if(spec.mono){const y=.2126*c.r+.7152*c.g+.0722*c.b;c.setRGB(y,y,y);}const material=new T.MeshToonMaterial({color:c,map:spec.texture?m.map||null:null,gradientMap:ramp,side:m.side,opacity:m.opacity,transparent:m.transparent,alphaTest:m.alphaTest,depthWrite:m.depthWrite,vertexColors:spec.texture&&m.vertexColors});cache.set(m,material);generated.add(material);return material;};for(const item of meshes)item.mesh.material=Array.isArray(item.original)?item.original.map(convert):convert(item.original);}
 if(spec.toon&&ink&&!outlines.length){for(const {mesh} of meshes){const line=new T.LineSegments(new T.EdgesGeometry(mesh.geometry,32),edgeMat);mesh.add(line);outlines.push(line);}}for(const line of outlines)line.visible=spec.toon&&ink;render();}
 function setTransform(scale,rotation){const s=uniformScale(scale),a=Number(rotation);if(!Number.isFinite(a))throw Error('มุมไม่ถูกต้อง');pivot.scale.setScalar(base*s);pivot.rotation.y=a*Math.PI/180;render();}
 function reset(){camera.position.set(10,7,11);controls.target.set(0,0,0);controls.update();render();}
 resize();return {setStyle,setTransform,reset,dispose,summary:`${name} · ${meshes.length} Mesh · ${Math.round(total).toLocaleString()} สามเหลี่ยม · ขนาดต้นฉบับ ${size.x.toFixed(2)} × ${size.y.toFixed(2)} × ${size.z.toFixed(2)} หน่วย · ปรับขนาดตัวอย่างเท่ากันทุกแกน`};
 }catch(e){dispose();throw e;}
}

// Separate scene instance for a city placement. Owns all imported assets.
export async function loadCityModel(buffer,name){
 const info=inspectModel(buffer,name),[T,{GLTFLoader}]=await libraries();
 const manager=new T.LoadingManager();manager.setURLModifier(url=>{if(!/^(blob:|data:)/i.test(url))throw Error('ไม่อนุญาตทรัพยากรภายนอก');return url;});
 const gltf=await new GLTFLoader(manager).parseAsync(info.binary?buffer:JSON.stringify(info.json),'');
 const root=gltf.scene,items=[],generated=new Set(),lines=[];let ramp,edge,disposed=false;
 const group=new T.Group();group.add(root);
 function restore(){for(const i of items)i.mesh.material=i.original;for(const m of generated)m.dispose();generated.clear();}
 function dispose(){if(disposed)return;disposed=true;group.removeFromParent();restore();for(const l of lines){l.removeFromParent();l.geometry.dispose();}edge?.dispose();ramp?.dispose();releaseObject(root);}
 try{root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());if(box.isEmpty()||![size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>.00001&&n<=1e7))throw Error('ขนาดโมเดลอาคารไม่ถูกต้อง');
 let count=0;root.traverse(o=>{if(o.isMesh){if(o.isSkinnedMesh||o.isInstancedMesh)throw Error('รองรับอาคารแบบนิ่งเท่านั้น');count+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;items.push({mesh:o,original:o.material});o.castShadow=true;o.receiveShadow=true;}});if(!items.length||items.length>400||count>150000)throw Error('โมเดลเกินขีดจำกัด');
 // Preserve native transforms, but center horizontal bounds and anchor bottom to zero.
 root.position.sub(new T.Vector3(center.x,box.min.y,center.z));root.updateMatrixWorld(true);
 ramp=new T.DataTexture(new Uint8Array([90,160,255]),3,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.generateMipmaps=false;ramp.needsUpdate=true;edge=new T.LineBasicMaterial({color:0x232133});let last='';
 function setStyle(mode,ink){const spec=styleSpec(mode),key=mode+Boolean(ink);if(key===last)return;last=key;restore();if(spec.toon){const cache=new Map();const convert=m=>{if(cache.has(m))return cache.get(m);const c=m.color?.clone()||new T.Color(0xffffff);if(spec.mono){const y=.2126*c.r+.7152*c.g+.0722*c.b;c.setRGB(y,y,y);}const mat=new T.MeshToonMaterial({color:c,map:spec.texture?m.map||null:null,gradientMap:ramp,side:m.side,opacity:m.opacity,transparent:m.transparent,alphaTest:m.alphaTest,depthWrite:m.depthWrite,vertexColors:spec.texture&&m.vertexColors});generated.add(mat);cache.set(m,mat);return mat;};for(const i of items)i.mesh.material=Array.isArray(i.original)?i.original.map(convert):convert(i.original);}
 if(spec.toon&&ink&&!lines.length)for(const i of items){const l=new T.LineSegments(new T.EdgesGeometry(i.mesh.geometry,32),edge);i.mesh.add(l);lines.push(l);}for(const l of lines)l.visible=spec.toon&&Boolean(ink);}
 return {group,size:{x:size.x,y:size.y,z:size.z},name,setStyle,dispose};
 }catch(e){dispose();throw e;}
}
