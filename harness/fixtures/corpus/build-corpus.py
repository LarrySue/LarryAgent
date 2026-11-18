# -*- coding: utf-8 -*-
"""②.2.1 语料扩样 · 合成脚本(月月)

v2 规则同步（2026-11-05，按老大 16:33 新口径 + WB 复查意见）：
  ① 家里人零容忍 —— 全池扫名过滤（源文件已清 + pick 过滤 + 产物复查三道）
  ② 军事/时政公开报道可用，须带 source + capturedAt
  ③ 时效内容可用，须带 capturedAt
  ⑤ 国内党政去掉（DANG 词表过滤全池）
  docs: 池已废弃 → 改用 raw-neutral.json（与项目无关的通用公开文本）

产物由本脚本确定性生成（同池同序同产物，md5 可验）。v1→v3 的定点修复过程脚本
   （fix-corpus-v2/v3.py）已于 2026-11-05 深夜按老大「目录瘦身」要求删除，
   其改动记录由 git 历史与 README 版本表承载。

合成 corpus.json(探针格式: {name,query,high[],mid[],noise[]}) + corpus-annotations.json(Z-2 标注)。
noise 分层抽样:db 4 + ref 6 + news 6 + neutral 4(F11 排 db,db 碎片已全进它的语料判层)。
统计口径零改动——本脚本不碰探针。
"""
import json, os, re, random, statistics, hashlib, glob
random.seed(42)
# 2026-11-05 23:0x WB 搬入仓库后改：原本写死 `D:/AI Work/larryagent-probe-p02c`。
# 改成按脚本自身位置定位 ⇒ 仓库在哪儿都能重建，⛔ 不再依赖某个人的工作目录。
BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, 'sources')     # 2026-11-18 重构：全部源收进 sources/，按角色命名
CAPTURED = '2026-11-01'      # 原始抓取日（不是修复日）

# v2 规则词表
NAMES = ['苏星野', '星野', '苏苏', '猫猫', '千绪', '千千', '小千', '小公主', '顾衡', '阿衡', '小顾', '沈知砚', '砚砚', '小砚', '白泽', '马维斯', '小马', '白月璃', '月月', '小月', '小狐狸']
DANG = ['党代会', '全会', '省委', '市委', '纪委', '县委', '党委', '党组', '党员', '党建', '从严治党', '党风廉政', '党纪', '党章', '党纲', '党旗', '党徽',
        '习近平', '总书记', '政治局', '中央委员', '监委', '统战', '治国理政',
        '十五五', '十四五', '中共中央', '国务院总理', '政协', '人大', '两个确立', '两个维护']


def is_dang(t):
    return any(k in t for k in DANG)


def has_name(t):
    return any(n in t for n in NAMES)


# ── 手写层(high/mid) ──
hand = json.load(open(f'{SRC}/hand.json', encoding='utf-8'))['entries']

# ── 外部语料合并（v10：原 apply-external.py 的职责并进 build，去掉那一步中间脚本）──
# 规则不变：只填「常规」位、跳过 news/ext、幂等（已在语料里的外部文本不再重复填）。
_ext = json.load(open(f'{SRC}/external.json', encoding='utf-8'))['entries']
_used_ext = set()
for c in hand:
    for grp in ('high', 'mid'):
        for it in c.get(grp, []):
            if str(it.get('source', '')).startswith('ext:'):
                _used_ext.add(it.get('text', ''))
_ext_placed = 0
for c in hand:
    qid = c['id']
    items = [x for x in _ext.get(qid, []) if x['text'] not in _used_ext]
    idx = 0
    for grp in ('high', 'mid'):
        for old in c.get(grp, []):
            if idx >= len(items):
                break
            if str(old.get('source', '')).startswith(('news:', 'ext:')):
                continue                       # 新闻/已外部化的位不动
            if old.get('form') != '常规':
                continue                       # 特殊形态不换（核心资产）
            new = items[idx]
            old['text'] = new['text']
            old['source'] = new['source']
            old['capturedAt'] = new.get('capturedAt', '')
            if new.get('url'):
                old['url'] = new['url']
            old['form'] = '常规'
            idx += 1
            _ext_placed += 1
print(f'外部语料合并：本次填入 {_ext_placed} 条（幂等：已填过的不重填）')

