#!/usr/bin/env python3
"""Builds the static site into _site/ from content/*.json + static/. Needs only Python 3.8+.
   python build.py"""
import json, shutil, re, sys, math, datetime
from html import escape as esc
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / "_site"
SITE = "https://mrabdulhadidev.github.io"
GITHUB = "https://github.com/teamchama23-sys"
GITHUB2 = "https://github.com/abdulhadige"
INSTAGRAM = "https://www.instagram.com/mr.abdul.hadi.dev"
TODAY = datetime.date.today().isoformat()
CSP = ("default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; "
       "img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; "
       "object-src 'none'; base-uri 'self'; form-action 'self'")

site = json.loads((ROOT / "content/site.json").read_text(encoding="utf-8"))
eco = json.loads((ROOT / "content/ecosystem.json").read_text(encoding="utf-8"))
journey = json.loads((ROOT / "content/journey.json").read_text(encoding="utf-8"))["items"]
projects = json.loads((ROOT / "content/projects.json").read_text(encoding="utf-8"))["items"]
L = eco["layers"]

def ld(o): return '<script type="application/ld+json">%s</script>' % json.dumps(o, ensure_ascii=False)
def crumbs(trail): return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
    {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(trail)]}
def ul(items): return "<ul>%s</ul>" % "".join("<li>%s</li>" % esc(i) for i in items)

NAV = [("Work", "/#work", "work"), ("About", "/#about", "about"), ("Ecosystem", "/#ecosystem", "ecosystem"), ("Journey", "/#journey", "journey"), ("Contact", "/#contact", "contact")]

def layout(path, title, desc, body, name, msg=None, schema=(), robots="index,follow", og="website", home=False):
    msg = msg or "Hi Abdul, I found your website and would like to talk about a project."
    links = "".join('<a href="%s" data-t="%s">%s</a>' % (u, k, n) for n, u, k in NAV)
    menu = "".join('<a href="%s">%s</a>' % (u, n) for n, u, k in NAV)
    gs = ('<script src="/assets/vendor/gsap.min.js" defer></script>\n<script src="/assets/vendor/ScrollTrigger.min.js" defer></script>\n' if home else "")
    extra = ('<canvas id="scene" aria-hidden="true"></canvas>\n<div class="curtain" aria-hidden="true"><span>Abdul<b>Hadi</b></span></div>\n<div class="cur" aria-hidden="true"></div><div class="cur-ring" aria-hidden="true"></div>\n' if home else "")
    head = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="{robots}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="theme-color" content="#05070D">
<meta name="color-scheme" content="dark">
<meta name="google-site-verification" content="HhyqBqSZfa9ZVcelwBiPBZ2JUA1ruBk6VjE37k3fZu8">
<link rel="canonical" href="{SITE}{path}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="{og}">
<meta property="og:site_name" content="Abdul Hadi">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/assets/img/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{SITE}/assets/img/og-image.png">
<link rel="preload" href="/assets/fonts/syne-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/style.css">
{gs}<script src="/assets/js/app.js" type="module"></script>
<script src="/cookie-consent.js" defer></script>
{"".join(ld(s) for s in schema)}
</head>
<body data-page="{esc(name)}" data-msg="{esc(msg)}">
<a class="skip" href="#main">Skip to content</a>
<div class="world" aria-hidden="true"></div>
<div class="veil" aria-hidden="true"></div>
{extra}<div class="grain" aria-hidden="true"></div>
<div class="prog" aria-hidden="true"></div>
<header class="nav" role="banner">
<a class="brand" href="/" aria-label="Abdul Hadi, home">Abdul<b>Hadi</b></a>
<nav class="links" aria-label="Main"><span class="pill" aria-hidden="true"></span>{links}</nav>
<a class="btn primary sm nav-cta" data-contact="wa" href="/#contact">Start a project</a>
<button class="btn sm menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
</header>
<nav class="menu" id="menu" aria-label="Menu">{menu}<a data-contact="wa" href="/#contact">Start a project</a></nav>
<main id="main">
"""
    foot = f"""
