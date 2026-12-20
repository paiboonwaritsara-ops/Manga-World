// v0.1.41 · GFX-03 - procedural illustrative textures, not surveyed building materials.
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
// A deterministic painted atlas, shared by all buildings. Grayscale preserves source/edited colors.
export const TEXTURE_PROFILES=['classic','painted','ink'];
export function textureProfileSpec(profile){
 if(!TEXTURE_PROFILES.includes(profile))throw Error('Invalid texture profile');
 return {rich:profile!=='classic',strength:profile==='classic'?.8:profile==='painted'?.92:1,contrast:profile==='ink'?1.42:1,fade:profile==='classic'?0:1};
}
export function buildPaintedAtlas(T,doc=document){
 const c=doc.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');if(!g)return null;
 for(let i=0;i<8;i++){
  let seed=1729+i*8731;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const rect=(x,y,w,h,v)=>{g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,w,h);};
  const line=(x,y,a,b,v,w=1)=>{g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();};
  const base=[237,224,225,218,231,222,229,235][i];
  g.save();g.translate(i%4*128,Math.floor(i/4)*128);g.beginPath();g.rect(0,0,128,128);g.clip();rect(0,0,128,128,base);
  if(i===0||i===6||i===7){
   for(let j=0;j<95;j++){const x=rand()*128,y=rand()*128,v=Math.round(base-22+rand()*30);rect(x,y,2+rand()*10,1+rand()*4,v);}
   if(i===6||i===7)for(let y=0;y<128;y+=64){rect(0,y,128,2,145);rect(0,y+2,128,1,252);for(let x=0;x<128;x+=64){rect(x,y,2,64,157);rect(x+2,y,1,64,250);}}
  }else if(i===1){
   rect(0,0,128,128,151);for(let y=0;y<128;y+=16)for(let x=-32+(y/16%2)*16;x<128;x+=32){const v=196+Math.floor(rand()*48);rect(x+1,y+1,30,14,v);rect(x+1,y+1,30,1,251);rect(x+1,y+13,30,2,v-36);for(let k=0;k<4;k++)rect(x+3+rand()*24,y+3+rand()*8,3,1,v-18);}
  }else if(i===2){
   for(let x=0;x<128;x+=16){const v=201+Math.floor(rand()*40);rect(x,0,16,128,v);rect(x,0,2,128,127);rect(x+2,0,1,128,251);for(let k=0;k<7;k++){const a=x+4+rand()*10,y=rand()*128;line(a,y,a+rand()*2-1,y+12+rand()*25,v-28);}}
  }else if(i===3){
   for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=32){const v=183+Math.floor(rand()*36);rect(x,y,32,32,142);rect(x+2,y+2,28,28,v);rect(x+3,y+3,26,1,250);line(x+4,y+24,x+23,y+5,247,3);line(x+11,y+26,x+26,y+11,233,1);}
  }else if(i===4){
   for(let x=0;x<128;x+=16){rect(x,0,16,128,225);rect(x,0,3,128,133);rect(x+3,0,2,128,251);rect(x+14,0,2,128,194);for(let y=8;y<128;y+=32)rect(x+8,y,2,2,151);}
  }else if(i===5){
   for(let y=0;y<128;y+=16){rect(0,y,128,16,157);for(let x=-16+(y/16%2)*8;x<128;x+=16){const v=197+Math.floor(rand()*40);rect(x+1,y+1,14,13,v);rect(x+2,y+2,3,10,250);rect(x+12,y+2,2,11,v-37);rect(x+1,y+13,14,1,144);}}
  }
  // Fine pencil marks/weathering; no location-specific stains are inferred.
  if(i!==3)for(let j=0;j<36;j++){const x=rand()*128,y=rand()*128;line(x,y,x+2+rand()*5,y+rand()*3,base-35,0.6);}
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
  shader.fragmentShader='uniform sampler2D mangaAtlas; uniform float mangaAtlasOn; uniform float mangaAtlasStrength; uniform float mangaAtlasContrast; uniform float mangaAtlasFade; varying float vMangaTile; varying vec2 vMangaMaterialUV;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(mangaAtlasOn>0.5){float tile=floor(vMangaTile+0.5);vec2 cell=vec2(mod(tile,4.0),floor(tile/4.0));vec2 texel=cell*128.0+vec2(1.5)+fract(vMangaMaterialUV)*125.0;float ink=texture2D(mangaAtlas,texel/vec2(512.0,256.0)).r;ink=clamp(1.0-(1.0-ink)*mangaAtlasContrast,0.0,1.0);float footprint=max(length(dFdx(vMangaMaterialUV)),length(dFdy(vMangaMaterialUV)));float fade=1.0-mangaAtlasFade*smoothstep(0.06,0.22,footprint);diffuseColor.rgb*=mix(1.0,ink,mangaAtlasStrength*fade);}`);
 };
 mat.customProgramCacheKey=()=> 'manga-material-atlas-v2';
 mat.needsUpdate=true;
}
