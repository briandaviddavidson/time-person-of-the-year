#!/usr/bin/env python3
"""Download a picture and a Wikipedia link for every honoree.

Writes public/photos/years/*.jpg and src/data/photos.json. A year gets its TIME
cover where Wikipedia or Commons holds that issue; otherwise a freely licensed
portrait from Wikimedia Commons. Needs macOS `sips`. Safe to rerun: files that
already exist are not downloaded again.
"""
import html, json, pathlib, re, subprocess, time, unicodedata, urllib.error, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/photos/years'
API = 'https://en.wikipedia.org/w/api.php'
AGENT = {'User-Agent': 'poty-photo-fetch/1.0'}

# The year-end issue for each of these years.
COVERS = {
    # The soldier on the January 1951 issue is the honoree for 1950.
    '1950': 'Man-of-the-Year-TIME-1951.jpg',
    '1927': 'Charles Lindbergh Time cover 1928.jpg',
    '1928': 'Walter Chysler Time cover 1929.webp',
    '1929': 'Owen D. Young on TIME Magazine, January 6, 1930.jpg',
    '1930': 'Gandhi Time cover 1931.jpg',
    '1931': 'Laval Time cover.jpg',
    '1932': 'Franklin D. Roosevelt on Time cover 1933.webp',
    '1933': '1933 Time Man of the Year cover.jpg',
    '1934': 'Franklin D. Roosevelt Time cover 1935.jpg',
    '1935': 'Haile Selassie Time cover 1936.jpg',
    '1937': 'Chiang Kai-shek & Mme. Chiang Time Cover.jpg',
    '1956': 'TIME Magazine Cover Hungarian Patriot, Man of the Year.jpg',
    '1962': 'Pope John XXIII - Time Magazine Cover - January 4, 1963.jpg',
}

# Honorees whose name is not the title of the right article.
ARTICLES = {
    '1950|The American Soldier': 'Korean War',
    '1956|The Hungarian Freedom Fighter': 'Hungarian Revolution of 1956',
    '1960|American Scientists': 'Linus Pauling',
    '1966|The Inheritor': 'Baby boomers',
    '1969|The Middle Americans': 'Silent majority',
    '1974|King Faisal': 'Faisal of Saudi Arabia',
    '1975|American Women': 'Betty Ford',
    '1982|The Computer': 'Personal computer',
    '1988|The Endangered Earth': 'The Blue Marble',
    '2002|The Whistleblowers (Cynthia Cooper)': 'Cynthia Cooper (accountant)',
    '2003|The American Soldier': 'Iraq War',
    '2006|You': 'You (Time Person of the Year)',
    '2011|The Protester': 'Arab Spring',
    '2014|The Ebola Fighters': 'Western African Ebola epidemic',
    '2017|The Silence Breakers': 'MeToo movement',
    '2018|The Guardians': 'Jamal Khashoggi',
    '2019|Greta Thurnburg': 'Greta Thunberg',
    '2025|The Architects of AI': 'Jensen Huang',
}


# Group honorees: whose picture stands in (article to take it from), and the
# caption saying what it shows.
SHOWN = {
    '1950|The American Soldier': (None, 'the Korean War'),
    '1956|The Hungarian Freedom Fighter': (None, None),
    '1960|American Scientists': (None, 'Linus Pauling, one of those named'),
    '1966|The Inheritor': ('Woodstock', 'young people at Woodstock, 1969'),
    '1969|The Middle Americans': ('Nuclear family', 'an American family, about 1955'),
    '1975|American Women': (None, 'Betty Ford, one of those named'),
    '1982|The Computer': ('IBM Personal Computer', 'the IBM PC of 1981'),
    '1988|The Endangered Earth': (None, 'the Earth from Apollo 17'),
    '2003|The American Soldier': ('2003 invasion of Iraq', 'U.S. Marines in Iraq, 2003'),
    '2006|You': ('Webcam', 'a webcam'),
    '2011|The Protester': (None, 'the Arab Spring protests'),
    '2014|The Ebola Fighters': ('Kent Brantly', 'Dr. Kent Brantly, one of those honored'),
    '2017|The Silence Breakers': (None, 'the #MeToo movement'),
    '2018|The Guardians': (None, 'Jamal Khashoggi, one of those named'),
    '2025|The Architects of AI': (None, 'Jensen Huang, one of those named'),
}


