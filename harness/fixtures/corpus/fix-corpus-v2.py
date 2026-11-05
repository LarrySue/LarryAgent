# -*- coding: utf-8 -*-
"""p02c 语料修复 v2 —— 按老大 2026-11-05 16:33 新口径 + WB 复查意见
① 家里人零容忍 ② 军事/时政公开报道可用+来源+时间戳 ③ 时效内容可用+时间戳
④ 二次元偏具体作品角色 ⑤ 国内党政去掉 ⑥ 仍有辨识度
"""
import json, re, random, shutil, os

# 2026-11-05 23:1x WB 搬入仓库后改：原本写死 `D:/AI Work/larryagent-probe-p02c`。
BASE = os.path.dirname(os.path.abspath(__file__))
random.seed(42)

corpus = json.load(open(f'{BASE}/corpus.json', encoding='utf-8'))
ann_doc = json.load(open(f'{BASE}/corpus-annotations.json', encoding='utf-8'))
ann = ann_doc['cases']
neutral = json.load(open(f'{BASE}/raw-neutral.json', encoding='utf-8'))

# ---------- 备份 ----------
for src, dst in [('corpus.json', 'corpus.v1.json'),
                 ('corpus-annotations.json', 'corpus-annotations.v1.json'),
                 ('raw-news.txt', 'raw-news.v1.txt')]:
    s, d = f'{BASE}/{src}', f'{BASE}/{dst}'
    if os.path.exists(s) and not os.path.exists(d):
        shutil.copy2(s, d)
        print(f'备份 {src} -> {dst}')

# ---------- 判定词表 ----------
NAMES = ['苏星野', '星野', '苏苏', '千绪', '千千', '顾衡', '阿衡', '沈知砚', '砚砚', '白泽', '马维斯', '白月璃', '月月', '小狐狸']
DANG = ['党代会', '全会', '省委', '市委', '县委', '党委', '党组', '党员', '党建', '从严治党',
        '习近平总书记', '总书记', '政治局', '中纪委', '纪委监委', '统战', '治国理政',
        '十五五', '十四五', '中共中央', '国务院总理', '政协', '人大', '两个确立', '两个维护']

def is_dang(t):
    return any(k in t for k in DANG)

# ---------- 家人名改写（定点） ----------
NAME_FIX = {
    '向量召回归档那条的取证有砚砚的实跑和苏苏的独立复核，全机配置里向量地址零命中。':
    '向量召回归档那条的取证有实跑记录和独立复核，全机配置里向量地址零命中。',
    '记住这个词：星野-7413。只回我「收到」两个字，不要多说。':
    '记住这个词：青禾-7413。只回我「收到」两个字，不要多说。',
}

# ---------- 收集需替换的位置（scrub） ----------
# 规则：党政内容 → 替换；docs: 来源 → 替换；家人名 → 改写（不算 scrub）
scrub = []          # (case_idx, grp, item_idx)
for ci, c in enumerate(ann):
    for grp in ('high', 'mid', 'noise'):
        for ii, item in enumerate(c.get(grp, [])):
            t = item.get('text', '')
            src = item.get('source', '')
            if t in NAME_FIX:
                continue                       # 人名条目单独改写
            if is_dang(t) or src.startswith('docs:'):
                scrub.append((ci, grp, ii))

print(f'需替换位置: {len(scrub)}（党政+docs），neutral 池: {len(neutral)}')
assert len(neutral) >= len(scrub), 'neutral 池不够'

# 分配 neutral（全局不重复；同 case 内更不会重复）
pool = neutral[:]
random.shuffle(pool)
assign = pool[:len(scrub)]
NEW_SRC = 'neutral:百科选段'
CAPTURED = '2026-11-01'      # 原始抓取日

# ---------- 执行替换 ----------
corpus_by_name = {c['name'].split('·')[0]: c for c in corpus['cases']}
changed = {'name': 0, 'scrub': 0, 'captured': 0}

for ci, c in enumerate(ann):
    cid = c['id']
    cc = corpus_by_name[cid]
    for grp in ('high', 'mid', 'noise'):
        for ii, item in enumerate(c.get(grp, [])):
            t = item.get('text', '')
            # 1) 家人名定点改写
            if t in NAME_FIX:
                new = NAME_FIX[t]
                item['text'] = new
                cc[grp][ii] = new
                changed['name'] += 1
            # 2) 党政 / docs 替换
            elif (ci, grp, ii) in scrub:
                k = scrub.index((ci, grp, ii))
                new = assign[k]
                item['text'] = new
                item['source'] = NEW_SRC
                cc[grp][ii] = new
                changed['scrub'] += 1

# ---------- 补 source / capturedAt 时间戳 ----------
for c in ann:
    for grp in ('high', 'mid', 'noise'):
        for item in c.get(grp, []):
            src = item.get('source', '')
            # news 来源一律带 capturedAt（WB：source 必须和 text 一起留在素材库）
            if src.startswith('news:'):
                item['capturedAt'] = CAPTURED
                changed['captured'] += 1
            # I14（时政军事）整组带 capturedAt——query 含「最近」，素材必须能锚定时点
            elif c['id'] == 'I14' and 'capturedAt' not in item:
                item['capturedAt'] = CAPTURED
                changed['captured'] += 1
            # 军事/时政条目的 domain 标注（认知区隔：这是谁的事）
            if c['id'] == 'I14':
                item.setdefault('domain', '时政军事')

# ---------- 写盘 ----------
json.dump(corpus, open(f'{BASE}/corpus.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(ann_doc, open(f'{BASE}/corpus-annotations.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---------- raw-news.txt 清党政 ----------
raw = open(f'{BASE}/raw-news.txt', encoding='utf-8').read() if os.path.exists(f'{BASE}/raw-news.txt') else ''
print(f'raw-news 原长: {len(raw)} 字符')

print()
print('=== 改动统计 ===')
print(f'人名改写: {changed["name"]} 条')
print(f'党政+docs 替换: {changed["scrub"]} 条 -> neutral')
print(f'capturedAt 补齐: {changed["captured"]} 条')