</main>
<footer class="site-footer"><div class="wrap">
<p class="mark" aria-hidden="true">AbdulHadi</p>
<div class="foot">
<div>&copy; 2026 Abdul Hadi &middot; Faisalabad, Pakistan &middot; <span data-clock>--:--</span> local time</div>
<nav aria-label="Footer"><a href="/">Home</a><a href="/ecosystem/">How it works</a><a href="/book/">Book</a><a href="{INSTAGRAM}" target="_blank" rel="noopener noreferrer">Instagram</a><a href="{GITHUB}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="/privacy.html">Privacy Policy</a><a href="/cookies.html">Cookie Policy</a><a href="#" data-cookie-settings>Cookie settings</a></nav>
</div></div></footer>
<a class="btn primary sticky-cta" data-contact="wa" href="/#contact">Tell me your problem</a>
</body>
</html>
"""
    return head + body + foot

def write(path, html):
    fp = OUT / path.lstrip("/")
    if path.endswith("/"): fp = fp / "index.html"
    fp.parent.mkdir(parents=True, exist_ok=True)
    fp.write_text(html, encoding="utf-8")

# ---------------- ecosystem map ----------------
def eco_map():
    n = len(L); cx = cy = 300; R = 205; nr = 46
    pos = [(cx + R * math.cos(-math.pi / 2 + i * 2 * math.pi / n), cy + R * math.sin(-math.pi / 2 + i * 2 * math.pi / n)) for i in range(n)]
    lines = "".join('<line class="ln" x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (cx, cy, x, y) for x, y in pos)
    nodes = "".join(
        '<g class="node" tabindex="0" role="button" aria-pressed="false" aria-label="Layer %s: %s" transform="translate(%.1f %.1f)"><circle class="b" r="%d"/><text class="c" y="-5">%s</text><text class="t" y="15">%s</text></g>'
        % (l["code"], esc(l["title"]), x, y, nr, l["code"], esc(l["short"])) for l, (x, y) in zip(L, pos))
    return ('<svg class="map" viewBox="0 0 600 600" role="group" aria-label="Interactive map of the six development layers"><title>The six layers of the ecosystem</title>'
            '<circle class="ring" cx="300" cy="300" r="%d"/>%s<g class="core" data-fade><circle cx="300" cy="300" r="64"/><text x="300" y="296">Your</text><text x="300" y="316">idea</text></g>%s</svg>' % (R, lines, nodes))

def panels():
    out = []
    for l in L:
        out.append(f"""<article class="panel" id="layer-{l['code']}"><span class="code mono">Layer {l['code']}</span><h3>{esc(l['title'])}</h3><p class="lead">{esc(l['lead'])}</p>
