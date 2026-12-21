#!/usr/bin/env python3
"""重新生成八张动图。只需要 Python 3 和 Firefox。
  python3 build.py                     全部重画
  python3 build.py q1-theme q5-taste   只重画指定的
  python3 build.py --still q1-theme out.jpg 0 1.5 3   导出几个时刻拼成一张检查图
卡片、主题和封面直接读 templates/board-themes-30；图表截图读 evidence/t11-chart-styles。
gifenc.js 是 MIT 许可的 GIF 编码器（github.com/mattdesl/gifenc 1.0.3）。"""
import base64,importlib.util,os,shutil,sys,tempfile,time
H=os.path.dirname(os.path.abspath(__file__));R=os.path.abspath(os.path.join(H,"../../../.."));V=os.path.join(R,"templates/board-themes-30/promo-video")
sp=importlib.util.spec_from_file_location("promo",V+"/render.py");promo=importlib.util.module_from_spec(sp);sp.loader.exec_module(promo)
W=tempfile.mkdtemp(prefix="fourq-");P=W+"/page";shutil.copytree(H,P,ignore=shutil.ignore_patterns("*.py","__pycache__"));shutil.copy(V+"/src/board.js",P)
promo.make_data(P+"/data.js")
with open(R+"/evidence/t11-chart-styles/screenshots/feishu-pc-dark.png","rb") as f,open(P+"/data.js","a") as o:o.write("const SHOT='data:image/png;base64,"+base64.b64encode(f.read()).decode()+"';\n")
b=promo.Browser(W,shutil.which("firefox"))
try:
    b.cmd("WebDriver:Navigate",{"url":"file://"+P+"/page.html"});print(b.call("init()"),flush=True);a=sys.argv[1:]
    if a and a[0]=="--still":
        for k in range(0,1):open(a[2],"wb").write(base64.b64decode(b.call("still(arguments[0],arguments[1],640)",[a[1],[float(x) for x in a[3:]]])))
    else:
        for n in a or ["q1-theme","q2-chart-styles","q3-aesthetic-review","q4-how-to-use","q5-taste","q6-agent-traces","q7-rule-files","q8-after-pass"]:
            t=time.time();d=base64.b64decode(b.call("gif(arguments[0])",[n]));open(os.path.join(H,"..",n+".gif"),"wb").write(d);print(n,len(d)//1024,"KB",round(time.time()-t),"s",flush=True)
finally:b.close();shutil.rmtree(W,ignore_errors=True)
