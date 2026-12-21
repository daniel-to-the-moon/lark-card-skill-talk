# 用法：python3 shoot.py jobs.json
# jobs.json 是数组，每项 {"card": card.json, "out": png, "width": 600, "mode": "light_mode"}，或 {"html": 片段, "out": png}。
# 用无头 Firefox 打开 view.html，按 cardview.js 的离线近似画出卡片并截图。不是飞书渲染。
import sys, os, json, base64, shutil, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('r', os.path.join(HERE, '../../../templates/board-themes-30/promo-video/render.py'))
r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
work = os.path.join(HERE, '.work'); os.makedirs(work, exist_ok=True)
jobs = json.load(open(sys.argv[1]))
b = r.Browser(work, os.environ.get('FIREFOX') or shutil.which('firefox') or 'firefox')
try:
    b.cmd('WebDriver:Navigate', {'url': 'file://' + HERE + '/view.html'})
    b.cmd('WebDriver:SetWindowRect', {'width': 1800, 'height': 2400})
    for j in jobs:
        if 'html' in j:
            b.js("const s=document.getElementById('stage');s.innerHTML=arguments[0];", [j['html']])
            b.call("Promise.all([...document.images].map(i=>i.decode()))")
        else:
          card = json.load(open(j['card']))
          b.js("const s=document.getElementById('stage');s.innerHTML='';s.appendChild(CardView.render(arguments[0],arguments[1],arguments[2]));", [card, j.get('mode', 'light_mode'), j.get('width', 600)])
        el = b.cmd('WebDriver:FindElement', {'using': 'css selector', 'value': '#stage'})['value']
        eid = list(el.values())[0]
        png = b.cmd('WebDriver:TakeScreenshot', {'id': eid, 'full': False, 'hash': False})['value']
        open(j['out'], 'wb').write(base64.b64decode(png)); print('wrote', j['out'])
finally:
    b.close()