<p class="mono">What you get</p>{ul(l['gets'])}<p class="conn">{esc(l['connects'])}</p></article>""")
    return "".join(out)

def steps_html():
    return '<ol class="steps">%s</ol>' % "".join('<li data-r><b>%s</b><span>%s</span></li>' % (esc(s["t"]), esc(s["d"])) for s in eco["steps"])

def proof_html():
    return '<div class="proof" data-r>%s</div>' % "".join('<div><b data-suffix="%s">%s%s</b><span>%s</span></div>' % (p["suffix"], format(p["value"], ","), p["suffix"], esc(p["label"])) for p in eco["proof"])

# ---------------- pages ----------------
PERSON = {"@context": "https://schema.org", "@type": "Person", "name": "Abdul Hadi", "url": SITE + "/", "image": SITE + "/assets/img/og-image.png",
    "jobTitle": "Software and AI Developer", "description": "Software and AI developer in Faisalabad, Pakistan. Python, Flutter, Dart, Android, APIs, automation and offline AI. Author of Python for AI Engineers.",
    "address": {"@type": "PostalAddress", "addressLocality": "Faisalabad", "addressCountry": "PK"},
    "sameAs": [INSTAGRAM, GITHUB, GITHUB2],
    "knowsAbout": ["Python", "Flutter", "Dart", "Android development", "APIs", "Automation", "Artificial intelligence", "Machine learning", "Offline AI", "Databases"]}
SERVICE = {"@context": "https://schema.org", "@type": "ProfessionalService", "name": "Abdul Hadi - Software and AI Development", "url": SITE + "/",
    "image": SITE + "/assets/img/og-image.png", "description": "Custom apps, APIs, automation and AI for small businesses: design, data, backend, apps and launch from one developer.",
    "areaServed": "Worldwide", "address": {"@type": "PostalAddress", "addressLocality": "Faisalabad", "addressCountry": "PK"}, "founder": {"@type": "Person", "name": "Abdul Hadi"}}
WEBSITE = {"@context": "https://schema.org", "@type": "WebSite", "name": "Abdul Hadi", "url": SITE + "/"}

SIMS = {
"elitra": '<div class="sim s-elitra"><div class="s-top"><b>Live order</b><span class="chip">Synced to 4 roles</span></div><ol class="stepper"><li><i></i>Cart and checkout</li><li><i></i>Payment verified</li><li><i></i>Preparing</li><li><i></i>On the way</li><li><i></i>Delivered</li></ol><div class="roles4"><span>Customer</span><span>Restaurant</span><span>Home kitchen</span><span>Admin</span></div></div>',
"elice": '<div class="sim s-elice"><div class="s-top"><b>Elice</b><span class="chip off"><u></u>Offline</span></div><div class="bub me">Import my bank statement</div><div class="bub ai">Done. Sorted into expenses, loans and savings.</div><div class="bub me">How is my spending?</div><div class="bub ai typing"><span></span><span></span><span></span></div><div class="bars"><i></i><i></i><i></i><i></i><i></i></div><p class="foot">Runs on the device. No internet.</p></div>',
"mcf": '<div class="sim s-mcf"><div class="s-top"><b>Farm dashboard</b><span class="chip">Live</span></div><div class="cards3"><div><span>Total cattle</span><i></i></div><div><span>Calves born</span><i></i></div><div><span>Net result</span><i></i></div></div><p class="mini">8 expense categories</p><div class="hbars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="acts"><span>Export PDF</span><span>Share on WhatsApp</span></div></div>',
"bot": '<div class="sim s-bot"><div class="s-top"><b>Assistant</b><span class="chip">online</span></div><div class="bub me">/weather</div><div class="bub ai">Live weather, fetched just now.</div><div class="bub me">12 * 7</div><div class="bub ai">84</div><div class="bub me">/joke</div><div class="bub ai">A joke, delivered.</div></div>'}

def band(text, btn, msg):
    return '<div class="wrap"><div class="band" data-r><p>%s</p><a class="btn primary mag" data-contact="wa" data-msg="%s" href="/#contact">%s</a></div></div>' % (esc(text), esc(msg), esc(btn))

def projects_html():
    tabs = "".join('<button class="ptab" role="tab" id="pt-%s" aria-controls="proj-%s" aria-selected="false" type="button"><b>%s</b><span>%s</span></button>' % (p["key"], p["key"], esc(p["name"]), esc(p["kind"])) for p in projects)
    arts = ""
    for p in projects:
        chips = "".join("<li>%s</li>" % esc(L[i - 1]["short"]) for i in p["layers"] if 0 < i <= len(L))
        arts += f"""<article class="proj" id="proj-{p['key']}" role="tabpanel" aria-labelledby="pt-{p['key']}">
