"""python data/sample.py   (needs Pillow)  ->  data/seed.json and data/posters/
The sample list the app starts with. Every show here is invented and every cover is drawn by this script. Naruto is the one real title: its episode guide is part of the app."""
import json, math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); items = []
def add(**k): items.append({**k, 'id': len(items) + 1})
def anime(kind, name, status, seen, total, rating=None, seasons=1, look=None, **k):
    add(list='anime', kind=kind, name=name, status=status, seen=seen, total=total, seasons=seasons, look=look, **({'rating': rating} if rating else {}), **k)
rel = lambda *r: [dict(n=n, s=s, a=a, b=b, **({'m': 1} if m else {})) for n, s, a, b, m in r]
sh = lambda *a, **k: anime('shonen', *a, **k)
ro = lambda *a, **k: anime('romance', *a, **k)
sh('Ember Road', 'Done', 48, 48, 8.9, 3, 'sun', rewatches=1, rel=rel(('Ember Road', 'Finished', '2018-04', '2018-09', 0), ('Ember Road Season 2', 'Finished', '2020-01', '2020-06', 0), ('Ember Road: The Ash Gate', 'Finished', '2021-07', '', 1), ('Ember Road Final Season', 'Finished', '2022-10', '2023-03', 0)))
sh('Skyforge Academy', 'On Going', 31, 75, 8.2, 3, 'peaks')
sh('Nine Tides', 'On Hold', 64, 110, 7.6, 4, 'waves', note='Continue after the island arc')
sh('Ironleaf', 'Done', 24, 24, 8.4, 2, 'forest')
sh('The Last Cartographer', 'Done', 26, 26, 9.1, 2, 'peaks')
sh('Kitsune Express', 'Done', 13, 13, 8.7, 1, 'train')
sh('Static Heart', 'On Going', 9, 24, 7.9, 1, 'bolt')
sh('Hollow Crown League', 'On Hold', 40, 52, 7.2, 2, 'city')
sh('Moonlit Ronin', 'Dropped', 12, 50, 5.5, 1, 'moon')
sh('Granite Fist', 'Done', 75, 75, 8.0, 3, 'sun')
sh('Zero Gravity Kitchen', 'Done', 12, 12, 8.8, 1, 'stars')
sh('Dragon Postal Service', 'Done', 39, 39, 9.3, 3, 'peaks', rewatches=2, movies=1)
sh('Paper Tigers', 'About To', 0, 8, None, 1, 'forest')
sh('Storm Courier', 'On Going', 120, 150, 9.0, 2, 'bolt', movies=1, release='Season 3 in 2027', rel=rel(('Storm Courier', 'Finished', '2021-10', '2023-09', 0), ('Storm Courier: Eye of the Gale', 'Finished', '2024-08', '', 1), ('Storm Courier Season 2', 'Airing now', '2026-04', '', 0), ('Storm Courier Season 3', 'Coming', '2027-10', '', 0)))
sh('Naruto', 'On Going', 0, 0, 8.5, 2, 'sun')
sh('Clockwork Harbor', 'About To', 0, 22, None, 1, 'light')
sh('Deep Sea Detectives', 'About To', 0, 25, None, 2, 'waves')
sh('The Endless Trail', 'Dropped', 312, 980, 6.8, 19, 'forest', movies=12)
ro('Umbrella for Two', 'Done', 12, 12, 9.2, 1, 'rain', rewatches=1)
ro('Platform Nine, 6:45 PM', 'Done', 13, 13, 8.6, 1, 'train')
ro('Letters to the Lighthouse', 'Done', 24, 24, 9.4, 2, 'light')
ro('My Rival Is My Study Partner', 'On Going', 5, 12, 8.1, 1, 'petals')
ro('The Transfer Student Who Borrowed My Notes Every Day', 'Done', 12, 12, 7.8, 1, 'city')
ro('Cherry Lane Bakery', 'Done', 26, 26, 8.9, 2, 'petals')
ro('Between Two Songs', 'On Hold', 14, 25, 7.4, 2, 'stars')
ro('Winter Bus Stop', 'Done', 12, 12, 8.3, 1, 'rain')
ro('Half a Secret', 'Dropped', 3, 12, 5.0, 1, 'moon')
ro('Rooftop Constellations', 'About To', 0, 13, None, 1, 'stars')
def want(kind, name, total, genre, vibe, story, look, topic=None, **k):
    add(list='want', kind=kind, name=name, genre=genre, vibe=vibe, story=story, look=look, **({'total': total} if total else {}), **({'topic': topic} if topic else {}), **k)
