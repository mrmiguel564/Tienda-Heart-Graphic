/* CONTADOR DE VISITAS (Google Analytics, propiedad "Heart Graphic").
   Cuenta las visitas y, además: productos vistos, productos agregados al pedido y toques a WhatsApp e Instagram.
   Solo envía datos desde heartgraphic.cl: lo que se prueba en localhost no se cuenta.
   No envía nombres ni teléfonos, y la publicidad personalizada queda apagada. (Los "clics de salida" que Google
   mide por su cuenta sí incluyen la dirección del enlace de WhatsApp, que trae los productos del pedido.) */
(() => {
  const ID = "G-CSCYPWFJDX";
  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", ID, {allow_google_signals:false, allow_ad_personalization_signals:false});
  if (/^(www\.)?heartgraphic\.cl$/.test(location.hostname)){
    const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID; document.head.append(s);
  }
  /* si algo de la medición falla, la tienda sigue funcionando igual */
  const cuenta = f => { try { f(); } catch (e) { console.warn("Medición:", e); } };

  /* producto visto: al abrir su ficha */
  const visto = (id, n, precio) => gtag("event", "view_item", {currency:"CLP", value:precio, items:[{item_id:String(id), item_name:n, price:precio}]});
  const aF = abrirFicha, aP = abrirPlanner;
  abrirPlanner = id => { aP(id); cuenta(() => { const a = plId(id); visto(a.id, a.n, plPrecio(a)); }); };
  abrirFicha = (id, t) => { aF(id, t); cuenta(() => { const p = byId(id); if (!(p.pl && plId(p.pl))) visto(p.id, p.n, desde(p).total); }); };

  /* producto agregado al pedido (el precio es el total de esa línea) */
  const aA = agregar;
  agregar = (it, d) => { aA(it, d); cuenta(() => {
    const n = it.of ? "Oferta: " + it.n : it.pl ? plId(it.pl).n : byId(it.id).n, precio = precioDe(it);
    gtag("event", "add_to_cart", {currency:"CLP", value:precio, items:[{item_id:String(it.of || it.pl || it.id), item_name:n, price:precio}]}); }); };

  /* pedidos y consultas por WhatsApp e Instagram */
  addEventListener("click", e => cuenta(() => {
    if (e.target.closest?.("#pedIg")) return gtag("event", "pedir_instagram");
    const a = e.target.closest?.('a[href*="wa.me"]'); if (!a || e.defaultPrevented) return;
    gtag("event", a.matches("#fWa,#pdWa,#pedWa,.oferta .btn-wa") ? "pedir_whatsapp" : "consulta_whatsapp",
      {desde: a.id === "pedWa" ? "Tu pedido" : a.id === "fWa" ? "Ficha" : a.id === "pdWa" ? "Página del producto" : a.closest(".oferta") ? "Ofertas" : "Otros enlaces"}); }));
})();
