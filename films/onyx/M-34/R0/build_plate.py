#!/usr/bin/env python3
"""Build the two blueprint assets of shot E and shot F from the film's own page 10, with its lettering re-set.

Repair after the independent critique (see RUN.md, "Repair"). Page 10 is drawn page art whose lettering is
pseudo-text ("HYDREELLECC DAM", "(RT oarw alwoes)", "HYDRERLECTRIC DAM", "API VIWE DISECTOR"). The first build
lifted the plate straight from the page, so that lettering came with it into both the full-frame insert (E) and
the orange line overlay over the river (F), and the overlay's crop edge cut "HYDRERLECTRIC" down to "HY".

This script is now the only way the two assets are made:
  1. cut the plate from page px (140,110)-(1460,852) (same window as before);
  2. in each lettering box, paint out the dark strokes that are NOT part of a long straight line
     (grid, leader and underline strokes are kept: they are found by morphological opening with 81/61-px bars);
  3. set real words in the house face (Inter, from tools/onyx/fonts) on the leaders that had pseudo-words;
     the top-right label, which the overlay crop would cut, is removed and not replaced;
  4. assets/blueprint.jpg = the cleaned plate; assets/blueprint_lines.png = its window (0,0)-(1100,530),
     dark lines keyed to alpha by luminance (alpha = clip((220-L)/130)), coloured (255,150,100), as before;
  5. assets/plate.json records the boxes, the words set and the transformation.
Dimension numbers (15.00, 145.00, 17.26', 38.00) are numbers, not words, and are kept as drawn.
Run from the repository root:  python3 films/onyx/M-34/R0/build_plate.py
"""
import json, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))
PAGE = os.path.join(ROOT, 'media/ch34_THE-ENGINEER-vs-THE-WOODCUTTER/10.png')
FONT = os.path.join(ROOT, 'tools/onyx/fonts/fontsource-inter/inter-latin-400-normal.woff2')
PLATE = (140, 110, 1460, 852)          # page px window of the plate (unchanged from the first build)
LINES = (0, 0, 1100, 530)              # plate px window of the overlay line art (unchanged)

# Lettering boxes in plate px, what the page had there, and what is set instead (None = painted out only).
BOXES = [
    dict(box=(553, 114, 762, 168), page='HYDREELLECC DAM / (RT oarw alwoes)',
         set=[('HYDROELECTRIC DAM', 658, 129), ('(SPILLWAY CREST)', 658, 154)]),
    dict(box=(1072, 42, 1298, 66), page='HYDRERLECTRIC DAM (cut to "HY" at the overlay edge)', set=None),
    # no words set here: the plate's pan in shot E carries this corner across the left frame edge (16.4-17.9 s), where
    # a first try with 'LEFT BANK / ABUTMENT' showed cut words ('EFT BANK', 'UTMENT'); its leader stays as a bare line
    dict(box=(208, 542, 326, 601), page='API VIWE / DISECTOR', set=None),
    dict(box=(395, 388, 549, 425), page='illegible scribbled lettering ("RE.KG")', set=None),
]

def straight_lines(dark, faint):
    """Pixels that belong to long horizontal or vertical strokes (grid, leaders, underlines).
    Vertical strokes are looked for in the faint mask too (L < 235): a faint dashed vertical crosses the scribble box,
    and capitals are only ~15 px tall, so no lettering survives a 61-px vertical bar."""
    # 81-px bars: a row of capitals merges into runs of up to ~40 px, so shorter bars kept bits of letters
    h = cv2.morphologyEx(dark, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (81, 1)))
    v = cv2.morphologyEx(faint, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (1, 61)))
    return cv2.dilate(h | v, np.ones((3, 3), np.uint8))

