import sys
from PIL import Image, ImageDraw
fs = sys.argv[2:]; out = sys.argv[1]; w = 640; ims = [Image.open(f).resize((w, 360)) for f in fs]; cols = 2
sh = Image.new('RGB', (w * cols, 360 * ((len(ims) + cols - 1) // cols)))
for i, (f, im) in enumerate(zip(fs, ims)):
    ImageDraw.Draw(im).text((8, 8), f.split('_')[-1], fill=(255, 255, 0)); sh.paste(im, (w * (i % cols), 360 * (i // cols)))
sh.save(out, quality=85)
