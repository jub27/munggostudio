"""Assemble the public app sites served by the studio's Cloudflare Worker."""
from html import escape
from pathlib import Path
import shutil
import json
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = 'https://apps.munggostudio.com'
# App directory, product name and short description in catalog language order.
APPS = [
    ('carscreen', 'CarScreen', 'CarPlay 위젯', 'CarPlay widgets', 'CarPlay 小组件', 'CarPlay 小工具'),
    ('plicostep-support', 'PlicoStep', '안무 동선과 리허설', 'Dance formations and rehearsal', '舞蹈队形与排练', '舞蹈隊形與排練'),
    ('thimbletail', 'Thimbletail', '반려동물 십자수 도안', 'Pet cross-stitch patterns', '宠物十字绣图案', '寵物十字繡圖案'),
    ('groundreel', 'GroundReel', '방문별 현장 사진 기록', 'Site photos by visit', '按次记录现场照片', '依次記錄現場照片'),
]
# Keep old support, privacy and deep-link URLs accessible to existing customers.
SUPPORT_ONLY = ('bakeordercost', 'chalkturns', 'mattealbum', 'nookspan', 'oventandem',
                'patternslice', 'sillbeam', 'trumpetlongtones')
APP_FOLDERS = [app[0] for app in APPS] + list(SUPPORT_ONLY)

LANGS = [
    ('ko', '', '한국어', '앱 도움말', '앱을 선택해 사용법과 개인정보 처리방침을 확인하세요.', '스튜디오'),
    ('en', 'en/', 'English', 'App guides', 'Choose an app for instructions and privacy information.', 'Studio'),
    ('zh-Hans', 'zh-hans/', '简体中文', '应用指南', '选择应用，查看使用说明和隐私政策。', '工作室'),
    ('zh-Hant', 'zh-hant/', '繁體中文', 'App 指南', '選擇 App，查看使用說明與隱私權政策。', '工作室'),
]


# Relative to each app's home page. A missing translation opens its default guide.
GUIDE_TARGETS = {
    'ko': {'carscreen': 'ko/', 'plicostep-support': '#ko', 'thimbletail': '#ko', 'groundreel': '#ko'},
    'en': {},
    'zh-Hans': {'carscreen': 'zh-hans/'},
    'zh-Hant': {'carscreen': 'support/#zh-Hant'},
}

def build(out):
    if out.exists() and any(out.iterdir()):
        raise SystemExit('Choose an empty output directory.')
    out.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / 'app-ads.txt', out / 'app-ads.txt')
    icons = out / 'catalog-assets'
    icons.mkdir()
    shutil.copyfile(ROOT/'scripts/app-directory.css', icons/'directory.css')
    shutil.copyfile(ROOT/'style.css', icons/'studio.css')
    shutil.copyfile(ROOT/'assets/studio-icon.png', icons/'studio-icon.png')
    for slug in APP_FOLDERS:
        assert (ROOT/slug/'index.html').is_file(), slug
        shutil.copytree(ROOT/slug, out/slug, ignore=shutil.ignore_patterns('.*'))
    for slug, *_ in APPS:
        icon = 'plicostep' if slug == 'plicostep-support' else slug
        shutil.copyfile(ROOT/'assets/apps'/(icon+'.png'), icons/(icon+'.png'))
    for n, (lang, path, label, title, intro, studio) in enumerate(LANGS):
        nav = ' '.join(f'<a lang="{ln}" hreflang="{ln}" href="/{lp}"'+(' aria-current="page"' if ln==lang else '')+f'>{ll}</a>' for ln,lp,ll,*_ in LANGS)
        tiles=[]
        for slug, name, *captions in APPS:
            icon='plicostep' if slug=='plicostep-support' else slug
            url = f'/{slug}/' + GUIDE_TARGETS[lang].get(slug, '')
            tiles.append(f'<li><a href="{url}"><img src="/catalog-assets/{icon}.png" alt="" width="56" height="56"><span><strong>{name}</strong><small>{captions[n]}</small></span></a></li>')
        head=f'<!doctype html><html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} · MungGo Studio</title><link rel="canonical" href="{DOMAIN}/{path}"><link rel="stylesheet" href="/catalog-assets/directory.css">'
        body=f'<header><a class="brand" href="https://munggostudio.com/{path}">MungGo Studio</a><nav aria-label="Language">{nav}</nav></header><main><h1>{title}</h1><p>{intro}</p><ul>{"".join(tiles)}</ul></main><footer><a href="https://munggostudio.com/{path}">{studio}</a><a href="mailto:contact@munggostudio.com">contact@munggostudio.com</a></footer>'
        (out/path).mkdir(exist_ok=True)
        (out/path/'index.html').write_text(head+'<body>'+body+'</body></html>\n')
    urls=sorted(DOMAIN+'/'+f.relative_to(out).as_posix().removesuffix('index.html')
                for f in out.rglob('*.html') if f.relative_to(out).parts[0] not in SUPPORT_ONLY)
    (out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+escape(url)+'</loc></url>\n' for url in urls)+'</urlset>\n')
    headers = '/*\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n'
    headers += ''.join(f'/{slug}/*\n  X-Robots-Tag: noindex\n' for slug in SUPPORT_ONLY)
    (out/'_headers').write_text(headers)
    (out/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+DOMAIN+'/sitemap.xml\n')

