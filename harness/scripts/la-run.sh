#!/usr/bin/env bash
# la-run 的 bash 薄壳：所有逻辑在 la-run.mjs 里，本文件只负责转发参数。
# 与 la-run.cmd 共用同一份实现（B1-a 验收第 5 条）。
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec node "$here/la-run.mjs" "$@"
