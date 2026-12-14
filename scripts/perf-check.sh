#!/usr/bin/env bash
# Repeatable production performance check for Vyntara.
# Usage: npm run perf:check
set -euo pipefail

PORT="${PORT:-3001}"
BASE="http://127.0.0.1:${PORT}"

echo "==> Building production bundle"
npm run build

echo "==> Starting production server on ${PORT}"
PORT="${PORT}" npm run start >/tmp/vyntara-perf-server.log 2>&1 &
SERVER_PID=$!

cleanup() {
  kill "${SERVER_PID}" 2>/dev/null || true
  wait "${SERVER_PID}" 2>/dev/null || true
}
trap cleanup EXIT

echo "==> Waiting for server readiness"
for i in $(seq 1 60); do
  if curl -s -o /dev/null "${BASE}/"; then
    break
  fi
  sleep 1
done

echo "==> Route timings (production)"
for path in "/" "/shop" "/shop/basic-printed-tee"; do
  printf "%-28s " "${path}"
  curl -s -o /dev/null -w "ttfb=%{time_starttransfer}s total=%{time_total}s http=%{http_code}\n" "${BASE}${path}"
done

echo "==> Static bundle size"
du -sh .next/static 2>/dev/null || true
echo "==> Largest JS chunks"
find .next/static -name "*.js" -type f -printf "%s %p\n" 2>/dev/null | sort -nr | head -5 || true

echo "==> Server log (tail)"
tail -20 /tmp/vyntara-perf-server.log || true
