# 把 out/s_*.jpg 拼成联系表：python3 tools/sheet.py [列数] [每格宽]
import sys, glob
from PIL import Image
cols = int(sys.argv[1]) if len(sys.argv) > 1 else 4; w = int(sys.argv[2]) if len(sys.argv) > 2 else 640
fs = sorted(glob.glob('out/s_*.jpg')); h = w * 9 // 16; per = cols * 3
for k in range(0, len(fs), per):
    part = fs[k:k + per]; rows = (len(part) + cols - 1) // cols
    im = Image.new('RGB', (cols * w, rows * h), 'white')
    for i, f in enumerate(part): im.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h))
    im.save(f'out/sheet_{k // per}.jpg', quality=82); print('out/sheet_%d.jpg' % (k // per), [x[6:-4] for x in part])
