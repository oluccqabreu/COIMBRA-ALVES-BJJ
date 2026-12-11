"""Build the static Coimbra Alves BJJ site. Requires Python 3.10 or newer."""
import argparse
from datetime import date, datetime
from html import escape
import json
import os
from pathlib import Path
import re
import shutil
import unicodedata
from urllib.parse import quote, urlsplit
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
NAME = "Coimbra Alves BJJ"
HOME_TITLE = "Jiu-jitsu em Coimbra, Portugal"
HOME_DESCRIPTION = "Conheça a Coimbra Alves BJJ, equipa de jiu-jitsu brasileiro em Coimbra, Portugal. Explore os treinos e saiba como entrar em contacto."
PAGES = {
    "inicio": ("", HOME_TITLE, HOME_DESCRIPTION),
    "campeonatos": ("campeonatos/", "Campeonatos de jiu-jitsu", "Consulte os campeonatos disputados pela equipa Coimbra Alves BJJ e os resultados publicados."),
    "podio": ("ranking/", "Ranking da equipa", "Veja a classificação interna e o histórico de medalhas publicados pela Coimbra Alves BJJ."),
    "alunos": ("alunos/", "Alunos da equipa", "Conheça os atletas e os perfis publicados pela equipa de jiu-jitsu Coimbra Alves BJJ."),
    "professores": ("professores/", "Professores de jiu-jitsu em Coimbra", "Conheça os professores da Coimbra Alves BJJ e consulte as informações publicadas sobre os treinos em Coimbra."),
    "galeria": ("galeria/", "Galeria de fotos e vídeos", "Veja os momentos, fotografias e vídeos de jiu-jitsu publicados pela Coimbra Alves BJJ."),
    "noticias": ("noticias/", "Notícias de jiu-jitsu", "Leia notícias da Coimbra Alves BJJ em Coimbra e consulte o arquivo de publicações por mês e ano."),
    "loja": ("loja/", "Loja de jiu-jitsu", "Consulte os artigos de jiu-jitsu publicados pela Coimbra Alves BJJ, os tamanhos disponíveis e as condições de encomenda."),
    "contato": ("contactos/", "Contactos em Coimbra", "Entre em contacto com a Coimbra Alves BJJ para saber mais sobre os treinos de jiu-jitsu em Coimbra, Portugal."),
}
HOME_SECTIONS = {"inicio", "homeStats", "beltDashboard", "homeStory", "homeGallery", "homeManifesto", "podio"}
LINKS = {page: route for page, (route, _, _) in PAGES.items()}
LINKS["ranking"] = LINKS["podio"]
ARTICLE_FIELDS = ("id", "title", "date", "body", "photo", "photos")


