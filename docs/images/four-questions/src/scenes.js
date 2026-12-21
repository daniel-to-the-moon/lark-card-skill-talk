/* 八张动图的画面。每一帧都是时间 t 的纯函数，画在 1200×675 的画布上。 */
'use strict';
const FW=1200,FH=675,CJK='"Noto Sans CJK SC","Nimbus Sans",sans-serif',MONO='"DejaVu Sans Mono","Noto Sans CJK SC",monospace';
const BG='#0B0C10',INK='#F5F5F2',DIM='#8D8F99',LIME='#CBE417',RED='#FF6B57',BLUE='#7CCDF5',LINE='#2A2C35';
const cv=document.getElementById('c'),ctx=cv.getContext('2d',{willReadFrequently:true});
const c01=v=>Math.max(0,Math.min(1,v)),seg=(t,a,b)=>c01((t-a)/(b-a)),out=k=>1-Math.pow(1-k,4),io=k=>k<.5?8*k**4:1-Math.pow(-2*k+2,4)/2,lerp=(a,b,k)=>a+(b-a)*k;
const back=k=>{const c=1.4;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixc=(a,b,k)=>{const p=hx(a),q=hx(b);return 'rgb('+p.map((v,i)=>Math.round(lerp(v,q[i],k))).join(',')+')';};
function rr(x,y,w,h,r,f){ctx.beginPath();ctx.roundRect(x,y,Math.max(0,w),Math.max(0,h),Math.max(0,Math.min(r,w/2,h/2)));if(f){ctx.fillStyle=f;ctx.fill();}}
function T(s,x,y,z,c,o={}){ctx.save();ctx.font=(o.w||700)+' '+z+'px '+(o.f||CJK);ctx.textAlign=o.al||'left';ctx.textBaseline='alphabetic';ctx.fillStyle=c;if(o.a!==undefined)ctx.globalAlpha*=c01(o.a);if(o.a!==0)ctx.fillText(s,x,y);const w=ctx.measureText(s).width;ctx.restore();return w;}
// 逐行滑入、滑出的大标题
function H(lines,x,y,z,t,a,b,c=INK){lines.forEach((s,i)=>{const k=a<0?1:out(seg(t,a+i*.09,a+.6+i*.09)),q=b===undefined?0:seg(t,b,b+.3)**2,by=y+i*z*1.28;if(k<=0||q>=1)return;ctx.save();ctx.beginPath();ctx.rect(x-10,by-z*1.02,FW,z*1.3);ctx.clip();T(s,x,by+(1-k)*z*1.3-q*z*1.3,z,c);ctx.restore();});}
const TH=THEMES.themes,ix=id=>TH.findIndex(t=>t.id===id),img={},boards=[];let shots=[];
const load=s=>new Promise((r,e)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>e(new Error('image'));i.src=s;});
const tiles=[];
async function init(){
  await Promise.all(Object.keys(ART).map(async k=>{img[k]=await load(ART[k]);}));
  const s=await load(SHOT),c=document.createElement('canvas');c.width=s.width;c.height=s.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(s,0,0);
  const col=x.getImageData(42,0,1,s.height).data;let st=-1,rects=[];for(let y=0;y<s.height;y++){const l=col[y*4+2]>200;if(l&&st<0)st=y;if(!l&&st>=0){if(y-st>200)rects.push([st,y-st]);st=-1;}}
  shots=[];for(const [y,h] of rects)shots.push({im:c,y,h}); window.RECTS=rects;
  const p18=shots[17],p20=shots[18];if(p18&&p20)shots.splice(18,0,{im:c,y:p18.y+p18.h+70,h:p20.y-p18.y-p18.h-140,dark:1});
  TH.forEach((t,i)=>{boards[i]=Board.build(CARDS[t.id],t);const q=document.createElement('canvas');q.width=360;q.height=Math.round(boards[i].h*.36);const g=q.getContext('2d');g.scale(.36,.36);Board.paint(g,boards[i],null,0,{img:im});tiles[i]=q;});
  await document.fonts.ready; return {shots:shots.length,rects,bh:boards[0].h};
}
const im=(id,k)=>img[id+'/'+k];
function base(c=BG){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.fillStyle=c;ctx.fillRect(0,0,FW,FH);}
function board(A,B,k,x,y,z){ctx.save();ctx.translate(x,y);ctx.scale(z,z);Board.paint(ctx,boards[A],B===undefined?null:boards[B],k,{img:im,radius:26});ctx.restore();}

