#!/usr/bin/env python3
"""把一张已通过校验的卡片每次改坏一处，看 validate_card.ts 拦不拦得住。
用法：python3 check.py [node 路径]   需要 Node 22 或更新版本，几秒跑完。
卡片用 skill-acceptance-20261221 的验收卡，校验器从 candidates/ 的候选包里解压，不改动任何原文件。"""
import copy,json,os,re,shutil,subprocess,sys,tempfile,zipfile
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,"../..")
E=os.path.join(R,"evidence/skill-acceptance-20261221");NODE=sys.argv[1] if len(sys.argv)>1 else "node"
sw=json.load(open(E+"/cover-v2/swiss-lime.json"));no=json.load(open(E+"/normal/card.json"))
def W(o):
    if isinstance(o,dict):
        yield o
        for v in o.values():yield from W(v)
    elif isinstance(o,list):
        for v in o:yield from W(v)
tag=lambda c,t:[o for o in W(c["body"]) if o.get("tag")==t]
def m_width(c):c["config"]["width_mode"]="fill"
def m_rad(c):tag(c,"column")[0]["corner_radius"]="16px"
def m_space(c):
    o=[x for x in W(c["body"]) if "padding" in x][-1];o["padding"]="13px"
def m_rainbow(c):
    for o in tag(c,"chart"):o["chart_spec"]["color"]=["#FF0000","#00FF00","#0000FF"]
def m_colorstr(c):tag(c,"chart")[0]["chart_spec"]["color"]="#3370FF"
def m_canvas(c):tag(c,"chart")[0]["chart_spec"]["background"]="rgba(255,255,255,0.4)"
def m_alt(c):tag(c,"img")[0]["alt"]["content"]="Swiss Lime"
def m_goal(c):
    x=tag(c,"markdown");x[-1]["content"]="学习目标 240 / 240 分钟"
def m_dup(c):
    x=tag(c,"markdown");
    for o in x[-3:]:o["content"]=x[0]["content"]
def m_order(c):
    r=c["body"]["elements"]
    if len(r)==1:r=r[0]["elements"]
    a=json.dumps(r);r.reverse();assert json.dumps(r)!=a
def m_head(c):c["header"]={"title":{"tag":"plain_text","content":"学习周报"}}
def m_font(c):
    x=tag(c,"markdown")[0];x["content"]="<font color='red'>**本周**</font>"
def m_text(c):
    # 三列不堆叠
    cs=tag(c,"column_set")[0];cs["columns"]=[copy.deepcopy(cs["columns"][0]) for _ in range(3)];cs["flex_mode"]="none"
def m_token(c):
    c["config"]["style"]["color"]["cus-4"]={"light_mode":"rgba(240,240,240,1)","dark_mode":"rgba(240,240,240,1)"}
def m_icon(c):
    o=tag(c,"standard_icon")[0];o["token"]="not_a_real_icon"

CASES=[("（对照）原卡 swiss-lime",sw,None),("（对照）原卡 normal",no,None),
 ("圆角写在不支持的分栏上",sw,m_rad),("内边距写成 13px",sw,m_space),("图表用半透明底色",sw,m_canvas),("三列在手机上不堆叠",sw,m_text),
 ("加了飞书原生标题栏",sw,m_head),("加粗写进颜色标签里",sw,m_font),("图标名不存在",no,m_icon),
 ("宽度改成铺满",sw,m_width),("图表换成红绿蓝",sw,m_rainbow),("图表颜色写成一个字符串",sw,m_colorstr),("主要文字改成浅灰",sw,m_token),
 ("图片说明写成主题名",sw,m_alt),("编造 240/240 的目标",sw,m_goal),("同一句话重复三次",sw,m_dup),("内容顺序整个倒过来",sw,m_order)]
T=tempfile.mkdtemp(prefix="rules-")
def run(a):
    i,(n,c,f)=a;c=copy.deepcopy(c);old=json.dumps(c)
    if f:
        f(c);assert json.dumps(c)!=old,"没有改动："+n
    p="%s/%d.json"%(T,i);json.dump(c,open(p,"w"),ensure_ascii=False)
    r=subprocess.run([NODE,"--experimental-strip-types","--no-warnings",V,p],capture_output=True,text=True)
    o=r.stdout+r.stderr;assert "通过" in o or "keyword=" in o,o[:300]
    return n,r.returncode,"、".join(sorted(set(re.findall(r"keyword=(\S+)",o))))
try:
    with zipfile.ZipFile(R+"/candidates/2026-12-21-create-theme-card/create-theme-card-iterated-20261221.zip") as z:z.extractall(T)
    V=[os.path.join(d,"validate_card.ts") for d,_,f in os.walk(T) if "validate_card.ts" in f][0]
    with ThreadPoolExecutor(2) as p:res=list(p.map(run,enumerate(CASES)))
finally:shutil.rmtree(T,ignore_errors=True)
print("| 改坏的地方 | 脚本拦住了吗 | 命中的规则 |\n| :--- | :--- | :--- |")
for n,c,k in res:print("| %s | %s | %s |"%(n,"拦住" if c else "放行",("`%s`"%k) if k else ""))
print("\n改坏 %d 处，拦住 %d 处，放行 %d 处。"%(len(res)-2,sum(c!=0 for _,c,_ in res[2:]),sum(c==0 for _,c,_ in res[2:])))
