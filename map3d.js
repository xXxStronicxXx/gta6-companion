import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/utils/BufferGeometryUtils.js';

const DATA_URL='https://opengtamap.org/db/latest/leonida.geojson.gz';
const DEM_URL='https://raw.githubusercontent.com/wpenistone/leonida_gis/master/rasters/heightmap_16bit.png';
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x101820);scene.fog=new THREE.Fog(0x101820,650,2200);
const camera=new THREE.PerspectiveCamera(48,1,.1,6000);camera.position.set(0,420,620);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;$('viewport').appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.maxPolarAngle=Math.PI*.48;controls.minDistance=18;controls.maxDistance=1900;controls.target.set(0,0,0);
scene.add(new THREE.HemisphereLight(0xb9d7e8,0x26312b,2));const sun=new THREE.DirectionalLight(0xffe2b2,2);sun.position.set(-300,600,250);scene.add(sun);
const world=new THREE.Group();scene.add(world);const pinGroup=new THREE.Group();scene.add(pinGroup);
const roadColors={motorway:0xf2b65d,trunk:0xe4a36a,primary:0xd9c18c,secondary:0xbeb7a2,tertiary:0x9ca6a3,unclassified:0x89979a,residential:0x788890,living_street:0x788890,service:0x647780,track:0x849b78,pedestrian:0xb2a58c,footway:0x8ca78a,cycleway:0x77a9a0};
const mats={land:new THREE.MeshStandardMaterial({color:0x52634a,roughness:1}),water:new THREE.MeshStandardMaterial({color:0x167ca0,roughness:.42,metalness:.08}),building:new THREE.MeshStandardMaterial({color:0x858b8e,roughness:.92}),rail:new THREE.LineBasicMaterial({color:0xd1d7df}),waterway:new THREE.LineBasicMaterial({color:0x4d9bb5}),vegetation:new THREE.MeshStandardMaterial({color:0x477b49,roughness:1}),farmland:new THREE.MeshStandardMaterial({color:0xb0a16a,roughness:1}),industrial:new THREE.MeshStandardMaterial({color:0x777d82,roughness:1}),urban:new THREE.MeshStandardMaterial({color:0x9a9287,roughness:1}),beach:new THREE.MeshStandardMaterial({color:0xd9c18a,roughness:1})};
for(const [kind,color] of Object.entries(roadColors))mats['road_'+kind]=new THREE.LineBasicMaterial({color});
const roadKinds=Object.keys(roadColors).map(k=>'road_'+k);
let loaded=false,night=false,features=[],project=null,terrainMesh=null;let featureStats={building:0,road:0,rail:0,water:0,land:0,poi:0,vegetation:0,farmland:0,industrial:0,urban:0,beach:0,unreviewed:0};const layerObjects={};const groups={land:[],water:[],building:[],rail:[],waterway:[],poi:[],...Object.fromEntries(roadKinds.map(k=>[k,[]]))};
const safePins=()=>{try{return JSON.parse(localStorage.getItem('gta6-map3d-pins')||'[]')}catch{return[]}};
function status(s){$('state').textContent=s}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function scanCoords(c,b){if(Array.isArray(c)&&typeof c[0]==='number'&&typeof c[1]==='number'){b.minLon=Math.min(b.minLon,c[0]);b.maxLon=Math.max(b.maxLon,c[0]);b.minLat=Math.min(b.minLat,c[1]);b.maxLat=Math.max(b.maxLat,c[1]);return}if(Array.isArray(c))for(const x of c)scanCoords(x,b)}
function projectFactory(b){const mid=(b.minLat+b.maxLat)/2,sx=111320*Math.cos(mid*Math.PI/180),sz=111320,span=Math.max((b.maxLon-b.minLon)*sx,(b.maxLat-b.minLat)*sz),factor=1200/span,lon0=(b.minLon+b.maxLon)/2,lat0=(b.minLat+b.maxLat)/2;const fn=([lon,lat])=>new THREE.Vector2((lon-lon0)*sx*factor,-(lat-lat0)*sz*factor);fn.invert=(x,z)=>[lon0+x/(sx*factor),lat0-z/(sz*factor)];fn.metric=(x,y)=>new THREE.Vector2((x-lon0*111319.49079327358)*factor,-(y-lat0*111319.49079327358)*factor);fn.factor=factor;return fn}
function polygonGeometry(rings,height=0){if(!rings?.length)return null;const shape=new THREE.Shape();rings[0].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();for(const ring of rings.slice(1)){const p=new THREE.Path();ring.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();shape.holes.push(p)}const g=height>0?new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:1}):new THREE.ShapeGeometry(shape);g.rotateX(-Math.PI/2);if(height===0)g.translate(0,.15,0);return g}
function addGeometry(target,g){if(g){g.computeVertexNormals();target.push(g)}}
function classify(f){const t=f.properties?.tags||f.properties||{},g=f.geometry;if(t.building||t['building:part'])return 'building';if(t.natural==='water'||t.waterway||t.landuse==='reservoir'||t.water)return 'water';if(t.natural==='beach'||t.leisure==='beach'||t.surface==='sand'&&t.natural)return 'beach';if(t.landuse==='forest'||t.natural==='wood'||t.leisure==='park'||t.leisure==='nature_reserve'||t.landuse==='grass')return 'vegetation';if(['farmland','meadow','orchard','vineyard','allotments'].includes(t.landuse))return 'farmland';if(['industrial','port','railway'].includes(t.landuse)||t.industrial)return 'industrial';if(['residential','retail','commercial','construction'].includes(t.landuse))return 'urban';if(t.railway)return 'rail';if(t.highway)return 'road';if(g&&(g.type==='Point'||g.type==='MultiPoint')&&(t.name||t.amenity||t.tourism||t.shop||t.leisure||t.historic||t.place||t.public_transport||t.man_made||t.natural))return 'poi';return 'land'}
function toLine(g,kind){const lines=g.type==='LineString'?[g.coordinates]:g.coordinates;for(const line of lines){let prev=null;const target=groups[kind];if(!target)continue;for(const c of line){const p=project(c);if(prev)target.push(prev.x,.9,prev.y,p.x,.9,p.y);prev=p}}}
async function buildWorld(){
 status('Baue detaillierte 3D-Welt …');
 const geom={land:[],water:[],building:[],vegetation:[],farmland:[],industrial:[],urban:[],beach:[]},poiPositions=[],poiColors=[];
 for(const k of Object.keys(groups))groups[k].length=0;
 featureStats={building:0,road:0,rail:0,water:0,land:0,poi:0,unreviewed:0};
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
   for(const coord of coords){if(!Array.isArray(coord)||typeof coord[0]!=='number')continue;const p=project(coord);poiPositions.push(p.x,2.4,p.y);const col=t.amenity?0xf0bd62:t.tourism?0x65c9b8:t.shop?0xd89ad6:t.historic?0xd98b69:0x9fc3e6;poiColors.push(((col>>16)&255)/255,((col>>8)&255)/255,(col&255)/255)}
   used++;
  }else if(kind==='road'||kind==='rail'||(kind==='water'&&(g.type==='LineString'||g.type==='MultiLineString'))){
   const group=kind==='road'?'road_'+(roadColors[t.highway]?t.highway:'unclassified'):kind==='rail'?'rail':'waterway';
   if(g.type==='LineString'||g.type==='MultiLineString')toLine(g,group);used++;
  }else{
   let polys=[];if(g.type==='Polygon')polys=[g.coordinates];else if(g.type==='MultiPolygon')polys=g.coordinates;
   const xy=poly=>poly.map(r=>r.map(project));
   for(const poly of polys){let h=0;if(kind==='building'){const raw=Number.parseFloat(t.height||t['building:height']),lv=Number.parseFloat(t['building:levels']);h=Math.max(3,Math.min(85,Number.isFinite(raw)&&raw>0?raw:Number.isFinite(lv)&&lv>0?lv*3.1:7))*project.factor}if(geom[kind])addGeometry(geom[kind],polygonGeometry(xy(poly),h))}
   if(polys.length)used++;
  }
  if((i+1)%300===0){flushGeometry();status('Karte wird aufgebaut … '+(i+1).toLocaleString('de-DE')+' / '+features.length.toLocaleString('de-DE'));await new Promise(resolve=>setTimeout(resolve,0))}
 }
 flushGeometry();
 for(const k of Object.keys(groups)){const positions=groups[k];if(!positions.length)continue;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));const line=new THREE.LineSegments(geo,mats[k]);line.userData.layer=k;addLayerObject(k,line)}
 if(poiPositions.length){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(poiPositions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(poiColors,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:5,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.95,depthWrite:false}));pts.userData.layer='poi';addLayerObject('poi',pts)}
 const box=new THREE.Box3().setFromObject(world),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
 controls.target.copy(center);camera.position.set(center.x+size.x*.28,Math.max(size.x,size.z)*.58,center.z+size.z*.6);controls.update();loaded=true;
 $('loading').querySelector('b').textContent='3D-Karte aufgebaut';$('loading').querySelector('small').textContent='Ein Finger: drehen · zwei Finger: zoomen und verschieben.';
 $('info').textContent=`Darstellung: ${used.toLocaleString('de-DE')} von ${features.length.toLocaleString('de-DE')} Elementen · Gebäude ${featureStats.building.toLocaleString('de-DE')} · Straßen ${featureStats.road.toLocaleString('de-DE')} · Schienen ${featureStats.rail.toLocaleString('de-DE')} · Wasser ${featureStats.water.toLocaleString('de-DE')} · Sehenswürdigkeiten ${featureStats.poi.toLocaleString('de-DE')} · Flächen ${featureStats.land.toLocaleString('de-DE')}. Als Modell markiert: ${featureStats.unreviewed.toLocaleString('de-DE')}. Straßen nach Typ eingefärbt; Gebäudehöhen teilweise geschätzt.`;
 status('3D bereit');drawPins();applyLayers();
}
async function fetchGeoJSON(){const response=await fetch(DATA_URL,{cache:'no-store'});if(!response.ok)throw new Error('Datenquelle antwortet mit HTTP '+response.status);const buffer=await response.arrayBuffer();const bytes=new Uint8Array(buffer);let text;if(bytes[0]===0x1f&&bytes[1]===0x8b){if(typeof DecompressionStream==='undefined')throw new Error('Dieser Browser unterstützt das Entpacken der Kartendatei nicht.');const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));text=await new Response(stream).text()}else{text=new TextDecoder().decode(buffer)}return JSON.parse(text)}
async function loadData(){if(loaded)return;status('Lade Daten …');$('loading').querySelector('b').textContent='OpenGTAMap wird geladen …';try{const data=await fetchGeoJSON();if(!Array.isArray(data.features)||!data.features.length)throw new Error('Die GeoJSON-Datei enthält keine Kartenelemente.');const bounds={minLon:Infinity,maxLon:-Infinity,minLat:Infinity,maxLat:-Infinity};for(const f of data.features)if(f.geometry)scanCoords(f.geometry.coordinates,bounds);if(!Number.isFinite(bounds.minLon))throw new Error('Keine gültigen Koordinaten gefunden.');project=projectFactory(bounds);features=data.features;await buildWorld();}catch(e){console.error(e);status('Laden fehlgeschlagen');$('loading').querySelector('b').textContent='Kartendaten nicht geladen';$('loading').querySelector('small').textContent=e.message+' – Internetverbindung und Browserzugriff prüfen.';$('info').textContent='Die 3D-Engine läuft, aber die externe Kartendatei konnte nicht verarbeitet werden.'}}
async function loadTerrain(){
 if(terrainMesh){terrainMesh.visible=true;$('layer-terrain').checked=true;status('Gelände bereit');return}
 if(!project){status('Zuerst Kartendaten laden');$('info').textContent='Bitte zuerst die Leonida-Kartendaten laden, damit das Höhenmodell korrekt ausgerichtet werden kann.';return}
 status('Lade Höhenmodell …');$('info').textContent='Das 16-Bit-Höhenmodell wird geladen. Für die Browserdarstellung wird die Bildhöhe derzeit auf 8 Bit reduziert; feine Höhenstufen sind daher vereinfacht.';
 try{
  const response=await fetch(DEM_URL);if(!response.ok)throw new Error('Höhenmodell antwortet mit HTTP '+response.status);
  const blob=await response.blob(),bitmap=await createImageBitmap(blob),canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);const pixels=ctx.getImageData(0,0,bitmap.width,bitmap.height).data;
  // Georeferenzierung laut Leonida-GIS: EPSG:4087, Rasterursprung und Pixelgröße in Metern.
  const X0=-13318.10,Y0=11265.42,DX=12.0165,DY=-12.0165;
  const cols=Math.min(180,bitmap.width-1),rows=Math.min(220,bitmap.height-1),positions=[],indices=[],colors=[];
  const xStart=-10721.65,xEnd=3876.15,yStart=-8557.13,yEnd=9704.21;
  const minCol=Math.max(0,Math.floor((xStart-X0)/DX)),maxCol=Math.min(bitmap.width-1,Math.ceil((xEnd-X0)/DX));
  const minRow=Math.max(0,Math.floor((yEnd-Y0)/DY)),maxRow=Math.min(bitmap.height-1,Math.ceil((yStart-Y0)/DY));
  for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
   const gx=minCol+(maxCol-minCol)*c/cols,gy=minRow+(maxRow-minRow)*r/rows,ix=Math.min(bitmap.width-1,Math.round(gx)),iy=Math.min(bitmap.height-1,Math.round(gy)),idx=(iy*bitmap.width+ix)*4;
   const gray=pixels[idx],raw=28150+(gray/255)*(65358-28150),elevation=Math.max(0,(raw-28150)/46.51);
   const metricX=X0+gx*DX,metricY=Y0+gy*DY,local=project.metric(metricX,metricY);
   positions.push(local.x,elevation*project.factor,local.y);
   let color;if(gray<3){color=[.035,.25,.36]}else if(elevation<8){color=[.72,.68,.48]}else if(elevation<35){color=[.28,.43,.25]}else if(elevation<120){color=[.22,.39,.23]}else if(elevation<300){color=[.36,.38,.27]}else if(elevation<550){color=[.43,.39,.32]}else{color=[.62,.61,.56]}const shade=.88+(gray%7)*.018;colors.push(color[0]*shade,color[1]*shade,color[2]*shade);
  }
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=r*(cols+1)+c,b=a+1,d=(r+1)*(cols+1)+c,e=d+1;indices.push(a,d,b,b,d,e)}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  terrainMesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,side:THREE.DoubleSide}));terrainMesh.userData.layer='terrain';world.add(terrainMesh);bitmap.close();$('layer-terrain').checked=true;applyLayers();drawPins();status('Gelände geladen');$('info').textContent+=` Höhenmodell: ${bitmap.width} × ${bitmap.height} Pixel, auf ${cols} × ${rows} Geländeflächen reduziert. Höhenangaben stammen aus dem Leonida-GIS-Projekt; die Browserdarstellung ist eine vereinfachte 8-Bit-Abtastung.`;
 }catch(e){console.error(e);status('Gelände nicht geladen');$('info').textContent='Das Höhenmodell konnte nicht geladen werden: '+e.message+' Prüfe Internetverbindung und GitHub-Rohdatenzugriff.'}
}
function applyLayers(){if(terrainMesh)terrainMesh.visible=$('layer-terrain').checked;for(const key of ['building','rail','water','land','poi','vegetation','farmland','industrial','urban','beach',...roadKinds,'waterway']){const base=key.startsWith('road_')?'road':key==='waterway'?'water':key,el=$('layer-'+base);if(layerObjects[key])layerObjects[key].visible=el?el.checked:true}}
function groundHeight(x,z){if(!terrainMesh)return 5;const ray=new THREE.Raycaster(new THREE.Vector3(x,2500,z),new THREE.Vector3(0,-1,0));const hit=ray.intersectObject(terrainMesh,false)[0];return hit?hit.point.y+3:5}
function drawPins(){pinGroup.clear();const pins=safePins();$('pins').innerHTML=pins.map((p,i)=>`<div class="pin">📍 ${escapeHTML(p.name)}${Number.isFinite(p.lat)?` <small>(${p.lat.toFixed(4)}, ${p.lon.toFixed(4)})</small>`:''} <button data-remove="${i}">Entfernen</button></div>`).join('')||'<p class="muted">Noch keine eigenen Pins.</p>';pins.forEach(p=>{let x=Number(p.x)||0,z=Number(p.z)||0;if(project&&Number.isFinite(p.lon)&&Number.isFinite(p.lat)){const v=project([p.lon,p.lat]);x=v.x;z=v.y}const m=new THREE.Mesh(new THREE.ConeGeometry(2.5,10,8),new THREE.MeshStandardMaterial({color:0xffbd55}));m.position.set(x,groundHeight(x,z),z);pinGroup.add(m)})}
function addPin(name,point=null){if(!name.trim())return;const pins=safePins(),pin={name:name.trim(),created:new Date().toISOString()};const at=point||controls.target;if(project){const ll=project.invert(at.x,at.z);pin.lon=ll[0];pin.lat=ll[1]}else{pin.x=at.x;pin.z=at.z}try{localStorage.setItem('gta6-map3d-pins',JSON.stringify([...pins,pin]));drawPins();$('info').textContent=`Fundort „${pin.name}“ gespeichert.`}catch(e){$('info').textContent='Pin konnte nicht gespeichert werden. Bitte Browser-Speicher prüfen.'}}
for(const key of ['building','road','rail','water','land','poi','terrain','vegetation','farmland','industrial','urban','beach'])$('layer-'+key).addEventListener('change',applyLayers);$('load').onclick=loadData;$('terrain').onclick=loadTerrain;$('reset').onclick=()=>{const c=loaded?new THREE.Box3().setFromObject(world).getCenter(new THREE.Vector3()):new THREE.Vector3(0,0,0),b=loaded?new THREE.Box3().setFromObject(world).getSize(new THREE.Vector3()):new THREE.Vector3(620,420,620);controls.target.copy(c);camera.position.set(c.x+Math.max(b.x,b.z)*.28,c.y+Math.max(b.x,b.z)*.58,c.z+Math.max(b.x,b.z)*.6);controls.update()};$('night').onclick=()=>{night=!night;scene.background.set(night?0x050b18:0x101820);sun.intensity=night?.35:2;$('night').textContent=night?'Tagmodus':'Nachtmodus'};$('addMarker').onclick=()=>{addPin($('markerName').value);$('markerName').value=''};
let down=null;$('viewport').addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});$('viewport').addEventListener('pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(moved>7||!$('markerName').value.trim())return;const rect=renderer.domElement.getBoundingClientRect(),ndc=new THREE.Vector2(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1),ray=new THREE.Raycaster();ray.setFromCamera(ndc,camera);let point=null;if(terrainMesh){const hit=ray.intersectObject(terrainMesh,false)[0];if(hit)point=hit.point}else{const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),v=new THREE.Vector3();if(ray.ray.intersectPlane(plane,v))point=v}if(point){addPin($('markerName').value,point);$('markerName').value=''}else $('info').textContent='Dort konnte kein Kartenpunkt erkannt werden. Bitte näher an die Karte heranzoomen.'});$('pins').onclick=e=>{const b=e.target.closest('[data-remove]');if(!b)return;const pins=safePins();pins.splice(Number(b.dataset.remove),1);localStorage.setItem('gta6-map3d-pins',JSON.stringify(pins));drawPins()};
const resize=()=>{const w=$('viewport').clientWidth,h=$('viewport').clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};new ResizeObserver(resize).observe($('viewport'));resize();drawPins();(function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);if(!window.__KYREN_MAP_READY__){window.__KYREN_MAP_READY__=true;status('3D-Renderer bereit');}})();