/* 1 主题：先改表里的颜色，卡片跟着变 */
const SEQ=['swiss-lime','night-bento','pink-studio','cobalt-syllabus','evergreen-points','tomato-ink','sage-bento','lilac-glass','candy-tiles','bauhaus-toy','swiss-lime'].map(ix);
const SW=[1.5,3.3,5.0,6.5,7.1,7.6,8.1,8.6,9.1,9.8];
const ROWS=[['cus-0','画布','c0'],['cus-1','卡面','c1'],['cus-4','主要文字','c4'],['cus-5','面板','c5'],['cus-7','高亮条','c7'],['cus-8','按钮','c8']];
function s1(t){base();let i=0;while(i<SW.length&&t>=SW[i]+(i<4?.35:.05))i++;const cur=SEQ[i],nx=SEQ[Math.min(i+1,SEQ.length-1)];
  const z=.64,bx=1200-28-640,by=(FH-boards[0].h*z)/2;
  // 颜色表比卡片先动
  let j=0;while(j<SW.length&&t>=SW[j])j++;const e=j?SW[j-1]:-9,from=SEQ[Math.max(0,j-1)],to=SEQ[j],slow=j<=4;
  const st=slow?e+.35:e+.05,k=j?io(seg(t,st,st+(slow?.6:.34))):0;
  board(from,to,k,bx,by,z);ctx.strokeStyle='#34363F';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(bx,by,640,boards[0].h*z,26*z);ctx.stroke();
  T('卡片只记编号，',40,96,48,INK);T('颜色另放一张表。',40,158,48,INK);
  ROWS.forEach((r,n)=>{const y=212+n*58,q=io(seg(t,e+n*(slow?.05:.02),e+.3+n*(slow?.05:.02))),a=TH[from].tokens[r[2]],b=TH[to].tokens[r[2]],hot=j&&slow?Math.sin(Math.PI*seg(t,e+n*.05,e+.9+n*.05)):0;
    ctx.globalAlpha=1;rr(40,y,440,50,12,mixc('#15161C','#262833',hot));rr(52,y+9,32,32,9,mixc(a,b,q));ctx.strokeStyle='#50525C';ctx.lineWidth=1;ctx.stroke();
    T(r[0],100,y+33,20,INK,{f:MONO,w:400});T(r[1],196,y+33,20,DIM,{w:500});
    ctx.save();ctx.beginPath();ctx.rect(340,y+4,136,42);ctx.clip();T(a,464,y+33-q*40,20,INK,{f:MONO,w:400,al:'right',a:1-q});T(b,464,y+73-q*40,20,INK,{f:MONO,w:400,al:'right',a:q});ctx.restore();
    if(slow&&j){const p=seg(t,e+n*.05,e+.6+n*.05);if(p>0&&p<1){const x0=484,x1=bx+6,yy=y+25;ctx.save();ctx.globalAlpha=Math.sin(Math.PI*p);ctx.strokeStyle=LIME;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(lerp(x0,x1,Math.max(0,p-.4)),yy);ctx.lineTo(lerp(x0,x1,p),yy);ctx.stroke();ctx.restore();}}});
  T('30 套主题，共用同一套骨架',40,612,26,LIME);T(TH[to].name,40,646,19,DIM,{w:500});T(String(to+1).padStart(2,'0')+' / 30',480,646,19,DIM,{w:500,al:'right'});
}
/* 2 图表：真机截图墙 */
const D=[18,24,21,34,28,46,38];
const FIELD=[['单根换色','color.range'],['线性渐变','bar.style.fill.gradient'],['虚线描边、背景槽','bar.style.lineDash'],['面积、空心点','area.style.fill'],['阶梯线','line.style.curveType'],['主副标题','title.textStyle'],['参考线','markLine'],['四色环图','pie.style.cornerRadius'],['半圆环','startAngle / endAngle']],PICK=[0,1,2,3,4,7,10,13,14];
function shot(i,x,y,w,h,r,o={}){const s=shots[i];if(!s)return;ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();ctx.fillStyle=s.dark?'#1F1F1F':'#F8F9FE';ctx.fillRect(x,y,w,h);const sw=1150,sh=s.h,q=Math.min(w/sw,h/sh),ww=sw*q,hh=sh*q;ctx.imageSmoothingQuality='high';ctx.drawImage(s.im,40,s.y,sw,sh,x+(w-ww)/2,y+(h-hh)/2,ww,hh);if(o.dim){ctx.fillStyle='rgba(11,12,16,'+o.dim+')';ctx.fillRect(x,y,w,h);}ctx.restore();}
function plain(x,y,w,h){rr(x,y,w,h,22,'#F8F9FE');const n=7,bw=54,st=(w-120)/n;D.forEach((d,i)=>{const cx=x+70+st*(i+.5),hh=d/50*(h-110);ctx.fillStyle='#8B8D96';ctx.fillRect(cx-bw/2,y+h-52-hh,bw,hh);T('一二三四五六日'[i],cx,y+h-20,20,'#6B6D76',{al:'center',w:500});});ctx.fillStyle='#C9CBD3';ctx.fillRect(x+60,y+h-52,w-110,2);}
const NO={5:'没生效',9:'没看到',17:'没看到',19:'没生效'};
function s2(t){base();const X=140,Y=170,W=920,HH=306,g=out(seg(t,6.1,7.2)),t0=1.7,dt=.48;
  H(['只写图表类型，得到的就是这张'],140,112,46,t,-1,1.4);H(['每次只改一个字段，看能变成什么'],140,112,46,t,1.55,5.9);H(['20 项全部发到飞书，截图说了算'],60,82,46,t,6.3);
  const n=Math.floor((t-t0)/dt);
  if(t<6.1){if(n<0)plain(X,Y,W,HH);else{const i=Math.min(n,8),f=out(seg(t,t0+i*dt,t0+i*dt+.3));if(i)shot(PICK[i-1],X,Y,W,HH,22);else plain(X,Y,W,HH);ctx.save();ctx.beginPath();ctx.roundRect(X,Y,W,HH,22);ctx.clip();ctx.beginPath();ctx.rect(X,Y,W*f,HH);ctx.clip();shot(PICK[i],X,Y,W,HH,0);ctx.restore();if(f<1){ctx.fillStyle=LIME;ctx.fillRect(X+W*f-3,Y,5,HH);}}
    const lab=n<0?['普通柱图','"type": "bar"']:FIELD[Math.min(n,8)];T(lab[0],140,540,34,INK);T(lab[1],1060,538,26,LIME,{f:MONO,w:400,al:'right'});
    for(let i=0;i<9;i++)rr(140+i*103.4,584,92,6,3,i<=n?LIME:LINE);
  }else{const cw=260,ch=92,gx=13,gy=10,ox=60,oy=112;const last=14;
    for(let i=0;i<20;i++){const a=i===last?1:out(seg(t,6.35+i*.03,6.95+i*.03));if(a<=0)continue;let x=ox+(i%4)*(cw+gx),y=oy+Math.floor(i/4)*(ch+gy),w=cw,h=ch;if(i===last){x=lerp(X,x,g);y=lerp(Y,y,g);w=lerp(W,w,g);h=lerp(HH,h,g);}
      ctx.save();ctx.globalAlpha=a;const m=NO[i]?out(seg(t,8+Object.keys(NO).indexOf(String(i))*.18,8.35+Object.keys(NO).indexOf(String(i))*.18)):0;shot(i,x,y+(i===last?0:(1-a)*30),w,h,lerp(22,12,i===last?g:1),{dim:m*.72});
      if(m>0){ctx.globalAlpha=m;const s=lerp(1.5,1,back(m));ctx.translate(x+w/2,y+h/2);ctx.scale(s,s);rr(-52,-19,104,38,19,RED);T(NO[i],0,8,21,'#170705',{al:'center'});}ctx.restore();}
    const f=[['16','看到效果',LIME,8.9],['2','没生效',RED,9.05],['2','没看到',RED,9.2]];let x=60;f.forEach(v=>{const k=out(seg(t,v[3],v[3]+.4));T(v[0],x,658,40,v[2],{a:k});const w=v[0].length*25+10;T(v[1],x+w,655,23,INK,{a:k,w:500});x+=w+150;});
    T('飞书电脑端暗色截图',1140,655,19,DIM,{al:'right',w:500,a:seg(t,8.9,9.3)});}
}
/* 示意小卡片：st 里的每一项都是 0→1 的修复进度 */
const WK=[42,35,50,28,61,0,24];
// 海报不变，只把主题名换成和卡片有关的字：旧字上移退场，新字从下方进场
function retitle(x,y,w,h,o){ctx.strokeStyle=o.line;ctx.lineWidth=2.5;if(o.waves)for(let i=0;i<5;i++){ctx.beginPath();for(let a=0;a<=w;a+=4){const b=y+12+i*9+3*Math.sin((a+i*4)/9);a?ctx.lineTo(x+a,b):ctx.moveTo(x+a,b);}ctx.stroke();}else [.4,.62,.72,.55,.35,.22,.28].forEach((v,i)=>{const bx=x+w*.62+i*w*.055;ctx.beginPath();ctx.moveTo(bx,y+h);ctx.lineTo(bx,y+h-v*h);ctx.stroke();});
  [0,1].forEach(i=>{const by=y+h-54+i*37,a=seg(o.fix,i*.08,.45+i*.08),b=seg(o.fix,.4+i*.08,.92+i*.08);ctx.save();ctx.beginPath();ctx.rect(x,by-31,w*.6,39);ctx.clip();if(a<1)T(o.name[i],x+18,by-39*a,34,'#111',{f:'"Nimbus Sans",sans-serif'});if(b>0)T(o.retitle[i],x+18,by+39*(1-b),34,'#111');ctx.restore();});}
