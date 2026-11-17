/**
 * corpus-loader.mjs — 测试语料库的只读访问层
 *
 * 属主：白月璃（ZCode）。规范正本：docs/corpus-spec.md；取用约束：docs/corpus-constraints.md。
 *
 * 为什么要有这个文件
 * ---------------
 * 语料库有三个产物（corpus / annotations / anchors）。各家适配层若各自 `JSON.parse`，
 * 结构一改就要通知所有人、所有人跟着改。⇒ 把「读」收进这一处：结构变更只改本文件，
 * 各家的映射与判据不用动。
 *
 * 本文件只做三件事，⛔ 一条判据都不掺：
 *   ① 定位并读取产物；② 校验 specVersion；③ 提供按 case / 层 / 锚点组取用的便利函数。
 * 「这条素材算不算近似对」「阈值多少」全在各家自己的适配层与判据里。
 *
 * 用法
 * ----
 *   import { loadCorpus, getCase, loadAnchors } from '../fixtures/corpus/corpus-loader.mjs'
 *   const corpus = loadCorpus()               // { specVersion, kind, generatedAt, cases }
 *   const c = getCase(corpus, 'W01')          // 该 case 对象
 *   getLayer(c, 'high')                       // ['…','…'] 该层全部文本
 *
 *   const anchors = loadAnchors()
 *   const pair = getAnchor(anchors, 'near-print-shop')
 *
 * 版本兼容
 * --------
 * specVersion 采用语义化版本 `主.次.修`：
 *   · 主版本相同 ⇒ 兼容（本项目承诺：加字段不升主版本）
 *   · 主版本不同 ⇒ `load` 直接抛错（结构不兼容，硬读会静默错）
 * 需要放行时传 `{ allowVersionMismatch: true }`（自担风险，仅调试用）。
 *
 * ⛔ 取用方义务（docs/corpus-constraints.md §一·5）：只读、不内联、不在自己侧留副本。
 * 本 loader 返回的对象已 `Object.freeze`，试图改写会抛错——这是防误写，不是权限控制。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** 本 loader 支持的产物契约主版本。与产物 specVersion 的主版本比对。 */
export const SPEC_VERSION = '1.1.0';

/** 语料库目录（按本文件位置定位，搬仓库/换机器都不用改）。 */
export const CORPUS_DIR = __dirname;

const FILES = Object.freeze({
  corpus: 'corpus.json',
  annotations: 'corpus-annotations.json',
  anchors: 'anchors.json',
});

function majorOf(v) {
  return String(v || '').split('.')[0];
}

/**
 * 深冻结：连嵌套的 cases 与 case 对象一起冻。
 * 浅冻结只能防「换掉顶层字段」，改 `case.query` 照样成功——那等于承诺没兑现。
 */
function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
}

/**
 * 读取并校验一个产物。
 * @param {'corpus'|'annotations'|'anchors'} kind
 * @param {{dir?: string, allowVersionMismatch?: boolean}} [opts]
 */
function loadProduct(kind, opts = {}) {
  const dir = opts.dir || CORPUS_DIR;
  const name = FILES[kind];
  if (!name) throw new Error(`[corpus-loader] 未知产物：${kind}`);

  const fp = path.join(dir, name);
  let raw;
  try {
    raw = fs.readFileSync(fp, 'utf8');
  } catch (e) {
    throw new Error(
      `[corpus-loader] 读不到 ${name}（${fp}）。\n`
      + '⇒ 语料库产物由属主用 build-corpus.py 生成；取用方 ⛔ 不要自己造文件（规范 docs/corpus-spec.md §一）。',
    );
  }

  let doc;
  try {
    doc = JSON.parse(raw);
  } catch (e) {
    throw new Error(`[corpus-loader] ${name} 不是合法 JSON：${e.message}`);
  }

  const got = doc.specVersion;
  if (!opts.allowVersionMismatch) {
    if (!got) {
      throw new Error(
        `[corpus-loader] ${name} 缺 specVersion（结构契约版本）。\n`
        + '⇒ 产物过旧，请属主重建：python build-corpus.py',
      );
    }
    if (majorOf(got) !== majorOf(SPEC_VERSION)) {
      throw new Error(
        `[corpus-loader] ${name} 的 specVersion=${got} 与本 loader 支持的 ${SPEC_VERSION} 主版本不同。\n`
        + '⇒ 结构不兼容，硬读会静默出错。请升级 loader 或联系属主。',
      );
    }
  }

  return deepFreeze(doc);
}

/** 读批量语料产物。 */
export function loadCorpus(opts) {
  return loadProduct('corpus', opts);
}

/** 读逐条标注产物。 */
export function loadAnnotations(opts) {
  return loadProduct('annotations', opts);
}

/** 读锚点组产物。 */
export function loadAnchors(opts) {
  return loadProduct('anchors', opts);
}

/**
 * 按 case id 取一个 case。
 * corpus.json 的 case 形如 `{name: 'W01·工作域'}`；annotations 里是 `{id: 'W01'}`。
 * 本函数两者都认：以 `·` 前的段或 id 精确匹配。
 */
export function getCase(doc, id) {
  if (!doc || !Array.isArray(doc.cases)) {
    throw new Error('[corpus-loader] getCase 需要 loadCorpus()/loadAnnotations() 的返回值');
  }
  const hit = doc.cases.find((c) => c.id === id || String(c.name || '').split('·')[0] === id);
  if (!hit) {
    const ids = doc.cases.map((c) => c.id || String(c.name || '').split('·')[0]);
    throw new Error(`[corpus-loader] 没有 case「${id}」。可用：${ids.join(', ')}`);
  }
  return hit;
}

/**
 * 取某 case 的某一层。
 * · corpus.json 的 case：`high`/`mid`/`noise` 是字符串数组 ⇒ 直接返回
 * · annotations 的 case：同名字段是对象数组 ⇒ 返回对象数组（含 source/capturedAt/url/form）
 */
export function getLayer(caseObj, layer) {
  const allowed = ['high', 'mid', 'noise'];
  if (!allowed.includes(layer)) {
    throw new Error(`[corpus-loader] layer 只能是 ${allowed.join('/')}，收到「${layer}」`);
  }
  const arr = caseObj && caseObj[layer];
  if (!Array.isArray(arr)) {
    throw new Error(`[corpus-loader] 该 case 没有 ${layer} 层（传入对象是 case 本身吗？）`);
  }
  return arr;
}

/** 按锚点组 id 取一组。 */
export function getAnchor(anchorsDoc, id) {
  if (!anchorsDoc || !Array.isArray(anchorsDoc.entries)) {
    throw new Error('[corpus-loader] getAnchor 需要 loadAnchors() 的返回值');
  }
  const hit = anchorsDoc.entries.find((e) => e.id === id);
  if (!hit) {
    throw new Error(
      `[corpus-loader] 没有锚点组「${id}」。可用：${anchorsDoc.entries.map((e) => e.id).join(', ')}`,
    );
  }
  return hit;
}

/** 按 role 取锚点组（near_pair / unrelated / llm_preferences / label / long_text）。 */
export function getAnchorsByRole(anchorsDoc, role) {
  return anchorsDoc.entries.filter((e) => e.role === role);
}
