import sys;from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]];m=Image.new('RGB',(max(i.width for i in I),sum(i.height+6 for i in I)),(255,0,0));y=0
for i in I:m.paste(i,(0,y));y+=i.height+6
m.save(sys.argv[1]);print(m.size)
