#!/usr/bin/env python3
"""Γράφει τα ακίνητα του data/listings.json ως στατικό HTML μέσα στο index.html,
ώστε οι μηχανές αναζήτησης να τα βλέπουν και χωρίς JavaScript. Το assets/js/site.js τα ξαναζωγραφίζει όπως πριν.
Τρέχει μετά το fetch_listings.py. Ίδια σειρά και ίδια πεδία με τις κάρτες του site.js."""
import datetime, html, json, pathlib, re, sys
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
TYPE = {'apartments': 'Διαμέρισμα', 'studio-apartments': 'Γκαρσονιέρα', 'single-family-homes': 'Μονοκατοικία',
        'stores': 'Κατάστημα', 'plots-of-land': 'Οικόπεδο', 'business': 'Επιχείρηση',
        'commercial-buildings': 'Επαγγελματικό κτίριο', 'offices': 'Γραφείο', 'maisonettes': 'Μεζονέτα'}
MONTHS = ['Ιανουαρίου', 'Φεβρουαρίου', 'Μαρτίου', 'Απριλίου', 'Μαΐου', 'Ιουνίου', 'Ιουλίου', 'Αυγούστου',
          'Σεπτεμβρίου', 'Οκτωβρίου', 'Νοεμβρίου', 'Δεκεμβρίου']

def e(s):
    return html.escape(str(s or ''))

def type_name(l):
    for t in l['types']:
        if t in TYPE:
            return TYPE[t]
    return 'Γη' if 'land' in l['types'] else 'Επαγγελματικό' if 'commercial' in l['types'] else 'Ακίνητο'

def price_num(l):
    return int(re.sub(r'[^0-9]', '', str(l.get('price') or '')) or 0)

def card(l):
    rent = l['purpose'] == 'rent'
    area = re.sub(r'^Κέντρο, ', 'Κέντρο · ', (l.get('address') or '').split(', Ν.')[0])
    per = '<small>/μήνα</small>' if rent and l.get('price') else ''
    return (f'<a class="card" href="{e(l["url"])}" target="_blank" rel="noopener" data-p="{e(l["purpose"])}" data-types="{e(" ".join(l["types"]))}">'
            f'<div class="card__img"><img src="{e(l["photos"][0])}" alt="{e(type_name(l))} {e(l.get("sqm"))} τ.μ." loading="lazy">'
            f'<span class="card__tag{" card__tag--rent" if rent else ""}">{"Ενοικιάζεται" if rent else "Πωλείται"}</span></div>'
            f'<div class="card__body"><span class="card__title">{e(type_name(l))} {e(l.get("sqm"))} τ.μ.</span>'
            f'<span class="card__price">{e(l.get("price"))}{per}</span>'
            f'<span class="card__meta">{e(area)} · Κωδ. {e(l.get("code"))}</span></div></a>')

def sub(page, pattern, repl):
    page, n = re.subn(pattern, repl, page, count=1, flags=re.S)
    if n != 1:
        sys.exit(f'λείπει από το index.html: {pattern}')
    return page

def main():
    data = json.loads((ROOT / 'data' / 'listings.json').read_text(encoding='utf-8'))
    items = sorted((l for l in data['listings'] if l.get('photos')), key=price_num, reverse=True)
    if not items:
        sys.exit('κανένα ακίνητο, το index.html μένει όπως είναι')
    f = ROOT / 'index.html'
    page = f.read_text(encoding='utf-8')
    cards = '\n'.join(card(l) for l in items)
    page = sub(page, r'(<!-- listings:start -->).*?(<!-- listings:end -->)', lambda m: f'{m[1]}\n{cards}\n{m[2]}')
    n = len(items)
    page = sub(page, r'(id="numListings" data-count=")\d+(">)\d+', lambda m: f'{m[1]}{n}{m[2]}{n}')
    d = datetime.datetime.fromisoformat(data['updated']).astimezone(ZoneInfo('Europe/Athens'))
    page = sub(page, r'(id="updated">)[^<]*', lambda m: f'{m[1]}{d.day} {MONTHS[d.month - 1]} {d.year}')
    f.write_text(page, encoding='utf-8')
    print(n, 'ακίνητα -> index.html')

if __name__ == '__main__':
    main()
