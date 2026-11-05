# -*- coding: utf-8 -*-
"""把 raw-external*.json 的外部语料填进各 case 的 high/mid（替换自造条，保留 news 与其余自造）

规则：
- 先填 high（从前到后），再填 mid；每条外部只换一条自造
- ⛔ 不动 source 以 news: 开头的条目（军事/国际 15 条按老大口径保留）
- ⛔ 只换「常规」位 —— 换说法/长文/中英混杂/超短句/多主题是核心资产
- ✅ 幂等：已在语料里的外部文本会被跳过（多批次可重复跑，不会错位/重复）
"""
import json, os

BASE = os.path.dirname(os.path.abspath(__file__))   # 按脚本位置定位，换机器/换路径可用

# 多批次合并（第 1 批 2026-11-05 晚，第 2 批 2026-11-06 凌晨）
ext = {}
for fn in ('raw-external.json', 'raw-external-2.json'):
    p = f'{BASE}/{fn}'
    if not os.path.exists(p):
        continue
    d = json.load(open(p, encoding='utf-8'))
    for qid, items in d.items():
        ext.setdefault(qid, []).extend(items)

files = ['corpus-hand-w01-w05.json', 'corpus-hand-w06-w10.json', 'corpus-hand-fei.json']
docs = {}
for f in files:
    docs[f] = json.load(open(f'{BASE}/{f}', encoding='utf-8'))

# 已在语料里的外部文本（幂等的关键：跳过，不重复填）
used = set()
for doc in docs.values():
    for c in doc['cases']:
        for g in ('high', 'mid'):
            for it in c.get(g, []):
                if str(it.get('source', '')).startswith('ext:'):
                    used.add(it['text'])

placed = {}
for f, doc in docs.items():
    for c in doc['cases']:
        qid = c['id']
        if qid not in ext:
            continue
        items = [x for x in ext[qid] if x['text'] not in used]
        idx = 0
        for grp in ('high', 'mid'):
            for i, old in enumerate(c.get(grp, [])):
                if idx >= len(items):
                    break
                if str(old.get('source', '')).startswith(('news:', 'ext:')):
                    continue                      # 军事/国际新闻保留；已外部化跳过
                if old.get('form') != '常规':
                    continue                      # 特殊形态不换
                new = items[idx]
                old['text'] = new['text']
                old['source'] = new['source']
                old['capturedAt'] = new.get('capturedAt', '')
                if new.get('url'):
                    old['url'] = new['url']
                old['form'] = '常规'
                idx += 1
        placed[qid] = idx

for f, doc in docs.items():
    json.dump(doc, open(f'{BASE}/{f}', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

total = 0
for qid, n in sorted(placed.items()):
    if n:
        print(f'  {qid}: 本次填入 {n} 条')
    total += n
print(f'合计本次填入: {total} 条')
