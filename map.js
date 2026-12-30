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
  const m=L.map(el,{zoomControl:false,attributionControl:false,scrollWheelZoom:false,dragging:!L.Browser.mobile,zoomSnap:.25,minZoom:opt.region?7.5:10.5,maxZoom:17,maxBounds:opt.region?[[-11,104],[-3,111]]:[[-7.25,107.15],[-6.6,108.1]],fadeAnimation:!calm,zoomAnimation:!calm});
  L.control.zoom({position:opt.zoom||'topright'}).addTo(m);
  L.control.attribution({prefix:false,position:opt.zoom==='bottomright'?'bottomleft':'bottomright'}).addAttribution('Streets © OpenStreetMap contributors, stops from KawalBRT').addTo(m);
  m.setView([-6.918,107.615],13);
  ['area','road','left','right','top','over'].forEach((n,i)=>m.createPane(n).style.zIndex=[350,360,410,420,450,460][i]);m.getPane('over').style.pointerEvents='none';
  m.createPane('alas').style.zIndex=300;const R=Object.fromEntries(['alas','area','road','left','right','top','over'].map(n=>[n,L.canvas({pane:n,padding:.2})]));
  const [st,un,vi,ci,ma,mi,lo,ca,kc]=await Promise.all(['stops','union','villages','city','roads_major','roads_mid','roads_local','catch','districts'].map(get));
  const line=(a,c,w)=>L.polyline(dec(a),{renderer:R.road,pane:'road',color:c,weight:w,interactive:false,smoothFactor:1.2});
  const near=line(lo,dark?'#6A4459':'#B5937F',dark?.8:1);
  const road=L.layerGroup([line(mi,dark?'#6E465E':'#D3BBAB',1.3),line(ma,dark?'#94607C':'#BFA08F',2)]).addTo(m);
  // Jalan kecil baru muncul saat peta diperbesar
  let jalan=true;const lod=()=>{jalan?road.addTo(m):road.remove();jalan&&m.getZoom()>=14.4?near.addTo(m):near.remove()};m.on('zoomend',lod);
  const U=Object.fromEntries(un.map(u=>[u.k,u.p]));
  const poly=(p,o,r='area')=>L.polygon(p,{renderer:R[r],pane:r,interactive:false,smoothFactor:.8,...o});
  const Y={
    city:L.layerGroup(),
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
    go(b,pad=[30,30],left=0,low=0,right=0){const o={paddingTopLeft:[pad[0]+left,pad[1]],paddingBottomRight:[pad[0]+right,pad[1]+low],duration:1.1};calm?m.fitBounds(b,{...o,animate:false}):m.flyToBounds(b,o)},
    all:()=>L.latLngBounds(st.map(s=>s.q)).pad(.12),
    at:i=>L.latLng(st[i].q).toBounds(1750),cityBox:()=>L.latLngBounds(ci[0].p.flat(2))};
  m.on('click',async e=>{if(!peopleOn||!m.hasLayer(peopleOn))return;const {g}=await people(),y=e.latlng.lat*1e5,x=e.latlng.lng*1e5;let z=null,q=1e9;for(const c of g){const d=Math.hypot(c[0]-y,c[1]-x);if(d<q){q=d;z=c}}if(q<75)L.popup().setLatLng(e.latlng).setContent(`<b>About ${z[2]} people</b><br>in this one-hectare cell, 2025 estimate`).openOn(m)});
  // Bidang kota dari shp batas kelurahan, supaya titik halte tidak menyatu dengan citra
  const DUNIA=[[-11,104],[-11,111],[-3,111],[-3,104]],luar=o=>poly([DUNIA,...ci[0].p.map(q=>q[0])],{stroke:false,fillColor:'#2A1424',fillOpacity:o},'alas');
  const bidang=()=>[...vi.map(v=>poly(v.p,{color:'#D3B09E',weight:.8,fillColor:'#FBE9DA',fillOpacity:.86},'alas')),poly(ci[0].p,{fill:false,color:'#fff',weight:5},'alas'),poly(ci[0].p,{fill:false,color:C.ter2,weight:2.5},'alas')];
  // Peta administrasi: warna dan nama kecamatan, garis kelurahan, nama wilayah tetangga
  const WARNA=['#FBE3CF','#F3D3D3','#F7EBC9','#E3D6E8','#DCE5D6','#F2DCC0'];
  const teks=(c,n,k)=>L.marker(c,{interactive:false,keyboard:false,pane:'label',icon:L.divIcon({className:'adm '+k,html:`<span>${n}</span>`,iconSize:[0,0]})});
  m.createPane('label').style.zIndex=455;m.getPane('label').style.pointerEvents='none';
  const administrasi=()=>[...kc.map(k=>poly(k.p.map(q=>[q]),{color:'#9A6B62',weight:1.6,fillColor:WARNA[k.w],fillOpacity:.93},'alas')),...vi.map(v=>poly(v.p,{color:'#C9A596',weight:.6,fill:false},'alas')),poly(ci[0].p,{fill:false,color:'#fff',weight:6},'alas'),poly(ci[0].p,{fill:false,color:'#5A1238',weight:2.6},'alas'),
    ...kc.map(k=>teks(k.c,k.n,'kec')),...[[[-6.893,107.542],'Cimahi City'],[[-6.852,107.565],'West Bandung Regency'],[[-6.868,107.70],'Bandung Regency'],[[-6.985,107.63],'Bandung Regency']].map(([c,n])=>teks(c,n,'luar'))];
  const besar=()=>{const z=m.getZoom();return z<12.2?5:z<13.2?6.5:8};let kontras=!dark;
  const titikGaya=y=>{kontras=y;mark.forEach(k=>{k.setStyle(y?{fillColor:'#5A1238',color:'#fff',weight:2}:{fillColor:C.pea,color:C.plum,weight:2});k.setRadius(besar())})};m.on('zoomend',()=>mark.forEach(k=>k.setRadius(besar())));
  // Citra satelit yang ikut disimpan di folder a/, supaya peta dasar selalu muncul walau server Esri tidak terjangkau
  const KREDIT='Imagery: <a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024)';
  const citra=()=>{if(!m.getPane('sat0')){m.createPane('sat0').style.zIndex=205;m.getPane('sat0').style.filter='saturate(.85) contrast(1.05) brightness(1.55)'}
    return [['luas', [[-8.05923, 105.82031], [-5.61599, 109.33594]]], ['raya', [[-7.36247, 107.05078], [-6.5773, 108.10547]]], ['kota', [[-6.99186, 107.51221], [-6.79554, 107.77588]]]].map(([n,b])=>L.imageOverlay('a/sat_'+n+'.webp',b,{pane:'sat0',interactive:false}))};
  // Peta dasar yang sama untuk semua peta: citra satelit, lalu bidang Kota Bandung
  m.createPane('sat').style.zIndex=210;m.getPane('sat').style.filter='saturate(.8) brightness(.95)';
  const sat=L.layerGroup([...citra(),L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{pane:'sat',maxZoom:17})]).addTo(m);
  m.attributionControl.addAttribution(KREDIT+', Esri, Maxar, Earthstar Geographics, and the GIS User Community');
  const terang=L.layerGroup([luar(.72),...bidang()]),adm=L.layerGroup([luar(.6),...administrasi()]),gelap=L.layerGroup([luar(.8),poly(ci[0].p,{color:C.pea,weight:1.5,opacity:.7,fillColor:'#2A1424',fillOpacity:.62},'alas')]);
  A.dasar=(b,j=true)=>{terang.remove();gelap.remove();adm.remove();if(b==='adm')adm.addTo(m);if(b==='terang')terang.addTo(m);if(b==='gelap')gelap.addTo(m);jalan=j;lod();titikGaya(b==='terang'||b==='adm');el.classList.toggle('kecil',m.getZoom()<12)};m.on('zoomend',()=>el.classList.toggle('kecil',m.getZoom()<12));
  A.dasar(dark?'gelap':'terang');
  // Lima wilayah Cekungan Bandung. Hanya dipakai di slide pertama
  if(opt.region){
    const rg=await get('region'),inti=n=>/City/.test(n),info={'Bandung City':'Core urban area. All 38 stops are here.','Cimahi City':'Core urban area','Sumedang Regency':'Surrounding area. Only five of its districts belong to the planning area.'};
    const at={'Bandung City':[-6.9,107.735,'right'],'Cimahi City':[-6.845,107.545,'top'],'Bandung Regency':[-7.09,107.6,'center'],'West Bandung Regency':[-6.94,107.42,'center'],'Sumedang Regency':[-6.83,107.85,'center']};
    const isi=rg.map(r=>L.polygon(r.p,{renderer:R.top,pane:'top',color:'#FFE3C4',weight:inti(r.n)?2.5:1.5,dashArray:r.n[0]==='S'?'6 6':null,fillColor:inti(r.n)?'#F09A5C':'#A8647F',fillOpacity:r.n==='Bandung City'?.92:inti(r.n)?.72:r.n[0]==='S'?.28:.5}).bindPopup(`<b>${r.n}</b><br>${info[r.n]||'Surrounding area'}`));
    const nama=rg.map(r=>L.marker(at[r.n].slice(0,2),{interactive:false,keyboard:false,icon:L.divIcon({className:'rl '+at[r.n][2]+(inti(r.n)?' in':''),html:`<span>${r.n}</span>`,iconSize:[0,0]})}));
    const titik=st.map(s=>L.circleMarker(s.q,{renderer:R.over,pane:'over',radius:2.2,stroke:false,fillColor:C.plum,fillOpacity:1,interactive:false}));
    // Jaringan angkutan: kereta, bus, dan angkot yang ada sekarang, lalu 18 rute BRT yang direncanakan
    const net=await get('network'),garis=(l,c,w,o=1)=>L.polyline(dec(l),{renderer:R.top,pane:'top',color:c,weight:w,opacity:o,interactive:false,smoothFactor:1.1});
    const tepi=[poly([[[-11,104],[-11,111],[-3,111],[-3,104]]],{stroke:false,fillColor:'#2A1424',fillOpacity:.5}),...rg.map(r=>poly(r.p,{color:'#E9C7D3',weight:inti(r.n)?1.6:1.1,fillColor:{'Bandung City':'#8A3F5E','Cimahi City':'#6E4A7A','Bandung Regency':'#4A2A44','West Bandung Regency':'#3A3350','Sumedang Regency':'#33404A'}[r.n],fillOpacity:inti(r.n)?.86:.68}))];
    const kini=[garis(net.mini,'#D79AB8',1.4),garis(net.bus,'#F2A65E',2.4),garis(net.rail,'#2A1424',5),garis(net.rail,'#FFFFFF',2.6)];
    const brt=net.brt.map(b=>{const g=L.polyline(dec(b.l),{renderer:R.top,pane:'top',color:'#F09A5C',weight:2.6,smoothFactor:1.1});g.n=b.n;return g});
    let nyala=[];const redup=()=>{nyala.forEach(g=>g.setStyle({color:'#F09A5C',weight:2.6}));nyala=[]};
    const pilih=e=>{L.DomEvent.stop(e);redup();const p=m.latLngToLayerPoint(e.latlng);nyala=brt.filter(g=>{const q=g.closestLayerPoint(p);return q&&q.distance<6});nyala.forEach(g=>g.setStyle({color:'#FFFFFF',weight:4}).bringToFront());
      L.popup({maxHeight:220}).setLatLng(e.latlng).setContent(`<b>${nyala.length>1?nyala.length+' routes pass here':'Planned route'}</b><br>`+nyala.map(g=>g.n).join('<br>')).openOn(m)};
    brt.forEach(g=>g.on('click',pilih));m.on('popupclose',redup);
    const titik2=st.map(s=>L.circleMarker(s.q,{renderer:R.over,pane:'over',radius:2.6,color:C.plum,weight:1,fillColor:'#FFF3E4',fillOpacity:1,interactive:false}));
    const wil=[null,L.layerGroup([...isi,...nama,...titik]),L.layerGroup([...tepi,...kini,...nama]),L.layerGroup([...tepi,...brt,...titik2,...nama])];
    A.region=v=>{wil.forEach((w,k)=>{if(w&&k!==v)w.remove()});if(wil[v])wil[v].addTo(m);if(v===1)isi.slice(-1)[0].bringToFront();A.dasar(v===4?'adm':v?null:'gelap',!v)};
    A.netBox=()=>L.latLngBounds([-7.13,107.38],[-6.74,107.86]);A.brtBox=()=>L.latLngBounds([-7.08,107.44],[-6.79,107.83]);
    A.regionBox=()=>L.latLngBounds([-7.32,107.18],[-6.58,108.14]);
  }
  new ResizeObserver(()=>m.invalidateSize()).observe(el);
  el.classList.add('ok');return A};

// Peta baru dimuat saat hampir terlihat
window.whenNear=(sel,f)=>{const e=document.querySelector(sel),io=new IntersectionObserver(x=>{if(x[0].isIntersecting){io.disconnect();f().catch(err=>{console.error(err);e.querySelectorAll('.map').forEach(q=>q.dataset.err='1')})}},{rootMargin:'900px 0px'});io.observe(e)};
window.onSlide=(sel,f)=>{const y=innerWidth>760?50:76;const st=[...document.querySelectorAll(sel+' .st')];let now=-1;const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const n=st.indexOf(e.target);if(n!==now){now=n;f(n)}}},{rootMargin:`-${y}% 0px -${99-y}% 0px`});st.forEach(x=>io.observe(x));if(now<0)f(0)};
}