def main():
    page = Image.open(PAGE).convert('RGB')
    plate = np.array(page.crop(PLATE)).copy()
    L = cv2.cvtColor(plate, cv2.COLOR_RGB2GRAY)
    dark = (L < 200).astype(np.uint8) * 255
    keep = straight_lines(dark, (L < 235).astype(np.uint8) * 255)          # computed on the whole plate so lines crossing a box are seen whole
    mask = np.zeros(L.shape, np.uint8)
    for b in BOXES:
        x0, y0, x1, y1 = b['box']
        # every stroke and its grey fringe (L < 235), minus the kept straight lines, grown by 2 px
        text = ((L[y0:y1, x0:x1] < 235) & (keep[y0:y1, x0:x1] == 0)).astype(np.uint8)
        text = cv2.dilate(text, np.ones((5, 5), np.uint8)) & (keep[y0:y1, x0:x1] == 0)
        mask[y0:y1, x0:x1] |= text * 255
        b['painted_px'] = int(text.sum())
        # fill with the box's own paper colour (median of its clean pixels); inpainting smeared the kept lines into the hole
        clean = (L[y0:y1, x0:x1] >= 235) & (text == 0)
        plate[y0:y1, x0:x1][text > 0] = np.median(plate[y0:y1, x0:x1][clean], axis=0).astype(np.uint8)
    im = Image.fromarray(plate)
    # the new words: Inter 400 a little under the page's cap height (13 px against 15), near-black, softened to match the page's strokes
    ink = Image.new('L', im.size, 0); d = ImageDraw.Draw(ink); f = ImageFont.truetype(FONT, 18)
    word_boxes = []
    for b in BOXES:
        for s in b['set'] or []:
            word, x, y = s[:3]; anchor = 'lm' if (len(s) > 3 and s[3] == 'l') else 'mm'
            one = Image.new('L', im.size, 0); ImageDraw.Draw(one).text((x, y), word, font=f, fill=255, anchor=anchor)
            ys, xs = np.nonzero(np.array(one) > 40); word_boxes.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
            d.text((x, y), word, font=f, fill=255, anchor=anchor)
            bb = d.textbbox((x, y), word, font=f, anchor=anchor)
            assert b['box'][0] - 4 <= bb[0] and bb[2] <= b['box'][2] + 4, (word, bb, b['box'])
            assert bb[2] < LINES[2] - 8 or bb[1] > LINES[3], (word, 'would be cut by the overlay edge')
    # drafting convention: a line that crosses lettering breaks around it (a 2-px paper margin round each glyph)
    # and a grid line through a letter's counter (the O of HYDROELECTRIC) is broken across the word's whole ink box
    knock = cv2.dilate((np.array(ink) > 40).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    for (bx0, by0, bx1, by1) in word_boxes:
        knock[by0 - 4:by1 + 1, bx0 - 3:bx1 + 3] = True
    im = np.array(im); im[knock] = [251, 251, 249]; im = Image.fromarray(im)
    ink = ink.filter(ImageFilter.GaussianBlur(0.35))
    a = np.array(ink).astype(np.float32)[..., None] / 255
    plate = (np.array(im).astype(np.float32) * (1 - a) + np.array([28, 28, 28], np.float32) * a).astype(np.uint8)
    Image.fromarray(plate).save(os.path.join(HERE, 'assets/blueprint.jpg'), quality=88)
    # overlay line art from the cleaned plate (before JPEG), same key as the first build
    Lw = cv2.cvtColor(plate, cv2.COLOR_RGB2GRAY)[LINES[1]:LINES[3], LINES[0]:LINES[2]].astype(np.float32)
    alpha = (np.clip((220 - Lw) / 130, 0, 1) * 255).astype(np.uint8)
    rgba = np.zeros(alpha.shape + (4,), np.uint8); rgba[..., 0] = 255; rgba[..., 1] = 150; rgba[..., 2] = 100; rgba[..., 3] = alpha
    # the set words must stay readable over bright water: a dark 3-px halo under each glyph (only in the overlay;
    # without it the first repair render lost the "H" of HYDROELECTRIC in the river's highlights at 21.4 s)
    g = (np.array(ink) > 60)[LINES[1]:LINES[3], LINES[0]:LINES[2]]
    halo = cv2.dilate(g.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool) & ~g
    rgba[halo, :3] = [24, 16, 10]; rgba[halo, 3] = 190
    rgba[g, 3] = np.maximum(rgba[g, 3], 235)
    Image.fromarray(rgba, 'RGBA').save(os.path.join(HERE, 'assets/blueprint_lines.png'), optimize=True)
    json.dump(dict(source='media/ch34_THE-ENGINEER-vs-THE-WOODCUTTER/10.png (this project\'s own drawn page)',
                   plate_page_px=PLATE, lines_plate_px=LINES, font='Inter 400 (tools/onyx/fonts), 18 px, #1c1c1c',
                   lettering=[{k: v for k, v in b.items()} for b in BOXES],
                   alpha='clip((220-L)/130)*255, colour (255,150,100); set words get a dark 3-px halo (24,16,10,a190) in the overlay only',
                   note='page lettering was pseudo-text; painted out (long straight strokes kept) and re-set in real words'),
              open(os.path.join(HERE, 'assets/plate.json'), 'w'), indent=1, default=list)
    print('ok', [(b['page'], b['painted_px']) for b in BOXES])

if __name__ == '__main__':
    main()
