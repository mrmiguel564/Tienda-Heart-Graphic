/* ================= Seccion PLANNERS =================
   Agendas (Atrévete y las demás, lista AGENDAS) y Planner Semanal (marcado en index.html → pestaña Planner #plPanel y
   diálogos pl-*, estilos en assets/css/planners.css).
   Usa de assets/js/tienda.js (se carga antes): WHATSAPP, fmt y CART.

   TEMPORAL: las imágenes se sirven desde assets/productos/planners/. Cuando se
   migren a un servicio externo / la planilla, basta con cambiar PL_IMG o las
   rutas de esta configuración; el resto del módulo no se toca.
   ==================================================== */
(() => {

/* ---------- CONFIGURACIÓN ---------- */
const PL_IMG = "assets/productos/planners/";
const WA_NUM = WHATSAPP;   /* TODO: confirmar el número de pedidos de planners (sin +). Hoy usa el de la tienda */

/* Precios (CLP) del catálogo de planners, siempre terminados en 990. Cada producto tiene valor único;
   más unidades se suman en el carrito (+/−). Los precios de cada agenda van en AGENDAS (o en la planilla).
   Los que no están en el catálogo los dio la tienda: A6 $5.990 (Escritorio $6.990), Carnet de Control,
   Docente · Héroes y 100 Citas $9.990. */
const PRECIOS = {
  semanal: 7990,
  perso:   1000     /* recargo por portada personalizada (todas las agendas) */
};

/* bajada bajo los títulos del catálogo según la pestaña */
const VISTAS = {
  catalogo: { bajada: "Toca la cantidad que quieras y pídela directo por WhatsApp" },
  planners: { bajada: "Agendas y planners anillados, diseñados por nosotros. Toca la portada para ver su interior" }
};

/* ---------- AGENDAS ----------
   Cada agenda es un producto con el mismo modelo que la Atrévete: portada anillada
   (perforaciones rectangulares + alambre blanco) y visor de pliegos. Los diseños que
   vienen de la misma carpeta van juntos en un producto: el cliente elige la portada
   y cada portada trae su propio interior (interiorPorPortada).
   Imágenes en agendas/<id>/: portada-K.jpg, portada-K-mini.jpg, contratapa-K.jpg
   (si la portada trae retiro) y pagina-NN.jpg, o pagina-K-NN.jpg si el interior va por portada.
   - portadas: más de una = el cliente elige. color = contratapa lisa (sin retiro).
     Una portada puede traer sus propias "paginas" si su interior es distinto.
   - paginas: un título por imagen, en el orden de los archivos. par(t) = dos imágenes que
     forman un pliego (izquierda + derecha); par(t, n, m) = el pliego con las imágenes n (izq.) y m (der.); pg(n, t) = la imagen n (si el archivo va en otro orden).
     repetir = cuántas veces se muestra esa lista.
   - Orden de lectura igual que la Atrévete (lo arma paginasDe): el interior de la portada
     en blanco, los datos personales a la derecha con su reverso en blanco, y los pliegos
     siempre empezando a la izquierda (si hace falta se intercala una página en blanco).
   - Orden del interior (en "paginas"): datos y calendarios; luego planificación mensual, control de gastos
     y hábitos; después la planificación semanal o diaria; al final notas y hojas libres.
   - ratio: ancho/alto de la página (A5 ≈ .705).
   TODO: precios reales (null = "Consultar"), descripciones y cantidad de hojas. */
const A5 = "Tamaño A5 (14,8 × 21 cm) · anillado", A6 = "Tamaño A6 (10,5 × 14,8 cm) · anillado";
/* hojas según el catálogo de planners (Canva): 100 u 70 hojas de 106 g, anillado metálico blanco */
const A5_100 = "Tamaño A5 (14,8 × 21 cm) · 100 hojas de 106 g · anillado metálico blanco";
const A5_70 = "Tamaño A5 (14,8 × 21 cm) · 70 hojas de 106 g · anillado metálico blanco";
const D = "Datos personales", CAL = a => "Calendario " + a, NOTAS = "Notas", GASTOS = "Control de gastos";
const SEM = "Semana a la vista", DIA = "Planificación diaria", PSEM = "Planificación semanal", MENS = "Planificación mensual";
const par = (t, n, m) => ({ t, n, m, par: true }), pg = (n, t) => ({ t, n });
/* primera hoja que, como los datos personales, va a la derecha con el reverso en blanco */
const hoja1 = (n, t) => ({ t, n, blanco: true });
const citas = (desde, n) => Array.from({length: n}, (_, i) => pg(desde + i, "Cita " + (i + 1)));
/* tamaños: la tarjeta muestra el tamaño y el catálogo va de mayor a menor (tam: "B5" | "A5" | "A6"; por defecto A5) */
const TAMANOS = { B5: { cm: ["17,6", "25"], orden: 0, nombre: "Grande" }, A5: { cm: ["14,8", "21"], orden: 1, nombre: "Mediana" },
  A6: { cm: ["10,5", "14,8"], orden: 2, nombre: "De bolsillo" } };
const ATREVETE_PLIEGOS = ["Datos personales","Calendarios","Calendario 2028 y feriados","Planificación anual",
  "Metas y mi año en colores","Cumpleaños","Planificación mensual","Control de gastos y ahorro",
  "Notas","Semana a la vista","Semana a la vista","Mis lecturas","Lista de deseos","Notas"];
const portadasN = n => Array.from({length: n}, (_, i) => ({ nom: "N° " + (i + 1), retiro: true }));
const DOCENTE = [D, CAL(2026), CAL(2027), "Horario", "Evaluaciones", "Registro de asistencia", "Reunión de apoderados",
  "Citación de apoderados", par(MENS), par(PSEM)];
const AGENDAS = [
  /* Atrévete: sus imágenes ya son pliegos completos (incluidas las páginas en blanco) */
  { id: "atrevete", nombre: "Agenda Atrévete 2027", precio: 14990, tam: "B5", ratio: .6416, pliegos: true,
    desc: "Agenda mes a mes con calendario, metas, control de gastos, ahorro y semana a la vista.",
    formato: "Tamaño B5 de 17,6 × 25 cm, 100 hojas (200 páginas) anilladas",
    portadas: [{ nom: "Burdeo", color: "#7d1f3a" }, { nom: "Lila", color: "#e4c3e8" }],
    paginas: ATREVETE_PLIEGOS.flatMap(t => [t, t]) },
  { id: "mi-planner", nombre: "Mi Planner", precio: 11990, interiorPorPortada: true, formato: A5_100,
    desc: "Planner con datos personales, calendario, semana a la vista y hábitos. Elige entre 3 diseños.",
    portadas: portadasN(3),
    paginas: [D, CAL(2026), par(MENS, 5), pg(7, "Mis hábitos"), par(SEM, 3), pg(8, NOTAS)] },
  { id: "brilla", nombre: "Planner Brilla", precio: 11990, interiorPorPortada: true, formato: A5_100,
    desc: "Planner con calendarios 2026-2027, planificación mensual, gastos, hábitos y semana a la vista. Elige entre 2 portadas.",
    portadas: [{ nom: "Levántate & Brilla", retiro: true }, { nom: "Brilla como si todo el Universo fuera tuyo", retiro: true }],
    paginas: [D, CAL(2026), CAL(2027), par(MENS, 6), pg(9, GASTOS), pg(8, "Mis hábitos"), par(PSEM, 4), pg(10, NOTAS)] },
  /* Planner Docente: dos modelos distintos (Héroes, y Morado/Rosado con el mismo interior) */
  { id: "docente-heroes", nombre: "Planner Docente · Héroes", precio: 9990, formato: A5,
    desc: "Planner para profes: horario, evaluaciones y planificación semanal.",
    portadas: [{ nom: "Héroes", retiro: true }], paginas: [D, "Horario", "Evaluaciones", par(PSEM)] },
  { id: "docente", nombre: "Planner Docente", precio: 11990, interiorPorPortada: true, formato: A5_100,
    desc: "Planner para profes con calendarios 2026-2027, horario, evaluaciones y apoderados. Elige entre 2 diseños.",
    portadas: [{ nom: "Enseñar es Inspirar", retiro: true }, { nom: "Gran Corazón", retiro: true }],
    paginas: DOCENTE },
  { id: "universitario", nombre: "Planner Universitario", precio: 11990, desc: "Planner para la U con calendarios 2026-2027. Elige entre 6 portadas.", formato: A5_100,
    portadas: [1, 2, 3, 4, 5, 6].map(n => ({ nom: "N° " + n, retiro: n !== 5 })),   /* la 5 no trae contratapa */
    paginas: [D, pg(4, CAL(2026)), pg(2, CAL(2027)), pg(5, "Fechas importantes"), "Horario", "Información académica",
      "Semana de pruebas", DIA, PSEM] },
  { id: "diario", nombre: "Planner Diario", precio: 11990, interiorPorPortada: true, formato: A5_100,
    desc: "Un día por página para planificar con calma, con cumpleaños, hábitos y mes a mes. Elige entre 3 diseños.",
    portadas: portadasN(3),
    paginas: [D, pg(3, "Cumpleaños importantes"), "Cumpleaños importantes", "Cumpleaños importantes", pg(7, "Números de teléfono"),
      par(MENS, 8), pg(6, "Hábitos"), pg(2, DIA)] },
  { id: "diario-arriba", hd: true, nombre: "Planner Diario · Anillado arriba", precio: 7990, lomo: "arriba", interiorPorPortada: true, formato: A5_70,
    desc: "Un día por página, con el anillado arriba. Elige entre 5 diseños.",
    portadas: portadasN(5), paginas: [DIA], repetir: 4 },
  { id: "semanal-diario", nombre: "Planner Semanal Diario", precio: 11990, interiorPorPortada: true, formato: A5_100,
    desc: "Planificación semanal y diaria con calendario. Elige entre 2 diseños.",
    portadas: [
      { nom: "Potencial", retiro: true, paginas: [D, CAL(2026), par(MENS, 6), pg(8, GASTOS), pg(3, PSEM), par(DIA, 4)] },
      { nom: "Buen Día", retiro: true, paginas: [D, CAL(2026), CAL(2027), par(MENS, 7), pg(9, GASTOS), pg(4, PSEM), par(DIA, 5)] }] },
  { id: "suena", nombre: "Planner Sueña en Grande", precio: 11990, interiorPorPortada: true, formato: A5_100,
    desc: "Planner tipo cuaderno con calendario y planificación mensual. Elige entre 2 diseños.",
    portadas: [
      { nom: "Azul", retiro: true, paginas: [D, CAL(2026), par(MENS, 4), pg(3, NOTAS)] },
      { nom: "Atardecer", retiro: true, paginas: [D, CAL(2026), CAL(2027), par(MENS, 5), pg(4, NOTAS)] }] },
  { id: "gratitud", nombre: "Diario de Gratitud", precio: 11990, tema: true, desc: "Diario para agradecer cada día. Elige entre 2 portadas.", formato: A5_100,
    portadas: [{ nom: "Noche", retiro: true }, { nom: "Rosa", retiro: true }],
    paginas: [D, CAL(2026), "Querido Universo", "Mapa de sueños", "Un momento para mí"] },
  /* Mini Planner Diario: la imagen 2 son los datos personales y la 1 el día */
  { id: "mini-diario", nombre: "Mini Planner Diario", precio: 5990, tam: "A6", ratio: .709, desc: "Planner diario de bolsillo. Elige entre 5 portadas.", formato: A6,
    portadas: portadasN(5), paginas: [pg(2, D), pg(1, DIA), pg(1, DIA), pg(1, DIA)] },
  { id: "mini-lineas", nombre: "Mini Agenda Líneas", precio: 5990, tema: true, tam: "A6", ratio: .709, desc: "Agenda de bolsillo con hojas de líneas. Elige entre 4 portadas.", formato: A6,
    portadas: portadasN(4), paginas: ["Hojas de líneas"], repetir: 4 },
  { id: "gastos", nombre: "Planner Control de Gastos", precio: 11990, formato: A5_100,
    desc: "“Planificarme es mi superpoder”: ingresos, gastos fijos, gastos hormiga, ahorros y balance del mes. Elige entre 2 portadas.",
    portadas: [{ nom: "Turquesa", retiro: true }, { nom: "Coral", retiro: true }],
    paginas: [D, pg(3, CAL(2026)), "Mi mes", "Ingresos y gastos fijos", par("Gastos hormiga"), "Mis ahorros",
      "Balance mensual", "Notas y observaciones"] },
  /* ---- 100 Citas: álbum de citas con reglas al inicio (el modelo con nombres de una pareja queda fuera) ---- */
  { id: "citas-juntos", nombre: "100 Citas Juntos", precio: 9990, tema: true, formato: A5_70,
    desc: "Álbum de 100 citas para vivir en pareja: reglas, una página por cita con fotos, lugar, fecha y cómo se sintieron. Elige entre 3 portadas.",
    portadas: [{ nom: "Celeste", retiro: true }, { nom: "Lila", retiro: true }, { nom: "Gatitos", retiro: true }],
    paginas: ["Reglas", pg(2, ""), ...citas(3, 8), pg(11, "¡Felicidades!")] },
  { id: "citas-amigas", nombre: "100 Citas con Amigas", precio: 9990, tema: true, formato: A5,
    desc: "Álbum de citas para vivir con tus amigas: reglas, una página por cita con fotos y recuerdos. Elige entre 2 portadas.",
    portadas: [{ nom: "Amigas", retiro: true }, { nom: "Amigas con flores", retiro: true }],
    paginas: ["Reglas", pg(2, ""), ...citas(3, 8), pg(11, "¡Felicidades!")] },
  /* Mamá: la imagen 1 es el interior de la portada; la 4 es una hoja en blanco decorada */
  { id: "citas-mama", nombre: "100 Citas con Mamá", precio: 9990, tema: true, formato: A5, tapaInterior: 1,
    desc: "Álbum de 100 citas para compartir con mamá: carta, compromiso y una página por cita con foto.",
    portadas: [{ nom: "Flores", retiro: true }],
    paginas: [pg(2, "Carta para mamá"), pg(4, ""), pg(3, "Nuestro compromiso"), pg(4, ""), ...citas(5, 8)] },
  /* ---- agenda de control veterinario: gato verde y perro y gato (cada uno con su interior) ---- */
  { id: "control-vet", nombre: "Agenda de Control Veterinario", precio: 9990, tema: true, ratio: .66, interiorPorPortada: true, formato: A5,
    desc: "Agenda de control para tu gato o perro: datos, vacunas, desparasitación, controles y aseo. Elige entre 2 portadas.",
    portadas: [
      { nom: "Gato verde", color: "#8fd171" },
      { nom: "Perro y gato", color: "#9b86e0" }],
    /* cada sección es un pliego, su portadilla a la izquierda y el registro a la derecha */
    paginas: ["Datos de la mascota", par("Vacunación"), par("Desparasitación"), par("Observaciones"), par("Otros controles"),
      par("Aseo de la mascota")] },
  /* Agenda veterinaria para la clínica (A5 vertical, anillado al costado 5 + 5). Hojas de muestra en el orden del PDF:
     datos de la clínica (pág. 1), calendarios 2027 y 2028, feriados (pág. 4), horario, servicios, contactos,
     planificación mensual (pliego) y luego citas, exámenes y notas */
  { id: "vet-citas", nombre: "Agenda Veterinaria · Citas y Exámenes", precio: 12990, tema: true, interiorPorPortada: true, formato: A5_100,
    desc: "Agenda para la clínica veterinaria: calendarios con feriados, horario de atención, servicios, contactos, planificación mensual, registro de citas y seguimiento de exámenes. Elige entre 3 colores.",
    portadas: [{ nom: "Crema", color: "#f6ece0", retiro: true }, { nom: "Lila", color: "#efedfa", retiro: true },
      { nom: "Gris", color: "#ebebeb", retiro: true }],
    paginas: ["Datos de la clínica", CAL(2027), CAL(2028), "Feriados en Chile", "Horario de atención", "Servicios y valores",
      "Contactos importantes", par(MENS), pg(10, "Citas"), pg(11, "Exámenes"), pg(10, "Citas"), pg(11, "Exámenes"), pg(12, NOTAS)] },
  { id: "recetas", hd: true, nombre: "Agenda Mis Recetas", precio: 7990, tema: true, lomo: "arriba", interiorPorPortada: true, formato: A5_70,
    desc: "Recetario para guardar tus recetas favoritas: ingredientes, tiempo, porciones y preparación. Elige entre 4 portadas.",
    portadas: [{ nom: "Girasoles", retiro: true }, { nom: "Mármol azul", retiro: true }, { nom: "Rosa", retiro: true },
      { nom: "Favoritas", retiro: true }],
    paginas: [hoja1(1, "Este libro pertenece a"), "Receta", "Preparación", pg(2, "Receta"), pg(3, "Preparación"), pg(2, "Receta"), pg(3, "Preparación")] },
  /* ---- anillado arriba ---- */
  /* Mini Planner Semanal: 5 portadas y 3 juegos de hojas (1 celeste y rosa, 2 lila, 3 rosa).
     TODO: confirmar qué juego de hojas va con cada portada (interior = número de juego) */
  { id: "mini-semanal", hd: true, nombre: "Mini Planner Semanal", precio: 5990, tam: "A6", lomo: "arriba", ratio: 1.41, interiorPorPortada: true,
    formato: "Tamaño A6 horizontal (14,8 × 10,5 cm) · anillado", desc: "Planner semanal de bolsillo con planificación mensual. Elige entre 5 portadas.",
    portadas: [{ nom: "Tú puedes", retiro: true, interior: 1 },
      { nom: "Sigue tus sueños", retiro: true, interior: 3 }, { nom: "Un día a la vez", retiro: true, interior: 2 },
      { nom: "Yo soy capaz", retiro: true, interior: 3 }, { nom: "Si puedes creerlo", retiro: true, interior: 2 }],
    paginas: [D, pg(9, MENS), pg(7, PSEM), PSEM, pg(6, "Hojas de puntos")] },
  { id: "mis-pedidos", hd: true, nombre: "Agenda Mis Pedidos", precio: 5990, tema: true, tam: "A6", lomo: "arriba", ratio: 1.41, interiorPorPortada: true,
    formato: "Tamaño A6 horizontal (14,8 × 10,5 cm) · anillado", desc: "Para emprendedoras: registra cada pedido con cliente, productos, pago y entrega. Elige entre 2 portadas.",
    portadas: [{ nom: "Rosado", retiro: true }, { nom: "Verde", retiro: true }],
    paginas: [D, pg(4, "Registro de pedido"), pg(4, "Registro de pedido"), pg(4, "Registro de pedido")] },
  { id: "mini-escritorio", hd: true, nombre: "Mini Planner de Escritorio", precio: 6990, tam: "A6", lomo: "arriba", ratio: 1.41, interiorPorPortada: true,
    formato: "Tamaño A6 horizontal (14,8 × 10,5 cm) · anillado", desc: "“Pequeños planes, grandes logros”: pendientes del día y calendario. Elige entre 3 diseños.",
    portadas: [{ nom: "Celeste", color: "#cfe0f3" }, { nom: "Rosa y morado", color: "#f6cfe0" }, { nom: "Verde", color: "#d7ebc6" }],
    paginas: [D, pg(3, CAL(2026)), "Pendientes de hoy", pg(4, "Pendientes de hoy"), pg(4, "Pendientes de hoy")] },
  /* Planner Semanal apaisado, anillado arriba: cada portada trae su propio interior
     (pagina-K-01 = tiro: planificación semanal, pagina-K-02 = retiro: hábitos) */
  { id: "semanal", hd: true, nombre: "Planner Semanal", precio: PRECIOS.semanal, lomo: "arriba", ratio: 1.42, interiorPorPortada: true,
    desc: "Organiza tu semana a la vista. Elige entre 11 diseños: cada uno con su interior a juego.",
    formato: "Tamaño A5 horizontal (21 × 14,8 cm) · 70 hojas de 106 g · anillado metálico blanco",
    portadas: portadasN(11), paginas: ["Planificación semanal", "Hábitos y objetivos"], repetir: 3 }
];
/* hd: true = sus imágenes están en alta resolución para el visor en PC; la carpeta med/ guarda la
   versión mediana de las portadas y primeras hojas, que usan las tarjetas, la búsqueda y las miniaturas */
/* número de archivo de cada portada: no cambia aunque la planilla oculte o agregue portadas */
AGENDAS.forEach(a => a.portadas.forEach((p, k) => { p.num = p.num || k + 1; }));
/* ruta de cada imagen de una agenda (k = portada elegida, para los interiores por portada).
   Una portada que viene de la planilla trae sus URL (url / urlContra) y se usan tal cual. */
const agImg = {
  portada:    (a, k) => a.portadas[k].url || `agendas/${a.id}/portada-${a.portadas[k].num}.jpg`,
  mini:       (a, k) => a.portadas[k].url || `agendas/${a.id}/portada-${a.portadas[k].num}-mini.jpg`,
  contratapa: (a, k) => a.portadas[k].urlContra || `agendas/${a.id}/contratapa-${a.portadas[k].num}.jpg`,
  pagina:     (a, i, k) => `agendas/${a.id}/pagina-${a.interiorPorPortada ? (a.portadas[k].interior || a.portadas[k].num) + "-" : ""}${String(i + 1).padStart(2, "0")}.jpg`
};
/* hojas agregadas desde la planilla (a.extra): van al final del interior; portada = número que se ve en la web
   (vacío = todas). pliego: esa hoja y la siguiente forman un pliego (izquierda + derecha).
   rep: cuántas veces se repite la hoja (o el pliego completo) */
const extrasDe = (a, k) => {
  const L = (a.extra || []).filter(h => !h.portada || h.portada === k + 1), u = [];
  const pag = h => ({ src: h.url, t: h.t });
  for (let i = 0; i < L.length; i++){
    const rep = L[i].rep || 1;
    if (L[i].pliego && L[i + 1]){ for (let r = 0; r < rep; r++) u.push([pag(L[i]), pag(L[i + 1])]); i++; }
    else for (let r = 0; r < rep; r++) u.push([pag(L[i])]);
  }
  return u;
};
/* páginas en orden de lectura: [{src, t}]; src null = página en blanco.
   Con el lomo al costado se ordenan como la Atrévete: interior de la portada en blanco,
   datos personales a la derecha (reverso en blanco) y cada pliego desde la izquierda. */
const PAG_BLANCA = { src: null, t: "" };
const paginasDe = (a, k = 0) => {
  const lista = (a.portadas[k] && a.portadas[k].paginas) || a.paginas;
  let sig = 1;
  const unidades = lista.map(e => {
    const o = typeof e === "string" ? { t: e } : e, n = o.n || sig;
    const ns = o.par ? [n, o.m || n + 1] : [n];
    sig = Math.max(...ns) + 1;
    return ns.map(m => ({ src: agImg.pagina(a, m - 1, k), t: o.t, blanco: o.blanco }));
  });
  const todas = Array.from({length: a.repetir || 1}, () => unidades).flat().concat(extrasDe(a, k));
  if (a.lomo === "arriba" || a.pliegos) return todas.flat();
  /* interior de la portada: en blanco, o la imagen tapaInterior si el diseño lo trae */
  const out = [a.tapaInterior ? { src: agImg.pagina(a, a.tapaInterior - 1, k), t: "" } : PAG_BLANCA];
  todas.forEach((u, i) => {
    if (u.length === 2 && out.length % 2 === 1) out.push(PAG_BLANCA);   /* el pliego empieza a la izquierda */
    out.push(...u);
    if (i === 0 && (u[0].t === D || u[0].blanco)) out.push(PAG_BLANCA); /* reverso de los datos en blanco */
  });
  return out;
};

/* productos "virtuales" para el carrito de la tienda */
const pCarro = a => ({id: "pl-" + a.id, n: a.nombre, e: "📒", vars: [{v: "", p: []}], dcto: 0});

/* ---------- utilidades ---------- */
const $ = id => document.getElementById(id);
/* rutas propias → assets; URL completa (planilla, Cloudinary) → tal cual, achicada con cld() de tienda.js */
const src = (ruta, ancho = 900) => /^(https?:|blob:|data:)/.test(ruta)
  ? (typeof cld === "function" ? cld(ruta, ancho) : ruta)
  : PL_IMG + ruta;
/* precio final con el descuento de la planilla (null = "Consultar") */
/* los precios siempre terminan en 990 ($12.000 → $11.990): se redondea al mil más cercano y se restan 10 */
const a990 = n => n >= 1000 ? Math.round(n / 1000) * 1000 - 10 : n;
const precioDe = a => a.precio ? a990(a.precio * (1 - (a.dcto || 0) / 100)) : null;
const menosMov = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const waHref = msg => `https://wa.me/${WA_NUM}?text=${encodeURIComponent(msg)}`;
const FOCO = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]):not([hidden]),[tabindex]:not([tabindex="-1"])';


