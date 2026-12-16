#!/bin/bash
# post2.sh <轮次>：评判第二版重跑的首稿和交付稿（记忆由 replay2.py 统一更新）
S=${EXP:?先设置 EXP=实验目录}; N=node; i=$1; R=$S/runs2/$(printf 'i%02d' $i)
mkdir -p $R/draftcheck/out; cp $R/plan.draft.json $R/draftcheck/plan.json; [ -f $R/out/card.json ] && cp $R/out/card.json $R/draftcheck/out/
echo "draft $($N $S/judge/judge.cjs $i $i $R/draftcheck)"; cp $R/draftcheck/feedback.json $R/draft-feedback.json; echo "final $($N $S/judge/judge.cjs $i $i $R)"
