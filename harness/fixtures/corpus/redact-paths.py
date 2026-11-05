# -*- coding: utf-8 -*-
"""db 层路径脱敏：把真实测试目录统一换成中性固定路径 D:\\Temp\\test-output\\
- 源头是 raw-pool.json（noise 层的 db 条目从这里抽）
- 保留句式、口语、文件名标记，只换目录名
  （DSH-Outside 暴露「测试是否越界」的设计意图、DSH-Dev-Temp 暴露开发目录结构）
- source 追加「·路径已脱敏」，不假装是逐字原文
"""
import json, os

BASE = os.path.dirname(os.path.abspath(__file__))
REPL = [
    ('D:\\Temp\\DSH-Outside\\', 'D:\\Temp\\test-output\\'),
    ('D:/Temp/DSH-Outside/', 'D:/Temp/test-output/'),
    ('D:\\Temp\\DSH-Dev-Temp', 'D:\\Temp\\test-output'),
    ('D:/Temp/DSH-Dev-Temp', 'D:/Temp/test-output'),
    ('D:\\Temp\\', 'D:\\Temp\\test-output\\'),
    ('D:/Temp/', 'D:/Temp/test-output/'),
]

pool = json.load(open(f'{BASE}/raw-pool.json', encoding='utf-8'))
changed = 0
for p in pool:
    if not str(p.get('source', '')).startswith('db:'):
        continue
    t = p['text']
    new = t
    for a, b in REPL:          # ⚠️ 只应用第一个匹配规则（链式替换会套娃：test-output	est-output）
        if a in new:
            new = new.replace(a, b)
            break
    if new != t:
        p['text'] = new
        p['source'] = p['source'] + '·路径已脱敏'
        changed += 1
        print(f'  [{p["source"]}]')
        print(f'    原: {t[:90]}')
        print(f'    新: {new[:90]}')

json.dump(pool, open(f'{BASE}/raw-pool.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'\n脱敏 {changed} 条')