<div class="proj-stage"><div class="dev" role="img" aria-label="Illustrative walkthrough of {esc(p['name'])}"><div class="notch"></div><div class="screen">{SIMS.get(p['key'], '')}</div></div><p class="note mono">Illustrative walkthrough, not a screen recording</p></div>
<div class="proj-body"><p class="mono">{esc(p['kind'])}</p><h3>{esc(p['problem_title'])}</h3><p class="lead">{esc(p['problem'])}</p>
<div class="two-col"><div><p class="mono">What I built</p>{ul(p['built'])}</div><div><p class="mono">What it changed</p>{ul(p['changed'])}</div></div>
<p class="mono">Layers it used</p><ul class="chips">{chips}</ul>
<div class="cta-row"><a class="btn primary" data-contact="wa" data-msg="{esc(p['cta'])}" href="/#contact">Build something like this</a><a class="btn" data-contact="wa" data-msg="Hi Abdul, can I see a live walkthrough of {esc(p['name'])}?" href="/#contact">Ask for a live walkthrough</a></div></div></article>"""
    return '<div class="ptabs" role="tablist" aria-label="Projects" data-r>%s</div><div class="pstage">%s</div>' % (tabs, arts)

def home():
    roles = "".join("<li>%s</li>" % r for r in ["Python", "Flutter", "Dart", "Android", "APIs", "Automation", "AI / ML"])
    chips = "".join('<button class="sc" type="button" aria-pressed="false" data-layers="%s" data-sum="%s" data-label="%s">%s</button>' % (",".join(map(str, s["layers"])), esc(s["summary"]), esc(s["label"]), esc(s["label"])) for s in eco["scenarios"])
    jr = "".join('<article class="jr-card"><span class="y">%s</span><h3>%s</h3><p>%s</p></article>' % (esc(j["year"]), esc(j["title"]), esc(j["text"])) for j in journey)
    body = f"""
<section class="sec hero" id="top" data-sec="top" data-state="hero"><div class="wrap hero-grid">
<div class="hero-copy">
<p class="status mono" data-r><span class="dot"></span>{esc(site['availability'])}</p>
<h1 class="split">{esc(site['headline'])}</h1>
<p class="lede" data-r>{esc(site['intro'])}</p>
<ul class="roles mono" data-r aria-label="Specialities">{roles}</ul>
<div class="cta-row" data-r><a class="btn primary mag" data-contact="wa" data-cursor="Chat" href="/#contact">Tell me your problem</a><a class="btn mag" href="#work" data-cursor="Explore">See what I solved</a></div>
</div>
<figure class="portrait"><picture><source media="(max-width: 900px)" srcset="/assets/img/portrait-sm.webp"><img src="/assets/img/portrait.webp" width="860" height="1269" alt="Portrait of Abdul Hadi in a dark suit, looking to the side" fetchpriority="high"></picture>
<figcaption class="tag"><b>Abdul Hadi</b><span class="mono">{esc(site['role'])}</span></figcaption></figure>
</div>
<div class="hud mono" aria-hidden="true"><span>31.45&deg; N, 73.14&deg; E &middot; Faisalabad, PK</span><span><span data-clock>--:--</span> PKT</span></div>
</section>

<section class="sec" id="work" data-sec="work" data-state="about"><div class="wrap">
<p class="label mono" data-r>01 / Work</p>
<h2 class="split">Real problems, solved end to end</h2>
<p class="intro" data-r>Pick a project to see the problem it solved and how it works. Every one was designed, built and shipped by me.</p>
{projects_html()}
</div>{band("Have a problem like one of these?", "Tell me your problem", "Hi Abdul, I looked at your work and I have a problem to solve. Here it is: ")}</section>