/* =========================================================
   SWITCH DEL CATÁLOGO: Catálogo ↔ Planner
   La pastilla tinta se estira como gota hasta cubrir ambas opciones y se
   recoge en la elegida, cuyo corazón late al llegar. El contenido sale hacia
   el costado contrario y el nuevo entra desde el lado al que se movió el switch.
   ========================================================= */
const PANELES = { catalogo: $("listaProductos"), planners: $("plPanel") };
const TABS = { catalogo: $("tabCatalogo"), planners: $("tabPlanners") };
const SWITCH = $("plSwitch");
const cambian = [$("bajadaSec")];
let vista = "catalogo", vistaT = null, gotaT = null;

function laten(tab){
  const c = tab.querySelector(".hg-title");
  c.classList.remove("late");
  void c.getBoundingClientRect();   /* reinicia la animación si ya había latido */
  c.classList.add("late");
}
function mueveSwitch(v){
  clearTimeout(gotaT);
  if (menosMov()){ SWITCH.dataset.vista = v; return; }
  SWITCH.classList.add("estira");
  gotaT = setTimeout(() => {
    SWITCH.dataset.vista = v;
    SWITCH.classList.remove("estira");
    gotaT = setTimeout(() => laten(TABS[v]), 240);   /* cuando la pastilla ya se recogió */
  }, 240);
}

