# bash anim/todos.sh a1 a2 ... : corre los actos en paralelo
for a in "$@"; do echo $a; done | xargs -P4 -I{} sh -c 'timeout 170 python3 anim/{}.py > out/{}.log 2>&1 || tail -3 out/{}.log'
for a in "$@"; do grep -E "resto|contactos|desliz" out/$a.log | cut -c1-260; done
