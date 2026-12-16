#!/bin/bash
# judge-ctl.sh <cE|cF> <任务id> —— 对照组：按第 21 轮的团队偏好评判首稿和交付稿，不写记忆
S=${EXP:?先设置 EXP=实验目录}; N=node
R=$S/runs/$1$(printf '%02d' $2); mkdir -p $R/draftcheck/out; cp $R/plan.draft.json $R/draftcheck/plan.json; [ -f $R/out/card.json ] && cp $R/out/card.json $R/draftcheck/out/
D=$($N $S/judge/judge.cjs 21 $2 $R/draftcheck); cp $R/draftcheck/feedback.json $R/draft-feedback.json; F=$($N $S/judge/judge.cjs 21 $2 $R); echo "$1 $2 draft $D"; echo "$1 $2 final $F"