function muestraVista(v, enfoca){
  if (v === vista) return;
  const sale = PANELES[vista], entra = PANELES[v];
  vista = v;
  Object.entries(TABS).forEach(([k, t]) => {
    t.setAttribute("aria-selected", String(k === v));
    t.tabIndex = k === v ? 0 : -1;
  });
  if (enfoca) TABS[v].focus();
  mueveSwitch(v);
  $("productos").style.setProperty("--pl-dir", v === "planners" ? "1" : "-1");
  history.replaceState(null, "", v === "planners" ? "#planners" : "#productos");
  const cabecera = document.querySelector("#productos .titulo-sec");
  const cambia = () => {
    /* la cabecera no se mueve: al ocultar el catálogo el navegador re-ancla el
       scroll a otro elemento y la página salta; se compensa la diferencia */
    const antes = cabecera.getBoundingClientRect().top;
    sale.hidden = true;
    sale.classList.remove("pl-fuera");
    $("bajadaSec").textContent = VISTAS[v].bajada;
    entra.hidden = false;
    /* los testimonios solo van con el catálogo (tienda.css: body[data-vista="planners"] #testimonios) */
    document.body.dataset.vista = v;
    scrollBy({top: cabecera.getBoundingClientRect().top - antes, behavior: "instant"});
    entra.querySelectorAll(".reveal").forEach(el => el.classList.add("vis"));
    [entra, ...cambian].forEach(el => el.classList.add("pl-entra"));
    void entra.offsetWidth;
    [entra, ...cambian].forEach(el => el.classList.remove("pl-entra", "pl-fuera"));
  };
  clearTimeout(vistaT);
  if (menosMov()) return cambia();
  [sale, ...cambian].forEach(el => el.classList.add("pl-fuera"));
  vistaT = setTimeout(cambia, 200);
}
Object.entries(TABS).forEach(([k, t]) => {
  t.addEventListener("click", () => muestraVista(k));
  /* flechas entre pestañas (patrón tablist) */
  t.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    muestraVista(k === "catalogo" ? "planners" : "catalogo", true);
  });
});

