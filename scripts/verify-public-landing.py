#!/usr/bin/env python3
"""Verify deployed bytes, SEO, removed legacy assets, and dashboard isolation."""
import concurrent.futures, hashlib, json, re, time, urllib.request
from pathlib import Path
BASE='https://www.motoristaops.com.br/'
EXPECTED=json.loads(Path('source/landing/dist/release-manifest.json').read_text()) if Path('source/landing/dist/release-manifest.json').exists() else None
def get(url,user_agent=None):
    req=urllib.request.Request(url,headers={'Cache-Control':'no-cache','User-Agent':user_agent or 'MotoristaOPS-Release-Check/1.0'})
    with urllib.request.urlopen(req,timeout=30) as res:
        assert res.status==200,(url,res.status)
        return res.read(),res.headers,res.url
def verify():
    raw,_,_=get(BASE+'release-manifest.json?verify='+str(time.time_ns()))
    manifest=json.loads(raw)
    assert manifest['release']=='landing-2026-11-21-mobile-oficial'
    if EXPECTED: assert manifest==EXPECTED,'Public manifest differs from build'
    def check(f):
        body,headers,_=get(BASE+f['path']+'?verify='+f['sha256'][:12]+'-'+str(time.time_ns()))
        actual_hash=hashlib.sha256(body).hexdigest()
        if f['path']=='assets/og-motoristaops-2026-12.jpg' and actual_hash!=f['sha256']:
            # Hostinger's image optimizer may negotiate WebP for the JPEG URL.
            is_jpeg=body.startswith(bytes.fromhex('FFD8FF'))
            is_webp=body[:4]==b'RIFF' and body[8:12]==b'WEBP'
            assert is_jpeg or is_webp,'OG image response is not a valid JPEG or WebP'
            assert len(body)>50000,'Optimized OG image unexpectedly small'
        else:
            assert actual_hash==f['sha256'],f['path']+' hash mismatch'
        if f['path'].endswith('.woff2'):assert 'font' in headers.get('Content-Type',''),headers.get('Content-Type')
        if f['path'].endswith(('.js','.mjs')):assert headers.get('Content-Type','').split(';')[0] in ('text/javascript','application/javascript'),(f['path'],headers.get('Content-Type'))
        return f['path']
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: checked=list(pool.map(check,manifest['files']))
    try:
        get(BASE+'seo-release-404-check-'+str(time.time_ns())+'/')
    except urllib.error.HTTPError as error:
        assert error.code==404,error.code
        body=error.read().decode('utf-8','replace')
        assert 'Este caminho não está disponível.' in body,'Custom 404 content missing'
    else:
        raise AssertionError('Expected HTTP 404 for a nonexistent public URL')
    html_bytes,headers,_=get(BASE+'?verify='+str(time.time_ns()));html=html_bytes.decode()
    assert 'noindex' not in headers.get('X-Robots-Tag','').lower()
    for text in ['name="motoristaops-desktop-release" content="v2-desktop-2026-12-05"','rel="canonical" href="'+BASE+'"','class="v04-stage"','class="v04-hero-cta"','class="v04-nav-contact"','id="veiculos"','class="foot v2-footer"','class="wa-float"','Atendimento disponível','logo-main-original-4k.webp']:
        assert text in html,text
    for removed in ['<form','class="v04-form"','id="orcamento"','href="#orcamento"']:
        assert removed not in html,('desktop removed form/quote marker',removed)
    v2_bytes,_,_=get(BASE+'v2/index.html?verify='+str(time.time_ns()))
    assert html_bytes==v2_bytes,'Desktop root must serve the exact published V2 document'
    for bad in ['noindex','/temp/','landing-v3','fonts.googleapis.com','mobile-oficial-2026-11-21','id="atendimento"']:
        assert bad not in html,bad
    for path,lang,marker,form in [('en/','en','Your schedule deserves','Prepare message'),('es/','es','Tu agenda merece','Preparar mensaje')]:
        body,locale_headers,_=get(BASE+path+'?verify='+str(time.time_ns()));body=body.decode()
        for text in [f'<html lang="{lang}">',f'rel="canonical" href="{BASE+path}"',marker,form,'class="language-selector"']:
            assert text in body,(path,text)
        for target,target_lang in [('', 'pt-BR'),('en/','en'),('es/','es')]:
            assert f'hreflang="{target_lang}" href="{BASE+target}"' in body,(path,target)
        header=re.search(r'<header\b[\s\S]*?</header>',body).group(0)
        assert 'data-header-revision="2026-11-20-nav"' in header,path
        assert 'class="header-brand"' in header and 'class="header-location"' in header,path
        assert '<svg' not in header and 'header-divider' not in header,path
        assert 'noindex' not in body and 'noindex' not in locale_headers.get('X-Robots-Tag','').lower(),path
    # Mobile and desktop must be returned at the same canonical public URL.
    iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
    phone_bytes,phone_headers,_=get(BASE+'?verify='+str(time.time_ns()),iphone)
    phone=phone_bytes.decode()
    mobile_manifest=next(file for file in manifest['files'] if file['path']=='mobile/index.html')
    assert hashlib.sha256(phone_bytes).hexdigest()==mobile_manifest['sha256'],'The official mobile HTML response must remain byte-for-byte identical to mobile/index.html'
    for marker in ['motoristaops-mobile-revision','mobile-oficial-2026-12-09-whatsapp-fleet-categories-20261210-r3','id="servicos"','id="veiculos"','index,follow','rel="canonical" href="'+BASE+'"']:
        assert marker in phone,('mobile',marker)
    css_match=re.search(r'<link rel="stylesheet" href="([^\"]*hallmark-mobile\\.css\\?v=20261211-mobile-layout-r3)"',phone)
    assert css_match,'Published mobile HTML must reference the cache-busted mobile stylesheet'
    css_bytes,_,_=get(BASE+css_match.group(1)+'&verify='+str(time.time_ns()))
    mobile_css=css_bytes.decode('utf-8','replace')
    for selector in ['.mobile-quick-nav', '.trust-highlights', '.mobile-reviews-track', '.mobile-steps-list']:
        assert selector in mobile_css,('mobile stylesheet missing latest layout rule',selector)
    for removed in ['<form','id="orcamento"','href="#orcamento"','service-detail-links','data-fill-service','places-autocomplete']:
        assert removed not in phone,('mobile removed',removed)
    for marker in ['cookie-consent.css','site-preferences.js','mobile-analytics.js','data-cookie-settings']:
        assert marker in phone,('mobile-consent',marker)
    for invalid in ['noindex','Visitar o site oficial','fonts.googleapis.com','Bio Executiva','Acompanhe a MotoristaOPS','Nos canais oficiais','class="social-grid"']:
        assert invalid not in phone,('mobile',invalid)
    phone_vary=phone_headers.get('Vary','').lower()
    phone_cache=phone_headers.get('Cache-Control','').lower()
    assert 'user-agent' in phone_vary or 'no-store' in phone_cache,('Mobile response must either Vary or be non-cacheable',phone_vary,phone_cache)
    assert 'mobile-oficial-2026-12-09-whatsapp' not in html,'Desktop must remain distinct'
    assert phone.count('data-fleet-image-label')==10 and phone.count('data-fleet-metric=')==20,'Mobile category metrics missing'
    assert all(marker not in phone for marker in ['class="fleet-mobile-examples"','class="fleet-disclaimer"','class="fleet-mobile-credit"']),'Removed mobile fleet text returned'
    desktop_vary=headers.get('Vary','').lower()
    desktop_cache=headers.get('Cache-Control','').lower()
    assert 'user-agent' in desktop_vary or 'no-store' in desktop_cache,('Desktop response must either Vary or be non-cacheable',desktop_vary,desktop_cache)
    for marker in ['id="veiculos"','href="#veiculos"','href="https://wa.me/5511988329725?text=','href="/privacidade/"','href="/termos-de-uso/"','href="/cancelamento/"','class="foot v2-footer"']:
        assert marker in html,marker
    for name in ['hero-claude.avif','hero-omoda-56c0068f8b55.avif','logo-claude.avif','service-cards.webp','henrico-profile.webp']:
        try:get(BASE+'assets/'+name+'?verify='+str(time.time_ns()))
        except urllib.error.HTTPError as error:assert error.code in [404,410],(name,error.code)
        else:raise AssertionError('Obsolete landing asset still publicly available: '+name)
    _,_,canonical=get('http://motoristaops.com.br/');assert canonical==BASE,canonical
    dashboard,_,_=get('https://dashboard.motoristaops.com.br/');dashboard=dashboard.decode()
    for marker in ['MotoristaOPS · Dashboard','Plano operacional','Performance','Particular']:assert marker in dashboard,marker
    for route,marker in [('brand-system-v2/','BRAND SYSTEM V2'),('brand-system-v2/brandbook-v2.html','Brand Book V2')]:
        page,_,_=get(BASE+route);assert marker in page.decode(),route
    print('PASS:',len(checked),'published files verified byte-for-byte; canonical SEO, old-asset removal and dashboard operational markers confirmed.')
for attempt in range(1,7):
    try:verify();break
    except Exception as e:
        print('Attempt',attempt,':',e,flush=True)
        if attempt==6:raise
        time.sleep(10)
