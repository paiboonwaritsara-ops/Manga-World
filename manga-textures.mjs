// v0.1.28 - procedural illustrative textures, not surveyed building materials.
export const MATERIAL_NAMES=['ปูนฉาบ','อิฐ','ไม้','กระจก','โลหะ','กระเบื้องหลังคา','คอนกรีต','หลังคาราบ'];
export function materialTile(kind,roof=false,roofShape='flat'){
 if(roof)return roofShape!=='flat'?5:kind==='industrial'?4:7;
 const tiles={residential:1,office:3,commercial:3,industrial:4,public:6,compact:2,broad:6,tall:3};return Object.hasOwn(tiles,kind)?tiles[kind]:0;
}
export function textureEnabled(mode,quality,art,enabled){return Boolean(enabled&&art&&['color','mono'].includes(mode)&&quality!=='low');}
export function buildMaterialAtlas(T,doc=document){
 const c=doc.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');if(!g)return null;
 for(let i=0;i<8;i++){
  g.save();g.translate(i%4*128,Math.floor(i/4)*128);g.beginPath();g.rect(0,0,128,128);g.clip();g.fillStyle='#fafafa';g.fillRect(0,0,128,128);
  const line=(x,y,w,h,color='#c4c4c4')=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  if(i===0||i===6){for(let k=0;k<72;k++)line((k*53)%128,(k*79)%128,2,2,i===6?'#d5d5d5':'#e4e4e4');if(i===6){line(0,63,128,1,'#bdbdbd');line(63,0,1,128,'#bdbdbd');}}
  if(i===1){for(let y=0;y<128;y+=16){line(0,y,128,2,'#aaaaaa');for(let x=-32+(y/16%2)*16;x<128;x+=32)line(x,y,2,16,'#aaaaaa');}}
  if(i===2){for(let x=0;x<128;x+=16){line(x,0,2,128,'#a9a9a9');line(x+5,0,1,128,'#d4d4d4');line(x+10,0,1,128,'#e1e1e1');}}
  if(i===3){g.fillStyle='#e4e4e4';g.fillRect(0,0,128,128);for(let x=0;x<128;x+=32)line(x,0,2,128,'#aaa');for(let y=0;y<128;y+=32)line(0,y,128,2,'#aaa');g.strokeStyle='#fff';g.lineWidth=3;for(let x=-128;x<128;x+=32){g.beginPath();g.moveTo(x,128);g.lineTo(x+128,0);g.stroke();}}
  if(i===4){for(let x=0;x<128;x+=16){line(x,0,3,128,'#a9a9a9');line(x+3,0,2,128,'#fff');}}
  if(i===5){for(let y=0;y<128;y+=16){line(0,y,128,2,'#a1a1a1');for(let x=0;x<128;x+=16){line(x,y,1,16,'#bbb');line(x+2,y+2,1,12,'#fff');}}}
  if(i===7){for(let x=0;x<128;x+=32)line(x,0,1,128,'#c5c5c5');for(let y=0;y<128;y+=32)line(0,y,128,1,'#c5c5c5');}
  g.restore();
 }
 const t=new T.CanvasTexture(c);t.flipY=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;return t;
}
export function installMaterialShader(mat,uniforms){
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='attribute float mangaTile; varying float vMangaTile; varying vec2 vMangaMaterialUV;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vMangaTile=mangaTile; vec3 mn=abs(normal); vMangaMaterialUV=vec2((mn.x>mn.z&&mn.x>mn.y?position.z:position.x),mn.y>=mn.x&&mn.y>=mn.z?position.z:position.y)/3.2;`);
  shader.fragmentShader='uniform sampler2D mangaAtlas; uniform float mangaAtlasOn; varying float vMangaTile; varying vec2 vMangaMaterialUV;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(mangaAtlasOn>0.5){float tile=floor(vMangaTile+0.5);vec2 cell=vec2(mod(tile,4.0),floor(tile/4.0));vec2 texel=cell*128.0+vec2(1.5)+fract(vMangaMaterialUV)*125.0;float ink=texture2D(mangaAtlas,texel/vec2(512.0,256.0)).r;diffuseColor.rgb*=mix(1.0,ink,0.80);}`);
 };
 mat.customProgramCacheKey=()=> 'manga-material-atlas-v1';
 mat.needsUpdate=true;
}