function cover(x,y,w,h,r,o){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();ctx.fillStyle=o.fill;ctx.fillRect(x,y,w,h);
  if(o.retitle){retitle(x,y,w,h,o);ctx.restore();return;}
  const k=o.fix;if(k<1&&!o.arcs){ctx.save();ctx.globalAlpha=1-k;ctx.strokeStyle=o.line;ctx.lineWidth=2.5;for(let i=0;i<7;i++){ctx.beginPath();const bx=x+w*.62+i*w*.055;ctx.moveTo(bx,y+h);ctx.lineTo(bx,y+h-[.4,.62,.72,.55,.35,.22,.28][i]*h);ctx.stroke();}T(o.name[0],x+18,y+h-52,34,'#111',{f:'"Nimbus Sans",sans-serif'});T(o.name[1],x+18,y+h-17,34,'#111',{f:'"Nimbus Sans",sans-serif'});ctx.restore();}
  if(k>0){if(o.arcs){const [d,n]=o.arcs;for(let i=0;i<n;i++){const q=out(c01(k*1.8-i/n*.8));if(q<=0)continue;ctx.beginPath();ctx.arc(x+w/2,y+h+4,(18+i*(h*1.25/n))*lerp(.8,1,q),Math.PI,Math.PI*(1+q));ctx.strokeStyle=i<d?o.line:o.mute;ctx.lineWidth=i<d?h*.6/n:h*.22/n;ctx.stroke();}}
    else{const st=(w-50)/7,bw=st*.52;WK.forEach((v,i)=>{const q=back(c01(k*1.7-i*.1)),hh=Math.max(4,v/61*(h-42)*q);rr(x+25+st*(i+.5)-bw/2,y+h-20-hh,bw,hh,Math.min(5,hh/2),i===4?o.line:o.mute);});}}
  ctx.restore();}
function mini(x,y,o){const W=430,s=o.st,P=o.pal;ctx.save();ctx.translate(x,y);if(o.z){ctx.scale(o.z,o.z);}
  rr(0,0,W,560,24,P.bg);const A=(k,f)=>{if(k<=0)return;ctx.save();ctx.globalAlpha*=c01(k);ctx.translate(0,(1-out(c01(k)))*26);f();ctx.restore();};
  A(s.head,()=>{ctx.save();ctx.globalAlpha*=1-s.focus;T('学习时长 240 分钟',24,46,23,P.ink,{w:500});T('本周共学习 240 分钟',24,80,18,P.sub,{w:500});ctx.restore();ctx.save();ctx.globalAlpha*=s.focus;T(o.title[0],24,52,30,P.ink);T(o.title[1],24,84,18,P.sub,{w:500});ctx.restore();});
  A(s.cover,()=>cover(16,104,W-32,150,14,{fill:P.fill,line:P.line,mute:P.mute,fix:s.fix,name:o.name||['Swiss','Lime'],arcs:o.arcs,retitle:o.retitle,waves:o.waves}));
  A(s.panels,()=>{const r=lerp(0,16,s.round);[[16,o.m1],[W/2+5,o.m2]].forEach(([px,m])=>{rr(px,266,W/2-21,110,r,P.panel);T(m[0],px+16,297,17,P.sub,{w:500});T(m[1],px+16,337,34,P.ink);T(m[2],px+16,361,14,P.sub,{w:500});});});
  A(s.chart,()=>{const r=lerp(0,16,s.round);rr(16,388,W-32,156,r,P.panel);
    if(s.goal<1){ctx.save();ctx.globalAlpha*=1-s.goal;T('学习目标',32,424,18,P.sub,{w:500});T('240 / 240',W-32,424,18,P.ink,{al:'right'});rr(32,450,W-64,20,10,P.line);T('100% 已达成',32,508,22,P.ink);ctx.restore();}
    if(s.goal>0){T(o.ct,32,416,17,P.sub,{w:500,a:s.goal});const st=(W-64)/7;(o.cd||WK).forEach((v,i)=>{const mx=Math.max(...(o.cd||WK)),q=out(c01((s.grow===undefined?s.goal:s.grow)*1.6-i*.08)),hh=Math.max(3,v/mx*78*q);rr(32+st*(i+.5)-14,516-hh,28,hh,Math.min(6,hh/2),v===mx?P.line:P.mute);T('一二三四五六日'[i],32+st*(i+.5),536,13,P.sub,{al:'center',w:500,a:q});});}});
  ctx.restore();}