/* el enlace "Planners" del menú (y #planners al cargar) abre la pestaña y baja al catálogo */
function irAPlanners(){
  const desdePoliticas = document.body.classList.contains("en-politicas");
  muestraVista("planners");
  /* se baja cuando el cambio de panel ya terminó (su ajuste de scroll cortaría el desplazamiento suave) */
  setTimeout(() => $("productos").scrollIntoView({behavior: menosMov() ? "instant" : "smooth", block: "start"}),
             (desdePoliticas ? 450 : 0) + (menosMov() ? 0 : 240));
}
document.querySelectorAll('a[href="#planners"]').forEach(a => a.addEventListener("click", e => {
  if (location.hash === "#planners"){ e.preventDefault(); irAPlanners(); }
}));
document.querySelectorAll('a[href="#productos"]').forEach(a => a.addEventListener("click", () => muestraVista("catalogo")));
addEventListener("hashchange", () => {
  if (location.hash === "#planners") irAPlanners();
  else if (location.hash === "#productos") muestraVista("catalogo");
});

/* Con un visor abierto la página de fondo no se desplaza. Se bloquea en <html>
   (tienda.css le pone overflow-x, así que el overflow de <body> no alcanza) y se
   reserva el ancho de la barra para que el fondo no salte ni quede una franja clara. */
function bloqueaScroll(si){
  const de = document.documentElement;
  if (si){
    const barra = innerWidth - de.clientWidth;
    de.style.overflow = "hidden";
    if (barra > 0) de.style.paddingRight = barra + "px";
  } else {
    de.style.overflow = "";
    de.style.paddingRight = "";
  }
}

/* Diálogo accesible: Esc cierra, el foco queda atrapado adentro y vuelve al
   botón que lo abrió; clic en el fondo también cierra. */
function dialogo(el, {alAbrir, teclas} = {}){
  let previo = null, t = null;
  const abierto = () => el.classList.contains("abierto");
  function abre(){
    previo = document.activeElement;
    clearTimeout(t);
    el.hidden = false;
    void el.offsetWidth;            /* fuerza el reflow para que corra la transición */
    el.classList.add("abierto");
    bloqueaScroll(true);
    if (alAbrir) alAbrir();
  }
  function cierra(){
    if (!abierto()) return;
    el.classList.remove("abierto");
    bloqueaScroll(false);
    t = setTimeout(() => { el.hidden = true; }, menosMov() ? 0 : 300);
    if (previo && previo.focus) previo.focus();
  }
  document.addEventListener("keydown", e => {
    if (!abierto()) return;
    if (e.key === "Escape"){ e.preventDefault(); cierra(); return; }
    if (e.key === "Tab"){
      const fs = [...el.querySelectorAll(FOCO)].filter(x => x.offsetParent !== null);
      if (!fs.length) return;
      const i = fs.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0){ e.preventDefault(); fs[fs.length - 1].focus(); }
      else if (!e.shiftKey && (i === -1 || i === fs.length - 1)){ e.preventDefault(); fs[0].focus(); }
      return;
    }
    if (teclas) teclas(e);
  });
  el.addEventListener("click", e => { if (e.target === el) cierra(); });
  el.querySelectorAll(".pl-cerrar").forEach(b => b.addEventListener("click", cierra));
  return {abre, cierra};
}

/* Visor con hojas que giran. Sirve para la agenda (eje Y, anillado al centro) y
   para el planner (eje X, anillado arriba): cambia solo cómo se arma y se rotula. */
function visor(el, {libro, arma, rotulo, alEstado, mitadClic, atras = 1}){
  const cuenta = el.querySelector(".pl-cuenta");
  const [ant, sig] = el.querySelectorAll(".pl-nav");
  let hojas = [], cur = 0, ocupado = false, giro = -1;

  function pinta(){
    const n = hojas.length;
    hojas.forEach((h, i) => {
      h.classList.toggle("vuelta", i < cur);
      if (!h.classList.contains("girando")) h.style.zIndex = i < cur ? i + 1 : n - i;
      /* solo se dibujan las hojas a la vista (y las vecinas de la que gira): las de
         debajo, del mismo tamaño, asomaban como una línea clara en el borde */
      const ve = (i >= cur - atras && i <= cur) || (giro >= 0 && Math.abs(i - giro) <= 1);
      h.style.visibility = ve ? "" : "hidden";
    });
    alEstado(cur, n, giro);
    ant.disabled = cur === 0;
    sig.disabled = cur === n;
    cuenta.textContent = rotulo(cur, n);
  }
  function gira(dir){
    if (ocupado) return;
    const n = hojas.length, obj = dir > 0 ? cur : cur - 1;
    if (obj < 0 || obj >= n) return;
    ocupado = true;
    const h = hojas[obj];
    h.classList.add("girando");
    h.style.zIndex = n + 5;
    giro = obj;
    cur += dir;
    pinta();
    setTimeout(() => { h.classList.remove("girando"); ocupado = false; giro = -1; pinta(); }, menosMov() ? 30 : 900);
  }
  ant.addEventListener("click", () => gira(-1));
  sig.addEventListener("click", () => gira(1));

  /* deslizar o tocar la hoja */
  let px = 0, py = 0;
  libro.addEventListener("pointerdown", e => { px = e.clientX; py = e.clientY; });
  libro.addEventListener("pointerup", e => {
    const dx = e.clientX - px, dy = e.clientY - py;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 40) gira((Math.abs(dy) > Math.abs(dx) ? dy : dx) < 0 ? 1 : -1);
  });
  libro.addEventListener("click", e => {
    if (Math.abs(e.clientX - px) > 10 || Math.abs(e.clientY - py) > 10) return;
    gira(mitadClic(e, libro.getBoundingClientRect(), cur, hojas.length));
  });

  const dlg = dialogo(el, {
    alAbrir(){
      cur = 0;
      hojas = arma();
      pinta();
      /* la portada se abre sola */
      setTimeout(() => { sig.focus(); gira(1); }, menosMov() ? 0 : 450);
    },
    teclas(e){
      const k = e.key;
      if (k === "ArrowRight" || k === "ArrowDown"){ e.preventDefault(); gira(1); }
      if (k === "ArrowLeft"  || k === "ArrowUp"){   e.preventDefault(); gira(-1); }
    }
  });
  return dlg;
}

