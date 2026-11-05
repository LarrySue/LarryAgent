# -*- coding: utf-8 -*-
"""把 raw-external.json 的外部语料填进各 case 的 high/mid（替换自造条，保留 news 与其余自造）
规则：
- 先填 high（从前到后），再填 mid；每条外部只替换一条自造
- ⛔ 不动 source 以 news: 开头的条目（军事/国际 15 条按老大口径保留）
- 被替换的条目 source 变为 raw-external 里给的 `ext:<媒体名>`，带 capturedAt
"""
import json, glob, os

BASE = os.path.dirname(os.path.abspath(__file__))   # 按脚本位置定位，换机器/换路径可用
ext = json.load(open(f'{BASE}/raw-external.json', encoding='utf-8'))

files = ['corpus-hand-w01-w05.json', 'corpus-hand-w06-w10.json', 'corpus-hand-fei.json']
docs = {}
for f in files:
    docs[f] = json.load(open(f'{BASE}/{f}', encoding='utf-8'))

placed = {}
for f, doc in docs.items():
    for c in doc['cases']:
        qid = c['id']
        if qid not in ext:
            continue
        items = ext[qid]
        idx = 0
        for grp in ('high', 'mid'):
            for i, old in enumerate(c.get(grp, [])):
                if idx >= len(items):
                    break
                if str(old.get('source', '')).startswith('news:'):
                    continue                      # 军事/国际新闻保留
                # ⛔ 只替换「常规」位 —— 换说法/长文/中英混杂/超短句/多主题是语料核心资产，
                #    外部技术文档句子本身是「常规」形态，塞进特殊位会把形态标注变成假话
                if old.get('form') != '常规':
                    continue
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
for qid, n in placed.items():
    print(f'  {qid}: 填入 {n} 条')
    total += n
print(f'合计填入: {total} 条外部语料')