<section class="sec" id="about" data-sec="about" data-state="about"><div class="wrap">
<p class="label mono" data-r>02 / About</p>
<p class="lit">I am Abdul Hadi, a software and AI developer from Faisalabad, Pakistan. I design the database, write the backend, build the apps and shape the brand, so the whole product comes from one mind and nothing gets lost between teams. Python, Flutter, APIs, automation and on-device AI are the tools. A business that runs better is the point.</p>
<div class="dossier" data-r>
<div class="tabs" role="tablist" aria-label="About me">
<button class="tab" role="tab" id="t1" aria-controls="p1" aria-selected="true" type="button">What I build</button>
<button class="tab" role="tab" id="t2" aria-controls="p2" aria-selected="false" type="button">How I work</button>
<button class="tab" role="tab" id="t3" aria-controls="p3" aria-selected="false" type="button">What I study</button>
<button class="tab" role="tab" id="t4" aria-controls="p4" aria-selected="false" type="button">What I write</button></div>
<div>
<div class="tabpanel" role="tabpanel" id="p1" aria-labelledby="t1"><p>Order trackers, booking systems, dashboards, offline AI apps, bots and automation. Apps for Android, iOS, Windows, macOS and the web, all from one Flutter codebase, with a Python and PostgreSQL backend behind them when the job needs one.</p></div>
<div class="tabpanel" role="tabpanel" id="p2" aria-labelledby="t2"><p>One person from first sketch to launch. You get a fixed quote, a clickable mockup before the build, and a handover with support agreed up front. You talk directly to the person writing the code.</p></div>
<div class="tabpanel" role="tabpanel" id="p3" aria-labelledby="t3"><p>Microsoft Learn (cloud, data analysis, Power BI, generative AI and agents), IBM SkillsBuild (generative AI), Kaggle Python, and job simulations with J.P. Morgan and Deloitte. BBA in progress at WCA, Wah College of Accounts.</p></div>
<div class="tabpanel" role="tabpanel" id="p4" aria-labelledby="t4"><p>I wrote <em>Python for AI Engineers</em>, a beginner-to-intermediate Python book. My mission with it is to make world-class technology education available to every student, in plain language.</p><p><a href="/book/">About the book</a></p></div>
<div class="facts mono"><span>Based in<b>Faisalabad, Pakistan</b></span><span>Focus<b>Python, Flutter, APIs, AI/ML</b></span><span>Works<b>Remote, worldwide</b></span></div>
</div></div></div></section>

<section class="sec" id="ecosystem" data-sec="ecosystem" data-state="eco"><div class="wrap">
<p class="label mono" data-r>03 / The ecosystem</p>
<div class="eco-head"><h2 class="split">One developer. Six connected layers.</h2>
<p data-r>When you ask me for a product, you do not get a loose piece of code. You step into a connected system. I design every layer together, so each one fits the next. Choose what you want to build and watch which layers it uses.</p></div>
<div class="sc-row" data-r role="group" aria-label="What do you want to build?">{chips}</div>
<p class="sc-sum" id="sc-sum" aria-live="polite">Pick what you want to build and watch which layers light up.</p>
<p><a id="sc-cta" class="btn primary sm" data-contact="wa" href="/#contact" hidden>Start this project</a></p>
<div class="eco"><div data-cursor="Explore">{eco_map()}</div>
<div class="panels" aria-live="polite">{panels()}</div></div>
{steps_html()}
{proof_html()}
<p class="more" data-r><a class="btn mag" href="/ecosystem/">Read the full walkthrough</a></p>
</div>{band("Not sure which layers you need?", "Tell me your problem", "Hi Abdul, I am not sure what I need. Here is my problem: ")}</section>

<section class="sec jr" id="journey" data-sec="journey" data-state="journey"><div class="wrap jr-head"><p class="label mono" data-r>04 / Journey</p><h2 class="split">How I got here</h2></div>
<div class="jr-pin"><div class="jr-track">{jr}</div><div class="jr-line" aria-hidden="true"><i></i></div></div></section>

