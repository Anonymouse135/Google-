#!/usr/bin/env python3
"""hoja de contacto: python3 tools/hoja.py salida.png columnas ancho archivo..."""
import sys
from PIL import Image
o,c,w,*f=sys.argv[1:];c=int(c);w=int(w);I=[Image.open(x).convert('RGB') for x in f];h=int(w*I[0].height/I[0].width);S=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for i,m in enumerate(I):S.paste(m.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
S.save(o)