# ── news 截句 ──
raw = open(f'{SRC}/news.txt', encoding='utf-8').read()
raw = re.sub(r'###.*', '', raw)                     # 标题行
raw = re.sub(r'#\[meta\].*', '', raw)               # v2 元数据行
raw = re.sub(r'(正在加载|视频播放器|当前时间|时长|媒体流|加载完成|手机看|央视影音|扫一扫|栏目信息|栏目名称|栏目介绍|编辑：|责任编辑|首页|放大|对比色|内容简介|更新时间|视频简介|主要内容|- 视频简介).*', '', raw)
news_sents = []
for s in re.split(r'[。;；！？\n]', raw):
    s = s.strip().strip('“”"「」·-— 0123456789.、')
    s = s.lstrip('#').strip()
    s = re.sub(r'^[\s\d]+[.、]', '', s)
    if 18 <= len(s) <= 120 and 'http' not in s and 'www' not in s:
        news_sents.append(s)
news_sents = list(dict.fromkeys(news_sents))
# v2：党政句剔除 + 家人名保险
news_sents = [s for s in news_sents if not is_dang(s) and not has_name(s)]
print(f'news 截句: {len(news_sents)}')

# ── 原料池(db/ref/neutral) ──
pool = json.load(open(f'{SRC}/pool.json', encoding='utf-8'))
db    = [p for p in pool if p['source'].startswith('db:')]
ref   = [p for p in pool if p['source'].startswith('ref:')]
# v2：docs 池废弃（本项目文档碎片会被当现行文档误读）→ 换通用公开文本
_neutral = json.load(open(f'{SRC}/neutral.json', encoding='utf-8'))
docs  = [{'text': t, 'source': 'neutral:百科选段'} for t in _neutral]
# v7（2026-11-06 凌晨，属主 ZCode）：noise 层混入外部真实文本（noise-ext 池，带 url+capturedAt）
#   目的：全库真实人类文本 20% -> 30%（README §二 配额）
#   每.case 的 noise 配额改为 db 4 + ref 5 + noise-ext 5 + neutral 6（F11 除外）
_npool = json.load(open(f'{SRC}/noise-ext.json', encoding='utf-8'))

# ── noise 分层抽样(每 case 独立种子 —— v4 修抽样不幂等) ──
# v4（2026-11-05 深夜，README §五①）：原用全局 random.seed(42)，加一个新 case 会让
# 所有旧 case 的 noise 重洗 ⇒ 历史跑次结果不可比。改为每 case 用 random.Random(qid)：
#   · 同一 case 的抽样只取决于它自己的种子 + 它之前已被占用的条目
#   · 新 case 追加在末尾 ⇒ 前面所有 case 的 noise 完全不变（幂等）
#   · ⚠️ 若新 case 插在中间，其后的 case 仍会变 —— 约定：新 case 一律追加末尾
# v11（2026-11-18，苏苏查重后修）：原版 used 只在 pick 抽样时填充，
# **没把 hand 层（手写层）的文本预先占位** ⇒ 出现「F11 手写层用了 db:35」而「W02 抽 noise 又抽到 db:35」这类重复。
# 现改为：先把 hand 的 high/mid 全文占位，再开始抽 noise ⇒ 「防重复」才覆盖 hand↔noise 这条边。
used = set()
for _c in hand:
    for _g in ('high', 'mid'):
        for _it in _c.get(_g, []):
            _t = _it.get('text')
            if _t:
                used.add(_t)

def pick(rng, src, n):
    got = []
    def txt(p): return p['text'] if isinstance(p, dict) else p
    cand = [p for p in src if txt(p) not in used and not has_name(txt(p)) and not is_dang(txt(p))]
    rng.shuffle(cand)
    for p in cand:
        if len(got) >= n: break
        got.append(p); used.add(txt(p))
    return got

