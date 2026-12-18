# 给「学习手记」主题看板加人员组件和数字角标，并把卡片名称改成「组件看板」：
# 1. 「课程完成度」标题行右上角：只显示头像的 person_list（三人）
# 2. 「最近练习」两个科目小格：标题正下方各放一个只显示头像的 person
# 3. 「新增笔记」后面的灰色 text_tag 改成圆形数字角标：实心圆圈数字字符，颜色用主题强调色 cus-11
# 4. 标题、页脚和会话列表摘要里的「学习手记」改成「组件看板」
# 人员 ID 写成占位符 BIND_REQUIRED_member_1..3，发送前换成真实 ID（见 docs/study-notes-themes.md）。
# 输入是加人员组件之前的看板 JSON（本仓库提交 f3bd5eb 里的 <主题>.board.card.json）。
# 用法：python3 add_people.py <board.json> <out.json>
import json, sys

src, out = sys.argv[1], sys.argv[2]
c = json.load(open(src))
M = ['BIND_REQUIRED_member_1', 'BIND_REQUIRED_member_2', 'BIND_REQUIRED_member_3']

main = c['body']['elements'][0]['elements'][1]
left, mid, right = (col['elements'] for col in main['columns'])

def column(elements, width, **kw):
    d = {'tag': 'column', 'width': width, 'padding': '0px 0px 0px 0px', 'vertical_align': 'center', 'elements': elements}
    if width == 'weighted': d['weight'] = 1
    d.update(kw)
    return d

# 1. 课程完成度：右上角头像。超过两列的分栏校验器要求 stretch（手机上会拆行），所以图标和标题收进一列
prog = next(e for e in right if e.get('element_id') == 'progress')
head = prog['elements'][0]
assert head['tag'] == 'column_set' and len(head['columns']) == 2
inner = {'tag': 'column_set', 'flex_mode': 'none', 'horizontal_spacing': head.get('horizontal_spacing', '8px'),
         'columns': head['columns']}
head['columns'] = [column([inner], 'weighted'), column([{
    'tag': 'person_list', 'element_id': 'progress_people', 'persons': [{'id': m} for m in M],
    'show_avatar': True, 'show_name': False, 'size': 'extra_small', 'style': 'normal'}], '72px', horizontal_align='right')]

# 2. 最近练习：每个科目小格，标题正下方放一个只显示头像的人员组件（不带姓名，不加底座容器）
recent = next(e for e in left if e.get('element_id') == 'recent')
tiles = recent['elements'][1]['columns']
for i, (tile, uid) in enumerate(zip(tiles, M[1:])):
    tile['elements'].insert(1, {'tag': 'person', 'element_id': f'recent_person_{i}', 'user_id': uid,
                                'show_avatar': True, 'show_name': False, 'size': 'small', 'style': 'normal'})

# 3. 新增笔记：圆形数字角标
notes = next(e for e in mid if e.get('element_id') == 'notes')
hcol = notes['elements'][0]['columns'][0]
title = hcol['elements'][0]
assert '<text_tag' in title['content']
count = title['content'].split('>')[-2].split('<')[0]          # 标签里的数字
title = dict(title, content="**<font color='cus-4'>新增笔记</font>**")
# 用容器画圆形角标会多一层 interactive_container 嵌套，飞书报 container exceeds the maximum number of occurrences；
# 改用实心圆圈数字字符（❶–⓴），颜色用主题强调色 cus-11，放在标题后面一个自适应宽度的列里
CIRCLED = {n: chr(0x2775 + n) for n in range(1, 11)}
CIRCLED.update({n: chr(0x24EB + n - 11) for n in range(11, 21)})
glyph = CIRCLED[int(count)]
badge = {'tag': 'markdown', 'element_id': 'notes_badge', 'text_size': 'heading', 'text_align': 'left',
         'content': f"<font color='cus-11'>{glyph}</font>"}
hcol['elements'][0] = {'tag': 'column_set', 'flex_mode': 'none', 'horizontal_spacing': '8px',
                       'columns': [column([title], 'auto'), column([badge], 'auto')]}

# 4. 卡片名称统一叫「组件看板」：标题、页脚和会话列表里的摘要（主题名仍以灰字跟在标题后）
c = json.loads(json.dumps(c, ensure_ascii=False).replace('学习手记', '组件看板'))
json.dump(c, open(out, 'w'), ensure_ascii=False, indent=1)
print(out, 'badge', count)
