// Merges disputed areas into their country, splits off overseas parts, links territories to their country,
// and marks the independent countries that can be guessed (properties.c).
const t=JSON.parse(require('fs').readFileSync(process.argv[2]));
const tj=require('topojson-client');
const UN=new Set(require('./un.js'));
const o=t.objects.countries;
const merge={"Somaliland":"Somalia","Northern Cyprus":"Cyprus"};
const by=()=>Object.fromEntries(o.geometries.map(g=>[g.properties.name,g]));
let B=by();
for(const [a,b] of Object.entries(merge)){const m=tj.mergeArcs(t,[B[a],B[b]]);B[b].type=m.type;B[b].arcs=m.arcs;}
o.geometries=o.geometries.filter(g=>!merge[g.properties.name]);
for(const g of o.geometries) if(UN.has(g.properties.name)) g.properties.c=1;

// overseas parts drawn inside a country's shape that should not count: [country, new name, lon/lat box]
const split=[
 ["France","French Guiana",[-55,1,-51,6.5]],["France","Guadeloupe",[-62,15.7,-60.9,16.6]],["France","Martinique",[-61.3,14.3,-60.7,15]],
 ["France","Réunion",[55,-21.5,56,-20.7]],["France","Mayotte",[44.8,-13.2,45.4,-12.5]],
 ["Netherlands","Caribbean Netherlands",[-69,11.8,-62.8,17.8]],["New Zealand","Tokelau",[-173,-10,-171,-8]]];
const inBox=(c,b)=>c[0]>=b[0]&&c[0]<=b[2]&&c[1]>=b[1]&&c[1]<=b[3];
const extra={};
B=by();
for(const [cn,nm,box] of split){
  const g=B[cn]; if(g.type!=='MultiPolygon') throw cn;
  const keep=[],out=[];
  for(const p of g.arcs){const f=tj.feature(t,{type:'Polygon',arcs:p});const r=f.geometry.coordinates[0];
    const c=[r.reduce((s,x)=>s+x[0],0)/r.length,r.reduce((s,x)=>s+x[1],0)/r.length];(inBox(c,box)?out:keep).push(p)}
  if(!out.length) throw nm+' not found';
  g.arcs=keep; extra[nm]=extra[nm]||{type:'MultiPolygon',arcs:[],properties:{name:nm,p:cn}}; extra[nm].arcs.push(...out);
  console.error(nm, out.length,'parts');
}
// separate territories: which country they belong to
const parent={"Greenland":"Denmark","Faroe Islands":"Denmark",
 "Jersey":"United Kingdom","Guernsey":"United Kingdom","Isle of Man":"United Kingdom","Anguilla":"United Kingdom","Bermuda":"United Kingdom","British Virgin Islands":"United Kingdom","Cayman Islands":"United Kingdom","Falkland Islands":"United Kingdom","Montserrat":"United Kingdom","Pitcairn Islands":"United Kingdom","Saint Helena":"United Kingdom","South Georgia":"United Kingdom","British Indian Ocean Territory":"United Kingdom","Turks and Caicos Islands":"United Kingdom",
 "Puerto Rico":"United States","Guam":"United States","U.S. Virgin Islands":"United States","Northern Mariana Islands":"United States","American Samoa":"United States",
 "Saint Pierre and Miquelon":"France","Wallis and Futuna":"France","Saint Martin":"France","Saint Barthélemy":"France","French Polynesia":"France","New Caledonia":"France","French Southern Lands":"France",
 "Aruba":"Netherlands","Curaçao":"Netherlands","Sint Maarten":"Netherlands","Cook Islands":"New Zealand","Niue":"New Zealand",
 "Norfolk Island":"Australia","Heard and McDonald Islands":"Australia","Hong Kong":"China","Macao":"China","Åland":"Finland"};
for(const g of o.geometries) if(parent[g.properties.name]) g.properties.p=parent[g.properties.name];
o.geometries.push(...Object.values(extra));   // appended, so existing puzzle codes keep working
const have=new Set(o.geometries.map(g=>g.properties.name));
console.error('missing:',[...UN].filter(n=>!have.has(n)),'unknown parents:',Object.keys(parent).filter(n=>!have.has(n)),'playable:',o.geometries.filter(g=>g.properties.c).length,'total',o.geometries.length);
process.stdout.write(JSON.stringify(t));