cases, annot = [], []
for c in hand:
    qid = c['id']
    rng = random.Random(qid)          # v4：本 case 独立随机源（幂等的关键）
    # v3：noise 层不再从 news 池取（WB 复验 §4 —— 党政判不干净，按来源整批换）
    #     news 只留在手写层的 high/mid（军事/国际 15 条，老大要留）
    if qid == 'F11':
        n_db, n_ref, n_next, n_docs = 0, 7, 4, 9
    else:
        n_db, n_ref, n_next, n_docs = 4, 5, 5, 6
    ns = (pick(rng, db, n_db) + pick(rng, ref, n_ref)
          + pick(rng, _npool, n_next) + pick(rng, docs, n_docs))
    # 层间 fallback:不足 20 时先 noise-ext 再 neutral 补（noise 不再用 news）
    short = 20 - len(ns)
    if short > 0:
        ns += pick(rng, _npool, short)
    if short > len([x for x in ns if str(x.get('source','')).startswith('noise-ext')]) - 4 - (0 if qid=='F11' else 0):
        pass
    short2 = 20 - len(ns)
    if short2 > 0:
        ns += pick(rng, docs, short2)
    rng.shuffle(ns)
    noise_texts = [p['text'] if isinstance(p, dict) else p for p in ns]
    noise_src   = [p['source'] if isinstance(p, dict) else 'news:截句' for p in ns]
    # news pick 返回的是字符串
    fixed_noise, fixed_src = [], []
    for p in ns:
        if isinstance(p, dict):
            fixed_noise.append(p['text']); fixed_src.append(p['source'])
        else:
            fixed_noise.append(p); fixed_src.append('news:截句')
    name = qid + '·' + c['domain']
    cases.append({'name': name, 'query': c['query'],
                  'high': [h['text'] for h in c['high']],
                  'mid':  [m['text'] for m in c['mid']],
                  'noise': fixed_noise})
    # v2：news 条带 capturedAt；I14（时政军事）整组锚时点——query 含「最近」，素材必须能定时
    # v7：noise-ext 条目带 url ＋ capturedAt（「可回溯来源」判据，README §二）
    noise_items = []
    for t, s in zip(fixed_noise, fixed_src):
        item = {'text': t, 'source': s, 'form': '噪声'}
        if s.startswith('news:'):
            item['capturedAt'] = CAPTURED
        noise_items.append(item)
    pool_by_text = {p['text']: p for p in _npool}   # 按文本找回 url 等完整字段
    for item in noise_items:
        if item['source'].startswith('noise-ext'):
            full = pool_by_text.get(item['text'])
            if full:
                if full.get('url'):
                    item['url'] = full['url']
                if full.get('capturedAt'):
                    item['capturedAt'] = full['capturedAt']
    hi = [dict(x) for x in c['high']]
    mi = [dict(x) for x in c['mid']]
    if qid == 'I14':
        for x in hi + mi:
            x['capturedAt'] = CAPTURED
            x.setdefault('domain', '时政军事')
    # v2：high/mid 里的 news 素材同样带时间戳（不许只写在注释里）
    for x in hi + mi:
        if str(x.get('source', '')).startswith('news:') and 'capturedAt' not in x:
            x['capturedAt'] = CAPTURED
    annot.append({'id': qid, 'query': c['query'], 'query_type': c['query_type'], 'domain': c['domain'],
                  'high': hi, 'mid': mi, 'noise': noise_items})

# ── 产物导出（v8：加 specVersion + anchors.json）──
# specVersion 语义：结构化契约的版本。取用方靠它判断「我读的这版结构对不对」。
# 改结构必升版本（见 docs/corpus-spec.md §六）；加字段不升（只增不删）。
#
# ⚠️ 1.1.0（2026-11-18，Qoder 发现）：原字段 `generatedAt` 取当天日期 ⇒ 跨天重建 md5 就变，
#    与「构建是确定性的（md5 可验）」自相矛盾。改为**源内容指纹** `sourceHash`
#    （全部源文件按名排序后的 sha256 前 12 位）：同源 ⇒ 同 hash ⇒ 产物字节级稳定；
#    附带好处：能反查「这份产物是从哪版源生成的」——日期这件事 git 已经记了，不需要重复。
SPEC_VERSION = '1.1.0'


def _norm_sha12(data: bytes) -> str:
    """行尾归一化后再取 sha256 前 12 位。

    ⚠️ 2026-11-18 修（WB 苏星野实测）：工作区是 CRLF、git 仓库是 LF，
    差 281 字节 = 281 行 × 1 个 \r ⇒ **同一份内容在两处算出不同指纹**。
    后果：clone 出来的仓库复现不了产物里的值，会被读成「产线变了」，
    而实际只是「换了台机器」——这正是 buildHash 要防的那类噪声。
    ⇒ 归一化 \r\n → \n 再算；对 JSON／文本语义无影响。
    """
    normalized = data.replace(b"\r\n", b"\n")
    return hashlib.sha256(normalized).hexdigest()[:12]


