/* Fotos del menú. Para agregar una: sube la imagen y añade una línea aquí. */
(() => {
const FOTOS={ /* "Categoría|Producto": "archivo" */
  "Frappés|Taro":"foto-taro.jpeg",
  "Frappés|Moka":"foto-moka.jpeg",
  "Frappés|Capuccino":"foto-cappuccino.jpeg",
  "Frappés|Cappuccino":"foto-cappuccino.jpeg",
  "Frappés|Flan":"foto-flan.jpeg",
  "Smoothies|Dragon fruit/Chamoy":"Smoothie-Dragon-Fruit.jpeg",
  "Platillos|Chilaquiles verdes/rojos":"Chilaquiles%20verdes.jpeg",
  "Platillos|Chilaquiles Rojos/Verdes":"Chilaquiles%20verdes.jpeg"
};
const css=document.createElement("style");
css.textContent=".foto{flex:none;width:64px;height:64px;padding:0;border:0;border-radius:14px;overflow:hidden;cursor:pointer;background:var(--sage)}.foto img{width:100%;height:100%;object-fit:cover;display:block}#grande{position:fixed;inset:0;z-index:9;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:18px;border:0;cursor:pointer}#grande img{max-width:100%;max-height:100%;border-radius:18px}";
document.head.appendChild(css);

function ampliar(src,alt){
  const f=document.createElement("button");f.id="grande";f.type="button";f.setAttribute("aria-label","Cerrar foto");
  const i=document.createElement("img");i.src=src;i.alt=alt;f.appendChild(i);
  f.onclick=()=>f.remove();document.body.appendChild(f);f.focus();
}
function poner(){
  document.querySelectorAll("#menu section").forEach(s=>{
    const cat=s.querySelector("h2").textContent;
    s.querySelectorAll(".item").forEach(r=>{
      const nom=r.querySelector("b").textContent,src=FOTOS[cat+"|"+nom];
      if(!src||r.querySelector(".foto"))return;
      const b=document.createElement("button");b.type="button";b.className="foto";b.setAttribute("aria-label","Ver foto de "+nom);
      const i=document.createElement("img");i.src=src;i.alt=nom;i.loading="lazy";i.onerror=()=>b.remove();
      b.appendChild(i);b.onclick=()=>ampliar(src,nom);r.prepend(b);
    });
  });
}
poner();
/* la página vuelve a dibujar el menú al cargar los precios */
new MutationObserver(poner).observe(document.getElementById("menu"),{childList:true});
addEventListener("keydown",e=>{if(e.key==="Escape"){const g=document.getElementById("grande");if(g)g.remove()}});
})();
