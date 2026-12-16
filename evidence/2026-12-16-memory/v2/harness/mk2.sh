#!/bin/bash
# mk2.sh <轮次>：为第二版重跑生成任务说明
S=${EXP:?先设置 EXP=实验目录}; i=$1; R=$S/runs2/$(printf 'i%02d' $i); rm -rf $R; mkdir -p $R
REQ=$(python3 -I -c "import json;print([x for x in json.load(open('$S/judge/tasks.json')) if x['id']==$i][0]['text'])")
sed "s#__RUN__#$R#g" $S/prompt2.tpl | python3 -I -c "import sys;print(sys.stdin.read().replace('__REQ__',sys.argv[1]))" "$REQ" > $R/prompt.txt; echo $R/prompt.txt
