const t=JSON.parse(require('fs').readFileSync(process.argv[2]));
const UN=new Set(require('./un.js'));
const o=t.objects.countries;
const merge={"Somaliland":"Somalia","Northern Cyprus":"Cyprus"};
const by=Object.fromEntries(o.geometries.map(g=>[g.properties.name,g]));
const polys=g=>g.type==='Polygon'?[g.arcs]:g.arcs;
for(const [a,b] of Object.entries(merge)){const A=by[a],B=by[b];B.arcs=[...polys(B),...polys(A)];B.type='MultiPolygon';}
o.geometries=o.geometries.filter(g=>!merge[g.properties.name]);
for(const g of o.geometries) if(UN.has(g.properties.name)) g.properties.c=1;
const have=new Set(o.geometries.map(g=>g.properties.name));
console.error('missing:',[...UN].filter(n=>!have.has(n)),'playable:',o.geometries.filter(g=>g.properties.c).length,'total',o.geometries.length);
process.stdout.write(JSON.stringify(t));
