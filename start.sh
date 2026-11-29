#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/scripts/runtime.sh"
export SQLITE_DB_LOCATION="$ROOT/.data/classroom.db"
export PORT="${PORT:-3000}"
echo "Open http://127.0.0.1:$PORT in your browser once the listening message appears."
exec node app/src/index.js