<section class="sec" id="contact" data-sec="contact" data-state="contact"><div class="wrap">
<p class="label mono" data-r>05 / Contact</p>
<h2 class="split big">Let us build your system.</h2>
<div class="rows" data-r>
<a class="crow" data-contact="wa" data-cursor="Chat" href="/#contact"><span>WhatsApp</span><span class="m">Fastest reply</span><i class="go"></i></a>
<a class="crow" data-contact="mail" data-cursor="Write" href="/#contact"><span>Email</span><span class="m"><span data-show="email">Send an email</span></span><i class="go"></i></a>
<a class="crow" href="{INSTAGRAM}" target="_blank" rel="noopener noreferrer" data-cursor="Open"><span>Instagram</span><span class="m">@mr.abdul.hadi.dev</span><i class="go"></i></a>
<a class="crow" href="{GITHUB}" target="_blank" rel="noopener noreferrer" data-cursor="Open"><span>GitHub</span><span class="m">teamchama23-sys</span><i class="go"></i></a>
</div>
<div class="cta-row" data-r><button class="btn mag" type="button" data-copy><span class="lab">Copy email</span></button><a class="btn mag" data-contact="tel" href="/#contact">Call</a></div>
<div class="brief" data-r><div><h3>What to send me</h3><ol><li>The problem you want solved, in your own words.</li><li>Who will use it, and on which devices.</li><li>Your deadline, if you have one.</li></ol></div>
<div><h3>What happens next</h3><p>{esc(site['next_line'])}</p><p>{esc(site['timeline_line'])}</p></div></div>
</div></section>
"""
    return layout("/", "Abdul Hadi | Software & AI Developer in Faisalabad (Python, Flutter, APIs)",
        "Abdul Hadi is a software and AI developer in Faisalabad, Pakistan. Python, Flutter, APIs, automation and offline AI: real problems solved end to end, from design to launch.",
        body, "Home", schema=[PERSON, SERVICE, WEBSITE], home=True)

def eco_page():
    blocks = ""
    for l in L:
        blocks += f"""<h2>{l['code']}. {esc(l['title'])}</h2><p>{esc(l['lead'])}</p><h3>What you get</h3>{ul(l['gets'])}<p>{esc(l['connects'])}</p>"""
    steps = '<ol class="plain">%s</ol>' % "".join("<li><strong>%s.</strong> %s</li>" % (esc(s["t"]), esc(s["d"])) for s in eco["steps"])
    sc = ul(["%s: %s (layers %s)" % (s["label"], s["summary"], ", ".join("%02d" % x for x in s["layers"])) for s in eco["scenarios"]])
    faq = '<div class="faq">%s</div>' % "".join("<details><summary>%s</summary><p>%s</p></details>" % (esc(f["q"]), esc(f["a"])) for f in eco["faq"])
    body = f"""<section class="wrap"><div class="page-head"><nav class="crumbs mono" aria-label="Breadcrumb"><a href="/">Home</a> / How it works</nav>
<h1>How working with me works</h1><p>The full development ecosystem, in plain words: what happens, in what order, and what you get at every layer.</p></div>
<div class="prose">
<h2>What you can ask me to build</h2>{sc}
<h2>The process</h2>{steps}<p>{esc(site['pricing_line'])}</p><p>{esc(site['timeline_line'])}</p>
{blocks}
<h2>Common questions</h2>{faq}
<p><br><a class="btn primary" data-contact="wa" data-msg="Hi Abdul, I read how it works and want to start a project." href="/#contact">Start a project on WhatsApp</a></p>
</div></section>"""
    schema = [crumbs([("Home", "/"), ("How it works", "/ecosystem/")]), {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in eco["faq"]]}]
    return layout("/ecosystem/", "How It Works: Design, Data, Backend, Apps, AI and Launch | Abdul Hadi",
        "See how a product gets built end to end by one developer: six connected layers from brand and database to apps, AI and launch, with a fixed quote and a clickable mockup first.",
        body, "How it works", msg="Hi Abdul, I read how it works and want to start a project.", schema=schema)

def book():
    msg = "Hi Abdul, I would like to know where to get your book Python for AI Engineers."
    body = f"""<section class="wrap"><div class="page-head"><nav class="crumbs mono" aria-label="Breadcrumb"><a href="/">Home</a> / Book</nav>
