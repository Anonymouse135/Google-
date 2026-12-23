import sys,glob;from PIL import Image,ImageDraw
d,out,c,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);f=sorted(glob.glob(d+'/f*.png'));h=w*9//16;m=Image.new('RGB',(c*w,-(-len(f)//c)*h))
for i,p in enumerate(f):
    im=Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS);ImageDraw.Draw(im).text((4,2),f'{int(p[-9:-4])/24:.2f}',fill='white');m.paste(im,(i%c*w,i//c*h))
m.save(out)