w = lambda *a, **k: want('shonen', *a, **k)
w('Orbit Breakers', 26, 'Mecha / Political Drama', 'Tactical Mind Games', 'Two pilots from rival moons find out that their war was planned by the same person.', 'stars', 'Peak Sci-Fi, Mecha & Mind-Benders')
w('The Salt Kingdom', 48, 'Historical / Drama', 'Slow and Thoughtful', 'A cook’s son walks across a dried-up sea to return a stolen crown.', 'waves', 'Deep Masterpieces')
w('Neon Pilgrims', 12, 'Action / Cyberpunk', 'Fast and Stylish', 'Three couriers cross a city that rebuilds itself every night.', 'city', 'Modern Shonen Hits')
w('Thunder Monk Rin', 220, 'Action / Adventure', 'Classic Hero Journey', 'Rin trains on nine mountains to win back the name of her temple.', 'peaks', 'Battle Classics')
w('Second Serve', 36, 'Sports', 'Never Give Up', 'A volleyball team with only six players enters the national cup.', 'sun', 'Sports & Strategy')
w('Part-Time Demon Lord', 24, 'Comedy / Fantasy', 'Pure Chaos', 'The demon lord needs rent money, so he works at a grocery store.', 'moon', 'Comedy, Satire & Chaos')
w('Respawn Village', 13, 'Isekai / Gaming', 'Cozy Adventure', 'A game tester wakes up in the tutorial village and decides to stay there.', 'forest', 'Isekai & Gaming')
w('The Quiet Below', 12, 'Horror / Survival', 'Dark and Tense', 'Miners hear knocking from a tunnel that nobody has dug yet.', 'bolt', 'Dark Fantasy, Survival & Horror')
r = lambda *a, **k: want('romance', *a, **k)
r('Definitely Not a Date', 12, 'Romantic Comedy', 'Funny and Awkward', 'Two friends keep a list of reasons why this is not a date. The list gets short.', 'petals')
r('The Tea Shop at Four', 13, 'Slice of Life', 'Wholesome', 'Every day at four the same customer orders a tea that is not on the menu.', 'rain')
r('Until the Last Train', 22, 'Drama, Music', 'Bittersweet', 'A pianist and a train driver meet only on the last ride of the day.', 'train')
r('Class 2-B Has a Ghost', 24, 'School, Supernatural', 'Sweet and Mysterious', 'The empty chair in class 2-B answers when the teacher reads the names.', 'moon')
r('Signal From Tomorrow', 11, 'Sci-Fi, Romance', 'Emotional', 'Her old radio picks up a boy who lives exactly one day ahead.', 'stars')
r('Five Roommates, One Kitchen', 25, 'Harem, Comedy', 'Loud and Warm', 'Four sisters and one very tired cook share a tiny kitchen.', 'city')
r('The Color of Rain', None, 'Drama', 'Heartbreaking', 'A painter who sees only grey meets someone who describes colours for a living.', 'rain', movie=True)
P = [('Lantern Tale', 'I', 12, 'Season-1'), ('Lantern Tale: First Light', 'I', 1, 'Movie'), ('Lantern Tale: Paper Moon', 'I', 11, 'Season-1'), ('Second Lantern', 'II', 24, 'Season-1'), ('Second Lantern: The Bridge', 'II', 1, 'Movie'), ('Last Lantern', 'III', 13, 'Season-1'), ('Last Lantern: Epilogue', 'III', 2, 'Season-1')]
r('Lantern Chronicles', sum(p[2] for p in P), 'Supernatural, Mystery', 'Talkative and Clever', 'A series in seven parts. Each lantern in the old town keeps one unsaid sentence.', 'light', parts=[dict(name=a, arc=b, total=c, type=d) for a, b, c, d in P])
def drama(kind, name, status, seen, total, vibe, look, rating=0, **k): add(list='drama', kind=kind, name=name, status=status, seen=seen, total=total, vibe=vibe, rating=rating, look=look, **k)
drama('k', 'Office Hours', 'Done', 16, 16, 'Lawyer × night guard', 'city', 8.8, min=65)
drama('k', 'The Baker Upstairs', 'Done', 12, 12, 'Neighbours, comedy', 'petals', 8.4, min=60)
drama('k', 'Late Checkout', 'On Going', 4, 16, 'Hotel manager × guest', 'moon', min=70)
drama('k', 'Second Umbrella', 'About To', 0, 12, 'Childhood friends', 'rain')
drama('k', 'Contract Neighbours', 'About To', 0, 16, 'Enemies to lovers', 'city')
drama('c', 'Spring Over the Canal', 'Done', 24, 24, 'Slow romance', 'petals', 8.1, min=45)
drama('c', 'Jade Garden Letters', 'About To', 0, 30, 'Historical', 'moon')
def manga(name, status, total, seen, release, look, rating=None): add(list='manga', kind='manga', name=name, status=status, total=total, release=release, look=look, **({'seen': seen} if seen is not None else {}), **({'rating': rating} if rating else {}))
manga('Ink and Thunder', 'Done', 120, 120, 'Finished', 'bolt', 9.0)
manga('Quiet Library', 'Reading', 180, None, 'Still coming out', 'stars')
manga('The Harbor Witch', 'Reading', 90, 44, 'Still coming out', 'light', 8.2)
manga('Paper Moon Club', 'Done', 64, 64, 'Finished', 'moon', 8.5)
manga('Small Town Alchemist', 'To Read', 51, 0, 'Still coming out', 'forest')
manga('Tomorrow’s Goalkeeper', 'To Read', 85, 0, 'Finished', 'sun')