const PL={bg:'#F4F4F2',panel:'#FFFFFF',ink:'#0E0E0E',sub:'#5E5E5A',fill:'#CBE417',line:'#0E0E0E',mute:'#8EA015'},PC={bg:'#EEF1FD',panel:'#FFFFFF',ink:'#14193A',sub:'#565C7E',fill:'#829AEB',line:'#2448D8',mute:'#A9B8F2'};
const WEEK={title:['比上周多学 40 分钟','周五学得最多，课程完成 18 节'],m1:['学习时长','240 分钟','上周 200 分钟'],m2:['课程进度','72%','25 节完成 18 节'],ct:'每天学习分钟数'};
/* 3 审美审判：四关，每关拦下一个真实问题 */
const GATE=[['脚本','79 条硬规则','圆角写在不支持的容器上',.9],['AI 自评','对照 7 个维度','第一眼没有结论，数字重复',3.0],['内容五问','校验通过后再问','没人给过目标，满格是编的',5.1],['真人看截图','飞书里的最终样子','封面写着模板名，和内容无关',7.2]];
function s3(t){base();const fx=GATE.map(g=>io(seg(t,g[3]+1.15,g[3]+1.7))),rs=1-seg(t,11.3,11.6),f=fx.map(v=>v*rs);
  const cx=712,cy=52;mini(cx,cy,Object.assign({retitle:['学习','周报'],pal:PL,st:{head:1,cover:1,panels:1,chart:1,round:f[0],focus:f[1],goal:f[2],fix:f[3]}},WEEK));
  const act=GATE.findIndex((g,i)=>t>=g[3]&&t<g[3]+2.1),end=t>=9.3;
  T(end&&t<11.5?'机器管对错，':'一张卡，',56,104,50,INK);T(end&&t<11.5?'好不好看由人来定。':'要过四关才算好看。',56,168,50,INK);
  const RC=[[8,258,414,294],[8,14,414,84],[8,380,414,172],[8,96,414,166]];
  GATE.forEach((g,i)=>{const y=212+i*104,on=i===act,dn=t>=g[3]+1.4&&rs>.5,k=on?out(seg(t,g[3],g[3]+.35)):0;rr(56,y,560,92,16,on?'#23252F':'#13141A');
    ctx.save();ctx.translate(98,y+46);if(dn){rr(-20,-20,40,40,20,LIME);const q=out(seg(t,g[3]+1.4,g[3]+1.75));ctx.strokeStyle='#0B0C10';ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-9,1);ctx.lineTo(-3,8);if(q>.3)ctx.lineTo(lerp(-3,10,q),lerp(8,-7,q));ctx.stroke();}else{rr(-20,-20,40,40,20,on?RED:'#23252F');T(String(i+1),0,8,22,on?'#170705':DIM,{al:'center'});}ctx.restore();
    T(g[0],136,y+40,26,on||dn?INK:DIM);const hit=seg(t,g[3]+.45,g[3]+.75);T(hit>0&&rs>.5?g[2]:g[1],136,y+72,20,hit>0&&!dn?RED:DIM,{w:500});
    if(on){const p=seg(t,g[3]+.05,g[3]+.5),R=RC[i],a=seg(t,g[3]+.4,g[3]+.6)*(1-seg(t,g[3]+1.25,g[3]+1.6));
      if(p<1){ctx.fillStyle=LIME;ctx.fillRect(cx-14,cy+560*p,458,4);}
      if(a>0){ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=RED;ctx.lineWidth=5;const pd=(1-out(seg(t,g[3]+.4,g[3]+.7)))*22;ctx.beginPath();ctx.roundRect(cx+R[0]-pd,cy+R[1]-pd,R[2]+pd*2,R[3]+pd*2,18);ctx.stroke();ctx.beginPath();ctx.moveTo(616,y+46);ctx.lineTo(664,y+46);ctx.lineTo(664,cy+R[1]+R[3]/2);ctx.lineTo(cx+R[0],cy+R[1]+R[3]/2);ctx.lineWidth=3;ctx.stroke();ctx.restore();}}});
  if(end&&rs>.5){const k=out(seg(t,9.3,9.8));ctx.save();ctx.globalAlpha=k*(1-seg(t,11.1,11.4));ctx.strokeStyle=LIME;ctx.lineWidth=6;ctx.beginPath();ctx.roundRect(cx-10*k,cy-10*k,430+20*k,560+20*k,32);ctx.stroke();ctx.restore();}
}
/* 4 怎么用：说清楚 → 生成 → 看截图 → 写回 */
const SAY=[['给谁看','我自己，每周一早上看'],['第一眼','比上周多学 40 分钟'],['有什么数据','每天分钟数、课程 18/25'],['什么风格','Swiss Lime 配色']];
function s4(t){base();const step=t<3.6?0:t<4.6?1:t<6.9?2:3,W0=['说清楚','生成','看截图','写回去'];
  H(['先把四件事说清楚'],56,100,48,t,-1,3.2);H(['第一版交给它'],56,100,48,t,3.55,4.35);H(['只指出一处不对'],56,100,48,t,4.7,6.65);H(['下一张，开头就对'],56,100,48,t,7);
  const mv=io(seg(t,7.5,8.3));
  SAY.forEach((s,i)=>{const y=140+i*88,a=.35+i*.72,n=Math.floor(seg(t,a,a+.5)*s[1].length+.001),on=t>=a&&t<a+.7;const fade=1-seg(t,6.6,7)*.0;ctx.save();ctx.globalAlpha=fade;rr(56,y,520,76,14,on?'#23252F':'#13141A');T(s[0],76,y+30,18,on?LIME:DIM,{w:500});T(s[1].slice(0,n),76,y+61,25,INK);if(on)ctx.fillStyle=LIME,ctx.fillRect(80+(()=>{ctx.font='700 25px '+CJK;return ctx.measureText(s[1].slice(0,n)).width;})(),y+38,3,28);ctx.restore();
    const p=io(seg(t,a+.45,a+.8));if(p>0&&p<1){ctx.fillStyle=LIME;ctx.beginPath();ctx.arc(lerp(576,700,p),lerp(y+38,120+i*120,p),7,0,7);ctx.fill();}});
  const k=i=>out(seg(t,3.65+i*.14,4.15+i*.14)),fix=io(seg(t,5.75,6.4)),cx=702,cy=40;
  if(t<3.65){ctx.save();ctx.setLineDash([9,9]);ctx.strokeStyle='#3A3C47';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(cx,cy,430,560,24);ctx.stroke();ctx.restore();SAY.forEach((s,i)=>{const p=out(seg(t,.35+i*.72+.75,.35+i*.72+1.1));if(p>0){const b=[[16,20,398,70],[16,104,398,150],[16,266,398,110],[16,388,398,156]][i];rr(cx+b[0],cy+b[1],b[2]*p,b[3],14,'#1B1D25');T(['版式和称呼','结论放最上面','图表和进度','配色与封面'][i],cx+36,cy+b[1]+b[3]/2+8,21,DIM,{w:500,a:p});}});}
  else mini(cx-mv*24,cy+mv*18,Object.assign({retitle:['学习','周报'],z:1-mv*.12,pal:PL,st:{head:k(0),cover:k(1),panels:k(2),chart:k(3),round:1,focus:1,goal:1,grow:k(3),fix}},WEEK));
  if(t>=4.8&&t<7.6){const a=out(seg(t,4.8,5.1))*(1-seg(t,6.5,6.9)),s=back(seg(t,4.8,5.15));ctx.save();ctx.globalAlpha=a;ctx.translate(cx+60,cy+120);ctx.scale(s,s);rr(0,0,330,62,18,RED);T('封面和内容没关系',165,40,26,'#170705',{al:'center'});ctx.restore();}
  if(t>=6.6){const a=out(seg(t,6.6,7.1));ctx.save();ctx.globalAlpha=a;const y=lerp(300,506,a);rr(56,y,520,76,14,LIME);T('记住一条偏好',76,y+30,18,'#4A5300',{w:500});T('海报保留，标题换成卡片内容',76,y+61,25,'#0E0E0E');ctx.restore();}
  if(mv>0)mini(lerp(1230,760,mv),64,{z:.98,pal:PC,waves:1,name:['',''],retitle:['阅读','月报'],title:['本月读完 3 本，还剩 2 本','比上月多读 1 本'],m1:['已读完','3 本','计划 5 本'],m2:['阅读时长','9 小时','上月 7 小时'],ct:'最近七天阅读分钟数',cd:[20,35,15,40,30,55,45],st:{head:1,cover:1,panels:1,chart:1,round:1,focus:1,goal:1,grow:c01(mv*1.2),fix:seg(t,7.8,8.7)}});
  let wx=56;W0.forEach((s,i)=>{const w=T(s,wx,648,21,i===step?LIME:'#6E707B');if(i<3){ctx.fillStyle='#33353F';ctx.fillRect(wx+w+16,640,36,2);}wx+=w+68;});
}
/* 5 收尾：好看没有标准答案 */
const V=[1,25,7,12,19,3,28,16,10,22,5,14,27,8,20,2,17,24,11,29],COL=['#CBE417','#7CCDF5','#FF6B57','#F2A7C3','#F6EB94'];
function s5(t){base();const cw=182,ch=104,gx=12,gy=12,pick=ix('cobalt-syllabus'),z=io(seg(t,5.1,6.2)),rs=io(seg(t,9.2,9.9)),q=z*(1-rs);
  const gh=5*(ch+gy),drift=0,ox=(FW-6*(cw+gx)+gx)/2,oy=14,sc=1;
  ctx.save();ctx.translate(FW/2,0);ctx.scale(sc,sc);ctx.translate(-FW/2,0);
  for(let i=0;i<30;i++){if(i===pick)continue;const x=ox+(i%6)*(cw+gx),y=oy+Math.floor(i/6)*(ch+gy),w=Math.sin(Math.PI*seg(t,.1+(i%6+Math.floor(i/6))*.09,.6+(i%6+Math.floor(i/6))*.09));ctx.globalAlpha=1-q;ctx.save();ctx.beginPath();ctx.roundRect(x,y-w*8,cw,ch,8);ctx.clip();ctx.drawImage(tiles[i],0,0,360,360*ch/cw,x,y-w*8,cw,ch);ctx.restore();}
  ctx.globalAlpha=1;V.forEach((v,n)=>{const a=1.1+n*.11,k=seg(t,a,a+.35),fo=1-seg(t,4.8,5.2);if(k<=0||fo<=0)return;const x=ox+(v%6)*(cw+gx)+cw*(.3+.4*((n*7)%5)/4),y=oy+Math.floor(v/6)*(ch+gy)+ch*(.35+.3*((n*3)%4)/3);ctx.globalAlpha=fo*Math.min(1,k*3);const s=lerp(2.6,1,out(k));ctx.fillStyle='#0B0C10';ctx.beginPath();ctx.arc(x,y,21*s,0,7);ctx.fill();ctx.fillStyle=COL[n%5];ctx.beginPath();ctx.arc(x,y,16*s,0,7);ctx.fill();});
  ctx.restore();ctx.globalAlpha=1;
  { const x0=FW/2+(ox+(pick%6)*(cw+gx)-FW/2)*sc,y0=(oy+Math.floor(pick/6)*(ch+gy))*sc,w0=cw*sc,h0=ch*sc,W1=560,H1=W1*boards[0].h/1000,x=lerp(x0,600,q),y=lerp(y0,(FH-H1)/2,q),w=lerp(w0,W1,q);
    if(q>.004){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,lerp(h0,H1,q),lerp(8,15,q));ctx.clip();board(pick,undefined,0,x,y,w/1000);ctx.restore();}else{ctx.save();ctx.beginPath();ctx.roundRect(x0,y0,w0,h0,8*sc);ctx.clip();ctx.drawImage(tiles[pick],0,0,360,360*ch/cw,x0,y0,w0,h0);ctx.restore();}}
  const y=636;if(t<5||t>9.9){const a=t>9.9?out(seg(t,9.9,10.2)):1-seg(t,4.7,5);T(t<3.4||t>9.9?'20 位设计师评界面，会选同一个吗？':'一致性只有 0.25，满分是 1',FW/2,y,42,t<3.4||t>9.9?INK:LIME,{al:'center',a});if(t<9)T('圆点为示意；数据来自 arXiv 2511.20513',FW/2,663,17,DIM,{al:'center',w:500,a});}
  if(t>=5.6&&t<9.7){H(['好看没有','标准答案。'],56,220,58,t,5.7,9.2);H(['但你可以教会 AI','你的那一份。'],56,420,50,t,6.7,9.2,LIME);}
}
/* 6 延伸：四个 AI 的行动轨迹。步骤取自 T10 的 night-bento 记录，间距只表示先后，不表示时长 */
const RUN=[
  {n:'Claude',c:'#F2A77C',v:['ok'],fix:'柱子在深底上看不清，换成亮蓝'},
  {n:'GPT',c:'#9BE3B4',v:['no','no','ok'],fix:null},
  {n:'Grok',c:'#7CCDF5',v:['ok'],fix:'没有目标，删掉 240/240 满格'},
  {n:'Muse',c:'#F2A7C3',v:['no','ok'],fix:'图表底色和面板对不上，改成一致'}];
