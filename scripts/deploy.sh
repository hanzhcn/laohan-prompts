#!/bin/bash
# 一键部署纯静态文件（部署目标通过环境变量或本地未跟踪 .deploy.env 注入，不将服务器 IP 入仓）
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [ -f "$ROOT/.deploy.env" ]; then
  # shellcheck disable=SC1091
  source "$ROOT/.deploy.env"
fi
REMOTE_HOST="${PROMPTS_REMOTE_HOST:-}"
REMOTE_DIR="${PROMPTS_REMOTE_DIR:-/var/www/prompt.ohgugu.top}"
if [ -z "$REMOTE_HOST" ]; then
  echo "ERROR: 请设置 PROMPTS_REMOTE_HOST（或在项目根创建 .deploy.env），例如: PROMPTS_REMOTE_HOST=user@your-host" >&2
  exit 2
fi

echo "==> [1/3] 运行本地自验"
node "$ROOT/scripts/check.mjs"

echo "==> [2/3] 增量同步静态文件到 ${REMOTE_HOST}:${REMOTE_DIR}"
ssh "$REMOTE_HOST" "mkdir -p '$REMOTE_DIR'"
rsync -az --delete \
  --exclude '.git' \
  --exclude '.githooks' \
  --exclude '.gitignore' \
  --exclude '.deploy.env' \
  --exclude 'AGENTS.md' \
  --exclude 'CLAUDE.md' \
  --exclude 'README.md' \
  --exclude 'scripts' \
  --exclude '.well-known' \
  "$ROOT/" "${REMOTE_HOST}:${REMOTE_DIR}/"

echo "==> [3/3] 校验双域名公网可达"
for host in prompt.hanzhenhua.com prompt.ohgugu.top; do
  code="$(curl -fsS -o /dev/null -w '%{http_code}' "https://${host}/")"
  echo "  https://${host}/ -> HTTP ${code}"
  [ "$code" = "200" ]
done
echo "DEPLOY PASSED: https://prompt.hanzhenhua.com/ & https://prompt.ohgugu.top/"
