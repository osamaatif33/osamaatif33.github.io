from PIL import Image
import json

c = json.load(open('content.json'))
for p in c['projects']['items']:
    img = p.get('image') or ''
    if not img.startswith('img/') or not img.endswith('.jpg'):
        print('skip', p['title'], img)
        continue
    base = img[:-4]
    im = Image.open(img).convert('RGB')
    W, H = im.size
    # tablet: 4:3, left anchored
    tw = min(W, int(H * 4 / 3))
    th = H
    t = im.crop((0, 0, tw, th)).resize((1000, 750), Image.LANCZOS)
    t.save(base + '-tablet.jpg', quality=84, optimize=True)
    # phone: 9:19.5 left anchored
    pw = 340
    ph = int(pw * 19.5 / 9)
    if ph > H:
        ph = H
    ph_img = im.crop((0, 0, pw, ph)).resize((390, 844), Image.LANCZOS)
    ph_img.save(base + '-phone.jpg', quality=84, optimize=True)
    p['imageTablet'] = base + '-tablet.jpg'
    p['imagePhone'] = base + '-phone.jpg'
    print('ok', base)

json.dump(c, open('content.json', 'w'), ensure_ascii=False, indent=2)
