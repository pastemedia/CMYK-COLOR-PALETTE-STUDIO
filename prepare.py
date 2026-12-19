from PIL import Image,ImageCms,ImageDraw
from itertools import product
p=ImageCms.getOpenProfile('/usr/share/texlive/texmf-dist/tex/generic/colorprofiles/FOGRA39L_coated.icc')
im=Image.frombytes('CMYK',(441,441),bytes(x for t in product([round(i*255/20) for i in range(21)],repeat=4) for x in t))
open('public/coated.bin','wb').write(ImageCms.profileToProfile(im,p,ImageCms.createProfile('sRGB'),outputMode='RGB',renderingIntent=1).tobytes())
for n in [192,512]:
 im=Image.new('RGB',(512,512),'#191d25')
 for a,c in zip([45,0,-45],['#25c6ed','#ff527a','#ffbf39']):
  l=Image.new('RGBA',im.size)
  ImageDraw.Draw(l).rounded_rectangle((196,85,316,389),24,c)
  im.paste((r:=l.rotate(a,center=(256,327))),mask=r)
 im.resize((n,n)).save(f'public/{n}.png')
