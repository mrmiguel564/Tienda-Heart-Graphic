# -*- coding: utf-8 -*-
"""Arma una página por producto a partir de index.html y assets/js/enlaces.js.

Netlify lo ejecuta solo en cada publicación (ver netlify.toml), por eso las páginas no se guardan en el
repositorio y nunca quedan desactualizadas. Crea:  <enlace>.html por producto, sitemap.xml, robots.txt y 404.html

  python herramientas/generar_paginas.py --servir 8010     ver la tienda completa en este computador
  python herramientas/generar_paginas.py --destino CARPETA escribir las páginas en otra carpeta
"""
import html, json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITIO = "https://heartgraphic.cl/"


def lee(ruta):
    with open(os.path.join(RAIZ, ruta), encoding="utf-8") as f:
        return f.read()


def enlaces():
    js = lee("assets/js/enlaces.js")
    datos = json.loads(js[js.index("const ENLACES = ") + 16: js.index("\n};") + 2])
    slugs = [e["s"] for e in datos.values()]
    malos = [s for s in slugs if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", s) or os.path.exists(os.path.join(RAIZ, s))]
    if malos or len(set(slugs)) != len(slugs):
        raise SystemExit(f"enlaces.js: hay enlaces repetidos o mal escritos {malos}")
    return {e["s"]: e for e in datos.values()}


def cambia(texto, viejo, nuevo):
    if texto.count(viejo) != 1:
        raise SystemExit(f"index.html cambió: se esperaba una vez «{viejo[:60]}» y está {texto.count(viejo)}")
    return texto.replace(viejo, nuevo)


def cabecera(titulo, desc, url, imagen, extra=""):
    t, d = html.escape(titulo), html.escape(desc)
    return f"""<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Heart Graphic"><meta property="og:locale" content="es_CL">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{imagen}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{extra}"""


def con_cabecera(base, nueva):
    a, b = base.index("<!-- google:"), base.index("<!-- /google -->")
    p = base[:a] + nueva + base[b + len("<!-- /google -->"):]
    return cambia(p, "</head>", '<link rel="stylesheet" href="assets/css/paginas.css">\n</head>')


def pagina(base, e):
    url = SITIO + e["s"]
    foto = f"assets/compartir/{e['s']}.jpg"
    if not os.path.exists(os.path.join(RAIZ, foto)):
        foto = "assets/compartir/inicio.jpg"
    migas = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Heart Graphic", "item": SITIO},
        {"@type": "ListItem", "position": 2, "name": e["h"], "item": url}]}
    extra = ('<script>if (location.pathname.endsWith("/")) location.replace(location.pathname.slice(0, -1) + location.search + location.hash)</script>\n'
             f'<script type="application/ld+json">{json.dumps(migas, ensure_ascii=False)}</script>\n')
    p = con_cabecera(base, cabecera(e["t"] + " | Heart Graphic", e["m"], url, SITIO + foto, extra))
    p = cambia(p, "<body>", f'<body class="directo" data-enlace="{e["s"]}">')
    # un solo título principal por página: el del producto
    p = cambia(p, '<h1 class="sr">Heart Graphic, diseños personalizados</h1>', '<p class="sr">Heart Graphic, diseños personalizados</p>')
    h, d = html.escape(e["h"]), html.escape(e.get("d") or e["m"])
    previo = (f'<div id="pdCaja"><section class="pd"><p class="pd-miga"><a href="/">Heart Graphic</a> › {h}</p><div class="pd-in">'
              f'<div><div class="pd-foto"></div></div><div><h1>{h}</h1><p class="pd-d">{d}</p></div></div></section></div>\n')
    return cambia(p, '<header class="hero"', previo + '<header class="hero"')


def error404(base):
    p = con_cabecera(base, cabecera("Heart Graphic", "Diseños personalizados e impresión. Envíos a todo Chile.", SITIO, SITIO + "assets/compartir/inicio.jpg",
                                    '<meta name="robots" content="noindex">\n<script>if (/\\/.+\\//.test(location.pathname)) location.replace("/")</script>\n').replace(f'<link rel="canonical" href="{SITIO}">\n', ""))
    return cambia(p, "<body>", '<body data-enlace="?">')


def todo():
    """nombre de archivo -> contenido"""
    base, e = lee("index.html"), enlaces()
    out = {s + ".html": pagina(base, x) for s, x in e.items()}
    out["404.html"] = error404(base)
    out["sitemap.xml"] = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                          + "".join(f"  <url><loc>{SITIO}{s}</loc></url>\n" for s in ["", *e]) + "</urlset>\n")
    out["robots.txt"] = f"User-agent: *\nAllow: /\n\nSitemap: {SITIO}sitemap.xml\n"
    return out


def servir(puerto):
    import http.server
    cortos = dict(re.findall(r"^(/\S+)\s+(/\S+)\s+301$", lee("_redirects"), re.M))

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=RAIZ, **k)

        def do_GET(self):
            ruta = self.path.split("?")[0].split("#")[0]
            if ruta in cortos:
                self.send_response(301); self.send_header("Location", cortos[ruta]); self.end_headers(); return
            r = ruta.strip("/")
            if "." in os.path.basename(r) and os.path.isfile(os.path.join(RAIZ, r)):
                return super().do_GET()   # fotos, estilos y demás archivos
            hechas = todo()
            nombre = r if r in hechas else r + ".html"
            if nombre not in hechas:
                if os.path.exists(os.path.join(RAIZ, r)):
                    return super().do_GET()
                nombre = "404.html"
            cuerpo = hechas[nombre].encode("utf-8")
            tipo = {"xml": "application/xml", "txt": "text/plain"}.get(nombre.rsplit(".", 1)[1], "text/html")
            self.send_response(404 if nombre == "404.html" else 200)
            self.send_header("Content-Type", tipo + "; charset=utf-8"); self.send_header("Content-Length", str(len(cuerpo))); self.end_headers()
            self.wfile.write(cuerpo)

        def end_headers(self):
            self.send_header("Cache-Control", "no-cache"); super().end_headers()

        def log_message(self, *a):
            pass
    http.server.ThreadingHTTPServer(("127.0.0.1", puerto), H).serve_forever()


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["--servir"]:
        servir(int(a[1]) if len(a) > 1 else 8010)
    else:
        if a[:1] == ["--destino"]:
            destino = a[1]
        elif os.environ.get("NETLIFY"):
            destino = RAIZ
        else:
            raise SystemExit("En este computador usa --servir o --destino (en Netlify corre solo).")
        archivos = todo()
        for n, t in archivos.items():
            with open(os.path.join(destino, n), "w", encoding="utf-8", newline="\n") as f:
                f.write(t)
        print(f"Listo: {len(archivos)} archivos")
