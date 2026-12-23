# bash anim/hojas.sh acto t0 t1 pasoCam pasoPose salida
S=/tmp/claude-0/s/595535373187/scratchpad/hj_$1; mkdir -p $S
python3 anim/pv.py $1 $2 $3 $4 $S/a.png cam 7 & python3 anim/pv.py $1 $2 $3 $5 $S/b.png B 12 & python3 anim/pv.py $1 $2 $3 $5 $S/c.png V 12 & wait
python3 - <<P
from PIL import Image
I=[Image.open(f'$S/{x}.png') for x in 'abc'];m=Image.new('RGB',(1900,sum(i.height for i in I)+16),(255,0,0));y=0
for i in I:m.paste(i,(0,y));y+=i.height+8
m.save('$6');print(m.size)
P