def build_studio(stage):
    from hashlib import sha256
    public = stage / 'public'
    public.mkdir(parents=True, exist_ok=True)
    for name in ('apps', 'en', 'zh-hans', 'zh-hant', 'assets', 'baekyagwan', 'heroes-keep-out'):
        shutil.copytree(ROOT / name, public / name, ignore=shutil.ignore_patterns('.*'))
    for name in ('index.html', 'robots.txt', 'sitemap.xml', 'style.css', 'app-ads.txt',
                 'google29d24f20b576df13.html'):
        shutil.copyfile(ROOT / name, public / name)
    directories = sorted('/' + p.relative_to(public).as_posix().removesuffix('index.html')
                         for p in public.rglob('index.html'))
    routes = {'apps': APP_FOLDERS, 'directories': directories}
    (stage / 'routes.json').write_text(json.dumps(routes, indent=2) + '\n')
    (public / '_headers').write_text('/*\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n')
    digest = sha256()
    for file in sorted(public.rglob('*')):
        if file.is_file():
            digest.update(file.relative_to(public).as_posix().encode() + b'\0')
            digest.update(sha256(file.read_bytes()).digest())
    (public / 'site-revision.txt').write_text(digest.hexdigest() + '\n')

def refresh_default(studio=False):
    destination=ROOT/('.studio-build' if studio else '.app-sites-dist')
    if destination.exists():
        signature=destination/('public/robots.txt' if studio else 'robots.txt')
        if destination.is_symlink() or not signature.is_file() or DOMAIN+'/sitemap.xml' not in signature.read_text():
            raise SystemExit(f'Unexpected files at {destination}')
    with tempfile.TemporaryDirectory(prefix='.app-site-build-',dir=ROOT) as temporary:
        stage=Path(temporary)
        current=stage/'current'
        if studio:
            build_studio(current)
        else:
            build(current)
        previous=stage/'previous'
        if destination.exists():
            destination.rename(previous)
        try:
            current.rename(destination)
        except OSError:
            if previous.exists():
                previous.rename(destination)
            raise

if __name__=='__main__':
    if sys.argv[1:]==['--studio']:
        refresh_default(studio=True)
    elif len(sys.argv)==2:
        build(Path(sys.argv[1]).resolve())
    elif len(sys.argv)==1:
        refresh_default()
    else:
        raise SystemExit('Use --studio or pass one empty output directory.')