<h1>Python for AI Engineers</h1><p>A complete beginner-to-intermediate Python book for people with no programming background at all.</p></div>
<div class="prose"><h2>What it is</h2><p>A step-by-step Python book written in plain language for people starting from zero. It grew out of teaching what I was learning: explaining a concept to someone else forced me to understand it properly.</p>
<h2>Why I wrote it</h2><p>My mission is to make world-class technology education available to every student, in plain language, without gatekeeping.</p>
<h2>Who it is for</h2>{ul(["Students and complete beginners with no programming background", "Anyone who wants a clear path from a first script to working Python programs", "People who want a plain-language foundation before going deeper into AI"])}
<h2>Where to get it</h2><p>Message me and I will point you to the right place.</p>
<p><a class="btn primary" data-contact="wa" data-msg="{esc(msg)}" href="/#contact">Ask about the book on WhatsApp</a></p></div></section>"""
    schema = [crumbs([("Home", "/"), ("Book", "/book/")]), {"@context": "https://schema.org", "@type": "Book", "name": "Python for AI Engineers", "inLanguage": "en",
        "author": {"@type": "Person", "name": "Abdul Hadi", "url": SITE + "/"}, "description": "A complete beginner-to-intermediate Python book written for people with no programming background."}]
    return layout("/book/", "Python for AI Engineers | Book by Abdul Hadi", "Python for AI Engineers is a beginner-to-intermediate Python book for people with no programming background, written by Abdul Hadi.",
        body, "Book", msg=msg, schema=schema, og="book")

def notfound():
    body = '<section class="wrap"><div class="page-head"><h1>Page not found</h1><p>That address does not exist. Go back to the <a href="/">home page</a>.</p></div></section>'
    return layout("/404.html", "Page not found | Abdul Hadi", "Page not found.", body, "404", robots="noindex,follow")

def legal(path, title, desc, name):
    frag = (ROOT / "content/pages" / (name + ".html")).read_text(encoding="utf-8")
    return layout(path, title + " | Abdul Hadi", desc, '<div class="legal">%s</div>' % frag, title)

def main():
    if OUT.exists(): shutil.rmtree(OUT)
    shutil.copytree(ROOT / "static", OUT)
    write("/", home()); write("/ecosystem/", eco_page()); write("/book/", book()); write("/404.html", notfound())
    write("/privacy.html", legal("/privacy.html", "Privacy Policy", "Privacy Policy for Abdul Hadi's website: what data is collected, why and your rights.", "privacy"))
    write("/cookies.html", legal("/cookies.html", "Cookie Policy", "Cookie Policy for Abdul Hadi's website: no tracking cookies, and a choice about anonymous analytics.", "cookies"))
    urls = [("/", "1.0"), ("/ecosystem/", "0.9"), ("/book/", "0.7"), ("/privacy.html", "0.3"), ("/cookies.html", "0.3")]
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s</urlset>\n' % "".join(
        "  <url><loc>%s%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>\n" % (SITE, u, TODAY, p) for u, p in urls), encoding="utf-8")
    llms = ["# Abdul Hadi", "", "> Software and AI developer in Faisalabad, Pakistan. Python, Flutter, Dart, Android, APIs, automation and offline AI. Designs the database, backend, apps and brand himself. Author of the book Python for AI Engineers.", "",
            "## Pages", "- [Home](%s/): about, the six-layer development ecosystem, journey, contact" % SITE, "- [How it works](%s/ecosystem/): process, layers, pricing, FAQ" % SITE, "- [Book](%s/book/): Python for AI Engineers" % SITE, "",
            "## The six layers"] + ["- %s: %s" % (l["title"], l["lead"]) for l in L] + ["", "## Pricing", "- " + site["pricing_line"], "", "## Contact", "- WhatsApp and email via %s/#contact" % SITE, "- GitHub: %s" % GITHUB, "- Instagram: %s" % INSTAGRAM, ""]
    (OUT / "llms.txt").write_text("\n".join(llms), encoding="utf-8")
    bad, warn = [], set()
    for f in OUT.rglob("*.html"):
        t = f.read_text(encoding="utf-8")
        for u in re.findall(r'(?:href|src|srcset)="(/[^"#? ]*)"', t):
            if u.startswith(("/assets/vendor/", "/assets/fonts/")): warn.add(u); continue
            tgt = OUT / u.lstrip("/")
            if u.endswith("/"): tgt = tgt / "index.html"
            if not tgt.exists(): bad.append("%s -> %s" % (f.relative_to(OUT), u))
        for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S): json.loads(m)
    if bad: print("BROKEN LINKS:\n" + "\n".join(sorted(set(bad)))); sys.exit(1)
    if warn and not (OUT / "assets/vendor/gsap.min.js").exists(): print("Note: vendor/font files are added by the GitHub build (not present locally).")
    print("Built %d pages OK" % len(list(OUT.rglob("*.html"))))

if __name__ == "__main__":
    main()