nar = json.load(open(here + '/naruto.json', encoding='utf-8'))
for k, last in (('naruto', 220), ('shippuden', 151)): nar[k]['seen'] = ''.join('1' if e < last and t != 'b' else '0' for e, t in enumerate(nar[k]['types']))
for a in nar['shippuden']['arcs']:
    if a['name'] == 'Invasion of Pain arc': a['label'] = 'goal'
n = next(i for i in items if i['name'] == 'Naruto'); n['seen'] = sum(nar[k]['seen'].count('1') for k in nar); n['total'] = sum(len(nar[k]['types']) - nar[k]['types'].count('b') for k in nar)

# ---- covers: a sky, one big shape, some layers in front of it, and the title
W, H, Q = 400, 565, 2
PAL = [('#1b2a4e', '#e8505b', '#ffd6a5'), ('#0f3443', '#34a0a4', '#f1faee'), ('#2d1e4f', '#c86fc9', '#ffe5f1'), ('#13293d', '#3e92cc', '#fff3b0'), ('#3c1518', '#d58936', '#f2f3ae'), ('#1d3b2a', '#6a994e', '#f2e8cf'), ('#22223b', '#9a8c98', '#f2e9e4'), ('#351431', '#ff7d86', '#ffe3e0'), ('#102542', '#f87060', '#cdd7d6'), ('#0b132b', '#5bc0be', '#eaf6f5')]
rgb = lambda h: tuple(int(h[k:k + 2], 16) for k in (1, 3, 5))
mix = lambda a, b, t: tuple(round(x + (y - x) * t) for x, y in zip(a, b))
def cover(i, look):
    R = random.Random(i['name'] + i['list']); dark, mid, light = map(rgb, PAL[i['id'] * 7 % len(PAL)]); w, h = W * Q, H * Q
    im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
    for y in range(h): d.line([(0, y), (w, y)], mix(dark, mid, (y / h) ** 1.25) if look not in ('sun', 'petals') else mix(mid, light, (y / h) ** 1.1))
    def disc(x, y, r, c): d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    def ridge(base, amp, c, rough=5):
        a = [(R.uniform(0, 6.3), R.uniform(.6, 1.4) * (k + 1)) for k in range(rough)]
        d.polygon([(0, h)] + [(x, base - amp * sum(math.sin(x / w * 6.3 * f + p) / (k + 1) for k, (p, f) in enumerate(a))) for x in range(0, w + 8, 8)] + [(w, h)], fill=c)
    def stars(n, c):
        for _ in range(n): disc(R.randrange(w), R.randrange(int(h * .62)), R.choice([1, 2, 2, 3, 5]), c)
    cx, cy = w * R.uniform(.35, .68), h * R.uniform(.27, .36)
    if look in ('sun', 'petals'): disc(cx, cy, w * .27, mix(mid, dark, .12) if look == 'sun' else mix(light, (255, 255, 255), .55))
    if look in ('moon', 'stars', 'light', 'train'): stars(90, light)
    if look == 'moon': disc(cx, cy, w * .25, light); disc(cx + w * .1, cy - w * .05, w * .215, mix(dark, mid, .2))
    if look == 'stars':
        p = [(w * (.14 + .125 * k), h * R.uniform(.14, .46)) for k in range(7)]; d.line(p, fill=mix(mid, light, .5), width=4)
        for x, y in p: disc(x, y, R.randint(9, 17), light)
    if look == 'peaks':
        disc(cx, cy, w * .13, light)
        for k, t in enumerate((.35, .6, .85)):
            for _ in range(3): x, top, s = R.uniform(0, w), h * (.32 + .13 * k) + R.uniform(-60, 60), R.uniform(.3, .5) * w; d.polygon([(x - s, h), (x, top), (x + s, h)], fill=mix(mid, dark, t)); d.polygon([(x - s * .13, top + (h - top) * .13), (x, top), (x + s * .13, top + (h - top) * .13), (x + s * .03, top + (h - top) * .1), (x - s * .04, top + (h - top) * .15)], fill=light)
    if look == 'waves':
        disc(cx, cy, w * .2, light)
        for k in range(6):
            y, r = h * (.46 + .075 * k), w * .13; c = mix(mid, dark, k / 6)
            for j in range(-1, 6): x = j * r * 1.9 + (k % 2) * r; disc(x, y + r, r, c); d.arc([x - r * .75, y + r * .25, x + r * .75, y + r * 1.75], 180, 360, mix(c, light, .55), 6)
            d.rectangle([0, y + r, w, h], fill=c)
    if look == 'forest':
        disc(cx, cy, w * .19, light)
        for k in range(4):
            for _ in range(9 - k): x, b, s = R.uniform(-40, w + 40), h * (.62 + .12 * k), w * (.07 + .025 * k); [d.polygon([(x - s * (1 - .2 * j), b - s * 1.1 * j), (x, b - s * (2 + 1.1 * j)), (x + s * (1 - .2 * j), b - s * 1.1 * j)], fill=mix(mid, dark, .3 + .2 * k)) for j in range(3)]
            d.rectangle([0, h * (.62 + .12 * k), w, h], fill=mix(mid, dark, .3 + .2 * k))
    if look in ('city', 'rain'):
        disc(cx, cy, w * .15, mix(mid, light, .6))
        for k in range(3):
            x = -20
            while x < w:
                b, t = R.randint(60, 130), h * (.42 + .12 * k) + R.uniform(-90, 60); c = mix(mid, dark, .35 + .28 * k); d.rectangle([x, t, x + b, h], fill=c)
                for yy in range(int(t) + 24, int(h * .85), 44):
                    for xx in range(int(x) + 16, int(x + b) - 22, 32):
                        if R.random() < .3: d.rectangle([xx, yy, xx + 12, yy + 18], fill=mix(c, light, .75))
                x += b + R.randint(0, 14)
    if look == 'rain':
        for _ in range(150): x, y, l = R.randrange(w), R.randrange(h), R.randint(30, 90); d.line([(x, y), (x - l * .18, y + l)], fill=mix(mid, light, .55), width=3)
        x, y, s = w * .5, h * .5, w * .24; d.pieslice([x - s, y - s, x + s, y + s], 180, 360, fill=light); [d.ellipse([x - s + j * s * 2 / 3, y - s * .14, x - s + (j + 1) * s * 2 / 3, y + s * .14], fill=mix(mid, dark, .6)) for j in range(3)]; d.line([(x, y - s * 1.08), (x, y + s)], fill=light, width=9); d.arc([x - 44, y + s - 24, x, y + s + 24], 0, 180, light, 9)
    if look == 'train':
        ridge(h * .55, 50, mix(mid, dark, .35)); y = h * .6; d.rectangle([0, y + 150, w, h], fill=mix(mid, dark, .75)); d.rounded_rectangle([w * .12, y, w * 1.1, y + 135], 44, fill=light); d.rectangle([w * .12, y + 92, w, y + 106], fill=mix(mid, dark, .2))
        for k in range(6): d.rounded_rectangle([w * .2 + k * 122, y + 26, w * .2 + k * 122 + 84, y + 76], 12, fill=mix(mid, dark, .5))
    if look == 'light':
        x, y = w * .62, h * .3; beam = Image.new('L', (w, h)); ImageDraw.Draw(beam).polygon([(x, y), (0, y - 210), (0, y + 120)], fill=120); im.paste(Image.new('RGB', (w, h), light), mask=beam.filter(ImageFilter.GaussianBlur(14))); ridge(h * .74, 26, mix(mid, dark, .7)); d.polygon([(x - 62, h * .8), (x - 34, y + 30), (x + 34, y + 30), (x + 62, h * .8)], fill=light)
        for k in (0, 1): t = h * (.44 + .17 * k); d.rectangle([x - 48 - k * 9, t, x + 48 + k * 9, t + 58], fill=mix(mid, dark, .1))
        d.rectangle([x - 44, y - 26, x + 44, y + 30], fill=mix(mid, dark, .8)); disc(x, y + 2, 20, (255, 236, 170)); d.polygon([(x - 54, y - 26), (x, y - 84), (x + 54, y - 26)], fill=mix(mid, dark, .1))
    if look == 'bolt':
        for _ in range(26): x, y, r = R.randrange(w), R.uniform(0, h * .3), R.randint(70, 150); disc(x, y, r, mix(dark, mid, R.uniform(.15, .45)))
        x, y, s = w * .52, h * .23, w * .3; d.polygon([(x + s * .3, y), (x - s * .55, y + s * 1.15), (x - s * .05, y + s * 1.1), (x - s * .4, y + s * 2.1), (x + s * .65, y + s * .75), (x + s * .12, y + s * .8), (x + s * .62, y)], fill=light)
    if look == 'sun': [ridge(h * (.55 + .12 * k), 60, mix(mid, dark, .35 + .3 * k)) for k in range(3)]
    if look == 'petals':
        ridge(h * .72, 40, mix(mid, dark, .3)); d.line([(0, h * .2), (w * .35, h * .12), (w * .72, h * .16)], fill=mix(mid, dark, .7), width=16)
        for _ in range(90): x, y, r = R.uniform(-20, w * .85), h * .15 + R.gauss(0, h * .055), R.randint(14, 34); disc(x, y, r, mix(mid, (255, 255, 255), R.uniform(.1, .6)))
        for _ in range(40): x, y, r = R.randrange(w), R.uniform(h * .2, h * .8), R.randint(8, 15); d.ellipse([x - r, y - r * .6, x + r, y + r * .6], fill=mix(mid, (255, 255, 255), .55))
    shade = Image.new('L', (1, h)); [shade.putpixel((0, y), round(235 * max(0, (y / h - .5) / .5) ** .8)) for y in range(h)]; im.paste(Image.new('RGB', (w, h), mix(dark, (0, 0, 0), .45)), mask=shade.resize((w, h)))
    s = 104; words = i['name'].upper().split()
    while True:
        f = ImageFont.truetype(here + '/../src/gab.ttf', s); f.set_variation_by_axes([850]); lines = []
        for x in words: lines = lines[:-1] + [lines[-1] + ' ' + x] if lines and f.getlength(lines[-1] + ' ' + x) < w - 90 else lines + [x]
        if max(f.getlength(l) for l in lines) < w - 90 and len(lines) * s < h * .34: break
        s -= 4
    d = ImageDraw.Draw(im)
    for k, l in enumerate(reversed(lines)): d.text((45, h - 48 - k * s * .98), l, font=f, fill='white', anchor='ls')
    im.resize((W, H), Image.LANCZOS).save(f"{here}/posters/{i['id']}.webp", quality=82, method=6)
os.makedirs(here + '/posters', exist_ok=True)
for i in items: cover(i, i.pop('look'))
json.dump(dict(items=items, naruto=nar), open(here + '/seed.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(items), 'titles')
