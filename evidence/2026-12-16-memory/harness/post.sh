#!/bin/bash
# post.sh <轮次> <任务id> [nomem]  —— 评判首稿和交付稿，记入记忆（nomem 时不写记忆）
S=${EXP:?先设置 EXP=实验目录}; N=node
i=$1; t=$2; R=$S/runs/$(printf 'i%02d' $i)${3:+-$3}
mkdir -p $R/draftcheck && cp $R/plan.draft.json $R/draftcheck/plan.json 2>/dev/null; mkdir -p $R/draftcheck/out; [ -f $R/out/card.json ] && cp $R/out/card.json $R/draftcheck/out/
D=$($N $S/judge/judge.cjs $i $t $R/draftcheck); cp $R/draftcheck/feedback.json $R/draft-feedback.json; F=$($N $S/judge/judge.cjs $i $t $R)
echo "draft $D"; echo "final $F"
if [ -z "$3" ]; then $N $S/skill/scripts/remember.cjs $i $R; mkdir -p $S/snap/$(printf 'i%02d' $i); cp $S/skill/memory/* $S/snap/$(printf 'i%02d' $i)/; fi