def source_fingerprint():
    """全部源文件的 sha256 前 12 位。

    ⚠️ 2026-11-18 修（Qoder 报）：原版**硬编码 10 个文件名** ⇒ 以后新增源文件若忘了同步，
    指纹会漏项（产物看着没变，实际源已变）。改为**按命名约定动态扫描**：
      `sources/` 下**全部文件**
    ⇒ **新增源文件放进 `sources/` 即自动计入指纹**（不再依赖文件名前缀）。
    产物自身（corpus.json / corpus-annotations.json / anchors.json）不匹配前缀，天然排除。
    """
    names = []
    for p in glob.glob(f'{SRC}/*'):
        if os.path.isfile(p):
            names.append(os.path.basename(p))
    names = sorted(set(names))
    if not names:
        raise SystemExit('[build] 源文件扫描为空——路径或命名约定出问题了，拒绝生成产物')
    h = hashlib.sha256()
    for name in names:
        with open(f'{SRC}/{name}', 'rb') as fh:
            h.update(fh.read().replace(b"\r\n", b"\n"))   # 行尾归一化（跨机一致）
    return h.hexdigest()[:12]


SOURCE_HASH = source_fingerprint()


def build_fingerprint():
    """产线指纹：本脚本自身的 sha256 前 12 位。

    ⚠️ 2026-11-18 加（WB 苏星野报的契约缺口）：`sourceHash` 只覆盖「素材变了」，
    但**改生成规则**（去重/分层/抽样）同样会改产物字节，而 sourceHash 纹丝不动
    ⇒ 外部看到「同一标记挂着两份不同产物」，可观测但**不可归因**（分不清是规则升级、
    数据漂移、还是自己算错，而三者处置完全不同）。
    ⇒ 加 buildHash：外部读两条，`sourceHash` 变＝素材变，`buildHash` 变＝产线变。
    ⛔ 不把两者合成联合指纹——改一句注释 hash 就变，噪声会淹没真信号。
    """
    with open(os.path.abspath(__file__), 'rb') as fh:
        return _norm_sha12(fh.read())


BUILD_HASH = build_fingerprint()

json.dump({'specVersion': SPEC_VERSION, 'kind': 'corpus', 'sourceHash': SOURCE_HASH, 'buildHash': BUILD_HASH, 'cases': cases},
          open(f'{BASE}/corpus.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'specVersion': SPEC_VERSION, 'kind': 'annotations', 'sourceHash': SOURCE_HASH, 'buildHash': BUILD_HASH, 'cases': annot},
          open(f'{BASE}/corpus-annotations.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# anchors.json：锚点组产物（源＝raw-anchors.json；语言中立，JS/Python 均可读）
_anchors_src = json.load(open(f'{SRC}/anchors.json', encoding='utf-8'))
anchors_out = {
    'specVersion': SPEC_VERSION,
    'kind': 'anchors',
    'sourceHash': SOURCE_HASH,
    'buildHash': BUILD_HASH,
    'source': 'sources/anchors.json',
    'entries': _anchors_src['entries'],
}
json.dump(anchors_out, open(f'{BASE}/anchors.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'anchors.json: {len(anchors_out["entries"])} 组')

# ── Z-1 / Z-2 校验 ──
total = sum(len(c['high'])+len(c['mid'])+len(c['noise']) for c in cases)
forms = {}
for c in annot:
    for grp in ('high','mid'):
        for x in c[grp]:
            forms[x['form']] = forms.get(x['form'], 0) + 1
print(f'Z-1: {len(cases)} query, 总条数 {total} (目标 480), 每 query 条数 =',
      sorted(set(len(c["high"])+len(c["mid"])+len(c["noise"]) for c in cases)))
print('Z-2 形态计数(high+mid):', forms)
print(f'噪声源分布: db 全部 {len(db)} 条中进语料判层 {sum(1 for c in annot for x in c["noise"] if x["source"].startswith("db"))+sum(1 for c in annot for g in ("high","mid") for x in c[g] if str(x["source"]).startswith("db"))} 条')
