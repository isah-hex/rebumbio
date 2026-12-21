/* Reporte de ventas. Solo LEE la tabla "pedidos"; no modifica nada. */
(() => {
const TIPOS={domicilio:"A domicilio",llevar:"Para llevar",mesa:"Comer aquí"};
const pesos=n=>"$"+n.toLocaleString("es-MX",{maximumFractionDigits:2});
const suma=a=>a.reduce((s,p)=>s+Number(p.total),0);

async function leer(desde){
  const todo=[];
  for(let i=0;;i+=500){ /* por bloques, para no perder pedidos si son muchos */
    const{data,error}=await sb.from("pedidos").select("id,creado,tipo,total,estado,items")
      .gte("creado",desde.toISOString()).order("id").range(i,i+499);
    if(error)throw error;
    todo.push(...data);
    if(data.length<500)return todo;
  }
}

const tabla=(enc,filas)=>el("table",{},
  el("thead",{},el("tr",{},enc.map(x=>el("th",{},x)))),
  el("tbody",{},filas.map(f=>el("tr",{},f.map(x=>el("td",{},x))))));

function bloque(titulo,lista){
  const vendidos=lista.filter(p=>p.estado==="entregado");
  const pendientes=lista.filter(p=>p.estado!=="entregado"&&p.estado!=="cancelado");
  const prods=new Map();
  vendidos.forEach(p=>(p.items||[]).forEach(i=>{
    if(i.n.startsWith("Envío ("))return;
    const k=i.n+" ("+pesos(Number(i.p))+")"; /* el precio distingue Oreo frappé de Oreo malteada */
    prods.set(k,(prods.get(k)||0)+Number(i.c));
  }));
  const top=[...prods].sort((a,b)=>b[1]-a[1]).slice(0,10);
  return el("div",{class:"card"},
    el("h2",{},titulo),
    el("b",{},"Total vendido: "+pesos(suma(vendidos))),
    el("div",{class:"mut"},"Pedidos entregados: "+vendidos.length),
    pendientes.length?el("div",{class:"amb-t"},"Sin entregar (no sumados): "+pendientes.length+" por "+pesos(suma(pendientes))):"",
    tabla(["Tipo","Pedidos","Importe"],Object.keys(TIPOS).map(t=>{
      const a=vendidos.filter(p=>p.tipo===t);return[TIPOS[t],a.length,pesos(suma(a))]})),
    el("b",{},"Productos más pedidos"),
    top.length?tabla(["Producto","Cantidad"],top):el("div",{class:"mut"},"Sin ventas todavía."));
}

async function cargarReporte(){
  const box=$("rbox");box.replaceChildren(el("p",{class:"mut"},"Cargando…"));
  try{
    const hoy=new Date();hoy.setHours(0,0,0,0);
    const lunes=new Date(hoy);lunes.setDate(hoy.getDate()-(hoy.getDay()+6)%7);
    const semana=await leer(lunes);
    box.replaceChildren(
      el("p",{},el("button",{class:"alt",type:"button",onclick:cargarReporte},"Actualizar")),
      bloque("Hoy",semana.filter(p=>new Date(p.creado)>=hoy)),
      bloque("Esta semana (desde el lunes)",semana));
  }catch(e){box.replaceChildren(el("p",{class:"bad-t"},"No se pudo cargar el reporte: "+e.message))}
}

document.querySelector('#tabs button[data-t="rep"]').addEventListener("click",cargarReporte);
})();
