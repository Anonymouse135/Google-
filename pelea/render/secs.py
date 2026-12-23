import sys;from PIL import Image,ImageDraw   # dir a b paso cols ancho salida : hoja de contacto con paso
d,a,b,st,c,w,out=sys.argv[1],*map(int,sys.argv[2:7]),sys.argv[7];h=w*9//16;F=list(range(a,b,st));m=Image.new('RGB',(c*w,-(-len(F)//c)*h))
for i,f in enumerate(F):
    im=Image.open(f'{d}/f{f:05d}.png').convert('RGB').resize((w,h),Image.LANCZOS);ImageDraw.Draw(im).text((4,2),f'{f/24:.2f}',fill='white');m.paste(im,(i%c*w,i//c*h))
m.save(out)
