// Peta interaktif untuk cerita ini. Data ada di folder d/. Citra satelit di Study Area diambil dari Esri.
{
const C={cream:'#FBF6F0',sand:'#F3E6DA',plum:'#3A1E30',mau:'#7A3E56',ter:'#A8522F',ter2:'#C4663E',pea:'#F2BE94',ink:'#4A3A42'};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cache={},get=n=>cache[n]??=fetch('d/'+n+'.json').then(r=>{if(!r.ok)throw Error(n);return r.json()});
const dec=a=>a.map(l=>{let x=0,y=0,o=[];for(let i=0;i<l.length;i+=2){x+=l[i];y+=l[i+1];o.push([x/1e5,y/1e5])}return o});
let popImg;
const people=async()=>{ // kisi penduduk digambar sekali menjadi satu gambar
  if(popImg)return popImg;const g=await get('people');let a=1e9,b=-1e9,c=1e9,d=-1e9;
  for(const[y,x]of g){if(y<a)a=y;if(y>b)b=y;if(x<c)c=x;if(x>d)d=x}a-=60;b+=60;c-=60;d+=60;
  const s=10,k=document.createElement('canvas');k.width=(d-c)/s;k.height=(b-a)/s;const t=k.getContext('2d');
  for(const[y,x,v]of g){t.fillStyle=v<100?'#FBE6D6':v<200?C.pea:v<300?'#DC8F63':v<450?C.ter:C.plum;t.fillRect((x-c-50)/s,(b-y-41)/s,10.3,8.4)}
  return popImg={url:k.toDataURL(),box:[[a/1e5,c/1e5],[b/1e5,d/1e5]],g}};
const slum=h=>h==0?'#FFFFFF':h<3?'#FBE6D6':h<6?'#EFA877':h<12?'#BF5F37':'#7A241C';

window.storyMap=async(id,opt={})=>{
  const el=document.getElementById(id),dark=!!opt.dark;
  const m=L.map(el,{zoomControl:false,attributionControl:false,scrollWheelZoom:false,dragging:!L.Browser.mobile,zoomSnap:.25,minZoom:10.5,maxZoom:17,maxBounds:[[-7.25,107.15],[-6.6,108.1]],fadeAnimation:!calm,zoomAnimation:!calm});
  L.control.zoom({position:opt.zoom||'topright'}).addTo(m);
  L.control.attribution({prefix:false,position:opt.zoom==='bottomright'?'bottomleft':'bottomright'}).addAttribution('Streets © OpenStreetMap contributors, stops from KawalBRT').addTo(m);
  m.setView([-6.918,107.615],13);
  ['area','road','left','right','top','over'].forEach((n,i)=>m.createPane(n).style.zIndex=[350,360,410,420,450,460][i]);m.getPane('over').style.pointerEvents='none';
  const R=Object.fromEntries(['area','road','left','right','top','over'].map(n=>[n,L.canvas({pane:n,padding:.2})]));
  const [st,un,vi,ci,ma,mi,lo,ca]=await Promise.all(['stops','union','villages','city','roads_major','roads_mid','roads_local','catch'].map(get));
  const line=(a,c,w)=>L.polyline(dec(a),{renderer:R.road,pane:'road',color:c,weight:w,interactive:false,smoothFactor:1.2});
  const near=line(lo,dark?'#5E3A50':'#E0CDBF',.8);
  const road=L.layerGroup([line(mi,dark?'#6E465E':'#D3BBAB',1.3),line(ma,dark?'#94607C':'#BFA08F',2)]).addTo(m);
  const lod=()=>m.getZoom()>=13.5&&!el.classList.contains('sat')?near.addTo(m):near.remove();m.on('zoomend',lod);lod();
  const U=Object.fromEntries(un.map(u=>[u.k,u.p]));
  const poly=(p,o,r='area')=>L.polygon(p,{renderer:R[r],pane:r,interactive:false,smoothFactor:.8,...o});
  const Y={
    city:poly(ci[0].p,{fill:false,color:dark?C.pea:C.mau,weight:2,dashArray:'7 6'}),
    circle:poly(U.circle,{color:C.plum,weight:2,fillColor:C.pea,fillOpacity:.75},opt.swipe?'left':'area'),
    walk:poly(U.walk,{color:C.ter,weight:1,fillColor:C.ter2,fillOpacity:.88},opt.swipe?'right':'area'),
    slow:poly(U.slow,{color:C.plum,weight:1,fillColor:C.plum,fillOpacity:.9}),
    reach:L.layerGroup([poly(U.walk,{color:'#fff',weight:3.5,opacity:.8,fill:false},'over'),poly(U.walk,{color:C.plum,weight:1.4,fillColor:C.plum,fillOpacity:.3},'over')]),
    glow:L.layerGroup([poly(U.walk,{color:'#FFD9A8',weight:9,opacity:.16,fillColor:C.ter2,fillOpacity:.45},'left'),poly(U.walk,{color:'#FFD9A8',weight:5,opacity:.25,fill:false},'left'),poly(U.walk,{color:'#FFD9A8',weight:1.6,fill:false},'left')]),
    outline:poly(U.circle,{color:C.plum,weight:2,dashArray:'7 6',fill:false},opt.swipe?'right':'area'),
    slum:L.layerGroup(vi.map(v=>L.polygon(v.p,{renderer:R.top,pane:'top',color:dark?'#5E3A50':'#B89A8A',weight:1,fillColor:slum(v.h),fillOpacity:dark?1:.88}).bindPopup(`<b>${v.n}</b><br>${v.k}<br>${v.h?v.h+' hectares of slum area in 2024':'No slum area recorded in 2024'}`))),
  };
  const cc=[C.ter2,C.pea,C.mau,'#D9A08A','#A8647F','#E9C7A8'];Y.catch=L.layerGroup(ca.map((c,i)=>L.polygon(c.p,{renderer:R.top,pane:'top',color:'#fff',weight:2,fillColor:cc[c.c],fillOpacity:.82}).bindPopup(`<b>${c.n}</b><br>${c.h} hectares${c.k>1?'<br>Two stops, one node':''}`)));
  const mark=st.map(s=>L.circleMarker(s.q,{renderer:R.top,pane:'top',radius:7,color:dark?C.plum:'#fff',weight:2,fillColor:dark?C.pea:C.plum,fillOpacity:1}).bindTooltip(s.n,{direction:'top',offset:[0,-6]}));
  Y.stops=L.layerGroup(mark);
  if(!opt.pick)mark.forEach((k,i)=>k.bindPopup(`<b>${st[i].n}</b><br>${Math.round(st[i].a)}% of the 800 m circle in a 10-minute walk<br>${Math.round(st[i].b)}% at the slower pace`));
  const one=L.layerGroup().addTo(m);
  let peopleOn=null;
  const nodeOf=s=>{const k=/^(IBCC|Santa)/.test(s.n)?'IBCC and Santa Maria':s.n.replace(/ \([NSEW]\)$/,'');return ca.find(c=>c.n===k)};
  const A={m,st,vi,mark,Y,nodeOf,
    async show(n){for(const k in Y)n.includes(k)?Y[k].addTo(m):Y[k].remove();if(n.includes('stops'))mark.forEach(k=>k.bringToFront());
      if(n.includes('people')){const p=await people();if(A.want!==n)return;peopleOn??=L.imageOverlay(p.url,p.box,{pane:'area',opacity:.92});peopleOn.addTo(m)}else peopleOn?.remove()},
    set(n){A.want=n;A.show(n)},
    one(i,parts=['circle','walk','slow']){one.clearLayers();if(i==null)return;const s=st[i];
      if(opt.pick){one.addLayer(L.circle(s.q,{radius:800,renderer:R.left,pane:'left',color:C.pea,weight:2,dashArray:'9 7',fill:false,interactive:false}));one.addLayer(poly(s.p,{stroke:false,fillColor:C.ter2,fillOpacity:.72}));one.addLayer(poly(s.s,{stroke:false,fillColor:'#2A1424',fillOpacity:.6}));for(const[w,o]of[[13,.13],[7,.25],[2.4,1]])one.addLayer(poly(s.p,{color:'#FFD9A8',weight:w,opacity:o,fill:false},'left'));one.addLayer(poly(nodeOf(s).p,{color:'#fff',weight:3,fill:false},'over'));return}
      if(parts.includes('circle'))one.addLayer(L.circle(s.q,{radius:800,renderer:R.area,pane:'area',color:C.plum,weight:2,dashArray:parts.length>1?'7 6':null,fillColor:C.pea,fillOpacity:parts.length>1?.4:.75,interactive:false}));
      if(parts.includes('walk'))one.addLayer(poly(s.p,{color:C.ter,weight:1.5,fillColor:C.ter2,fillOpacity:.85}));
      if(parts.includes('slow'))one.addLayer(poly(s.s,{color:C.plum,weight:1,fillColor:C.plum,fillOpacity:.88}))},
    go(b,pad=[30,30],left=0,low=0){const o={paddingTopLeft:[pad[0]+left,pad[1]],paddingBottomRight:[pad[0],pad[1]+low],duration:1.1};calm?m.fitBounds(b,{...o,animate:false}):m.flyToBounds(b,o)},
    all:()=>L.latLngBounds(st.map(s=>s.q)).pad(.12),
    at:i=>L.latLng(st[i].q).toBounds(1750),cityBox:()=>Y.city.getBounds()};
  m.on('click',async e=>{if(!peopleOn||!m.hasLayer(peopleOn))return;const {g}=await people(),y=e.latlng.lat*1e5,x=e.latlng.lng*1e5;let z=null,q=1e9;for(const c of g){const d=Math.hypot(c[0]-y,c[1]-x);if(d<q){q=d;z=c}}if(q<75)L.popup().setLatLng(e.latlng).setContent(`<b>About ${z[2]} people</b><br>in this one-hectare cell, 2025 estimate`).openOn(m)});
  // Citra satelit Esri sebagai peta dasar. Kalau server tidak terjangkau, peta jalan tetap tampil seperti biasa
  if(opt.base){
    const E='https://server.arcgisonline.com/ArcGIS/rest/services/',T=n=>E+n+'/MapServer/tile/{z}/{y}/{x}';
    m.createPane('sat').style.zIndex=210;m.getPane('sat').style.filter='saturate(.72) contrast(1.04) brightness(1.06)';
    m.createPane('nama').style.zIndex=455;m.getPane('nama').style.pointerEvents='none';
    const sat=L.tileLayer(T('World_Imagery'),{pane:'sat',maxZoom:17}),nama=L.tileLayer(T('Reference/World_Boundaries_and_Places'),{pane:'nama',maxZoom:17});
    const kota=ci[0].p.map(q=>q[0]),luar=[[-7.6,106.8],[-7.6,108.5],[-6.2,108.5],[-6.2,106.8]];
    const redup=L.layerGroup([poly([luar,...kota],{stroke:false,fillColor:'#2A1424',fillOpacity:.66}),poly(ci[0].p,{fill:false,color:'#fff',weight:5,opacity:.95}),poly(ci[0].p,{fill:false,color:'#E07F48',weight:2.5})]);
    const cr='Basemap: Esri, Maxar, Earthstar Geographics, and the GIS User Community';let mau=false,siap=false;
    const atur=()=>{const y=mau&&siap;if(y){redup.addTo(m);nama.addTo(m);road.remove();near.remove();Y.city.remove();m.attributionControl.addAttribution(cr)}else{redup.remove();nama.remove();road.addTo(m);lod();m.attributionControl.removeAttribution(cr)}
      mark.forEach(k=>k.setStyle({fillColor:y?'#F09A5C':C.plum}));el.classList.toggle('sat',y)};
    sat.on('tileload',()=>{if(!siap){siap=true;atur()}});
    A.base=v=>{mau=v;v?sat.addTo(m):sat.remove();atur()};
  }
  new ResizeObserver(()=>m.invalidateSize()).observe(el);
  el.classList.add('ok');return A};

// Peta baru dimuat saat hampir terlihat
window.whenNear=(sel,f)=>{const e=document.querySelector(sel),io=new IntersectionObserver(x=>{if(x[0].isIntersecting){io.disconnect();f().catch(err=>{console.error(err);e.querySelectorAll('.map').forEach(q=>q.dataset.err='1')})}},{rootMargin:'900px 0px'});io.observe(e)};
window.onSlide=(sel,f)=>{const y=innerWidth>760?50:76;const st=[...document.querySelectorAll(sel+' .st')];let now=-1;const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const n=st.indexOf(e.target);if(n!==now){now=n;f(n)}}},{rootMargin:`-${y}% 0px -${99-y}% 0px`});st.forEach(x=>io.observe(x));if(now<0)f(0)};
}
