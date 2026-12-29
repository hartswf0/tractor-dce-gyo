#!/bin/sh
# three separate swarms per design, then a final one that starts from all their survivors
export OUT=${OUT:-./runs}; mkdir -p $OUT; cd "$(dirname "$0")"
for s in 1 2 3;do for d in empty big bench daybed window closet;do echo $d $s;done;done | xargs -P4 -L1 sh -c 'node swarm.cjs $0 $1 160 160'
for d in empty big bench daybed window closet;do echo $d;done | xargs -P4 -I{} sh -c 'FROM=$OUT/{}-1.json,$OUT/{}-2.json,$OUT/{}-3.json node swarm.cjs {} 9 120 160'
