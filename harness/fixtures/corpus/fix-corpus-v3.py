# -*- coding: utf-8 -*-
"""p02c v3：noise 层 news 整批换 neutral（按 WB 复验建议 §4）
- high/mid 层的 news（军事/国际 15 条，老大要留）不动
- noise 层所有 source=news:* → neutral:百科选段，capturedAt 一并移除（不再是时效素材）
"""
import json, shutil, os

# 2026-11-05 23:1x WB 搬入仓库后改：原本写死 `D:/AI Work/larryagent-probe-p02c`。
BASE = os.path.dirname(os.path.abspath(__file__))
corpus = json.load(open(f'{BASE}/corpus.json', encoding='utf-8'))
ann_doc = json.load(open(f'{BASE}/corpus-annotations.json', encoding='utf-8'))
pool = json.load(open(f'{BASE}/raw-neutral.json', encoding='utf-8'))

# 备份 v2
for s, d in [('corpus.json', 'corpus.v2.json'), ('corpus-annotations.json', 'corpus-annotations.v2.json')]:
    if os.path.exists(f'{BASE}/{s}') and not os.path.exists(f'{BASE}/{d}'):
        shutil.copy2(f'{BASE}/{s}', f'{BASE}/{d}')
        print(f'备份 {s} -> {d}')

ann = ann_doc['cases']
corpus_by_id = {c['name'].split('·')[0]: c for c in corpus['cases']}

# 已用 neutral（docs 换来的 66 条）不重复使用
used = set()
for c in ann:
    for g in ('high', 'mid', 'noise'):
        for it in c.get(g, []):
            if it.get('source', '').startswith('neutral:'):
                used.add(it['text'])
avail = [t for t in pool if t not in used]
print(f'池 {len(pool)} | 已用 {len(used)} | 可用 {len(avail)}')

n = 0
for c in ann:
    cc = corpus_by_id[c['id']]
    for g in ('high', 'mid', 'noise'):
        for i, it in enumerate(c.get(g, [])):
            if g != 'noise':
                continue
            if not it.get('source', '').startswith('news:'):
                continue
            new = avail.pop(0)
            it['text'] = new
            it['source'] = 'neutral:百科选段'
            it.pop('capturedAt', None)      # 不再是时效素材
            cc['noise'][i] = new
            n += 1

json.dump(corpus, open(f'{BASE}/corpus.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(ann_doc, open(f'{BASE}/corpus-annotations.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'noise 层 news -> neutral: {n} 条')
print(f'池剩余未用: {len(avail)}')
