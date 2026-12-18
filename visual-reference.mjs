const API='https://commons.wikimedia.org/w/api.php';
export function buildingCoordinate(box,center){
 if(!Array.isArray(box)||box.length!==4||!box.every(Number.isFinite)||!Array.isArray(center)||center.length!==2||!center.every(Number.isFinite))throw Error('พิกัดอาคารไม่พร้อม');
 const [s,w,n,e]=box,lat=(s+n)/2,lon=(w+e)/2,k=111195,scale=k*Math.cos(lat*Math.PI/180);
 if(n<=s||e<=w||Math.abs(lat)>85||scale<=0)throw Error('ขอบเขตไม่ถูกต้อง');
 const p={lat:lat+center[1]/k,lon:lon+center[0]/scale};
 if(p.lat<s-1e-6||p.lat>n+1e-6||p.lon<w-1e-6||p.lon>e+1e-6)throw Error('พิกัดอยู่นอกพื้นที่');return p;
}
export function distance(a,b){const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlon=(b.lon-a.lon)*r,h=Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlon/2)**2;return 6371000*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));}
export function allowedURL(value,host){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname===host&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function licenseOf(meta={}){const name=String(meta.LicenseShortName?.value||'').trim(),raw=String(meta.LicenseUrl?.value||'');let u;try{u=new URL(raw);if(u.protocol==='http:'&&u.hostname==='creativecommons.org')u.protocol='https:';}catch{}const restriction=String(meta.Restrictions?.value||'').trim();if(restriction&&!/^(none|no restrictions)$/i.test(restriction))return null;
 if(/^CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0)$/i.test(name)&&u?.protocol==='https:'&&u.hostname==='creativecommons.org'&&new RegExp('^/licenses/'+(name.includes('-SA')?'by-sa':'by')+'/'+name.split(' ').at(-1).replace('.','\\.')+'(?:/|$)').test(u.pathname))return {name,url:u.href};
 if(/^CC0(?: 1\.0)?$/i.test(name)&&u?.protocol==='https:'&&u.hostname==='creativecommons.org'&&/^\/publicdomain\/zero\/1\.0(?:\/|$)/.test(u.pathname))return {name,url:u.href};
 if(/^public domain$/i.test(name))return {name,url:'https://commons.wikimedia.org/wiki/Commons:Licensing'};
 return null;
}
export function candidates(geo,pages,point,radius){const map=new Map((Array.isArray(geo)?geo:[]).filter(g=>Number.isInteger(g.pageid)&&Number.isFinite(g.lat)&&Number.isFinite(g.lon)&&Math.abs(g.lat)<=90&&Math.abs(g.lon)<=180).map(g=>[g.pageid,g]));const out=[];for(const p of Array.isArray(pages)?pages:[]){const g=map.get(p.pageid),i=p.imageinfo?.[0];if(!g||!i||!['image/jpeg','image/png','image/webp'].includes(i.mime))continue;const lic=licenseOf(i.extmetadata),thumb=allowedURL(i.thumburl,'upload.wikimedia.org'),source=allowedURL(i.descriptionurl,'commons.wikimedia.org');if(!lic||!thumb||!source)continue;const dist=distance(point,g);if(dist>radius+5)continue;out.push({id:p.pageid,title:String(p.title||'ภาพอ้างอิง').slice(0,300),lat:g.lat,lon:g.lon,distance:Math.round(dist),thumb,source,license:lic.name,licenseURL:lic.url,artist:String(i.extmetadata?.Artist?.value||'').slice(0,4000)});}
 return out.sort((a,b)=>a.distance-b.distance||a.id-b.id).slice(0,16);}
export async function findReferences(point,radius,signal,fetcher=fetch){if(!Number.isFinite(point?.lat)||!Number.isFinite(point?.lon)||Math.abs(point.lat)>85||Math.abs(point.lon)>180||![100,250,500].includes(radius))throw Error('พิกัดหรือรัศมีไม่ถูกต้อง');
 async function query(params){const r=await fetcher(API+'?'+new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',...params}),{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('Commons HTTP '+r.status);const data=await r.json();if(data.error)throw Error('Commons: '+String(data.error.code||'API error'));return data.query||{};}
 const g=await query({list:'geosearch',gsprimary:'all',gsnamespace:'6',gsradius:String(radius),gscoord:point.lat.toFixed(6)+'|'+point.lon.toFixed(6),gslimit:'20'}),geo=Array.isArray(g.geosearch)?g.geosearch:[];const ids=[...new Set(geo.map(x=>x.pageid).filter(Number.isInteger))].slice(0,20);if(!ids.length)return {rows:[],found:0};const p=await query({pageids:ids.join('|'),prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:'320',iiextmetadatafilter:'LicenseShortName|LicenseUrl|Artist|Restrictions'});return {rows:candidates(geo,p.pages,point,radius),found:ids.length};}