def json_inline(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def https_origin(value):
    url = urlsplit(value)
    if url.scheme != "https" or not url.hostname or url.username or url.password or url.port or url.path not in ("", "/") or url.query or url.fragment:
        raise ValueError("Use um domínio HTTPS, sem caminho, portas ou parâmetros.")
    return f"https://{url.hostname}/"


def shorten(text, length):
    clean = " ".join(text.split())
    if len(clean) <= length:
        return clean
    return clean[:length - 1].rsplit(" ", 1)[0] + "…"


def slugify(value):
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", value).strip("-")[:75].rstrip("-") or "artigo"


def published_entries(items, label, directory, require_body=False):
    today = datetime.now().astimezone().date()
    articles, paths, used = [], {}, set()
    for item in items:
        if not isinstance(item, dict) or item.get("example") or not all(isinstance(item.get(key), str) and item[key].strip() for key in ("id", label, "date")) or (require_body and not isinstance(item.get("body"), str)):
            continue
        try:
            parsed = date.fromisoformat(item["date"])
            if parsed.isoformat() != item["date"] or (require_body and parsed > today):
                continue
        except ValueError:
            continue
        if item["id"] in paths:
            continue
        slug = slugify(item[label])
        path = f"{directory}/{slug}/"
        suffix = 2
        while path in used:
            path = f"{directory}/{slug}-{suffix}/"
            suffix += 1
        used.add(path)
        paths[item["id"]] = path
        articles.append({key: item[key] for key in ARTICLE_FIELDS if key in item} if require_body else item)
    articles.sort(key=lambda item: item["date"], reverse=True)
    return articles, paths


def local_business(origin, config, contact):
    address = {"@type": "PostalAddress", "addressLocality": "Coimbra", "addressCountry": "PT"}
    for source, target in (("street", "streetAddress"), ("region", "addressRegion"), ("postal_code", "postalCode")):
        if contact.get(source):
            address[target] = contact[source]
    business = {
        "@context": "https://schema.org", "@type": "SportsActivityLocation",
        "name": NAME, "description": HOME_DESCRIPTION, "sport": "Jiu-jitsu brasileiro",
        "address": address, "areaServed": {"@type": "City", "name": "Coimbra"},
    }
    if origin:
        business.update({"@id": origin + "#academia", "url": origin, "logo": origin + "assets/logo.png"})
    for source, target in (("phone", "telephone"), ("email", "email"), ("maps_url", "hasMap")):
        if contact.get(source):
            business[target] = contact[source]
    if contact.get("instagram"):
        instagram = contact["instagram"].lstrip("@")
        if re.fullmatch(r"[A-Za-z0-9_.]+", instagram):
            business["sameAs"] = ["https://www.instagram.com/" + instagram + "/"]
    coordinates = contact.get("latitude"), contact.get("longitude")
    if all(isinstance(value, (int, float)) for value in coordinates) and -90 <= coordinates[0] <= 90 and -180 <= coordinates[1] <= 180:
        business["geo"] = {"@type": "GeoCoordinates", "latitude": coordinates[0], "longitude": coordinates[1]}
    if config.get("opening_hours") and contact.get("hours"):
        business["openingHoursSpecification"] = [
            {"@type": "OpeningHoursSpecification", **row} for row in config["opening_hours"]
        ]
    return business


def metadata(title, description, origin, route, production, config, schema=None, article=None):
    url = origin + route if origin else ""
    tags = [f"<title>{escape(title)}</title>"]
    values = {
        "description": description,
        "robots": "index, follow, max-image-preview:large" if production else "noindex, follow",
        "twitter:card": "summary_large_image",
        "twitter:title": title,
        "twitter:description": description,
    }
    if config.get("google_verification"):
        values["google-site-verification"] = config["google_verification"]
    og = {
        "og:title": title, "og:description": description, "og:type": "article" if article else "website",
        "og:site_name": NAME, "og:locale": "pt_PT",
    }
    if url:
        tags.append(f'<link rel="canonical" href="{escape(url, quote=True)}">')
        og.update({"og:url": url, "og:image": origin + "assets/share-coimbra.png",
                   "og:image:width": "1200", "og:image:height": "630", "og:image:alt": NAME})
        values["twitter:image"] = og["og:image"]
    tags.extend(f'<meta name="{key}" content="{escape(value, quote=True)}">' for key, value in values.items())
    tags.extend(f'<meta property="{key}" content="{escape(value, quote=True)}">' for key, value in og.items())
    if schema:
        tags.append(f'<script type="application/ld+json">{json_inline(schema)}</script>')
    return "\n".join(tags)


def safe_public_image(value, prefix):
    if not isinstance(value, str):
        return ""
    if value.startswith("assets/") and (ROOT / value).is_file() and ".." not in value.split("/"):
        return prefix + value
    if value.startswith("https://") and urlsplit(value).hostname:
        return value
    return ""


def static_article(item, prefix):
    photos = [item.get("photo"), *[
        photo.get("image") for photo in item.get("photos", []) if isinstance(photo, dict)
    ]] if isinstance(item.get("photos", []), list) else [item.get("photo")]
    images = "".join(f'<img src="{escape(src, quote=True)}" alt="{escape(item["title"], quote=True)}" loading="lazy" decoding="async">'
                     for value in photos if (src := safe_public_image(value, prefix)))
    paragraphs = "".join(f'<p>{escape(text)}</p>' for text in re.split(r"\n\s*\n", item["body"].strip()))
    return (f'<a class="news-back" href="{prefix}noticias/">Todas as notícias</a>'
            f'<article class="news-reading"><header><time datetime="{item["date"]}">{item["date"]}</time>'
            f'<h1>{escape(item["title"])}</h1></header>{images}<div class="news-reading-text">{paragraphs}</div></article>')


def render(template, page, route, origin, production, config, contact, articles, news_paths, events, event_paths, article=None, event=None):
    prefix = "../" * route.count("/")
    _, title, description = PAGES[page]
    if article:
        title, description = article["title"], shorten(article["body"], 155)
    if event:
        title = event["name"]
        description = shorten(f"Consulte a participação da equipa {NAME} no campeonato {title} e os detalhes publicados sobre o evento.", 155)
    schema = local_business(origin, config, contact) if page in {"inicio", "contato"} else None
    if article and origin:
        schema = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": article["title"],
                  "description": description, "datePublished": article["date"], "inLanguage": "pt-PT",
                  "mainEntityOfPage": origin + route, "publisher": {"@type": "Organization", "name": NAME}}
        image = safe_public_image(article.get("photo"), origin)
        if image:
            schema["image"] = image
    seo = metadata(f"{title} | {NAME}", description, origin, route, production, config, schema, article)
    page_html = re.sub(r'<title>.*?</title>|<meta (?:name="description"|property="og:site_name")[^>]*>\n?', "", template, count=3)
    page_html = page_html.replace("</head>", seo + "\n</head>", 1)
    page_html = re.sub(r'(["\x27])assets/', lambda match: match[1] + prefix + "assets/", page_html)
    page_html = re.sub(r'(<script src=")(config|data)(\.js(?:\?[^"]*)?")', rf"\g<1>{prefix}\2\3", page_html)

    def crawlable_link(match):
        fragment = match[1]
        if fragment not in LINKS:
            return match[0]
        return f'href="{prefix + LINKS[fragment] or "./"}" data-section="{fragment}"'

    page_html = re.sub(r'href="#([\w-]+)"', crawlable_link, page_html)
    hash_path = "#noticias/" + quote(article["id"], safe="~!*'()") if article else ""
    if event:
        hash_path = "#campeonato/" + quote(event["id"], safe="~!*'()")
    page_html = page_html.replace('<html lang="pt-PT">', f'<html lang="pt-PT" data-page="{page}" data-route-hash="{escape(hash_path, quote=True)}" data-site-root="{prefix}">', 1)
    page_html = page_html.replace(f'<script src="{prefix}data.js', f'<script src="{prefix}publication.js"></script><script src="{prefix}data.js', 1)
    main_start, main_end = page_html.index("<main"), page_html.index("</main>")
    main = page_html[main_start:main_end]
    visible = HOME_SECTIONS if page == "inicio" else {"campeonato-detalhe" if event else page}
    pattern = r'(<section\b[^>]*\bid="([^"]+)"[^>]*>)(.*?)(?=<section\b[^>]*\bid="[^"]+"|$)'

    def activate(match):
        tag, section, content = match.groups()
        tag = re.sub(r'\s+hidden(?:="")?(?=[\s>])', "", tag)
        if section not in visible:
            return tag[:-1] + " hidden>" + content
        if section == page and page not in {"inicio", "contato", "noticias"}:
            content = re.sub(r'<h2([^>]*)>(.*?)</h2>', r'<h1\1>\2</h1>', content, count=1, flags=re.S)
        return tag + content

    main = re.sub(pattern, activate, main, flags=re.S)
    if page == "noticias":
        if article:
            main = main.replace('id="newsIndex"', 'id="newsIndex" hidden')
            main = main.replace('<div id="newsArticle" hidden></div>', '<div id="newsArticle">' + static_article(article, prefix) + '</div>')
        elif articles:
            cards = "".join(f'<article class="publication-card"><div class="publication-body"><time datetime="{item["date"]}">{item["date"]}</time><h2><a href="{prefix + news_paths[item["id"]]}">{escape(item["title"])}</a></h2><p>{escape(shorten(item["body"], 150))}</p></div></article>' for item in articles)
            main = main.replace('<div class="publication-grid" id="newsList"></div>', f'<div class="publication-grid" id="newsList">{cards}</div>')
    if event:
        place = ", ".join(str(event.get(key) or "") for key in ("city", "country")).strip(", ")
        event_html = (f'<a href="{prefix}campeonatos/">Todos os campeonatos</a>'
                      f'<h1>{escape(event["name"])}</h1><p><time datetime="{event["date"]}">{event["date"]}</time></p>'
                      + (f"<p>{escape(place)}</p>" if place else ""))
        main = main.replace('id="eventPage"></div>', f'id="eventPage">{event_html}</div>')
    elif page == "campeonatos" and events:
        cards = "".join(f'<a class="championship-preview" href="{prefix + event_paths[item["id"]]}"><strong>{escape(item["name"])}</strong><time datetime="{item["date"]}">{item["date"]}</time></a>' for item in events)
        main = re.sub(r'(id="championshipList"[^>]*>)(</div>)', lambda match: match[1] + cards + match[2], main)
    if page == "contato":
        for key, element in (("address", "contactAddress"), ("phone", "contactPhone"), ("email", "contactEmail"), ("hours", "contactHours"), ("instagram", "contactInstagram")):
            if contact.get(key):
                main = re.sub(rf'(id="{element}">)[^<]*(</span>)', lambda m: m[1] + escape(contact[key]) + m[2], main)
    page_html = page_html[:main_start] + main + page_html[main_end:]
    return page_html


