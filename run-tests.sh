#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/scripts/runtime.sh"
mode="${1:-help}"
if [[ ! "$mode" =~ ^(ui|api|load|whitebox)$ ]]; then
    echo 'Use bash run-tests.sh ui | api | load | whitebox'
    exit 2
fi
OUT="${SQE_OUTPUT:-$ROOT/reruns/$(date +%Y%m%d-%H%M%S)-$mode-$$}"
mkdir -p "$OUT"
export OUT
echo "Results: $OUT"
if [[ "$mode" == whitebox ]]; then
    node tests/whitebox.js | tee "$OUT/whitebox.log"
    exit
fi
temp="$(mktemp -d)"
SQLITE_DB_LOCATION="$temp/run.db" PORT=0 node app/src/index.js > "$temp/server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; rm -rf "$temp"' EXIT
port=""
for i in {1..100}; do
    port="$(sed -n 's/^Listening on port //p' "$temp/server.log")"
    [[ "$port" =~ ^[0-9]+$ ]] && break
    if ! kill -0 "$pid" 2>/dev/null; then cat "$temp/server.log"; exit 1; fi
    sleep .1
done
[[ "$port" =~ ^[0-9]+$ ]] || { cat "$temp/server.log"; exit 1; }
export BASE="http://127.0.0.1:$port"
case "$mode" in
  ui) node tests/selenium.js | tee "$OUT/selenium.log" ;;
  api) node "$NEWMAN" run postman/Todo.postman_collection.json --env-var "base=$BASE" --reporters cli,json --reporter-json-export "$OUT/newman.json" --color off | tee "$OUT/newman.log" ;;
  load) bash scripts/load.sh "$port" "$OUT" ;;
esac
