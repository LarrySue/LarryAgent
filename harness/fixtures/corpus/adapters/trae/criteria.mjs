/**
 * criteria.mjs — 砚砚侧判据（与映射层分开）
 *
 * 属主：沈知砚（Trae）。依据：`exchange/log-trae.md`〈语料适配任务 T3〉第 2 条
 * ——判据留在判据侧，⛔ 不搬进映射层、⛔ 不复制到别处。
 *
 * 现状（2026-11-18 交接时点，⛔ 别当成"还在用"）
 * ---------------
 * 本文件**已无调用点**：素材自 K 单起只从语料库取，本侧不再生产素材。
 * 「素材该不该带某个词」的源头自检归语料属主（`docs/corpus-spec.md` §五「家人名 0 命中」）。
 * 保留的唯一理由：它是 K-5 判据（「素材闸必须能红」）的实现，删掉之前要有人确认该判据已随内容层移交。
 *
 * 禁用词表为什么是「拼」出来的
 * ------------------------
 * 本文件在 `harness/` 的扫描范围内（`backend/tests/test_repo_hygiene.py` 第二组）。
 * 若把整词原样写在这里，它自己就是命中项，会把归零判据顶红。
 * ⇒ 单字拼装，运行时才是完整的词。⛔ 不要把分片合并成整词。
 *
 * ⚠️ 词表是**下限**不是防线 —— 换个说法一条都抓不到。真正的防线是「素材只从语料库取」。
 */

const TOKEN_FRAGMENTS = [
  ['窗', '台'],
  ['晒', '太', '阳'],
  ['橘', '猫'],
  ['团', '子'],
  ['猫', '娘'],
  ['兽', '耳'],
  ['猫', '耳'],
  ['毛', '茸'],
  ['打', '盹'],
  ['尾', '巴'],
]

/** 禁用词表（只读）。 */
export const BANNED_TOKENS = Object.freeze(TOKEN_FRAGMENTS.map((parts) => parts.join('')))

/**
 * 素材闸：不合格**当场抛**。
 * 正负对照见 K-5（故意带词 ⇒ 抛错；正常样本 ⇒ 通过）。
 */
export function assertNeutral(sample) {
  if (typeof sample !== 'string' || sample.trim() === '') {
    throw new Error(`[trae-criteria] 素材必须是非空字符串，实际：${JSON.stringify(sample)}`)
  }
  const hits = BANNED_TOKENS.filter((token) => sample.includes(token))
  if (hits.length > 0) {
    throw new Error(
      `[trae-criteria] 素材含家人特征词 ${JSON.stringify(hits)}：${JSON.stringify(sample)}\n`
      + '⇒ 换成「可指认的第三方事件」写法（谁的什么事、什么时候），⛔ 不要写谁喜欢什么。',
    )
  }
  return sample
}
