/* PÁGINAS DE PRODUCTO: cada producto tiene su enlace (ver enlaces.js).
   Desde la tienda se abre la ficha de siempre y solo cambia la dirección; quien entra por el enlace ve el producto primero y la tienda debajo.
   Las páginas las arma herramientas/generar_paginas.py en cada publicación, a partir de index.html. */
(() => {
  const datos = x => { const e = ENLACES[x.id]; return e ? [e.s, e.h, e.t, e.d] : [slugDe(x), x.n, x.n]; };
  /* una agenda que también está en el catálogo tiene un solo enlace: el de la agenda */
  const todos = () => [...PRODUCTOS.filter(p => !p.pl).map(p => ({n:p.n, x:p})), ...PLANNERS.map(a => ({n:a.n, x:a, pl:true}))].map(o => ({...o, s:datos(o.x)[0], h:datos(o.x)[1], t:datos(o.x)[2] + " | Heart Graphic", d:datos(o.x)[3] || o.x.d}));
  const busca = s => todos().find(o => o.s === s);
  /* data-enlace lo pone el generador; "?" es la página de error, que prueba si el enlace es de un producto nuevo */
  const marca = document.body.dataset.enlace || "", miSlug = marca === "?" ? location.pathname.replace(/\//g, "") : marca;
  let titulo = document.title;
  history.replaceState(null, "");

  /* 1) al abrir una ficha cambia la dirección; al cerrarla vuelve. El botón "atrás" también la cierra */
  let porAtras = false;
  const alAbrir = x => { const [s, , t] = datos(x), st = {ficha:s};
    if (!porAtras) history[history.state?.ficha ? "replaceState" : "pushState"](st, "", "/" + s);
    document.title = t + " | Heart Graphic"; };
  const aF = abrirFicha, aP = abrirPlanner;
  abrirPlanner = id => { aP(id); alAbrir(plId(id)); };
  abrirFicha = (id, t) => { const p = byId(id); aF(id, t); if (!(p.pl && plId(p.pl))) alAbrir(p); };
  new MutationObserver(() => { if (!ficha.classList.contains("on")){ document.title = titulo; if (history.state?.ficha) history.back(); } })
    .observe(ficha, {attributes:true, attributeFilter:["class"]});
  const abre = o => o.pl ? abrirPlanner(o.x.id) : abrirFicha(o.x.id);
  addEventListener("popstate", e => { const o = e.state?.ficha && busca(e.state.ficha);
    if (o){ porAtras = true; abre(o); porAtras = false; } else if (ficha.classList.contains("on")) cerrar(); });

  /* 3) entrar directo por el enlace: el producto primero y la tienda debajo */
  const ok = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
  let caja = document.querySelector("#pdCaja"), S = null; const ancha = matchMedia("(min-width:821px)");
  ancha.onchange = () => miSlug && directo();
  /* elegir aquí mismo: igual que en la ficha, y el total cambia al tiro */
  function elige(x, pl){
    const c = caja.querySelector("#pdElige"), q = s => caja.querySelector(s), ob = !pl && OBLIGA[x.id];
    S = S || {v:0, t:0, c:0, acab:null, k:0, q:1, perso:false};
    const item = () => pl ? {pl:x.id, k:S.k, q:S.q, perso:S.perso} : {id:x.id, v:S.v, t:S.t, c:S.c, acab:S.acab};
    const falta = () => { if (!ob || S.acab) return false; q("#pdObl").classList.add("error"); q("#pdFalta").textContent = ob.falta;
      q("#pdObl").scrollIntoView({behavior:"smooth", block:"center"}); return true; };
    const total = () => {
      const it = item(); let que;
      if (pl){ que = S.q + (S.q > 1 ? " unidades" : " unidad"); q("#pdQ").textContent = S.q; } else { const u = tramos(x, S.v, S.c)[S.t][0]; que = u.toLocaleString("es-CL") + (u > 1 ? " unidades" : " unidad"); }
      q("#pdQue").textContent = que; const b = q("#pdTotal"); b.textContent = clp(precioDe(it)); b.classList.remove("cambia"); void b.offsetWidth; b.classList.add("cambia");
      q("#pdWa").href = waLink("¡Hola Heart Graphic! 💜 Quiero pedir:\n" + linea(it)); };
    const cantidades = () => { const tr = tramos(x, S.v, S.c); S.t = Math.min(S.t, tr.length - 1);
      q("#pdEsc").innerHTML = tr.map(([u, t, l], i) => `<label><input type="radio" name="pdT" value="${i}" ${i === S.t ? "checked" : ""}><span class="u">${u.toLocaleString("es-CL")} un.</span><span class="cu">${clp(Math.round(t / u))} c/u</span><span class="t">${htmlPrecio(x, l, t)}</span></label>`).join(""); total(); };
    const pasos = []; const paso = (t, h) => pasos.push(`<div><span class="etq pd-paso"><span>${t}</span></span>${h}</div>`);
    if (pl){
      if (x.portadas.length > 1) paso("Elige la portada", `<div class="opciones portadas" id="pdPort">${x.portadas.map((pt, i) => opcion("data-k", i, i === S.k, esc(pt.nom), "", "-").replace(/<img[^>]*>/, `<div class="pd-mini">${tapaHTML(x, i, true)}</div>`)).join("")}</div>`);
      paso("Elige la cantidad", `<div class="paso-cant"><div class="stepper"><button type="button" data-q="-1" aria-label="Quitar uno">−</button><output id="pdQ">1</output><button type="button" data-q="1" aria-label="Agregar uno">+</button></div></div>`);
      pasos.push(`<label class="check perso"><input type="checkbox" id="pdPerso" ${S.perso ? "checked" : ""}><span>Personaliza tu portada</span><b>+${clp(PERSO)}</b></label>`);
    } else {
      if (x.vars.length > 1) paso(x.vars.every(v => /\d\s*[x×]|cm/i.test(v.v)) ? "Elige el tamaño" : "Elige el formato", `<div class="opciones" id="pdVars">${x.vars.map((v, i) => opcion("data-v", i, i === S.v, esc(v.v), "")).join("")}</div>`);
      if (x.cols.length) paso("Elige el color", `<div class="colores" id="pdCols">${x.cols.map((k, i) => `<button type="button" data-c="${i}" aria-label="${k.nom}" aria-pressed="${i === S.c}" style="background:${k.hex}"></button>`).join("")}</div>`);
      if (ob) paso(ob.etq, `<div class="obliga" id="pdObl"><div class="opciones dos" id="pdAcab">${ob.ops.map((o, i) => opcion("data-a", i, S.acab === o, o, "")).join("")}</div><p class="falta" id="pdFalta" role="alert"></p></div>`);
      paso("Elige la cantidad", `<div class="escala" id="pdEsc" role="radiogroup" aria-label="Cantidad"></div>`);
    }
    c.innerHTML = pasos.join("");
    const toca = (s, f) => { const b = q(s); if (b) b.onclick = e => { const o = e.target.closest("button"); if (o){ marcar(b, o); f(o.dataset); } }; };
    toca("#pdPort", d => { S.k = +d.k; q(".pd-foto img").src = plTapa(x, S.k); caja.querySelectorAll(".pd-min button").forEach((b, i) => b.setAttribute("aria-current", i === S.k)); total(); });
    toca("#pdVars", d => { S.v = +d.v; cantidades(); });
    toca("#pdCols", d => { S.c = +d.c; cantidades(); });
    toca("#pdAcab", d => { S.acab = ob.ops[+d.a]; q("#pdObl").classList.remove("error"); q("#pdFalta").textContent = ""; total(); });
    if (pl){ c.querySelector(".stepper").onclick = e => { const b = e.target.closest("button"); if (b){ S.q = Math.max(1, S.q + +b.dataset.q); total(); } };
      q("#pdPerso").onchange = e => { S.perso = e.target.checked; total(); }; total(); }
    else { q("#pdEsc").onchange = e => { S.t = +e.target.value; total(); }; cantidades(); }
    q("#pdAgrega").onclick = () => { if (falta()) return; const f = q(".pd-foto img"); agregar(item(), {el:f, src:f.currentSrc || f.src}); };
    q("#pdWa").onclick = e => { if (falta()) e.preventDefault(); };
  }
  /* preguntas de cada producto: salen de la planilla, así nunca quedan desactualizadas */
  const lista = l => l.length < 2 ? l[0] : l.slice(0, -1).join(", ") + " y " + l.at(-1);
  function propias(x, pl){
    if (pl) return [["¿Puedo personalizar la portada?", `Sí. Personalizar tu portada tiene un valor adicional de ${clp(PERSO)} por agenda.${x.portadas.length > 1 ? ` También puedes elegir entre las ${x.portadas.length} portadas de esta página, sin costo extra.` : ""}`],
      ["¿Qué tamaño tiene?", x.formato.replace(/\s*[·|]\s*/g, ", ") + "."]];
    const l = [], tr = tramos(x, 0, 0), u = tr[0][0];
    if (x.vars.some(v => /\d\s*[x×]\s*\d/i.test(v.v))) l.push([x.vars.length > 1 ? "¿Qué tamaños hay?" : "¿Qué tamaño tiene?", lista(x.vars.map(v => v.v)) + "."]);
    if (tr.length > 1) l.push(["¿Cuál es la cantidad mínima?", `Puedes pedir desde ${u} ${u > 1 ? "unidades" : "unidad"}.${tr.at(-1)[1] / tr.at(-1)[0] < tr[0][1] / u ? " Mientras más unidades pides, más bajo es el valor de cada una." : ""}`]);
    return l;
  }
  /* ficha del producto para Google, con los precios vigentes de la planilla */
  function paraGoogle(o){
    const {x, pl} = o, ps = pl ? [plPrecio(x)] : x.vars.flatMap((_, v) => tramos(x, v, 0).map(t => t[1])), url = "https://heartgraphic.cl/" + o.s;
    const of = {priceCurrency:"CLP", availability:"https://schema.org/MadeToOrder", url};
    let s = document.querySelector("#ldProd"); if (!s){ s = document.createElement("script"); s.type = "application/ld+json"; s.id = "ldProd"; document.head.append(s); }
    s.textContent = JSON.stringify({"@context":"https://schema.org", "@type":"Product", name:o.h, description:o.d, url, image:document.querySelector('meta[property="og:image"]')?.content,
      brand:{"@type":"Brand", name:"Heart Graphic"}, offers: ps.length > 1 ? {"@type":"AggregateOffer", lowPrice:Math.min(...ps), highPrice:Math.max(...ps), offerCount:ps.length, ...of} : {"@type":"Offer", price:ps[0], ...of}});
  }
  function directo(){
    const o = busca(miSlug); if (!o) return false;
    const {x, pl} = o, tx = {h:o.h, d:o.d};
    const fotos = pl ? x.portadas.slice(0, 5).map((_, k) => plTapa(x, k)) : esLibro(x) ? x.paginas.slice(0, 4).map(f => PROD_IMG + f) : x.fotos.map(f => img(f, 900));
    const chips = pl ? x.formato.split(/\s*[·|]\s*/).filter(Boolean) : x.mat;
    if (!caja){ caja = document.createElement("div"); document.querySelector(".hero").before(caja); }
    document.body.classList.add("directo");
    if (marca === "?" && !ficha.classList.contains("on")) titulo = document.title = o.t;
    caja.innerHTML = `<section class="pd"><p class="pd-miga"><a href="/">Heart Graphic</a> › ${esc(tx.h)}</p><div class="pd-in">
      <div><div class="pd-foto">${pl ? tapaHTML(x, S ? S.k : 0).replace('alt="" loading="lazy"', `alt="${esc(tx.h)}"`) : `<img src="${fotos[0]}" alt="${esc(tx.h)}">`}</div>${fotos.length > 1 ? `<div class="pd-min">${fotos.map((f, i) => `<button type="button" aria-label="Foto ${i + 1}" aria-current="${pl ? i === (S ? S.k : 0) : !i}">${pl ? tapaHTML(x, i, true) : `<img src="${f}" alt="">`}</button>`).join("")}</div>` : ""}</div>
      <div><h1>${esc(tx.h)}</h1>${norm(o.n) === norm(o.h) ? "" : `<p class="pd-nom">En nuestra tienda: <b>${esc(o.n)}</b></p>`}<p class="pd-d">${esc(tx.d)}</p><div class="chips">${chips.map(c => `<span>${esc(c)}</span>`).join("")}</div>
        <div class="pd-elige" id="pdElige"></div>
        <div class="pd-pie"><div class="pd-total"><small id="pdQue"></small><b id="pdTotal"></b></div>
          <button class="btn btn-line" type="button" id="pdAgrega">Agregar<span class="lg">&nbsp;al pedido</span></button>
          <a class="btn btn-wa" id="pdWa" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#i-wa"/></svg>Pedir<span class="lg">&nbsp;por WhatsApp</span></a></div>
        <ul class="pd-inc">${(pl ? ["Portada personalizable"] : ["Diseño gratis: tú nos envías tu logo y tus datos"]).concat("Apruebas la vista previa antes de imprimir", "Envíos a todo Chile por Bluexpress").map(t => `<li>${ok}${t}</li>`).join("")}</ul></div></div></section>
      <section class="pd-mas"><div><h2>Preguntas frecuentes</h2><div class="pd-faq">${propias(x, pl).concat(PREGUNTAS).map(p => preguntaHTML(p)).join("")}</div></div>
      <h2 class="pd-sigue">Mira el resto de la tienda</h2></section>`;
    elige(x, pl); paraGoogle(o);
    /* en computador, los beneficios van bajo la foto */
    if (ancha.matches) caja.querySelector(".pd-in>div").append(caja.querySelector(".pd-inc"));
    const min = caja.querySelector(".pd-min"); if (min) min.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if (pl) return caja.querySelector(`#pdPort [data-k="${[...min.children].indexOf(b)}"]`)?.click();
      caja.querySelector(".pd-foto img").src = b.firstChild.src; [...min.children].forEach(c => c.setAttribute("aria-current", c === b)); };
  }
  if (!miSlug) return;
  document.querySelector('a[href="#inicio"]').href = "/";
  directo();
  Promise.allSettled([pProd, agLista]).then(() => {
    if (directo() !== false) return;
    /* el producto ya no está en la planilla, o la dirección no existe: queda la tienda normal */
    document.body.classList.remove("directo"); caja?.remove();
    if (marca === "?"){ const a = document.createElement("p"); a.className = "pd-aviso"; a.textContent = "No encontramos esa página, pero aquí tienes toda la tienda."; document.querySelector(".hero").before(a); }
  });
})();
