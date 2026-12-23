import sys;from PIL import Image,ImageDraw
d,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];c=int(sys.argv[5]) if len(sys.argv)>5 else 5;w=int(sys.argv[6]) if len(sys.argv)>6 else 400;h=w*9//16;n=b-a
m=Image.new('RGB',(c*w,-(-n//c)*h))
for i in range(n):
    im=Image.open(f'{d}/f{a+i:05d}.png').convert('RGB').resize((w,h));ImageDraw.Draw(im).text((4,2),f'{a+i} {(a+i)/24:.3f}',fill='white');m.paste(im,(i%c*w,i//c*h))
m.save(out)
