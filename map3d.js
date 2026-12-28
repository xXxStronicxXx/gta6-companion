import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { MapControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/MapControls.js';
import { mergeGeometries } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/utils/BufferGeometryUtils.js';

const DATA_URL='https://opengtamap.org/db/latest/leonida.geojson.gz';
const DEM_URL='https://raw.githubusercontent.com/wpenistone/leonida_gis/master/rasters/heightmap_16bit.png';
const BASEMAP_URL='https://raw.githubusercontent.com/wpenistone/leonida_gis/master/rasters/background_map.png'; // Georeferenzierte Ingame-Luftbildkarte, 5,6362 m/px.
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x087f9d);scene.fog=new THREE.Fog(0x087f9d,1450,5200);
const camera=new THREE.PerspectiveCamera(48,1,.1,6000);camera.position.set(0,420,620);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;$('viewport').appendChild(renderer.domElement);
const controls=new MapControls(camera,renderer.domElement);controls.screenSpacePanning=false;controls.zoomSpeed=.85;controls.rotateSpeed=.55;controls.panSpeed=.9;let saved3DView=null;controls.enableDamping=true;controls.dampingFactor=.08;controls.maxPolarAngle=1.02;controls.minPolarAngle=.20;controls.minDistance=18;controls.maxDistance=50000;controls.target.set(0,0,0);
scene.add(new THREE.HemisphereLight(0xc9f4f0,0x304c35,2.15));const sun=new THREE.DirectionalLight(0xfff0d2,2.0);sun.position.set(-300,600,250);scene.add(sun);
const world=new THREE.Group();scene.add(world);const pinGroup=new THREE.Group();scene.add(pinGroup);const placeLabelGroup=new THREE.Group();scene.add(placeLabelGroup);
const roadColors={motorway:0xf7d18a,trunk:0xe9c58f,primary:0xe7d8b8,secondary:0xd4d0c4,tertiary:0xc2c9bd,unclassified:0xaebcaf,residential:0x9daea4,living_street:0x9daea4,service:0x899d96,track:0x9aa77d,pedestrian:0xd9c6a0,footway:0xb6c59b,cycleway:0x70c9bd};
const mats={land:new THREE.MeshStandardMaterial({color:0x9ebd78,roughness:1,transparent:true,opacity:.82,depthWrite:false}),water:new THREE.MeshStandardMaterial({color:0x18b6c4,roughness:.38,metalness:0}),building:new THREE.MeshStandardMaterial({color:0xd0c2a6,roughness:.94,metalness:0}),rail:new THREE.LineBasicMaterial({color:0xe2dfd1}),waterway:new THREE.LineBasicMaterial({color:0x35c5d0}),coastline:new THREE.LineBasicMaterial({color:0xf3e2b9}),vegetation:new THREE.MeshStandardMaterial({color:0x397d43,roughness:1}),farmland:new THREE.MeshStandardMaterial({color:0xc3b56d,roughness:1}),industrial:new THREE.MeshStandardMaterial({color:0x8b8d82,roughness:.98}),urban:new THREE.MeshStandardMaterial({color:0xb9ad98,roughness:1}),beach:new THREE.MeshStandardMaterial({color:0xf0d9a3,roughness:1})};
for(const [kind,color] of Object.entries(roadColors))mats['road_'+kind]=new THREE.LineBasicMaterial({color});
const roadKinds=Object.keys(roadColors).map(k=>'road_'+k);
let loaded=false,loadingData=false,night=false,hasSeaPolygons=false,seaPolygonCount=0,features=[],project=null,terrainMesh=null,terrainGrid=null,baseMapMesh=null,baseMapTexture=null,baseMapBounds=null,yanisRoadCorrections=[];let featureStats={building:0,road:0,rail:0,water:0,coastline:0,land:0,poi:0,vegetation:0,farmland:0,industrial:0,urban:0,beach:0,unreviewed:0};const layerObjects={};const groups={land:[],water:[],building:[],rail:[],waterway:[],coastline:[],poi:[],...Object.fromEntries(roadKinds.map(k=>[k,[]]))};
const safePins=()=>{try{return JSON.parse(localStorage.getItem('gta6-map3d-pins')||'[]')}catch{return[]}};
function status(s){$('state').textContent=s}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function scanCoords(c,b){if(Array.isArray(c)&&typeof c[0]==='number'&&typeof c[1]==='number'){b.minLon=Math.min(b.minLon,c[0]);b.maxLon=Math.max(b.maxLon,c[0]);b.minLat=Math.min(b.minLat,c[1]);b.maxLat=Math.max(b.maxLat,c[1]);return}if(Array.isArray(c))for(const x of c)scanCoords(x,b)}
function gameCoordsFromLonLat(lon,lat){
 // OpenGTAMap stores game metres as editor degrees: metres / 111,320.
 return{x:lon*111320,y:lat*111320};
}
function lonLatFromGameCoords(x,y){
 return[x/111320,y/111320];
}
function projectFactory(b){
 const minX=b.minLon*111320,maxX=b.maxLon*111320;
 const minY=b.minLat*111320,maxY=b.maxLat*111320;
 const originX=(minX+maxX)/2,originY=(minY+maxY)/2;
 const fn=([lon,lat])=>{const p=gameCoordsFromLonLat(lon,lat);return new THREE.Vector2(p.x-originX,-(p.y-originY))};
 fn.invert=(x,z)=>lonLatFromGameCoords(x+originX,originY-z);
 fn.metric=(x,y)=>new THREE.Vector2(x-originX,-(y-originY));
 fn.factor=1;fn.worldWidth=maxX-minX;fn.worldDepth=maxY-minY;fn.visualScale=Math.max(fn.worldWidth,fn.worldDepth)/1200;scene.fog.near=900*fn.visualScale;scene.fog.far=3000*fn.visualScale;fn.bounds=b;
 fn.originMetric={x:originX,y:originY};fn.gameBounds={minX,maxX,minY,maxY};
 return fn;
}
async function addSatelliteBasemap(){
 baseMapTexture=null;baseMapBounds=null;
 if(!BASEMAP_URL){$('info').textContent='Ingame-Luftbild nicht konfiguriert; Vektorkarte bleibt aktiv.';return}
 status('Lade Ingame-Luftbild …');
 try{
  const texture=await new THREE.TextureLoader().loadAsync(BASEMAP_URL);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true;
  baseMapTexture=texture;
  const pixel=5.63621607,left=-10721.65,top=9704.211;
  baseMapBounds={left,top,right:left+2590*pixel,bottom:top-3240*pixel};
  $('info').textContent='Georeferenziertes Ingame-Luftbild bereit (2.590 × 3.240 Pixel, 5,6362 m/px). Es wird beim Geländeladen auf das Höhenmodell gelegt; Vektor- und Pin-Ebenen bleiben separat.';
 }catch(error){
  console.warn('Ingame-Luftbild nicht verfügbar; verwende Vektorkarte:',error);
  baseMapTexture=null;baseMapBounds=null;
  $('info').textContent='Ingame-Luftbild gerade nicht erreichbar. Die Vektor- und Höhenkarte wird ohne Textur weitergeladen.';
 }
}