function s6(t){base();const X0=170,XL=560,Y0=196,LH=94,rs=1-seg(t,12.1,12.4);
  H(['同一道题，四个 AI 各走各的路'],50,92,46,t,-1,3.9);H(['真正改好内容，是在校验通过之后'],50,92,46,t,4.2,8);H(['可是没有一个换掉封面上的模板名'],50,92,46,t,8.3,12.1);
  T('写首稿',X0,158,19,DIM,{w:500});T('跑校验',300,158,19,DIM,{w:500});T('通过之后又改了什么',XL+34,158,19,t>4.2&&t<8?LIME:DIM,{w:500});
  const g=out(seg(t,4.1,4.9))*rs;ctx.fillStyle=mixc('#2A2C35',LIME,g);ctx.fillRect(XL-1,176,3,398);if(g>0){ctx.save();ctx.globalAlpha=g*.07*(1-seg(t,8,8.6)*.6);ctx.fillStyle=LIME;ctx.fillRect(XL+2,176,FW-XL-52,398);ctx.restore();}
  RUN.forEach((r,i)=>{const y=Y0+i*LH+34,d=i*.12,al=rs;ctx.save();ctx.globalAlpha=al;T(r.n,50,y+9,27,r.c);
    ctx.fillStyle='#23252F';ctx.fillRect(X0,y-2,XL-X0,4);
    const steps=[X0+26,...r.v.map((_,k)=>316+k*92)],end=r.v.length-1;let head=X0;const at=k=>.5+d+k*.75;
    steps.forEach((x,k)=>{const q=io(seg(t,at(k)-.4,at(k)));if(q>0)head=lerp(k?steps[k-1]:X0,x,q);});const toL=io(seg(t,at(steps.length-1)+.25,at(steps.length-1)+.7));if(toL>0)head=lerp(steps[steps.length-1],XL,toL);
    ctx.fillStyle=r.c;ctx.fillRect(X0,y-2,head-X0,4);
    steps.forEach((x,k)=>{const q=seg(t,at(k)-.05,at(k)+.3);if(q<=0)return;const z=back(q),v=k?r.v[k-1]:null;ctx.save();ctx.translate(x,y);ctx.scale(z,z);if(!v){rr(-15,-19,30,38,6,INK);ctx.fillStyle='#9A9CA6';ctx.fillRect(-8,-10,16,3);ctx.fillRect(-8,-3,16,3);ctx.fillRect(-8,4,10,3);}
      else{rr(-20,-20,40,40,20,v==='ok'?LIME:RED);ctx.strokeStyle='#0B0C10';ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();if(v==='ok'){ctx.moveTo(-9,1);ctx.lineTo(-3,8);ctx.lineTo(10,-7);}else{ctx.moveTo(-7,-7);ctx.lineTo(7,7);ctx.moveTo(7,-7);ctx.lineTo(-7,7);}ctx.stroke();}ctx.restore();});
    const a=4.6+i*.55,k=out(seg(t,a,a+.5));if(k>0){ctx.save();ctx.globalAlpha=al*k;const w=430;if(r.fix){rr(XL+24+(1-k)*40,y-30,w,60,14,'#23252F');rr(XL+24+(1-k)*40,y-30,6,60,3,r.c);T(r.fix,XL+48+(1-k)*40,y+9,24,INK,{w:700});}else T('没有再改，直接交付',XL+48+(1-k)*40,y+9,24,DIM,{w:500});ctx.restore();}
    const e=out(seg(t,8.5+i*.12,9+i*.12));if(e>0){ctx.save();ctx.globalAlpha=al*e;const X=1026;rr(X,y-30,124,60,8,'#F6EB94');ctx.save();ctx.beginPath();ctx.roundRect(X,y-30,124,60,8);ctx.clip();ctx.strokeStyle='#7CCDF5';ctx.lineWidth=2;for(let j=0;j<6;j++){ctx.beginPath();ctx.arc(X+124,y+30,12+j*10,0,7);ctx.stroke();}ctx.restore();T('Night',X+9,y+2,20,'#111',{f:'"Nimbus Sans",sans-serif'});T('Bento',X+9,y+22,20,'#111',{f:'"Nimbus Sans",sans-serif'});
      const z=out(seg(t,9.5,9.9));if(z>0){ctx.globalAlpha=al*z;ctx.strokeStyle=RED;ctx.lineWidth=4;const pd=4+(1-z)*16;ctx.beginPath();ctx.roundRect(X-pd,y-30-pd,124+pd*2,60+pd*2,12);ctx.stroke();}ctx.restore();}
    ctx.restore();});
  const q=seg(t,9.9,10.3)*rs;T(t<9.9?'步骤取自 night-bento 轨迹，只表示先后，不表示时长':'最后是人看飞书截图时发现的',50,628,t<9.9?20:32,t<9.9?DIM:RED,{w:t<9.9?500:700,a:t<9.9?1:q});
}
/* 7 哪些文件决定外观：同一份数据，七类文件依次起作用。示意卡，配色和规则取自仓库 */
const LAY=[['写什么','content.md','结论提前，删掉没依据的目标',1.0],['怎么排','SKILL.md','分两栏，标题最大，间距统一',2.5],['穿什么','themes.json','套上颜色和圆角',4.0],['怎么画','chart.md','一行数字变成柱状图',5.3],['配什么图','make_cover.mjs','海报写上卡片自己的标题',6.6],['你的偏好','notes.md','记得你喜欢奶黄色',7.9],['查一遍','validate_card.ts','不画任何东西，只决定能不能交',9.2]];
function s7(t){base();const D7=12.6,rs=1-seg(t,12.1,12.45),k=LAY.map(l=>io(seg(t,l[3]+.25,l[3]+.95))*rs),[a,b,c,d,e,f]=k,act=LAY.findIndex((l,i)=>t>=l[3]&&t<(i<6?LAY[i+1][3]:11.2));
  H(['数据没变，','卡片怎么变好看了？'],50,88,42,t,-1,8.9);H(['前六类决定长什么样，','最后一类只负责拦。'],50,88,42,t,9.15,12.1);
  LAY.forEach((l,i)=>{const y=186+i*64,on=i===act,dn=k[i]>.5;rr(50,y,570,56,12,on?'#262833':'#13141A');if(on)rr(50,y,6,56,3,i===6?BLUE:LIME);
    T(l[0],74,y+37,24,on||dn?INK:DIM);T(on?l[2]:l[1],602,y+36,on?20:19,on?(i===6?BLUE:LIME):DIM,on?{w:500,al:'right'}:{f:MONO,w:400,al:'right'});});
  const X=706,Y=40,W=440,HH=596,ink=mixc('#33343A','#0E0E0E',c),sub=mixc('#33343A','#5E5E5A',b),pn=mixc('#FFFFFF','#FFFFFF',c),fill=mixc('#CBE417','#F5DC69',f),r=lerp(0,16,c),L=(p,q,z)=>lerp(p,q,z);
  rr(X,Y,W,HH,lerp(6,24,c),mixc('#FFFFFF','#F4F4F2',c));ctx.save();ctx.translate(X,Y);
  // 结论：先出现在最前，再放大
  T('比上周多学 40 分钟',24,L(44,56,b),L(19,32,b),ink,{a:a,w:b>.5?700:500});
  // 重复的说法和编造的目标被删掉
  const go=1-a;if(go>0){[['学习时长 240 分钟',44],['本周共学习 240 分钟',84],['学习目标 240 / 240',124]].forEach(([s,y],i)=>{T(s,24,y,19,'#33343A',{a:go,w:500});if(i&&a>0){ctx.save();ctx.globalAlpha=Math.min(1,go*2);ctx.fillStyle=RED;ctx.fillRect(22,y-8,210*Math.min(1,a*2.5),3);ctx.restore();}});}
  const cvh=e*140,py=L(66,104,b)+cvh+e*14;
  if(e>0){ctx.save();ctx.globalAlpha=Math.min(1,e*2);ctx.beginPath();ctx.roundRect(16,104,W-32,cvh,r);ctx.clip();ctx.fillStyle=fill;ctx.fillRect(16,104,W-32,cvh);retitle(16,104+cvh-140,W-32,140,{fill,line:'#0E0E0E',name:['',''],retitle:['学习','周报'],fix:e});ctx.restore();}
  // 两块数据：竖排文字变成两栏
  [['学习时长','240 分钟','上周 200 分钟'],['课程进度','72%','25 节完成 18 节']].forEach((m,i)=>{const x=L(16,i?W/2+5:16,b),y=L(py+i*96+(1-a)*78,py,b),w=L(W-32,W/2-21,b);if(b>0){ctx.save();ctx.globalAlpha=b;rr(x,y,w,112,r,pn);if(c<1){ctx.globalAlpha=b*(1-c);ctx.strokeStyle='#D0D1D6';ctx.lineWidth=1.5;ctx.stroke();}ctx.restore();}
    const ix=x+L(8,16,b);T(m[0],ix,y+L(20,31,b),L(19,17,b),sub,{w:500});T(m[1],ix,y+L(48,72,b),L(19,34,b),ink,{w:b>.5?700:500});T(m[2],ix,y+L(76,98,b),L(19,15,b),sub,{w:500});});
  // 每天的分钟数：一行字变成图
  const cy=L(py+(1-a)*78+212,py+124,b),ch=L(150,176,d);if(b>0){ctx.save();ctx.globalAlpha=b;rr(16,cy,W-32,L(84,ch,d),r,pn);if(c<1){ctx.globalAlpha=b*(1-c);ctx.strokeStyle='#D0D1D6';ctx.lineWidth=1.5;ctx.stroke();}ctx.restore();}
  T('每天学习分钟数',L(24,32,b),cy+L(20,31,b),L(19,17,b),sub,{w:500});T('42、35、50、28、61、0、24',L(24,32,b),cy+L(48,62,b),19,ink,{w:500,a:1-d*2});
  if(d>0){const st=(W-64)/7;WK.forEach((v,i)=>{const q=out(c01(d*1.6-i*.08)),h=Math.max(3,v/61*92*q);rr(32+st*(i+.5)-14,cy+146-h,28,h,Math.min(6,h/2),i===4?'#0E0E0E':fill);T('一二三四五六日'[i],32+st*(i+.5),cy+167,14,sub,{al:'center',w:500,a:d});});}
  ctx.restore();
  // 检查：只扫过，不改画面
  const p=seg(t,9.3,10.5);if(p>0&&p<1){ctx.fillStyle=BLUE;ctx.fillRect(X-14,Y+HH*p,W+28,4);ctx.save();ctx.globalAlpha=.1;ctx.fillRect(X,Y,W,HH*p);ctx.restore();}
  const z=out(seg(t,10.5,10.9))*rs;if(z>0){ctx.save();ctx.globalAlpha=z;ctx.translate(X+W-14,Y+14);const s=back(z);ctx.scale(s,s);rr(-26,-26,52,52,26,BLUE);ctx.strokeStyle='#0B0C10';ctx.lineWidth=6;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-11,1);ctx.lineTo(-3,10);ctx.lineTo(12,-9);ctx.stroke();ctx.restore();}
}
/* 8 通过之后：一张太满，一张太空；再读一遍，删掉编造的目标。文字取自 evidence/t10-theme-cards 的三张卡，版面是示意 */
function tick(x,y,k,c=LIME,r=24){if(k<=0)return;ctx.save();ctx.globalAlpha*=c01(k);ctx.translate(x,y);const s=back(c01(k))*r/24;ctx.scale(s,s);rr(-24,-24,48,48,24,c);ctx.strokeStyle='#0B0C10';ctx.lineWidth=6;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-10,1);ctx.lineTo(-3,9);ctx.lineTo(11,-8);ctx.stroke();ctx.restore();}
function s8(t){base();const A=1-seg(t,6.7,7.0)+seg(t,13.0,13.3),B=seg(t,7.0,7.4)*(1-seg(t,12.7,13.0));
  H(['两张卡，校验都通过了'],50,92,46,t,-1,1.7);H(['可是一张太满，一张太空'],50,92,46,t,1.9,6.6);H(['Grok 的另一张卡，通过后又读了一遍'],50,92,46,t,7.0,10.4);H(['编出来的目标，删掉'],50,92,46,t,10.6,12.7);
  if(t>13)H(['两张卡，校验都通过了'],50,92,46,t,13.0);
  if(A>0){ctx.save();ctx.globalAlpha=A;const n=i=>t>13?0:out(seg(t,2.2+i*.35,2.5+i*.35)),X=50,Y=136,W=620,HH=432;
    // 把 240 单独画出来，方便逐个圈
    const N=(a,b,c,x,y,z,col,i,w=700)=>{const p=a?T(a,x,y,z,col,{w}):0,q=T(b,x+p,y,z,col,{w});if(c)T(c,x+p+q,y,z,col,{w});const k=n(i);if(k>0){ctx.save();ctx.globalAlpha*=k;const g=5+(1-k)*14;ctx.strokeStyle=RED;ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x+p-g,y-z*.86-g,q+g*2,z+g*2,9);ctx.stroke();ctx.restore();}};
    rr(X,Y,W,HH,22,'#2A53DD');const cw=190,cx=i=>X+13+i*(cw+12),P=(i,y,h,c='#FFFFFF')=>rr(cx(i),Y+y,cw,h,12,c),I='#101A3D',S='#5B6785';
    P(0,13,122);T('本周结论',cx(0)+13,Y+38,14,S,{w:500});N('本周学习 ','240',' 分钟，',cx(0)+13,Y+72,18,I,0);T('比上周多 20%。',cx(0)+13,Y+102,18,I);
    P(0,145,112);T('本周练习 20 题',cx(0)+13,Y+171,15,I);[['答对 16 题','80%'],['错题 4 道','20%']].forEach((r,i)=>{T(r[0],cx(0)+13,Y+203+i*30,15,S,{w:500});T(r[1],cx(0)+177,Y+203+i*30,15,I,{al:'right'});});
    P(0,267,152);T('学习时长',cx(0)+13,Y+293,15,I);T('本周',cx(0)+13,Y+324,15,S,{w:500});N('','240',' 分钟',cx(0)+106,Y+324,16,I,1);rr(cx(0)+13,Y+335,164,8,4,'#2A53DD');T('上周',cx(0)+13,Y+376,15,S,{w:500});T('200 分钟',cx(0)+106,Y+376,16,I);rr(cx(0)+13,Y+387,164,8,4,'#D5DDF6');rr(cx(0)+13,Y+387,137,8,4,'#2A53DD');
    P(1,13,122);T('本周数据',cx(1)+13,Y+38,14,S,{w:500});T('时长',cx(1)+13,Y+74,15,S,{w:500});N('','240',' 分钟',cx(1)+58,Y+74,16,I,2);T('+20%',cx(1)+180,Y+74,13,S,{al:'right'});T('课程',cx(1)+13,Y+108,15,S,{w:500});T('18 / 25 节',cx(1)+58,Y+108,16,I);T('72%',cx(1)+180,Y+108,13,S,{al:'right'});
    P(1,145,152);T('每日学习',cx(1)+13,Y+171,15,I);[['周一至周三','127 分钟'],['周四至周日','113 分钟'],['周五最高','61 分钟']].forEach((r,i)=>{T(r[0],cx(1)+13,Y+205+i*34,14,S,{w:500});T(r[1],cx(1)+178,Y+205+i*34,14,I,{al:'right'});});
    P(1,307,112,'#FFF3C4');T('“',cx(1)+12,Y+345,34,I);N('本周 ','240',' 分钟，',cx(1)+13,Y+366,17,I,3);T('比上周多 40 分钟。',cx(1)+13,Y+396,17,I);
    P(2,13,152,'#101A3D');T('本周学习',cx(2)+13,Y+40,14,'#B9C3E6',{w:500});N('','240','',cx(2)+13,Y+94,46,'#FFFFFF',4);T('比上周多 40 分钟',cx(2)+13,Y+126,14,'#B9C3E6',{w:500});rr(cx(2)+13,Y+140,164,8,4,'#FFFFFF');
    P(2,175,98);T('课程',cx(2)+13,Y+201,15,I);[['25','共'],['18','完成'],['7','还剩']].forEach((r,i)=>{T(r[0],cx(2)+13+i*60,Y+236,23,I);T(r[1],cx(2)+13+i*60,Y+258,13,S,{w:500});});
    P(2,283,136);T('每日分钟',cx(2)+13,Y+308,15,I);WK.forEach((v,i)=>{const h=Math.max(3,v/61*70);rr(cx(2)+15+i*23.6,Y+405-h,16,h,4,i===4?'#2A53DD':'#B9C8F5');});
    // GPT 的 night-bento：每日趋势只剩文字
    const x=730,w=420;rr(x,Y,w,HH,22,'#0C0C0F');ctx.strokeStyle='#3B3D47';ctx.lineWidth=2;ctx.stroke();const Q='#17171C',J='#F4F4F6',G='#A3A4AE',e=t>13?0:out(seg(t,4.4,4.8));
    T('本周学习 240 分钟，',x+20,Y+44,21,J);T('比上周多 40 分钟（+20%）。',x+20,Y+76,21,J);
    [['本周学习','240 分钟'],['课程进度','18 / 25 节'],['本周练习','16 / 20 题']].forEach((r,i)=>{const px=x+16+i*131;rr(px,Y+98,126,78,10,Q);T(r[0],px+11,Y+125,14,G,{w:500});T(r[1],px+11,Y+156,19,J);});
    rr(x+16,Y+188,w-32,138,12,Q);T('周一至周日学习时长（分钟）',x+30,Y+214,15,G,{w:500});T('周一 42　周二 35　周三 50　周四 28',x+30,Y+247,18,J,{w:500});T('周五 61　周六 0　周日 24',x+30,Y+276,18,J,{w:500});
    if(e>0){ctx.save();ctx.globalAlpha*=e;const g=(1-e)*14;ctx.strokeStyle=RED;ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x+22-g,Y+224-g,w-44+g*2,64+g*2,10);ctx.stroke();T('模板里，这里是柱状图',x+30,Y+314,16,RED,{w:500});ctx.restore();}
    rr(x+16,Y+338,w-32,80,12,Q);T('下周要做',x+30,Y+363,14,G,{w:500});T('复习错题 4 道 · 完成第 19～21 节',x+30,Y+396,18,J,{w:500});
    const v=t>13?1:out(seg(t,.2,.6));tick(X+W-6,Y+6,v);tick(x+w-6,Y+6,v);
    const c=t>13?0:Math.min(5,Math.floor((t-2.2)/.35)+1),l=t>13?0:out(seg(t,2.2,2.6));
    T('Grok · 191 个组件',X,618,25,INK,{a:1-l});T('GPT · 38 个组件',x,618,25,INK,{a:1-e});
    if(l>0)T('太满：同一个 240 写了 '+Math.max(1,c)+' 次',X,620,29,RED,{a:l});if(e>0)T('太空：趋势图变成了几行字',x,620,29,RED,{a:e});
    ctx.restore();}
  if(B>0){ctx.save();ctx.globalAlpha=B;const X=50,Y=150,W=590,d=io(seg(t,10.6,11.4)),hh=lerp(340,286,d);
    rr(X,Y,W,hh,24,'#17171C');ctx.strokeStyle='#3B3D47';ctx.lineWidth=2;ctx.stroke();T('本周学习时长',X+34,Y+54,24,'#A3A4AE',{w:500});const nw=T('240',X+34,Y+162,104,'#F4F4F6');T('分钟',X+34+nw+16,Y+160,30,'#F4F4F6');T('上周 200 分钟 · 多 40 分钟 · +20%',X+34,Y+222,24,'#A3A4AE',{w:500});
    const g=out(seg(t,7.9,8.3)),q=1-d;if(q>0){ctx.save();ctx.globalAlpha*=q;rr(X+34,Y+264,(W-68),20,10,'#34343E');rr(X+34,Y+264,(W-68)*(1-d),20,10,'#F6EB94');if(g>0){ctx.save();ctx.globalAlpha*=g;ctx.strokeStyle=RED;ctx.lineWidth=4;const p=9+(1-g)*14;ctx.beginPath();ctx.roundRect(X+34-p,Y+264-p,W-68+p*2,20+p*2,18);ctx.stroke();T('进度条是满的，等于说「240 / 240」',X+34,Y+323,21,RED);ctx.restore();}ctx.restore();}
    T('提示词里给过什么？',700,190,27,INK,{a:seg(t,8.6,8.9)});[['本周学习','240 分钟',1],['上周学习','200 分钟',1],['学习目标','没给过',0]].forEach((r,i)=>{const k=out(seg(t,8.8+i*.4,9.2+i*.4));if(k<=0)return;const y=216+i*92;ctx.save();ctx.globalAlpha*=k;ctx.translate((1-k)*36,0);rr(700,y,450,78,14,r[2]?'#1A1B22':'#331A18');T(r[0],726,y+48,25,INK,{w:500});T(r[1],1124,y+48,25,r[2]?LIME:RED,{al:'right'});ctx.restore();});
    const z=seg(t,11.3,11.7);T('再校验一次，仍然通过',106,618,29,LIME,{a:z});tick(72,608,z,LIME,20);T('没人定过目标，进度条就没有依据',50,618,29,INK,{a:Math.min(seg(t,9.8,10.1),1-seg(t,10.9,11.2))});
    ctx.restore();}
}
const SCENES={'q1-theme':[s1,11.2],'q2-chart-styles':[s2,11.2],'q3-aesthetic-review':[s3,11.8],'q4-how-to-use':[t=>s4((t+9.2)%11),11],'q5-taste':[s5,10.6],'q6-agent-traces':[t=>s6((t+7.2)%12.6),12.6],'q7-rule-files':[t=>s7((t+10.95)%12.6),12.6],'q8-after-pass':[t=>s8((t+5.6)%13.4),13.4]};
const DEL=7; // 每帧 0.07 秒
async function still(name,times,w){const h=Math.round(w*FH/FW),c=document.createElement('canvas'),n=times.length;c.width=w*3;c.height=h*Math.ceil(n/3);const x=c.getContext('2d');times.forEach((t,i)=>{SCENES[name][0](t);x.drawImage(cv,(i%3)*w,Math.floor(i/3)*h,w,h);});return c.toDataURL('image/jpeg',.9).split(',')[1];}
async function gif(name){const [f,dur]=SCENES[name],n=Math.round(dur*100/DEL),S=[];
  for(let i=0;i<18;i++){f(dur*(i+.5)/18);const d=ctx.getImageData(0,0,FW,FH).data;for(let p=0;p<d.length;p+=4*7)S.push(d[p],d[p+1],d[p+2],255);}
  const pal=G.quantize(new Uint8ClampedArray(S),255,{format:'rgb565'});pal.push([0,0,0]);const TR=pal.length-1,use=pal.slice(0,TR),e=G.GIFEncoder();let prev=null;
  for(let i=0;i<n;i++){f(i*DEL/100);const d=ctx.getImageData(0,0,FW,FH).data,ix=G.applyPalette(d,use,'rgb565');let o=ix;if(prev){o=new Uint8Array(ix.length);for(let p=0;p<ix.length;p++)o[p]=ix[p]===prev[p]?TR:ix[p];}
    e.writeFrame(o,FW,FH,i?{delay:DEL*10,transparent:true,transparentIndex:TR,dispose:1}:{palette:pal,delay:DEL*10,repeat:0,dispose:1});prev=ix;if(i%20===19)await new Promise(r=>setTimeout(r));}
  e.finish();const b=e.bytes();let s='';for(let p=0;p<b.length;p+=32768)s+=String.fromCharCode.apply(null,b.subarray(p,p+32768));return btoa(s);}
