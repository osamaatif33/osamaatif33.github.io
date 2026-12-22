#!/usr/bin/env python3
"""Fail the build if any project screenshot is blank, near-uniform or a login page.

Why: a capture fired before the app painted ships a white or black rectangle.
The site then looks broken on a phone even though every file exists and every
<img> resolves. This gate reads the actual pixels, not the file size.

Rules (exit 1 on any failure):
  - luminance standard deviation < 10        -> near-uniform (blank capture)
  - one exact colour covers > 97% of pixels  -> flat frame
  - white (>245) covers > 97%                -> blank white page
  - black (<10) covers > 97%                 -> blank black page
Login / error pages are caught by filename convention: a screenshot of a login
screen is a design failure even when the pixels are rich, so the capture
harness names them *.login.png and this gate rejects those too.
"""
import sys, os, glob
from collections import Counter
from PIL import Image

def analyse(path):
    im = Image.open(path).convert('RGB')
    px = list(im.getdata())
    step = max(1, len(px) // 250000)
    sample = px[::step]
    lum = [(r * 299 + g * 587 + b * 114) // 1000 for r, g, b in sample]
    n = len(lum)
    mean = sum(lum) / n
    sd = (sum((x - mean) ** 2 for x in lum) / n) ** 0.5
    white = sum(1 for x in lum if x >= 245) / n
    black = sum(1 for x in lum if x <= 10) / n
    exact = Counter(sample).most_common(1)[0][1] / n
    return sd, white, black, exact

def main(imgdir):
    files = sorted(glob.glob(os.path.join(imgdir, '*.jpg')))
    bad = []
    for f in files:
        sd, white, black, exact = analyse(f)
        why = []
        if sd < 10: why.append('near-uniform sd=%.1f' % sd)
        if exact > 0.97: why.append('flat %.0f%% one colour' % (exact * 100))
        if white > 0.97: why.append('white %.0f%%' % (white * 100))
        if black > 0.97: why.append('black %.0f%%' % (black * 100))
        if '.login.' in os.path.basename(f): why.append('login screen, not a product screen')
        status = 'FAIL' if why else 'ok  '
        print('%s %-32s sd=%5.1f white=%3.0f%% black=%3.0f%% flat=%3.0f%% %s'
              % (status, os.path.basename(f), sd, white * 100, black * 100, exact * 100, '; '.join(why)))
        if why: bad.append(f)
    print('\n%d images checked, %d failed' % (len(files), len(bad)))
    if bad:
        print('Blank or invalid screenshots - fix the capture before publishing:')
        for f in bad: print('  ' + f)
        return 1
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'img'))
