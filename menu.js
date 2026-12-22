/* Editor del menú. Solo toca las tablas menu_categorias y menu_productos. */
(() => {
const registrar=n=>{if(!MENU_NOMBRES.includes(n)){MENU_NOMBRES.push(n);$("mn").append(el("option",{value:n}))}};
const precioValido=t=>t.trim()!==""&&Number(t)>=0&&Number(t)<=2000;

/* Guarda y confirma que la base sí aceptó el cambio */
async function cambiar(p,c){
  const{data,error}=await sb.from("menu_productos").update(c).eq("id",p.id).select("id");
  if(error||!data.length){alert(error&&error.code==="23505"?"Ya existe un producto con ese nombre en esa categoría.":"No se pudo guardar el cambio.");return false}
  Object.assign(p,c);return true;
}

function fila(p,admin){
  const campo=(valor,attrs)=>{const i=el("input",{...attrs});i.value=valor;i.disabled=!admin;return i};
  const nom=campo(p.nombre,{"aria-label":"Nombre",maxlength:80,size:22});
  nom.onchange=async()=>{const v=nom.value.trim();if(!v||!await cambiar(p,{nombre:v}))nom.value=p.nombre;else registrar(v)};
  const des=campo(p.descripcion||"",{"aria-label":"Descripción",maxlength:250,size:26});
  des.onchange=async()=>{if(!await cambiar(p,{descripcion:des.value.trim()||null}))des.value=p.descripcion||""};
  const pre=campo(p.precio,{"aria-label":"Precio de "+p.nombre,type:"number",min:0,max:2000,step:"0.5",style:"width:90px"});
  pre.onchange=async()=>{
    if(!precioValido(pre.value)){alert("Escribe un precio entre 0 y 2000.");pre.value=p.precio;return}
    if(!confirm("¿Cambiar "+p.nombre+" de $"+p.precio+" a $"+Number(pre.value)+"?")||!await cambiar(p,{precio:Number(pre.value)}))pre.value=p.precio};
  const vis=el("input",{type:"checkbox","aria-label":"Visible "+p.nombre});vis.checked=p.activo;vis.disabled=!admin;
  vis.onchange=async()=>{if(!await cambiar(p,{activo:vis.checked}))vis.checked=p.activo};
  const dom=el("input",{type:"checkbox","aria-label":"A domicilio "+p.nombre});dom.checked=p.domicilio!==false;dom.disabled=!admin||p.domicilio===undefined;
  dom.onchange=async()=>{if(!await cambiar(p,{domicilio:dom.checked}))dom.checked=p.domicilio};
  return el("tr",{},[nom,des,pre,vis,dom].map(x=>el("td",{},x)));
}

async function cargarMenu(){
  const box=$("mbox");box.replaceChildren(el("p",{class:"mut"},"Cargando…"));
  const[c,p]=await Promise.all([
    sb.from("menu_categorias").select("*").order("orden"),
    sb.from("menu_productos").select("*").order("orden").order("id")]);
  if(c.error||p.error){box.replaceChildren(el("p",{class:"bad-t"},"No se pudo cargar el menú: "+(c.error||p.error).message));return}
  const admin=perfil.rol==="admin";
  p.data.forEach(x=>registrar(x.nombre));
  box.replaceChildren(el("p",{class:"mut"},admin?"Cada cambio se guarda al salir de la casilla. Para quitar un producto, desmarca Visible.":"Solo un administrador puede cambiar el menú."));

  if(admin){
    const cat=el("select",{"aria-label":"Categoría"},c.data.map(x=>el("option",{value:x.id},x.nombre)));
    const nom=el("input",{placeholder:"Producto nuevo",maxlength:80,required:""});
    const pre=el("input",{placeholder:"Precio",type:"number",min:0,max:2000,step:"0.5",required:"",style:"width:100px"});
    const des=el("input",{placeholder:"Descripción (opcional)",maxlength:250});
    const form=el("form",{class:"row",style:"justify-content:flex-start;margin-bottom:12px"},cat,nom,pre,des,el("button",{},"Agregar"));
    form.onsubmit=async ev=>{ev.preventDefault();
      const n=nom.value.trim(),id=Number(cat.value);if(!n||!precioValido(pre.value))return;
      const orden=Math.max(0,...p.data.filter(x=>x.categoria_id===id).map(x=>x.orden))+1;
      const{error}=await sb.from("menu_productos").insert({categoria_id:id,orden,nombre:n,precio:Number(pre.value),descripcion:des.value.trim()||null});
      if(error){alert(error.code==="23505"?"Ese producto ya existe en la categoría.":"No se pudo agregar.");return}
      cargarMenu()};
    box.append(form);
  }

  c.data.forEach(g=>box.append(el("div",{class:"card"},el("h2",{},g.nombre),
    el("div",{class:"tw"},el("table",{},
      el("thead",{},el("tr",{},["Producto","Descripción","Precio","Visible","A domicilio"].map(t=>el("th",{},t)))),
      el("tbody",{},p.data.filter(x=>x.categoria_id===g.id).map(x=>fila(x,admin))))))));
}

document.querySelector('#tabs button[data-t="men"]').addEventListener("click",cargarMenu);
})();