const hojaHTML = (cara, frente, dorso, claseDorso = "") =>
  `<div class="${cara} frente">${frente}</div><div class="${cara} dorso ${claseDorso}">${dorso}</div><div class="pl-sombra"></div>`;


/* =========================================================
   AGENDAS (Atrévete y las demás)
   Cada una se arma desde AGENDAS con el mismo modelo: tarjeta con la portada
   anillada (perforaciones rectangulares + alambre blanco) y un visor compartido
   donde las hojas giran sobre el anillado del centro.
   ========================================================= */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LIBRO_SVG = '<svg class="ic pl-ic-libro" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5c3-1.5 6.5-1.5 10 1 3.5-2.5 7-2.5 10-1v14c-3-1.5-6.5-1.5-10 1-3.5-2.5-7-2.5-10-1z"/><path d="M12 6v14"/></svg>';
const ANILLO_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><path d="M8 5h12M8 12h12M8 19h12"/></g></svg>';
const agSel = new Map();   /* id → índice de la portada elegida */
const agPerso = new Map(); /* id → {activo, url}: portada personalizada (la imagen no se sube, solo vista previa) */
const ratioDe = a => a.ratio || .705;
/* tamaño de la agenda: "A5 · 14,8 × 21 cm" (en las apaisadas, el ancho va primero) */
const tamDe = a => {
  const t = TAMANOS[a.tam] ? a.tam : "A5", c = TAMANOS[t].cm, cm = ratioDe(a) > 1 ? [c[1], c[0]] : c;
  return { t, cm: cm.join(" × ") + " cm", w: parseFloat(cm[0].replace(",", ".")), h: parseFloat(cm[1].replace(",", ".")), orden: TAMANOS[t].orden };
};
/* hoja dibujada a escala (px por cm); cada tamaño tiene su color (clase pl-tam-B5/A5/A6) */
const hojaEscala = (w, h, px) => `<i style="width:${Math.round(w * px)}px;height:${Math.round(h * px)}px"></i>`;
const tamHTML = a => {
  const z = tamDe(a);
  return `<span class="pl-tam pl-tam-${z.t}" title="Tamaño ${z.t}: ${z.cm}"><span class="pl-tam-hoja" aria-hidden="true">${hojaEscala(z.w, z.h, 1.3)}</span><span class="pl-tam-txt"><b>${z.t}</b><small>${z.cm}</small></span></span>`;
};
const SUBIR_SVG = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></g></svg>';

function agMsg(a){
  const k = agSel.get(a.id) || 0, p = agPerso.get(a.id) || {};
  const tam = ` tamaño ${tamDe(a).t}`;
  const pr = precioDe(a);
  if (p.activo) return pr
    ? `Hola Heart Graphic! 💜 Quiero pedir: ${a.nombre}${tam} con portada personalizada (te envío la imagen por aquí) — ${fmt(pr + PRECIOS.perso)}`
    : `Hola Heart Graphic! 💜 Quiero consultar por: ${a.nombre}${tam} con portada personalizada (+${fmt(PRECIOS.perso)}, te envío la imagen por aquí)`;
  const portada = a.portadas.length > 1 ? ` (portada ${a.portadas[k].nom})` : "";
  return pr
    ? `Hola Heart Graphic! 💜 Quiero pedir: ${a.nombre}${tam}${portada} — ${fmt(pr)}`
    : `Hola Heart Graphic! 💜 Quiero consultar por: ${a.nombre}${tam}${portada}`;
}