def fetch(url):
    for attempt in range(6):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60).read()
            time.sleep(1.5)
            return data
        except urllib.error.HTTPError as error:
            if error.code != 429:
                raise
            wait = int(error.headers.get('retry-after') or 30)
            print(f'  rate limited, waiting {wait}s', flush=True)
            time.sleep(min(wait, 300))
    raise RuntimeError(f'still rate limited: {url}')


def query(**params):
    params.update(action='query', format='json', formatversion='2')
    return json.loads(fetch(API + '?' + urllib.parse.urlencode(params)))['query']


def article_for(key, name):
    stripped = key.strip()
    if stripped in ARTICLES:
        return ARTICLES[stripped]
    parts = name.split('(')
    return (parts[1][:-1] if len(parts) > 1 else parts[0]).strip()


def slug(text):
    ascii_text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', ascii_text.lower()).strip('-')


def plain(markup):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', markup or '')).split())


def credit(markup):
    """The author's name, without the filenames or boilerplate some pages add."""
    name = plain(markup)
    name = re.sub(r'^.*\.(?:jpe?g|png|tiff?)\s*:\s*', '', name, flags=re.I)
    name = re.sub(r'^.*derivative work:\s*', '', name, flags=re.I)
    if name.startswith('Unknown author'):
        return 'Unknown author'
    return name if len(name) <= 60 else name[:57].rsplit(' ', 1)[0] + '…'


def picture(file_title, stem, free_only):
    page = query(titles='File:' + file_title, prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=500)['pages'][0]
    if 'imageinfo' not in page or (free_only and page.get('imagerepository') != 'shared'):
        return None
    info = page['imageinfo'][0]
    target = OUT / f'{stem}.jpg'
    if not target.exists():
        raw = OUT / f'{stem}.download'
        raw.write_bytes(fetch(info.get('thumburl') or info['url']))
        subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '75', '-Z', '500',
                        str(raw), '--out', str(target)], check=True, capture_output=True)
        raw.unlink()
    meta = info.get('extmetadata', {})
    return {
        'photo': f'photos/years/{stem}.jpg',
        'source': info['descriptionurl'],
        'author': credit(meta.get('Artist', {}).get('value')),
        'license': plain(meta.get('LicenseShortName', {}).get('value')),
    }


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    result = {}
    data = ROOT / 'src/data/photos.json'
    # Keep finished entries, so a rerun only asks about what is missing.
    # Delete an entry from photos.json to fetch it again.
    done = json.loads(data.read_text()) if data.exists() else {}
    leads = {}
    for person in json.loads((ROOT / 'src/data/people.json').read_text()):
        key = f"{person['year']}|{person['name']}"
        plain_key = ' '.join(key.split())  # some names hold non-breaking spaces
        if done.get(key, {}).get('photo') and (ROOT / 'public' / done[key]['photo']).exists():
            result[key] = done[key]
            continue
        title = article_for(plain_key, person['name'])
        if title not in leads:
            page = query(titles=title, redirects=1, prop='pageimages', piprop='name')['pages'][0]
            leads[title] = (page['title'], page.get('pageimage'), page.get('missing', False))
        article, lead, missing = leads[title]
        entry = {'article': article}
        if missing:
            print('NO ARTICLE', key, flush=True)
            entry = {}
        cover = COVERS.get(person['year'])
        # 2026 already has its cover in people.json.
        if not person.get('photo'):
            found = None
            if cover:
                found = picture(cover, f"{person['year']}-cover", free_only=False)
                if found:
                    found['cover'] = True
            if not found and lead and not missing:
                found = picture(lead, slug(article), free_only=True)
            picture_from, shows = SHOWN.get(plain_key, (None, None))
            if not (found and found.get('cover')):
                if picture_from:
                    other = query(titles=picture_from, redirects=1, prop='pageimages', piprop='name')['pages'][0]
                    found = picture(other['pageimage'], slug(picture_from), free_only=True)
                if found and shows:
                    found['shows'] = shows
            if found:
                entry.update(found)
            else:
                print('NO PICTURE', key, article, lead, flush=True)
        result[key] = entry
        print(key, '->', entry.get('photo', '-'), flush=True)
    data.write_text(json.dumps(result, indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