function frameWorld(center,size){
 const aspect=Math.max(.35,$('viewport').clientWidth/Math.max(1,$('viewport').clientHeight));
 const vFov=THREE.MathUtils.degToRad(camera.fov),hFov=2*Math.atan(Math.tan(vFov/2)*aspect);
 const vertical=size.y+Math.max(size.x,size.z)*.18;
 const distance=Math.max(vertical/(2*Math.tan(vFov/2)),Math.max(size.x,size.z)/(2*Math.tan(hFov/2)))*1.18;
 const direction=new THREE.Vector3(.20,.88,.42).normalize();
 controls.target.copy(center);camera.position.copy(center).addScaledVector(direction,distance);camera.near=Math.max(.1,distance/5000);camera.far=Math.max(6000,distance*5);camera.updateProjectionMatrix();controls.update();
}
function drapeSatelliteBasemap(){
 if(!baseMapTexture||!baseMapBounds||!terrainGrid||!project)return;
 if(baseMapMesh){world.remove(baseMapMesh);baseMapMesh.geometry.dispose();baseMapMesh.material.dispose();baseMapMesh=null}
 const {left,top,right,bottom}=baseMapBounds,pixel=5.63621607;
 const toWorld=(x,y)=>new THREE.Vector2((x-project.originMetric.x)*project.factor,-(y-project.originMetric.y)*project.factor);
 const nw=toWorld(left,top),se=toWorld(right,bottom);
 const minX=Math.max(-project.worldWidth/2,Math.min(nw.x,se.x)),maxX=Math.min(project.worldWidth/2,Math.max(nw.x,se.x));
 const minZ=Math.max(-project.worldDepth/2,Math.min(nw.y,se.y)),maxZ=Math.min(project.worldDepth/2,Math.max(nw.y,se.y));
 if(maxX<=minX||maxZ<=minZ)return;
 const cols=240,rows=300,positions=[],uvs=[],indices=[];
 for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
  const x=minX+(maxX-minX)*c/cols,z=minZ+(maxZ-minZ)*r/rows;
  const metricX=x/project.factor+project.originMetric.x,metricY=-z/project.factor+project.originMetric.y;
  positions.push(x,sampleGround(x,z)+.08,z);
  uvs.push((metricX-left)/(right-left),(top-metricY)/(top-bottom));
 }
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=r*(cols+1)+c,b=a+1,d=(r+1)*(cols+1)+c,e=d+1;indices.push(a,d,b,b,d,e)}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 const material=new THREE.MeshBasicMaterial({map:baseMapTexture,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 baseMapMesh=new THREE.Mesh(geometry,material);baseMapMesh.userData.layer='basemap';baseMapMesh.renderOrder=1;world.add(baseMapMesh);
 status('Satellitenbild liegt jetzt direkt auf dem 3D-Gelände');
}
function sampleGround(x,z){if(!terrainGrid)return 0;const {values,cols,rows}=terrainGrid,u=Math.max(0,Math.min(cols,(x/Math.max(1,project.worldWidth)+.5)*cols)),v=Math.max(0,Math.min(rows,(z/Math.max(1,project.worldDepth)+.5)*rows)),ix=Math.min(cols-1,Math.floor(u)),iz=Math.min(rows-1,Math.floor(v)),fx=u-ix,fz=v-iz,a=values[iz*(cols+1)+ix],b=values[iz*(cols+1)+ix+1],d=values[(iz+1)*(cols+1)+ix],e=values[(iz+1)*(cols+1)+ix+1];return (a*(1-fx)*(1-fz)+b*fx*(1-fz)+d*(1-fx)*fz+e*fx*fz)*project.factor}
function addSeaSurface(){
 if(!terrainGrid||!project||hasSeaPolygons)return;
 const {values,cols,rows}=terrainGrid,positions=[];
 const threshold=.25,seaY=.10*project.factor;
 const point=(col,row)=>({x:(col/cols-.5)*project.worldWidth,z:(row/rows-.5)*project.worldDepth,h:values[row*(cols+1)+col]});
 const clipTriangle=triangle=>{
  let polygon=triangle;
  const clipped=[];
  for(let i=0;i<polygon.length;i++){
   const current=polygon[i],previous=polygon[(i+polygon.length-1)%polygon.length];
   const currentInside=current.h<=threshold,previousInside=previous.h<=threshold;
   if(currentInside!==previousInside){
    const t=(threshold-previous.h)/(current.h-previous.h);
    clipped.push({x:previous.x+(current.x-previous.x)*t,z:previous.z+(current.z-previous.z)*t,h:threshold});
   }
   if(currentInside)clipped.push(current);
  }
  if(clipped.length<3)return;
  for(let i=1;i<clipped.length-1;i++)for(const p of [clipped[0],clipped[i],clipped[i+1]])positions.push(p.x,seaY,p.z);
 };
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const a=point(col,row),b=point(col+1,row),d=point(col,row+1),e=point(col+1,row+1);
  clipTriangle([a,d,b]);clipTriangle([b,d,e]);
 }
 if(!positions.length)return;
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.computeVertexNormals();
 let group=layerObjects.water;
 if(!group){group=new THREE.Group();group.userData.layer='water';world.add(group);layerObjects.water=group}
 const material=new THREE.MeshBasicMaterial({color:0x12b9c9,transparent:true,opacity:.94,depthWrite:false,side:THREE.DoubleSide});
 const sea=new THREE.Mesh(geometry,material);sea.renderOrder=2;sea.userData.layer='water';sea.userData.seaSurface=true;group.add(sea);
}
function drapeGeometry(geometry,offset=0){if(!geometry)return geometry;const p=geometry.getAttribute('position');for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,sampleGround(x,z)+p.getY(i)+offset)}p.needsUpdate=true;geometry.computeVertexNormals();return geometry}
function polygonGeometry(rings,height=0){if(!rings?.length)return null;const shape=new THREE.Shape();rings[0].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();for(const ring of rings.slice(1)){const p=new THREE.Path();ring.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();shape.holes.push(p)}const g=height>0?new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:1}):new THREE.ShapeGeometry(shape);g.rotateX(-Math.PI/2);return drapeGeometry(g,height>0?0.35:0.18)}
function addGeometry(target,g){if(g){g.computeVertexNormals();target.push(g)}}
function seaPolygonGeometry(rings){if(!rings?.length)return null;const shape=new THREE.Shape();rings[0].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();for(const ring of rings.slice(1)){const hole=new THREE.Path();ring.forEach(([x,y],i)=>i?hole.lineTo(x,y):hole.moveTo(x,y));hole.closePath();shape.holes.push(hole)}const geometry=new THREE.ShapeGeometry(shape);geometry.rotateX(-Math.PI/2);geometry.translate(0,.10*project.factor,0);return geometry}
function classify(f){const t=f.properties?.tags||f.properties||{},g=f.geometry;if(t.natural==='coastline')return 'coastline';if(t.building||t['building:part'])return 'building';if(t.natural==='water'||t.waterway||t.landuse==='reservoir'||t.water)return 'water';if(t.natural==='beach'||t.leisure==='beach'||t.surface==='sand'&&t.natural)return 'beach';if(t.landuse==='forest'||t.natural==='wood'||t.leisure==='park'||t.leisure==='nature_reserve'||t.landuse==='grass')return 'vegetation';if(['farmland','meadow','orchard','vineyard','allotments'].includes(t.landuse))return 'farmland';if(['industrial','port','railway'].includes(t.landuse)||t.industrial)return 'industrial';if(['residential','retail','commercial','construction'].includes(t.landuse))return 'urban';if(t.railway)return 'rail';if(t.highway)return 'road';if(g&&(g.type==='Point'||g.type==='MultiPoint')&&(t.name||t.amenity||t.tourism||t.shop||t.leisure||t.historic||t.place||t.public_transport||t.man_made||t.natural))return 'poi';return 'land'}
function toLine(g,kind){const lines=g.type==='LineString'?[g.coordinates]:g.coordinates;for(const line of lines){let prev=null;const target=groups[kind];if(!target)continue;for(const c of line){const p=project(c);if(prev)target.push(prev.x,sampleGround(prev.x,prev.y)+.65,prev.y,p.x,sampleGround(p.x,p.y)+.65,p.y);prev=p}}}
async function addYanisRoadCorrections(){
 const response=await fetch('https://www.gta6database.com/images/map-vector/v2/source.json',{cache:'no-store'});
 if(!response.ok)throw new Error('YANIS-Korrekturdaten HTTP '+response.status);
 const source=await response.json();
 if(source.upstreamOrigin!==16384||source.source?.sourceZoom!==5||source.source?.sourcePixelsPerWorldUnit!==1)throw new Error('Unbekanntes YANIS-Koordinatenraster – Import sicherheitshalber abgebrochen.');
 const patches=source.corrections?.patches||[];
 yanisRoadCorrections=[];let count=0,pointCount=0;
 for(const patch of patches){
  const origin=patch.origin;if(!Array.isArray(origin)||origin.length!==2)continue;
  for(const road of patch.roads||[]){
   const points=road.points;if(!Array.isArray(points)||points.length<2)continue;
   const line=[];
   for(const point of points){
    if(!Array.isArray(point)||point.length<2||!Number.isFinite(point[0])||!Number.isFinite(point[1]))continue;
    const pixelX=origin[0]+point[0],pixelY=origin[1]+point[1];
    const gameX=pixelX-source.upstreamOrigin,gameY=source.upstreamOrigin-pixelY;
    const current=project.metric(gameX,gameY);
    line.push({x:current.x,z:current.y});pointCount++;
   }
   if(line.length>=2){yanisRoadCorrections.push({points:line,width:Number(road.width)||10,id:patch.id||'yanis-road'});count++}
  }
 }
 featureStats.roadCorrections=count;featureStats.roadCorrectionVertices=pointCount;
 return count;
}
async function buildWorld(){
 status('Baue detaillierte 3D-Welt …');
 const geom={land:[],water:[],building:[],vegetation:[],farmland:[],industrial:[],urban:[],beach:[]},poiPositions=[],poiColors=[],placeLabels=[];hasSeaPolygons=false;seaPolygonCount=0;
 for(const k of Object.keys(groups))groups[k].length=0;
 featureStats={building:0,road:0,rail:0,water:0,coastline:0,land:0,poi:0,vegetation:0,farmland:0,industrial:0,urban:0,beach:0,unreviewed:0};
 let used=0;
 const addLayerObject=(key,obj)=>{let group=layerObjects[key];if(!group){group=new THREE.Group();group.userData.layer=key;world.add(group);layerObjects[key]=group}group.add(obj)};
 const flushGeometry=()=>{
  for(const k of Object.keys(geom)){
   if(!geom[k].length)continue;
   const merged=mergeGeometries(geom[k],false);
   if(merged){const mesh=new THREE.Mesh(merged,mats[k]);mesh.frustumCulled=true;mesh.userData.layer=k;addLayerObject(k,mesh)}
   for(const g of geom[k])g.dispose();
   geom[k].length=0;
  }
 };
 for(let i=0;i<features.length;i++){
  const f=features[i],g=f.geometry;if(!g)continue;
  const kind=classify(f),t=f.properties?.tags||f.properties||{};
  featureStats[kind]++;if(t['ogm:review']==='model')featureStats.unreviewed++;
  if(kind==='poi'){
   const coords=g.type==='Point'?[g.coordinates]:g.coordinates;
   for(const coord of coords){if(!Array.isArray(coord)||typeof coord[0]!=='number')continue;const p=project(coord);poiPositions.push(p.x,sampleGround(p.x,p.y)+2.4,p.y);const col=t.amenity?0xf0bd62:t.tourism?0x65c9b8:t.shop?0xd89ad6:t.historic?0xd98b69:0x9fc3e6;poiColors.push(((col>>16)&255)/255,((col>>8)&255)/255,(col&255)/255);if(t.name&&(t.place||t.amenity||t.tourism||t.historic)){const priority={city:0,town:1,borough:2,suburb:3,village:4,hamlet:5,neighbourhood:6}[t.place]??(t.amenity||t.tourism||t.historic?7:9);placeLabels.push({name:String(t.name).slice(0,42),x:p.x,z:p.y,priority})}}
   used++;
  }else if(kind==='road'||kind==='rail'||((kind==='water'||kind==='coastline')&&(g.type==='LineString'||g.type==='MultiLineString'))){
   const group=kind==='road'?'road_'+(roadColors[t.highway]?t.highway:'unclassified'):kind==='rail'?'rail':kind==='coastline'?'coastline':'waterway';
   if(g.type==='LineString'||g.type==='MultiLineString')toLine(g,group);used++;
  }else{
   let polys=[];if(g.type==='Polygon')polys=[g.coordinates];else if(g.type==='MultiPolygon')polys=g.coordinates;
   const xy=poly=>poly.map(r=>r.map(project));
   for(const poly of polys){let h=0;if(kind==='building'){const raw=Number.parseFloat(t.height||t['building:height']),lv=Number.parseFloat(t['building:levels']);const type=String(t.building||'').toLowerCase();const fallback=['industrial','warehouse','factory','commercial','retail'].includes(type)?8.5:['house','detached','semidetached_house','residential','bungalow'].includes(type)?5.2:6.2;h=Math.max(3,Math.min(85,Number.isFinite(raw)&&raw>0?raw:Number.isFinite(lv)&&lv>0?lv*3.1:fallback))*project.factor}if(kind==='water'&&['sea','ocean'].includes(String(t.water||'').toLowerCase())){const seaGeometry=seaPolygonGeometry(xy(poly));if(seaGeometry){const seaMesh=new THREE.Mesh(seaGeometry,new THREE.MeshBasicMaterial({color:0x12b9c9,transparent:true,opacity:.94,depthWrite:false,side:THREE.DoubleSide}));seaMesh.renderOrder=2;seaMesh.userData.layer='water';seaMesh.userData.seaSurface=true;addLayerObject('water',seaMesh);hasSeaPolygons=true;seaPolygonCount++}}else if(geom[kind])addGeometry(geom[kind],polygonGeometry(xy(poly),h))}
   if(polys.length)used++;
  }
  if((i+1)%300===0){flushGeometry();status('Karte wird aufgebaut … '+(i+1).toLocaleString('de-DE')+' / '+features.length.toLocaleString('de-DE'));await new Promise(resolve=>setTimeout(resolve,0))}
 }
 flushGeometry();
 let yanisCorrectionCount=0;try{yanisCorrectionCount=await addYanisRoadCorrections()}catch(error){console.warn('YANIS-V17-Straßenkorrekturen nicht geladen:',error)}
for(const k of Object.keys(groups)){
  const positions=groups[k];if(!positions.length)continue;
  const isRoad=k.startsWith('road_'),widths={motorway:8,trunk:7,primary:6,secondary:5,tertiary:4,unclassified:3.5,residential:3,living_street:2.8,service:2.3,track:2.4,pedestrian:2,footway:1.2,cycleway:1.5};
  // Alle Koordinaten liegen bereits in Spielmetern. Geometriebreiten dürfen daher NICHT mit visualScale multipliziert werden.
  const width=isRoad?(widths[k.slice(5)]||3):k==='rail'?.9:k==='waterway'?1.65:k==='coastline'?2.4:.6;
  const makeRibbon=(w,extend)=>{const verts=[];for(let i=0;i+5<positions.length;i+=6){
   const ax=positions[i],ay=positions[i+1]+.18,az=positions[i+2],bx=positions[i+3],by=positions[i+4]+.18,bz=positions[i+5],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<.0001)continue;
   const ux=dx/len,uz=dz/len,half=w/2,ex=Math.min(len*.45,extend);
   const sx=ax-ux*ex,sz=az-uz*ex,tx=bx+ux*ex,tz=bz+uz*ex,ox=-uz*half,oz=ux*half;
   verts.push(sx+ox,ay,sz+oz,sx-ox,ay,sz-oz,tx+ox,by,tz+oz,tx+ox,by,tz+oz,sx-ox,ay,sz-oz,tx-ox,by,tz-oz);
  }const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.computeVertexNormals();return geo};
  const group=layerObjects[k]||new THREE.Group();if(!layerObjects[k]){group.userData.layer=k;world.add(group);layerObjects[k]=group}
  if(isRoad){const casing=new THREE.Mesh(makeRibbon(width+.72,width*.9),new THREE.MeshBasicMaterial({color:0x202c34,transparent:true,opacity:.96,depthWrite:false,side:THREE.DoubleSide}));casing.renderOrder=3;group.add(casing)}
  const source=mats[k],material=new THREE.MeshBasicMaterial({color:source.color,transparent:true,opacity:k==='rail'?.98:k==='waterway'?.94:.98,depthWrite:false,side:THREE.DoubleSide});
  const ribbon=new THREE.Mesh(makeRibbon(width,isRoad?width*.55:width*.25),material);ribbon.renderOrder=isRoad?4:3;group.add(ribbon);
 }
 // YANIS widths are source-map pixels; a restrained 0.12 factor keeps them visually consistent with the stylized OGM roads.
 for(const road of yanisRoadCorrections){
  const verts=[],half=Math.max(1.2,road.width*.55)/2;
  for(let i=0;i+1<road.points.length;i++){
   const a=road.points[i],b=road.points[i+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.001)continue;
   const ox=-dz/len*half,oz=dx/len*half;
   verts.push(a.x+ox,.65,a.z+oz,a.x-ox,.65,a.z-oz,b.x+ox,.65,b.z+oz,b.x+ox,.65,b.z+oz,a.x-ox,.65,a.z-oz,b.x-ox,.65,b.z-oz);
  }
  if(!verts.length)continue;
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xe7d6b7,side:THREE.DoubleSide,depthWrite:false}));
  mesh.renderOrder=4;mesh.userData.layer='road';mesh.userData.yanisCorrection=road.id;
  let group=layerObjects.road;if(!group){group=new THREE.Group();group.userData.layer='road';world.add(group);layerObjects.road=group}group.add(mesh);
 }
 if(poiPositions.length){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(poiPositions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(poiColors,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:8.5*project.visualScale,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:1,depthWrite:false}));pts.userData.layer='poi';addLayerObject('poi',pts)}
  placeLabels.sort((a,b)=>a.priority-b.priority);const labelSeen=new Set(),placedLabels=[];let labelCount=0;for(const item of placeLabels){const key=item.name.toLocaleLowerCase('de-DE');if(labelSeen.has(key)||labelCount>=36)continue;if(item.priority>4)continue;const minDistance=(item.priority<=1?34:item.priority<=3?26:20)*project.visualScale;if(placedLabels.some(p=>Math.hypot(item.x-p.x,item.z-p.z)<minDistance))continue;labelSeen.add(key);placedLabels.push(item);labelCount++;const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;const ctx=canvas.getContext('2d');ctx.font='bold 38px -apple-system, BlinkMacSystemFont, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=10;ctx.strokeStyle='rgba(5,13,22,.96)';ctx.strokeText(item.name,384,72,720);ctx.fillStyle=item.priority<=1?'#fff1c8':'#f3f7fa';ctx.fillText(item.name,384,72,720);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const material=new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:true,depthWrite:false});const sprite=new THREE.Sprite(material);const h=(item.priority<=1?5.2:item.priority<=4?3.8:2.8)*project.visualScale;sprite.scale.set(h*5.33,h*1.5,1);sprite.position.set(item.x,sampleGround(item.x,item.z)+h*.8,item.z);sprite.renderOrder=20;sprite.userData.labelPriority=item.priority;placeLabelGroup.add(sprite)}
 const box=new THREE.Box3().setFromObject(world),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
 frameWorld(center,size);loaded=true;
 $('loading').querySelector('b').textContent='3D-Karte aufgebaut';$('loading').querySelector('small').textContent='Ein Finger: drehen · zwei Finger: zoomen und verschieben.';
 $('info').textContent=`Kartendaten: © OpenGTAMap contributors (ODbL 1.0). Darstellung: ${used.toLocaleString('de-DE')} von ${features.length.toLocaleString('de-DE')} Elementen · Gebäude ${featureStats.building.toLocaleString('de-DE')} · Straßen ${featureStats.road.toLocaleString('de-DE')} · Schienen ${featureStats.rail.toLocaleString('de-DE')} · Wasser ${featureStats.water.toLocaleString('de-DE')} · Küstenlinien ${featureStats.coastline.toLocaleString('de-DE')} · Sehenswürdigkeiten ${featureStats.poi.toLocaleString('de-DE')} · Flächen ${featureStats.land.toLocaleString('de-DE')} · abgegrenzte Meeresflächen ${seaPolygonCount} · YANIS-V17-Straßenkorrekturen ${yanisCorrectionCount}. Noch als Modell markiert: ${featureStats.unreviewed.toLocaleString('de-DE')} (${features.length?((featureStats.unreviewed/features.length)*100).toFixed(1).replace('.',','):'0'} % aller Datenelemente). Diese Elemente sind Community-/Modellrekonstruktionen und nicht einzeln manuell geprüft; Straßen nach Typ eingefärbt, Gebäudehöhen teilweise geschätzt.`;
 status('3D bereit');drawPins();applyLayers();
}
async function fetchGeoJSON(){const response=await fetch(DATA_URL,{cache:'no-store'});if(!response.ok)throw new Error('Datenquelle antwortet mit HTTP '+response.status);const buffer=await response.arrayBuffer();const bytes=new Uint8Array(buffer);let text;if(bytes[0]===0x1f&&bytes[1]===0x8b){if(typeof DecompressionStream==='undefined')throw new Error('Dieser Browser unterstützt das Entpacken der Kartendatei nicht.');const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));text=await new Response(stream).text()}else{text=new TextDecoder().decode(buffer)}return JSON.parse(text)}
async function loadData(){if(loaded||loadingData)return;loadingData=true;$('loading').classList.remove('hidden','map-error');$('loading').classList.add('map-loading');status('Lade Daten …');$('loading').querySelector('b').textContent='OpenGTAMap wird geladen …';$('loading').querySelector('small').textContent='Kartendaten werden geladen und anschließend mit dem Höhenmodell verbunden.';try{const data=await fetchGeoJSON();if(!Array.isArray(data.features)||!data.features.length)throw new Error('Die GeoJSON-Datei enthält keine Kartenelemente.');const bounds={minLon:Infinity,maxLon:-Infinity,minLat:Infinity,maxLat:-Infinity};for(const f of data.features)if(f.geometry)scanCoords(f.geometry.coordinates,bounds);if(!Number.isFinite(bounds.minLon))throw new Error('Keine gültigen Koordinaten gefunden.');project=projectFactory(bounds);features=data.features;await addSatelliteBasemap();await buildWorld();await loadTerrain(true);}catch(e){console.error(e);status('Laden fehlgeschlagen');$('loading').querySelector('b').textContent='Kartendaten nicht geladen';$('loading').querySelector('small').textContent=e.message+' – Internetverbindung und Browserzugriff prüfen.';$('info').textContent='Die 3D-Engine läuft, aber die externe Kartendatei konnte nicht verarbeitet werden.'}finally{loadingData=false}}
async function decodeGray16PNG(buffer){
 const bytes=new Uint8Array(buffer),sig=[137,80,78,71,13,10,26,10];
 if(sig.some((v,i)=>bytes[i]!==v))throw new Error('Höhenmodell ist keine gültige PNG-Datei');
 const view=new DataView(buffer);let width=0,height=0,depth=0,colorType=0,interlace=0;const chunks=[];
 for(let p=8;p+12<=bytes.length;){const n=view.getUint32(p);const type=String.fromCharCode(...bytes.slice(p+4,p+8));const data=bytes.subarray(p+8,p+8+n);if(type==='IHDR'){width=view.getUint32(p+8);height=view.getUint32(p+12);depth=bytes[p+16];colorType=bytes[p+17];interlace=bytes[p+20]}else if(type==='IDAT')chunks.push(data);else if(type==='IEND')break;p+=12+n}
 if(depth!==16||colorType!==0||interlace!==0)throw new Error('Erwartet wird ein nicht-interlaced 16-Bit-Graustufen-PNG');
 const total=chunks.reduce((n,a)=>n+a.length,0),packed=new Uint8Array(total);let at=0;for(const a of chunks){packed.set(a,at);at+=a.length}
 const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate'));const raw=new Uint8Array(await new Response(stream).arrayBuffer()),stride=width*2,bpp=2,decoded=new Uint8Array(height*stride);let src=0;
 for(let y=0;y<height;y++){const filter=raw[src++],row=y*stride,prev=row-stride;for(let x=0;x<stride;x++){const v=raw[src++],a=x>=bpp?decoded[row+x-bpp]:0,b=y?decoded[prev+x]:0,cc=y&&x>=bpp?decoded[prev+x-bpp]:0;let q=v;if(filter===1)q=(v+a)&255;else if(filter===2)q=(v+b)&255;else if(filter===3)q=(v+Math.floor((a+b)/2))&255;else if(filter===4){const p=a+b-cc,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-cc),pr=pa<=pb&&pa<=pc?a:pb<=pc?b:cc;q=(v+pr)&255}else if(filter!==0)throw new Error('Unbekannter PNG-Filter '+filter);decoded[row+x]=q}}
 const values=new Uint16Array(width*height);for(let i=0;i<values.length;i++)values[i]=(decoded[i*2]<<8)|decoded[i*2+1];return{width,height,values};
}
async function loadTerrain(autoFrame=false){
 if(terrainMesh){terrainMesh.visible=true;$('layer-terrain').checked=true;status('Gelände bereit');return}
 if(!project){status('Zuerst Kartendaten laden');$('info').textContent='Bitte zuerst die Leonida-Kartendaten laden, damit das Höhenmodell korrekt ausgerichtet werden kann.';return}
 status('Lade 16-Bit-Höhenmodell …');$('info').textContent='Lese das originale 16-Bit-Höhenmodell direkt aus den PNG-Rasterwerten – ohne verlustreiche 8-Bit-Canvas-Konvertierung.';
 try{
  const response=await fetch(DEM_URL,{cache:'force-cache'});if(!response.ok)throw new Error('Höhenmodell antwortet mit HTTP '+response.status);
  const dem=await decodeGray16PNG(await response.arrayBuffer());
  const cols=384,rows=480,positions=[],indices=[],colors=[],elevations=[],ground=[];
  const demPixel=12.0165,demX0=-13318.10,demY0=11265.42;
  const sampleDEM=(x,y)=>{const gx=(x-demX0)/demPixel,gy=(demY0-y)/demPixel,outside=Math.max(0,-gx,gx-(dem.width-1),-gy,gy-(dem.height-1)),cx=Math.max(0,Math.min(dem.width-1,gx)),cy=Math.max(0,Math.min(dem.height-1,gy)),x0=Math.floor(cx),y0=Math.floor(cy),fx=cx-x0,fy=cy-y0,at=(ix,iy)=>dem.values[Math.max(0,Math.min(dem.height-1,iy))*dem.width+Math.max(0,Math.min(dem.width-1,ix))],a=at(x0,y0),b=at(x0+1,y0),c=at(x0,y0+1),d=at(x0+1,y0+1),edge=a*(1-fx)*(1-fy)+b*fx*(1-fy)+c*(1-fx)*fy+d*fx*fy;if(outside>=8)return 28150;const blend=outside<=0?1:1-(outside/8)*(outside/8)*(3-2*outside/8);return 28150+(edge-28150)*blend};
  for(let r=0;r<=rows;r++)for(let col=0;col<=cols;col++){
   const localX=(col/cols-.5)*project.worldWidth,localZ=(r/rows-.5)*project.worldDepth;
   const metricX=localX/project.factor+project.originMetric.x,metricY=-localZ/project.factor+project.originMetric.y;
   const raw=sampleDEM(metricX,metricY),elevation=Math.max(-35,(raw-28150)/46.51);
   positions.push(localX,elevation*project.factor,localZ);elevations.push(elevation);ground.push(elevation);
   const ramp=[[-35,[.015,.13,.24]],[-10,[.02,.24,.34]],[-2,[.025,.34,.39]],[0,[.05,.42,.43]],[.35,[.62,.65,.49]],[1,[.82,.76,.59]],[3,[.42,.58,.34]],[8,[.30,.53,.27]],[20,[.24,.48,.23]],[60,[.20,.42,.21]],[150,[.19,.36,.23]],[350,[.34,.36,.28]],[600,[.48,.45,.35]],[900,[.68,.64,.55]]];
   let color=ramp[ramp.length-1][1];
   for(let j=0;j<ramp.length-1;j++){const [h0,c0]=ramp[j],[h1,c1]=ramp[j+1];if(elevation<=h1){const t=Math.max(0,Math.min(1,(elevation-h0)/(h1-h0)));const smooth=t*t*(3-2*t);color=c0.map((v,k)=>v+(c1[k]-v)*smooth);break}}
   colors.push(color[0],color[1],color[2]);
  }
  for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){const a=r*(cols+1)+col,b=a+1,d=(r+1)*(cols+1)+col,e=d+1;indices.push(a,d,b,b,d,e)}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  terrainGrid={values:ground,cols,rows};addSeaSurface();drapeSatelliteBasemap();for(const group of Object.values(layerObjects))group.traverse(obj=>{if(obj.geometry&&!obj.userData.seaSurface)drapeGeometry(obj.geometry)});terrainMesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,side:THREE.DoubleSide,flatShading:false}));terrainMesh.userData.layer='terrain';terrainMesh.frustumCulled=true;world.add(terrainMesh);
  dem.values=null;$('layer-terrain').checked=true;applyLayers();drawPins();if(autoFrame){const box=new THREE.Box3().setFromObject(world);frameWorld(box.getCenter(new THREE.Vector3()),box.getSize(new THREE.Vector3()))}status('16-Bit-Gelände geladen');$('loading').classList.remove('map-loading','map-error');$('loading').classList.add('hidden');$('loading').querySelector('b').textContent='Leonida-3D-Karte bereit';$('loading').querySelector('small').textContent='Ein Finger: drehen · zwei Finger: zoomen und verschieben.';
  let min=Infinity,max=-Infinity;for(const value of elevations){if(value<min)min=value;if(value>max)max=value}$('info').textContent+=' · Echtes 16-Bit-DEM: '+dem.width+' × '+dem.height+' Pixel; gerendert mit '+cols+' × '+rows+' Geländezellen; Höhenbereich '+Math.round(min)+' bis '+Math.round(max)+' m. Unterwasser-Tiefen sind auf Meereshöhe abgeflacht, damit keine künstlichen Steilwände an Küsten und Kartenrändern entstehen.';
 }catch(e){console.error(e);status('Gelände nicht geladen');$('loading').classList.remove('map-loading','hidden');$('loading').classList.add('map-error');$('loading').querySelector('b').textContent='Gelände konnte nicht geladen werden';$('loading').querySelector('small').textContent=e.message;$('info').textContent='Das 16-Bit-Höhenmodell konnte nicht geladen werden: '+e.message}
}
function applyLayers(){placeLabelGroup.visible=$('layer-poi').checked;if(terrainMesh)terrainMesh.visible=$('layer-terrain').checked;if(layerObjects.road)layerObjects.road.visible=$('layer-road').checked;for(const key of ['building','rail','water','land','poi','vegetation','farmland','industrial','urban','beach',...roadKinds,'waterway','coastline']){const base=key.startsWith('road_')?'road':(key==='waterway'||key==='coastline')?'water':key,el=$('layer-'+base);if(layerObjects[key])layerObjects[key].visible=el?el.checked:true}}
function groundHeight(x,z){return sampleGround(x,z)+3}
function drawPins(){pinGroup.clear();const pins=safePins();$('pins').innerHTML=pins.map((p,i)=>`<div class="pin">📍 ${escapeHTML(p.name)}${Number.isFinite(p.lat)?` <small>(${p.lat.toFixed(4)}, ${p.lon.toFixed(4)})</small>`:''} <button data-focus="${i}">Anzeigen</button> <button data-remove="${i}">Entfernen</button></div>`).join('')||'<p class="muted">Noch keine eigenen Pins.</p>';pins.forEach(p=>{let x=Number(p.x)||0,z=Number(p.z)||0;if(project&&Number.isFinite(p.lon)&&Number.isFinite(p.lat)){const v=project([p.lon,p.lat]);x=v.x;z=v.y}const m=new THREE.Mesh(new THREE.ConeGeometry(2.5,10,8),new THREE.MeshStandardMaterial({color:0xffbd55}));m.position.set(x,groundHeight(x,z),z);pinGroup.add(m)})}
function addPin(name,point=null){if(!name.trim())return;const pins=safePins(),pin={name:name.trim(),created:new Date().toISOString()};const at=point||controls.target;if(project){const ll=project.invert(at.x,at.z);pin.lon=ll[0];pin.lat=ll[1]}else{pin.x=at.x;pin.z=at.z}try{localStorage.setItem('gta6-map3d-pins',JSON.stringify([...pins,pin]));drawPins();$('info').textContent=`Fundort „${pin.name}“ gespeichert.`}catch(e){$('info').textContent='Pin konnte nicht gespeichert werden. Bitte Browser-Speicher prüfen.'}}
function applyMapPreset(name){
 const presets={
  all:['terrain','building','road','rail','water','land','poi','vegetation','farmland','industrial','urban','beach'],
  roads:['road','rail'],
  places:['building','poi','urban','industrial'],
  nature:['terrain','water','land','vegetation','farmland','beach']
 };
 const active=new Set(presets[name]||presets.all);
 for(const key of presets.all){const input=$('layer-'+key);if(input)input.checked=active.has(key)}
 applyLayers();
 if(active.has('terrain')&&!terrainMesh&&project)loadTerrain();
 document.querySelectorAll('[data-map-filter]').forEach(button=>{
  const selected=button.dataset.mapFilter===name;
  button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));
 });
}
document.querySelectorAll('[data-map-filter]').forEach(button=>button.addEventListener('click',()=>applyMapPreset(button.dataset.mapFilter)));
$('kyMapSearch')?.addEventListener('click',()=>{document.querySelector('[data-tab="places"]')?.click();setTimeout(()=>$('pSearch')?.focus(),80)});
for(const key of ['building','road','rail','water','land','poi','vegetation','farmland','industrial','urban','beach'])$('layer-'+key).addEventListener('change',applyLayers);$('layer-terrain').addEventListener('change',()=>{if($('layer-terrain').checked&&!terrainMesh&&project)loadTerrain();else applyLayers()});window.KYREN361LoadMap=loadData;window.KYREN361RefreshMapPins=drawPins;$('load').onclick=loadData;$('viewMode').onclick=()=>{const button=$('viewMode');if(!saved3DView){const offset=camera.position.clone().sub(controls.target);saved3DView={direction:offset.clone().normalize(),distance:offset.length()};const distance=Math.max(80,saved3DView.distance*.78);camera.position.set(controls.target.x,controls.target.y+distance,controls.target.z+.001);button.textContent='3D';button.setAttribute('aria-label','Zur 3D-Kartenansicht wechseln');button.setAttribute('aria-pressed','true');status('2D-Kartenansicht')}else{camera.position.copy(controls.target).addScaledVector(saved3DView.direction,saved3DView.distance);saved3DView=null;button.textContent='2D';button.setAttribute('aria-label','Zur 2D-Kartenansicht wechseln');button.setAttribute('aria-pressed','false');status('3D-Kartenansicht')}controls.update()};$('zoomIn').onclick=()=>{const offset=camera.position.clone().sub(controls.target).multiplyScalar(.78);camera.position.copy(controls.target).add(offset);controls.update()};$('zoomOut').onclick=()=>{const offset=camera.position.clone().sub(controls.target).multiplyScalar(1.28);camera.position.copy(controls.target).add(offset);controls.update()};$('terrain').onclick=loadTerrain;$('reset').onclick=()=>{const box=loaded?new THREE.Box3().setFromObject(world):new THREE.Box3(new THREE.Vector3(-310,-210,-310),new THREE.Vector3(310,210,310));frameWorld(box.getCenter(new THREE.Vector3()),box.getSize(new THREE.Vector3()))};$('night').onclick=()=>{night=!night;scene.background.set(night?0x050b18:0x101820);sun.intensity=night ? 0.35 : 2;$('night').textContent=night?'Tagmodus':'Nachtmodus'};$('addMarker').onclick=()=>{addPin($('markerName').value);$('markerName').value=''};
let down=null;$('viewport').addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});$('viewport').addEventListener('pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(moved>7||!$('markerName').value.trim())return;const rect=renderer.domElement.getBoundingClientRect(),ndc=new THREE.Vector2(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1),ray=new THREE.Raycaster();ray.setFromCamera(ndc,camera);let point=null;if(terrainMesh){const hit=ray.intersectObject(terrainMesh,false)[0];if(hit)point=hit.point}else{const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),v=new THREE.Vector3();if(ray.ray.intersectPlane(plane,v))point=v}if(point){addPin($('markerName').value,point);$('markerName').value=''}else $('info').textContent='Dort konnte kein Kartenpunkt erkannt werden. Bitte näher an die Karte heranzoomen.'});$('pins').onclick=e=>{const focus=e.target.closest('[data-focus]');if(focus){const p=safePins()[Number(focus.dataset.focus)];if(!p)return;let x=Number(p.x)||0,z=Number(p.z)||0;if(project&&Number.isFinite(p.lon)&&Number.isFinite(p.lat)){const v=project([p.lon,p.lat]);x=v.x;z=v.y}const target=new THREE.Vector3(x,groundHeight(x,z),z),viewDirection=camera.position.clone().sub(controls.target).normalize(),currentDistance=camera.position.distanceTo(controls.target),focusDistance=Math.min(currentDistance,220);controls.target.copy(target);camera.position.copy(target).addScaledVector(viewDirection,focusDistance);controls.update();status('Fundort angezeigt: '+p.name);return}const remove=e.target.closest('[data-remove]');if(!remove)return;const pins=safePins();pins.splice(Number(remove.dataset.remove),1);localStorage.setItem('gta6-map3d-pins',JSON.stringify(pins));drawPins()};
const resize=()=>{const w=$('viewport').clientWidth,h=$('viewport').clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))};new ResizeObserver(resize).observe($('viewport'));resize();drawPins();let labelLodFrame=0;function updatePlaceLabelLOD(){const distance=camera.position.distanceTo(controls.target);for(const sprite of placeLabelGroup.children){const priority=sprite.userData.labelPriority;let opacity=1;if(priority===2)opacity=1-THREE.MathUtils.smoothstep(distance,1450*project.visualScale,1850*project.visualScale);else if(priority===3)opacity=1-THREE.MathUtils.smoothstep(distance,980*project.visualScale,1320*project.visualScale);else if(priority>=4)opacity=1-THREE.MathUtils.smoothstep(distance,620*project.visualScale,880*project.visualScale);sprite.material.opacity=opacity;sprite.visible=opacity>.015}}(function animate(){requestAnimationFrame(animate);controls.update();if((labelLodFrame++%8)===0)updatePlaceLabelLOD();renderer.render(scene,camera);if(!window.__KYREN_MAP_READY__){window.__KYREN_MAP_READY__=true;status('3D-Renderer bereit – Kartendaten werden beim Öffnen geladen');}})();