def validate_snapshot_media(value):
    if isinstance(value, dict):
        for item in value.values():
            validate_snapshot_media(item)
    elif isinstance(value, list):
        for item in value:
            validate_snapshot_media(item)
    elif isinstance(value, str):
        if value.startswith(("local-video:", "blob:")):
            raise ValueError("O snapshot contém mídia local. Exporte o conteúdo novamente pelo painel.")
        if value.lower().startswith(("http://", "https://", "//")):
            host = (urlsplit(value).hostname or "").rstrip(".")
            if host == "localhost" or host.endswith(".localhost") or host.startswith("127.") or host == "::1":
                raise ValueError("O snapshot contém um endereço localhost. Use um link público HTTPS.")


def build(config_file, output, production, snapshot_file, *, vercel_domain=None):
    config = json.loads(config_file.read_text(encoding="utf-8-sig"))
    supabase_url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
    supabase_key = os.environ.get("SUPABASE_PUBLISHABLE_KEY", "").strip()
    if supabase_url or supabase_key:
        if not re.fullmatch(r"https://[a-z0-9]+\.supabase\.co", supabase_url):
            raise ValueError("SUPABASE_URL deve ser a URL HTTPS do projeto Supabase.")
        if not re.fullmatch(r"sb_publishable_[A-Za-z0-9_-]+", supabase_key):
            raise ValueError("SUPABASE_PUBLISHABLE_KEY deve conter uma chave publishable do Supabase.")
    site_url = config.get("site_url") or (f"https://{vercel_domain}" if vercel_domain else "")
    origin = https_origin(site_url) if site_url else ""
    if production and not origin:
        raise ValueError("Preencha site_url com o domínio oficial antes de gerar a versão de produção.")
    snapshot = json.loads(snapshot_file.read_text(encoding="utf-8-sig")) if snapshot_file else {}
    if not isinstance(snapshot, dict):
        raise ValueError("O snapshot deve ser um objeto com o conteúdo público já publicado.")
    validate_snapshot_media(snapshot)
    for key in ("news", "products", "athletes", "teachers", "championships", "gallery"):
        if key in snapshot and not isinstance(snapshot[key], list):
            raise ValueError(f"O campo {key} do snapshot deve ser uma lista.")
    for key in ("news", "products", "athletes", "teachers", "championships", "gallery"):
        if key in snapshot:
            snapshot[key] = [item for item in snapshot[key]
                             if isinstance(item, dict) and not item.get("example")
                             and not str(item.get("id", "")).startswith(("demo-", "fixture-"))]
    articles, news_paths = published_entries(snapshot.get("news", []), "title", "noticias", require_body=True)
    events, event_paths = published_entries(snapshot.get("championships", []), "name", "campeonatos")
    if snapshot:
        snapshot["news"] = articles
        snapshot["championships"] = events
        snapshot["products"] = [item for item in snapshot.get("products", []) if isinstance(item, dict) and not item.get("example")]
    snapshot_contact = snapshot.get("contact") or {}
    if not isinstance(snapshot_contact, dict):
        raise ValueError("O campo contact do snapshot deve ser um objeto.")
    contact = {**config.get("contact", {}), **{
        key: value.strip() for key, value in snapshot_contact.items() if isinstance(value, str) and value.strip()
    }}
    if not contact.get("address") and contact.get("street"):
        contact["address"] = ", ".join(filter(None, [contact["street"], contact.get("postal_code"), "Coimbra, Portugal"]))
    template = (ROOT / "index.html").read_text(encoding="utf-8-sig")
    output.mkdir(parents=True, exist_ok=True)
    shutil.copytree(ROOT / "assets", output / "assets", dirs_exist_ok=True)
    shutil.copytree(ROOT / "faixapreta", output / "faixapreta", dirs_exist_ok=True)
    shutil.copy2(ROOT / "data.js", output / "data.js")
    public_fields = ("phone", "whatsapp", "email", "hours", "instagram", "address", "maps_url")
    client = {"production": production, "contact": {key: contact[key] for key in public_fields if contact.get(key)},
              "newsPaths": news_paths, "eventPaths": event_paths}
    if supabase_url:
        client["supabase"] = {"url": supabase_url, "publishableKey": supabase_key}
    if snapshot:
        client["snapshot"] = snapshot
    (output / "publication.js").write_text(f"window.COIMBRA_PUBLICATION={json_inline(client)};\n", encoding="utf-8")
    panel = output / "faixapreta" / "index.html"
    panel_html = panel.read_text(encoding="utf-8")
    panel.write_text(panel_html.replace('<script src="../data.js', '<script src="../publication.js"></script><script src="../data.js', 1), encoding="utf-8")
    for page, (route, _, _) in PAGES.items():
        destination = output / route / "index.html"
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(render(template, page, route, origin, production, config, contact, articles, news_paths, events, event_paths), encoding="utf-8")
    for article in articles:
        route = news_paths[article["id"]]
        destination = output / route / "index.html"
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(render(template, "noticias", route, origin, production, config, contact, articles, news_paths, events, event_paths, article=article), encoding="utf-8")
    for event in events:
        route = event_paths[event["id"]]
        destination = output / route / "index.html"
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(render(template, "campeonatos", route, origin, production, config, contact, articles, news_paths, events, event_paths, event=event), encoding="utf-8")
    not_found = '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Página não encontrada | Coimbra Alves BJJ</title></head><body><main><h1>Página não encontrada</h1><p><a href="/">Voltar à página inicial</a></p></main></body></html>'
    (output / "404.html").write_text(not_found, encoding="utf-8")
    robots = "User-agent: *\nAllow: /\n"
    routes = [path for path, _, _ in PAGES.values()] + list(news_paths.values()) + list(event_paths.values())
    if production:
        robots += f"Sitemap: {origin}sitemap.xml\n"
        urlset = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
        for route in routes:
            ET.SubElement(ET.SubElement(urlset, "url"), "loc").text = origin + route
        ET.ElementTree(urlset).write(output / "sitemap.xml", encoding="utf-8", xml_declaration=True)
        redirects = [f"/{route}index.html /{route} 301!" for route in routes]
        for alias in config.get("aliases", []):
            alias_origin = https_origin(alias)
            if alias_origin != origin:
                redirects.extend(f"{scheme}://{urlsplit(alias_origin).hostname}/* {origin}:splat 301!" for scheme in ("http", "https"))
        (output / "_redirects").write_text("\n".join(redirects) + "\n", encoding="utf-8")
    (output / "robots.txt").write_text(robots, encoding="utf-8")
    print(f"{len(routes)} páginas públicas geradas em {output}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, default=ROOT / "seo.json")
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    parser.add_argument("--production", action="store_true")
    parser.add_argument("--vercel", action="store_true", help="Usa o ambiente de publicação da Vercel.")
    parser.add_argument("--snapshot", type=Path, help="JSON do conteúdo público já publicado")
    args = parser.parse_args()
    snapshot = args.snapshot
    if snapshot is None and (ROOT / "conteudo-publicado.json").is_file():
        snapshot = ROOT / "conteudo-publicado.json"
    production = args.production or (args.vercel and os.environ.get("VERCEL_ENV") == "production")
    vercel_domain = os.environ.get("VERCEL_PROJECT_PRODUCTION_URL") if args.vercel else None
    output = args.output.resolve()
    if output.exists() and (not output.is_dir() or any(output.iterdir())):
        parser.error("Use uma pasta de saída nova ou vazia para evitar ficheiros obsoletos.")
    try:
        build(args.config, output, production, snapshot, vercel_domain=vercel_domain)
    except (ValueError, OSError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()