function tarjetaAgenda(a){
  const art = document.createElement("article");
  art.className = "prod pl-prod reveal";
  art.id = "ag-" + a.id;
  const nombre = esc(a.nombre);
  const varias = a.portadas.length > 1, total = a.portadas.length;
  const FLECHA = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg>`;
  /* varias portadas: fila compacta de miniaturas con flechas en la tarjeta… */
  const elegir = varias
    ? `<div class="pl-pt-cab"><span class="pl-lab">Portada</span><span class="pl-pt-cuenta" aria-live="polite"></span></div>
       <div class="pl-pt-fila">
         <button class="pl-pt-flecha" type="button" data-dir="-1" aria-label="Ver portadas anteriores">${FLECHA(-1)}</button>
         <div class="pl-pt-pista" role="radiogroup" aria-label="Portada de ${nombre}">
           ${a.portadas.map((p, k) => `<label class="pl-pt" title="${esc(p.nom)}"><input class="pl-oculto" type="radio" name="ag-${a.id}" value="${k}" aria-label="Portada ${esc(p.nom)}"${k ? "" : " checked"}><img src="${src(agImg.mini(a, k), 320)}" alt="" width="160" height="${Math.round(160 / ratioDe(a))}" loading="lazy"></label>`).join("")}
         </div>
         <button class="pl-pt-flecha" type="button" data-dir="1" aria-label="Ver más portadas">${FLECHA(1)}</button>
       </div>`
    : "";
  /* …y flechas + puntos sobre la portada grande */
  /* forma de la portada: anillado al costado (por defecto) o arriba, vertical o apaisada */
  const forma = (a.lomo === "arriba" ? " lomo-arriba" : "") + (ratioDe(a) > 1 ? " apaisada" : "");
  const portadaBtn = `<button class="pl-agenda-btn${forma}" type="button" data-ag="${a.id}" aria-label="Ver el interior de ${nombre}">
        <span class="pl-cantos" aria-hidden="true"></span>
        <img class="pl-agenda-portada" src="${src(agImg.portada(a, 0))}" alt="Portada de ${nombre}" loading="lazy">
      </button>`;
  art.innerHTML = `
    <div class="pl-arte">
      ${varias ? `<div class="pl-portada-marco${forma}">
        ${portadaBtn}
        <button class="pl-foto-flecha ant" type="button" data-paso="-1" aria-label="Portada anterior">${FLECHA(-1)}</button>
        <button class="pl-foto-flecha sig" type="button" data-paso="1" aria-label="Portada siguiente">${FLECHA(1)}</button>
      </div>
      <div class="pl-puntos" aria-hidden="true">
        ${a.portadas.map((p, k) => `<button class="pl-punto" type="button" tabindex="-1" data-k="${k}"></button>`).join("")}
        <span class="pl-puntos-n"></span>
      </div>` : portadaBtn}
      <button class="ver-mas" type="button" data-ag="${a.id}">${LIBRO_SVG} Ve el interior</button>
    </div>
    <div class="tarjeta">
      <div class="pl-cab"><span class="badge">planner</span>${tamHTML(a)}</div>
      <h3>${nombre}</h3>
      <p class="desc">${esc(a.desc)}</p>
      <div class="pl-precio"><span>Valor único${a.precio && a.dcto ? ` <em class="pl-dcto">-${a.dcto}%</em>` : ""}</span><span class="pl-precio-val">${a.precio && a.dcto ? `<s>${fmt(a990(a.precio))}</s>` : ""}<b>${a.precio ? fmt(precioDe(a)) : "Consultar"}</b></span></div>
      ${elegir}
      <div class="pl-perso">
        <label class="fila pl-op pl-op-check"><input class="pl-oculto pl-perso-chk" type="checkbox"><span class="chk" aria-hidden="true"></span><span class="un">Personaliza tu portada</span><span class="pr">+${fmt(PRECIOS.perso)}</span></label>
        <div class="pl-perso-box" hidden>
          <input type="file" class="pl-archivo" accept="image/png,image/jpeg,image/webp" hidden>
          <div class="pl-subir">
            <button type="button" class="pl-subir-btn">${SUBIR_SVG} <span class="pl-subir-txt">Subir imagen</span></button>
            <img class="pl-subida" alt="Vista previa de tu imagen" hidden>
            <button type="button" class="pl-quitar" hidden>Quitar</button>
          </div>
          <small class="pl-ayuda" aria-live="polite">Tu imagen será la portada: la ves en la foto y en «Ve el interior». Usa una imagen vertical en buena resolución (JPG o PNG).</small>
        </div>
      </div>
      ${a.precio ? `<div class="pl-total" hidden><span>Total con portada personalizada</span><b>${fmt(precioDe(a) + PRECIOS.perso)}</b></div>` : ""}
      <p class="notas">${esc(a.formato)}</p>
      <div class="materiales">
        <div class="mat"><span class="ico">${ANILLO_SVG}</span><b>Anillado metálico</b><i>Full color</i></div>
      </div>
      <div class="fila-pedir fila-tarjeta">
        <a class="pedir" target="_blank" rel="noopener" title="Pedir por WhatsApp"><svg class="ic"><use href="#ic-wa"/></svg> <span class="lbl">WhatsApp</span></a>
        ${a.precio ? `<button class="add-cart" type="button" title="Agregar al carrito"><svg class="ic"><use href="#ic-cart-add"/></svg> <span class="lbl">Agregar al carrito</span></button>` : ""}
      </div>
    </div>`;
  art.style.setProperty("--pag", ratioDe(a));

  const portada = art.querySelector(".pl-agenda-portada");
  const wa = art.querySelector(".pedir:not(.pedir-ig)");
  const radios = [...art.querySelectorAll(`input[name="ag-${a.id}"]`)];
  const pista = art.querySelector(".pl-pt-pista");
  const flechasFila = [...art.querySelectorAll(".pl-pt-flecha")];
  /* flechas de la fila: se apagan en los extremos y se ocultan si caben todas */
  const pintaFlechas = () => {
    if (!pista) return;
    const sobra = pista.scrollWidth - pista.clientWidth;
    flechasFila.forEach(f => {
      f.hidden = sobra <= 2;
      f.disabled = f.dataset.dir < 0 ? pista.scrollLeft <= 2 : pista.scrollLeft >= sobra - 2;
    });
  };
  /* portada personalizada: la imagen del cliente se ve como portada (foto y visor) */
  const st = { activo: false, url: null };
  agPerso.set(a.id, st);
  const chk = art.querySelector(".pl-perso-chk"), box = art.querySelector(".pl-perso-box");
  const archivo = art.querySelector(".pl-archivo"), subirBtn = art.querySelector(".pl-subir-btn");
  const ayuda = art.querySelector(".pl-ayuda"), AYUDA = ayuda.textContent, totalFila = art.querySelector(".pl-total");
  const avisa = m => { ayuda.textContent = m; ayuda.classList.add("aviso"); };
  const ayudaOk = () => { ayuda.textContent = AYUDA; ayuda.classList.remove("aviso"); };
  /* con "Personaliza" marcado no se puede pedir sin subir la imagen */
  const faltaImagen = () => {
    if (!st.activo || st.url) return false;
    avisa("Sube la imagen para tu portada antes de pedir.");
    subirBtn.focus();
    return true;
  };
  const pinta = () => {
    const k = agSel.get(a.id) || 0, nom = a.portadas[k].nom, propia = st.activo && st.url;
    portada.src = propia || src(agImg.portada(a, k));
    portada.alt = propia ? `Tu portada personalizada para ${a.nombre}` : `Portada ${varias ? nom + " " : ""}de ${a.nombre}`;
    wa.href = waHref(agMsg(a));
    if (totalFila) totalFila.hidden = !st.activo;
    art.classList.toggle("pl-con-perso", st.activo);
    if (!varias) return;
    radios.forEach((r, i) => { r.checked = !st.activo && i === k; });   /* con la propia, ninguna miniatura queda marcada */
    art.querySelector(".pl-pt-cuenta").textContent = st.activo ? "Tu imagen" : (/^N°/.test(nom) ? "" : nom + " · ") + `N° ${k + 1} de ${total}`;
    art.querySelectorAll(".pl-punto").forEach((p, i) => p.classList.toggle("on", !st.activo && i === k));
    art.querySelector(".pl-puntos-n").textContent = st.activo ? "Tu imagen" : `${k + 1} / ${total}`;
    /* la miniatura elegida siempre queda a la vista en la fila */
    const pt = radios[k].closest(".pl-pt");
    const izq = pt.offsetLeft - pista.offsetLeft, der = izq + pt.offsetWidth;
    if (izq < pista.scrollLeft) pista.scrollTo({ left: izq - 4, behavior: menosMov() ? "auto" : "smooth" });
    else if (der > pista.scrollLeft + pista.clientWidth) pista.scrollTo({ left: der - pista.clientWidth + 4, behavior: menosMov() ? "auto" : "smooth" });
  };
  /* elegir una portada del catálogo apaga la personalizada (la imagen subida se conserva) */
  const elige = k => {
    agSel.set(a.id, (k + total) % total);
    if (st.activo){ st.activo = false; chk.checked = false; box.hidden = true; ayudaOk(); }
    pinta();
  };
  chk.addEventListener("change", () => { st.activo = chk.checked; box.hidden = !chk.checked; ayudaOk(); pinta(); });
  subirBtn.addEventListener("click", () => archivo.click());
  archivo.addEventListener("change", async () => {
    const f = archivo.files[0];
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)){ avisa("Sube una imagen JPG, PNG o WEBP."); return; }
    if (f.size > 15 * 1024 * 1024){ avisa("La imagen pesa más de 15 MB. Prueba con una más liviana."); return; }
    let cmyk = false;
    try { cmyk = jpegEsCmyk(new Uint8Array(await f.slice(0, 256 * 1024).arrayBuffer())); } catch(_){}
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      if (st.url) URL.revokeObjectURL(st.url);
      st.url = url;
      const th = art.querySelector(".pl-subida"); th.src = url; th.hidden = false;
      art.querySelector(".pl-quitar").hidden = false;
      art.querySelector(".pl-subir-txt").textContent = "Cambiar imagen";
      if (cmyk) avisa("Tu imagen está en CMYK y en pantalla se ve más oscura. Si puedes, súbela en RGB para ver bien los colores.");
      else if (im.naturalHeight < 1200) avisa("Tu imagen es pequeña y podría verse borrosa impresa. Si tienes una más grande, mejor.");
      else ayudaOk();
      pinta();
    };
    im.onerror = () => { URL.revokeObjectURL(url); avisa("No pudimos leer la imagen. Prueba con otro archivo."); };
    im.src = url;
  });
  art.querySelector(".pl-quitar").addEventListener("click", () => {
    if (st.url) URL.revokeObjectURL(st.url);
    st.url = null;
    archivo.value = "";
    art.querySelector(".pl-subida").hidden = true;
    art.querySelector(".pl-quitar").hidden = true;
    art.querySelector(".pl-subir-txt").textContent = "Subir imagen";
    ayudaOk();
    pinta();
    subirBtn.focus();
  });
  wa.addEventListener("click", e => { if (faltaImagen()) e.preventDefault(); });
  radios.forEach(r => r.addEventListener("change", () => elige(+r.value)));
  art.querySelectorAll(".pl-foto-flecha").forEach(b => b.addEventListener("click", () => elige((agSel.get(a.id) || 0) + +b.dataset.paso)));
  art.querySelectorAll(".pl-punto").forEach(b => b.addEventListener("click", () => elige(+b.dataset.k)));
  flechasFila.forEach(f => f.addEventListener("click", () => pista.scrollBy({ left: f.dataset.dir * 104, behavior: menosMov() ? "auto" : "smooth" })));
  if (pista){
    pista.addEventListener("scroll", pintaFlechas, { passive: true });
    new ResizeObserver(pintaFlechas).observe(pista);
  }
  const carro = art.querySelector(".add-cart");
  if (carro) carro.addEventListener("click", () => {
    if (faltaImagen()) return;
    const k = agSel.get(a.id) || 0;
    if (st.activo) CART.add(pCarro(a), "Portada personalizada (imagen por WhatsApp)", 1, precioDe(a) + PRECIOS.perso, "");
    else CART.add(pCarro(a), varias ? `Portada ${a.portadas[k].nom}` : "Valor único", 1, precioDe(a), "");
  });
  art.querySelectorAll("[data-ag]").forEach(b => b.addEventListener("click", () => abreAgenda(a)));
  pinta();
  return art;
}

/* todas las tarjetas del panel se arman desde AGENDAS y se numeran en orden */
/* arriba de las tarjetas, la guía de tamaños: las 3 agendas a escala, una sobre otra y con su anillado
   (mismo color que la etiqueta de cada tarjeta). Las tarjetas van en su propio contenedor, así la
   alternancia de colores de .prod:nth-child no se corre. */
const cmNum = c => parseFloat(c.replace(",", "."));
const GUIA_PX = 8.8, GUIA_IZQ = { B5: 14, A5: 50, A6: 96 };   /* px por cm y dónde empieza cada agenda en la pila */
$("plPanel").insertAdjacentHTML("afterbegin", `<div class="pl-tamanos" role="group" aria-label="Guía de tamaños">
  <span class="pl-tamanos-sticker" aria-hidden="true">Guía de tamaños</span>
  <div class="pl-tamanos-pila" aria-hidden="true">${Object.entries(TAMANOS).map(([t, z]) => {
    const w = Math.round(cmNum(z.cm[0]) * GUIA_PX), h = Math.round(cmNum(z.cm[1]) * GUIA_PX), x = GUIA_IZQ[t];
    return `<span class="pl-tamanos-ag pl-tam-${t}" style="left:${x}px;width:${w}px;height:${h}px"><b>${t}</b></span>`;
  }).join("")}</div>
  <div class="pl-tamanos-txt">
    <h3>Elige tu tamaño</h3>
    <p>Así se ven nuestras agendas una al lado de la otra, a escala y con su anillado.</p>
    <div class="pl-tamanos-pills">${Object.entries(TAMANOS).map(([t, z]) => `<span class="pl-tamanos-pill pl-tam-${t}"><i></i><b>${t}</b> ${z.nombre} · ${z.cm.join(" × ")}</span>`).join("")}</div>
  </div>
</div>
<div class="pl-tarjetas"></div>`);
/* de mayor a menor tamaño (B5, A5, A6); dentro de cada tamaño, primero los planners y al final las agendas
   de otra temática (tema: true); en cada grupo, del precio más alto al más bajo (sin precio al final);
   a igual precio, la columna "orden" de la planilla y luego el orden de AGENDAS */
function pintaTarjetas(){
  const caja = $("plPanel").querySelector(".pl-tarjetas");
  caja.textContent = "";
  agSel.clear(); agPerso.clear();
  const pos = a => AGENDAS.indexOf(a), ord = a => Number.isFinite(a.orden) ? a.orden : 1e6;
  AGENDAS.filter(a => !a.oculto && a.portadas.length)
    .sort((x, y) => tamDe(x).orden - tamDe(y).orden || (x.tema ? 1 : 0) - (y.tema ? 1 : 0) || (precioDe(y) || 0) - (precioDe(x) || 0) || ord(x) - ord(y) || pos(x) - pos(y))
    .forEach(a => caja.append(tarjetaAgenda(a)));
  caja.querySelectorAll(".prod .badge").forEach((b, i) => { b.textContent = "planner " + String(i + 1).padStart(2, "0"); });
  if (typeof observaReveals === "function") observaReveals();
}
pintaTarjetas();

/* ---------- PLANILLA (Google Sheets, la misma del catálogo: SHEET_ID de tienda.js) ----------
   Pestañas (se leen las columnas por su nombre; cualquiera puede faltar):
   - planners: id, activo, nombre, precio, descuento, tamano, descripcion, detalles, ocultar_portadas,
     orden, anillado (costado | arriba), orientacion (vertical | apaisada), tipo (planner | tematica). Fila id = config: su
     precio es el de "Personaliza tu portada". Un id que no existe en AGENDAS crea un planner nuevo.
   - planners_portadas: id_planner, orden, nombre, url_portada, url_contratapa, color, activo.
   - planners_hojas: id_planner, portada, orden, titulo, url (o el archivo de una hoja actual), pliego, repetir.
   Si la planilla no carga, o una fila está mal escrita, se usa lo de AGENDAS y se avisa en la consola. */
const celda = (H, fila, nombre) => { const i = H.cols.indexOf(nombre); return i < 0 ? undefined : fila[i]; };
const txt = v => String(v ?? "").trim();
const num = v => { const n = typeof v === "number" ? v : parseFloat(txt(v).replace(/[$.\s]/g, "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
const siNo = (v, def) => { const s = txt(v).toLowerCase(); return s ? /^(si|sí|s|x|1|true)$/.test(s) : def; };
const esUrl = v => /^https?:\/\/\S+$/i.test(txt(v));
function aplicaPlanilla(P, Po, H){
  const nuevos = [], aviso = (hoja, i, m) => console.warn(`Planilla › ${hoja}, fila ${i + 2}: ${m}`);
  const busca = id => AGENDAS.find(a => a.id === id) || nuevos.find(a => a.id === id);
  if (P) P.rows.forEach((r, i) => {
    const c = n => celda(P, r, n), id = txt(c("id"));
    if (!id) return;
    if (id === "config"){ const v = num(c("precio")); if (v != null) PRECIOS.perso = v; return; }
    let a = busca(id);
    if (!a){ a = { id, nombre: id, precio: null, desc: "", formato: "", portadas: [], paginas: [], deLaPlanilla: true }; nuevos.push(a); }
    if (!siNo(c("activo"), true)) a.oculto = true;
    if (txt(c("nombre"))) a.nombre = txt(c("nombre"));
    if (c("precio") !== undefined){ const v = num(c("precio")); a.precio = v && v > 0 ? v : null; }
    if (c("descuento") !== undefined){ let d = num(String(c("descuento") ?? "").replace("%", "")) || 0; if (d > 0 && d < 1) d *= 100; a.dcto = Math.min(90, Math.max(0, Math.round(d))); }
    const t = txt(c("tamano")).toUpperCase(); if (t){ if (TAMANOS[t]) a.tam = t; else aviso("planners", i, `tamano "${t}" no es B5, A5 ni A6`); }
    if (txt(c("descripcion"))) a.desc = txt(c("descripcion"));
    if (txt(c("detalles"))) a.formato = txt(c("detalles"));
    const an = txt(c("anillado")).toLowerCase(); if (an === "arriba") a.lomo = "arriba"; else if (an === "costado") delete a.lomo;
    const ori = txt(c("orientacion")).toLowerCase();
    if (ori === "apaisada" && ratioDe(a) <= 1) a.ratio = 1.414; else if (ori === "vertical" && ratioDe(a) > 1) a.ratio = .705;
    const o = num(c("orden")); if (o != null) a.orden = o;
    const tipo = txt(c("tipo")).toLowerCase(); if (tipo) a.tema = /^tem/.test(tipo);   /* planner | tematica */
    const ocultas = txt(c("ocultar_portadas")).split(/[^0-9]+/).filter(Boolean).map(Number);
    if (ocultas.length) a.portadas = a.portadas.filter(p => !ocultas.includes(p.num));
  });
  if (Po) Po.rows.map((r, i) => ({ r, i, c: n => celda(Po, r, n) }))
    .filter(x => txt(x.c("id_planner")))
    .sort((x, y) => (num(x.c("orden")) ?? 1e6) - (num(y.c("orden")) ?? 1e6))
    .forEach(({ i, c }) => {
      const a = busca(txt(c("id_planner")));
      if (!a) return aviso("planners_portadas", i, `no hay un planner con id "${txt(c("id_planner"))}"`);
      if (!siNo(c("activo"), true)) return;
      if (!esUrl(c("url_portada"))) return aviso("planners_portadas", i, "falta url_portada (https://…)");
      const base = a.portadas[0] || {}, contra = esUrl(c("url_contratapa")) ? txt(c("url_contratapa")) : "";
      a.portadas.push({ nom: txt(c("nombre")) || "Portada " + (a.portadas.length + 1), url: txt(c("url_portada")), urlContra: contra,
        retiro: !!contra, color: txt(c("color")) || undefined, num: 1000 + i,
        /* su interior: el de la primera portada (más las hojas de planners_hojas con su número) */
        interior: base.interior || base.num, paginas: base.paginas });
    });
  if (H) H.rows.map((r, i) => ({ i, c: n => celda(H, r, n) }))
    .filter(x => txt(x.c("id_planner")))
    .sort((x, y) => (num(x.c("orden")) ?? 1e6) - (num(y.c("orden")) ?? 1e6))
    .forEach(({ i, c }) => {
      const a = busca(txt(c("id_planner")));
      if (!a) return aviso("planners_hojas", i, `no hay un planner con id "${txt(c("id_planner"))}"`);
      /* url: una imagen en internet, o el archivo de una hoja que el planner ya tiene (pagina-03.jpg) para repetirla */
      const u = txt(c("url")), propia = /^pagina-[0-9-]+\.jpe?g$/i.test(u);
      if (!esUrl(u) && !propia) return aviso("planners_hojas", i, "url: pega una imagen (https://…) o el archivo de una hoja actual (pagina-03.jpg)");
      const rep = Math.min(50, Math.max(1, Math.round(num(c("repetir")) || 1)));
      (a.extra = a.extra || []).push({ t: txt(c("titulo")), url: propia ? `agendas/${a.id}/${u.toLowerCase()}` : u,
        portada: num(c("portada")) || null, pliego: siNo(c("pliego"), false), rep });
    });
  /* "Elige entre N portadas": el número sigue a las portadas que se ven (las de la planilla suman) */
  AGENDAS.concat(nuevos).forEach(a => {
    if (!a.desc) return;
    a.desc = a.portadas.length > 1 ? a.desc.replace(/Elige entre \d+/, "Elige entre " + a.portadas.length)
                                   : a.desc.replace(/\s*Elige entre \d+[^.]*\./, "");
  });
  nuevos.forEach(a => {
    if (!a.portadas.length) return console.warn(`Planilla › planner "${a.id}" no se muestra: no tiene portadas en planners_portadas`);
    AGENDAS.push(a);
  });
}
/* la planilla es opcional: si una pestaña no existe (o gviz devuelve otra), se ignora */
(async () => {
  if (typeof SHEET_ID === "undefined" || !SHEET_ID || typeof gvizHoja !== "function") return;
  /* botones de pedir en espera hasta que lleguen los precios (máximo ESPERA_PRECIOS de tienda.js) */
  const listo = () => document.body.classList.remove("cargando-planners");
  document.body.classList.add("cargando-planners");
  const espera = setTimeout(listo, typeof ESPERA_PRECIOS === "number" ? ESPERA_PRECIOS : 8000);
  try { await cargaPlanilla(); } finally { clearTimeout(espera); listo(); }
})();
async function cargaPlanilla(){
  /* debe: columnas obligatorias; alguna: al menos una de estas (distingue la pestaña de la hoja productos) */
  const lee = async (nombre, debe, alguna = []) => { try { const h = await gvizHoja(nombre);
    return debe.every(c => h.cols.includes(c)) && (!alguna.length || alguna.some(c => h.cols.includes(c))) ? h : null; } catch (_) { return null; } };
  const [P, Po, H] = await Promise.all([
    lee("planners", ["id"], ["precio", "tamano"]), lee("planners_portadas", ["id_planner", "url_portada"]), lee("planners_hojas", ["id_planner", "titulo", "url"])
  ]);
  if (!P && !Po && !H) return;
  try {
    aplicaPlanilla(P, Po, H); pintaTarjetas();
    /* el carrito toma el precio vigente de cada planner (y del recargo por portada personalizada) */
    if (typeof CART !== "undefined" && CART.reprecia) CART.reprecia(it => {
      if (!String(it.p.id).startsWith("pl-")) return undefined;
      const a = AGENDAS.find(x => "pl-" + x.id === it.p.id);
      if (!a || a.oculto || !precioDe(a)) return null;
      const perso = /^Portada personalizada/.test(it.variante) ? PRECIOS.perso : 0;
      return {p: pCarro(a), pr: precioDe(a) + perso};
    });
  }
  catch (e) { console.error("Planilla de planners: no se pudo aplicar; se muestran los datos de AGENDAS.", e); }
}

/* ---- visor compartido de las agendas ---- */
const visorAgEl = $("plVisorAgenda");
const libroAg = $("plLibroAgenda");
let agActual = AGENDAS[0], agPags = [];
const visorAgenda = visor(visorAgEl, {
  libro: libroAg,
  /* hoja 0: portada → su dorso es la primera página (izquierda del pliego 1)
     hoja k: frente = página 2k-1 (derecha), dorso = página 2k (izquierda del siguiente)
     la última hoja termina en la contratapa (retiro de la portada, o su color liso) */
  arma(){
    const a = agActual, k = agSel.get(a.id) || 0, c = a.portadas[k];
    const per = agPerso.get(a.id) || {}, propia = per.activo && per.url;   /* portada personalizada: contratapa lisa */
    const P = agPags = paginasDe(a, k), m = P.length;
    const img = (p, alt) => p.src ? `<img src="${src(p.src)}" alt="${esc(alt || p.t)}" draggable="false" loading="lazy">` : "";   /* src null: página en blanco */
    const contra = !propia && c.retiro ? img({ src: agImg.contratapa(a, k) }, "Contratapa") : "";
    const tapa = propia ? `<img src="${propia}" alt="Tu portada personalizada" draggable="false">` : `<img src="${src(agImg.portada(a, k))}" alt="Portada" draggable="false">`;
    const defs = [{ f: `<div class="pl-tapa">${tapa}</div>`, d: img(P[0]) }];
    for (let i = 1; i < m; i += 2) defs.push({ f: img(P[i]), d: P[i + 1] ? img(P[i + 1]) : contra, cd: P[i + 1] ? "" : "contratapa" });
    if (m % 2 === 1) defs.push({ f: "", d: contra, cd: "contratapa" });   /* número impar: hoja final en blanco */
    libroAg.innerHTML = "";
    libroAg.style.setProperty("--tapa", (!propia && c.color) || "#e8e2d8");
    const hojas = defs.map(x => {
      const h = document.createElement("div");
      h.className = "pl-hoja";
      h.innerHTML = hojaHTML("pl-cara", x.f, x.d, x.cd);
      libroAg.appendChild(h);
      return h;
    });
    /* anillado del lomo: perforaciones a cada lado + alambre doble blanco, siempre encima */
    libroAg.insertAdjacentHTML("beforeend", '<span class="pl-anillado" aria-hidden="true"></span>');
    return hojas;
  },
  rotulo(cur, n){
    if (cur === 0) return "Portada";
    if (cur === n) return "Contratapa";
    const izq = agPags[2 * cur - 2], der = agPags[2 * cur - 1];
    return (izq && izq.t) || (der && der.t) || "";   /* las páginas en blanco no tienen título */
  },
  alEstado(cur, n){
    libroAg.classList.toggle("cerrado-frente", cur === 0);
    libroAg.classList.toggle("cerrado-atras", cur === n);
  },
  mitadClic(e, r, cur, n){
    const mid = cur === 0 ? r.left : cur === n ? r.right : r.left + r.width / 2;
    return e.clientX > mid ? 1 : -1;
  }
});
/* el visor que corresponde según dónde va el anillado */
function abreAgenda(a){
  agActual = a;
  if (a.lomo === "arriba"){
    $("plVisorBlocTit").textContent = "Interior " + a.nombre;
    visorBlocEl.style.setProperty("--pag", ratioDe(a));
    visorBlocEl.style.setProperty("--anillos", ratioDe(a) > 2 ? 30 : ratioDe(a) > 1 ? 20 : 13);   /* apaisado: más anillos a lo ancho */
    visorBloc.abre();
    return;
  }
  $("plVisorAgendaTit").textContent = "Interior " + a.nombre;
  visorAgEl.style.setProperty("--pag", ratioDe(a));
  visorAgenda.abre();
}

/* ---- visor de las agendas con anillado arriba: una hoja a la vez ----
   Se ve una sola página, a tamaño completo. Al avanzar, la hoja se levanta por
   arriba girando sobre el anillado y se desvanece, dejando ver la siguiente.
   Hojas: portada y cada página (tiro y retiro, por separado); debajo de todo
   queda la contratapa, que se ve al final. */
const visorBlocEl = $("plVisorBloc");
const bloc = $("plBloc");
const visorBloc = visor(visorBlocEl, {
  libro: bloc,
  arma(){
    const a = agActual, k = agSel.get(a.id) || 0, c = a.portadas[k];
    const per = agPerso.get(a.id) || {}, propia = per.activo && per.url;
    const P = agPags = paginasDe(a, k);
    const img = (s, alt, perezosa = true) => `<img src="${s}" alt="${esc(alt)}" draggable="false"${perezosa ? ' loading="lazy"' : ""}>`;
    const tapa = propia ? img(propia, "Tu portada personalizada", false) : img(src(agImg.portada(a, k)), "Portada", false);
    const contra = !propia && c.retiro ? img(src(agImg.contratapa(a, k)), "Contratapa") : "";
    bloc.innerHTML = `<span class="pl-bloc-cantos" aria-hidden="true"></span><div class="pl-base">${contra}</div>`;
    const hojas = [tapa, ...P.map(p => img(src(p.src), p.t))].map((html, i) => {
      const h = document.createElement("div");
      h.className = i ? "pl-bhoja" : "pl-bhoja pl-btapa";   /* la tapa va perforada; las hojas dejan el margen del anillado */
      h.innerHTML = `${html}<div class="pl-sombra"></div>`;
      bloc.appendChild(h);
      return h;
    });
    /* anillado arriba: perforaciones + alambre doble blanco, siempre encima */
    bloc.insertAdjacentHTML("beforeend", '<span class="pl-anillado-h" aria-hidden="true"></span>');
    return hojas;
  },
  rotulo(cur, n){
    if (cur === 0) return "Portada";
    if (cur === n) return "Contratapa";
    return (agPags[cur - 1] || {}).t || "";
  },
  atras: 0,   /* las hojas ya pasadas no se ven */
  /* la contratapa de fondo solo se dibuja cuando queda a la vista (misma razón que las hojas) */
  alEstado(cur, n, giro){
    const base = bloc.querySelector(".pl-base");
    if (base) base.style.visibility = cur === n || giro === n - 1 ? "" : "hidden";
  },
  /* toque en el tercio de arriba: volver; en el resto: avanzar */
  mitadClic: (e, r) => e.clientY > r.top + r.height * .3 ? 1 : -1
});

/* JPG en CMYK (archivos para imprenta): en pantalla se ven más oscuros */
function jpegEsCmyk(b){
  if (b[0] !== 0xFF || b[1] !== 0xD8) return false;
  let i = 2;
  while (i + 9 < b.length){
    if (b[i] !== 0xFF){ i++; continue; }
    const m = b[i+1], len = (b[i+2] << 8) | b[i+3];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return b[i+9] === 4;
    i += 2 + len;
  }
  return false;
}

/* entrar directo con #planners en la URL */
if (location.hash === "#planners") irAPlanners();

})();
